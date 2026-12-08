<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\IngresoResource;
use App\Models\CorreccionDanio;
use App\Models\InferenciaDanio;
use App\Models\Ingreso;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HistorialController extends Controller
{
    private const CLASES = [
        'dent' => 'Abolladura',
        'scratch' => 'Rayón',
        'crack' => 'Trizadura',
        'glass_shatter' => 'Vidrio roto',
        'lamp_broken' => 'Foco roto',
        'tire_flat' => 'Neumático bajo',
        'trizadura_parachoques' => 'Trizadura de parachoques',
        'rayon_plastico' => 'Rayón de plástico',
        'abolladura_plastico' => 'Abolladura de plástico',
        'danio_espejo' => 'Daño de espejo',
        'otro' => 'Otro daño',
    ];

    public function index(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'buscar' => ['nullable', 'string', 'max:80'],
            'estado' => ['nullable', 'in:todos,abierto,cerrado,anulado'],
            'desde' => ['nullable', 'date'],
            'hasta' => ['nullable', 'date'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:5', 'max:50'],
        ]);

        $query = Ingreso::query()
            ->with([
                'cliente',
                'vehiculo.modelo.marca',
                'vehiculo.tipo',
                'fila',
                'servicio',
                'categoriaServicio',
                'tipoServicioLavado',
                'accesorios.servicio',
            ])
            ->withCount('fotos');

        $buscar = trim((string) ($datos['buscar'] ?? ''));
        if ($buscar !== '') {
            $texto = '%'.mb_strtoupper($buscar).'%';
            $query->where(function ($consulta) use ($texto): void {
                $consulta->whereRaw('UPPER(numeroVuelo) LIKE ?', [$texto])
                    ->orWhereHas('cliente', function ($cliente) use ($texto): void {
                        $cliente->whereRaw(
                            "UPPER(nombres || ' ' || apellidoPaterno || ' ' || NVL(apellidoMaterno, '')) LIKE ?",
                            [$texto],
                        );
                    })
                    ->orWhereHas('vehiculo', fn ($vehiculo) => $vehiculo->whereRaw('UPPER(patente) LIKE ?', [$texto]))
                    ->orWhereHas('vehiculo.modelo', fn ($modelo) => $modelo->whereRaw('UPPER(modelo) LIKE ?', [$texto]))
                    ->orWhereHas('vehiculo.modelo.marca', fn ($marca) => $marca->whereRaw('UPPER(marca) LIKE ?', [$texto]));
            });
        }

        $estado = $datos['estado'] ?? 'todos';
        if ($estado !== 'todos') {
            $query->where('estado', $estado);
        }

        if (! empty($datos['desde'])) {
            $query->whereRaw("fechaInicio >= TO_DATE(?, 'YYYY-MM-DD')", [$datos['desde']]);
        }

        if (! empty($datos['hasta'])) {
            $query->whereRaw("fechaInicio < TO_DATE(?, 'YYYY-MM-DD') + 1", [$datos['hasta']]);
        }

        $ingresos = $query
            ->orderByDesc('fechaInicio')
            ->orderByDesc('idIngreso')
            ->paginate((int) ($datos['per_page'] ?? 12));

        $ids = collect($ingresos->items())
            ->map(fn (Ingreso $ingreso) => (int) $ingreso->idIngreso)
            ->all();
        $resumenDanios = $this->resumenDanios($ids);

        $items = collect($ingresos->items())->map(function (Ingreso $ingreso) use ($request, $resumenDanios) {
            $base = (new IngresoResource($ingreso))->resolve($request);
            $id = (int) $ingreso->idIngreso;
            $base['danios'] = $resumenDanios[$id] ?? [
                'total' => 0,
                'origen' => 'sin_datos',
                'clases' => [],
            ];

            return $base;
        });

        return response()->json([
            'data' => $items,
            'meta' => [
                'current_page' => $ingresos->currentPage(),
                'last_page' => $ingresos->lastPage(),
                'per_page' => $ingresos->perPage(),
                'total' => $ingresos->total(),
            ],
        ]);
    }

    /**
     * @param  array<int, int>  $ids
     * @return array<int, array{total: int, origen: string, clases: array<int, array{clase: string, nombre: string, cantidad: int}>}>
     */
    private function resumenDanios(array $ids): array
    {
        if ($ids === []) {
            return [];
        }

        $resumen = [];
        $correcciones = CorreccionDanio::whereIn('idIngreso', $ids)->get();
        $conteoCorrecciones = [];

        foreach ($correcciones as $correccion) {
            $id = (int) $correccion->idIngreso;
            $conteoCorrecciones[$id] ??= [];
            $resumen[$id] = ['total' => 0, 'origen' => 'correcciones', 'clases' => []];

            if (! in_array($correccion->accion, ['correcto', 'otro_tipo', 'no_detectado'], true)) {
                continue;
            }

            $clase = $correccion->claseCorregida ?: $correccion->claseOriginal;
            if (! $clase) {
                continue;
            }

            $conteoCorrecciones[$id][$clase] = ($conteoCorrecciones[$id][$clase] ?? 0) + 1;
        }

        foreach ($conteoCorrecciones as $id => $conteo) {
            $clases = $this->formatearClases($conteo);
            $resumen[$id] = [
                'total' => array_sum(array_column($clases, 'cantidad')),
                'origen' => 'correcciones',
                'clases' => $clases,
            ];
        }

        $sinCorrecciones = array_values(array_diff($ids, array_keys($resumen)));
        if ($sinCorrecciones !== []) {
            $inferencias = InferenciaDanio::whereIn('idIngreso', $sinCorrecciones)
                ->orderByDesc('created_at')
                ->get()
                ->groupBy('idIngreso');

            foreach ($sinCorrecciones as $id) {
                $documentos = $inferencias->get($id, collect());
                $ultimaPorFoto = $documentos->groupBy('idFoto')->map(fn ($grupo) => $grupo->first());
                $conteo = [];

                foreach ($ultimaPorFoto as $documento) {
                    foreach (($documento->detecciones ?? []) as $deteccion) {
                        $clase = $deteccion['clase'] ?? null;
                        if ($clase) {
                            $conteo[$clase] = ($conteo[$clase] ?? 0) + 1;
                        }
                    }
                }

                $clases = $this->formatearClases($conteo);
                $resumen[$id] = [
                    'total' => array_sum(array_column($clases, 'cantidad')),
                    'origen' => $clases === [] ? 'sin_datos' : 'ia',
                    'clases' => $clases,
                ];
            }
        }

        return $resumen;
    }

    /**
     * @param  array<string, int>  $conteo
     * @return array<int, array{clase: string, nombre: string, cantidad: int}>
     */
    private function formatearClases(array $conteo): array
    {
        $clases = [];
        foreach ($conteo as $clase => $cantidad) {
            $clases[] = [
                'clase' => $clase,
                'nombre' => self::CLASES[$clase] ?? $clase,
                'cantidad' => (int) $cantidad,
            ];
        }

        usort($clases, fn ($a, $b) => $b['cantidad'] <=> $a['cantidad']);

        return $clases;
    }
}

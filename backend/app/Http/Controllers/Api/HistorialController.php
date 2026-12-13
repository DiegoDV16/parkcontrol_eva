<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\IngresoResource;
use App\Models\Ingreso;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HistorialController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'buscar' => ['nullable', 'string', 'max:80'],
            'estado' => ['nullable', 'in:todos,abierto,cerrado,anulado'],
            'campo_fecha' => ['nullable', 'in:ingreso,regreso'],
            'desde' => ['nullable', 'date'],
            'hasta' => ['nullable', 'date'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:5', 'max:500'],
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
                    ->orWhereRaw(
                        "UPPER(NVL(retiraNombres, '') || ' ' || NVL(retiraApellidoPaterno, '') || ' ' || NVL(retiraApellidoMaterno, '')) LIKE ?",
                        [$texto],
                    )
                    ->orWhereRaw('UPPER(retiraRut) LIKE ?', [$texto])
                    ->orWhereHas('vehiculo', fn ($vehiculo) => $vehiculo->whereRaw('UPPER(patente) LIKE ?', [$texto]))
                    ->orWhereHas('vehiculo.modelo', fn ($modelo) => $modelo->whereRaw('UPPER(modelo) LIKE ?', [$texto]))
                    ->orWhereHas('vehiculo.modelo.marca', fn ($marca) => $marca->whereRaw('UPPER(marca) LIKE ?', [$texto]));
            });
        }

        $estado = $datos['estado'] ?? 'todos';
        if ($estado !== 'todos') {
            $query->where('estado', $estado);
        }

        $campoFecha = ($datos['campo_fecha'] ?? 'ingreso') === 'regreso' ? 'fechaRegreso' : 'fechaInicio';

        if (! empty($datos['desde'])) {
            $query->whereRaw("{$campoFecha} >= TO_DATE(?, 'YYYY-MM-DD')", [$datos['desde']]);
        }

        if (! empty($datos['hasta'])) {
            $query->whereRaw("{$campoFecha} < TO_DATE(?, 'YYYY-MM-DD') + 1", [$datos['hasta']]);
        }

        $ingresos = $query
            ->orderByDesc('fechaInicio')
            ->orderByDesc('idIngreso')
            ->paginate((int) ($datos['per_page'] ?? 12));

        return response()->json([
            'data' => collect($ingresos->items())->map(
                fn (Ingreso $ingreso) => (new IngresoResource($ingreso))->resolve($request),
            ),
            'meta' => [
                'current_page' => $ingresos->currentPage(),
                'last_page' => $ingresos->lastPage(),
                'per_page' => $ingresos->perPage(),
                'total' => $ingresos->total(),
            ],
        ]);
    }
}

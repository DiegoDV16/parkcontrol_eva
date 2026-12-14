<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\IngresoResource;
use App\Models\Ingreso;
use App\Services\ObjetosOracleService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class JefaturaController extends Controller
{
    public function __construct(private readonly ObjetosOracleService $objetosOracle)
    {
    }

    /**
     * Ocupación por fila leída desde el cursor SYS_REFCURSOR de Oracle.
     */
    public function ocupacion(): JsonResponse
    {
        $filas = $this->ocupacionPorFila()->map(fn (array $fila): array => [
            'idFila' => $fila['idFila'],
            'fila' => $fila['fila'],
            'capacidad' => $fila['capacidadTotal'],
            'ocupadas' => $fila['ocupadas'],
            'libres' => $fila['libres'],
        ])->values();

        return response()->json([
            'data' => $filas,
            'origen' => 'Oracle pkg_parkcontrol.ocupacion_filas (SYS_REFCURSOR)',
        ]);
    }

    /**
     * Normaliza las filas que devuelve el cursor de ocupación de Oracle.
     *
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    private function ocupacionPorFila()
    {
        return collect($this->objetosOracle->ocupacionFilas())->map(function (object $fila): array {
            $capacidad = (int) ($fila->capacidadtotal ?? $fila->capacidadTotal ?? 0);
            $ocupadas = (int) ($fila->ocupadas ?? 0);

            return [
                'idFila' => (int) ($fila->idfila ?? $fila->idFila ?? 0),
                'fila' => $fila->fila ?? '',
                'capacidadTotal' => $capacidad,
                'ocupadas' => $ocupadas,
                'libres' => max(0, (int) ($fila->libres ?? ($capacidad - $ocupadas))),
            ];
        })->values();
    }

    /**
     * Panel de supervisión: ocupación, estadías activas, vuelos y recaudación.
     */
    public function resumen(): JsonResponse
    {
        $activos = Ingreso::with([
            'cliente',
            'vehiculo.modelo.marca',
            'vehiculo.tipo',
            'fila',
            'servicio',
            'categoriaServicio.tarifa',
            'tipoServicioLavado',
            'accesorios.servicio',
            'fotos',
        ])
            ->whereNull('fechaTermino')
            ->orderByDesc('idIngreso')
            ->get();

        // Las barras de ocupación se alimentan del cursor SYS_REFCURSOR,
        // no de un conteo duplicado en Eloquent.
        $filas = $this->ocupacionPorFila();

        $capacidad = (int) $filas->sum('capacidadTotal');
        $ocupadas = (int) $filas->sum('ocupadas');

        $hoy = Carbon::today();
        $inicioMes = Carbon::now()->startOfMonth();

        $recaudacionHoy = (float) DB::table('pago')
            ->whereDate('fechaPago', $hoy->toDateString())
            ->sum('monto');

        $recaudacionMes = (float) DB::table('pago')
            ->where('fechaPago', '>=', $inicioMes)
            ->sum('monto');

        $porMetodo = DB::table('pago')
            ->select('metodo', DB::raw('SUM(monto) as total'))
            ->whereDate('fechaPago', $hoy->toDateString())
            ->groupBy('metodo')
            ->orderBy('metodo')
            ->get()
            ->map(fn ($fila) => [
                'metodo' => $fila->metodo,
                'total' => (float) $fila->total,
            ])
            ->values();

        $ingresosHoy = Ingreso::whereDate('creadoEn', $hoy->toDateString())->count();

        $vuelos = $activos
            ->filter(fn (Ingreso $ingreso) => filled($ingreso->numeroVuelo) || filled($ingreso->fechaRegreso))
            ->map(function (Ingreso $ingreso): array {
                $estado = $this->estadoVuelo($ingreso);
                $minutos = null;

                if ($ingreso->fechaRegreso && $ingreso->horaRegreso) {
                    $llegada = Carbon::parse($ingreso->fechaRegreso.' '.$ingreso->horaRegreso);
                    $minutos = (int) round(($llegada->getTimestamp() - Carbon::now()->getTimestamp()) / 60);
                }

                return [
                    'idIngreso' => (int) $ingreso->idIngreso,
                    'patente' => $ingreso->vehiculo?->patente,
                    'cliente' => trim(implode(' ', array_filter([
                        $ingreso->cliente?->nombres,
                        $ingreso->cliente?->apellidoPaterno,
                        $ingreso->cliente?->apellidoMaterno,
                    ]))),
                    'fila' => $ingreso->fila?->fila,
                    'numeroVuelo' => $ingreso->numeroVuelo,
                    'fechaRegreso' => $ingreso->fechaRegreso,
                    'horaRegreso' => $ingreso->horaRegreso ? substr((string) $ingreso->horaRegreso, 0, 5) : null,
                    'estado' => $estado,
                    'minutos' => $minutos,
                ];
            })
            ->values();

        return response()->json([
            'kpis' => [
                'activos' => $activos->count(),
                'capacidad' => $capacidad,
                'ocupadas' => $ocupadas,
                'libres' => max(0, $capacidad - $ocupadas),
                'ocupacionPorcentaje' => $capacidad > 0
                    ? round($ocupadas / $capacidad * 100, 1)
                    : 0,
                'recaudacionHoy' => $recaudacionHoy,
                'recaudacionMes' => $recaudacionMes,
                'ingresosHoy' => $ingresosHoy,
                'llegadasProximas' => $vuelos->where('estado', 'PRÓXIMO')->count(),
            ],
            'filas' => $filas,
            'estadias' => IngresoResource::collection($activos)->resolve(),
            'vuelos' => $vuelos,
            'recaudacion' => [
                'hoy' => $recaudacionHoy,
                'mes' => $recaudacionMes,
                'porMetodo' => $porMetodo,
            ],
        ]);
    }

    private function estadoVuelo(Ingreso $ingreso): string
    {
        if (! filled($ingreso->numeroVuelo)) {
            return 'SIN PROGRAMAR';
        }

        if (! filled($ingreso->fechaRegreso) || ! filled($ingreso->horaRegreso)) {
            return 'PENDIENTE';
        }

        $llegada = Carbon::parse($ingreso->fechaRegreso.' '.$ingreso->horaRegreso);
        $minutos = (int) round(($llegada->getTimestamp() - Carbon::now()->getTimestamp()) / 60);

        if ($minutos < -30) {
            return 'LLEGADA VENCIDA';
        }

        if ($minutos <= 60) {
            return 'PRÓXIMO';
        }

        return 'PROGRAMADO';
    }
}

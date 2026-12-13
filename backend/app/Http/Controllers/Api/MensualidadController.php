<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMensualidadRequest;
use App\Http\Resources\SuscripcionMensualResource;
use App\Models\Cliente;
use App\Models\Modelo;
use App\Models\SuscripcionMensual;
use App\Models\Vehiculo;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class MensualidadController extends Controller
{
    private function montoMensual(): float
    {
        $valor = DB::table('configuracion')
            ->where('clave', 'mensualidad_monto')
            ->value('valor');

        return (float) ($valor ?? 60000);
    }

    public function index(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'buscar' => ['nullable', 'string', 'max:80'],
            'estado' => ['nullable', 'in:todas,activas,vencidas,canceladas'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = SuscripcionMensual::query()
            ->with(['cliente', 'vehiculo.modelo.marca', 'vehiculo.tipo']);

        $buscar = trim((string) ($datos['buscar'] ?? ''));
        if ($buscar !== '') {
            $texto = '%'.mb_strtoupper($buscar).'%';
            $query->where(function ($consulta) use ($texto): void {
                $consulta
                    ->whereHas('cliente', function ($cliente) use ($texto): void {
                        $cliente->whereRaw(
                            "UPPER(nombres || ' ' || apellidoPaterno || ' ' || NVL(apellidoMaterno, '')) LIKE ?",
                            [$texto],
                        )->orWhereRaw('UPPER(rut) LIKE ?', [$texto]);
                    })
                    ->orWhereHas('vehiculo', fn ($vehiculo) => $vehiculo->whereRaw('UPPER(patente) LIKE ?', [$texto]))
                    ->orWhereHas('vehiculo.modelo', fn ($modelo) => $modelo->whereRaw('UPPER(modelo) LIKE ?', [$texto]))
                    ->orWhereHas('vehiculo.modelo.marca', fn ($marca) => $marca->whereRaw('UPPER(marca) LIKE ?', [$texto]));
            });
        }

        $estado = $datos['estado'] ?? 'todas';
        if ($estado === 'activas') {
            $query->where('estado', 'activa')->whereRaw('fechaFin >= TRUNC(SYSDATE)');
        } elseif ($estado === 'vencidas') {
            $query->where(function ($consulta): void {
                $consulta->where('estado', 'vencida')->orWhereRaw('fechaFin < TRUNC(SYSDATE)');
            });
        } elseif ($estado === 'canceladas') {
            $query->where('estado', 'cancelada');
        }

        $suscripciones = $query->orderByDesc('idSuscripcion')->paginate((int) ($datos['per_page'] ?? 15));

        $activas = SuscripcionMensual::where('estado', 'activa')
            ->whereRaw('fechaFin >= TRUNC(SYSDATE)')
            ->count();
        $vencidas = SuscripcionMensual::where(function ($consulta): void {
            $consulta->where('estado', 'vencida')->orWhereRaw('fechaFin < TRUNC(SYSDATE)');
        })->where('estado', '!=', 'cancelada')->count();

        return response()->json([
            'data' => SuscripcionMensualResource::collection($suscripciones->items())->resolve($request),
            'resumen' => [
                'activas' => $activas,
                'vencidas' => $vencidas,
                'ingresoMensual' => $activas * $this->montoMensual(),
                'montoMensual' => $this->montoMensual(),
            ],
            'meta' => [
                'current_page' => $suscripciones->currentPage(),
                'last_page' => $suscripciones->lastPage(),
                'per_page' => $suscripciones->perPage(),
                'total' => $suscripciones->total(),
            ],
        ]);
    }

    public function store(StoreMensualidadRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $modelo = Modelo::findOrFail($datos['idModelo']);

        $suscripcion = DB::transaction(function () use ($datos, $modelo): SuscripcionMensual {
            $cliente = Cliente::firstOrNew(['rut' => $datos['rut']]);
            $cliente->fill([
                'nombres' => $datos['nombres'],
                'apellidoPaterno' => $datos['apellidoPaterno'],
                'apellidoMaterno' => $datos['apellidoMaterno'] ?? null,
                'telefono' => $datos['telefono'] ?? null,
                'correo' => $datos['correo'] ?? null,
                'estado' => 1,
            ])->save();

            $vehiculo = Vehiculo::firstOrNew(['patente' => $datos['patente']]);

            if ($vehiculo->exists) {
                $activa = SuscripcionMensual::where('idVehiculo', $vehiculo->idVehiculo)
                    ->where('estado', 'activa')
                    ->whereRaw('fechaFin >= TRUNC(SYSDATE)')
                    ->exists();

                if ($activa) {
                    throw ValidationException::withMessages([
                        'patente' => 'Este vehículo ya tiene una mensualidad activa.',
                    ]);
                }
            }

            $vehiculo->fill([
                'idCliente' => $cliente->idCliente,
                'idModelo' => $modelo->idModelo,
                'idTipoVehiculo' => $modelo->idTipoVehiculo,
            ])->save();

            $inicio = Carbon::parse($datos['fechaInicio'])->startOfDay();
            $fin = $inicio->copy()->addMonthNoOverflow();

            return SuscripcionMensual::create([
                'idCliente' => $cliente->idCliente,
                'idVehiculo' => $vehiculo->idVehiculo,
                'fechaInicio' => $inicio->toDateString(),
                'fechaFin' => $fin->toDateString(),
                'monto' => $this->montoMensual(),
                'estado' => 'activa',
            ]);
        });

        $suscripcion->load(['cliente', 'vehiculo.modelo.marca', 'vehiculo.tipo']);

        return response()->json([
            'data' => new SuscripcionMensualResource($suscripcion),
            'message' => 'Cliente mensual registrado correctamente.',
        ], 201);
    }
}

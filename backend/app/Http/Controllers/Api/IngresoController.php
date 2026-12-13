<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CobrarIngresoRequest;
use App\Http\Requests\StoreIngresoRequest;
use App\Http\Resources\IngresoResource;
use App\Models\Cliente;
use App\Models\Fila;
use App\Models\Ingreso;
use App\Models\IngresoAccesorio;
use App\Models\Modelo;
use App\Models\ServicioExtra;
use App\Models\TarifaServicioLavado;
use App\Models\TipoServicioLavado;
use App\Models\Vehiculo;
use App\Services\ObjetosOracleService;
use App\Services\TarifaService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class IngresoController extends Controller
{
    public function __construct(private readonly ObjetosOracleService $objetosOracle)
    {
    }

    /**
     * Estimación de días y monto antes de registrar el ingreso.
     */
    public function estimar(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'idModelo' => ['required', 'integer', 'exists:modelo,idModelo'],
            'idTipoServicioLavado' => ['nullable', 'integer', 'exists:tipo_servicio_lavado,idTipoServicioLavado'],
            'muySucio' => ['boolean'],
            'accesorios' => ['nullable', 'array'],
            'accesorios.*.idServicioExtra' => ['required_with:accesorios', 'integer', 'exists:servicioextra,idServicioExtra'],
            'accesorios.*.cantidad' => ['required_with:accesorios', 'integer', 'min:1', 'max:10'],
            'fechaInicio' => ['required', 'date'],
            'horaInicio' => ['required', 'date_format:H:i'],
            'fechaRegreso' => ['nullable', 'date'],
            'horaRegreso' => ['nullable', 'date_format:H:i'],
        ]);

        $modelo = Modelo::with(['tipo', 'categoriaServicio.tarifa'])
            ->findOrFail($datos['idModelo']);

        $categoria = $modelo->categoriaServicio;

        if (! $categoria || ! $categoria->tarifa || ! $modelo->idTipoVehiculo) {
            throw ValidationException::withMessages([
                'idModelo' => 'El modelo seleccionado no tiene un tipo y una tarifa configurados.',
            ]);
        }

        $muySucio = (bool) ($datos['muySucio'] ?? false);
        $servicio = $this->resolverServicioLavado(
            isset($datos['idTipoServicioLavado']) ? (int) $datos['idTipoServicioLavado'] : null,
            (int) $categoria->idCategoriaServicio,
            $muySucio,
        );
        $precioServicio = $servicio['precio'];
        $totalAccesorios = $this->totalAccesorios($datos['accesorios'] ?? []);

        $inicio = Carbon::parse($datos['fechaInicio'].' '.$datos['horaInicio']);
        $fin = ! empty($datos['fechaRegreso'])
            ? Carbon::parse($datos['fechaRegreso'].' '.($datos['horaRegreso'] ?? '00:00'))
            : now();

        $minutos = max(1, (int) ceil($inicio->diffInMinutes($fin, true)));
        $dias = TarifaService::diasCobrables($minutos);

        $monto = TarifaService::totalConFuncionOracle(
            $dias,
            (int) $categoria->idCategoriaServicio,
            $muySucio,
            $totalAccesorios,
            $servicio['id'],
        );

        return response()->json([
            'minutos' => $minutos,
            'dias' => $dias,
            'precioServicio' => $precioServicio,
            'accesorios' => $totalAccesorios,
            'monto' => $monto,
            'tipoVehiculo' => $modelo->tipo?->tipoVehiculo,
            'categoriaServicio' => $categoria->categoria,
            'idTipoServicioLavado' => $servicio['id'],
            'servicioLavado' => $servicio['nombre'],
            'precioNormal' => $servicio['precioNormal'],
            'precioMuySucio' => $servicio['precioMuySucio'],
            'origenTarifa' => 'Oracle fn_calcular_tarifa',
        ]);
    }

    /**
     * Ingresos activos (sin fecha de término) con monto proyectado.
     */
    public function index(): JsonResponse
    {
        $ingresos = Ingreso::with([
            'cliente',
            'vehiculo.modelo.marca',
            'vehiculo.tipo',
            'fila',
            'categoriaServicio',
            'tipoServicioLavado',
            'accesorios',
            'fotos',
        ])
            ->whereNull('fechaTermino')
            ->orderByDesc('idIngreso')
            ->paginate(15);

        return IngresoResource::collection($ingresos)->response();
    }

    /**
     * Registra una recepción en patio de forma transaccional.
     */
    public function store(StoreIngresoRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $usuario = $request->user();

        $modelo = Modelo::with(['tipo', 'categoriaServicio.tarifa'])
            ->findOrFail($datos['idModelo']);

        $categoria = $modelo->categoriaServicio;
        $idTipoVehiculo = $modelo->idTipoVehiculo;

        if (! $categoria || ! $categoria->tarifa || ! $idTipoVehiculo) {
            throw ValidationException::withMessages([
                'idModelo' => 'El modelo seleccionado no tiene un tipo y una tarifa configurados.',
            ]);
        }

        $muySucio = (bool) ($datos['muySucio'] ?? false);
        $servicio = $this->resolverServicioLavado(
            isset($datos['idTipoServicioLavado']) ? (int) $datos['idTipoServicioLavado'] : null,
            (int) $categoria->idCategoriaServicio,
            $muySucio,
        );
        $precioServicio = $servicio['precio'];
        $idServicioLavado = $servicio['id'];
        $accesorios = $datos['accesorios'] ?? [];

        // Valida los accesorios antes de abrir la transacción.
        $this->totalAccesorios($accesorios);

        $ingreso = DB::transaction(function () use ($datos, $usuario, $categoria, $idTipoVehiculo, $idServicioLavado, $muySucio, $precioServicio, $accesorios): Ingreso {
            $fila = DB::table('fila')
                ->where('idFila', $datos['idFila'])
                ->lockForUpdate()
                ->first();

            if (! $fila) {
                throw ValidationException::withMessages(['idFila' => 'La fila no existe.']);
            }

            $filaId = $fila->idFila ?? $fila->idfila;
            $capacidad = $fila->capacidadTotal ?? $fila->capacidadtotal;

            $ocupadas = DB::table('ingreso')
                ->where('idFilaEstacionamiento', $filaId)
                ->whereNull('fechaTermino')
                ->count();

            if ($ocupadas >= (int) $capacidad) {
                throw ValidationException::withMessages([
                    'idFila' => 'La fila seleccionada ya está completa.',
                ]);
            }

            $patente = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $datos['patente']) ?? '');
            $vehiculo = Vehiculo::firstOrNew(['patente' => $patente]);

            if ($vehiculo->exists) {
                $activo = Ingreso::where('idVehiculo', $vehiculo->idVehiculo)
                    ->whereNull('fechaTermino')
                    ->exists();

                if ($activo) {
                    throw ValidationException::withMessages([
                        'patente' => 'El vehículo ya tiene un ingreso activo.',
                    ]);
                }
            }

            $cliente = Cliente::firstOrNew(['rut' => $datos['rut']]);
            $cliente->fill([
                'nombres' => $datos['nombres'],
                'apellidoPaterno' => $datos['apellidoPaterno'],
                'apellidoMaterno' => $datos['apellidoMaterno'] ?? null,
                'telefono' => $datos['telefono'] ?? null,
                'correo' => $datos['correo'] ?? null,
                'estado' => 1,
            ]);
            $cliente->save();

            $vehiculo->fill([
                'idCliente' => $cliente->idCliente,
                'idModelo' => $datos['idModelo'],
                'idTipoVehiculo' => $idTipoVehiculo,
            ]);
            $vehiculo->save();

            $nuevo = Ingreso::create([
                'idServicioExtra' => null,
                'idCategoriaServicio' => $categoria->idCategoriaServicio,
                'idTipoServicioLavado' => $idServicioLavado,
                'muySucio' => $muySucio,
                'precioServicio' => $precioServicio,
                'idUsuario' => $usuario->idUsuario,
                'idVehiculo' => $vehiculo->idVehiculo,
                'idFilaEstacionamiento' => $filaId,
                'idCliente' => $cliente->idCliente,
                'fechaInicio' => $datos['fechaInicio'],
                'horaInicio' => $datos['horaInicio'],
                'fechaRegreso' => $datos['fechaRegreso'] ?? null,
                'horaRegreso' => $datos['horaRegreso'] ?? null,
                'numeroVuelo' => $datos['numeroVuelo'] ?? null,
                'llaves' => (int) ($datos['llaves'] ?? 0),
                'retiraOtraPersona' => (int) ($datos['retiraOtraPersona'] ?? false),
                'retiraRut' => ($datos['retiraOtraPersona'] ?? false) ? ($datos['retiraRut'] ?? null) : null,
                'retiraNombres' => ($datos['retiraOtraPersona'] ?? false) ? ($datos['retiraNombres'] ?? null) : null,
                'retiraApellidoPaterno' => ($datos['retiraOtraPersona'] ?? false) ? ($datos['retiraApellidoPaterno'] ?? null) : null,
                'retiraApellidoMaterno' => ($datos['retiraOtraPersona'] ?? false) ? ($datos['retiraApellidoMaterno'] ?? null) : null,
                'retiraTelefono' => ($datos['retiraOtraPersona'] ?? false) ? ($datos['retiraTelefono'] ?? null) : null,
                'observacion' => $datos['observacion'] ?? null,
                'estado' => 'abierto',
            ]);

            foreach ($accesorios as $accesorio) {
                $servicio = ServicioExtra::where('activo', 1)->find($accesorio['idServicioExtra']);

                if (! $servicio) {
                    throw ValidationException::withMessages([
                        'accesorios' => 'Uno de los accesorios seleccionados no está disponible.',
                    ]);
                }

                $cantidad = (int) $accesorio['cantidad'];
                $subtotal = round((float) $servicio->valor * $cantidad, 2);

                IngresoAccesorio::create([
                    'idIngreso' => $nuevo->idIngreso,
                    'idServicioExtra' => $servicio->idServicioExtra,
                    'cantidad' => $cantidad,
                    'precioUnitario' => $servicio->valor,
                    'subtotal' => $subtotal,
                ]);
            }

            return $nuevo;
        });

        $ingreso->load([
            'cliente',
            'vehiculo.modelo.marca',
            'vehiculo.tipo',
            'fila',
            'servicio',
            'categoriaServicio.tarifa',
            'tipoServicioLavado',
            'accesorios.servicio',
            'fotos',
        ]);

        return (new IngresoResource($ingreso))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Previsualiza días y monto para una llegada determinada.
     */
    public function preview(Request $request, Ingreso $ingreso): JsonResponse
    {
        $datos = $request->validate([
            'fechaRegreso' => ['required', 'date'],
            'horaRegreso' => ['required', 'date_format:H:i'],
        ]);

        [$minutos, $dias, $monto] = $this->calcularCobro(
            $ingreso,
            $datos['fechaRegreso'],
            $datos['horaRegreso'],
        );

        return response()->json([
            'minutos' => $minutos,
            'dias' => $dias,
            'monto' => $monto,
        ]);
    }

    /**
     * Registra la llegada real, el pago y libera la fila.
     */
    public function cobrar(CobrarIngresoRequest $request, Ingreso $ingreso): JsonResponse
    {
        if ($ingreso->estado !== 'abierto') {
            return response()->json(['message' => 'El ingreso ya fue cerrado o anulado.'], 422);
        }

        $datos = $request->validated();

        try {
            $resultado = DB::transaction(function () use ($ingreso, $datos, $request): array {
                $bloqueado = Ingreso::whereKey($ingreso->idIngreso)->lockForUpdate()->firstOrFail();

                if ($bloqueado->estado !== 'abierto') {
                    throw ValidationException::withMessages(['ingreso' => 'El ingreso ya fue cerrado.']);
                }

                // El procedimiento actualiza el ingreso, inserta el pago y libera la fila.
                $calculo = $this->objetosOracle->cerrarIngreso(
                    (int) $bloqueado->idIngreso,
                    $datos['fechaRegreso'],
                    $datos['horaRegreso'],
                    $datos['metodo'],
                    (int) $request->user()->idUsuario,
                    $datos['referencia'] ?? null,
                );

                return [$bloqueado->fresh(), $calculo];
            });
        } catch (ValidationException $excepcion) {
            throw $excepcion;
        } catch (\Throwable $excepcion) {
            report($excepcion);

            throw ValidationException::withMessages([
                'ingreso' => 'No se pudo cerrar el ingreso en Oracle. Inténtalo nuevamente.',
            ]);
        }

        [$cerrado, $calculo] = $resultado;
        $minutos = $calculo['minutos'];
        $dias = $calculo['dias'];
        $monto = $calculo['monto'];
        $vuelto = null;

        $cerrado->load([
            'cliente',
            'vehiculo.modelo.marca',
            'vehiculo.tipo',
            'fila',
            'servicio',
            'categoriaServicio.tarifa',
            'tipoServicioLavado',
            'accesorios.servicio',
            'fotos',
        ]);

        return response()->json([
            'data' => new IngresoResource($cerrado),
            'pago' => [
                'monto' => $monto,
                'vuelto' => $vuelto,
                'metodo' => $datos['metodo'],
            ],
            'minutos' => $minutos,
            'dias' => $dias,
            'message' => 'Cobro registrado correctamente.',
        ]);
    }

    /**
     * @return array{0: int, 1: int, 2: float}
     */
    private function calcularCobro(Ingreso $ingreso, string $fecha, string $hora): array
    {
        $ingreso->loadMissing(['accesorios']);

        $inicio = Carbon::parse($ingreso->fechaInicio.' '.$ingreso->horaInicio);
        $fin = Carbon::parse($fecha.' '.$hora);

        if ($fin->lt($inicio)) {
            throw ValidationException::withMessages([
                'fechaRegreso' => 'La llegada no puede ser anterior al ingreso.',
            ]);
        }

        $minutos = max(1, (int) ceil($inicio->diffInMinutes($fin, true)));
        $dias = TarifaService::diasCobrables($minutos);
        $monto = TarifaService::totalConFuncionOracle(
            $dias,
            $ingreso->idCategoriaServicio ? (int) $ingreso->idCategoriaServicio : null,
            (bool) $ingreso->muySucio,
            (float) $ingreso->accesorios->sum('subtotal'),
            $ingreso->idTipoServicioLavado ? (int) $ingreso->idTipoServicioLavado : null,
        );

        return [$minutos, $dias, $monto];
    }

    /**
     * Corrige datos de una recepción y reajusta el cobro si cambia el regreso.
     */
    public function update(Request $request, Ingreso $ingreso): JsonResponse
    {
        $datos = $request->validate([
            'nombres' => ['required', 'string', 'max:65'],
            'apellidoPaterno' => ['required', 'string', 'max:30'],
            'apellidoMaterno' => ['nullable', 'string', 'max:30'],
            'telefono' => ['nullable', 'string', 'max:13'],
            'correo' => ['nullable', 'email', 'max:65'],
            'fechaRegreso' => ['required', 'date'],
            'horaRegreso' => ['required', 'date_format:H:i'],
            'numeroVuelo' => ['nullable', 'string', 'max:12'],
            'idFilaEstacionamiento' => ['required', 'integer', 'exists:fila,idFila'],
            'llaves' => ['required', 'boolean'],
            'observacion' => ['nullable', 'string', 'max:500'],
        ], [
            'nombres.required' => 'Ingresa el nombre de quien retira.',
            'apellidoPaterno.required' => 'Ingresa el apellido paterno.',
            'fechaRegreso.required' => 'Indica la fecha de regreso.',
            'horaRegreso.required' => 'Indica la hora de regreso.',
            'horaRegreso.date_format' => 'La hora de regreso debe tener el formato HH:MM.',
        ]);

        $ingreso->loadMissing(['cliente', 'accesorios']);
        $montoAnterior = $this->montoActual($ingreso);

        if ($ingreso->estado === 'abierto' && (int) $datos['idFilaEstacionamiento'] !== (int) $ingreso->idFilaEstacionamiento) {
            $fila = Fila::findOrFail($datos['idFilaEstacionamiento']);
            $ocupadas = Ingreso::where('idFilaEstacionamiento', $datos['idFilaEstacionamiento'])
                ->whereNull('fechaTermino')
                ->where('idIngreso', '!=', $ingreso->idIngreso)
                ->count();

            if ($ocupadas >= (int) $fila->capacidadTotal) {
                throw ValidationException::withMessages([
                    'idFilaEstacionamiento' => 'La fila seleccionada ya está completa.',
                ]);
            }
        }

        $montoNuevo = $this->calcularCobro(
            $ingreso,
            $datos['fechaRegreso'],
            $datos['horaRegreso'],
        )[2];

        try {
            $actualizado = DB::transaction(function () use ($ingreso, $datos, $montoNuevo): Ingreso {
                $bloqueado = Ingreso::whereKey($ingreso->idIngreso)->lockForUpdate()->firstOrFail();
                $bloqueado->cliente->update([
                    'nombres' => $datos['nombres'],
                    'apellidoPaterno' => $datos['apellidoPaterno'],
                    'apellidoMaterno' => $datos['apellidoMaterno'] ?? null,
                    'telefono' => $datos['telefono'] ?? null,
                    'correo' => $datos['correo'] ?? null,
                ]);

                $cambios = [
                    'fechaRegreso' => $datos['fechaRegreso'],
                    'horaRegreso' => $datos['horaRegreso'],
                    'numeroVuelo' => $datos['numeroVuelo'] ?? null,
                    'idFilaEstacionamiento' => $datos['idFilaEstacionamiento'],
                    'llaves' => (int) $datos['llaves'],
                    'observacion' => $datos['observacion'] ?? null,
                ];

                if ($bloqueado->estado === 'cerrado') {
                    $cambios['montoTotal'] = $montoNuevo;
                }

                $bloqueado->update($cambios);

                if ($bloqueado->estado === 'cerrado') {
                    DB::table('pago')
                        ->where('idIngreso', $bloqueado->idIngreso)
                        ->update(['monto' => $montoNuevo, 'vuelto' => null]);
                }

                return $bloqueado->fresh();
            });
        } catch (\Throwable $excepcion) {
            report($excepcion);

            throw ValidationException::withMessages([
                'ingreso' => 'No se pudo actualizar la recepción. Inténtalo nuevamente.',
            ]);
        }

        $actualizado->load([
            'cliente',
            'vehiculo.modelo.marca',
            'vehiculo.tipo',
            'fila',
            'servicio',
            'categoriaServicio',
            'tipoServicioLavado',
            'accesorios.servicio',
        ]);

        return response()->json([
            'data' => new IngresoResource($actualizado),
            'montoAnterior' => $montoAnterior,
            'montoNuevo' => $montoNuevo,
            'diferencia' => round($montoNuevo - $montoAnterior, 0),
            'message' => 'Recepción actualizada correctamente.',
        ]);
    }

    private function montoActual(Ingreso $ingreso): float
    {
        if ($ingreso->estado === 'cerrado' && $ingreso->montoTotal !== null) {
            return (float) $ingreso->montoTotal;
        }

        if (! $ingreso->fechaRegreso) {
            return 0.0;
        }

        return $this->calcularCobro(
            $ingreso,
            $ingreso->fechaRegreso,
            $ingreso->horaRegreso ?? '00:00',
        )[2];
    }

    public function show(Ingreso $ingreso): JsonResponse
    {
        $ingreso->load([
            'cliente',
            'vehiculo.modelo.marca',
            'vehiculo.tipo',
            'fila',
            'servicio',
            'categoriaServicio.tarifa',
            'tipoServicioLavado',
            'accesorios.servicio',
            'fotos',
        ]);

        return (new IngresoResource($ingreso))->response();
    }

    /**
     * Resuelve el servicio realizado y su precio para la categoría del vehículo.
     *
     * @return array{id: int, nombre: string, precio: float, precioNormal: float, precioMuySucio: float|null}
     */
    private function resolverServicioLavado(
        ?int $idServicio,
        int $idCategoria,
        bool $muySucio,
    ): array {
        $servicio = $idServicio
            ? TipoServicioLavado::where('activo', 1)->find($idServicio)
            : TipoServicioLavado::where('activo', 1)->where('codigo', 'lavado')->first();

        if (! $servicio || (int) $servicio->activo !== 1) {
            throw ValidationException::withMessages([
                'idTipoServicioLavado' => 'El servicio de lavado seleccionado no está disponible.',
            ]);
        }

        $tarifa = TarifaServicioLavado::where('idCategoriaServicio', $idCategoria)
            ->where('idTipoServicioLavado', $servicio->idTipoServicioLavado)
            ->where('activo', 1)
            ->first();

        if (! $tarifa) {
            throw ValidationException::withMessages([
                'idTipoServicioLavado' => 'No existe una tarifa para este servicio y categoría.',
            ]);
        }

        $precioNormal = (float) $tarifa->precioNormal;
        $precioMuySucio = $tarifa->precioMuySucio !== null
            ? (float) $tarifa->precioMuySucio
            : null;

        return [
            'id' => (int) $servicio->idTipoServicioLavado,
            'nombre' => (string) $servicio->nombre,
            'precio' => $muySucio && $precioMuySucio !== null ? $precioMuySucio : $precioNormal,
            'precioNormal' => $precioNormal,
            'precioMuySucio' => $precioMuySucio,
        ];
    }

    /**
     * @param  array<int, array{idServicioExtra: int, cantidad: int}>  $accesorios
     */
    private function totalAccesorios(array $accesorios): float
    {
        if ($accesorios === []) {
            return 0.0;
        }

        $servicios = ServicioExtra::where('activo', 1)
            ->whereIn('idServicioExtra', array_column($accesorios, 'idServicioExtra'))
            ->get()
            ->keyBy('idServicioExtra');

        $total = 0.0;

        foreach ($accesorios as $accesorio) {
            $servicio = $servicios->get($accesorio['idServicioExtra']);

            if (! $servicio) {
                throw ValidationException::withMessages([
                    'accesorios' => 'Uno de los accesorios seleccionados no está disponible.',
                ]);
            }

            $total += (float) $servicio->valor * (int) $accesorio['cantidad'];
        }

        return round($total, 2);
    }
}

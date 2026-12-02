<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CobrarIngresoRequest;
use App\Http\Requests\StoreIngresoRequest;
use App\Http\Resources\IngresoResource;
use App\Models\CategoriaServicio;
use App\Models\Cliente;
use App\Models\Ingreso;
use App\Models\IngresoAccesorio;
use App\Models\ServicioExtra;
use App\Models\Vehiculo;
use App\Services\TarifaService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class IngresoController extends Controller
{
    /**
     * Estimación de días y monto antes de registrar el ingreso.
     */
    public function estimar(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'idCategoriaServicio' => ['required', 'integer', 'exists:categoria_servicio,idCategoriaServicio'],
            'muySucio' => ['boolean'],
            'accesorios' => ['nullable', 'array'],
            'accesorios.*.idServicioExtra' => ['required_with:accesorios', 'integer', 'exists:servicioextra,idServicioExtra'],
            'accesorios.*.cantidad' => ['required_with:accesorios', 'integer', 'min:1', 'max:10'],
            'fechaInicio' => ['required', 'date'],
            'horaInicio' => ['required', 'date_format:H:i'],
            'fechaRegreso' => ['nullable', 'date'],
            'horaRegreso' => ['nullable', 'date_format:H:i'],
        ]);

        $categoria = CategoriaServicio::with('tarifa')->findOrFail($datos['idCategoriaServicio']);
        $precioServicio = TarifaService::precioServicio(
            $categoria->tarifa,
            (bool) ($datos['muySucio'] ?? false),
        );
        $totalAccesorios = $this->totalAccesorios($datos['accesorios'] ?? []);

        $inicio = Carbon::parse($datos['fechaInicio'].' '.$datos['horaInicio']);
        $fin = ! empty($datos['fechaRegreso'])
            ? Carbon::parse($datos['fechaRegreso'].' '.($datos['horaRegreso'] ?? '00:00'))
            : now();

        $minutos = max(1, (int) ceil($inicio->diffInMinutes($fin, true)));
        $dias = TarifaService::diasCobrables($minutos);

        return response()->json([
            'minutos' => $minutos,
            'dias' => $dias,
            'precioServicio' => $precioServicio,
            'accesorios' => $totalAccesorios,
            'monto' => TarifaService::total($minutos, $precioServicio, $totalAccesorios),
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
            'servicio',
            'categoriaServicio.tarifa',
            'accesorios.servicio',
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

        $categoria = $this->resolverCategoria(
            $datos['idCategoriaServicio'] ?? null,
            (int) $datos['idTipoVehiculo'],
        );

        if (! $categoria || ! $categoria->tarifa) {
            throw ValidationException::withMessages([
                'idCategoriaServicio' => 'No existe una tarifa de lavado para esta categoría.',
            ]);
        }

        $muySucio = (bool) ($datos['muySucio'] ?? false);
        $precioServicio = TarifaService::precioServicio($categoria->tarifa, $muySucio);
        $accesorios = $datos['accesorios'] ?? [];

        // Valida los accesorios antes de abrir la transacción.
        $this->totalAccesorios($accesorios);

        $ingreso = DB::transaction(function () use ($datos, $usuario, $categoria, $muySucio, $precioServicio, $accesorios): Ingreso {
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
                'idTipoVehiculo' => $datos['idTipoVehiculo'],
            ]);
            $vehiculo->save();

            $nuevo = Ingreso::create([
                'idServicioExtra' => null,
                'idCategoriaServicio' => $categoria->idCategoriaServicio,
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

        $resultado = DB::transaction(function () use ($ingreso, $datos, $request): array {
            $bloqueado = Ingreso::whereKey($ingreso->idIngreso)->lockForUpdate()->firstOrFail();

            if ($bloqueado->estado !== 'abierto') {
                throw ValidationException::withMessages(['ingreso' => 'El ingreso ya fue cerrado.']);
            }

            [$minutos, $dias, $monto] = $this->calcularCobro(
                $bloqueado,
                $datos['fechaRegreso'],
                $datos['horaRegreso'],
            );

            $vuelto = null;

            $fin = Carbon::parse($datos['fechaRegreso'].' '.$datos['horaRegreso']);

            $bloqueado->fechaRegreso = $datos['fechaRegreso'];
            $bloqueado->horaRegreso = $datos['horaRegreso'];
            $bloqueado->fechaTermino = $datos['fechaRegreso'];
            $bloqueado->horaTermino = $fin->format('Y-m-d H:i:s');
            $bloqueado->montoTotal = $monto;
            $bloqueado->estado = 'cerrado';
            $bloqueado->save();

            DB::table('pago')->insert([
                'idIngreso' => $bloqueado->idIngreso,
                'idUsuario' => $request->user()->idUsuario,
                'metodo' => $datos['metodo'],
                'monto' => $monto,
                'vuelto' => $vuelto,
                'referencia' => $datos['referencia'] ?? null,
                'fechaPago' => now(),
            ]);

            return [$bloqueado, $minutos, $dias, $monto, $vuelto];
        });

        [$cerrado, $minutos, $dias, $monto, $vuelto] = $resultado;

        $cerrado->load([
            'cliente',
            'vehiculo.modelo.marca',
            'vehiculo.tipo',
            'fila',
            'servicio',
            'categoriaServicio.tarifa',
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
        $monto = TarifaService::total(
            $minutos,
            (float) ($ingreso->precioServicio ?? 0),
            (float) $ingreso->accesorios->sum('subtotal'),
        );

        return [$minutos, $dias, $monto];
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
            'accesorios.servicio',
            'fotos',
        ]);

        return (new IngresoResource($ingreso))->response();
    }

    private function resolverCategoria(?int $idCategoria, int $idTipoVehiculo): ?CategoriaServicio
    {
        if ($idCategoria) {
            return CategoriaServicio::with('tarifa')->find($idCategoria);
        }

        return CategoriaServicio::with('tarifa')
            ->whereHas('tiposVehiculo', fn ($query) => $query->where('idTipoVehiculo', $idTipoVehiculo))
            ->first();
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

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMovimientoRequest;
use App\Http\Resources\MovimientoMensualResource;
use App\Models\MovimientoFoto;
use App\Models\MovimientoMensual;
use App\Models\SuscripcionMensual;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class MovimientoMensualController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'buscar' => ['nullable', 'string', 'max:80'],
            'estado' => ['nullable', 'in:todos,dentro,fuera'],
        ]);

        $query = MovimientoMensual::query()
            ->with(['suscripcion.cliente', 'suscripcion.vehiculo.modelo.marca', 'fotos']);

        $buscar = trim((string) ($datos['buscar'] ?? ''));
        if ($buscar !== '') {
            $texto = '%'.mb_strtoupper($buscar).'%';
            $query->where(function ($consulta) use ($texto): void {
                $consulta
                    ->whereHas('suscripcion.cliente', function ($cliente) use ($texto): void {
                        $cliente->whereRaw(
                            "UPPER(nombres || ' ' || apellidoPaterno || ' ' || NVL(apellidoMaterno, '')) LIKE ?",
                            [$texto],
                        )->orWhereRaw('UPPER(rut) LIKE ?', [$texto]);
                    })
                    ->orWhereHas('suscripcion.vehiculo', fn ($vehiculo) => $vehiculo->whereRaw('UPPER(patente) LIKE ?', [$texto]));
            });
        }

        $estado = $datos['estado'] ?? 'todos';
        if ($estado === 'dentro') {
            $query->whereNull('fechaSalida');
        } elseif ($estado === 'fuera') {
            $query->whereNotNull('fechaSalida');
        }

        $movimientos = $query->orderByDesc('idMovimiento')->paginate(15);

        return response()->json([
            'data' => MovimientoMensualResource::collection($movimientos->items())->resolve($request),
            'resumen' => [
                'dentro' => MovimientoMensual::whereNull('fechaSalida')->count(),
                'fuera' => MovimientoMensual::whereNotNull('fechaSalida')->count(),
            ],
            'meta' => [
                'current_page' => $movimientos->currentPage(),
                'last_page' => $movimientos->lastPage(),
                'per_page' => $movimientos->perPage(),
                'total' => $movimientos->total(),
            ],
        ]);
    }

    public function store(StoreMovimientoRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $suscripcion = SuscripcionMensual::with(['cliente', 'vehiculo.modelo.marca'])->findOrFail($datos['idSuscripcion']);

        if ($suscripcion->estado_calculado !== 'activa') {
            throw ValidationException::withMessages([
                'idSuscripcion' => 'La mensualidad del cliente no está activa.',
            ]);
        }

        $abierto = MovimientoMensual::where('idSuscripcion', $suscripcion->idSuscripcion)
            ->whereNull('fechaSalida')
            ->exists();

        if ($abierto) {
            throw ValidationException::withMessages([
                'idSuscripcion' => 'Este cliente ya tiene un ingreso abierto. Registra primero su salida.',
            ]);
        }

        $movimiento = MovimientoMensual::create([
            'idSuscripcion' => $suscripcion->idSuscripcion,
            'fechaIngreso' => $datos['fechaIngreso'],
            'horaIngreso' => $datos['horaIngreso'],
        ]);

        $movimiento->load(['suscripcion.cliente', 'suscripcion.vehiculo.modelo.marca', 'fotos']);

        return response()->json([
            'data' => new MovimientoMensualResource($movimiento),
            'message' => 'Ingreso registrado correctamente.',
        ], 201);
    }

    public function salida(Request $request, MovimientoMensual $movimiento): JsonResponse
    {
        $datos = $request->validate([
            'fechaSalida' => ['required', 'date'],
            'horaSalida' => ['required', 'date_format:H:i'],
        ], [
            'fechaSalida.required' => 'Indica la fecha de salida.',
            'horaSalida.required' => 'Indica la hora de salida.',
        ]);

        if ($movimiento->fechaSalida !== null) {
            throw ValidationException::withMessages([
                'fechaSalida' => 'Este movimiento ya tiene una salida registrada.',
            ]);
        }

        $ingreso = Carbon::parse($movimiento->fechaIngreso.' '.$movimiento->horaIngreso);
        $salida = Carbon::parse($datos['fechaSalida'].' '.$datos['horaSalida']);

        if ($salida->lt($ingreso)) {
            throw ValidationException::withMessages([
                'fechaSalida' => 'La salida no puede ser anterior al ingreso.',
            ]);
        }

        $movimiento->update([
            'fechaSalida' => $datos['fechaSalida'],
            'horaSalida' => $datos['horaSalida'],
        ]);

        $movimiento->load(['suscripcion.cliente', 'suscripcion.vehiculo.modelo.marca', 'fotos']);

        return response()->json([
            'data' => new MovimientoMensualResource($movimiento),
            'message' => 'Salida registrada correctamente.',
        ]);
    }

    public function storeFoto(Request $request, MovimientoMensual $movimiento): JsonResponse
    {
        $request->validate([
            'foto' => ['required', 'image', 'max:25600'],
        ], [
            'foto.required' => 'Selecciona una fotografía.',
            'foto.image' => 'El archivo debe ser una imagen.',
            'foto.max' => 'La fotografía no puede superar los 25 MB.',
        ]);

        $ruta = $request->file('foto')->store('movimientos', 'public');

        $foto = MovimientoFoto::create([
            'idMovimiento' => $movimiento->idMovimiento,
            'ruta' => $ruta,
            'momento' => 'ingreso',
        ]);

        return response()->json([
            'data' => [
                'idFoto' => (int) $foto->idFoto,
                'url' => '/storage/'.$foto->ruta,
                'momento' => $foto->momento,
            ],
        ], 201);
    }

    public function destroyFoto(MovimientoFoto $foto): JsonResponse
    {
        if (Storage::disk('public')->exists($foto->ruta)) {
            Storage::disk('public')->delete($foto->ruta);
        }

        $foto->delete();

        return response()->json(['message' => 'Fotografía eliminada.']);
    }
}

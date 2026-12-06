<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateFilaRequest;
use App\Http\Resources\FilaResource;
use App\Models\Fila;
use App\Services\ObjetosOracleService;
use Illuminate\Http\JsonResponse;

class FilaController extends Controller
{
    public function __construct(private readonly ObjetosOracleService $objetosOracle)
    {
    }

    /**
     * Filas con su ocupación actual desde el cursor Oracle.
     */
    public function index(): JsonResponse
    {
        $filas = array_map(function (object $fila): array {
            $capacidad = (int) ($fila->capacidadtotal ?? $fila->capacidadTotal ?? 0);
            $ocupadas = (int) ($fila->ocupadas ?? 0);
            $libres = max(0, (int) ($fila->libres ?? ($capacidad - $ocupadas)));

            return [
                'idFila' => (int) ($fila->idfila ?? $fila->idFila ?? 0),
                'fila' => $fila->fila ?? '',
                'capacidadTotal' => $capacidad,
                'estado' => $libres > 0 ? 1 : 0,
                'ocupadas' => $ocupadas,
                'libres' => $libres,
            ];
        }, $this->objetosOracle->ocupacionFilas());

        return response()->json(['data' => array_values($filas)]);
    }

    /**
     * Actualiza la capacidad de una fila sin permitir sobrecupos.
     */
    public function update(UpdateFilaRequest $request, Fila $fila): JsonResponse
    {
        $datos = $request->validated();
        $ocupadas = $fila->ingresosActivos()->count();
        $nuevaCapacidad = (int) $datos['capacidadTotal'];

        if ($nuevaCapacidad < $ocupadas) {
            $mensaje = "La capacidad no puede ser menor a los {$ocupadas} vehículos activos.";

            return response()->json([
                'message' => $mensaje,
                'errors' => ['capacidadTotal' => [$mensaje]],
            ], 422);
        }

        $fila->capacidadTotal = $nuevaCapacidad;
        $fila->estado = $ocupadas >= $nuevaCapacidad ? 0 : 1;
        $fila->save();

        $fila->loadCount(['ingresosActivos as ocupadas']);

        return response()->json([
            'data' => new FilaResource($fila),
            'message' => 'Capacidad actualizada correctamente.',
        ]);
    }
}

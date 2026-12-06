<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\IncidenciaRequest;
use App\Models\Incidencia;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IncidenciaController extends Controller
{
    /**
     * Listado de incidencias almacenadas en MongoDB.
     */
    public function index(): JsonResponse
    {
        $incidencias = Incidencia::orderByDesc('created_at')->get();

        return response()->json([
            'data' => $incidencias->map(fn (Incidencia $incidencia) => $this->presentar($incidencia))->values(),
            'origen' => 'MongoDB · colección incidencias',
        ]);
    }

    /**
     * Crea una incidencia operativa en MongoDB.
     */
    public function store(IncidenciaRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $datos['estado'] = $datos['estado'] ?? 'abierta';
        $datos['patente'] = isset($datos['patente']) ? strtoupper($datos['patente']) : null;
        $datos['reportadoPor'] = $this->reportadoPor($request);

        $incidencia = Incidencia::create($datos);

        return response()->json([
            'data' => $this->presentar($incidencia),
            'message' => 'Incidencia registrada en MongoDB.',
        ], 201);
    }

    /**
     * Actualiza una incidencia existente.
     */
    public function update(IncidenciaRequest $request, string $id): JsonResponse
    {
        $incidencia = Incidencia::find($id);

        if (! $incidencia) {
            return response()->json(['message' => 'La incidencia no existe.'], 404);
        }

        $datos = $request->validated();
        $datos['estado'] = $datos['estado'] ?? $incidencia->estado ?? 'abierta';
        $datos['patente'] = isset($datos['patente']) ? strtoupper($datos['patente']) : null;

        $incidencia->fill($datos);
        $incidencia->save();

        return response()->json([
            'data' => $this->presentar($incidencia->fresh()),
            'message' => 'Incidencia actualizada en MongoDB.',
        ]);
    }

    /**
     * Elimina una incidencia de MongoDB.
     */
    public function destroy(string $id): JsonResponse
    {
        $incidencia = Incidencia::find($id);

        if (! $incidencia) {
            return response()->json(['message' => 'La incidencia no existe.'], 404);
        }

        $incidencia->delete();

        return response()->json(['message' => 'Incidencia eliminada de MongoDB.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function reportadoPor(Request $request): array
    {
        $usuario = $request->user();

        return [
            'idUsuario' => (int) $usuario->idUsuario,
            'nombre' => trim(implode(' ', array_filter([
                $usuario->nombres,
                $usuario->apellidoPaterno,
                $usuario->apellidoMaterno,
            ]))),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function presentar(Incidencia $incidencia): array
    {
        return [
            'id' => (string) $incidencia->getKey(),
            'tipo' => $incidencia->tipo,
            'gravedad' => $incidencia->gravedad,
            'estado' => $incidencia->estado,
            'patente' => $incidencia->patente,
            'fila' => $incidencia->fila,
            'fechaEvento' => $incidencia->fechaEvento,
            'descripcion' => $incidencia->descripcion,
            'reportadoPor' => $incidencia->reportadoPor,
            'creadoEn' => $incidencia->created_at?->toIso8601String(),
            'actualizadoEn' => $incidencia->updated_at?->toIso8601String(),
        ];
    }
}

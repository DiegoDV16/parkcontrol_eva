<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CorreccionDanio;
use App\Models\InferenciaDanio;
use App\Models\Ingreso;
use App\Models\InspeccionFoto;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class FotoInspeccionController extends Controller
{
    public function index(Request $request, Ingreso $ingreso): JsonResponse
    {
        return response()->json([
            'data' => $ingreso->fotos()->orderBy('idFoto')->get()->map(
                fn (InspeccionFoto $foto) => $this->formatear($request, $foto)
            )->values(),
        ]);
    }

    public function store(Request $request, Ingreso $ingreso): JsonResponse
    {
        $request->validate([
            'imagen' => ['required', 'file', 'mimes:jpeg,jpg,png,webp', 'max:25600'],
        ], [
            'imagen.required' => 'No se recibió la fotografía. Si es muy pesada, intenta con una imagen menor a 25 MB.',
            'imagen.file' => 'La fotografía no se subió correctamente.',
            'imagen.mimes' => 'La fotografía debe ser JPG, PNG o WebP.',
            'imagen.max' => 'La fotografía no puede superar los 25 MB.',
        ]);

        $ruta = $request->file('imagen')->store('inspecciones', 'public');

        $foto = InspeccionFoto::create([
            'idIngreso' => $ingreso->idIngreso,
            'ruta' => $ruta,
        ]);

        return response()->json(['data' => $this->formatear($request, $foto)], 201);
    }

    /**
     * Envía la fotografía al servicio YOLO de detección de daños.
     */
    public function detectar(Request $request, InspeccionFoto $foto): JsonResponse
    {
        $ruta = Storage::disk('public')->path($foto->ruta);

        if (! is_file($ruta)) {
            return response()->json(['message' => 'No se encontró el archivo de la fotografía.'], 404);
        }

        $url = rtrim((string) config('services.ml.url'), '/').'/predict';

        try {
            $respuesta = Http::timeout(120)
                ->attach('file', file_get_contents($ruta), basename($ruta))
                ->post($url);
        } catch (ConnectionException) {
            return response()->json([
                'message' => 'El servicio de detección no está disponible. Inicia el servicio ML e inténtalo nuevamente.',
            ], 503);
        }

        if (! $respuesta->successful()) {
            return response()->json([
                'message' => 'El servicio de detección no pudo analizar la fotografía.',
            ], 503);
        }

        $resultado = $respuesta->json();
        $resultado['idFoto'] = (int) $foto->idFoto;

        try {
            InferenciaDanio::create([
                'idFoto' => (int) $foto->idFoto,
                'idIngreso' => (int) $foto->idIngreso,
                'modelo' => $resultado['modelo'] ?? 'desconocido',
                'ancho' => $resultado['ancho'] ?? null,
                'alto' => $resultado['alto'] ?? null,
                'detecciones' => $resultado['detecciones'] ?? [],
                'ms' => $resultado['ms'] ?? null,
                'idUsuario' => (int) $request->user()->idUsuario,
            ]);
        } catch (\Throwable $excepcion) {
            // La detección es útil aunque el log documental falle.
            report($excepcion);
        }

        return response()->json($resultado);
    }

    /**
     * Guarda las correcciones del operador para construir el dataset de reentrenamiento.
     */
    public function corregir(Request $request, InspeccionFoto $foto): JsonResponse
    {
        $datos = $request->validate([
            'correcciones' => ['array', 'max:50'],
            'correcciones.*.accion' => ['required', 'in:correcto,falso_positivo,otro_tipo'],
            'correcciones.*.claseOriginal' => ['nullable', 'string', 'max:60'],
            'correcciones.*.claseCorregida' => ['nullable', 'string', 'max:60'],
            'correcciones.*.parte' => ['nullable', 'string', 'max:40'],
            'correcciones.*.bbox' => ['nullable', 'array', 'size:4'],
            'correcciones.*.bbox.*' => ['numeric'],
            'correcciones.*.confianza' => ['nullable', 'numeric', 'between:0,1'],
            'correcciones.*.nota' => ['nullable', 'string', 'max:300'],
            'noDetectados' => ['array', 'max:20'],
            'noDetectados.*.clase' => ['required', 'string', 'max:60'],
            'noDetectados.*.parte' => ['nullable', 'string', 'max:40'],
            'noDetectados.*.nota' => ['nullable', 'string', 'max:300'],
            'noDetectados.*.bbox' => ['nullable', 'array', 'size:4'],
            'noDetectados.*.bbox.*' => ['numeric'],
            'modelo' => ['nullable', 'string', 'max:80'],
        ], [
            'correcciones.*.accion.in' => 'La acción de la corrección no es válida.',
            'noDetectados.*.clase.required' => 'Selecciona el tipo de daño no detectado.',
        ]);

        $correcciones = $request->input('correcciones', []);
        $noDetectados = $request->input('noDetectados', []);

        if ($correcciones === [] && $noDetectados === []) {
            throw ValidationException::withMessages([
                'correcciones' => 'Registra al menos una corrección o un daño no detectado.',
            ]);
        }

        $modelo = $request->input('modelo');
        $creadas = 0;

        foreach ($correcciones as $correccion) {
            if ($correccion['accion'] === 'otro_tipo' && empty($correccion['claseCorregida'])) {
                throw ValidationException::withMessages([
                    'correcciones' => 'Selecciona el tipo correcto para la detección.',
                ]);
            }

            CorreccionDanio::create([
                'idFoto' => (int) $foto->idFoto,
                'idIngreso' => (int) $foto->idIngreso,
                'idUsuario' => (int) $request->user()->idUsuario,
                'modelo' => $modelo,
                'ruta' => $foto->ruta,
                'accion' => $correccion['accion'],
                'claseOriginal' => $correccion['claseOriginal'] ?? null,
                'claseCorregida' => $correccion['claseCorregida'] ?? null,
                'parte' => $correccion['parte'] ?? null,
                'bbox' => $correccion['bbox'] ?? null,
                'confianza' => $correccion['confianza'] ?? null,
                'nota' => $correccion['nota'] ?? null,
            ]);
            $creadas++;
        }

        foreach ($noDetectados as $noDetectado) {
            CorreccionDanio::create([
                'idFoto' => (int) $foto->idFoto,
                'idIngreso' => (int) $foto->idIngreso,
                'idUsuario' => (int) $request->user()->idUsuario,
                'modelo' => $modelo,
                'ruta' => $foto->ruta,
                'accion' => 'no_detectado',
                'claseOriginal' => null,
                'claseCorregida' => $noDetectado['clase'],
                'parte' => $noDetectado['parte'] ?? null,
                'bbox' => $noDetectado['bbox'] ?? null,
                'confianza' => null,
                'nota' => $noDetectado['nota'] ?? null,
            ]);
            $creadas++;
        }

        return response()->json([
            'message' => 'Corrección guardada. Gracias, ayuda a entrenar la próxima versión.',
            'total' => $creadas,
        ], 201);
    }

    public function destroy(InspeccionFoto $foto): JsonResponse
    {
        Storage::disk('public')->delete($foto->ruta);
        $foto->delete();

        return response()->json(['message' => 'Fotografía eliminada.']);
    }

    /**
     * @return array{idFoto: int, url: string}
     */
    private function formatear(Request $request, InspeccionFoto $foto): array
    {
        return [
            'idFoto' => (int) $foto->idFoto,
            'url' => '/storage/'.$foto->ruta,
        ];
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\OpenSkyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

class VueloController extends Controller
{
    public function __construct(private readonly OpenSkyService $openSky)
    {
    }

    public function cercanos(): JsonResponse
    {
        try {
            return response()->json(['data' => $this->openSky->vuelosCercanos()]);
        } catch (RuntimeException $error) {
            return response()->json([
                'message' => $error->getMessage(),
            ], 503);
        }
    }

    public function enVivo(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'numero' => ['required', 'string', 'max:12'],
        ]);

        try {
            return response()->json($this->openSky->estadoVuelo($datos['numero']));
        } catch (RuntimeException $error) {
            return response()->json([
                'message' => $error->getMessage(),
            ], 503);
        }
    }
}

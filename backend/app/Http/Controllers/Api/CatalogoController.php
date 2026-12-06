<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CategoriaServicio;
use App\Models\Marca;
use App\Models\ServicioExtra;
use App\Models\TarifaServicioLavado;
use App\Models\TipoServicioLavado;
use App\Models\TipoVehiculo;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class CatalogoController extends Controller
{
    /**
     * Catálogos para el formulario de recepción: marcas con modelos,
     * servicios extra, servicios de lavado y tipos de vehículo.
     */
    public function index(): JsonResponse
    {
        $payload = Cache::remember(
            'catalogos:vehiculos:v5',
            now()->addMinutes(10),
            function (): array {
                $marcas = Marca::with([
                    'modelos' => fn ($query) => $query
                        ->with(['tipo', 'categoriaServicio.tarifa'])
                        ->orderBy('modelo'),
                ])
                    ->orderBy('marca')
                    ->get(['idMarca', 'marca']);

                $categorias = CategoriaServicio::with('tarifa')
                    ->orderBy('idCategoriaServicio')
                    ->get()
                    ->map(fn (CategoriaServicio $categoria) => [
                        'idCategoriaServicio' => (int) $categoria->idCategoriaServicio,
                        'categoria' => $categoria->categoria,
                        'precioNormal' => (float) ($categoria->tarifa?->precioNormal ?? 0),
                        'precioMuySucio' => $categoria->tarifa?->precioMuySucio !== null
                            ? (float) $categoria->tarifa->precioMuySucio
                            : null,
                    ])
                    ->values()
                    ->all();

                return [
                    'marcas' => $marcas->map(fn (Marca $marca) => [
                        'idMarca' => (int) $marca->idMarca,
                        'marca' => $marca->marca,
                        'modelos' => $marca->modelos->map(fn ($modelo) => [
                            'idModelo' => (int) $modelo->idModelo,
                            'modelo' => $modelo->modelo,
                            'idTipoVehiculo' => $modelo->idTipoVehiculo !== null
                                ? (int) $modelo->idTipoVehiculo
                                : null,
                            'tipoVehiculo' => $modelo->tipo?->tipoVehiculo,
                            'idCategoriaServicio' => $modelo->idCategoriaServicio !== null
                                ? (int) $modelo->idCategoriaServicio
                                : null,
                            'categoria' => $modelo->categoriaServicio?->categoria,
                            'precioNormal' => (float) ($modelo->categoriaServicio?->tarifa?->precioNormal ?? 0),
                            'precioMuySucio' => $modelo->categoriaServicio?->tarifa?->precioMuySucio !== null
                                ? (float) $modelo->categoriaServicio->tarifa->precioMuySucio
                                : null,
                        ])->values()->all(),
                    ])->values()->all(),
                    'categorias' => $categorias,
                    'serviciosLavado' => TipoServicioLavado::where('activo', 1)
                        ->orderBy('orden')
                        ->get()
                        ->map(fn (TipoServicioLavado $servicio) => [
                            'idTipoServicioLavado' => (int) $servicio->idTipoServicioLavado,
                            'codigo' => $servicio->codigo,
                            'nombre' => $servicio->nombre,
                            'descripcion' => $servicio->descripcion,
                        ])
                        ->values()
                        ->all(),
                    'tarifasLavado' => TarifaServicioLavado::where('activo', 1)
                        ->orderBy('idCategoriaServicio')
                        ->orderBy('idTipoServicioLavado')
                        ->get()
                        ->map(fn (TarifaServicioLavado $tarifa) => [
                            'idCategoriaServicio' => (int) $tarifa->idCategoriaServicio,
                            'idTipoServicioLavado' => (int) $tarifa->idTipoServicioLavado,
                            'precioNormal' => (float) $tarifa->precioNormal,
                            'precioMuySucio' => $tarifa->precioMuySucio !== null
                                ? (float) $tarifa->precioMuySucio
                                : null,
                        ])
                        ->values()
                        ->all(),
                    'servicios' => ServicioExtra::where('activo', 1)
                        ->orderBy('servicioExtra')
                        ->get()
                        ->map(fn (ServicioExtra $servicio) => [
                            'idServicioExtra' => (int) $servicio->idServicioExtra,
                            'servicioExtra' => $servicio->servicioExtra,
                            'valor' => (float) $servicio->valor,
                        ])
                        ->values()
                        ->all(),
                    'tipos' => TipoVehiculo::orderBy('idTipoVehiculo')
                        ->get()
                        ->map(fn (TipoVehiculo $tipo) => [
                            'idTipoVehiculo' => (int) $tipo->idTipoVehiculo,
                            'tipoVehiculo' => $tipo->tipoVehiculo,
                            'idCategoriaServicio' => $tipo->idCategoriaServicio !== null
                                ? (int) $tipo->idCategoriaServicio
                                : null,
                        ])
                        ->values()
                        ->all(),
                ];
            },
        );

        return response()->json($payload);
    }
}

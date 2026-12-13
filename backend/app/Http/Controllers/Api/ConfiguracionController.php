<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class ConfiguracionController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json($this->payload());
    }

    public function update(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'tarifasEstadia' => ['required', 'array', 'min:1'],
            'tarifasEstadia.*.idTarifaEstadia' => ['required', 'integer', 'exists:tarifa_estadia,idTarifaEstadia'],
            'tarifasEstadia.*.precio' => ['required', 'numeric', 'min:0'],

            'categorias' => ['required', 'array', 'min:1'],
            'categorias.*.idCategoriaServicio' => ['required', 'integer', 'exists:categoria_servicio,idCategoriaServicio'],
            'categorias.*.precioNormal' => ['required', 'numeric', 'min:0'],
            'categorias.*.precioMuySucio' => ['nullable', 'numeric', 'min:0'],

            'tarifasLavado' => ['required', 'array'],
            'tarifasLavado.*.idTarifaServicioLavado' => ['required', 'integer', 'exists:tarifa_servicio_lavado,idTarifaServicioLavado'],
            'tarifasLavado.*.precioNormal' => ['required', 'numeric', 'min:0'],
            'tarifasLavado.*.precioMuySucio' => ['nullable', 'numeric', 'min:0'],

            'extras' => ['required', 'array'],
            'extras.*.idServicioExtra' => ['required', 'integer', 'exists:servicioextra,idServicioExtra'],
            'extras.*.valor' => ['required', 'numeric', 'min:0'],

            'mensualidad' => ['required', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($datos): void {
            foreach ($datos['tarifasEstadia'] as $tarifa) {
                DB::table('tarifa_estadia')
                    ->where('idTarifaEstadia', $tarifa['idTarifaEstadia'])
                    ->update(['precio' => $tarifa['precio']]);
            }

            foreach ($datos['categorias'] as $categoria) {
                DB::table('tarifa_servicio')
                    ->where('idCategoriaServicio', $categoria['idCategoriaServicio'])
                    ->update([
                        'precioNormal' => $categoria['precioNormal'],
                        'precioMuySucio' => $categoria['precioMuySucio'] ?? null,
                    ]);
            }

            foreach ($datos['tarifasLavado'] as $tarifa) {
                DB::table('tarifa_servicio_lavado')
                    ->where('idTarifaServicioLavado', $tarifa['idTarifaServicioLavado'])
                    ->update([
                        'precioNormal' => $tarifa['precioNormal'],
                        'precioMuySucio' => $tarifa['precioMuySucio'] ?? null,
                    ]);
            }

            foreach ($datos['extras'] as $extra) {
                DB::table('servicioextra')
                    ->where('idServicioExtra', $extra['idServicioExtra'])
                    ->update(['valor' => $extra['valor']]);
            }

            DB::table('configuracion')->updateOrInsert(
                ['clave' => 'mensualidad_monto'],
                ['valor' => (string) $datos['mensualidad'], 'descripcion' => 'Valor mensual de clientes frecuentes'],
            );
        });

        Cache::forget('catalogos:vehiculos:v5');

        return response()->json([
            'message' => 'Tarifas actualizadas correctamente.',
            'data' => $this->payload(),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(): array
    {
        $tarifasEstadia = DB::table('tarifa_estadia')
            ->where('activo', 1)
            ->orderBy('desdeDia')
            ->get()
            ->map(fn ($fila) => [
                'idTarifaEstadia' => (int) $this->campo($fila, 'idTarifaEstadia'),
                'desdeDia' => (int) $this->campo($fila, 'desdeDia'),
                'hastaDia' => (int) $this->campo($fila, 'hastaDia'),
                'precio' => (float) $this->campo($fila, 'precio'),
                'porDia' => (bool) $this->campo($fila, 'porDia'),
            ])
            ->values();

        $categorias = DB::table('categoria_servicio as c')
            ->leftJoin('tarifa_servicio as t', 't.idCategoriaServicio', '=', 'c.idCategoriaServicio')
            ->orderBy('c.idCategoriaServicio')
            ->get([
                'c.idCategoriaServicio',
                'c.categoria',
                't.precioNormal',
                't.precioMuySucio',
            ])
            ->map(fn ($fila) => [
                'idCategoriaServicio' => (int) $this->campo($fila, 'idCategoriaServicio'),
                'categoria' => $this->campo($fila, 'categoria'),
                'precioNormal' => (float) ($this->campo($fila, 'precioNormal') ?? 0),
                'precioMuySucio' => $this->campo($fila, 'precioMuySucio') !== null
                    ? (float) $this->campo($fila, 'precioMuySucio')
                    : null,
            ])
            ->values();

        $serviciosLavado = DB::table('tipo_servicio_lavado')
            ->where('activo', 1)
            ->orderBy('orden')
            ->get(['idTipoServicioLavado', 'codigo', 'nombre'])
            ->map(fn ($fila) => [
                'idTipoServicioLavado' => (int) $this->campo($fila, 'idTipoServicioLavado'),
                'codigo' => $this->campo($fila, 'codigo'),
                'nombre' => $this->campo($fila, 'nombre'),
            ])
            ->values();

        $tarifasLavado = DB::table('tarifa_servicio_lavado')
            ->where('activo', 1)
            ->orderBy('idCategoriaServicio')
            ->orderBy('idTipoServicioLavado')
            ->get()
            ->map(fn ($fila) => [
                'idTarifaServicioLavado' => (int) $this->campo($fila, 'idTarifaServicioLavado'),
                'idCategoriaServicio' => (int) $this->campo($fila, 'idCategoriaServicio'),
                'idTipoServicioLavado' => (int) $this->campo($fila, 'idTipoServicioLavado'),
                'precioNormal' => (float) $this->campo($fila, 'precioNormal'),
                'precioMuySucio' => $this->campo($fila, 'precioMuySucio') !== null
                    ? (float) $this->campo($fila, 'precioMuySucio')
                    : null,
            ])
            ->values();

        $extras = DB::table('servicioextra')
            ->where('activo', 1)
            ->orderBy('servicioExtra')
            ->get(['idServicioExtra', 'servicioExtra', 'valor'])
            ->map(fn ($fila) => [
                'idServicioExtra' => (int) $this->campo($fila, 'idServicioExtra'),
                'servicioExtra' => $this->campo($fila, 'servicioExtra'),
                'valor' => (float) $this->campo($fila, 'valor'),
            ])
            ->values();

        $mensualidad = DB::table('configuracion')
            ->where('clave', 'mensualidad_monto')
            ->value('valor');

        return [
            'tarifasEstadia' => $tarifasEstadia,
            'categorias' => $categorias,
            'serviciosLavado' => $serviciosLavado,
            'tarifasLavado' => $tarifasLavado,
            'extras' => $extras,
            'mensualidad' => (float) ($mensualidad ?? 60000),
        ];
    }

    private function campo(object $fila, string $nombre): mixed
    {
        $datos = (array) $fila;

        return $datos[$nombre]
            ?? $datos[strtoupper($nombre)]
            ?? $datos[strtolower($nombre)]
            ?? null;
    }
}

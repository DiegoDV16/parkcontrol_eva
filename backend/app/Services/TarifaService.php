<?php

namespace App\Services;

use App\Models\TarifaServicio;
use App\Models\TarifaServicioLavado;
use Illuminate\Support\Facades\DB;

class TarifaService
{
    public const ESTADIA = [
        'dia_1_2' => 10000,
        'dia_3_5' => 7000,
        'fijo_6_7' => 40000,
        'fijo_8_mas' => 50000,
    ];

    /**
     * Días cobrables: mínimo 1 y 5 horas de prórroga por día completo.
     */
    public static function diasCobrables(int $minutos): int
    {
        $horas = max(1, $minutos) / 60;
        $diasCompletos = (int) floor($horas / 24);
        $resto = $horas - ($diasCompletos * 24);

        if ($diasCompletos === 0) {
            return 1;
        }

        return $resto > 5 ? $diasCompletos + 1 : $diasCompletos;
    }

    public static function estadia(int $dias): float
    {
        $dias = max(1, $dias);

        if ($dias <= 2) {
            return (float) (self::ESTADIA['dia_1_2'] * $dias);
        }
        if ($dias <= 5) {
            return (float) (self::ESTADIA['dia_3_5'] * $dias);
        }
        if ($dias <= 7) {
            return (float) self::ESTADIA['fijo_6_7'];
        }

        return (float) self::ESTADIA['fijo_8_mas'];
    }

    public static function precioServicio(?TarifaServicio $tarifa, bool $muySucio): float
    {
        if (! $tarifa) {
            return 0;
        }

        if ($muySucio && $tarifa->precioMuySucio !== null) {
            return (float) $tarifa->precioMuySucio;
        }

        return (float) $tarifa->precioNormal;
    }

    public static function total(int $minutos, float $precioServicio = 0, float $accesorios = 0): float
    {
        $dias = self::diasCobrables($minutos);

        return round(self::estadia($dias) + $precioServicio + $accesorios, 0);
    }

    /**
     * Tarifa base calculada por la función Oracle fn_calcular_tarifa.
     * Incluye estadía + servicio realizado, sin accesorios.
     */
    public static function tarifaBaseOracle(
        int $dias,
        ?int $idCategoria,
        bool $muySucio,
        ?int $idServicioLavado = null,
    ): float {
        if (DB::connection()->getDriverName() !== 'oracle') {
            if ($idServicioLavado) {
                $tarifa = TarifaServicioLavado::where('idCategoriaServicio', $idCategoria)
                    ->where('idTipoServicioLavado', $idServicioLavado)
                    ->first();
                $precio = $muySucio && $tarifa?->precioMuySucio !== null
                    ? (float) $tarifa->precioMuySucio
                    : (float) ($tarifa?->precioNormal ?? 0);
            } else {
                $tarifa = $idCategoria
                    ? TarifaServicio::where('idCategoriaServicio', $idCategoria)->first()
                    : null;
                $precio = self::precioServicio($tarifa, $muySucio);
            }

            return self::estadia($dias) + $precio;
        }

        $fila = DB::connection('oracle')->selectOne(
            'SELECT fn_calcular_tarifa(?, ?, ?, ?) AS monto FROM dual',
            [max(1, $dias), $idCategoria ?? 0, $muySucio ? 1 : 0, $idServicioLavado],
        );

        return round((float) ($fila->monto ?? $fila->MONTO ?? 0), 2);
    }

    /**
     * Total mostrado en la API: función Oracle + accesorios.
     */
    public static function totalConFuncionOracle(
        int $dias,
        ?int $idCategoria,
        bool $muySucio,
        float $accesorios = 0,
        ?int $idServicioLavado = null,
    ): float {
        return round(
            self::tarifaBaseOracle($dias, $idCategoria, $muySucio, $idServicioLavado) + $accesorios,
            0,
        );
    }
}

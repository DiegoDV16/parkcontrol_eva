<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use PDO;

class ObjetosOracleService
{
    /**
     * Ejecuta la función PL/SQL que calcula estadía + servicio de lavado.
     */
    public function calcularTarifa(
        int $dias,
        ?int $idCategoria,
        bool $muySucio,
        ?int $idServicioLavado = null,
    ): float {
        $fila = DB::connection('oracle')->selectOne(
            'SELECT pkg_parkcontrol.calcular_tarifa(?, ?, ?, ?) AS monto FROM dual',
            [$dias, $idCategoria ?? 0, $muySucio ? 1 : 0, $idServicioLavado],
        );

        return round((float) ($fila->monto ?? $fila->MONTO ?? 0), 2);
    }

    /**
     * Ejecuta el procedimiento que cierra el ingreso, registra el pago y
     * devuelve el monto, los minutos y los días calculados por Oracle.
     *
     * @return array{monto: float, minutos: int, dias: int}
     */
    public function cerrarIngreso(
        int $idIngreso,
        string $fechaRegreso,
        string $horaRegreso,
        string $metodo,
        int $idUsuario,
        ?string $referencia,
    ): array {
        $pdo = DB::connection('oracle')->getPdo();

        $sql = 'begin pkg_parkcontrol.cerrar_ingreso(
                    :p_id_ingreso,
                    :p_fecha_regreso,
                    :p_hora_regreso,
                    :p_metodo,
                    :p_id_usuario,
                    :p_referencia,
                    :p_monto,
                    :p_minutos,
                    :p_dias
                ); end;';

        $stmt = $pdo->prepare($sql);

        $id = $idIngreso;
        $fecha = $fechaRegreso.' 00:00:00';
        $hora = $horaRegreso;
        $metodoBinding = $metodo;
        $usuario = $idUsuario;
        $referenciaBinding = $referencia ?? '';
        $monto = 0.0;
        $minutos = 0;
        $dias = 0;

        $stmt->bindParam(':p_id_ingreso', $id, PDO::PARAM_INT);
        $stmt->bindParam(':p_fecha_regreso', $fecha, PDO::PARAM_STR, 19);
        $stmt->bindParam(':p_hora_regreso', $hora, PDO::PARAM_STR, 5);
        $stmt->bindParam(':p_metodo', $metodoBinding, PDO::PARAM_STR, 15);
        $stmt->bindParam(':p_id_usuario', $usuario, PDO::PARAM_INT);
        $stmt->bindParam(':p_referencia', $referenciaBinding, PDO::PARAM_STR, 50);
        $stmt->bindParam(':p_monto', $monto, PDO::PARAM_STR, 40);
        $stmt->bindParam(':p_minutos', $minutos, PDO::PARAM_STR, 40);
        $stmt->bindParam(':p_dias', $dias, PDO::PARAM_STR, 40);

        $stmt->execute();

        return [
            'monto' => round((float) $monto, 2),
            'minutos' => (int) $minutos,
            'dias' => (int) $dias,
        ];
    }

    /**
     * Consume el cursor SYS_REFCURSOR de ocupación por fila.
     *
     * @return array<int, object>
     */
    public function ocupacionFilas(): array
    {
        return DB::connection('oracle')->executeProcedureWithCursor('pkg_parkcontrol.ocupacion_filas');
    }
}

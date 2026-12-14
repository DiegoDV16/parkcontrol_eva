CREATE OR REPLACE PACKAGE pkg_parkcontrol AS
    FUNCTION calcular_tarifa (
        p_dias            NUMBER,
        p_categoria       NUMBER,
        p_muy_sucio       NUMBER,
        p_servicio_lavado NUMBER DEFAULT NULL
    ) RETURN NUMBER;

    PROCEDURE cerrar_ingreso (
        p_id_ingreso    IN  NUMBER,
        p_fecha_regreso IN  DATE,
        p_hora_regreso  IN  VARCHAR2,
        p_metodo        IN  VARCHAR2,
        p_id_usuario    IN  NUMBER,
        p_referencia    IN  VARCHAR2,
        p_monto         OUT NUMBER,
        p_minutos       OUT NUMBER,
        p_dias          OUT NUMBER
    );

    PROCEDURE ocupacion_filas (
        p_cursor OUT SYS_REFCURSOR
    );

    PROCEDURE listar_ingresos_abiertos (
        p_cursor OUT SYS_REFCURSOR
    );

    FUNCTION total_recaudado (
        p_fecha DATE
    ) RETURN NUMBER;
END pkg_parkcontrol;
/

CREATE OR REPLACE PACKAGE BODY pkg_parkcontrol AS
    FUNCTION calcular_tarifa (
        p_dias            NUMBER,
        p_categoria       NUMBER,
        p_muy_sucio       NUMBER,
        p_servicio_lavado NUMBER DEFAULT NULL
    ) RETURN NUMBER
    IS
    BEGIN
        RETURN fn_calcular_tarifa(p_dias, p_categoria, p_muy_sucio, p_servicio_lavado);
    END calcular_tarifa;

    PROCEDURE cerrar_ingreso (
        p_id_ingreso    IN  NUMBER,
        p_fecha_regreso IN  DATE,
        p_hora_regreso  IN  VARCHAR2,
        p_metodo        IN  VARCHAR2,
        p_id_usuario    IN  NUMBER,
        p_referencia    IN  VARCHAR2,
        p_monto         OUT NUMBER,
        p_minutos       OUT NUMBER,
        p_dias          OUT NUMBER
    )
    IS
    BEGIN
        pr_cerrar_ingreso(
            p_id_ingreso,
            p_fecha_regreso,
            p_hora_regreso,
            p_metodo,
            p_id_usuario,
            p_referencia,
            p_monto,
            p_minutos,
            p_dias
        );
    END cerrar_ingreso;

    PROCEDURE ocupacion_filas (
        p_cursor OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        pr_ocupacion_filas(p_cursor);
    END ocupacion_filas;

    PROCEDURE listar_ingresos_abiertos (
        p_cursor OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        OPEN p_cursor FOR
            SELECT i.idIngreso,
                   v.patente,
                   c.nombres || ' ' || c.apellidoPaterno AS cliente,
                   f.fila,
                   i.fechaInicio,
                   i.horaInicio,
                   i.numeroVuelo
              FROM ingreso i
              JOIN vehiculo v ON v.idVehiculo = i.idVehiculo
              JOIN cliente c ON c.idCliente = i.idCliente
              JOIN fila f ON f.idFila = i.idFilaEstacionamiento
             WHERE i.estado = 'abierto'
             ORDER BY i.idIngreso DESC;
    END listar_ingresos_abiertos;

    FUNCTION total_recaudado (
        p_fecha DATE
    ) RETURN NUMBER
    IS
        v_total NUMBER := 0;
    BEGIN
        SELECT NVL(SUM(monto), 0)
          INTO v_total
          FROM pago
         WHERE TRUNC(fechaPago) = TRUNC(p_fecha);

        RETURN v_total;
    END total_recaudado;
END pkg_parkcontrol;
/

COMMIT;

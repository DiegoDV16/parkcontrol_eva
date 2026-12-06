ALTER SESSION SET NLS_DATE_FORMAT = 'YYYY-MM-DD';
ALTER SESSION SET NLS_TIMESTAMP_FORMAT = 'YYYY-MM-DD HH24:MI:SS';
SET SERVEROUTPUT ON
WHENEVER SQLERROR EXIT SQL.SQLCODE;

-- Datos mínimos para la defensa: un vehículo activo en patio.
-- Es idempotente por RUT, patente e ingreso activo.

DECLARE
    v_count          NUMBER;
    v_id_cliente     cliente.idCliente%TYPE;
    v_id_vehiculo    vehiculo.idVehiculo%TYPE;
    v_id_marca       marca.idMarca%TYPE;
    v_id_modelo      modelo.idModelo%TYPE;
    v_id_tipo        tipovehiculo.idTipoVehiculo%TYPE;
    v_id_categoria   categoria_servicio.idCategoriaServicio%TYPE;
    v_id_fila        fila.idFila%TYPE;
    v_id_usuario     usuario.idUsuario%TYPE;
    v_precio         tarifa_servicio.precioNormal%TYPE;
BEGIN
    SELECT COUNT(*) INTO v_count FROM cliente WHERE rut = '12.345.678-9';

    IF v_count = 0 THEN
        INSERT INTO cliente (rut, nombres, apellidoPaterno, apellidoMaterno, telefono, correo, estado)
        VALUES ('12.345.678-9', 'Cliente', 'Demostración', 'EFT', '+56911111111', 'demo@parkcontrol.cl', 1)
        RETURNING idCliente INTO v_id_cliente;
    ELSE
        SELECT idCliente INTO v_id_cliente FROM cliente WHERE rut = '12.345.678-9';
    END IF;

    SELECT idMarca INTO v_id_marca FROM marca WHERE marca = 'Toyota';
    SELECT idModelo INTO v_id_modelo
      FROM modelo
     WHERE idMarca = v_id_marca AND modelo = 'Yaris';
    SELECT idTipoVehiculo INTO v_id_tipo
      FROM tipovehiculo
     WHERE tipoVehiculo = 'SEDAN';
    SELECT idCategoriaServicio INTO v_id_categoria
      FROM categoria_servicio
     WHERE categoria = 'SEDAN';
    SELECT idFila INTO v_id_fila FROM fila WHERE fila = 'A';
    SELECT idUsuario INTO v_id_usuario
      FROM usuario
     WHERE correo = 'operador@parkcontrol.cl';
    SELECT precioNormal INTO v_precio
      FROM tarifa_servicio
     WHERE idCategoriaServicio = v_id_categoria AND activo = 1;

    SELECT COUNT(*) INTO v_count FROM vehiculo WHERE patente = 'DEMO01';

    IF v_count = 0 THEN
        INSERT INTO vehiculo (idCliente, patente, anio, color, idModelo, idTipoVehiculo)
        VALUES (v_id_cliente, 'DEMO01', 2022, 'Gris', v_id_modelo, v_id_tipo)
        RETURNING idVehiculo INTO v_id_vehiculo;
    ELSE
        SELECT idVehiculo INTO v_id_vehiculo FROM vehiculo WHERE patente = 'DEMO01';
    END IF;

    SELECT COUNT(*) INTO v_count
      FROM ingreso
     WHERE idVehiculo = v_id_vehiculo
       AND fechaTermino IS NULL;

    IF v_count = 0 THEN
        INSERT INTO ingreso (
            idCategoriaServicio, muySucio, precioServicio, idUsuario, idVehiculo,
            idFilaEstacionamiento, idCliente, fechaInicio, horaInicio,
            fechaRegreso, horaRegreso, numeroVuelo, llaves, observacion, estado
        ) VALUES (
            v_id_categoria, 0, v_precio, v_id_usuario, v_id_vehiculo,
            v_id_fila, v_id_cliente, TRUNC(SYSDATE) - 1, '09:00',
            TRUNC(SYSDATE) + 1, '10:00', 'DEMO01', 1, 'Ingreso preparado para la defensa EFT', 'abierto'
        );
        DBMS_OUTPUT.PUT_LINE('Ingreso demo DEMO01 creado.');
    ELSE
        DBMS_OUTPUT.PUT_LINE('DEMO01 ya tiene un ingreso activo; no se duplica.');
    END IF;
END;
/

COMMIT;

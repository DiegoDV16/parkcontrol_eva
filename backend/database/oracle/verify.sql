ALTER SESSION SET NLS_DATE_FORMAT = 'YYYY-MM-DD';
SET PAGESIZE 100
SET LINESIZE 180
SET SERVEROUTPUT ON

PROMPT ============================================================
PROMPT 1. Estado de los objetos creados para la EFT
PROMPT ============================================================
SELECT object_name, object_type, status
  FROM user_objects
 WHERE object_name IN (
       'TRG_INTENTO_LOGIN_BLOQUEO',
       'FN_CALCULAR_TARIFA',
       'PR_CERRAR_INGRESO',
       'PR_OCUPACION_FILAS'
 )
 ORDER BY object_name;

PROMPT ============================================================
PROMPT 2. Funcion de tarifa (SEDAN: 2 dias normal y muy sucio)
PROMPT ============================================================
SELECT fn_calcular_tarifa(2, 2, 0) AS normal,
       fn_calcular_tarifa(2, 2, 1) AS muy_sucio
  FROM dual;

PROMPT ============================================================
PROMPT 3. Cursor de ocupacion por fila
PROMPT ============================================================
VARIABLE c REFCURSOR
EXEC pr_ocupacion_filas(:c)
PRINT c

PROMPT ============================================================
PROMPT 4. Intentos y bloqueo registrados
PROMPT ============================================================
SELECT idUsuario, correo, intentosFallidos, bloqueado, bloqueadoEn
  FROM usuario
 WHERE bloqueado = 1
    OR intentosFallidos > 0
 ORDER BY idUsuario;

PROMPT ============================================================
PROMPT 5. Ultimos intentos de login
PROMPT ============================================================
SELECT idIntento, correo, ip, exitoso, creadoEn
  FROM intento_login
 ORDER BY idIntento DESC
 FETCH FIRST 10 ROWS ONLY;

PROMPT ============================================================
PROMPT 6. Tipo y tarifa automaticos por modelo
PROMPT ============================================================
SELECT m.marca,
       x.modelo,
       t.tipoVehiculo,
       c.categoria,
       ts.precioNormal,
       ts.precioMuySucio
  FROM modelo x
  JOIN marca m ON m.idMarca = x.idMarca
  JOIN tipovehiculo t ON t.idTipoVehiculo = x.idTipoVehiculo
  JOIN categoria_servicio c ON c.idCategoriaServicio = x.idCategoriaServicio
  JOIN tarifa_servicio ts ON ts.idCategoriaServicio = c.idCategoriaServicio
 WHERE (m.marca = 'Citroen' AND x.modelo = 'C3')
    OR (m.marca = 'Ford' AND x.modelo = 'F-150')
    OR (m.marca = 'Toyota' AND x.modelo = 'Hilux')
    OR (m.marca = 'Volvo' AND x.modelo = 'V60')
 ORDER BY m.marca, x.modelo;

PROMPT ============================================================
PROMPT 7. Servicios realizados y precios por categoria
PROMPT ============================================================
SELECT c.categoria,
       tsl.nombre AS servicio,
       ts.precioNormal,
       ts.precioMuySucio
  FROM tarifa_servicio_lavado ts
  JOIN categoria_servicio c ON c.idCategoriaServicio = ts.idCategoriaServicio
  JOIN tipo_servicio_lavado tsl ON tsl.idTipoServicioLavado = ts.idTipoServicioLavado
 WHERE c.categoria IN ('CITY CAR', 'SEDAN', 'PICKUP FULL SIZE')
 ORDER BY c.idCategoriaServicio, tsl.orden;

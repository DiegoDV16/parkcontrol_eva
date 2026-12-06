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

-- Refuerza el respaldo diario: una sola solicitud por día.
-- Se aplica sobre bases ya creadas con la migración 014.
CREATE UNIQUE INDEX uq_backup_diario
    ON backup_control (TRUNC(CAST(solicitadoEn AS DATE)));

CREATE OR REPLACE TRIGGER trg_backup_cierre_ingreso
AFTER UPDATE OF estado ON ingreso
FOR EACH ROW
WHEN (NEW.estado = 'cerrado' AND OLD.estado <> 'cerrado')
DECLARE
    v_existe NUMBER;
BEGIN
    SELECT COUNT(*)
      INTO v_existe
      FROM backup_control
     WHERE TRUNC(solicitadoEn) = TRUNC(CAST(SYSTIMESTAMP AS DATE));

    IF v_existe = 0 THEN
        pkg_parkcontrol.solicitar_backup(
            'Cierre de ingreso ' || :NEW.idIngreso,
            :NEW.idIngreso
        );
    END IF;
EXCEPTION
    WHEN DUP_VAL_ON_INDEX THEN
        -- Otra sesión creó la solicitud diaria entre el conteo y el INSERT.
        NULL;
END;
/

COMMIT;

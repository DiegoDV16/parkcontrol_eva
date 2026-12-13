ALTER TABLE ingreso ADD (
    retiraOtraPersona    NUMBER(1) DEFAULT 0 NOT NULL,
    retiraRut            VARCHAR2(13 CHAR),
    retiraNombres        VARCHAR2(65 CHAR),
    retiraApellidoPaterno VARCHAR2(30 CHAR),
    retiraApellidoMaterno VARCHAR2(30 CHAR),
    retiraTelefono       VARCHAR2(13 CHAR)
);

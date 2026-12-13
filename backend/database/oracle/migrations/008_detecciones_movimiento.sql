ALTER TABLE movimiento_foto ADD (
    deteccionesJson CLOB,
    modelo          VARCHAR2(80 CHAR),
    ancho           NUMBER,
    alto            NUMBER,
    ms              NUMBER(10,1)
);

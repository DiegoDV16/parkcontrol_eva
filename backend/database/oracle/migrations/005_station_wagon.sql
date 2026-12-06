ALTER SESSION SET NLS_DATE_FORMAT = 'YYYY-MM-DD';
ALTER SESSION SET NLS_TIMESTAMP_FORMAT = 'YYYY-MM-DD HH24:MI:SS';
WHENEVER SQLERROR EXIT SQL.SQLCODE;

-- Station wagon / rural: carrocería familiar derivada de un sedán.
-- Se cobra con la misma categoría de SUV-CAMIONETA 2 corridas ($18.000/$20.000).
INSERT INTO tipovehiculo (tipoVehiculo, idCategoriaServicio)
SELECT 'STATION WAGON', idCategoriaServicio
  FROM categoria_servicio
 WHERE categoria = 'SUV / CAMIONETA 2 CORRIDAS'
   AND NOT EXISTS (SELECT 1 FROM tipovehiculo WHERE tipoVehiculo = 'STATION WAGON');

UPDATE modelo
   SET idTipoVehiculo = (SELECT idTipoVehiculo FROM tipovehiculo WHERE tipoVehiculo = 'STATION WAGON'),
       idCategoriaServicio = (SELECT idCategoriaServicio FROM categoria_servicio WHERE categoria = 'SUV / CAMIONETA 2 CORRIDAS')
 WHERE (modelo = 'V60' AND idMarca = (SELECT idMarca FROM marca WHERE marca = 'Volvo'))
    OR (modelo = 'V90' AND idMarca = (SELECT idMarca FROM marca WHERE marca = 'Volvo'))
    OR (modelo = 'Outback' AND idMarca = (SELECT idMarca FROM marca WHERE marca = 'Subaru'));

COMMIT;

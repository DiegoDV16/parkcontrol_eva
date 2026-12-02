ALTER SESSION SET NLS_DATE_FORMAT = 'YYYY-MM-DD';
ALTER SESSION SET NLS_TIMESTAMP_FORMAT = 'YYYY-MM-DD HH24:MI:SS';
WHENEVER SQLERROR EXIT SQL.SQLCODE;

INSERT INTO rol (rol) VALUES ('Administrador');
INSERT INTO rol (rol) VALUES ('Operador');
INSERT INTO rol (rol) VALUES ('Jefatura');

INSERT INTO usuario (idRol, rut, nombres, apellidoPaterno, apellidoMaterno, correo, contrasena, estado)
SELECT idRol, '11.111.111-1', 'Administrador', 'ParkControl', NULL, 'admin@parkcontrol.cl',
       '$2y$10$ip9ePcPZZ6LT672HSkdSAeqLW3fHd3/EB2DEpcziQvGUtIV7ifYWS', 1
FROM rol WHERE rol = 'Administrador';

INSERT INTO usuario (idRol, rut, nombres, apellidoPaterno, apellidoMaterno, correo, contrasena, estado)
SELECT idRol, '22.222.222-2', 'Operador', 'ParkControl', NULL, 'operador@parkcontrol.cl',
       '$2y$12$PiB.41ew.S2HAcCrnkFTvew5W/48Cy3opRtIV2UEE7GP4.DGE3VNm', 1
FROM rol WHERE rol = 'Operador';

INSERT INTO usuario (idRol, rut, nombres, apellidoPaterno, apellidoMaterno, correo, contrasena, estado)
SELECT idRol, '33.333.333-3', 'Jefatura', 'ParkControl', NULL, 'jefatura@parkcontrol.cl',
       '$2y$12$iSRM5mwyR86XcEwgpLNGaeTdY7MDAddyk6uevGHx0mU47PpA2h0Lu', 1
FROM rol WHERE rol = 'Jefatura';

INSERT INTO usuario (idRol, rut, nombres, apellidoPaterno, apellidoMaterno, correo, contrasena, estado)
SELECT idRol, '11.222.333-4', 'Operador', 'de', 'Parkcontrol', 'operador1@gmail.com',
       '$2y$12$uVNqMB2SgMEDzBN1KJlJ1.NkIXHCJ6bQhia6uf5pRc8Wt3EomxSeS', 1
FROM rol WHERE rol = 'Operador';

INSERT INTO categoria_servicio (categoria) VALUES ('CITY CAR');
INSERT INTO categoria_servicio (categoria) VALUES ('SEDAN');
INSERT INTO categoria_servicio (categoria) VALUES ('SUV, CAMIONETA Y JEEP (2 CORRIDAS)');
INSERT INTO categoria_servicio (categoria) VALUES ('JEEP Y SUV (3 CORRIDAS)');
INSERT INTO categoria_servicio (categoria) VALUES ('FORD 150');
INSERT INTO categoria_servicio (categoria) VALUES ('VAN');
INSERT INTO categoria_servicio (categoria) VALUES ('CARROCERIA CAMION');

INSERT INTO tarifa_servicio (idCategoriaServicio, precioNormal, precioMuySucio, activo)
SELECT idCategoriaServicio, 11000, 14000, 1 FROM categoria_servicio WHERE categoria = 'CITY CAR';
INSERT INTO tarifa_servicio (idCategoriaServicio, precioNormal, precioMuySucio, activo)
SELECT idCategoriaServicio, 15000, 18000, 1 FROM categoria_servicio WHERE categoria = 'SEDAN';
INSERT INTO tarifa_servicio (idCategoriaServicio, precioNormal, precioMuySucio, activo)
SELECT idCategoriaServicio, 18000, 20000, 1 FROM categoria_servicio WHERE categoria = 'SUV, CAMIONETA Y JEEP (2 CORRIDAS)';
INSERT INTO tarifa_servicio (idCategoriaServicio, precioNormal, precioMuySucio, activo)
SELECT idCategoriaServicio, 20000, 23000, 1 FROM categoria_servicio WHERE categoria = 'JEEP Y SUV (3 CORRIDAS)';
INSERT INTO tarifa_servicio (idCategoriaServicio, precioNormal, precioMuySucio, activo)
SELECT idCategoriaServicio, 25000, 28000, 1 FROM categoria_servicio WHERE categoria = 'FORD 150';
INSERT INTO tarifa_servicio (idCategoriaServicio, precioNormal, precioMuySucio, activo)
SELECT idCategoriaServicio, 24000, 26000, 1 FROM categoria_servicio WHERE categoria = 'VAN';
INSERT INTO tarifa_servicio (idCategoriaServicio, precioNormal, precioMuySucio, activo)
SELECT idCategoriaServicio, 40000, NULL, 1 FROM categoria_servicio WHERE categoria = 'CARROCERIA CAMION';

INSERT INTO tipovehiculo (tipoVehiculo, idCategoriaServicio)
SELECT 'SEDAN', idCategoriaServicio FROM categoria_servicio WHERE categoria = 'SEDAN';
INSERT INTO tipovehiculo (tipoVehiculo, idCategoriaServicio)
SELECT 'HATCHBACK', idCategoriaServicio FROM categoria_servicio WHERE categoria = 'CITY CAR';
INSERT INTO tipovehiculo (tipoVehiculo, idCategoriaServicio)
SELECT 'SUV', idCategoriaServicio FROM categoria_servicio WHERE categoria = 'SUV, CAMIONETA Y JEEP (2 CORRIDAS)';
INSERT INTO tipovehiculo (tipoVehiculo, idCategoriaServicio)
SELECT 'CAMIONETA', idCategoriaServicio FROM categoria_servicio WHERE categoria = 'SUV, CAMIONETA Y JEEP (2 CORRIDAS)';
INSERT INTO tipovehiculo (tipoVehiculo, idCategoriaServicio)
SELECT 'JEEP Y SUV 3 CORRIDAS', idCategoriaServicio FROM categoria_servicio WHERE categoria = 'JEEP Y SUV (3 CORRIDAS)';
INSERT INTO tipovehiculo (tipoVehiculo, idCategoriaServicio)
SELECT 'FORD 150', idCategoriaServicio FROM categoria_servicio WHERE categoria = 'FORD 150';
INSERT INTO tipovehiculo (tipoVehiculo, idCategoriaServicio)
SELECT 'VAN', idCategoriaServicio FROM categoria_servicio WHERE categoria = 'VAN';
INSERT INTO tipovehiculo (tipoVehiculo, idCategoriaServicio)
SELECT 'CARROCERIA CAMION', idCategoriaServicio FROM categoria_servicio WHERE categoria = 'CARROCERIA CAMION';

INSERT INTO fila (fila, capacidadTotal, estado) VALUES ('A', 20, 1);
INSERT INTO fila (fila, capacidadTotal, estado) VALUES ('E', 16, 1);
INSERT INTO fila (fila, capacidadTotal, estado) VALUES ('F', 16, 1);
INSERT INTO fila (fila, capacidadTotal, estado) VALUES ('L', 16, 1);
INSERT INTO fila (fila, capacidadTotal, estado) VALUES ('SEGUNDO PATIO', 16, 1);
INSERT INTO fila (fila, capacidadTotal, estado) VALUES ('G', 16, 1);

INSERT INTO servicioextra (servicioExtra, valor, activo) VALUES ('Lavado', 15000, 0);
INSERT INTO servicioextra (servicioExtra, valor, activo) VALUES ('Lavado y aspirado', 22000, 0);
INSERT INTO servicioextra (servicioExtra, valor, activo) VALUES ('Aspirado', 8000, 0);
INSERT INTO servicioextra (servicioExtra, valor, activo) VALUES ('Sin servicio', 0, 0);
INSERT INTO servicioextra (servicioExtra, valor, activo) VALUES ('Silla de bebé', 13000, 1);
INSERT INTO servicioextra (servicioExtra, valor, activo) VALUES ('Alzadores', 8000, 1);

INSERT INTO marca (marca) VALUES ('Toyota');
INSERT INTO marca (marca) VALUES ('Nissan');
INSERT INTO marca (marca) VALUES ('Hyundai');
INSERT INTO marca (marca) VALUES ('Kia');
INSERT INTO marca (marca) VALUES ('Ford');
INSERT INTO marca (marca) VALUES ('Chevrolet');

INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'Yaris' FROM marca WHERE marca = 'Toyota';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'Corolla' FROM marca WHERE marca = 'Toyota';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'RAV4' FROM marca WHERE marca = 'Toyota';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'Versa' FROM marca WHERE marca = 'Nissan';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'Kicks' FROM marca WHERE marca = 'Nissan';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'Accent' FROM marca WHERE marca = 'Hyundai';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'Tucson' FROM marca WHERE marca = 'Hyundai';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'Rio' FROM marca WHERE marca = 'Kia';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'Sportage' FROM marca WHERE marca = 'Kia';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'Ranger' FROM marca WHERE marca = 'Ford';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'F-150' FROM marca WHERE marca = 'Ford';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'Sail' FROM marca WHERE marca = 'Chevrolet';
INSERT INTO modelo (idMarca, modelo) SELECT idMarca, 'Silverado' FROM marca WHERE marca = 'Chevrolet';

COMMIT;

ALTER SESSION SET NLS_DATE_FORMAT = 'YYYY-MM-DD';
ALTER SESSION SET NLS_TIMESTAMP_FORMAT = 'YYYY-MM-DD HH24:MI:SS';
WHENEVER SQLERROR EXIT SQL.SQLCODE;

-- Amplia las columnas para nombres comerciales largos.
ALTER TABLE marca MODIFY (marca VARCHAR2(40 CHAR));
ALTER TABLE modelo MODIFY (modelo VARCHAR2(40 CHAR));

-- Catalogo chileno idempotente. Se puede ejecutar mas de una vez.
INSERT INTO marca (marca)
SELECT 'Toyota' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Toyota');

INSERT INTO marca (marca)
SELECT 'Nissan' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Nissan');

INSERT INTO marca (marca)
SELECT 'Hyundai' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Hyundai');

INSERT INTO marca (marca)
SELECT 'Kia' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Kia');

INSERT INTO marca (marca)
SELECT 'Ford' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Ford');

INSERT INTO marca (marca)
SELECT 'Chevrolet' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Chevrolet');

INSERT INTO marca (marca)
SELECT 'Suzuki' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Suzuki');

INSERT INTO marca (marca)
SELECT 'Mazda' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Mazda');

INSERT INTO marca (marca)
SELECT 'Honda' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Honda');

INSERT INTO marca (marca)
SELECT 'Mitsubishi' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Mitsubishi');

INSERT INTO marca (marca)
SELECT 'Subaru' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Subaru');

INSERT INTO marca (marca)
SELECT 'Volkswagen' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Volkswagen');

INSERT INTO marca (marca)
SELECT 'Peugeot' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Peugeot');

INSERT INTO marca (marca)
SELECT 'Renault' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Renault');

INSERT INTO marca (marca)
SELECT 'Citroen' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Citroen');

INSERT INTO marca (marca)
SELECT 'Fiat' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Fiat');

INSERT INTO marca (marca)
SELECT 'Jeep' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Jeep');

INSERT INTO marca (marca)
SELECT 'Ram' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Ram');

INSERT INTO marca (marca)
SELECT 'Dodge' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Dodge');

INSERT INTO marca (marca)
SELECT 'Chrysler' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Chrysler');

INSERT INTO marca (marca)
SELECT 'BMW' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'BMW');

INSERT INTO marca (marca)
SELECT 'Audi' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Audi');

INSERT INTO marca (marca)
SELECT 'Mercedes-Benz' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Mercedes-Benz');

INSERT INTO marca (marca)
SELECT 'Volvo' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Volvo');

INSERT INTO marca (marca)
SELECT 'Lexus' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Lexus');

INSERT INTO marca (marca)
SELECT 'Porsche' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Porsche');

INSERT INTO marca (marca)
SELECT 'Mini' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Mini');

INSERT INTO marca (marca)
SELECT 'Tesla' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Tesla');

INSERT INTO marca (marca)
SELECT 'BYD' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'BYD');

INSERT INTO marca (marca)
SELECT 'MG' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'MG');

INSERT INTO marca (marca)
SELECT 'Chery' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Chery');

INSERT INTO marca (marca)
SELECT 'Great Wall' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Great Wall');

INSERT INTO marca (marca)
SELECT 'Haval' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Haval');

INSERT INTO marca (marca)
SELECT 'Changan' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Changan');

INSERT INTO marca (marca)
SELECT 'GAC' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'GAC');

INSERT INTO marca (marca)
SELECT 'Jetour' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Jetour');

INSERT INTO marca (marca)
SELECT 'Omoda' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Omoda');

INSERT INTO marca (marca)
SELECT 'JAC' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'JAC');

INSERT INTO marca (marca)
SELECT 'Maxus' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Maxus');

INSERT INTO marca (marca)
SELECT 'DFSK' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'DFSK');

INSERT INTO marca (marca)
SELECT 'Foton' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Foton');

INSERT INTO marca (marca)
SELECT 'JMC' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'JMC');

INSERT INTO marca (marca)
SELECT 'Isuzu' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Isuzu');

INSERT INTO marca (marca)
SELECT 'SsangYong' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'SsangYong');

INSERT INTO marca (marca)
SELECT 'Land Rover' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Land Rover');

INSERT INTO marca (marca)
SELECT 'Jaguar' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Jaguar');

INSERT INTO marca (marca)
SELECT 'Alfa Romeo' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Alfa Romeo');

INSERT INTO marca (marca)
SELECT 'DS' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'DS');

INSERT INTO marca (marca)
SELECT 'Cupra' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Cupra');

INSERT INTO marca (marca)
SELECT 'Seat' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Seat');

INSERT INTO marca (marca)
SELECT 'Skoda' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Skoda');

INSERT INTO marca (marca)
SELECT 'Opel' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Opel');

INSERT INTO marca (marca)
SELECT 'Iveco' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Iveco');

INSERT INTO marca (marca)
SELECT 'MAN' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'MAN');

INSERT INTO marca (marca)
SELECT 'Maserati' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Maserati');

INSERT INTO marca (marca)
SELECT 'Lamborghini' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Lamborghini');

INSERT INTO marca (marca)
SELECT 'Bentley' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Bentley');

INSERT INTO marca (marca)
SELECT 'Rolls-Royce' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Rolls-Royce');

INSERT INTO marca (marca)
SELECT 'Mahindra' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM marca WHERE marca = 'Mahindra');

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Yaris'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Yaris'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Yaris Sedan'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Yaris Sedan'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Corolla'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Corolla'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Corolla Cross'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Corolla Cross'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Camry'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Camry'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'C-HR'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'C-HR'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'RAV4'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'RAV4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Fortuner'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Fortuner'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'SW4'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'SW4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Land Cruiser'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Land Cruiser'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Land Cruiser Prado'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Land Cruiser Prado'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Hilux'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Hilux'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tacoma'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tacoma'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tundra'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tundra'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Hiace'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Hiace'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Prius'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Prius'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'bZ4X'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'bZ4X'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Crown'
  FROM marca m
 WHERE m.marca = 'Toyota'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Crown'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'March'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'March'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Versa'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Versa'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Sentra'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Sentra'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Altima'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Altima'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Kicks'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Kicks'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Qashqai'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Qashqai'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X-Trail'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X-Trail'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Murano'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Murano'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Pathfinder'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Pathfinder'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Frontier'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Frontier'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Navara'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Navara'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'NP300'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'NP300'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Leaf'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Leaf'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ariya'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ariya'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Urvan'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Urvan'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Note'
  FROM marca m
 WHERE m.marca = 'Nissan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Note'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Grand i10'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Grand i10'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'i10'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'i10'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'i20'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'i20'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Accent'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Accent'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Elantra'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Elantra'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Sonata'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Sonata'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Venue'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Venue'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Creta'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Creta'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Kona'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Kona'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tucson'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tucson'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Santa Fe'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Santa Fe'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Palisade'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Palisade'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ioniq 5'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ioniq 5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ioniq 6'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ioniq 6'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'H-1'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'H-1'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Porter'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Porter'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Staria'
  FROM marca m
 WHERE m.marca = 'Hyundai'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Staria'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Morning'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Morning'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Picanto'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Picanto'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Rio'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Rio'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Soluto'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Soluto'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'K3'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'K3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Cerato'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Cerato'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Forte'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Forte'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'K5'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'K5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Stonic'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Stonic'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Niro'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Niro'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Seltos'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Seltos'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Sportage'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Sportage'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Sorento'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Sorento'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Carnival'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Carnival'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'K2500'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'K2500'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'EV6'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'EV6'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'EV9'
  FROM marca m
 WHERE m.marca = 'Kia'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'EV9'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Fiesta'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Fiesta'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Focus'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Focus'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Mondeo'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Mondeo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'EcoSport'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'EcoSport'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Puma'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Puma'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Escape'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Escape'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Edge'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Edge'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Explorer'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Explorer'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Everest'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Everest'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Territory'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Territory'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Bronco'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Bronco'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ranger'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ranger'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'F-150'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'F-150'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Maverick'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Maverick'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Transit'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Transit'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tourneo'
  FROM marca m
 WHERE m.marca = 'Ford'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tourneo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Spark'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Spark'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Spark GT'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Spark GT'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Onix'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Onix'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Joy'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Joy'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Aveo'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Aveo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Cruze'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Cruze'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Malibu'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Malibu'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tracker'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tracker'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Trax'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Trax'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Captiva'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Captiva'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Equinox'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Equinox'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Blazer'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Blazer'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Trailblazer'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Trailblazer'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tahoe'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tahoe'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Suburban'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Suburban'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Silverado'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Silverado'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Sail'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Sail'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Colorado'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Colorado'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'S10'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'S10'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Montana'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Montana'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Spin'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Spin'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Orlando'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Orlando'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'N300'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'N300'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Express'
  FROM marca m
 WHERE m.marca = 'Chevrolet'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Express'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Alto'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Alto'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Celerio'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Celerio'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Swift'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Swift'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Dzire'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Dzire'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Baleno'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Baleno'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ignis'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ignis'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Vitara'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Vitara'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Grand Vitara'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Grand Vitara'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'S-Cross'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'S-Cross'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Jimny'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Jimny'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ertiga'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ertiga'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'XL7'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'XL7'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Fronx'
  FROM marca m
 WHERE m.marca = 'Suzuki'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Fronx'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Mazda 2'
  FROM marca m
 WHERE m.marca = 'Mazda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Mazda 2'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Mazda 3'
  FROM marca m
 WHERE m.marca = 'Mazda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Mazda 3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Mazda 6'
  FROM marca m
 WHERE m.marca = 'Mazda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Mazda 6'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'CX-3'
  FROM marca m
 WHERE m.marca = 'Mazda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'CX-3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'CX-30'
  FROM marca m
 WHERE m.marca = 'Mazda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'CX-30'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'CX-5'
  FROM marca m
 WHERE m.marca = 'Mazda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'CX-5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'CX-50'
  FROM marca m
 WHERE m.marca = 'Mazda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'CX-50'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'CX-60'
  FROM marca m
 WHERE m.marca = 'Mazda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'CX-60'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'CX-9'
  FROM marca m
 WHERE m.marca = 'Mazda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'CX-9'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MX-5'
  FROM marca m
 WHERE m.marca = 'Mazda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MX-5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'BT-50'
  FROM marca m
 WHERE m.marca = 'Mazda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'BT-50'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Fit'
  FROM marca m
 WHERE m.marca = 'Honda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Fit'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'City'
  FROM marca m
 WHERE m.marca = 'Honda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'City'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Civic'
  FROM marca m
 WHERE m.marca = 'Honda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Civic'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Accord'
  FROM marca m
 WHERE m.marca = 'Honda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Accord'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'WR-V'
  FROM marca m
 WHERE m.marca = 'Honda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'WR-V'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'BR-V'
  FROM marca m
 WHERE m.marca = 'Honda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'BR-V'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'HR-V'
  FROM marca m
 WHERE m.marca = 'Honda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'HR-V'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'CR-V'
  FROM marca m
 WHERE m.marca = 'Honda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'CR-V'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Pilot'
  FROM marca m
 WHERE m.marca = 'Honda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Pilot'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Odyssey'
  FROM marca m
 WHERE m.marca = 'Honda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Odyssey'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Space Star'
  FROM marca m
 WHERE m.marca = 'Mitsubishi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Space Star'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Mirage'
  FROM marca m
 WHERE m.marca = 'Mitsubishi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Mirage'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Lancer'
  FROM marca m
 WHERE m.marca = 'Mitsubishi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Lancer'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'ASX'
  FROM marca m
 WHERE m.marca = 'Mitsubishi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'ASX'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Outlander'
  FROM marca m
 WHERE m.marca = 'Mitsubishi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Outlander'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Eclipse Cross'
  FROM marca m
 WHERE m.marca = 'Mitsubishi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Eclipse Cross'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Montero'
  FROM marca m
 WHERE m.marca = 'Mitsubishi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Montero'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Montero Sport'
  FROM marca m
 WHERE m.marca = 'Mitsubishi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Montero Sport'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'L200'
  FROM marca m
 WHERE m.marca = 'Mitsubishi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'L200'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Xpander'
  FROM marca m
 WHERE m.marca = 'Mitsubishi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Xpander'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Xforce'
  FROM marca m
 WHERE m.marca = 'Mitsubishi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Xforce'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Impreza'
  FROM marca m
 WHERE m.marca = 'Subaru'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Impreza'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Legacy'
  FROM marca m
 WHERE m.marca = 'Subaru'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Legacy'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Forester'
  FROM marca m
 WHERE m.marca = 'Subaru'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Forester'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'XV'
  FROM marca m
 WHERE m.marca = 'Subaru'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'XV'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Crosstrek'
  FROM marca m
 WHERE m.marca = 'Subaru'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Crosstrek'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Outback'
  FROM marca m
 WHERE m.marca = 'Subaru'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Outback'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'WRX'
  FROM marca m
 WHERE m.marca = 'Subaru'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'WRX'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'BRZ'
  FROM marca m
 WHERE m.marca = 'Subaru'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'BRZ'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Solterra'
  FROM marca m
 WHERE m.marca = 'Subaru'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Solterra'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Gol'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Gol'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Voyage'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Voyage'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Polo'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Polo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Virtus'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Virtus'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Golf'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Golf'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Jetta'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Jetta'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Passat'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Passat'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'T-Cross'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'T-Cross'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Taos'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Taos'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tiguan'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tiguan'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Touareg'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Touareg'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Amarok'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Amarok'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Saveiro'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Saveiro'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Transporter'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Transporter'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Crafter'
  FROM marca m
 WHERE m.marca = 'Volkswagen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Crafter'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '208'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '208'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '2008'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '2008'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '301'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '301'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '308'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '308'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '3008'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '3008'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '408'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '408'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '4008'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '4008'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '5008'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '5008'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '508'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '508'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Partner'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Partner'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Rifter'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Rifter'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Boxer'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Boxer'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Traveller'
  FROM marca m
 WHERE m.marca = 'Peugeot'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Traveller'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Kwid'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Kwid'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Sandero'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Sandero'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Logan'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Logan'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Stepway'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Stepway'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Clio'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Clio'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Megane'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Megane'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Duster'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Duster'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Captur'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Captur'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Koleos'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Koleos'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Oroch'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Oroch'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Kangoo'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Kangoo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Master'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Master'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Trafic'
  FROM marca m
 WHERE m.marca = 'Renault'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Trafic'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'C3'
  FROM marca m
 WHERE m.marca = 'Citroen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'C3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'C3 Aircross'
  FROM marca m
 WHERE m.marca = 'Citroen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'C3 Aircross'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'C4'
  FROM marca m
 WHERE m.marca = 'Citroen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'C4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'C4 Cactus'
  FROM marca m
 WHERE m.marca = 'Citroen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'C4 Cactus'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'C5 Aircross'
  FROM marca m
 WHERE m.marca = 'Citroen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'C5 Aircross'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Berlingo'
  FROM marca m
 WHERE m.marca = 'Citroen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Berlingo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Jumpy'
  FROM marca m
 WHERE m.marca = 'Citroen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Jumpy'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Jumper'
  FROM marca m
 WHERE m.marca = 'Citroen'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Jumper'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Mobi'
  FROM marca m
 WHERE m.marca = 'Fiat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Mobi'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Argo'
  FROM marca m
 WHERE m.marca = 'Fiat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Argo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Cronos'
  FROM marca m
 WHERE m.marca = 'Fiat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Cronos'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Pulse'
  FROM marca m
 WHERE m.marca = 'Fiat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Pulse'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Fastback'
  FROM marca m
 WHERE m.marca = 'Fiat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Fastback'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Strada'
  FROM marca m
 WHERE m.marca = 'Fiat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Strada'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Toro'
  FROM marca m
 WHERE m.marca = 'Fiat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Toro'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Fiorino'
  FROM marca m
 WHERE m.marca = 'Fiat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Fiorino'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ducato'
  FROM marca m
 WHERE m.marca = 'Fiat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ducato'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Scudo'
  FROM marca m
 WHERE m.marca = 'Fiat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Scudo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Renegade'
  FROM marca m
 WHERE m.marca = 'Jeep'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Renegade'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Compass'
  FROM marca m
 WHERE m.marca = 'Jeep'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Compass'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Cherokee'
  FROM marca m
 WHERE m.marca = 'Jeep'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Cherokee'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Grand Cherokee'
  FROM marca m
 WHERE m.marca = 'Jeep'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Grand Cherokee'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Wrangler'
  FROM marca m
 WHERE m.marca = 'Jeep'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Wrangler'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Gladiator'
  FROM marca m
 WHERE m.marca = 'Jeep'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Gladiator'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Commander'
  FROM marca m
 WHERE m.marca = 'Jeep'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Commander'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Avenger'
  FROM marca m
 WHERE m.marca = 'Jeep'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Avenger'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '700'
  FROM marca m
 WHERE m.marca = 'Ram'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '700'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '1500'
  FROM marca m
 WHERE m.marca = 'Ram'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '1500'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '2500'
  FROM marca m
 WHERE m.marca = 'Ram'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '2500'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '3500'
  FROM marca m
 WHERE m.marca = 'Ram'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '3500'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Rampage'
  FROM marca m
 WHERE m.marca = 'Ram'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Rampage'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Charger'
  FROM marca m
 WHERE m.marca = 'Dodge'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Charger'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Challenger'
  FROM marca m
 WHERE m.marca = 'Dodge'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Challenger'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Durango'
  FROM marca m
 WHERE m.marca = 'Dodge'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Durango'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Journey'
  FROM marca m
 WHERE m.marca = 'Dodge'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Journey'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '300C'
  FROM marca m
 WHERE m.marca = 'Chrysler'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '300C'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Pacifica'
  FROM marca m
 WHERE m.marca = 'Chrysler'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Pacifica'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Voyager'
  FROM marca m
 WHERE m.marca = 'Chrysler'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Voyager'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Serie 1'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Serie 1'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Serie 2'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Serie 2'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Serie 3'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Serie 3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Serie 4'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Serie 4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Serie 5'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Serie 5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Serie 7'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Serie 7'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X1'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X1'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X2'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X2'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X3'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X4'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X5'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X6'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X6'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X7'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X7'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'i3'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'i3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'i4'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'i4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'iX'
  FROM marca m
 WHERE m.marca = 'BMW'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'iX'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'A1'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'A1'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'A3'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'A3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'A4'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'A4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'A5'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'A5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'A6'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'A6'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'A7'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'A7'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Q2'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Q2'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Q3'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Q3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Q5'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Q5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Q7'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Q7'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Q8'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Q8'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'e-tron'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'e-tron'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Q4 e-tron'
  FROM marca m
 WHERE m.marca = 'Audi'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Q4 e-tron'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Clase A'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Clase A'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Clase B'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Clase B'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Clase C'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Clase C'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Clase E'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Clase E'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Clase S'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Clase S'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'GLA'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'GLA'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'GLB'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'GLB'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'GLC'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'GLC'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'GLE'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'GLE'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'GLS'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'GLS'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Sprinter'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Sprinter'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Vito'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Vito'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'V-Class'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'V-Class'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'EQA'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'EQA'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'EQB'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'EQB'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'EQC'
  FROM marca m
 WHERE m.marca = 'Mercedes-Benz'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'EQC'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'S60'
  FROM marca m
 WHERE m.marca = 'Volvo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'S60'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'S90'
  FROM marca m
 WHERE m.marca = 'Volvo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'S90'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'V60'
  FROM marca m
 WHERE m.marca = 'Volvo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'V60'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'V90'
  FROM marca m
 WHERE m.marca = 'Volvo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'V90'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'XC40'
  FROM marca m
 WHERE m.marca = 'Volvo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'XC40'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'XC60'
  FROM marca m
 WHERE m.marca = 'Volvo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'XC60'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'XC90'
  FROM marca m
 WHERE m.marca = 'Volvo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'XC90'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'C40'
  FROM marca m
 WHERE m.marca = 'Volvo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'C40'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'EX30'
  FROM marca m
 WHERE m.marca = 'Volvo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'EX30'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'EX90'
  FROM marca m
 WHERE m.marca = 'Volvo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'EX90'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'IS'
  FROM marca m
 WHERE m.marca = 'Lexus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'IS'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'ES'
  FROM marca m
 WHERE m.marca = 'Lexus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'ES'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'LS'
  FROM marca m
 WHERE m.marca = 'Lexus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'LS'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'UX'
  FROM marca m
 WHERE m.marca = 'Lexus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'UX'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'NX'
  FROM marca m
 WHERE m.marca = 'Lexus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'NX'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'RX'
  FROM marca m
 WHERE m.marca = 'Lexus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'RX'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'GX'
  FROM marca m
 WHERE m.marca = 'Lexus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'GX'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'LX'
  FROM marca m
 WHERE m.marca = 'Lexus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'LX'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'LM'
  FROM marca m
 WHERE m.marca = 'Lexus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'LM'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'RZ'
  FROM marca m
 WHERE m.marca = 'Lexus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'RZ'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '911'
  FROM marca m
 WHERE m.marca = 'Porsche'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '911'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '718 Cayman'
  FROM marca m
 WHERE m.marca = 'Porsche'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '718 Cayman'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, '718 Boxster'
  FROM marca m
 WHERE m.marca = 'Porsche'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = '718 Boxster'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Cayenne'
  FROM marca m
 WHERE m.marca = 'Porsche'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Cayenne'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Macan'
  FROM marca m
 WHERE m.marca = 'Porsche'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Macan'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Panamera'
  FROM marca m
 WHERE m.marca = 'Porsche'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Panamera'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Taycan'
  FROM marca m
 WHERE m.marca = 'Porsche'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Taycan'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Cooper'
  FROM marca m
 WHERE m.marca = 'Mini'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Cooper'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Cooper S'
  FROM marca m
 WHERE m.marca = 'Mini'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Cooper S'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Countryman'
  FROM marca m
 WHERE m.marca = 'Mini'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Countryman'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Clubman'
  FROM marca m
 WHERE m.marca = 'Mini'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Clubman'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Cabrio'
  FROM marca m
 WHERE m.marca = 'Mini'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Cabrio'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Aceman'
  FROM marca m
 WHERE m.marca = 'Mini'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Aceman'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Model 3'
  FROM marca m
 WHERE m.marca = 'Tesla'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Model 3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Model S'
  FROM marca m
 WHERE m.marca = 'Tesla'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Model S'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Model X'
  FROM marca m
 WHERE m.marca = 'Tesla'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Model X'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Model Y'
  FROM marca m
 WHERE m.marca = 'Tesla'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Model Y'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Cybertruck'
  FROM marca m
 WHERE m.marca = 'Tesla'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Cybertruck'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Dolphin'
  FROM marca m
 WHERE m.marca = 'BYD'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Dolphin'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Atto 3'
  FROM marca m
 WHERE m.marca = 'BYD'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Atto 3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Seal'
  FROM marca m
 WHERE m.marca = 'BYD'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Seal'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Yuan Plus'
  FROM marca m
 WHERE m.marca = 'BYD'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Yuan Plus'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Han'
  FROM marca m
 WHERE m.marca = 'BYD'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Han'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tang'
  FROM marca m
 WHERE m.marca = 'BYD'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tang'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Song Plus'
  FROM marca m
 WHERE m.marca = 'BYD'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Song Plus'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Seagull'
  FROM marca m
 WHERE m.marca = 'BYD'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Seagull'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'e2'
  FROM marca m
 WHERE m.marca = 'BYD'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'e2'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'T3'
  FROM marca m
 WHERE m.marca = 'BYD'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'T3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Shark'
  FROM marca m
 WHERE m.marca = 'BYD'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Shark'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MG3'
  FROM marca m
 WHERE m.marca = 'MG'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MG3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MG5'
  FROM marca m
 WHERE m.marca = 'MG'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MG5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MG GT'
  FROM marca m
 WHERE m.marca = 'MG'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MG GT'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MG ZS'
  FROM marca m
 WHERE m.marca = 'MG'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MG ZS'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MG HS'
  FROM marca m
 WHERE m.marca = 'MG'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MG HS'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MG RX5'
  FROM marca m
 WHERE m.marca = 'MG'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MG RX5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MG4'
  FROM marca m
 WHERE m.marca = 'MG'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MG4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MG Marvel R'
  FROM marca m
 WHERE m.marca = 'MG'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MG Marvel R'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MG Extender'
  FROM marca m
 WHERE m.marca = 'MG'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MG Extender'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MG One'
  FROM marca m
 WHERE m.marca = 'MG'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MG One'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'QQ'
  FROM marca m
 WHERE m.marca = 'Chery'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'QQ'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Arrizo 5'
  FROM marca m
 WHERE m.marca = 'Chery'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Arrizo 5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Arrizo 6'
  FROM marca m
 WHERE m.marca = 'Chery'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Arrizo 6'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tiggo 2'
  FROM marca m
 WHERE m.marca = 'Chery'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tiggo 2'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tiggo 3'
  FROM marca m
 WHERE m.marca = 'Chery'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tiggo 3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tiggo 4'
  FROM marca m
 WHERE m.marca = 'Chery'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tiggo 4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tiggo 7'
  FROM marca m
 WHERE m.marca = 'Chery'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tiggo 7'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tiggo 8'
  FROM marca m
 WHERE m.marca = 'Chery'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tiggo 8'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Poer'
  FROM marca m
 WHERE m.marca = 'Great Wall'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Poer'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Wingle'
  FROM marca m
 WHERE m.marca = 'Great Wall'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Wingle'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Steed'
  FROM marca m
 WHERE m.marca = 'Great Wall'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Steed'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ora 03'
  FROM marca m
 WHERE m.marca = 'Great Wall'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ora 03'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tank 300'
  FROM marca m
 WHERE m.marca = 'Great Wall'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tank 300'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tank 500'
  FROM marca m
 WHERE m.marca = 'Great Wall'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tank 500'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'H2'
  FROM marca m
 WHERE m.marca = 'Haval'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'H2'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'H6'
  FROM marca m
 WHERE m.marca = 'Haval'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'H6'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Jolion'
  FROM marca m
 WHERE m.marca = 'Haval'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Jolion'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Dargo'
  FROM marca m
 WHERE m.marca = 'Haval'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Dargo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'H9'
  FROM marca m
 WHERE m.marca = 'Haval'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'H9'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Alsvin'
  FROM marca m
 WHERE m.marca = 'Changan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Alsvin'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'CS15'
  FROM marca m
 WHERE m.marca = 'Changan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'CS15'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'CS35 Plus'
  FROM marca m
 WHERE m.marca = 'Changan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'CS35 Plus'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'CS55 Plus'
  FROM marca m
 WHERE m.marca = 'Changan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'CS55 Plus'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'CS75 Plus'
  FROM marca m
 WHERE m.marca = 'Changan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'CS75 Plus'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Uni-T'
  FROM marca m
 WHERE m.marca = 'Changan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Uni-T'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Uni-K'
  FROM marca m
 WHERE m.marca = 'Changan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Uni-K'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Hunter'
  FROM marca m
 WHERE m.marca = 'Changan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Hunter'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Deepal S07'
  FROM marca m
 WHERE m.marca = 'Changan'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Deepal S07'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'GS3'
  FROM marca m
 WHERE m.marca = 'GAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'GS3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'GS4'
  FROM marca m
 WHERE m.marca = 'GAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'GS4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'GS8'
  FROM marca m
 WHERE m.marca = 'GAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'GS8'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Emkoo'
  FROM marca m
 WHERE m.marca = 'GAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Emkoo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Trumpchi'
  FROM marca m
 WHERE m.marca = 'GAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Trumpchi'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'M8'
  FROM marca m
 WHERE m.marca = 'GAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'M8'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X70'
  FROM marca m
 WHERE m.marca = 'Jetour'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X70'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X90'
  FROM marca m
 WHERE m.marca = 'Jetour'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X90'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Dashing'
  FROM marca m
 WHERE m.marca = 'Jetour'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Dashing'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'T2'
  FROM marca m
 WHERE m.marca = 'Jetour'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'T2'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X70 Plus'
  FROM marca m
 WHERE m.marca = 'Jetour'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X70 Plus'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'C5'
  FROM marca m
 WHERE m.marca = 'Omoda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'C5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'E5'
  FROM marca m
 WHERE m.marca = 'Omoda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'E5'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'S2'
  FROM marca m
 WHERE m.marca = 'JAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'S2'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'S3'
  FROM marca m
 WHERE m.marca = 'JAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'S3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'S4'
  FROM marca m
 WHERE m.marca = 'JAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'S4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'T6'
  FROM marca m
 WHERE m.marca = 'JAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'T6'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'T8'
  FROM marca m
 WHERE m.marca = 'JAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'T8'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'T9'
  FROM marca m
 WHERE m.marca = 'JAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'T9'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'J7'
  FROM marca m
 WHERE m.marca = 'JAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'J7'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Sunray'
  FROM marca m
 WHERE m.marca = 'JAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Sunray'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'X200'
  FROM marca m
 WHERE m.marca = 'JAC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'X200'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'T60'
  FROM marca m
 WHERE m.marca = 'Maxus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'T60'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'T90'
  FROM marca m
 WHERE m.marca = 'Maxus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'T90'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'D60'
  FROM marca m
 WHERE m.marca = 'Maxus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'D60'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'G10'
  FROM marca m
 WHERE m.marca = 'Maxus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'G10'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'V80'
  FROM marca m
 WHERE m.marca = 'Maxus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'V80'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Deliver 9'
  FROM marca m
 WHERE m.marca = 'Maxus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Deliver 9'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Mifa 9'
  FROM marca m
 WHERE m.marca = 'Maxus'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Mifa 9'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Glory 500'
  FROM marca m
 WHERE m.marca = 'DFSK'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Glory 500'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Glory 580'
  FROM marca m
 WHERE m.marca = 'DFSK'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Glory 580'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'K01'
  FROM marca m
 WHERE m.marca = 'DFSK'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'K01'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'C31'
  FROM marca m
 WHERE m.marca = 'DFSK'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'C31'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'C32'
  FROM marca m
 WHERE m.marca = 'DFSK'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'C32'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'EC35'
  FROM marca m
 WHERE m.marca = 'DFSK'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'EC35'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tunland'
  FROM marca m
 WHERE m.marca = 'Foton'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tunland'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'View'
  FROM marca m
 WHERE m.marca = 'Foton'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'View'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Toano'
  FROM marca m
 WHERE m.marca = 'Foton'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Toano'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Auman'
  FROM marca m
 WHERE m.marca = 'Foton'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Auman'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Gratour'
  FROM marca m
 WHERE m.marca = 'Foton'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Gratour'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Vigus'
  FROM marca m
 WHERE m.marca = 'JMC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Vigus'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Carry'
  FROM marca m
 WHERE m.marca = 'JMC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Carry'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Conquer'
  FROM marca m
 WHERE m.marca = 'JMC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Conquer'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'N800'
  FROM marca m
 WHERE m.marca = 'JMC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'N800'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'N900'
  FROM marca m
 WHERE m.marca = 'JMC'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'N900'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'D-Max'
  FROM marca m
 WHERE m.marca = 'Isuzu'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'D-Max'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'MU-X'
  FROM marca m
 WHERE m.marca = 'Isuzu'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'MU-X'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Rodeo'
  FROM marca m
 WHERE m.marca = 'Isuzu'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Rodeo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'NPR'
  FROM marca m
 WHERE m.marca = 'Isuzu'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'NPR'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'NQR'
  FROM marca m
 WHERE m.marca = 'Isuzu'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'NQR'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'FVR'
  FROM marca m
 WHERE m.marca = 'Isuzu'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'FVR'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tivoli'
  FROM marca m
 WHERE m.marca = 'SsangYong'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tivoli'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Korando'
  FROM marca m
 WHERE m.marca = 'SsangYong'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Korando'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Rexton'
  FROM marca m
 WHERE m.marca = 'SsangYong'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Rexton'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Musso'
  FROM marca m
 WHERE m.marca = 'SsangYong'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Musso'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Torres'
  FROM marca m
 WHERE m.marca = 'SsangYong'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Torres'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Actyon'
  FROM marca m
 WHERE m.marca = 'SsangYong'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Actyon'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Defender'
  FROM marca m
 WHERE m.marca = 'Land Rover'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Defender'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Discovery'
  FROM marca m
 WHERE m.marca = 'Land Rover'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Discovery'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Discovery Sport'
  FROM marca m
 WHERE m.marca = 'Land Rover'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Discovery Sport'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Range Rover Evoque'
  FROM marca m
 WHERE m.marca = 'Land Rover'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Range Rover Evoque'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Range Rover Velar'
  FROM marca m
 WHERE m.marca = 'Land Rover'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Range Rover Velar'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Range Rover Sport'
  FROM marca m
 WHERE m.marca = 'Land Rover'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Range Rover Sport'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Range Rover'
  FROM marca m
 WHERE m.marca = 'Land Rover'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Range Rover'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'XE'
  FROM marca m
 WHERE m.marca = 'Jaguar'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'XE'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'XF'
  FROM marca m
 WHERE m.marca = 'Jaguar'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'XF'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'E-Pace'
  FROM marca m
 WHERE m.marca = 'Jaguar'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'E-Pace'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'F-Pace'
  FROM marca m
 WHERE m.marca = 'Jaguar'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'F-Pace'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'I-Pace'
  FROM marca m
 WHERE m.marca = 'Jaguar'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'I-Pace'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'F-Type'
  FROM marca m
 WHERE m.marca = 'Jaguar'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'F-Type'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Giulietta'
  FROM marca m
 WHERE m.marca = 'Alfa Romeo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Giulietta'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Giulia'
  FROM marca m
 WHERE m.marca = 'Alfa Romeo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Giulia'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Stelvio'
  FROM marca m
 WHERE m.marca = 'Alfa Romeo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Stelvio'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tonale'
  FROM marca m
 WHERE m.marca = 'Alfa Romeo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tonale'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Junior'
  FROM marca m
 WHERE m.marca = 'Alfa Romeo'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Junior'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'DS3'
  FROM marca m
 WHERE m.marca = 'DS'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'DS3'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'DS4'
  FROM marca m
 WHERE m.marca = 'DS'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'DS4'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'DS7'
  FROM marca m
 WHERE m.marca = 'DS'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'DS7'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Leon'
  FROM marca m
 WHERE m.marca = 'Cupra'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Leon'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Formentor'
  FROM marca m
 WHERE m.marca = 'Cupra'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Formentor'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Born'
  FROM marca m
 WHERE m.marca = 'Cupra'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Born'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ateca'
  FROM marca m
 WHERE m.marca = 'Cupra'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ateca'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Terramar'
  FROM marca m
 WHERE m.marca = 'Cupra'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Terramar'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tavascan'
  FROM marca m
 WHERE m.marca = 'Cupra'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tavascan'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ibiza'
  FROM marca m
 WHERE m.marca = 'Seat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ibiza'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Leon'
  FROM marca m
 WHERE m.marca = 'Seat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Leon'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Arona'
  FROM marca m
 WHERE m.marca = 'Seat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Arona'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ateca'
  FROM marca m
 WHERE m.marca = 'Seat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ateca'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Tarraco'
  FROM marca m
 WHERE m.marca = 'Seat'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Tarraco'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Fabia'
  FROM marca m
 WHERE m.marca = 'Skoda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Fabia'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Octavia'
  FROM marca m
 WHERE m.marca = 'Skoda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Octavia'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Scala'
  FROM marca m
 WHERE m.marca = 'Skoda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Scala'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Kamiq'
  FROM marca m
 WHERE m.marca = 'Skoda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Kamiq'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Karoq'
  FROM marca m
 WHERE m.marca = 'Skoda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Karoq'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Kodiaq'
  FROM marca m
 WHERE m.marca = 'Skoda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Kodiaq'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Enyaq'
  FROM marca m
 WHERE m.marca = 'Skoda'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Enyaq'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Corsa'
  FROM marca m
 WHERE m.marca = 'Opel'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Corsa'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Astra'
  FROM marca m
 WHERE m.marca = 'Opel'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Astra'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Mokka'
  FROM marca m
 WHERE m.marca = 'Opel'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Mokka'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Crossland'
  FROM marca m
 WHERE m.marca = 'Opel'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Crossland'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Grandland'
  FROM marca m
 WHERE m.marca = 'Opel'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Grandland'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Combo'
  FROM marca m
 WHERE m.marca = 'Opel'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Combo'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Daily'
  FROM marca m
 WHERE m.marca = 'Iveco'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Daily'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'TGE'
  FROM marca m
 WHERE m.marca = 'MAN'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'TGE'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ghibli'
  FROM marca m
 WHERE m.marca = 'Maserati'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ghibli'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Levante'
  FROM marca m
 WHERE m.marca = 'Maserati'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Levante'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Grecale'
  FROM marca m
 WHERE m.marca = 'Maserati'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Grecale'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Urus'
  FROM marca m
 WHERE m.marca = 'Lamborghini'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Urus'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Huracan'
  FROM marca m
 WHERE m.marca = 'Lamborghini'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Huracan'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Bentayga'
  FROM marca m
 WHERE m.marca = 'Bentley'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Bentayga'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Continental GT'
  FROM marca m
 WHERE m.marca = 'Bentley'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Continental GT'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Cullinan'
  FROM marca m
 WHERE m.marca = 'Rolls-Royce'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Cullinan'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Ghost'
  FROM marca m
 WHERE m.marca = 'Rolls-Royce'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Ghost'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Pik-Up'
  FROM marca m
 WHERE m.marca = 'Mahindra'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Pik-Up'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'Scorpio'
  FROM marca m
 WHERE m.marca = 'Mahindra'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'Scorpio'
   );

INSERT INTO modelo (idMarca, modelo)
SELECT m.idMarca, 'XUV700'
  FROM marca m
 WHERE m.marca = 'Mahindra'
   AND NOT EXISTS (
       SELECT 1 FROM modelo x
        WHERE x.idMarca = m.idMarca
          AND x.modelo = 'XUV700'
   );

COMMIT;

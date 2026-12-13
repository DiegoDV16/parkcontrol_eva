# ParkControl EVA (Oracle + MongoDB)

Versión del proyecto ParkControl para la Evaluación Final Transversal de Taller de Base de Datos. La operación principal vive en **Oracle Database XE 21c** y las incidencias operativas en **MongoDB 7**.

## Arquitectura

| Componente | Tecnología | Puerto |
|---|---|---|
| Base transaccional | Oracle XE 21c (Docker) | 1521 |
| API | Laravel 12 + OCI8 + extensión MongoDB (Docker) | 8000 |
| Frontend | React 19 + Vite + TypeScript | 4173 |
| Base documental | MongoDB 7 (Docker) | 27017 |
| Detección de daños (PoC) | FastAPI + YOLO entrenado con CarDD | 9000 |

Contenedores: `parkcontrol-oracle`, `parkcontrol-api` y `parkcontrol-mongo`. El servicio ML del PoC corre en el host, en el puerto 9000.

## Dependencias PHP

El contenedor monta `backend/` como volumen y usa el `vendor/` del host. En un clon nuevo, instala primero las dependencias (sin OCI8 ni MongoDB en el PHP de XAMPP):

```powershell
cd backend
php ..\composer.phar install --ignore-platform-req=ext-oci8 --ignore-platform-req=ext-mongodb
cd ..
```

## Arranque

```powershell
docker compose up -d --build
```

La primera vez Oracle tarda uno o dos minutos. El volumen de datos se llama `parkcontrol_oracle_data`, el de MongoDB `parkcontrol_mongo_data` y el de dependencias PHP `parkcontrol_api_vendor`; sobreviven a `docker compose down` (sin `-v`).

### Rendimiento local

El código se monta desde Windows, pero `vendor/` vive en el volumen Linux `parkcontrol_api_vendor`. Así Laravel no lee cientos de archivos PHP desde el disco compartido de Docker Desktop. Si el volumen está vacío, el entrypoint ejecuta `composer install` una sola vez.

- Si actualizas dependencias con Composer en el host, sincroniza el volumen: `docker exec parkcontrol-api composer install`.
- El catálogo de 59 marcas / 489 modelos se cachea 10 minutos. Si cambias precios o catálogos directamente en Oracle, ejecuta `docker exec parkcontrol-api php artisan cache:clear`.
- `docker compose down -v` elimina también `parkcontrol_api_vendor`; la siguiente ejecución reinstala Composer.

### Esquema y datos base

Solo para una base nueva:

```powershell
docker cp backend/database/oracle/schema.sql parkcontrol-oracle:/tmp/schema.sql
docker cp backend/database/oracle/seed.sql parkcontrol-oracle:/tmp/seed.sql

docker exec -e NLS_LANG=AL32UTF8 parkcontrol-oracle `
  bash -lc "sqlplus -s parkcontrol/Parkcontrol2026!@//localhost:1521/XEPDB1 @/tmp/schema.sql"

docker exec -e NLS_LANG=AL32UTF8 parkcontrol-oracle `
  bash -lc "sqlplus -s parkcontrol/Parkcontrol2026!@//localhost:1521/XEPDB1 @/tmp/seed.sql"
```

### Migración de una base existente

Si la base ya tiene las 18 tablas de la entrega anterior, no vuelvas a ejecutar `schema.sql`. Aplica solo la migración incremental:

```powershell
docker cp backend/database/oracle/migrations/001_objetos_eft.sql parkcontrol-oracle:/tmp/001_objetos_eft.sql
docker exec -e NLS_LANG=AL32UTF8 parkcontrol-oracle `
  bash -lc "sqlplus -s parkcontrol/Parkcontrol2026!@//localhost:1521/XEPDB1 @/tmp/001_objetos_eft.sql"
```

La migración agrega las columnas de bloqueo, crea `intento_login` y reemplaza la función, los procedimientos y el trigger. Es idempotente para las columnas, la tabla y los índices.

### Datos de demostración

```powershell
# Un ingreso activo DEMO01 para Recepción, Cobro y Jefatura
docker cp backend/database/oracle/demo.sql parkcontrol-oracle:/tmp/demo.sql
docker exec -e NLS_LANG=AL32UTF8 parkcontrol-oracle `
  bash -lc "sqlplus -s parkcontrol/Parkcontrol2026!@//localhost:1521/XEPDB1 @/tmp/demo.sql"

# Tres incidencias de ejemplo en MongoDB
docker exec parkcontrol-api php artisan db:seed --class=IncidenciaSeeder --force
```

### Catálogo ampliado de vehículos (Chile)

`seed.sql` ya incluye **59 marcas y 489 modelos** representativos del mercado chileno: autos urbanos, SUV, pickups, vans, marcas chinas y de lujo. Para una base existente, aplica la migración idempotente:

```powershell
docker cp backend/database/oracle/migrations/002_catalogo_vehiculos_chile.sql parkcontrol-oracle:/tmp/002_catalogo_vehiculos_chile.sql
docker exec -e NLS_LANG=AL32UTF8 parkcontrol-oracle `
  bash -lc "sqlplus -s parkcontrol/Parkcontrol2026!@//localhost:1521/XEPDB1 @/tmp/002_catalogo_vehiculos_chile.sql"
```

La migración amplía `marca` y `modelo` a `VARCHAR2(40 CHAR)` y agrega solo lo que no existe. Incluye, entre otras: Toyota, Nissan, Hyundai, Kia, Ford, Chevrolet, Suzuki, Mazda, Honda, Mitsubishi, Subaru, Volkswagen, Peugeot, Renault, Citroen, Fiat, Jeep, Ram, BMW, Audi, Mercedes-Benz, Volvo, Lexus, Porsche, Tesla, BYD, MG, Chery, Great Wall, Haval, Changan, JAC, Maxus, Isuzu, Land Rover, Jaguar, Cupra, Skoda, Opel y Rolls-Royce.

### Tarifa automática por modelo

El tipo de vehículo y la tarifa **no se eligen manualmente**. Cada fila de `modelo` tiene `idTipoVehiculo` e `idCategoriaServicio`, y la API los deriva del `idModelo`:

- Citroën C3 → `HATCHBACK` / `CITY CAR` → $11.000 normal, $14.000 muy sucio.
- Ford F-150 → `PICKUP FULL SIZE` / `PICKUP FULL SIZE` → $25.000 normal, $28.000 muy sucio.
- Toyota Hilux → `CAMIONETA` / `SUV / CAMIONETA 2 CORRIDAS` → $18.000 normal, $20.000 muy sucio.

El formulario de Recepción solo pide marca y modelo; muestra como texto el tipo y la tarifa asignados y el checkbox de “muy sucio”. El backend ignora cualquier `idTipoVehiculo` o `idCategoriaServicio` enviado por el cliente y vuelve a resolverlos desde el modelo. Los servicios se renombraron para no usar modelos: `PICKUP FULL SIZE`, `SUV 3 CORRIDAS`, `SUV / CAMIONETA 2 CORRIDAS`, etc.

Para una base existente, aplica la clasificación:

```powershell
docker cp backend/database/oracle/migrations/003_modelo_tipo_tarifa.sql parkcontrol-oracle:/tmp/003_modelo_tipo_tarifa.sql
docker exec -e NLS_LANG=AL32UTF8 parkcontrol-oracle `
  bash -lc "sqlplus -s parkcontrol/Parkcontrol2026!@//localhost:1521/XEPDB1 @/tmp/003_modelo_tipo_tarifa.sql"
```

### Servicios de lavado y aspirado

El servicio realizado se guarda en `ingreso.idTipoServicioLavado` y se cobra automáticamente junto con la estadía. Catálogo:

| Código | Servicio | Regla de precio |
|---|---|---|
| `sin_servicio` | SIN SERVICIO | $0 |
| `aspirado` | SOLO ASPIRADO | tarifa base − $7.000, mínimo $5.000 |
| `lavado` | LAVADO | tarifa base de la categoría |
| `lavado_aspirado` | LAVADO Y ASPIRADO | tarifa base + $7.000 |

La tarifa base es la de `tarifa_servicio` para la categoría del vehículo. Las variantes quedan en `tarifa_servicio_lavado`, por lo que se pueden ajustar sin tocar código. Ejemplo para `SEDAN`: solo aspirado `$8.000`, lavado `$15.000`, lavado y aspirado `$22.000`.

### Tabla oficial de tarifas base

Estos son los valores de la tabla física usados como base para `LAVADO`:

| Categoría | Normal | Muy sucio |
|---|---:|---:|
| CITY CAR | $11.000 | $14.000 |
| SEDAN | $15.000 | $18.000 |
| SUV / CAMIONETA 2 CORRIDAS | $18.000 | $20.000 |
| SUV 3 CORRIDAS | $20.000 | $23.000 |
| PICKUP FULL SIZE (Ford F-150) | $25.000 | $28.000 |
| VAN | $24.000 | $26.000 |
| CARROCERÍA CAMIÓN | $40.000 | — |

Los accesorios se cobran aparte: silla de bebé `$13.000`, alzadores `$8.000`.

**STATION WAGON** es el auto familiar/rural de cinco puertas, con maletero extendido y techo más largo que un sedán. No es un SUV: se clasifica como `STATION WAGON` y usa la tarifa de `SUV, CAMIONETA Y JEEP 2 CORRIDAS`, es decir `$18.000` normal y `$20.000` muy sucio. En el catálogo actual están mapeados Volvo V60, Volvo V90 y Subaru Outback.

Migración para una base existente:

```powershell
docker cp backend/database/oracle/migrations/004_servicios_lavado.sql parkcontrol-oracle:/tmp/004_servicios_lavado.sql
docker exec -e NLS_LANG=AL32UTF8 parkcontrol-oracle `
  bash -lc "sqlplus -s parkcontrol/Parkcontrol2026!@//localhost:1521/XEPDB1 @/tmp/004_servicios_lavado.sql"
```

La recepción muestra los cuatro servicios con su precio según la categoría del modelo. El cobro lee el servicio guardado en el ingreso y `pr_cerrar_ingreso` llama a `fn_calcular_tarifa` con ese servicio, por lo que no hay que volver a elegirlo al pagar.

Si la base ya tenía el catálogo y los servicios, agrega el tipo station wagon:

```powershell
docker cp backend/database/oracle/migrations/005_station_wagon.sql parkcontrol-oracle:/tmp/005_station_wagon.sql
docker exec -e NLS_LANG=AL32UTF8 parkcontrol-oracle `
  bash -lc "sqlplus -s parkcontrol/Parkcontrol2026!@//localhost:1521/XEPDB1 @/tmp/005_station_wagon.sql"
```

### Frontend

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Abrir `http://127.0.0.1:4173`. En Windows, si `npm` es bloqueado por la política de scripts, usa `npm.cmd`.

## Credenciales

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@parkcontrol.cl` | `Admin2026!` |
| Recepcionista | `recepcionista@parkcontrol.cl` | `Recepcionista2026!` |
| Jefatura | `jefatura@parkcontrol.cl` | `Jefatura2026!` |

## Objetos Oracle de la EFT

| Objeto | Tipo | Qué hace | Dónde se usa |
|---|---|---|---|
| `trg_intento_login_bloqueo` | Trigger compound | Cuenta fallos desde el último éxito y bloquea al tercero | `AuthController::login` inserta en `intento_login` |
| `fn_calcular_tarifa` | Función | Calcula estadía + servicio realizado (sin servicio, aspirado, lavado o lavado y aspirado), categoría y "muy sucio" | `TarifaService::tarifaBaseOracle`, `IngresoController::estimar`, `preview` y `pr_cerrar_ingreso` |
| `pr_cerrar_ingreso` | Procedimiento | Cierra el ingreso, recalcula estadía + servicio guardado + accesorios, registra `pago` y libera la fila | `ObjetosOracleService::cerrarIngreso` desde `POST /api/ingresos/{id}/cobrar` |
| `pr_ocupacion_filas` | Procedimiento con `SYS_REFCURSOR` | Devuelve fila, capacidad, ocupadas y libres | `GET /api/jefatura/ocupacion` y tabla del panel de Jefatura |

### Trigger de bloqueo

- Tabla: `intento_login` (`idIntento`, `idUsuario`, `correo`, `ip`, `exitoso`, `creadoEn`).
- Columnas nuevas en `usuario`: `intentosFallidos`, `bloqueado`, `bloqueadoEn`.
- Es un **compound trigger**: acumula las filas insertadas en `AFTER EACH ROW` y consulta la tabla en `AFTER STATEMENT`. Así se evita `ORA-04091` (tabla mutante).
- Un login exitoso inserta `exitoso = 1`; el trigger limpia contador y bloqueo.
- El cuarto intento se rechaza con HTTP `423` antes de validar la contraseña.

Prueba directa:

```sql
SELECT idUsuario, correo, intentosFallidos, bloqueado, bloqueadoEn
  FROM usuario
 WHERE correo = 'recepcionista@parkcontrol.cl';

SELECT idIntento, correo, exitoso, creadoEn
  FROM intento_login
 ORDER BY idIntento DESC
 FETCH FIRST 10 ROWS ONLY;
```

### Función de tarifa

```sql
-- 4.º parámetro: idTipoServicioLavado
-- 1 SIN SERVICIO, 2 SOLO ASPIRADO, 3 LAVADO, 4 LAVADO Y ASPIRADO
SELECT fn_calcular_tarifa(2, 2, 0, 3) AS sedan_lavado,
       fn_calcular_tarifa(2, 2, 1, 4) AS sedan_full_muy_sucio,
       fn_calcular_tarifa(2, 1, 0, 2) AS city_solo_aspirado
  FROM dual;
```

Para `SEDAN` (id 2) y 2 días: lavado `35000`, lavado y aspirado muy sucio `45000`. Para `CITY CAR` y 2 días: solo aspirado `25000`. Si se omite el cuarto parámetro, la función usa `LAVADO` para mantener compatibilidad con ingresos antiguos.

### Procedimiento de cobro

```sql
VARIABLE v_monto NUMBER
VARIABLE v_minutos NUMBER
VARIABLE v_dias NUMBER

BEGIN
  pr_cerrar_ingreso(
    21, DATE '2026-12-03', '10:00', 'debito', 1, 'DEMO',
    :v_monto, :v_minutos, :v_dias
  );
END;
/

PRINT v_monto v_minutos v_dias
```

El procedimiento actualiza `ingreso.estado = 'cerrado'`, `fechaTermino`, `montoTotal`, inserta en `pago` y deja la fila disponible para el cursor.

### Cursor de ocupación

```sql
VARIABLE c REFCURSOR
EXEC pr_ocupacion_filas(:c)
PRINT c
```

La API lo consume con `DB::connection('oracle')->executeProcedureWithCursor('pr_ocupacion_filas')` y el panel de Jefatura muestra la tabla con la etiqueta **Cursor Oracle**.

## Detección de daños con CarDD (PoC)

El servicio `ml/` usa un modelo YOLO ya entrenado sobre [CarDD](https://cardd-ustc.github.io/) (AUTOPS V3) y detecta seis clases:

- Abolladura
- Rayón
- Trizadura
- Vidrio roto
- Foco roto
- Neumático bajo

El resultado se muestra sobre la foto en **Inspección vehicular**. El botón **Analizar todas** procesa todas las fotos del ingreso y muestra un resumen; cada inferencia se guarda en MongoDB (`inferencias_danio`). Es una **detección asistida**: el operador debe confirmar el daño.

El modal permite **confirmar**, **cambiar el tipo**, marcar **falso positivo** y registrar un **daño no detectado**. Esas correcciones se guardan en `correcciones_danio` y `ml/export_corrections.py` las transforma en un dataset YOLO; `ml/train.py` reentrena el modelo. Las detecciones bajo 50 % se muestran como “posible”, no como daño confirmado.

```powershell
cd ml
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python download_model.py
uvicorn serve:app --host 0.0.0.0 --port 9000
```

Laravel usa `ML_SERVICE_URL=http://host.docker.internal:9000`. Endpoint autenticado:

```text
POST /api/inspeccion-fotos/{idFoto}/detectar
```

El modelo está publicado con AGPL-3.0 y CarDD es un dataset de investigación; revisa sus licencias antes de un uso comercial.

## MongoDB: incidencias operativas

- Base: `parkcontrol`; colección: `incidencias`.
- Modelo: `backend/app/Models/Incidencia.php` con conexión `mongodb`.
- Endpoints autenticados:
  - `GET /api/incidencias`
  - `POST /api/incidencias`
  - `PUT /api/incidencias/{id}`
  - `DELETE /api/incidencias/{id}`
- Pantalla: **Incidencias** en el menú lateral. Permite crear, listar, editar y eliminar.

Comprobar directamente en MongoDB:

```powershell
docker exec parkcontrol-mongo mongosh parkcontrol --quiet --eval "db.incidencias.countDocuments()"
docker exec parkcontrol-mongo mongosh parkcontrol --quiet --eval "db.incidencias.find().limit(3).toArray()"
```

## Verificación rápida

```powershell
# Estado de los contenedores
docker compose ps

# Verificación Oracle: objetos, función, cursor e intentos
docker cp backend/database/oracle/verify.sql parkcontrol-oracle:/tmp/verify.sql
docker exec -e NLS_LANG=AL32UTF8 parkcontrol-oracle `
  bash -lc "sqlplus -s parkcontrol/Parkcontrol2026!@//localhost:1521/XEPDB1 @/tmp/verify.sql"

# Objetos Oracle válidos
docker exec parkcontrol-oracle bash -lc "echo \"select object_name, object_type, status from user_objects where object_name in ('FN_CALCULAR_TARIFA','PR_CERRAR_INGRESO','PR_OCUPACION_FILAS','TRG_INTENTO_LOGIN_BLOQUEO');\" | sqlplus -s parkcontrol/Parkcontrol2026!@//localhost:1521/XEPDB1"

# PHP y extensiones dentro de la API
docker exec parkcontrol-api php -m

# Build del frontend
cd frontend
npm.cmd run build
```

## Estructura relevante

```text
backend/
  app/Http/Controllers/Api/AuthController.php          Login, intentos y bloqueo
  app/Http/Controllers/Api/IngresoController.php       Tarifa y cobro
  app/Http/Controllers/Api/JefaturaController.php      Resumen y cursor
  app/Http/Controllers/Api/IncidenciaController.php    CRUD MongoDB
  app/Models/IntentoLogin.php                          Intentos de login
  app/Models/Incidencia.php                            Documento MongoDB
  app/Models/TipoServicioLavado.php                    Servicios de lavado/aspirado
  app/Models/TarifaServicioLavado.php                  Precios por categoría y servicio
  app/Services/ObjetosOracleService.php                Función, procedimiento y cursor
  app/Services/TarifaService.php                       Invocación de fn_calcular_tarifa
  database/oracle/schema.sql                           Esquema completo + objetos
  database/oracle/migrations/001_objetos_eft.sql       Migración incremental de objetos
  database/oracle/migrations/004_servicios_lavado.sql  Servicios y tarifas de lavado/aspirado
  database/oracle/migrations/002_catalogo_vehiculos_chile.sql  Catálogo Chile (59 marcas / 489 modelos)
  database/oracle/migrations/003_modelo_tipo_tarifa.sql        Tipo y tarifa por modelo
  database/oracle/migrations/004_servicios_lavado.sql          Servicios y precios de lavado/aspirado
  database/oracle/migrations/005_station_wagon.sql             Tipo station wagon / rural
  database/oracle/demo.sql                             Ingreso DEMO01
  database/seeders/IncidenciaSeeder.php                Incidencias MongoDB
  database/mongodb/indexes.js                          Índices de inferencias y correcciones
  app/Models/InferenciaDanio.php                       Log de inferencias ML en MongoDB
  app/Models/CorreccionDanio.php                       Correcciones para reentrenamiento
  docker/Dockerfile                                    PHP + OCI8 + MongoDB + Composer
  docker/entrypoint.sh                                 Vendor en volumen + config cache
ml/                                                    FastAPI + YOLO CarDD (PoC)
ml/export_corrections.py                               Correcciones MongoDB → dataset YOLO
ml/train.py                                            Reentrenamiento del modelo
docker-compose.yml                                     Oracle + API + MongoDB + volúmenes
docs/GUION-DEMO.md                                     Guion de 10 minutos
docs/PRUEBA-CELULAR.md                                 Acceso desde el teléfono
```

## Guion de defensa

Ver [docs/GUION-DEMO.md](docs/GUION-DEMO.md): secuencia cronometrada, pasos de interfaz, consultas de respaldo y explicación de cada objeto. Para probar desde el celular, ver [docs/PRUEBA-CELULAR.md](docs/PRUEBA-CELULAR.md).

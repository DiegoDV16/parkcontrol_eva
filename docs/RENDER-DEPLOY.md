# ParkControl en Render

Guía para desplegar el frontend, la API y el servicio de visión en Render, manteniendo Oracle en **Oracle Cloud Always Free** y MongoDB en **MongoDB Atlas**.

## Arquitectura

```text
Render Static Site        → React + Vite
Render Web Service Docker → Laravel 12
Render Web Service Docker → FastAPI + YOLO
Oracle Cloud Always Free  → Oracle Autonomous Database
MongoDB Atlas M0          → Incidencias
```

El archivo `render.yaml` de la raíz crea los tres servicios de Render. Oracle y MongoDB se crean aparte.

## 1. Oracle Autonomous Database Always Free

1. En Oracle Cloud, crea una base **Autonomous Database** con la modalidad Always Free.
2. Descarga el **Instance Wallet** de la base.
3. Descomprime el wallet. Debes tener archivos como:

```text
cwallet.sso
ewallet.p12
keystore.jks
ojdbc.properties
sqlnet.ora
tnsnames.ora
truststore.jks
```

4. Edita `sqlnet.ora` y deja el directorio del wallet en la ruta de Render:

```text
DIRECTORY="/etc/secrets"
```

5. Conéctate como administrador con SQL Developer o SQLcl y crea el usuario de la aplicación:

```sql
CREATE USER parkcontrol IDENTIFIED BY "TU_CLAVE_SEGURA";
GRANT CONNECT, RESOURCE TO parkcontrol;
ALTER USER parkcontrol QUOTA UNLIMITED ON DATA;
```

6. Conéctate como `parkcontrol` usando el wallet y ejecuta:

```text
backend/database/oracle/schema.sql
```

El esquema crea las tablas, triggers, funciones y los datos base. Ejecútalo una sola vez.

7. Revisa el alias de tu base en `tnsnames.ora`. Normalmente se parece a:

```text
parkcontrol_low
parkcontrol_medium
parkcontrol_high
```

Usa `parkcontrol_low` para la aplicación.

## 2. MongoDB Atlas

1. Crea un cluster **M0** gratuito.
2. Crea un usuario de base de datos.
3. En Network Access, permite las IP de Render. Para una primera prueba puedes usar `0.0.0.0/0`, pero luego restringe el acceso.
4. Copia la cadena de conexión:

```text
mongodb+srv://usuario:clave@cluster.mongodb.net/?retryWrites=true&w=majority
```

## 3. Render

1. Sube el repositorio a GitHub.
2. En Render, elige **New → Blueprint** y selecciona el repositorio.
3. Render leerá `render.yaml` y creará:

```text
parkcontrol-api
parkcontrol-web
parkcontrol-ml
```

4. En el servicio `parkcontrol-api`, carga el wallet de Oracle como **Secret Files**. Todos los archivos deben quedar disponibles en:

```text
/etc/secrets
```

5. Configura las variables secretas de `parkcontrol-api`:

```text
APP_KEY
APP_URL
DB_TNS
DB_USERNAME
DB_PASSWORD
MONGODB_URI
ML_SERVICE_URL
CORS_ALLOWED_ORIGINS
```

Puedes generar `APP_KEY` con:

```bash
php artisan key:generate --show
```

Valores de ejemplo:

```text
APP_URL=https://parkcontrol-api.onrender.com
DB_TNS=parkcontrol_low
DB_USERNAME=parkcontrol
DB_PASSWORD=...
MONGODB_URI=mongodb+srv://...
ML_SERVICE_URL=https://parkcontrol-ml.onrender.com
CORS_ALLOWED_ORIGINS=https://parkcontrol-web.onrender.com
```

6. En `parkcontrol-web`, configura:

```text
VITE_API_URL=https://parkcontrol-api.onrender.com/api
```

7. Después de cambiar `VITE_API_URL`, vuelve a desplegar el frontend: Vite incorpora esa variable en el build.

## 4. Comprobaciones

```text
https://parkcontrol-api.onrender.com/up
https://parkcontrol-ml.onrender.com/health
```

Luego entra al sitio, inicia sesión y prueba:

- Inicio del operador.
- Historial.
- Clientes mensuales.
- Ingresos y salidas.
- Subida de fotos.

## 5. Fotos y disco

`render.yaml` monta un disco persistente de 1 GB en:

```text
/var/www/html/storage/app/public
```

Sin ese disco, Render borra las fotos en cada despliegue o reinicio. Si necesitas más capacidad, aumenta `sizeGB` o mueve los archivos a S3/Cloudinary.

## 6. Limitaciones

- El plan gratuito de Render suspende los servicios por inactividad; para producción usa planes pagados.
- Oracle XE no se ejecuta aquí: se usa Oracle Autonomous Database externo.
- El servicio ML necesita al menos 2 GB para cargar YOLO con comodidad.
- La primera petición al servicio ML puede tardar por el arranque del modelo.
- No subas el wallet, contraseñas ni `.env` al repositorio.

## 7. Actualizar la base

Cuando agregues una migración nueva, ejecútala también en Oracle Cloud. Las migraciones están en:

```text
backend/database/oracle/migrations/
```

Las tablas actuales incluyen clientes mensuales, movimientos y fotos de movimientos.

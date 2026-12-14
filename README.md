# ParkControl

Sistema full stack de control de estacionamiento de larga estadía para la
**Evaluación Final Transversal** del Taller de Bases de Datos.

La versión actual usa una arquitectura desacoplada:

- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS.
- **API:** Laravel 12 + Sanctum.
- **Operación transaccional:** Oracle Database XE 21c.
- **Evidencia documental:** MongoDB 7.
- **Inspección asistida:** FastAPI + YOLO con un modelo CarDD preentrenado.

La interfaz está en español.

## Arquitectura

```text
React + Vite
      │
      ▼
Laravel 12 · API REST + Sanctum
      ├── Oracle XE 21c
      │     tablas, triggers, función, procedimiento,
      │     cursor SYS_REFCURSOR y package
      ├── MongoDB 7
      │     incidencias + inferencias de daños
      └── FastAPI + YOLO
            detección asistida sobre las fotos de inspección
```

Oracle guarda lo que necesita consistencia: usuarios, clientes, vehículos,
ingresos, tarifas, ocupación, mensualidades y respaldo. MongoDB guarda evidencia
flexible: incidencias con fotos opcionales e inferencias de YOLO. Laravel
orquesta ambos motores y expone la API.

No hay transacciones distribuidas entre Oracle y MongoDB. La relación es por IDs
lógicos: `idIngreso`, `idFoto` e `idUsuario`. Si falla la escritura de una
inferencia en MongoDB, la operación principal continúa y el error se registra.

## Inicio rápido

### Requisitos

- Docker Desktop.
- Node.js 20 o superior.
- Python 3.11 o 3.12 para el servicio de IA.
- Composer solo si necesitas reinstalar dependencias PHP.

### 1. Levantar Oracle, MongoDB y la API

```powershell
docker compose up -d --build
```

La primera vez Oracle puede tardar uno o dos minutos. Verifica el estado:

```powershell
docker compose ps
```

Contenedores esperados:

```text
parkcontrol-oracle
parkcontrol-mongo
parkcontrol-api
```

### 2. Levantar el frontend

```powershell
cd frontend
npm.cmd install
$env:VITE_API_URL = '/api'
npm.cmd run dev -- --host 0.0.0.0 --port 4173
```

Abrir:

```text
http://localhost:4173
```

Si el archivo `frontend/.env` apunta a una API remota, la variable
`VITE_API_URL='/api'` fuerza el uso del proxy local de Vite durante el desarrollo.

### 3. Levantar el servicio de IA (opcional para el resto del CRUD)

```powershell
cd ml
.\.venv\Scripts\python.exe -m uvicorn serve:app --host 0.0.0.0 --port 9000
```

Verificar:

```powershell
Invoke-RestMethod http://127.0.0.1:9000/health
```

Si el entorno virtual no existe:

```powershell
cd ml
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
python download_model.py
```

La API en Docker se conecta al servicio ML mediante
`ML_SERVICE_URL=http://host.docker.internal:9000`.

## URLs locales

| Servicio | URL |
|---|---|
| Frontend | `http://localhost:4173` |
| API Laravel | `http://127.0.0.1:8000` |
| Servicio ML | `http://127.0.0.1:9000` |
| Oracle | `localhost:1521`, servicio `XEPDB1` |
| MongoDB | `localhost:27017`, base `parkcontrol` |

Para usar el frontend desde otro dispositivo de la misma red:

```text
http://<IP-LAN-de-tu-PC>:4173
```

La IP local puede cambiar; consúltala con `ipconfig`. El frontend usa el proxy
`/api` de Vite para comunicarse con la API local.

## Roles y navegación

| Rol | Acceso principal |
|---|---|
| **Administrador** | Inicio, Usuarios, Precios y sitios, Supervisión & KPIs y Mi perfil. |
| **Recepcionista** | Inicio, Recepción en patio, Vehículos activos, Historial de recepción, Incidencias, Clientes mensuales, Ingresos y salidas y Mi perfil. |
| **Jefatura** | Inicio, Historial de recepción, Supervisión & KPIs y Mi perfil. |

La pantalla **Incidencias** está disponible solo para el rol Recepcionista.
El menú del Administrador está reducido a gestión y supervisión; no muestra las
pantallas operativas de recepción ni Incidencias.

Las cuentas de demostración se crean desde el seed del proyecto. Las contraseñas
no se documentan en este README; se comparten fuera del repositorio.

## Módulos

| Módulo | Estado | Dónde se ve |
|---|---|---|
| Autenticación con Sanctum | Funcional | Login |
| Bloqueo de cuenta por intentos fallidos | Funcional | Trigger de Oracle |
| Recepción de vehículos | Funcional | Recepción en patio |
| Estimación de tarifa | Funcional | Recepción; función Oracle |
| Vehículos activos e historial | Funcional | Menú Recepción / Jefatura |
| Incidencias en MongoDB | Funcional | Menú Recepcionista |
| Fotos opcionales en incidencias | Funcional | Formulario de incidencia |
| Clientes mensuales y movimientos | Funcional | Menú Recepción |
| Supervisión y KPIs | Funcional | Menú Jefatura |
| Ocupación por fila | Funcional | Barras de Jefatura; cursor Oracle |
| Detección asistida de daños | Funcional | Inspección con YOLO |
| Respaldo diario de Oracle | Funcional | Trigger + script de Data Pump |
| Administración de usuarios y precios | Funcional | Menú Administrador |

## Oracle

La fuente de verdad transaccional está en Oracle XE 21c:

- **26 tablas** para seguridad, clientes, vehículos, operación, mensualidades,
  tarifas, configuración y respaldo.
- **3 triggers**:
  - `TRG_INTENTO_LOGIN_BLOQUEO`: bloquea la cuenta tras 3 fallos en 15 minutos.
  - `TRG_USUARIO_ACTUALIZADO`: mantiene fechas de actualización.
  - `TRG_BACKUP_CIERRE_INGRESO`: encola una solicitud diaria de respaldo.
- **Función** `FN_CALCULAR_TARIFA`: calcula estadía y servicio de lavado.
- **Procedimiento + cursor** `PR_OCUPACION_FILAS`: abre un `SYS_REFCURSOR` con
  fila, capacidad, ocupadas y libres.
- **Package** `PKG_PARKCONTROL`: fachada PL/SQL que agrupa tarifa, ocupación,
  consultas y el ciclo de respaldo.

El esquema está en
[`backend/database/oracle/schema.sql`](backend/database/oracle/schema.sql) y las
migraciones incrementales en
[`backend/database/oracle/migrations`](backend/database/oracle/migrations).

### Objetos usados por la aplicación

| Objeto | Uso en la app |
|---|---|
| `PKG_PARKCONTROL.CALCULAR_TARIFA` | Estimación de tarifa en Recepción. Internamente usa `FN_CALCULAR_TARIFA`. |
| `PKG_PARKCONTROL.OCUPACION_FILAS` | Jefatura consume el cursor mediante `executeProcedureWithCursor`. Internamente usa `PR_OCUPACION_FILAS`. |
| `PKG_PARKCONTROL.SOLICITAR_BACKUP` | El trigger de cierre encola el respaldo. |
| `TRG_INTENTO_LOGIN_BLOQUEO` | La API inserta en `intento_login`; Oracle decide el bloqueo. |

Laravel consume el package desde
[`ObjetosOracleService.php`](backend/app/Services/ObjetosOracleService.php) y
Jefatura lo usa en
[`JefaturaController.php`](backend/app/Http/Controllers/Api/JefaturaController.php).

### Respaldo diario

1. El trigger `TRG_BACKUP_CIERRE_INGRESO` inserta una solicitud en
   `backup_control`.
2. El índice único `UQ_BACKUP_DIARIO` permite una sola solicitud por fecha.
3. El script
   [`backend/database/oracle/backup_oracle.ps1`](backend/database/oracle/backup_oracle.ps1)
   ejecuta Data Pump sobre las solicitudes pendientes y marca el resultado.

El trigger no puede ejecutar `expdp` por sí mismo: encola y el proceso externo
hace el respaldo.

## MongoDB

Base: `parkcontrol`.

| Colección | Uso | Estado |
|---|---|---|
| `incidencias` | CRUD operativo del patio; fotos opcionales. | Activa |
| `inferencias_danio` | Resultados de YOLO: modelo, latencia y arreglo de detecciones. | Activa |
| `inferencia_danios` | Versión legacy con 1 documento. | Deuda técnica |

### Incidencias

La pantalla **Incidencias** está disponible solo para Recepcionista. Permite
crear, listar, editar y eliminar documentos de la colección `incidencias`.

Endpoints autenticados:

```text
GET    /api/incidencias
POST   /api/incidencias
PUT    /api/incidencias/{id}
DELETE /api/incidencias/{id}
```

Documento de ejemplo:

```json
{
  "tipo": "danio",
  "gravedad": "media",
  "estado": "en_revision",
  "patente": "HXTR21",
  "fila": "A",
  "fechaEvento": "2026-12-14",
  "descripcion": "Rayón en puerta trasera.",
  "fotos": [
    "incidencias/archivo.jpg"
  ],
  "reportadoPor": {
    "idUsuario": 2,
    "nombre": "Recepcionista ParkControl"
  }
}
```

### Fotos opcionales

- Hasta 5 fotos por incidencia.
- Formato JPG, PNG o WEBP.
- Máximo 10 MB por foto.
- Se guardan en el disco público de Laravel, bajo `incidencias/`, y en MongoDB
  solo se almacena la ruta relativa en el arreglo `fotos`.
- Al editar se pueden conservar, agregar o quitar fotos existentes.
- Al eliminar la incidencia se eliminan también sus archivos.
- Los documentos antiguos sin el campo `fotos` siguen funcionando.

La validación está en
[`IncidenciaRequest.php`](backend/app/Http/Requests/IncidenciaRequest.php) y el
CRUD en
[`IncidenciaController.php`](backend/app/Http/Controllers/Api/IncidenciaController.php).

## IA de inspección

El servicio [`ml/`](ml/) usa un modelo YOLO preentrenado con CarDD. Detecta seis
clases de daño: abolladura, rayón, trizadura, vidrio roto, foco roto y neumático
bajo.

- El recepcionista registra la foto.
- Laravel llama a FastAPI.
- El resultado se guarda en `inferencias_danio`.
- La detección es **asistida**: la decisión final es humana.
- No existe entrenamiento, reentrenamiento ni captura de correcciones dentro de
  la aplicación.
- Si MongoDB falla, la inferencia no bloquea la operación principal.

El código relevante está en
[`FotoInspeccionController.php`](backend/app/Http/Controllers/Api/FotoInspeccionController.php)
y [`ml/serve.py`](ml/serve.py).

## Demo sugerida

| Tiempo | Acción | Qué demuestra |
|---|---|---|
| 0:00–1:45 | Login con 3 intentos fallidos | Trigger de bloqueo en Oracle. |
| 1:45–3:45 | Registrar recepción y estimar tarifa | `FN_CALCULAR_TARIFA` vía `PKG_PARKCONTROL`. |
| 3:45–6:00 | Abrir Jefatura y ver barras | `PR_OCUPACION_FILAS` + `SYS_REFCURSOR`. |
| 6:00–8:15 | Gestionar una incidencia con foto | CRUD en MongoDB y storage opcional. |
| 8:15–10:00 | Mostrar package, IA y arquitectura | Decisión Oracle vs. MongoDB. |

Para los intentos fallidos usa una cuenta de prueba; evita bloquear una cuenta
administrativa antes de la presentación.

## Documentación

- [README-ORACLE.md](README-ORACLE.md): detalle de Oracle, migraciones, catálogo
  de vehículos, tarifas y verificación.
- [Presentación HTML](docs/presentacion-flujo.html): flujo de la aplicación con
  diapositivas; incluye la diapositiva del package.
- [Guía de estudio HTML](docs/estudio-oracle-mongodb.html): resumen Oracle +
  MongoDB, preguntas de defensa y checklist.
- [Arquitectura Oracle + MongoDB](docs/arquitectura-oracle-mongodb.html): modelo,
  objetos, respaldo y comparación de motores.
- [Presentación PowerPoint](docs/ParkControl-Presentacion-EFT.pptx): 12
  diapositivas con notas del expositor.
- [Diagramas](docs/bd-diagrams): fuentes Mermaid y SVG.
- [Guion de demo](docs/GUION-DEMO.md).

## Estructura relevante

```text
ParkControl/
├── backend/                    API Laravel, controladores, modelos y servicios
│   └── database/oracle/        schema.sql, seed, migraciones y respaldo
├── frontend/                   React + Vite + Tailwind
├── ml/                         FastAPI + YOLO
├── docs/                       guías, diagramas, presentaciones y demo
├── docker-compose.yml          Oracle + MongoDB + API
└── app/                        versión PHP/MySQL anterior (referencia histórica)
```

La carpeta `app/`, el esquema MySQL y las migraciones de esa versión no son
necesarios para levantar la aplicación Oracle + MongoDB actual.

## Convenciones

- Textos e interfaz en español.
- Contraseñas con hash nativo de Laravel.
- Validación con Form Requests y autorización por roles.
- La lógica crítica de negocio vive en Oracle; la evidencia flexible vive en
  MongoDB.
- Las fotos se guardan como archivos en `storage/app/public`; nunca como BLOB en
  la base de datos.
- Los cambios de esquema Oracle se versionan en
  `backend/database/oracle/migrations`.

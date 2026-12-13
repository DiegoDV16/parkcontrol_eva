# Guion de defensa ParkControl EVA (10 minutos)

## Antes de comenzar (5 minutos antes)

```powershell
docker compose up -d
cd frontend
npm.cmd run dev
```

Verificar:

- `http://127.0.0.1:8000/up` responde `200`.
- `http://127.0.0.1:4173` abre el login.
- `docker compose ps` muestra `parkcontrol-oracle`, `parkcontrol-api` y `parkcontrol-mongo` en `running` o `healthy`.

Preparar datos si hace falta:

```powershell
# Ingreso DEMO01 activo en Oracle
docker cp backend/database/oracle/demo.sql parkcontrol-oracle:/tmp/demo.sql
docker exec -e NLS_LANG=AL32UTF8 parkcontrol-oracle `
  bash -lc "sqlplus -s parkcontrol/Parkcontrol2026!@//localhost:1521/XEPDB1 @/tmp/demo.sql"

# Incidencias de ejemplo en MongoDB
docker exec parkcontrol-api php artisan db:seed --class=IncidenciaSeeder --force
```

Si en un ensayo anterior bloqueaste al operador, desbloquéalo desde **Usuarios → Desbloquear** o con:

```sql
UPDATE usuario
   SET intentosFallidos = 0, bloqueado = 0, bloqueadoEn = NULL
 WHERE correo = 'operador@parkcontrol.cl';
COMMIT;
```

---

## 0:00–1:30 · Login fallido y trigger de bloqueo

**En la aplicación**

1. Abrir `http://127.0.0.1:4173`.
2. Ingresar `operador@parkcontrol.cl`.
3. Escribir una contraseña incorrecta tres veces.
4. Mostrar los mensajes: “Intentos restantes: 2”, “Intentos restantes: 1” y “Cuenta bloqueada…”.
5. Intentar una cuarta vez: la API responde `423` antes de validar la contraseña.
6. Entrar como administrador en otra pestaña, ir a **Usuarios**, mostrar la etiqueta **Bloqueado · 3 intentos** y presionar **Desbloquear**.
7. Volver al login del recepcionista y entrar con `Recepcionista2026!`.

**Qué explicar**

- `intento_login` guarda cada intento con `idUsuario`, correo, IP, `exitoso` y `creadoEn`.
- `trg_intento_login_bloqueo` es un **compound trigger**: en `AFTER EACH ROW` acumula las filas y en `AFTER STATEMENT` cuenta los fallos desde el último login exitoso. Esto evita `ORA-04091` por tabla mutante.
- Al tercer fallo actualiza `usuario.intentosFallidos = 3`, `bloqueado = 1` y `bloqueadoEn`.
- Un intento exitoso con `exitoso = 1` limpia contador y bloqueo.
- Código: `backend/app/Http/Controllers/Api/AuthController.php`, `backend/database/oracle/schema.sql`.

**Consulta de respaldo**

```sql
SELECT correo, intentosFallidos, bloqueado, bloqueadoEn
  FROM usuario
 WHERE correo = 'operador@parkcontrol.cl';
```

---

## 1:30–3:15 · Recepción y función de tarifa

**En la aplicación**

1. Entrar como operador o administrador.
2. Ir a **Recepción en patio**.
3. Seleccionar cliente, vehículo, fila A, marca **Citroen** y modelo **C3**.
4. Mostrar que no hay selectores manuales de tipo ni categoría: aparece **HATCHBACK / CITY CAR**.
5. Elegir fecha de inicio y fecha de regreso para 2 días. Con **LAVADO** seleccionado, el total es `$31.000` y aparece la etiqueta **Oracle fn_calcular_tarifa**.
6. Cambiar el servicio a **SOLO ASPIRADO**: el total baja a `$25.000`.
7. Cambiar a **LAVADO Y ASPIRADO**: el total sube a `$38.000`.
8. Cambiar la marca a **Ford** y el modelo a **F-150**: aparece **PICKUP FULL SIZE** y los precios de servicio cambian automáticamente. Con **LAVADO** el total es `$45.000`; con **LAVADO Y ASPIRADO**, `$52.000`.
9. Si preguntan por **STATION WAGON**: es un familiar/rural, no un SUV. Está mapeado a la tarifa de SUV/CAMIONETA 2 corridas: `$18.000` normal y `$20.000` muy sucio. Ejemplo: Volvo V60, V90 o Subaru Outback.
10. Marcar “Vehículo muy sucio” y mostrar el recargo.
11. Registrar el ingreso con **LAVADO Y ASPIRADO**.

**Qué explicar**

- El tipo y la categoría se derivan del modelo (`modelo.idTipoVehiculo` y `modelo.idCategoriaServicio`). No se pueden combinar Citroën C3 con Ford F-150.
- El servicio realizado se guarda en `ingreso.idTipoServicioLavado`; los precios están en `tarifa_servicio_lavado` por categoría y servicio.
- El backend vuelve a resolver modelo, tipo, categoría y servicio; no confía en lo que envíe el frontend.
- La función recibe días, categoría, “muy sucio” e idTipoServicioLavado; consulta `tarifa_servicio_lavado` y aplica los tramos de estadía.
- Al cobrar, `pr_cerrar_ingreso` lee el servicio guardado y recalcula estadía + servicio + accesorios. No hay que volver a elegir el servicio.
- Código: `backend/app/Models/Modelo.php`, `backend/app/Models/TipoServicioLavado.php`, `backend/app/Http/Controllers/Api/CatalogoController.php`, `backend/app/Services/TarifaService.php`, `backend/app/Http/Controllers/Api/IngresoController.php`.

**Consulta de respaldo**

```sql
SELECT fn_calcular_tarifa(2, 1, 0, 3) AS city_lavado,
       fn_calcular_tarifa(2, 1, 0, 2) AS city_solo_aspirado,
       fn_calcular_tarifa(2, 1, 0, 4) AS city_lavado_aspirado
  FROM dual;
```

---

## 3:15–5:15 · Cobro y procedimiento almacenado

**En la aplicación**

1. En **Recepción en patio**, ubicar el ingreso activo del vehículo de prueba (o `DEMO01`).
2. Presionar **Cobrar**.
3. Elegir fecha/hora de regreso y método de pago.
4. Confirmar el cobro.
5. Mostrar el mensaje “Cobro registrado correctamente” y verificar que el vehículo ya no está activo.

**Qué explicar**

- `POST /api/ingresos/{id}/cobrar` llama a `ObjetosOracleService::cerrarIngreso()`.
- Ese servicio ejecuta `pr_cerrar_ingreso` con parámetros `IN` y `OUT`.
- El procedimiento lee el servicio guardado en `ingreso.idTipoServicioLavado` y lo pasa a `fn_calcular_tarifa`; no se vuelve a preguntar el servicio al cobrar.
- El procedimiento bloquea el ingreso con `FOR UPDATE`, valida que esté abierto, calcula minutos/días/monto, actualiza el ingreso, inserta el pago y deja `fechaTermino` para liberar la fila.
- Laravel conserva la misma respuesta JSON (`data`, `pago`, `dias`, `minutos`, `message`).
- Código: `backend/app/Services/ObjetosOracleService.php`, `backend/app/Http/Controllers/Api/IngresoController.php`.

**Consulta de respaldo**

```sql
SELECT idIngreso, idTipoServicioLavado, precioServicio, montoTotal, estado, fechaTermino
  FROM ingreso
 WHERE idIngreso = 1;

SELECT idPago, idIngreso, metodo, monto, referencia
  FROM pago
 WHERE idIngreso = 1;
```

---

## 5:15–7:00 · Jefatura y cursor

**En la aplicación**

1. Entrar como `jefatura@parkcontrol.cl`.
2. Abrir **Supervisión & KPIs**.
3. Bajar hasta **Ocupación desde cursor Oracle**.
4. Mostrar la tabla con fila, capacidad, ocupadas, libres y estado.
5. Presionar **Actualizar** y señalar la etiqueta **Cursor Oracle** y el texto del origen.

**Qué explicar**

- `pr_ocupacion_filas(p_cursor OUT SYS_REFCURSOR)` abre un cursor con `LEFT JOIN` entre `fila` e `ingreso` activo.
- La API lo consume con `executeProcedureWithCursor('pr_ocupacion_filas')`.
- El endpoint es `GET /api/jefatura/ocupacion`.
- La tabla demuestra que los datos no se arman en React: vienen del cursor.
- Código: `backend/app/Http/Controllers/Api/JefaturaController.php`, `backend/app/Services/ObjetosOracleService.php`, `frontend/src/pages/JefaturaPage.tsx`.

**Consulta de respaldo**

```sql
VARIABLE c REFCURSOR
EXEC pr_ocupacion_filas(:c)
PRINT c
```

---

## 7:00–9:00 · MongoDB: CRUD de incidencias

**En la aplicación**

1. Abrir **Incidencias** en el menú lateral.
2. Mostrar las tres incidencias de ejemplo.
3. Presionar **Nueva incidencia**, completar tipo, gravedad, fecha, patente/fila y descripción, y guardar.
4. Editar la incidencia recién creada y cambiar el estado a **En revisión** o **Resuelta**.
5. Eliminar una incidencia y confirmar.
6. Mostrar los contadores y el texto “MongoDB · colección incidencias”.

**Qué explicar**

- MongoDB se agregó como servicio `mongo:7` y la API usa `mongodb/laravel-mongodb`.
- El modelo `Incidencia` usa la conexión `mongodb`, base `parkcontrol`, colección `incidencias`.
- El CRUD no toca Oracle: `GET/POST/PUT/DELETE /api/incidencias`.
- El documento guarda `reportadoPor` con id y nombre del usuario autenticado.
- Código: `backend/app/Models/Incidencia.php`, `backend/app/Http/Controllers/Api/IncidenciaController.php`, `frontend/src/pages/IncidenciasPage.tsx`.

**Consulta de respaldo**

```powershell
docker exec parkcontrol-mongo mongosh parkcontrol --quiet --eval "db.incidencias.countDocuments()"
docker exec parkcontrol-mongo mongosh parkcontrol --quiet --eval "db.incidencias.find({}, {tipo:1, estado:1, patente:1}).toArray()"
```

---

## 9:00–10:00 · Cierre

Resumen para decir:

- Oracle es la base transaccional: usuarios, ingresos, pagos, filas.
- Hay cuatro objetos realmente ejecutados: trigger de bloqueo, función de tarifa, procedimiento de cobro y cursor de ocupación.
- MongoDB es la base documental para incidencias operativas, con CRUD completo desde la interfaz.
- Docker Compose levanta Oracle, API y MongoDB con un solo comando.
- El frontend compila con `npm.cmd run build`.

Cerrar mostrando `docker compose ps` y, si queda tiempo, `README-ORACLE.md`.

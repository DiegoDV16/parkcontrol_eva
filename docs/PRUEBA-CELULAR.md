# Probar ParkControl desde el celular

## 1. Misma red Wi-Fi

El PC y el celular deben estar conectados a la misma red Wi-Fi. No uses `localhost` ni `127.0.0.1` en el celular: esas direcciones apuntan al propio teléfono.

## 2. Obtener la IP del PC

En PowerShell:

```powershell
Get-NetIPConfiguration |
  Where-Object { $_.IPv4DefaultGateway -ne $null } |
  Select-Object InterfaceAlias, @{n='IPv4';e={$_.IPv4Address.IPAddress}}
```

En este equipo la IP actual es:

```text
10.186.44.150
```

Puede cambiar si te conectas a otra red.

## 3. Abrir la aplicación

Con Vite ejecutándose:

```powershell
cd frontend
npm.cmd run dev
```

Abrir en el celular:

```text
http://10.186.44.150:4173
```

La configuración de Vite ya escucha en `0.0.0.0:4173` y hace proxy de `/api` y `/storage` hacia Laravel en el PC. No necesitas escribir la IP de la API en el celular.

## 4. Iniciar sesión

Usar cualquiera de las cuentas existentes, por ejemplo:

```text
admin@parkcontrol.cl
Admin2026!
```

## 5. Probar la detección de daños

1. Ir a **Inspección vehicular**.
2. Seleccionar el ingreso activo.
Las fotos se aceptan hasta **25 MB** cada una. Si una falla, la aplicación muestra el nombre del archivo y el motivo, sin descartar las demás.

3. Presionar **Analizar todas** para procesar todas las fotos del ingreso, o **Detectar daños** en una foto específica.
4. Revisar el resumen con los rectángulos y porcentajes de confianza de cada imagen.

El servicio ML debe estar corriendo en el PC:

```powershell
cd ml
.\.venv\Scripts\Activate.ps1
python download_model.py
uvicorn serve:app --host 0.0.0.0 --port 9000
```

Laravel en Docker lo consume con `ML_SERVICE_URL=http://host.docker.internal:9000`.

## 6. Cámara en el celular

En una URL HTTP de red local, algunos navegadores bloquean la cámara en vivo (`getUserMedia`). Por eso **Tomar foto** detecta si la cámara web está disponible; si no, abre directamente la **cámara nativa del teléfono** mediante un input con `capture="environment"`.

También puedes usar **Subir archivo** para elegir la cámara o la galería. Si necesitas la cámara web en vivo dentro de la página, hay que servir el frontend por HTTPS.

## 7. Si no carga

- Verifica que el celular esté en la misma Wi-Fi.
- Desactiva una VPN que pueda aislar la red.
- Permite **Node.js** en el Firewall de Windows para redes privadas.
- Revisa que el puerto 4173 esté escuchando:

```powershell
Get-NetTCPConnection -LocalPort 4173 -State Listen
```

- Si la IP cambió, vuelve a ejecutar el comando del paso 2.
- Si la API responde 401, vuelve a iniciar sesión.
- Si las fotos dan 403, reinicia la API para aplicar el alias `/storage`:

```powershell
docker compose up -d api
```

# ParkControl ML · PoC de daños con CarDD

Este servicio detecta seis tipos de daño usando un modelo YOLO ya entrenado sobre **CarDD**:

- Abolladura (`dent`)
- Rayón (`scratch`)
- Trizadura (`crack`)
- Vidrio roto (`glass_shatter`)
- Foco roto (`lamp_broken`)
- Neumático bajo (`tire_flat`)

## Requisitos

- Python 3.11 o 3.12
- ~2 GB libres para PyTorch y dependencias
- El modelo pesa ~23 MB

## Instalación

```powershell
cd ml
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# En un equipo sin GPU conviene instalar primero PyTorch CPU.
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
python download_model.py
```

## Ejecutar

```powershell
uvicorn serve:app --host 0.0.0.0 --port 9000
```

Probar salud:

```powershell
curl http://127.0.0.1:9000/health
```

Probar una imagen:

```powershell
curl.exe -X POST http://127.0.0.1:9000/predict -F "file=@C:\ruta\foto.jpg"
```

## Alcance actual

Este servicio solo realiza **inferencia** con el modelo YOLO ya entrenado. No incluye
entrenamiento, reentrenamiento, exportación de datasets ni captura de correcciones
desde la aplicación. El modelo se descarga listo para usar con `download_model.py`.

## Integración con Laravel

La API en Docker debe apuntar a:

```env
ML_SERVICE_URL=http://host.docker.internal:9000
```

El endpoint autenticado es:

```text
POST /api/inspeccion-fotos/{idFoto}/detectar
```

## Licencias

- El modelo `abdullahg7/AUTOPS-yolo_models` está publicado con **AGPL-3.0** y fue entrenado con CarDD.
- CarDD es un dataset de investigación; su licencia debe revisarse antes de un uso comercial.
- Este PoC es de **detección asistida**: no debe cobrar automáticamente sin confirmación humana.

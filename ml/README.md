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

## Ciclo de mejora

La aplicación guarda en MongoDB las correcciones del operador en `correcciones_danio`:

- `correcto`: la caja y la clase eran correctas.
- `otro_tipo`: la caja era correcta, pero el tipo de daño no.
- `falso_positivo`: no había daño en esa caja.
- `no_detectado`: había un daño que el modelo no vio. Si el operador dibuja la caja, se exporta como etiqueta de detección; si no, queda en `dataset/inbox` para etiquetarlo a mano.

Exportar el dataset:

```powershell
python export_corrections.py
```

El script deja:

```text
dataset/images/train, val
dataset/labels/train, val
dataset/inbox       → daños no detectados para etiquetar a mano
dataset/negatives   → recortes de falsos positivos
dataset/data.yaml
```

Reentrenar:

```powershell
python train.py
```

Luego se puede apuntar el servicio al nuevo peso sin tocar Laravel:

```powershell
$env:MODEL_PATH="runs/parkcontrol-danos/weights/best.pt"
uvicorn serve:app --host 0.0.0.0 --port 9000
```

El ciclo recomendado es: corregir en la app → exportar → etiquetar los `inbox` → reentrenar → comparar métricas → desplegar solo si mejora.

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

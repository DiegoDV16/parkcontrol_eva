from __future__ import annotations

import io
import os
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image, ImageOps
from ultralytics import YOLO

MODEL_PATH = Path(os.getenv("MODEL_PATH", Path(__file__).resolve().parent / "models" / "cardd_yolo.pt"))
CONF = float(os.getenv("DAMAGE_CONF", "0.25"))
IMGSZ = int(os.getenv("DAMAGE_IMGSZ", "736"))
MAX_BYTES = 15 * 1024 * 1024

CLASS_ES = {
    "dent": "Abolladura",
    "scratch": "Rayón",
    "crack": "Trizadura",
    "glass_shatter": "Vidrio roto",
    "lamp_broken": "Foco roto",
    "tire_flat": "Neumático bajo",
}

model: YOLO | None = None


@asynccontextmanager
async def lifespan(_: FastAPI):
    global model
    if not MODEL_PATH.exists():
        raise RuntimeError(f"No existe el modelo en {MODEL_PATH}. Ejecuta download_model.py")

    model = YOLO(str(MODEL_PATH))
    yield
    model = None


app = FastAPI(
    title="ParkControl Damage Detector",
    description="Detección asistida de daños vehiculares con un modelo YOLO entrenado sobre CarDD.",
    version="0.1.0",
    lifespan=lifespan,
)


@app.get("/health")
def health() -> dict[str, object]:
    return {
        "ok": model is not None,
        "modelo": MODEL_PATH.name,
        "clases": CLASS_ES,
        "confianza_minima": CONF,
        "imgsz": IMGSZ,
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)) -> dict[str, object]:
    if model is None:
        raise HTTPException(status_code=503, detail="El modelo aún no está cargado.")

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=415, detail="El archivo debe ser una imagen.")

    contenido = await file.read()
    if len(contenido) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="La imagen supera los 15 MB.")

    try:
        imagen = ImageOps.exif_transpose(Image.open(io.BytesIO(contenido))).convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail="No se pudo leer la imagen.") from exc

    inicio = time.perf_counter()
    resultados = model.predict(source=imagen, imgsz=IMGSZ, conf=CONF, verbose=False)
    resultado = resultados[0]
    detecciones: list[dict[str, object]] = []

    if resultado.boxes is not None:
        for caja in resultado.boxes:
            clase_id = int(caja.cls[0].item())
            clase = str(model.names.get(clase_id, f"clase_{clase_id}"))
            x1, y1, x2, y2 = [round(float(v), 2) for v in caja.xyxy[0].tolist()]
            detecciones.append({
                "clase": clase,
                "claseEs": CLASS_ES.get(clase, clase),
                "confianza": round(float(caja.conf[0].item()), 4),
                "bbox": [
                    max(0, min(x1, imagen.width)),
                    max(0, min(y1, imagen.height)),
                    max(0, min(x2, imagen.width)),
                    max(0, min(y2, imagen.height)),
                ],
            })

    detecciones.sort(key=lambda item: item["confianza"], reverse=True)

    return {
        "idFoto": None,
        "modelo": "carDD-autoPS-v3",
        "archivo": file.filename,
        "ancho": imagen.width,
        "alto": imagen.height,
        "detecciones": detecciones,
        "ms": round((time.perf_counter() - inicio) * 1000, 1),
        "nota": "Detección asistida. El operador debe confirmar cada daño.",
    }

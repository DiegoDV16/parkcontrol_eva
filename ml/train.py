from __future__ import annotations

import os
from pathlib import Path

from ultralytics import YOLO

BASE_DIR = Path(__file__).resolve().parent
BASE_MODEL = Path(os.getenv("BASE_MODEL", BASE_DIR / "models" / "cardd_yolo.pt"))
DATA = Path(os.getenv("DATASET_YAML", BASE_DIR / "dataset" / "data.yaml"))


def main() -> None:
    if not BASE_MODEL.exists():
        raise SystemExit(f"No existe el modelo base: {BASE_MODEL}")
    if not DATA.exists():
        raise SystemExit(f"No existe el dataset: {DATA}. Ejecuta export_corrections.py primero.")

    modelo = YOLO(str(BASE_MODEL))
    modelo.train(
        data=str(DATA),
        epochs=int(os.getenv("EPOCHS", "50")),
        imgsz=int(os.getenv("IMGSZ", "736")),
        batch=int(os.getenv("BATCH", "4")),
        project=str(BASE_DIR / "runs"),
        name="parkcontrol-danos",
        exist_ok=True,
    )


if __name__ == "__main__":
    main()

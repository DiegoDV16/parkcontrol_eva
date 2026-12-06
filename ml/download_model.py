from __future__ import annotations

import os
import urllib.request
from pathlib import Path

MODEL_URL = os.getenv(
    "CARDD_MODEL_URL",
    "https://huggingface.co/abdullahg7/AUTOPS-yolo_models/resolve/main/V3.0.8.4.226/best.pt",
)
DEST = Path(__file__).resolve().parent / "models" / "cardd_yolo.pt"


def main() -> None:
    DEST.parent.mkdir(parents=True, exist_ok=True)
    if DEST.exists() and DEST.stat().st_size > 1_000_000:
        print(f"Modelo ya presente: {DEST} ({DEST.stat().st_size / 1024 / 1024:.1f} MB)")
        return

    print(f"Descargando modelo desde {MODEL_URL}")
    with urllib.request.urlopen(MODEL_URL) as response, DEST.open("wb") as target:
        target.write(response.read())
    print(f"Modelo guardado en {DEST} ({DEST.stat().st_size / 1024 / 1024:.1f} MB)")


if __name__ == "__main__":
    main()

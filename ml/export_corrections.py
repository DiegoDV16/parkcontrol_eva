from __future__ import annotations

import hashlib
import json
import os
import shutil
from collections import defaultdict
from pathlib import Path

from PIL import Image
from pymongo import MongoClient

BASE_DIR = Path(__file__).resolve().parent
STORAGE = BASE_DIR.parent / "backend" / "storage" / "app" / "public"
DATASET = BASE_DIR / "dataset"
MONGO_URI = os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017")
MONGO_DB = os.getenv("MONGO_DB", "parkcontrol")

CLASES = [
    "dent",
    "scratch",
    "crack",
    "glass_shatter",
    "lamp_broken",
    "tire_flat",
    "trizadura_parachoques",
    "rayon_plastico",
    "abolladura_plastico",
    "danio_espejo",
    "otro",
]
INDICE = {nombre: indice for indice, nombre in enumerate(CLASES)}


def main() -> None:
    cliente = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    db = cliente[MONGO_DB]
    correcciones = list(db.correcciones_danio.find({
        "accion": {"$in": ["correcto", "otro_tipo"]},
        "bbox": {"$ne": None},
    }))
    no_detectados = list(db.correcciones_danio.find({"accion": "no_detectado"}))
    falsos_positivos = list(db.correcciones_danio.find({"accion": "falso_positivo"}))

    if not correcciones:
        print("No hay correcciones con caja para exportar. Registra correcciones primero.")
        return

    for carpeta in [
        DATASET / "images" / "train",
        DATASET / "images" / "val",
        DATASET / "labels" / "train",
        DATASET / "labels" / "val",
        DATASET / "inbox",
        DATASET / "negatives",
    ]:
        carpeta.mkdir(parents=True, exist_ok=True)

    por_imagen: dict[str, list[tuple[int, float, float, float, float]]] = defaultdict(list)
    vistos: set[tuple[str, int, float, float, float, float]] = set()

    for correccion in correcciones:
        ruta_relativa = correccion.get("ruta")
        bbox = correccion.get("bbox")
        clase = correccion.get("claseCorregida") or correccion.get("claseOriginal")

        if not ruta_relativa or not bbox or clase not in INDICE:
            continue

        imagen = STORAGE / ruta_relativa
        if not imagen.is_file():
            continue

        try:
            with Image.open(imagen) as foto:
                ancho, alto = foto.size
        except OSError:
            continue

        x1, y1, x2, y2 = [float(valor) for valor in bbox]
        x1, x2 = sorted((max(0.0, x1), min(float(ancho), x2)))
        y1, y2 = sorted((max(0.0, y1), min(float(alto), y2)))
        if x2 <= x1 or y2 <= y1:
            continue

        cx = ((x1 + x2) / 2) / ancho
        cy = ((y1 + y2) / 2) / alto
        bw = (x2 - x1) / ancho
        bh = (y2 - y1) / alto
        clave = (ruta_relativa, INDICE[clase], round(cx, 5), round(cy, 5), round(bw, 5), round(bh, 5))

        if clave in vistos:
            continue
        vistos.add(clave)
        por_imagen[ruta_relativa].append((INDICE[clase], cx, cy, bw, bh))

    # Los daños no detectados que el operador dibujó también son datos de detección.
    for correccion in no_detectados:
        ruta_relativa = correccion.get("ruta")
        bbox = correccion.get("bbox")
        clase = correccion.get("claseCorregida")
        if not ruta_relativa or not bbox or clase not in INDICE:
            continue

        imagen = STORAGE / ruta_relativa
        if not imagen.is_file():
            continue

        try:
            with Image.open(imagen) as foto:
                ancho, alto = foto.size
        except OSError:
            continue

        x1, y1, x2, y2 = [float(valor) for valor in bbox]
        x1, x2 = sorted((max(0.0, x1), min(float(ancho), x2)))
        y1, y2 = sorted((max(0.0, y1), min(float(alto), y2)))
        if x2 <= x1 or y2 <= y1:
            continue

        cx = ((x1 + x2) / 2) / ancho
        cy = ((y1 + y2) / 2) / alto
        bw = (x2 - x1) / ancho
        bh = (y2 - y1) / alto
        clave = (ruta_relativa, INDICE[clase], round(cx, 5), round(cy, 5), round(bw, 5), round(bh, 5))
        if clave in vistos:
            continue
        vistos.add(clave)
        por_imagen[ruta_relativa].append((INDICE[clase], cx, cy, bw, bh))

    imagenes_exportadas = 0
    for ruta_relativa, etiquetas in por_imagen.items():
        origen = STORAGE / ruta_relativa
        if not origen.is_file():
            continue

        destino_split = "val" if int(hashlib.sha1(ruta_relativa.encode()).hexdigest(), 16) % 5 == 0 else "train"
        nombre = Path(ruta_relativa).name
        destino_imagen = DATASET / "images" / destino_split / nombre
        destino_etiqueta = DATASET / "labels" / destino_split / f"{Path(nombre).stem}.txt"
        shutil.copy2(origen, destino_imagen)

        with destino_etiqueta.open("w", encoding="utf-8") as archivo:
            for clase_id, cx, cy, bw, bh in etiquetas:
                archivo.write(f"{clase_id} {cx:.6f} {cy:.6f} {bw:.6f} {bh:.6f}\n")
        imagenes_exportadas += 1

    sin_caja = [
        correccion for correccion in no_detectados
        if not correccion.get("bbox") or correccion.get("claseCorregida") not in INDICE
    ]

    for correccion in sin_caja:
        ruta_relativa = correccion.get("ruta")
        if not ruta_relativa:
            continue
        origen = STORAGE / ruta_relativa
        if not origen.is_file():
            continue
        shutil.copy2(origen, DATASET / "inbox" / Path(ruta_relativa).name)

    for correccion in falsos_positivos:
        ruta_relativa = correccion.get("ruta")
        bbox = correccion.get("bbox")
        if not ruta_relativa or not bbox:
            continue
        origen = STORAGE / ruta_relativa
        if not origen.is_file():
            continue
        try:
            with Image.open(origen) as foto:
                x1, y1, x2, y2 = [int(float(valor)) for valor in bbox]
                margen = 10
                recorte = foto.crop((
                    max(0, x1 - margen),
                    max(0, y1 - margen),
                    min(foto.width, x2 + margen),
                    min(foto.height, y2 + margen),
                ))
                recorte.save(DATASET / "negatives" / f"{Path(ruta_relativa).stem}_{correccion['_id']}.jpg")
        except OSError:
            continue

    manifiesto = [
        {
            "idFoto": correccion.get("idFoto"),
            "idIngreso": correccion.get("idIngreso"),
            "ruta": correccion.get("ruta"),
            "clase": correccion.get("claseCorregida"),
            "parte": correccion.get("parte"),
            "nota": correccion.get("nota"),
        }
        for correccion in sin_caja
    ]
    (DATASET / "inbox" / "manifest.json").write_text(
        json.dumps(manifiesto, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    (DATASET / "data.yaml").write_text(
        "path: dataset\ntrain: images/train\nval: images/val\nnames:\n"
        + "\n".join(f"  {indice}: {nombre}" for indice, nombre in enumerate(CLASES))
        + "\n",
        encoding="utf-8",
    )

    print(f"Imágenes exportadas: {imagenes_exportadas}")
    print(f"Correcciones con caja: {len(correcciones)}")
    print(f"Daños no detectados con caja: {len(no_detectados) - len(sin_caja)}")
    print(f"Daños no detectados para etiquetar a mano: {len(sin_caja)}")
    print(f"Falsos positivos recortados: {len(falsos_positivos)}")
    print(f"Dataset: {DATASET}")


if __name__ == "__main__":
    main()

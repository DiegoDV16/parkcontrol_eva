from __future__ import annotations

import html
import subprocess
from datetime import datetime
from pathlib import Path

MYSQL = r"C:\xampp\mysql\bin\mysql.exe"
BASE = Path(__file__).resolve().parent
ANCHO_CAJA = 280
ALTO_CABECERA = 36
ALTO_FILA = 18
PADDING = 6
COLORES = {
    "catalogo": "#0e7490",
    "core": "#1d4ed8",
    "transaccion": "#b45309",
    "sistema": "#475569",
}
DOMINIOS = {
    "marca": "catalogo",
    "modelo": "catalogo",
    "tipovehiculo": "catalogo",
    "servicioextra": "catalogo",
    "fila": "catalogo",
    "cliente": "core",
    "vehiculo": "core",
    "ingreso": "core",
    "usuario": "core",
    "rol": "core",
    "pago": "transaccion",
    "ingreso_accesorio": "transaccion",
    "categoria_servicio": "catalogo",
    "tarifa_servicio": "catalogo",
    "danio_vehiculo": "transaccion",
    "inspeccion_foto": "transaccion",
    "auditoria": "transaccion",
    "configuracion": "sistema",
    "personal_access_tokens": "sistema",
    "migrations": "sistema",
    "schema_migrations": "sistema",
}
POSICIONES = {
    "marca": (40, 40),
    "modelo": (40, 160),
    "tipovehiculo": (40, 300),
    "servicioextra": (40, 420),
    "cliente": (40, 590),
    "personal_access_tokens": (40, 850),
    "vehiculo": (400, 40),
    "ingreso": (400, 280),
    "inspeccion_foto": (400, 760),
    "fila": (760, 40),
    "usuario": (760, 200),
    "rol": (760, 500),
    "pago": (760, 620),
    "auditoria": (760, 850),
    "configuracion": (1120, 40),
    "migrations": (1120, 180),
    "schema_migrations": (1120, 320),
    "ingreso_accesorio": (680, 1080),
    "categoria_servicio": (980, 1080),
    "tarifa_servicio": (1260, 1080),
}
ANCHO_CANVAS = 1580


def consultar(sql: str) -> list[list[str]]:
    resultado = subprocess.run(
        [MYSQL, "-u", "root", "-D", "parkcontrol", "-B", "-N", "-e", sql],
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if resultado.returncode != 0:
        raise RuntimeError(resultado.stderr)
    return [linea.split("\t") for linea in resultado.stdout.splitlines() if linea.strip()]


def tipo_corto(tipo: str) -> str:
    tipo = tipo.replace("int(11)", "int").replace("bigint(20)", "bigint")
    tipo = tipo.replace("int(10) unsigned", "int unsigned").replace("bigint(20) unsigned", "bigint unsigned")
    tipo = tipo.replace("tinyint(1)", "bool")
    return tipo if len(tipo) <= 20 else tipo[:19] + "…"


columnas = consultar(
    "SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_KEY "
    "FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='parkcontrol' "
    "ORDER BY TABLE_NAME, ORDINAL_POSITION"
)
foraneas = consultar(
    "SELECT TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME "
    "FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA='parkcontrol' "
    "AND REFERENCED_TABLE_NAME IS NOT NULL"
)
filas = {
    tabla: cantidad
    for tabla, cantidad in consultar(
        "SELECT TABLE_NAME, TABLE_ROWS FROM information_schema.TABLES "
        "WHERE TABLE_SCHEMA='parkcontrol'"
    )
}

tablas: dict[str, list[dict[str, str]]] = {}
for tabla, columna, tipo, nulo, clave in columnas:
    tablas.setdefault(tabla, []).append(
        {"nombre": columna, "tipo": tipo, "nulo": nulo, "clave": clave}
    )

fks = {
    (tabla, columna): (destino, col_destino)
    for tabla, columna, destino, col_destino in foraneas
}

alto_canvas = max(y + ALTO_CABECERA + len(tablas[t]) * ALTO_FILA + PADDING for t, (x, y) in POSICIONES.items()) + 50


def y_columna(tabla: str, columna: str) -> int:
    x, y = POSICIONES[tabla]
    for indice, col in enumerate(tablas[tabla]):
        if col["nombre"] == columna:
            return y + ALTO_CABECERA + indice * ALTO_FILA + ALTO_FILA // 2
    return y + ALTO_CABECERA


def caja(tabla: str) -> str:
    x, y = POSICIONES[tabla]
    dominio = DOMINIOS.get(tabla, "core")
    color = COLORES[dominio]
    filas_html = []
    for col in tablas[tabla]:
        clave = ""
        if col["clave"] == "PRI":
            clave = "PK"
        elif (tabla, col["nombre"]) in fks:
            clave = "FK"
        filas_html.append(
            f'<div class="col"><span class="n"><span class="key">{clave}</span>'
            f'{html.escape(col["nombre"])}</span>'
            f'<span class="t">{html.escape(tipo_corto(col["tipo"]))}</span></div>'
        )
    return (
        f'<div class="box" style="left:{x}px;top:{y}px">'
        f'<h3 style="background:{color}"><span>{tabla}</span>'
        f'<span class="rows">~{filas.get(tabla, "0")}</span></h3>'
        f'<div class="cols">{"".join(filas_html)}</div></div>'
    )


lineas_svg = []
for (tabla, columna), (destino, col_destino) in sorted(fks.items()):
    if tabla not in POSICIONES or destino not in POSICIONES:
        continue
    x1, y1 = POSICIONES[tabla]
    x2, y2 = POSICIONES[destino]
    color = COLORES[DOMINIOS.get(tabla, "core")]

    if x1 + ANCHO_CAJA < x2:
        sx, sy = x1 + ANCHO_CAJA, y_columna(tabla, columna)
        tx, ty = x2, y_columna(destino, col_destino)
        medio = (sx + tx) / 2
        path = f"M {sx} {sy} H {medio} V {ty} H {tx}"
    elif x2 + ANCHO_CAJA < x1:
        sx, sy = x1, y_columna(tabla, columna)
        tx, ty = x2 + ANCHO_CAJA, y_columna(destino, col_destino)
        medio = (sx + tx) / 2
        path = f"M {sx} {sy} H {medio} V {ty} H {tx}"
    else:
        sx = x1 + ANCHO_CAJA / 2
        tx = x2 + ANCHO_CAJA / 2
        if y1 > y2:
            sy, ty = y1, y2 + ALTO_CABECERA + len(tablas[destino]) * ALTO_FILA + PADDING
        else:
            sy = y1 + ALTO_CABECERA + len(tablas[tabla]) * ALTO_FILA + PADDING
            ty = y2
        medio = (sy + ty) / 2
        path = f"M {sx} {sy} V {medio} H {tx} V {ty}"

    lineas_svg.append(
        f'<path d="{path}" stroke="{color}" stroke-width="1.3" fill="none" '
        f'marker-end="url(#flecha)" opacity="0.75" />'
    )

css = """
*{box-sizing:border-box}
body{margin:0;background:#eef2f7;color:#0f172a;font-family:'Segoe UI',system-ui,sans-serif}
.page{width:1640px;padding:28px 36px 40px}
h1{font-size:26px;margin:0;letter-spacing:-.02em}
.sub{color:#475569;font-size:13px;margin-top:6px}
.legend{display:flex;gap:18px;margin-top:14px;font-size:12px;color:#334155;flex-wrap:wrap}
.legend span{display:inline-flex;align-items:center;gap:6px}
.dot{width:10px;height:10px;border-radius:3px;display:inline-block}
.canvas{position:relative;background:#fff;border:1px solid #cbd5e1;border-radius:14px;margin-top:16px;overflow:hidden;box-shadow:0 10px 30px rgba(15,23,42,.08)}
.canvas svg{position:absolute;inset:0;z-index:1}
.box{position:absolute;width:280px;background:#fff;border:1px solid #94a3b8;border-radius:9px;overflow:hidden;z-index:2;box-shadow:0 3px 8px rgba(15,23,42,.10)}
.box h3{margin:0;padding:7px 10px;color:#fff;font-size:12.5px;font-weight:700;display:flex;justify-content:space-between;gap:6px}
.rows{font-weight:500;opacity:.8;font-size:10px}
.cols{padding:4px 0}
.col{display:flex;justify-content:space-between;gap:8px;padding:0 8px;font-size:10.5px;line-height:18px;white-space:nowrap}
.col .n{overflow:hidden;text-overflow:ellipsis}
.col .t{color:#64748b;font-size:9.5px}
.key{display:inline-block;width:21px;font-size:8px;font-weight:800;color:#b45309}
.footer{margin-top:14px;font-size:11px;color:#64748b}
"""

tablas_html = "".join(caja(tabla) for tabla in POSICIONES if tabla in tablas)
svg = (
    '<svg width="100%" height="100%" viewBox="0 0 ' + str(ANCHO_CANVAS) + ' '
    + str(alto_canvas)
    + '" xmlns="http://www.w3.org/2000/svg">'
    '<defs><marker id="flecha" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">'
    '<path d="M0,0 L0,6 L7,3 z" fill="#64748b" /></marker></defs>'
    + "".join(lineas_svg)
    + "</svg>"
)

html_doc = f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>Diagrama de base de datos · ParkControl</title>
<style>{css}</style>
</head>
<body>
<div class="page">
  <h1>ParkControl · Diagrama de base de datos</h1>
  <div class="sub">Base <strong>parkcontrol</strong> · {len(tablas)} tablas · {len(fks)} relaciones · generado {datetime.now().strftime('%d-%m-%Y %H:%M')}</div>
  <div class="legend">
    <span><i class="dot" style="background:{COLORES['catalogo']}"></i>Catálogos</span>
    <span><i class="dot" style="background:{COLORES['core']}"></i>Núcleo</span>
    <span><i class="dot" style="background:{COLORES['transaccion']}"></i>Movimientos e inspección</span>
    <span><i class="dot" style="background:{COLORES['sistema']}"></i>Sistema</span>
    <span><i class="dot" style="background:#b45309"></i>PK / FK</span>
  </div>
  <div class="canvas" style="width:{ANCHO_CANVAS}px;height:{alto_canvas}px">
    {svg}
    {tablas_html}
  </div>
  <div class="footer">Las líneas representan claves foráneas (hijo → padre). El número junto al nombre de tabla es una estimación de filas de information_schema.</div>
</div>
</body>
</html>"""

(BASE / "diagrama-parkcontrol.html").write_text(html_doc, encoding="utf-8")

mermaid = ["erDiagram"]
for (tabla, columna), (destino, _) in sorted(fks.items()):
    mermaid.append(f'  {destino.upper()} ||--o{{ {tabla.upper()} : "{columna}"')
(BASE / "diagrama-parkcontrol.mmd").write_text("\n".join(mermaid) + "\n", encoding="utf-8")

print(f"OK tablas={len(tablas)} relaciones={len(fks)} alto={alto_canvas}")

"""Colegio de Farmacéuticos de Jaén: PDF mensual de la capital. Ver tests/fixtures/raw/23_NOTAS.md.

Cada localidad publica su PDF con un formato distinto; solo se lee el de la capital.
"""

from __future__ import annotations

import datetime as dt
import re
from typing import Any
from urllib.parse import quote

import httpx

from ..http import cached_bytes, client, get_bytes
from .comun import SinCobertura, coincide, farmacia, tramo
from .pdf import DIAS, MESES, lineas

BASE = "https://www.farmaceuticosdejaen.es/Paginas"
FUENTE = "Colegio Oficial de Farmacéuticos de Jaén"
PROVINCIAS = {"23"}
JAEN = "46"  # código de la capital en el formulario


def enlace(html: bytes, dia: dt.date) -> str:
    patron = rf"Documento=([^&\"]*\bJAEN {MESES[dia.month - 1]} {dia.year}\.pdf)"
    m = re.search(patron, html.decode("iso-8859-1"), re.I)
    if not m:
        raise SinCobertura(f"El colegio de Jaén no tiene publicado el PDF de {MESES[dia.month - 1]} de {dia.year}.")
    return f"{BASE}/MostrarDocumento.asp?Documento={quote(m.group(1))}&Tipo=Guardias"


def parsear(texto: list[str], dia: dt.date) -> list[dict[str, Any]]:
    """Tabla con tres farmacias de día y dos de noche por fecha; el día va en la segunda línea."""
    if f"JAÉN – {MESES[dia.month - 1].upper()} {dia.year}" not in " ".join(" ".join(texto[:4]).split()):
        raise SinCobertura("El PDF de Jaén no es el del mes pedido.")
    noche = next((x.rindex("NOCTURNA") for x in texto if "DIURNA" in x and "NOCTURNA" in x), None)
    marca = re.compile(rf"\s*{dia.day}\s+{DIAS[dia.weekday()]}\b", re.I)
    filas = [x for x in texto if x.strip()]
    i = next((n for n, x in enumerate(filas) if marca.match(x)), None)
    if not noche or not i or i + 1 >= len(filas):
        raise SinCobertura(f"No he podido leer con seguridad el {dia.isoformat()} en el PDF de Jaén.")
    out = []
    for n, x in enumerate((filas[i - 1], marca.sub(lambda m: " " * len(m.group()), filas[i]), filas[i + 1])):
        celdas = [c for c in re.split(r"\s{3,}", x.strip())]
        # Tres líneas: dos columnas en las dos primeras, y solo la diurna en la tercera.
        if len(celdas) != (2 if n < 2 else 1) or not all(re.search(r"(nº|,) \d+", c) for c in celdas):
            raise SinCobertura(f"No he podido leer con seguridad el {dia.isoformat()} en el PDF de Jaén.")
        for horas, dire in zip((("09:30", "22:00"), ("22:00", "09:30")), celdas, strict=False):
            t = tramo(dia, *horas)
            out.append(farmacia(direccion=dire, municipio="Jaén", horario=f"De {horas[0]} a {horas[1]}",
                                inicio=t["inicio"], fin=t["fin"]))
    return sorted(out, key=lambda f: f["horario"]["inicio"])


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if municipio and not coincide("Jaén", municipio):
        raise SinCobertura("Fuera de la capital, cada localidad de Jaén publica un PDF con un formato distinto.")
    with client(transport) as c:
        contenido = cached_bytes(c, lambda: enlace(get_bytes(
            c, f"{BASE}/Farmacias_Guardia.asp", fuente=FUENTE, method="POST",
            data={"formBuscar": "si", "idPoblacion": JAEN}), dia), fuente=FUENTE, ttl=86400, clave=f"jaen_{dia:%Y_%m}.pdf")
    return {"farmacias": parsear(lineas(contenido, fuente=FUENTE), dia),
            "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
            "avisos": ["Solo Jaén capital. La fuente no da el nombre ni el teléfono de la farmacia.",
                       "Leído del PDF mensual del colegio."]}

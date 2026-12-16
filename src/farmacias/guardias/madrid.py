"""Madrid. La capital, con los datos abiertos del Ayuntamiento (origen: Colegio de Farmacéuticos de Madrid), CC BY 4.0.
El resto de la Comunidad, con el buscador del Colegio (cofm.py), solo para hoy.

El CSV trae todo el año, solo de Madrid capital, y la farmacia viene como número (sin nombre).
"""

from __future__ import annotations

import csv
import datetime as dt
import io
from typing import Any

import httpx

from ..http import cached_bytes, client
from . import cofm
from .comun import SinCobertura, coincide, farmacia, hhmm, hoy, tramo

CSV_URL = ("https://datos.madrid.es/dataset/214440-0-farmacias-guardia/resource/"
           "214440-3-farmacias-guardia-csv/download/farmacias.csv")
FUENTE = "Ayuntamiento de Madrid, datos abiertos (origen: COF Madrid)"
LICENCIA = "CC BY 4.0"
PROVINCIAS = {"28"}


def filas(contenido: bytes, dia: dt.date) -> list[dict[str, Any]]:
    texto = contenido.decode("utf-8-sig", errors="replace")
    fecha = dia.strftime("%d/%m/%Y")
    out = []
    for r in csv.DictReader(io.StringIO(texto), delimiter=";"):
        if (r.get("Fecha") or "").strip() != fecha:
            continue
        dur = r.get("Duración") or ""
        horas = hhmm(dur[dur.find("("):] if "(" in dur else dur)
        t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
        out.append(farmacia(
            direccion=r.get("Dirección"), municipio=(r.get("Municipio") or "").title(), zona=r.get("Barrio"),
            telefono=r.get("Teléfono"), horario=dur, inicio=t["inicio"], fin=t["fin"], id_fuente=r.get("Farmacia")))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    avisos = ["Esta fuente no publica el nombre de la farmacia: id_fuente es su número en el colegio."]
    if municipio and not coincide(municipio, "Madrid"):
        # De madrugada el Colegio sigue publicando la guardia que empezó ayer: también se acepta ayer.
        if dia not in (hoy(), hoy() - dt.timedelta(days=1)):
            raise SinCobertura("Fuera de Madrid capital, el Colegio solo publica las guardias de hoy.")
        return cofm.consultar(prov, dia, municipio, transport)
    if not municipio:
        avisos.insert(0, "Solo Madrid capital: para otros municipios de la Comunidad, pasa --municipio.")
    if dia.year != hoy().year:
        raise SinCobertura("El fichero de datos abiertos solo trae el año en curso.")
    with client(transport) as c:
        # Se publica una vez al mes con el año entero: basta con bajarlo una vez al día.
        contenido = cached_bytes(c, CSV_URL, fuente=FUENTE, ttl=86400, clave="madrid_guardias.csv")
    farmacias = filas(contenido, dia)
    if not farmacias:
        raise SinCobertura(f"El fichero de datos abiertos no trae guardias para el {dia.isoformat()}.")
    return {"farmacias": farmacias, "fuente": {"nombre": FUENTE, "url": CSV_URL, "licencia": LICENCIA},
            "avisos": avisos}

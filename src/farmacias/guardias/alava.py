"""Colegio de Farmacéuticos de Álava: todo el año en un JSON dentro de la página. Ver tests/fixtures/raw/01_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import json
from typing import Any

import httpx

from ..errors import UpstreamError
from ..http import cached_bytes, client
from .comun import SinCobertura, del_municipio, farmacia, hhmm, tramo

URL = "https://cofalava.org/farmacias-de-guardia/"
FUENTE = "Colegio Oficial de Farmacéuticos de Álava"
PROVINCIAS = {"01"}


def turnos(html: bytes) -> list[dict[str, Any]]:
    texto = html.decode("utf-8", errors="replace")
    i = texto.find('"places":[')
    if i < 0:
        raise UpstreamError(f"La página de {FUENTE} ha cambiado: no encuentro el calendario.",
                            hint="Mientras tanto, usa guardias_url.")
    try:
        return json.JSONDecoder().raw_decode(texto[i + len('"places":'):])[0]
    except ValueError as e:
        raise UpstreamError(f"No se pudo leer el calendario de {FUENTE}.", hint="Usa guardias_url.") from e


def parsear(lista: list[dict[str, Any]], dia: dt.date) -> list[dict[str, Any]]:
    out = []
    for d in lista:
        loc = d.get("location") or {}
        x = loc.get("extra_fields") or {}
        if x.get("fecha") != dia.strftime("%d/%m/%Y"):
            continue
        horas = hhmm(x.get("horarios") or "")
        t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
        out.append(farmacia(
            nombre=d.get("title"), direccion=x.get("direccion-corta") or d.get("address"),
            municipio=x.get("poblacion") or loc.get("city"), zona=x.get("zona"), telefono=x.get("telefono"),
            lat=loc.get("lat"), lon=loc.get("lng"), horario=x.get("horarios"), inicio=t["inicio"], fin=t["fin"]))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        # Son más de 6 MB con el año entero: se baja una vez cada 6 horas como mucho.
        lista = turnos(cached_bytes(c, URL, fuente=FUENTE, ttl=6 * 3600, clave="alava.html"))
    farmacias = parsear(lista, dia)
    if not farmacias:
        raise SinCobertura(f"El calendario de Álava no trae guardias para el {dia.isoformat()}.")
    farmacias, avisos = del_municipio(farmacias, municipio, prov)
    return {"farmacias": farmacias, "fuente": {"nombre": FUENTE, "url": URL}, "avisos": avisos}

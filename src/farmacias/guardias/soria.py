"""Colegio de Farmacéuticos de Soria: toda la provincia en una página. Ver tests/fixtures/raw/42_NOTAS.md."""

from __future__ import annotations

import datetime as dt
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import client, get_bytes
from .comun import coincide, del_municipio, farmacia, no_vacia, tramo

URL = "https://www.cofsoria.es/ciudadanos/farmacias-de-guardia/"
FUENTE = "Colegio Oficial de Farmacéuticos de Soria"
PROVINCIAS = {"42"}


def parsear(html: bytes, dia: dt.date) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    out = []
    for item in soup.select(".farmacia-item"):
        noche = item.select_one(".farmacia-horario .icon-luna") is not None
        municipio = item.select_one(".farmacia-municipio").get_text()
        # La web solo dice a qué hora cambia el turno en la capital; en el resto no se supone.
        t = tramo(dia, *(("09:00", "09:00" if noche else "22:00") if coincide("Soria", municipio) else (None, None)))
        a = item.select_one(".farmacia-ficha a")
        fid = a["href"].rsplit("=", 1)[-1] if a else None
        out.append(farmacia(
            direccion=item.select_one(".farmacia-direccion").get_text(),
            municipio=municipio,
            horario="24 horas" if noche else "Hasta las 22:00", inicio=t["inicio"], fin=t["fin"], id_fuente=fid,
            url=f"{URL}?farmacia={fid}" if fid else None))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        html = get_bytes(c, URL, fuente=FUENTE, params={"dia": dia.day, "mes": dia.month, "anio": dia.year})
    farmacias, avisos = del_municipio(no_vacia(parsear(html, dia), FUENTE), municipio, prov)
    return {"farmacias": farmacias, "fuente": {"nombre": FUENTE, "url": URL}, "avisos": avisos + [
        "Esta fuente no publica el nombre ni el teléfono en el listado: míralos en la ficha (url)."]}

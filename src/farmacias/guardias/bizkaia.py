"""Colegio de Farmacéuticos de Bizkaia: tabla de toda la provincia. Ver tests/fixtures/raw/48_NOTAS.md."""

from __future__ import annotations

import datetime as dt
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import client, get_bytes
from .comun import del_municipio, farmacia, hhmm, no_vacia, tramo

URL = "https://www.cofbizkaia.eus/farmacias_de_guardia/"
FUENTE = "Colegio Oficial de Farmacéuticos de Bizkaia"
PROVINCIAS = {"48"}


def parsear(html: bytes, dia: dt.date) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    out = []
    for tr in soup.select(".responsiveTable tbody tr"):
        c = {td.get("data-label"): " ".join(td.get_text().split()) for td in tr.find_all("td")}
        horas = hhmm(c.get("Horario") or "")
        t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
        if horas[1:2] == ["23:59"]:  # la web parte la noche en dos filas, a medianoche
            t = tramo(dia, horas[0], "00:00")
        a = tr.find("a", href=True)
        out.append(farmacia(
            nombre=c.get("Farmacia"), direccion=c.get("Dirección"), municipio=c.get("Municipio"), zona=c.get("Zona"),
            telefono=c.get("Teléfono"), horario=c.get("Horario"), inicio=t["inicio"], fin=t["fin"],
            url=a["href"] if a else None))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        html = get_bytes(c, URL, fuente=FUENTE, params={
            "idmunicipio": "", "zonasalud": "", "horario": "", "fecha_guardia": dia.strftime("%d/%m/%Y"),
            "submitForm": "1", "orderby": "farmacia", "order": "desc", "pagetype": "farmacias_de_guardia"})
    farmacias, avisos = del_municipio(no_vacia(parsear(html, dia), FUENTE), municipio, prov)
    return {"farmacias": farmacias, "fuente": {"nombre": FUENTE, "url": URL},
            "avisos": avisos + ["La lista incluye las farmacias con horario ampliado de 9:00 a 22:00."]}

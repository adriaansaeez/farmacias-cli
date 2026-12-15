"""Colegio de Farmacéuticos de Tarragona. Ver tests/fixtures/raw/43_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import cached_bytes, client, get_bytes
from .comun import SinCobertura, elegir, farmacia, hhmm, hoy, no_vacia, opciones_select, sin_repetidas, tramo

BASE = "https://www.coft.cat/font"
FUENTE = "Col·legi Oficial de Farmacèutics de Tarragona"
PROVINCIAS = {"43"}


def parsear(html: bytes, dia: dt.date) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    out = []
    horario = ""
    for el in soup.find_all(["h1", "a"]):
        if el.name == "h1":
            horario = " ".join(el.get_text().split())
        elif "titularGuardia" in (el.get("class") or []):
            campos = {}
            for tr in el.find_parent("table").find_all("tr"):
                td = [" ".join(x.get_text().split()) for x in tr.find_all("td")]
                if len(td) == 2:
                    campos[td[0]] = td[1]
            pob = re.match(r"^(.*?)\s*(?:\(CP:\s*(\d{5})\))?$", campos.get("Població", "")).groups()
            horas = hhmm(horario)
            t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
            out.append(farmacia(
                nombre=el.get_text(), direccion=re.sub(r"\s*\(\s*veure mapa\s*\)", "", campos.get("Adreça", "")),
                municipio=pob[0], codigo_postal=pob[1],
                telefono=campos.get("Telèfon Urgències") or campos.get("Telèfon"), horario=horario,
                inicio=t["inicio"], fin=t["fin"]))
    return sin_repetidas(out)


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if dia.year != hoy().year:
        raise SinCobertura("El buscador de Tarragona solo admite día y mes, sin año: no puedo asegurar otro año.")
    with client(transport) as c:
        form = cached_bytes(c, f"{BASE}/guardies.php", fuente=FUENTE, ttl=7 * 86400, clave="tarragona_form.html")
        soup = BeautifulSoup(form.decode("utf-8", errors="replace"), "html.parser")
        cod, nombre = elegir(opciones_select(soup, name="CODI"), municipio, prov)
        html = get_bytes(c, f"{BASE}/gpobles.php", fuente=FUENTE,
                         params={"CODI": cod, "CONSUL": "OK", "MES": dia.month, "DIA": dia.day})
    return {"farmacias": no_vacia(parsear(html, dia), FUENTE), "municipio_fuente": nombre,
            "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
            "avisos": ["La farmacia de guardia puede ser de otro pueblo de la zona."]}

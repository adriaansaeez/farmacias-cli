"""Colegio de Farmacéuticos de Girona. Ver tests/fixtures/raw/17_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import cached_bytes, client, get_bytes
from .comun import elegir, farmacia, hhmm, no_vacia, opciones_select, tramo

URL = "https://www.cofgi.org/farmacies/farmacies-de-guardia"
FUENTE = "Col·legi de Farmacèutics de Girona"
PROVINCIAS = {"17"}


def parsear(html: bytes, dia: dt.date) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    # Debajo hay más tablas con el horario normal de todas las farmacias: solo vale la titulada «de guàrdia».
    titulo = next((t for t in soup.select(".pharmacies-of-guard-title") if "DE GUÀRDIA A" in t.get_text().upper()), None)
    tabla = titulo.find_next("table") if titulo else None
    out = []
    for tr in tabla.select("tr.pharmacy-detail") if tabla else []:
        # La web no cierra la celda del horario, así que se leen por su contenido directo.
        celdas = [" ".join("".join(x if isinstance(x, str) else " / " for x in td.find_all(string=True, recursive=False)
                                   ).split()) for td in tr.find_all("td")]
        tel = re.findall(r"\b\d{9}\b", tr.get_text(" "))
        horas = hhmm(celdas[2])
        t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
        fid = (tr.get("href") or "").rsplit("/", 1)[-1]
        out.append(farmacia(
            nombre=celdas[0], municipio=celdas[1], direccion=celdas[4], telefono=tel[0] if tel else None,
            horario=celdas[2], inicio=t["inicio"], fin=t["fin"], id_fuente=fid,
            url=f"https://www.cofgi.org{tr['href']}" if tr.get("href") else None))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        form = cached_bytes(c, URL, fuente=FUENTE, ttl=7 * 86400, clave="girona_form.html")
        soup = BeautifulSoup(form.decode("utf-8", errors="replace"), "html.parser")
        cod, nombre = elegir([o for o in opciones_select(soup, name="city")
                              if o[0] != "0"], municipio, prov)
        html = get_bytes(c, URL, fuente=FUENTE, method="POST",
                         data={"city": cod, "city-group": "0", "date": dia.isoformat()})
    return {"farmacias": no_vacia(parsear(html, dia), FUENTE), "municipio_fuente": nombre, "fuente": {"nombre": FUENTE, "url": URL},
            "avisos": ["Algunas guardias no son presenciales: llama antes de ir."]}

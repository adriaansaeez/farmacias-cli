"""Colegio de Farmacéuticos de les Illes Balears. Ver tests/fixtures/raw/07_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import cached_bytes, client, get_bytes
from .comun import elegir, farmacia, hhmm, no_vacia, opciones_select, tramo

URL = "https://www.cofib.es/es/llistat_guardies.aspx"
FUENTE = "Col·legi Oficial de Farmacèutics de les Illes Balears"
PROVINCIAS = {"07"}


def opciones(html: bytes) -> list[tuple[str, str]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    return [(v, n) for isla in ("Mallorca", "Menorca", "Pitiuses")
            for v, n in opciones_select(soup, name=f"ctl00$cphBody$ddl{isla}") if v != "sin"]


def parsear(html: bytes, dia: dt.date, municipio: str) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    out = []
    horario = None
    for el in soup.find_all(["p", "span"]):
        texto = " ".join(el.get_text().split())
        if el.name == "p" and "URG" in texto.upper() and len(hhmm(texto)) >= 2:
            horario = texto
        elif "lstgnom" in (el.get("class") or []):
            nombre, tel = re.match(r"^(.*?)((?:\d[\d ]{8,})?)$", texto).groups()
            dire = el.find_next("span", class_="lstgdir")
            mapa = re.search(r"'(\d+)'", (el.find_next("a", class_="lstgmapa") or {}).get("onclick", ""))
            t = tramo(dia, *(hhmm(horario)[:2] if horario else (None, None)))
            # La población va al final de la dirección: "Ps. Antoni Maura, 72 - MANACOR".
            calle, _, pueblo = (dire.get_text() if dire else "").rpartition("-")
            if not calle or re.search(r"\d", pueblo):
                calle, pueblo = dire.get_text() if dire else "", ""
            out.append(farmacia(
                nombre=nombre, telefono=tel, direccion=calle, municipio=pueblo, zona=municipio,
                horario=horario, inicio=t["inicio"], fin=t["fin"], id_fuente=mapa.group(1) if mapa else None))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        form = cached_bytes(c, URL, fuente=FUENTE, ttl=7 * 86400, clave="balears_form.html")
        zona, nombre = elegir(opciones(form), municipio, prov)
        html = get_bytes(c, URL, fuente=FUENTE, params={"z": zona, "data": dia.strftime("%d/%m/%Y")})
    return {"farmacias": no_vacia(parsear(html, dia, nombre), FUENTE), "municipio_fuente": nombre,
            "fuente": {"nombre": FUENTE, "url": URL}, "avisos": []}

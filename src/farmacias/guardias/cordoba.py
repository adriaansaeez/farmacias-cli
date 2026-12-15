"""Colegio de Farmacéuticos de Córdoba. Ver tests/fixtures/raw/14_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import cached_bytes, client, get_bytes
from .comun import SinCobertura, elegir, farmacia, hhmm, hoy, no_vacia, opciones_select, tramo

BASE = "https://www.cofco.org/aplicaciones/guardias"
FUENTE = "Colegio Oficial de Farmacéuticos de Córdoba"
PROVINCIAS = {"14"}


def parsear(html: bytes, dia: dt.date, municipio: str) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    out = []
    horario = ""
    for el in soup.select("div.textosubtitular, td.textofarmacias a[href*='ampliada.php']"):
        if el.name == "div":
            horario = " ".join(el.get_text().split())
            horario = re.sub(r"^FARMACIAS? DE GUARDIA (EN HORARIO (DE (?=DE ))?)?", "", horario)
        else:
            celdas = [" ".join(td.get_text().split()) for td in el.find_parent("tr").find_all("td")]
            tel = el.find_parent("td").find("a", href=re.compile(r"^tel:"))
            fid = re.search(r"id=(\d+)", el.get("href", ""))
            horas = hhmm(horario)
            t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
            if len(horas) == 1 and "HASTA" in horario:  # pueblos: no dice a qué hora empieza
                t["fin"] = f"{dia}T{horas[0]}"
            notas = " ".join(x for x in celdas[2:3] if x)
            out.append(farmacia(
                direccion=el.get_text() + (f" ({notas})" if notas else ""), municipio=municipio,
                zona=celdas[1] if len(celdas) > 1 else None, telefono=tel["href"][4:] if tel else None,
                horario=horario, inicio=t["inicio"], fin=t["fin"], id_fuente=fid.group(1) if fid else None))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if not hoy().year <= dia.year <= hoy().year + 1:
        raise SinCobertura("El colegio de Córdoba solo publica el año en curso.")
    url = f"{BASE}/farmacias{dia.year}.php"
    with client(transport) as c:
        form = cached_bytes(c, url, fuente=FUENTE, ttl=7 * 86400, clave=f"cordoba_form_{dia.year}.html")
        soup = BeautifulSoup(form.decode("utf-8", errors="replace"), "html.parser")
        cod, nombre = elegir([o for o in opciones_select(soup, name="sltCiudad")
                              if o[0] != "0"], municipio, prov)
        html = get_bytes(c, url, fuente=FUENTE, method="POST", data={
            "dia": dia.day, "mes": dia.month, "ano": dia.year, "sltCiudad": cod, "Submit": "BUSCAR"})
    return {"farmacias": no_vacia(parsear(html, dia, nombre), FUENTE), "municipio_fuente": nombre,
            "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
            "avisos": ["Esta fuente no publica el nombre de la farmacia.",
                       "El colegio no responde de las fechas a más de 30 días vista."]}

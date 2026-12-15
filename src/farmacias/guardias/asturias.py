"""Colegio de Farmacéuticos del Principado de Asturias (GESCOF). Nombre, dirección y teléfono.

Peticiones documentadas en tests/fixtures/raw/granada_asturias_NOTAS.md.
"""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import client, get_bytes
from .comun import HORAS_SUPUESTAS, FormatoDesconocido, coincide, farmacia, hhmm, hoy, tramo

URL = "https://www.farmasturias.org/GESCOF/cms/Guardias/FarmaciaBuscar.asp?IdMenu=355"
FUENTE = "Colegio Oficial de Farmacéuticos del Principado de Asturias"
PROVINCIAS = {"33"}
INCLUYE_NOCHE_ANTERIOR = True


def parsear(html: bytes, dia: dt.date) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    out = []
    municipio = horario = rango = localidad = None
    for el in soup.find_all(["h4", "h5", "h6", "li"]):
        clases = el.get("class") or []
        if el.name == "h4" and "MunicipioGuardias" in clases:
            municipio = " ".join(el.get_text().split())
        elif el.name == "h5" and "HorarioGuardias" in clases:
            horario = " ".join(el.get_text().split())
            a = el.find("a")
            rango = a.get("name") if a else None
        elif el.name == "h6" and "LocalidadGuardias" in clases:
            localidad = " ".join(el.get_text().split())
        elif el.name == "li" and el.find_parent("ul", class_="ListadoResultados") and el.find(class_="TituloResultado"):
            def campo(cls: str, el: Any = el) -> str | None:
                s = el.find(class_=cls)
                return s.get_text().split(":", 1)[-1].replace("\xa0", " ").strip() if s else None
            direccion = campo("ico-localizacion") or ""
            cp = re.search(r"-(\d{5})\s*$", direccion)
            localizada = "no presencial" in (horario or "").lower() or rango == "00:00 - 00:00"
            horas = hhmm(rango or "")
            ayer = "ayer" in (horario or "").lower()
            if ayer and "de la noche" in (horario or "").lower():
                horas = ["22:00", horas[1] if len(horas) > 1 else "09:30"]
            veinticuatro = "24 horas" in (horario or "").lower()
            if veinticuatro:
                # El ancla dice "00:00 - 00:00", que aquí no son horas reales: no sabemos cuándo empieza el turno.
                localizada = False
            sin_horas = localizada or veinticuatro or len(horas) < 2
            t = tramo(dia, *((None, None) if sin_horas else horas[:2]), inicio_ayer=ayer)
            out.append(farmacia(
                nombre=el.find(class_="TituloResultado").get_text(), municipio=municipio, zona=localidad,
                direccion=direccion[:cp.start()] if cp else direccion, codigo_postal=cp.group(1) if cp else None,
                telefono=campo("ico-telefono"), horario=horario, inicio=t["inicio"], fin=t["fin"],
                tipo="localizada" if localizada else "presencial", id_fuente=campo("ico-buscador2")))
    # Se pide siempre toda Asturias (el municipio se filtra después) y siempre hay alguna de guardia: si no sale
    # ninguna es que la página ha cambiado, no que no haya farmacias.
    if not out:
        falta = "h4.MunicipioGuardias" if not soup.select_one("h4.MunicipioGuardias") else "ul.ListadoResultados li"
        raise FormatoDesconocido(FUENTE, falta)
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        if dia == hoy():
            html = get_bytes(c, URL, fuente=FUENTE)
        else:
            html = get_bytes(c, URL + "&intPagina=1", fuente=FUENTE, method="POST", data={
                "busqueda": "1", "Fecha": dia.strftime("%d/%m/%Y"), "txtMunicipio": "", "txtLocalidad": "",
                "btnBuscar": "Buscar"})
    farmacias = parsear(html, dia)
    avisos = [HORAS_SUPUESTAS] if any(f["tipo"] == "presencial" and not f["horario"]["inicio"]
                                      for f in farmacias) else []
    if municipio:
        farmacias = [f for f in farmacias if coincide(municipio, f["municipio"] or "")
                     or coincide(municipio, f["zona"] or "")]
    return {"farmacias": farmacias, "fuente": {"nombre": FUENTE, "url": URL}, "avisos": avisos}

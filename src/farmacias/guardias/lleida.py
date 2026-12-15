"""Colegio de Farmacéuticos de Lleida. Ver tests/fixtures/raw/25_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..errors import UsageError
from ..http import cached_bytes, client, get_bytes
from .comun import elegir, farmacia, hhmm, norm, tramo, variantes

URL = "https://www.coflleida.cat/cat/farmacies/farmacies.asp"
FUENTE = "Col·legi Oficial de Farmacèutics de Lleida"
PROVINCIAS = {"25"}


def poblaciones(html: bytes) -> list[tuple[str, str]]:
    soup = BeautifulSoup(html.decode("iso-8859-1"), "html.parser")
    out = []
    for a in soup.find_all("a", href=re.compile(r"Detall=Calendari&IdZona=\d+")):
        nombre = " ".join(a.get_text().split())
        if nombre:
            out.append((re.search(r"IdZona=(\d+)", a["href"]).group(1), nombre))
    return out


def parsear(html: bytes, dia: dt.date) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("iso-8859-1"), "html.parser")
    out = []
    horario = ""
    for el in soup.find_all(["td", "a"]):
        if el.name == "td":
            if "TitolSubSeccioVermell" in (el.get("class") or []) and len(hhmm(el.get_text().split("-", 1)[-1])) >= 2:
                horario = " ".join(el.get_text().split("-", 1)[-1].split())
            continue
        fid = re.search(r"Detall=Farmacia&.*IdFarmacia=(\d+)", el.get("href", ""))
        nombre = " ".join(el.get_text().split())
        if not fid or not nombre:
            continue
        bloque = el.find_parent("div", class_="dades") or el.find_parent("tr")
        lineas = [" ".join(x.split()) for x in bloque.get_text("\n").split("\n") if x.strip()]
        tel = re.search(r"Farm\S+cia:\s*([\d .]{9,})", " ".join(lineas))
        lineas = [x for x in lineas if x != nombre]
        en_ciudad = bool(horario)  # Lleida ciudad: el turno es el título del bloque; en los pueblos, la primera línea
        turno = horario if en_ciudad else lineas[0]
        lineas = lineas if en_ciudad else lineas[1:]
        horas = hhmm(turno)
        if "DIA I NIT" in turno.upper():
            horas = ["09:00", "09:00"]
        t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
        out.append(farmacia(
            nombre=nombre, direccion=lineas[0] if lineas else None,
            municipio=lineas[1].split(",")[0] if len(lineas) > 1 else None, telefono=tel.group(1) if tel else None,
            horario=turno, inicio=t["inicio"], fin=t["fin"], tipo="presencial" if en_ciudad else "localizada",
            id_fuente=fid.group(1)))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if not municipio:
        raise UsageError("Esta provincia necesita el municipio (--municipio).")
    # Las poblaciones están repartidas en páginas por inicial: se mira la del nombre, con artículo y sin él.
    letras: list[str] = []
    for v in variantes(municipio, prov["codigo"]):
        palabras = norm(v).split()
        for w in palabras[:2] if palabras[0] in ("el", "la", "les", "els", "l") else palabras[:1]:
            if w[0].upper() not in letras:
                letras.append(w[0].upper())
    with client(transport) as c:
        zonas: list[tuple[str, str]] = []
        for x in letras:
            zonas += poblaciones(cached_bytes(c, f"{URL}?Inicial={x}", fuente=FUENTE, ttl=7 * 86400,
                                              clave=f"lleida_{x}.html"))
        zona, nombre = elegir(zonas, municipio, prov)
        html = get_bytes(c, URL, fuente=FUENTE, params={
            "Detall": "Calendari", "IdZona": zona, "Any": dia.year, "Mes": dia.month, "Dia": dia.day,
            "PaginaAnterior": ""})
    avisos = []
    if norm(nombre) != "lleida":
        avisos = ["Fuera de la ciudad de Lleida las guardias son localizadas: llama antes de ir.",
                  "Puede salir una farmacia de un pueblo vecino.",
                  "Cuando la fuente solo dice «DIA I NIT», el cambio a las 9:00 es una interpretación."]
    return {"farmacias": parsear(html, dia), "municipio_fuente": nombre,
            "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]}, "avisos": avisos}

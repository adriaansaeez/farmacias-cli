"""Colegio de Farmacéuticos de Segovia: PDF anual de la capital. Ver tests/fixtures/raw/40_NOTAS.md.

El de la provincia es una tabla con celdas combinadas que no se puede leer con seguridad.
"""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..errors import UpstreamError
from ..http import cached_bytes, client, get_bytes
from .comun import SinCobertura, coincide, farmacia, tramo
from .pdf import DIAS, MESES, lineas

FUENTE = "Colegio Oficial de Farmacéuticos de Segovia"
PROVINCIAS = {"40"}


def enlace_capital(html: bytes) -> str:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    a = soup.find("a", href=re.compile(r"SEGOVIA-CAPITAL[^/]*\.pdf$", re.I))
    if not a:
        raise UpstreamError(f"La página de {FUENTE} ha cambiado: no encuentro el PDF de la capital.",
                            hint="Usa guardias_url.")
    return a["href"]


def parsear(texto: list[str], dia: dt.date) -> list[dict[str, Any]]:
    """Cada día son tres líneas (nombre, fecha con dirección, teléfono) en dos columnas: diurna y nocturna."""
    if f"URGENCIA {dia.year}" not in " ".join(" ".join(texto[:6]).split()):
        raise SinCobertura(f"El PDF publicado no es el de {dia.year}.")
    fecha = re.compile(rf"\s*{DIAS[dia.weekday()]}, {dia.day} de {MESES[dia.month - 1]}\b")
    i = next((n for n, x in enumerate(texto) if fecha.match(x)), None)
    horas = corte = None
    for x in texto[:i]:
        m = re.search(r"De (\d\d:\d\d) h\.+ a (\d\d:\d\d) h\.+\s+De (\d\d:\d\d) h\.+ a (\d\d:\d\d) h", x)
        horas = m.groups() if m else horas
    inicio = next((n for n in range(i, max(i - 4, -1), -1) if texto[n].count("FARMACIA ") == 2), None) if i else None
    if inicio is None or not horas:
        raise SinCobertura(f"El calendario de Segovia no trae el {dia.isoformat()}.")
    corte = texto[inicio].rindex("FARMACIA ") - 1
    bloque = []
    for n in range(inicio, min(inicio + 7, len(texto))):
        if n > i and ("FARMACIA " in texto[n] or re.match(r"\s*COLEGIO", texto[n])):
            break
        bloque.append(fecha.sub("", texto[n]).rjust(len(texto[n])))
    out = []
    for lado, (a, b) in ((slice(0, corte), horas[:2]), (slice(corte, None), horas[2:])):
        partes = [" ".join(x[lado].split()) for x in bloque]
        dire, _, tel = " ".join(x for x in partes[1:] if x).partition("Tfno:")
        if not partes[0].startswith("FARMACIA ") or not dire.strip() or not re.search(r"\d{3} ?\d{6}", tel):
            raise SinCobertura(f"No he podido leer con seguridad el {dia.isoformat()} en el PDF de Segovia.")
        t = tramo(dia, a, b)
        out.append(farmacia(nombre=partes[0], direccion=dire, municipio="Segovia", telefono=tel,
                            horario=f"De {a} a {b}", inicio=t["inicio"], fin=t["fin"]))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if municipio and not coincide("Segovia", municipio):
        raise SinCobertura("Fuera de la capital, Segovia solo publica PDF que no se pueden leer con seguridad.")
    with client(transport) as c:
        contenido = cached_bytes(c, lambda: enlace_capital(get_bytes(c, prov["guardias_url"], fuente=FUENTE)),
                                 fuente=FUENTE, ttl=86400, clave="segovia_capital.pdf")
    return {"farmacias": parsear(lineas(contenido, fuente=FUENTE), dia),
            "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
            "avisos": ["Solo Segovia capital.", "Leído del PDF anual del colegio."]}

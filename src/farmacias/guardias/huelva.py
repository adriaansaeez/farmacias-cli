"""Colegio de Farmacéuticos de Huelva: PDF mensual de la capital. Ver tests/fixtures/raw/21_NOTAS.md.

No es un calendario: es una lista fija para cada tipo de día (laborable, sábado, domingo o festivo) y las de 24 horas.
"""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx

from ..http import cached_bytes, client, get_bytes
from .comun import SinCobertura, coincide, farmacia, tramo
from .pdf import MESES, lineas

FUENTE = "Colegio Oficial de Farmacéuticos de Huelva"
PROVINCIAS = {"21"}
_ILEGIBLE = SinCobertura("El PDF de Huelva no tiene un formato que pueda leer con seguridad.")


def enlace(html: bytes, dia: dt.date) -> str:
    m = re.search(rf"https://cofhuelva\.org/[^\"]*downloader\.php\?file=\d+&localty=Huelva {MESES[dia.month - 1]} "
                  rf"{dia.year}(?=\")", html.decode("utf-8", errors="replace"), re.I)
    if not m:
        raise SinCobertura(f"El colegio de Huelva no tiene publicado el PDF de {MESES[dia.month - 1]} de {dia.year}.")
    return m.group().replace(" ", "%20")


def _partir(filas: list[str], izquierda: str, derecha: str) -> tuple[list[str], list[str]]:
    """Separa dos columnas por un hueco vertical que esté en blanco en todas las filas."""
    cabecera = filas[0]
    a, b = cabecera.index(izquierda) + len(izquierda), cabecera.index(derecha)
    ancho = max(map(len, filas))
    filas = [x.ljust(ancho) for x in filas]
    corte = next((k for k in range(a, b) if all(x[k - 1:k + 2].isspace() for x in filas)), None)
    if corte is None:
        raise _ILEGIBLE
    return ([" ".join(x[:corte].split()) for x in filas[1:] if x[:corte].strip()],
            [" ".join(x[corte:].split()) for x in filas[1:] if x[corte:].strip()])


def listas(texto: list[str]) -> dict[str, Any]:
    filas = [x for x in texto if x.strip()]

    def donde(t: str) -> int:
        i = next((n for n, x in enumerate(filas) if t in x), None)
        if i is None:
            raise _ILEGIBLE
        return i
    semana, fiesta, siempre = donde("DE LUNES A VIERNES"), donde("DOMINGOS"), donde("FARMACIAS 24H")
    if not semana < fiesta < siempre or "DIURNO ( 9:30 A 22:00 HORAS)" not in " ".join(filas[:semana]):
        raise _ILEGIBLE
    laborables, sabados = _partir(filas[semana:fiesta], "DE LUNES A VIERNES", "SÁBADOS")
    festivos, domingos = _partir(filas[fiesta:siempre], "FESTIVOS", "DOMINGOS")
    out = {"mes": " ".join(" ".join(filas[:semana]).split()), "laborables": laborables, "sabados": sabados,
           "festivos": festivos, "domingos": domingos, "24h": [" ".join(x.split()) for x in filas[siempre + 1:]],
           "fechas": re.findall(r"\((\d\d/\d\d/\d{4})\)", filas[fiesta])}
    for k in ("laborables", "sabados", "festivos", "domingos", "24h"):
        if not out[k] or not all(re.match(r"(c/|Av|Pz|P[ºª])", x) for x in out[k]):
            raise _ILEGIBLE
    return out


def parsear(texto: list[str], dia: dt.date) -> list[dict[str, Any]]:
    x = listas(texto)
    if MESES[dia.month - 1].upper() not in x["mes"]:
        raise SinCobertura("El PDF de Huelva no es el del mes pedido.")
    if dia.strftime("%d/%m/%Y") in x["fechas"]:
        tipo = "festivos"
    else:
        tipo = {5: "sabados", 6: "domingos"}.get(dia.weekday(), "laborables")
    out = []
    for lista, horas, texto_h in ((x[tipo], ("09:30", "22:00"), "De 9:30 a 22:00"), (x["24h"], ("00:00", "00:00"), "24 horas")):
        t = tramo(dia, *horas)
        out += [farmacia(direccion=d, municipio="Huelva", horario=texto_h, inicio=t["inicio"], fin=t["fin"]) for d in lista]
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if municipio and not coincide("Huelva", municipio):
        raise SinCobertura("Fuera de la capital, cada localidad de Huelva publica un PDF que todavía no se lee.")
    with client(transport) as c:
        contenido = cached_bytes(c, lambda: enlace(get_bytes(c, prov["guardias_url"], fuente=FUENTE), dia),
                                 fuente=FUENTE, ttl=86400, clave=f"huelva_{dia:%Y_%m}.pdf")
    return {"farmacias": parsear(lineas(contenido, fuente=FUENTE), dia),
            "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
            "avisos": ["Solo Huelva capital. La fuente no da el nombre ni el teléfono de la farmacia.",
                       "Leído del PDF mensual del colegio."]}

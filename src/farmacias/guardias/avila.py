"""Colegio de Farmacéuticos de Ávila: PDF mensual de la capital y tabla de la guardia nocturna de hoy.

Ver tests/fixtures/raw/05_NOTAS.md. El buscador del Consejo General no tiene datos de Ávila.
"""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import cached_bytes, client, get_bytes
from .comun import SinCobertura, coincide, del_municipio, farmacia, hhmm, hoy, tramo
from .pdf import DIAS, MESES, lineas

BASE = "https://www.cofavila.com/index.php"
FUENTE = "Colegio Oficial de Farmacéuticos de Ávila"
PROVINCIAS = {"05"}


def enlace(html: bytes, dia: dt.date) -> str:
    mes = MESES[dia.month - 1]
    m = re.search(rf"https://www\.cofavila\.com/wp-content/uploads/[^\"]*AVILA[^\"]*{dia.year}[^\"]*{mes}[^\"]*\.pdf",
                  html.decode("utf-8", errors="replace"), re.I)
    if not m:
        raise SinCobertura(f"El colegio de Ávila no tiene publicado el PDF de {mes} de {dia.year}.")
    return m.group()


def parsear_capital(texto: list[str], dia: dt.date) -> list[dict[str, Any]]:
    ilegible = SinCobertura(f"No he podido leer con seguridad el {dia.isoformat()} en el PDF de Ávila.")
    cabecera = re.compile(rf"\s*({'|'.join(DIAS)})\s+(\d{{1,2}})\s*:\s*$", re.I)
    bloques: list[list[str]] = []
    dentro = False
    for x in texto:
        if m := cabecera.match(x):
            dentro = m.group(1).lower() == DIAS[dia.weekday()].lower() and int(m.group(2)) == dia.day
            if dentro:
                bloques.append([])
        elif dentro and x.strip() and not re.search(r"MES DE|SERVICIO DE URGENCIAS|FARMACIAS DE ÁVILA", x):
            bloques[-1].append(" ".join(x.split()))
    if len(bloques) != 1:
        raise ilegible
    out, horas = [], []
    for x in bloques[0]:
        if x.startswith("De "):
            horas, horario = hhmm(x), x.rstrip(":")
            continue
        m = re.fullmatch(r"(.+?)\.{5,} ?(.+?) (\d{8,9})", x)  # alguno sale con una cifra de menos
        if not m or len(horas) != 2:
            raise ilegible
        t = tramo(dia, *horas)
        tel = m.group(3) if len(m.group(3)) == 9 else None
        out.append(farmacia(nombre=m.group(1), direccion=m.group(2), telefono=tel, municipio="Ávila",
                            horario=horario, inicio=t["inicio"], fin=t["fin"]))
    if not out:
        raise ilegible
    return out


def parsear_noche(html: bytes, dia: dt.date) -> list[dict[str, Any]]:
    tabla = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser").find("table")
    filas = [[" ".join(td.get_text().split()) for td in tr.find_all("td")] for tr in tabla.find_all("tr")] if tabla else []
    if not filas or f"{dia.day} de {MESES[dia.month - 1]} de {dia.year}".lower() not in filas[0][0].lower():
        raise SinCobertura("El colegio de Ávila solo publica la guardia nocturna del día, y la tabla no es de esta fecha.")
    out = []
    for f in filas[2:]:
        if len(f) != 3 or not f[1]:
            continue
        # "Lda. Dª. Nombre Apellidos. C/ Calle, 1": se corta donde empieza la vía.
        m = re.match(r"(.+?) ((?:C/|Avda?\.|Plaza|Pza\.|Paseo|Ctra\.|Calle|Ronda|Travesía).*)", f[1])
        nombre, direccion = m.groups() if m else (None, f[1])
        if nombre and not nombre.endswith("C.B."):
            nombre = nombre.rstrip(".")
        out.append(farmacia(nombre=nombre, direccion=direccion, telefono=f[2],
                            municipio=f[0].removesuffix(" Capital"), horario="Nocturna"))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    fuente = {"nombre": FUENTE, "url": prov["guardias_url"]}
    with client(transport) as c:
        if municipio and coincide("Ávila", municipio):
            pdf = cached_bytes(c, lambda: enlace(get_bytes(c, f"{BASE}/farmacias-de-guardia-avila-capital/",
                                                           fuente=FUENTE), dia),
                               fuente=FUENTE, ttl=86400, clave=f"avila_{dia:%Y_%m}.pdf")
            return {"farmacias": parsear_capital(lineas(pdf, fuente=FUENTE), dia), "fuente": fuente,
                    "avisos": ["Leído del PDF mensual del colegio."]}
        if dia != hoy():
            raise SinCobertura("Fuera de la capital, de Ávila solo se lee la guardia nocturna de hoy.")
        farmacias = parsear_noche(get_bytes(c, f"{BASE}/servicio-de-guardia-nocturno/", fuente=FUENTE), dia)
    avisos = ["Solo la guardia nocturna de hoy, y sin hora exacta: la fuente no la da. Con teléfono, llama antes de ir."]
    if municipio:
        farmacias, mas = del_municipio(farmacias, municipio, prov)
        avisos += mas
    return {"farmacias": farmacias, "fuente": fuente, "avisos": avisos}

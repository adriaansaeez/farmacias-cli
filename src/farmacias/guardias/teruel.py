"""Colegio de Farmacéuticos de Teruel: las más cercanas a una localidad. Ver tests/fixtures/raw/44_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import cached_bytes, client, get_bytes
from .comun import elegir, farmacia, hhmm, tramo

URL = "https://www.cofteruel.org/ciudadanos/listado-de-farmacias/"
FUENTE = "Colegio Oficial de Farmacéuticos de Teruel"
PROVINCIAS = {"44"}
INCLUYE_NOCHE_ANTERIOR = True  # también lista, con «hasta las…», la guardia que acaba ese día


def localidades(html: bytes) -> list[tuple[str, str]]:
    sel = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser").find("select", id="localidad_farmacia")
    nombres = [" ".join(o.get_text().split()) for o in (sel.find_all("option") if sel else []) if not o.get("value")]
    return [(n, n) for n in nombres]


def parsear(html: bytes, dia: dt.date) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    out = []
    for info in soup.select(".farmacia_info"):
        a, pie = info.find_parent("a"), info.find_next("div", class_="readinfo")
        dist = pie.select_one(".distancia")
        km = re.search(r"[\d.]+", dist.get_text()) if dist else None
        texto = " ".join("".join(info.find_all(string=True, recursive=False)).split())
        horas = hhmm(texto)
        t = tramo(dia, None, None)
        if "24 horas" in texto:
            t = tramo(dia, "00:00", "00:00")
        elif "hasta" in texto and horas:
            t = tramo(dia, "00:00", horas[0])
        elif "desde" in texto and horas:
            t["inicio"] = f"{dia}T{horas[0]}"
        f = farmacia(nombre=info.find("h3").get_text(), municipio=pie.find(string=True, recursive=False),
                     horario=texto, inicio=t["inicio"], fin=t["fin"], url=a.get("href") if a else None)
        f["distancia_km"] = float(km.group()) if km else None
        out.append(f)
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    q = {"gl": 0, "guardia": 1, "horario": 1}
    with client(transport) as c:
        nombre = None
        if municipio:
            lista = cached_bytes(c, f"{URL}?gl=0&localidad=all&guardia=1&horario=1", fuente=FUENTE, ttl=7 * 86400,
                                 clave="teruel_form.html")
            _, nombre = elegir(localidades(lista), municipio, prov)
        html = get_bytes(c, URL, fuente=FUENTE,
                         params=q | {"localidad": nombre or "all", "fecha": dia.strftime("%d/%m/%Y")})
    avisos = ["Esta fuente no da la dirección ni el teléfono en el listado: míralos en la ficha (url).",
              "La guardia dura hasta que al día siguiente abre otra farmacia; la fuente no da la hora exacta."]
    if municipio:
        avisos.insert(0, "Son las farmacias de guardia más cercanas, ordenadas por distancia (distancia_km), no solo "
                         "las del municipio.")
    return {"farmacias": parsear(html, dia), "municipio_fuente": nombre, "fuente": {"nombre": FUENTE, "url": URL},
            "avisos": avisos}

"""Motor de guardias del Consejo General (farmaciasguardia.farmaceuticos.com/web_guardias).

Lo usan Badajoz, Burgos, La Rioja, Málaga, Salamanca, Zaragoza, Ceuta y Melilla. Peticiones
documentadas en tests/fixtures/raw/cgcof_NOTAS.md. No publica ni el nombre ni el teléfono de la farmacia.
"""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..errors import UsageError
from ..http import cached_bytes, client, get_bytes
from .comun import HORAS_SUPUESTAS, FormatoDesconocido, SinCobertura, farmacia, hhmm, norm, sin_repetidas, tramo

BASE = "https://farmaciasguardia.farmaceuticos.com/web_guardias"
FUENTE = "Consejo General de Colegios Oficiales de Farmacéuticos (web_guardias)"
PROVINCIAS = {"06", "09", "26", "29", "37", "50", "51", "52"}
# Ceuta y Melilla son una sola población: no hace falta pedir municipio.
_UNICA = {"51", "52"}


def opciones(html: bytes) -> dict[str, list[tuple[str, str]]]:
    """Las listas de zonas y poblaciones del formulario: {"vzona": [(codigo, nombre)], "vpoblacion": [...]}."""
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    out: dict[str, list[tuple[str, str]]] = {}
    for nombre in ("vzona", "vpoblacion"):
        sel = soup.find("select", attrs={"name": nombre})
        out[nombre] = [(o["value"], " ".join(o.get_text().split()))
                       for o in (sel.find_all("option") if sel else []) if o.get("value") not in (None, "", "0")]
    return out


def elegir(ops: dict[str, list[tuple[str, str]]], municipio: str | None) -> tuple[str, str, str]:
    """(parametro, codigo, nombre) para la búsqueda. Prefiere coincidencia exacta de población, luego de zona."""
    todas = [("vpoblacion", c, n) for c, n in ops["vpoblacion"]] + [("vzona", c, n) for c, n in ops["vzona"]]
    if not municipio:
        if len(ops["vpoblacion"]) == 1:
            c, n = ops["vpoblacion"][0]
            return "vpoblacion", c, n
        raise UsageError("Esta provincia necesita el municipio (--municipio).",
                         details={"poblaciones": sorted({n for _, _, n in todas})})
    q = norm(municipio)
    # Del más al menos exacto: "Málaga" → "Málaga capital" antes que "Velez-Malaga".
    for regla in (lambda n: n == q, lambda n: n.startswith(q + " "), lambda n: q in n):
        nivel = [x for x in todas if regla(norm(x[2]))]
        if len({norm(n) for _, _, n in nivel}) == 1:
            return nivel[0]
        if nivel:
            break
    nombres = sorted({n for _, _, n in nivel})
    raise UsageError(f"No encuentro una población única que se llame {municipio!r} en esta provincia.",
                     hint="Elige uno de los nombres de details.candidatas (o de details.poblaciones).",
                     details={"candidatas": nombres} if nombres else {"poblaciones": sorted({n for _, _, n in todas})})


def parsear(html: bytes, dia: dt.date) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("iso-8859-1"), "html.parser")
    # La respuesta buena trae siempre el <div class="accordion"> (los .accordion-item solo si hay datos). Sin él no
    # sabemos si no hay guardias o si la web ha cambiado: mejor fallar que decir "ninguna de guardia".
    if not soup.select_one("div.accordion"):
        raise FormatoDesconocido(FUENTE, "el contenedor div.accordion del listado")
    out = []
    items = soup.select(".accordion-item")
    for item in items:
        titulo = " ".join(item.find("a").get_text().split()).upper() if item.find("a") else ""
        contenido = item.select_one(".accordion-content")
        if not contenido:
            continue
        horario = localidad = None
        # find_all y no .children: en las guardias de noche la web mete cada <li> en un <tr> sin cerrar.
        for el in contenido.find_all(["div", "li"]):
            if getattr(el, "name", None) == "div":
                texto = " ".join(el.get_text().split())
                if texto.lower().startswith("de ") or re.search(r"\d{1,2}[:.,]\d{2}", texto):
                    horario, localidad = texto, None
                else:
                    localidad = texto
            elif getattr(el, "name", None) == "li":
                a = el.find("a")
                m = re.search(r"abbre\(\s*\d+\s*,\s*(\d+)", a.get("href", "") if a else "")
                texto = " ".join(el.get_text().split())
                direccion, _, muni = texto.rpartition(" - ") if " - " in texto else (texto, "", None)
                horas = hhmm(horario or "")  # "todo el día" sin horas: no las suponemos, quedan en null
                t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
                fid = m.group(1) if m else None
                out.append(farmacia(
                    direccion=direccion, municipio=muni or localidad, zona=localidad, horario=horario or titulo.title(),
                    inicio=t["inicio"], fin=t["fin"], id_fuente=fid,
                    url=f"{BASE}/datosNew.asp?id={fid}" if fid else None))
    if items and not out:
        raise FormatoDesconocido(FUENTE, "las farmacias (<li>) dentro de .accordion-item")
    return sin_repetidas(out)


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    cod = prov["codigo"]
    with client(transport) as c:
        form = cached_bytes(c, f"{BASE}/publico/Provincia_pNew.asp?id={cod}", fuente=FUENTE,
                            ttl=7 * 86400, clave=f"cgcof_form_{cod}.html")
        param, codigo, nombre = elegir(opciones(form), municipio)
        html = get_bytes(c, f"{BASE}/GuardiasNew.asp", fuente=FUENTE, params={
            "date": f"{dia.day}/{dia.month}/{dia.year}", param: codigo, "vmenu": 1, "provincia": cod})
    if b"Datos no disponibles" in html:
        raise SinCobertura("El buscador del Consejo General responde «Datos no disponibles» para esta consulta.")
    farmacias = parsear(html, dia)
    avisos = ["Esta fuente no publica el nombre ni el teléfono de la farmacia: solo la dirección."]
    if any(not f["horario"]["inicio"] for f in farmacias):
        avisos.append(HORAS_SUPUESTAS)
    return {
        "farmacias": farmacias,
        "municipio_fuente": nombre,
        "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
        "avisos": avisos,
    }

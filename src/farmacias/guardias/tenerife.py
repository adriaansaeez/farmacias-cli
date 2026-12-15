"""Colegio de Farmacéuticos de Santa Cruz de Tenerife: un PDF por zona y mes. Ver tests/fixtures/raw/38_NOTAS.md.

Si un PDF no tiene exactamente el formato esperado no se adivina: se da el enlace oficial.
"""

from __future__ import annotations

import datetime as dt
import re
from typing import Any
from urllib.parse import quote

import httpx

from ..errors import UpstreamError
from ..http import cached_bytes, client, get_bytes, leer_json
from .comun import SinCobertura, elegir, farmacia, tramo
from .pdf import DIAS, MESES, lineas

WP = "https://www.coftenerife.es/wp-admin"
VISOR = "https://www.coftenerife.es/wp-content/plugins/pdfjs-viewer-shortcode/pdfjs/web/"
FUENTE = "Colegio Oficial de Farmacéuticos de Santa Cruz de Tenerife"
PROVINCIAS = {"38"}

_TRAMO = r"(\d{1,2}) (lun|mar|mié|jue|vie|sáb|dom) +(\d\d:\d\d)h a (\d\d:\d\d)h"
_TEL = re.compile(r"\((\d[\d-]{8,})\)")


def opciones(datos: Any) -> list[tuple[str, str]]:
    """La zona lleva varios municipios en el nombre ("ADEJE Y ARONA"): aquí salen separados por «/»."""
    out = []
    for z in (datos or {}).get("data") or []:
        n = z["zona"]
        out.append((n, n if n == "SAN ANDRES Y SAUCES" else "/".join(
            x.strip() for x in re.split(r" - |-|, | [Yy] ", n))))
    return out


def _ilegible(zona: str) -> SinCobertura:
    return SinCobertura(f"El calendario de {zona} no tiene un formato que pueda leer con seguridad.")


def parsear(texto: list[str], dia: dt.date, zona: str) -> list[dict[str, Any]]:
    cabecera = " ".join(" ".join(texto[:14]).split()).upper()
    if f"{MESES[dia.month - 1].upper()} {dia.year}" not in cabecera:
        raise _ilegible(zona)
    etiqueta = f"{dia.day} {DIAS[dia.weekday()][:3]}"
    # Las líneas en blanco separan los bloques de las zonas con dos columnas.
    filas = [i for i, x in enumerate(texto) if re.match(rf"\s*{etiqueta}\b", x)]
    dobles = [i for i in filas if len(re.findall(_TRAMO, texto[i])) == 2]
    if dobles:
        return _dos_columnas(texto, dobles[0], dia, zona)
    for i in filas:
        resto = texto[i].strip()[len(etiqueta):].strip()
        m = re.match(r"(?:(09:00)h a (\d\d:\d\d)h|(L-S HASTA \d\d:\d\d))\s+(.*)$", resto)
        tel = _TEL.search(resto)
        if not m or not tel:
            continue
        nombre = m.group(4).split("(" + tel.group(1))[0].strip()
        sig = next((x.strip() for x in texto[i + 1:i + 4] if x.strip()), "")
        sig, partida = re.subn(r"^\d{1,2} \w{3}\s+(?:00:00h a 09:00h|(D-F HASTA \d\d:\d\d))\s+", "", sig)
        dire = _TEL.sub("", sig).strip()
        # En alguna zona la segunda línea es otra farmacia, no la dirección de la primera.
        if not nombre or not dire or re.match(r"Lcd|\d{1,2} (lun|mar|mié|jue|vie|sáb|dom)\b", dire):
            raise _ilegible(zona)
        if m.group(3):
            fin_festivo = re.search(r"D-F HASTA \d\d:\d\d", " ".join(texto[i + 1:i + 4]))
            horario, t = f"{m.group(3)}; {fin_festivo.group() if fin_festivo else ''}", tramo(dia, None, None)
        else:
            t = tramo(dia, "09:00", "09:00" if partida else m.group(2))
            horario = f"De 09:00 a {t['fin'][11:]}"
        local = re.search(r"GUARDIA LOCALIZADA(?: A PARTIR DE LAS \d+(?: HORAS| DE LA NOCHE))?", cabecera)
        if local:
            horario += f" ({local.group().lower()})"
        otro = _TEL.search(sig)
        if otro and otro.group(1) != tel.group(1):
            horario += f"; otro teléfono: {otro.group(1).replace('-', '')}"
        return [farmacia(nombre=nombre, direccion=dire, zona=zona, telefono=tel.group(1), horario=horario,
                         inicio=t["inicio"], fin=t["fin"],
                         tipo="localizada" if local and "PARTIR" not in local.group() else "presencial")]
    raise _ilegible(zona)


def _dos_columnas(texto: list[str], i: int, dia: dt.date, zona: str) -> list[dict[str, Any]]:
    """Columna izquierda, hasta medianoche; derecha, 24 horas. El nombre va encima y el teléfono, debajo."""
    izquierda, derecha = re.finditer(_TRAMO, texto[i])
    corte = derecha.start() - 2
    arriba = []
    for x in reversed(texto[:i]):
        if not x.strip():
            break
        arriba.insert(0, x)
    abajo: list[str] = []
    for x in texto[i + 1:i + 7]:
        abajo.append(x)
        if len(_TEL.findall(" ".join(abajo))) == 2:
            break
    out = []
    for m, lado in ((izquierda, slice(0, corte)), (derecha, slice(corte, None))):
        def limpiar(xs: list[str], lado: slice = lado) -> str:
            t = " ".join(x[lado] for x in xs)
            t = re.sub(_TRAMO, " ", t)
            return " ".join(re.sub(rf"\b{dia.day} {DIAS[dia.weekday()]}\b", " ", t).split())
        nombre, debajo = limpiar(arriba), limpiar(abajo)
        tel = _TEL.search(debajo)
        dire = f"{limpiar([texto[i]])} {_TEL.sub('', debajo)}"
        if not nombre.startswith("Lcd") or not tel or not dire.strip():
            raise _ilegible(zona)
        t = tramo(dia, m.group(3), "09:00" if m.group(4) == "23:59" else m.group(4))
        out.append(farmacia(nombre=nombre, direccion=dire, zona=zona, telefono=tel.group(1),
                            horario=f"De {m.group(3)} a {t['fin'][11:]}", inicio=t["inicio"], fin=t["fin"]))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        zonas = leer_json(cached_bytes(c, f"{WP}/admin-ajax.php?action=getguardias", fuente=FUENTE, ttl=7 * 86400,
                                       clave="tenerife_zonas.json"), fuente=FUENTE)
        zona, _ = elegir(opciones(zonas), municipio, prov)

        def enlace() -> str:
            # La web genera el PDF con un nombre nuevo en cada petición.
            html = get_bytes(c, f"{WP}/admin-post.php?action=getPdf&guardias="
                                f"{quote(f'{zona}/{dia.year}/{dia.month:02d}')}", fuente=FUENTE)
            m = re.search(r"file=(guardias/[^\"'&<>\s]+\.pdf)", html.decode("utf-8", errors="replace"))
            if not m:
                raise UpstreamError(f"{FUENTE} no tiene el calendario de {zona} de ese mes.", hint="Usa guardias_url.")
            return VISOR + quote(m.group(1))
        clave = re.sub(r"\W+", "_", f"tenerife_{zona}_{dia:%Y_%m}".lower()) + ".pdf"
        contenido = cached_bytes(c, enlace, fuente=FUENTE, ttl=86400, clave=clave)
    avisos = []
    if "LAGUNA" in zona:
        avisos = ["La Cuesta, Taco y Valle Guerra tienen su propio turno: pídelos como municipio."]
    return {"farmacias": parsear(lineas(contenido, fuente=FUENTE), dia, zona), "municipio_fuente": zona,
            "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
            "avisos": avisos + ["Las guardias son por zona: puede tocarle a una farmacia de otro municipio.",
                                "Leído del PDF mensual del colegio. Hay farmacias con horario ampliado que no salen aquí."]}

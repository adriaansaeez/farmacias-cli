"""Piezas comunes de los adaptadores de guardias: forma de cada farmacia, horarios y nombres de municipio."""

from __future__ import annotations

import datetime as dt
import re
import unicodedata
from typing import Any
from zoneinfo import ZoneInfo

from ..errors import UpstreamError

MADRID = ZoneInfo("Europe/Madrid")


def hoy() -> dt.date:
    return dt.datetime.now(MADRID).date()


def norm(s: str | None) -> str:
    """Para comparar nombres: sin tildes, minúsculas, sin signos, y 'ACEBRON, EL' == 'el acebron'."""
    if not s:
        return ""
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    m = re.match(r"^(.*),\s*(el|la|los|las|l'|o|a|os|as)$", s.strip())
    if m:
        s = f"{m.group(2)} {m.group(1)}"
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return " ".join(s.split())


def coincide(municipio: str, candidato: str) -> bool:
    a, b = norm(municipio), norm(candidato)
    # Por palabras completas: "Toledo" casa con "TOLEDO (PALOMAREJOS)", pero "Siero" no con "Sierosa".
    return bool(a) and f" {a} " in f" {b} "


_HORA = re.compile(r"(\d{1,2})(?:[:.,h](\d{2}))?")


def hhmm(texto: str) -> list[str]:
    """Horas que aparecen en un texto, en HH:MM ("De 9,30 a 22:00" → ["09:30", "22:00"])."""
    out = []
    for h, m in _HORA.findall(texto):
        if int(h) <= 24 and (not m or int(m) < 60):
            out.append(f"{int(h) % 24:02d}:{m or '00'}")
    return out


def tramo(dia: dt.date, inicio: str | None, fin: str | None, *, inicio_ayer: bool = False) -> dict[str, str | None]:
    """Inicio y fin como fecha-hora ISO. Si el fin es igual o anterior al inicio, acaba al día siguiente."""
    if not inicio or not fin:
        return {"inicio": None, "fin": None}
    d0 = dia - dt.timedelta(days=1) if inicio_ayer else dia
    t0 = dt.time.fromisoformat(inicio)
    t1 = dt.time.fromisoformat(fin)
    a = dt.datetime.combine(d0, t0)
    b = dt.datetime.combine(d0, t1)
    if b <= a:
        b += dt.timedelta(days=1)
    return {"inicio": a.isoformat(timespec="minutes"), "fin": b.isoformat(timespec="minutes")}


def farmacia(*, nombre: str | None = None, direccion: str | None = None, municipio: str | None = None,
             zona: str | None = None, codigo_postal: str | None = None, telefono: str | None = None,
             lat: Any = None, lon: Any = None, horario: str | None = None, inicio: str | None = None,
             fin: str | None = None, tipo: str = "presencial", id_fuente: Any = None,
             url: str | None = None) -> dict[str, Any]:
    def f(x: Any) -> float | None:
        try:
            return round(float(x), 7) if x not in (None, "") else None
        except (TypeError, ValueError):
            return None

    def t(x: str | None) -> str | None:
        x = " ".join(x.split()) if x else None
        return x or None

    tel = re.sub(r"\D", "", telefono or "") or None
    return {
        "nombre": t(nombre),
        "direccion": t(direccion),
        "municipio": t(municipio),
        "zona": t(zona),
        "codigo_postal": t(codigo_postal),
        "telefono": tel,
        "lat": f(lat),
        "lon": f(lon),
        "horario": {"texto": t(horario), "inicio": inicio, "fin": fin},
        "tipo": tipo,
        "id_fuente": str(id_fuente) if id_fuente not in (None, "") else None,
        "url": url,
    }


def sin_repetidas(farmacias: list[dict[str, Any]]) -> list[dict[str, Any]]:
    vistos, out = set(), []
    for f in farmacias:
        clave = (f["id_fuente"] or f["direccion"], f["horario"]["inicio"], f["horario"]["texto"])
        if clave not in vistos:
            vistos.add(clave)
            out.append(f)
    return out


class SinCobertura(Exception):
    """El adaptador no puede responder a esta consulta (otro municipio, otra fecha…): se da el enlace oficial."""

    def __init__(self, motivo: str):
        super().__init__(motivo)
        self.motivo = motivo


class FormatoDesconocido(UpstreamError):
    """La web respondió, pero no con la estructura que sabemos leer (probablemente ha cambiado).

    Nunca se convierte en "no hay ninguna de guardia": `guardia()` responde con el enlace oficial.
    """

    def __init__(self, fuente: str, que_falta: str):
        super().__init__(f"La respuesta de {fuente} no tiene la estructura esperada ({que_falta}): "
                         "puede que la web haya cambiado.", details={"falta": que_falta})


HORAS_SUPUESTAS = ("Alguna guardia no dice a qué hora empieza ni acaba: su horario.inicio, horario.fin y "
                   "abierta_ahora son null. Consulta el texto de horario o llama antes.")

"""Piezas comunes de los adaptadores de guardias: forma de cada farmacia, horarios y nombres de municipio."""

from __future__ import annotations

import datetime as dt
import re
import unicodedata
from typing import Any
from zoneinfo import ZoneInfo

from ..errors import UpstreamError, UsageError

MADRID = ZoneInfo("Europe/Madrid")


def hoy() -> dt.date:
    return dt.datetime.now(MADRID).date()


def ahora() -> dt.datetime:
    return dt.datetime.now(MADRID).replace(tzinfo=None)


def norm(s: str | None) -> str:
    """Para comparar nombres: sin tildes, minúsculas, sin signos, y 'ACEBRON, EL' == 'Acebrón (El)' == 'el acebron'."""
    if not s:
        return ""
    s = unicodedata.normalize("NFKD", s.replace("’", "'")).encode("ascii", "ignore").decode().lower()
    m = re.match(r"^(.*?)(?:,\s*|\s*\()(els?|la|los?|las|les|l'|o|a|os|as|es|sa|ses|s')\)?$", s.strip())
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
        x = " ".join(x.split()).strip(" ,|") if x else None
        return x or None

    # Algunas fuentes juntan varios teléfonos en el mismo campo: se queda el primero.
    tel = re.sub(r"\D", "", telefono or "")
    tel = (re.match(r"(?:(?:00)?34)?([6-9]\d{8})", tel) or [None, tel])[1] or None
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


# Municipios que la web de su provincia escribe de otra manera: (provincia, nombre normalizado) -> nombre en la web.
ALIAS = {
    ("03", "alcosser"): "Alcocer de Planes", ("03", "beneixama"): "Benejama", ("03", "fageca"): "Facheca",
    ("03", "el castell de guadalest"): "Guadalest", ("03", "l atzubia"): "Adsubia",
    ("03", "la vall de gallinera"): "Vall de Gallinera", ("07", "vilafranca de bonany"): "Villafranca",
    ("12", "ares del maestrat"): "Ares del Maestre", ("12", "castello de la plana"): "Castellón",
    ("30", "fuente alamo de murcia"): "Fuente Alamo",
    ("10", "arroyomolinos"): "Arroyomolinos de Montánchez", ("10", "la aldea del obispo"): "Aldea del Obispo",
    ("10", "casares de las hurdes"): "Casares de Hurdes", ("10", "torre de don miguel"): "Torre de D. Miguel",
    ("10", "torrecillas de la tiesa"): "Torrecilla de la Tiesa", ("10", "casas del castanar"): "Casas del Casta?ar",
    ("14", "penarroya pueblonuevo"): "Peñarroya-Pnvo",
    ("14", "san sebastian de los ballesteros"): "S.Sebastian Balllesteros",
    ("17", "castell d aro platja d aro i s agaro"): "Castell-Platja d'Aro", ("22", "canal de berdun"): "Berdún",
    ("22", "la sotonera"): "Bolea", ("43", "la bisbal de montsant"): "La Bisbal de Falset",
    ("43", "roda de bera"): "Roda de Barà",
}


def variantes(municipio: str, provincia: str) -> list[str]:
    """El nombre pedido y los otros nombres oficiales del mismo municipio: 'San Sebastián' también es 'Donostia'."""
    from ..territorio import buscar_municipio
    out = [municipio]
    for m in buscar_municipio(municipio):
        if m["provincia"] == provincia:
            out += m["nombre"].split("/")
    out += [ALIAS[provincia, norm(n)] for n in out if (provincia, norm(n)) in ALIAS]
    vistos: dict[str, str] = {}
    for n in out:
        vistos.setdefault(norm(n), n.strip())
    return [n for k, n in vistos.items() if k]


def elegir(opciones: list[tuple[str, str]], municipio: str | None, prov: dict[str, str]) -> tuple[str, str]:
    """(codigo, nombre) de la lista de poblaciones de una web. Del más al menos exacto; si no hay una única, error."""
    todas = sorted({n for _, n in opciones})
    if not municipio:
        raise UsageError("Esta provincia necesita el municipio (--municipio).", details={"poblaciones": todas})
    qs = [norm(v) for v in variantes(municipio, prov["codigo"])]
    nombres = []
    for c, n in opciones:
        largo = re.sub(r"\bSta\. ?", "Santa ", re.sub(r"^S\. ?", "Sant ", n))
        partes = {norm(x) for x in largo.split("/")}
        if partes <= set(qs) or norm(n) in qs:  # "Elche/Elx" antes que "Elche/Elx Costa"
            return c, n
        nombres.append((c, n, partes | {norm(largo)}))
    reglas = (lambda n, q: n == q, lambda n, q: n.startswith(q + " "),
              lambda n, q: len(n) > 3 and q.startswith(n + " "), lambda n, q: f" {q} " in f" {n} ")
    nivel: list[tuple[str, str]] = []
    for regla in reglas:
        nivel = [(c, n) for c, n, formas in nombres if any(regla(f, q) for f in formas for q in qs)]
        if len({c for c, _ in nivel}) == 1:
            return nivel[0]
        if nivel:
            break
    candidatas = sorted({n for _, n in nivel})
    raise UsageError(f"La web oficial no tiene una población única que se llame {municipio!r}.",
                     hint="Prueba con la población de guardia más cercana: elige uno de los nombres de "
                          "details.candidatas (o de details.poblaciones).",
                     details={"candidatas": candidatas} if candidatas else {"poblaciones": todas})


def del_municipio(farmacias: list[dict[str, Any]], municipio: str | None,
                  prov: dict[str, str]) -> tuple[list[dict[str, Any]], list[str]]:
    """Filtra una lista de toda la provincia. Si el municipio no aparece, «no lo sé», con dónde sí las hay."""
    if not municipio:
        return farmacias, []
    vs = variantes(municipio, prov["codigo"])
    # Primero el nombre exacto (sin el barrio entre paréntesis): "Cabra" no es "Cabra del Santo Cristo".
    qs = {norm(v) for v in vs}
    suyas = [f for f in farmacias if qs & {norm(re.sub(r"\([^)]*\)\s*$", "", x)) for x in
                                           [*(f["municipio"] or "").split("/"), f["municipio"] or "", f["zona"] or ""]}]
    if not suyas:
        suyas = [f for f in farmacias
                 if any(coincide(v, f["municipio"] or "") or coincide(v, f["zona"] or "") for v in vs)]
    if suyas or not farmacias:
        return suyas, []
    # Sin coincidencias no se sabe si no tiene guardia o si la fuente escribe el nombre de otra manera.
    otros = sorted({f["municipio"] for f in farmacias if f["municipio"]})
    raise SinCobertura(f"No encuentro {municipio} en la fuente para esa fecha: puede que no tenga farmacia de guardia "
                       f"propia o que la fuente lo escriba de otra manera. Las hay en: {', '.join(otros)}.")


def campos_ocultos(soup: Any) -> dict[str, str]:
    """Los <input type=hidden> de un formulario (ASP.NET y similares), para devolverlos en el POST."""
    return {i["name"]: i.get("value", "") for i in soup.find_all("input", type="hidden") if i.get("name")}


def opciones_select(soup: Any, **attrs: str) -> list[tuple[str, str]]:
    sel = soup.find("select", attrs=attrs)
    return [(o["value"], " ".join(o.get_text().split())) for o in (sel.find_all("option") if sel else [])
            if o.get("value") not in (None, "")]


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


class RespuestaVacia(FormatoDesconocido):
    """La web respondió sin ninguna farmacia y no hay forma de saber si es verdad o si ha cambiado."""

    def __init__(self, fuente: str):
        super().__init__(fuente, "ninguna farmacia en la respuesta")
        self.message = (f"La respuesta de {fuente} no trae ninguna farmacia: puede que no haya ninguna para esa "
                        "consulta o que la web haya cambiado.")


def no_vacia(farmacias: Any, fuente: str) -> Any:
    """Para lo leído de una web antes de filtrar por municipio: vacío no se da por «ninguna de guardia»."""
    if not farmacias:
        raise RespuestaVacia(fuente)
    return farmacias


HORAS_SUPUESTAS = ("Alguna guardia no dice a qué hora empieza ni acaba: su horario.inicio, horario.fin y "
                   "abierta_ahora son null. Consulta el texto de horario o llama antes.")

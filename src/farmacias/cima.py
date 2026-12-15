"""Medicamentos autorizados en España, desde la API REST abierta de CIMA (AEMPS).

Documentación oficial: https://cima.aemps.es/cima/publico/home.html (sección "Información de la API REST").
Solo datos públicos del registro: no da consejo médico ni sustituye al farmacéutico.
"""

from __future__ import annotations

import datetime as dt
import os
from zoneinfo import ZoneInfo
from typing import Any

import httpx

from .errors import CLIError, NotFound, UsageError
from .http import client, get_json

BASE_URL = os.environ.get("FARMACIAS_CIMA_URL", "https://cima.aemps.es/cima/rest").rstrip("/")
FUENTE = "CIMA (AEMPS)"
_MADRID = ZoneInfo("Europe/Madrid")
AVISO = ("Información pública del registro de medicamentos de la AEMPS. No es consejo médico: "
         "la persona debe consultar a su farmacéutico o médico antes de tomar o cambiar un medicamento.")

# Tipos de documento de CIMA.
_DOCS = {1: "ficha_tecnica", 2: "prospecto", 3: "informe_publico_evaluacion", 4: "plan_gestion_riesgos"}


def _fecha(ms: Any) -> str | None:
    """CIMA da las fechas en milisegundos desde 1970."""
    if not isinstance(ms, (int, float)):
        return None
    return dt.datetime.fromtimestamp(ms / 1000, tz=dt.timezone.utc).astimezone(_MADRID).date().isoformat()


def _nombre(obj: Any) -> str | None:
    return obj.get("nombre") if isinstance(obj, dict) else None


def resumen(m: dict[str, Any]) -> dict[str, Any]:
    """Forma estable y compacta de un medicamento de CIMA (los nombres de CIMA cambian poco, pero por si acaso)."""
    docs = {}
    for d in m.get("docs") or []:
        clave = _DOCS.get(d.get("tipo"))
        if clave:
            docs[clave] = d.get("urlHtml") or d.get("url")
    return {
        "nregistro": m.get("nregistro"),
        "nombre": m.get("nombre"),
        "principios_activos": _nombre(m.get("vtm")) or m.get("pactivos"),
        "dosis": m.get("dosis"),
        "forma": _nombre(m.get("formaFarmaceuticaSimplificada")) or _nombre(m.get("formaFarmaceutica")),
        "vias": [_nombre(v) for v in m.get("viasAdministracion") or [] if _nombre(v)],
        "laboratorio": m.get("labtitular"),
        "dispensacion": m.get("cpresc"),
        "con_receta": m.get("receta"),
        "generico": m.get("generico"),
        "comercializado": m.get("comerc"),
        "problemas_suministro": m.get("psum"),
        "afecta_conduccion": m.get("conduc"),
        "documentos": docs,
        "url": f"https://cima.aemps.es/cima/publico/detalle.html?nregistro={m.get('nregistro')}",
    }


def buscar(nombre: str, *, solo_comercializados: bool = True, pagina: int = 1,
           transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    nombre = nombre.strip()
    if len(nombre) < 3:
        raise UsageError("Escribe al menos 3 letras del nombre del medicamento o del principio activo.")
    if pagina < 1:
        raise UsageError("La página empieza en 1.")
    with client(transport) as c:
        data = get_json(c, f"{BASE_URL}/medicamentos",
                        {"nombre": nombre, "comerc": 1 if solo_comercializados else None, "pagina": pagina},
                        fuente=FUENTE) or {}
        if not data.get("resultados") and pagina == 1:
            # CIMA busca por nombre comercial; si no hay nada, probamos como principio activo.
            data = get_json(c, f"{BASE_URL}/medicamentos",
                            {"practiv1": nombre, "comerc": 1 if solo_comercializados else None, "pagina": pagina},
                            fuente=FUENTE) or {}
    resultados = [resumen(m) for m in data.get("resultados") or []]
    total = data.get("totalFilas", len(resultados))
    tam = data.get("tamanioPagina") or len(resultados) or 1
    return {
        "consulta": nombre,
        "total": total,
        "pagina": data.get("pagina", pagina),
        "hay_mas": pagina * tam < total,
        "resultados": resultados,
        "fuente": FUENTE,
        "aviso": AVISO,
    }


def detalle(*, nregistro: str | None = None, cn: str | None = None,
            transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if bool(nregistro) == bool(cn):
        raise UsageError("Indica el número de registro (--nregistro) o el código nacional (--cn), uno de los dos.")
    with client(transport) as c:
        m = get_json(c, f"{BASE_URL}/medicamento", {"nregistro": nregistro, "cn": cn}, fuente=FUENTE)
        if not m:
            raise NotFound(f"CIMA no tiene un medicamento con {'nregistro' if nregistro else 'cn'} {nregistro or cn}.")
        out = resumen(m)
        out["presentaciones"] = [
            {"cn": p.get("cn"), "nombre": p.get("nombre"), "comercializada": p.get("comerc"),
             "problemas_suministro": p.get("psum")}
            for p in m.get("presentaciones") or []
        ]
        out["principios_activos_detalle"] = [
            {"nombre": p.get("nombre"), "cantidad": p.get("cantidad"), "unidad": p.get("unidad")}
            for p in m.get("principiosActivos") or []
        ]
        if m.get("psum"):
            out["suministro"] = []
            fallidos: list[dict[str, str]] = []
            for p in m.get("presentaciones") or []:
                if not p.get("psum") or not p.get("cn"):
                    continue
                try:
                    ps = get_json(c, f"{BASE_URL}/psuministro/{p['cn']}", fuente=FUENTE) or {}
                except CLIError as e:
                    # El detalle es un extra: seguimos con el resto, pero sin callarlo.
                    fallidos.append({"cn": p["cn"], "error": e.message})
                    continue
                for s in ps.get("resultados") or []:
                    out["suministro"].append({
                        "cn": s.get("cn"), "nombre": s.get("nombre"), "activo": s.get("activo"),
                        "observaciones": (s.get("observ") or "").strip() or None,
                        "inicio": _fecha(s.get("fini")), "fin_previsto": _fecha(s.get("ffin")),
                    })
            if fallidos:
                out["suministro_incompleto"] = fallidos
                out["aviso_suministro"] = ("Hay problemas de suministro, pero no he podido leer el detalle de "
                                           "algunas presentaciones (ver suministro_incompleto). Consulta CIMA.")
    out["fuente"] = FUENTE
    out["aviso"] = AVISO
    return out

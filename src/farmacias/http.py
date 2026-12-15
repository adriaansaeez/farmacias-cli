"""Cliente HTTP común: User-Agent propio, tiempos de espera y errores traducidos a CLIError."""

from __future__ import annotations

import hashlib
import json as jsonlib
import os
import time
from collections.abc import Callable
from pathlib import Path
from typing import Any

import httpx

from . import USER_AGENT
from .errors import NotFound, UpstreamError

TIMEOUT = httpx.Timeout(20.0, connect=10.0)


def client(transport: httpx.BaseTransport | None = None) -> httpx.Client:
    return httpx.Client(headers={"User-Agent": USER_AGENT, "Accept": "application/json, */*;q=0.8"},
                        timeout=TIMEOUT, follow_redirects=True, transport=transport)


def get_json(c: httpx.Client, url: str, params: dict[str, Any] | None = None, *, fuente: str) -> Any:
    try:
        r = c.get(url, params={k: v for k, v in (params or {}).items() if v is not None})
    except httpx.HTTPError as e:
        raise UpstreamError(f"No se pudo conectar con {fuente}: {type(e).__name__}: {e}",
                            hint="Comprueba la conexión a internet o un proxy que bloquee el dominio.") from e
    if r.status_code == 404:
        raise NotFound(f"{fuente} no tiene ese recurso (HTTP 404).")
    if r.status_code >= 400:
        raise UpstreamError(f"{fuente} respondió HTTP {r.status_code}.", details=r.text[:500])
    if r.status_code == 204 or not r.content:
        return None
    try:
        return r.json()
    except ValueError as e:
        raise UpstreamError(f"{fuente} no devolvió JSON.", details=r.text[:500]) from e


_ultimo_por_host: dict[str, float] = {}
INTERVALO_MIN = float(os.environ.get("FARMACIAS_INTERVALO", "1.0"))


def _esperar_turno(url: str) -> None:
    """Como mucho una petición por segundo a cada web de colegio: son servidores pequeños."""
    host = httpx.URL(url).host
    antes = _ultimo_por_host.get(host)
    if antes is not None:
        falta = INTERVALO_MIN - (time.monotonic() - antes)
        if falta > 0:
            time.sleep(falta)
    _ultimo_por_host[host] = time.monotonic()


def get_bytes(c: httpx.Client, url: str, *, fuente: str, method: str = "GET",
              params: dict[str, Any] | None = None, data: dict[str, Any] | None = None,
              json: Any = None, headers: dict[str, str] | None = None) -> bytes:
    _esperar_turno(url)
    try:
        q = {k: v for k, v in (params or {}).items() if v is not None}
        # Sin params=None httpx borraría la query que ya trae la URL (p. ej. "?id=29").
        r = c.request(method, url, params=q or None, data=data, json=json, headers=headers)
    except httpx.HTTPError as e:
        raise UpstreamError(f"No se pudo conectar con {fuente}: {type(e).__name__}: {e}",
                            hint="Comprueba la conexión o inténtalo más tarde; mientras, usa guardias_url.") from e
    if r.status_code >= 400:
        raise UpstreamError(f"{fuente} respondió HTTP {r.status_code}.", details=r.text[:300])
    return r.content


def pedir_json(c: httpx.Client, url: str, *, fuente: str, codificacion: str = "utf-8", **kw: Any) -> Any:
    """Como get_bytes (una petición por segundo), para webs que devuelven JSON aunque la cabecera diga otra cosa."""
    return leer_json(get_bytes(c, url, fuente=fuente, **kw), fuente=fuente, codificacion=codificacion)


def leer_json(contenido: bytes, *, fuente: str, codificacion: str = "utf-8") -> Any:
    try:
        return jsonlib.loads(contenido.decode(codificacion))
    except ValueError as e:
        raise UpstreamError(f"{fuente} no devolvió JSON.", details=contenido[:300].decode("latin-1")) from e


def cache_dir() -> Path:
    base = os.environ.get("FARMACIAS_CACHE_DIR") or os.path.join(
        os.environ.get("XDG_CACHE_HOME") or os.path.expanduser("~/.cache"), "farmacias")
    p = Path(base)
    p.mkdir(parents=True, exist_ok=True)
    return p


def cached_bytes(c: httpx.Client, url: str | Callable[[], str], *, fuente: str, ttl: float, clave: str | None = None) -> bytes:
    """Descarga con caché en disco (ficheros grandes o que cambian poco: CSV anuales, listas de municipios).

    `url` puede ser una función, para cuando averiguarla cuesta otra petición; entonces `clave` es obligatoria.
    """
    nombre = clave or hashlib.sha256(str(url).encode()).hexdigest()[:24]
    f = cache_dir() / nombre
    if f.exists() and time.time() - f.stat().st_mtime < ttl:
        return f.read_bytes()
    try:
        contenido = get_bytes(c, url if isinstance(url, str) else url(), fuente=fuente)
    except UpstreamError:
        if f.exists():  # mejor un dato de ayer que ninguno; el llamante no lo sabe, pero la fuente es anual
            return f.read_bytes()
        raise
    f.write_bytes(contenido)
    return contenido

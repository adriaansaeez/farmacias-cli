"""Punto de entrada: `farmacias ...`. stdout siempre es JSON; errores en stderr con código de salida."""

from __future__ import annotations

from functools import wraps
from typing import Any, Callable, Optional

import typer

from . import __version__, cima, guardias
from .errors import CLIError, UsageError
from .output import emit, emit_error

app = typer.Typer(
    add_completion=False,
    no_args_is_help=True,
    help="Farmacias, farmacias de guardia y medicamentos de España, en JSON. Pensado para agentes: "
         "stdout siempre es JSON. `farmacias mcp` arranca el mismo servicio como servidor MCP.",
)


def _version_cb(value: bool) -> None:
    if value:
        emit({"version": __version__})
        raise typer.Exit()


@app.callback()
def _main(version: bool = typer.Option(False, "--version", callback=_version_cb, is_eager=True,
                                       help="Muestra la versión y sale.")) -> None:
    pass


def command(fn: Callable[..., Any]) -> Callable[..., Any]:
    @wraps(fn)
    def wrapper(*a: Any, **kw: Any) -> None:
        try:
            result = fn(*a, **kw)
        except CLIError as e:
            emit_error(e)
            raise typer.Exit(e.exit_code)
        except KeyboardInterrupt:
            raise typer.Exit(130)
        if result is not None:
            emit(result)
    return wrapper


@app.command()
@command
def version() -> dict:
    """Versión del CLI."""
    return {"version": __version__}


@app.command()
@command
def medicamento(
    nombre: Optional[str] = typer.Argument(None, help="Nombre comercial o principio activo (mín. 3 letras)."),
    nregistro: Optional[str] = typer.Option(None, help="Detalle por número de registro de la AEMPS."),
    cn: Optional[str] = typer.Option(None, help="Detalle por código nacional (el de la caja)."),
    todos: bool = typer.Option(False, "--todos", help="Incluye los que no están comercializados."),
    pagina: int = typer.Option(1, help="Página de resultados de la búsqueda."),
) -> dict:
    """Medicamentos autorizados en España (CIMA, AEMPS): búsqueda por nombre o detalle de uno."""
    if nregistro or cn:
        return cima.detalle(nregistro=nregistro, cn=cn)
    if not nombre:
        raise UsageError("Pasa un nombre para buscar, o --nregistro / --cn para el detalle.")
    return cima.buscar(nombre, solo_comercializados=not todos, pagina=pagina)


@app.command()
@command
def provincias() -> dict:
    """Las 52 provincias con su código INE, la web oficial de guardias y si el CLI lee sus turnos."""
    return guardias.provincias()


@app.command()
@command
def guardia(
    provincia: Optional[str] = typer.Option(None, "--provincia", "-p",
                                            help="Código INE o nombre. Opcional si pasas --municipio."),
    fecha: Optional[str] = typer.Option(None, help="Día (YYYY-MM-DD). Por defecto, hoy."),
    municipio: Optional[str] = typer.Option(None, "--municipio", "-m",
                                            help="Municipio. Basta él solo: la provincia se deduce (si hay varios con ese "
                                                 "nombre, el error trae las candidatas)."),
) -> dict:
    """Farmacias de guardia de una provincia, municipio y día. Si no se pueden leer, da la web oficial."""
    return guardias.guardia(provincia, fecha, municipio)


@app.command()
def mcp() -> None:
    """Arranca el servidor MCP por stdio (para Claude, Cursor u otro cliente MCP)."""
    from .mcp_server import server
    server.run("stdio")


def main() -> None:
    app()

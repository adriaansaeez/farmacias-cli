import json

from typer.testing import CliRunner

from farmacias.cli import app
from farmacias.territorio import PROVINCIAS, provincia

runner = CliRunner()


def test_provincias_completas():
    assert len(PROVINCIAS) == 52
    assert len({p["codigo"] for p in PROVINCIAS}) == 52
    assert all(p["guardias_url"].startswith("https://") for p in PROVINCIAS)


def test_provincia_por_nombre_o_codigo():
    assert provincia("29")["nombre"] == "Málaga"
    assert provincia("5")["nombre"] == "Ávila"
    assert provincia("ALACANT")["codigo"] == "03"
    assert provincia("tenerife")["codigo"] == "38"


def test_guardia_no_finge_resultados():
    r = runner.invoke(app, ["guardia", "-p", "barcelona", "--fecha", "2026-12-24"])
    assert r.exit_code == 0
    out = json.loads(r.stdout)
    assert out["farmacias"] is None and out["cobertura"] == "enlace_oficial"
    assert out["fecha"] == "2026-12-24" and "112" in out["aviso"]


def test_errores_van_a_stderr_con_codigo():
    r = runner.invoke(app, ["guardia", "-p", "narnia"])
    assert r.exit_code == 4
    assert json.loads(r.stderr)["error"] == "not_found"
    r = runner.invoke(app, ["guardia", "-p", "madrid", "--fecha", "24/12/2026"])
    assert r.exit_code == 2
    r = runner.invoke(app, ["medicamento"])
    assert r.exit_code == 2


def test_guardia_solo_municipio_cli():
    # Barcelona no tiene adaptador: el test no sale a la red.
    r = runner.invoke(app, ["guardia", "-m", "Sabadell", "--fecha", "2026-12-24"])
    assert r.exit_code == 0, r.stderr
    out = json.loads(r.stdout)
    assert out["provincia"]["codigo"] == "08" and out["municipio_ine"]["codigo"] == "08187"

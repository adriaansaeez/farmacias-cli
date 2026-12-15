"""Pruebas contra las webs reales. Se saltan salvo FARMACIAS_LIVE=1."""

import os

import pytest

from farmacias import cima

pytestmark = [pytest.mark.live,
              pytest.mark.skipif(os.environ.get("FARMACIAS_LIVE") != "1", reason="FARMACIAS_LIVE=1 para activarlas")]


def test_cima_buscar_y_detalle():
    out = cima.buscar("ibuprofeno")
    assert out["total"] > 0
    nreg = out["resultados"][0]["nregistro"]
    det = cima.detalle(nregistro=nreg)
    assert det["nregistro"] == nreg and det["presentaciones"]

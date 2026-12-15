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


# Una por provincia con lectura de turnos. Las guardias por teléfono o por zona también cuentan.
CASOS = [
    ("alava", "Vitoria-Gasteiz"), ("albacete", "Albacete"), ("alicante", "Alicante"), ("almeria", "Almería"),
    ("avila", "Ávila"), ("avila", "Arévalo"), ("badajoz", "Badajoz"), ("baleares", "Palma"), ("burgos", "Burgos"), ("caceres", "Cáceres"),
    ("cadiz", "Cádiz"), ("castellon", None), ("ciudad real", "Ciudad Real"), ("cordoba", "Córdoba"),
    ("coruna", "Santiago de Compostela"), ("cuenca", "Cuenca"), ("girona", "Girona"), ("guadalajara", "Guadalajara"),
    ("gipuzkoa", "San Sebastián"), ("huelva", "Huelva"), ("huesca", "Huesca"), ("jaen", "Jaén"), ("rioja", "Logroño"),
    ("madrid", None), ("madrid", "Móstoles"), ("malaga", "Marbella"), ("murcia", None), ("navarra", "Pamplona"),
    ("ourense", "Ourense"), ("asturias", "Oviedo"), ("las palmas", "Las Palmas de Gran Canaria"),
    ("pontevedra", "Vigo"), ("salamanca", "Salamanca"), ("tenerife", "Adeje"), ("cantabria", "Santander"),
    ("segovia", "Segovia"), ("sevilla", "Sevilla"), ("soria", "Soria"), ("tarragona", "Reus"), ("teruel", "Teruel"),
    ("toledo", "Toledo"), ("valencia", "Valencia"), ("valladolid", "Valladolid"), ("bizkaia", "Bilbao"),
    ("zamora", "Zamora"), ("zaragoza", "Zaragoza"), ("lleida", "Lleida"), ("ceuta", "Ceuta"), ("melilla", "Melilla"),
]


@pytest.mark.parametrize("provincia,municipio", CASOS)
def test_guardias_reales(provincia, municipio):
    from farmacias import guardias
    r = guardias.guardia(provincia, None, municipio)
    assert r["cobertura"] == "turnos", r
    assert r["farmacias"], r
    assert all(f["direccion"] or f["nombre"] or f["url"] for f in r["farmacias"])
    print(provincia, municipio, r["total"], r["farmacias"][0]["horario"])


def test_hay_un_caso_por_provincia():
    from farmacias import guardias
    from farmacias.territorio import provincia
    assert {provincia(p)["codigo"] for p, _ in CASOS} == set(guardias.POR_PROVINCIA)

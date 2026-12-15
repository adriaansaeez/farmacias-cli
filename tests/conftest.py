import pytest


@pytest.fixture(autouse=True)
def aislado(tmp_path, monkeypatch):
    monkeypatch.setenv("FARMACIAS_CACHE_DIR", str(tmp_path / "cache"))
    monkeypatch.setattr("farmacias.http.INTERVALO_MIN", 0)
    yield

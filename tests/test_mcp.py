import json

import anyio

from farmacias.mcp_server import server


def test_herramientas_publicadas():
    tools = anyio.run(server.list_tools)
    assert {t.name for t in tools} == {"medicamento_buscar", "medicamento_detalle", "provincias", "farmacias_guardia"}


def test_error_como_json():
    res = anyio.run(server.call_tool, "farmacias_guardia", {"provincia": "narnia"})
    text = res.content[0].text
    assert json.loads(text)["error"] == "not_found"

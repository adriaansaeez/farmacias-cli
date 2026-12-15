# farmacias-cli

CLI y servidor MCP para consultar **farmacias, farmacias de guardia y medicamentos en España** a partir de
fuentes públicas oficiales. Pensado para que un agente lo use: todos los comandos escriben JSON en stdout y los
errores van a stderr con un código de salida estable.

> **No oficial.** No tiene relación con el CGCOF, los colegios de farmacéuticos ni la AEMPS.
> **No da consejo médico.** Solo datos administrativos y del registro público de medicamentos. En una urgencia, 112.

## Instalar

Necesitas Python 3.12+ y [uv](https://docs.astral.sh/uv/).

```sh
uv tool install git+https://github.com/adriaansaeez/farmacias-cli
farmacias --help
```

## Comandos

| Comando | Qué hace | Fuente |
|---|---|---|
| `medicamento NOMBRE [--todos] [--pagina N]` | Busca por nombre comercial o principio activo | CIMA (AEMPS), API REST abierta |
| `medicamento --nregistro N` / `--cn CN` | Detalle: presentaciones, principios activos, prospecto, ficha técnica, problemas de suministro | CIMA |
| `provincias` | Las 52 provincias (código INE) con la web oficial de guardias de su colegio | Reconocimiento propio |
| `guardia -p PROVINCIA [--fecha YYYY-MM-DD]` | Farmacias de guardia. **De momento solo devuelve la web oficial** (`cobertura: "enlace_oficial"`, `farmacias: null`) | Colegios / CGCOF |
| `mcp` | Arranca el servidor MCP por stdio con las mismas funciones | – |

## Servidor MCP

```json
{
  "mcpServers": {
    "farmacias": { "command": "farmacias", "args": ["mcp"] }
  }
}
```

Herramientas: `medicamento_buscar`, `medicamento_detalle`, `provincias`, `farmacias_guardia`. Un error vuelve
como JSON con `error`, `message` y `hint`.

## Códigos de salida

| Código | `error` | Cuándo |
|---|---|---|
| 0 | – | Bien |
| 2 | `usage` | Parámetros incorrectos |
| 4 | `not_found` / `unavailable` | No existe, o la fuente no se puede leer todavía |
| 5 | `upstream` | La web de origen falla o no responde |

## Fuentes y hoja de ruta

El estudio de fuentes está en [docs/reconocimiento-fuentes.md](docs/reconocimiento-fuentes.md). Siguiente paso:
adaptadores de guardias por familia de portal (motor del CGCOF, COFCAM, datos abiertos de Madrid y Castellón) y
`buscar --cerca-de` con OpenStreetMap + Nominatim.

## Desarrollo

```sh
uv sync
uv run pytest                    # sin red
FARMACIAS_LIVE=1 uv run pytest   # también contra las webs reales
```

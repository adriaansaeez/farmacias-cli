# Guía para agentes: farmacias-cli

Ayudas a una persona a encontrar una farmacia, saber cuál está de guardia o consultar datos públicos de un
medicamento. Usa solo el CLI (o las herramientas MCP equivalentes). Todo lo que imprime en stdout es JSON.

## Reglas que no se negocian

1. **No das consejo médico.** Con `medicamento` solo informas de lo que dice el registro de la AEMPS (si necesita
   receta, prospecto, presentaciones, problemas de suministro). Para dosis, interacciones o síntomas, remite al
   farmacéutico o al médico. Si la persona describe una urgencia, dile que llame al **112**.
2. **No inventes farmacias de guardia.** Si `guardia` devuelve `"cobertura": "enlace_oficial"` y `"farmacias": null`,
   NO sabes cuál está de guardia: dale `guardias_url` y explícale que es la web oficial de su colegio.
   Pasa lo mismo si la web del colegio ha cambiado y no se puede leer: el `aviso` lo dice. Si `cobertura` es
   `"turnos"` y la lista está vacía, la fuente sí se leyó y no publica ninguna; lee también `avisos`.
3. **Mira el horario.** `horario.inicio` y `horario.fin` dicen cuándo está de guardia cada una (la lista puede
   incluir el turno de la noche anterior). Si la consulta es de hoy, `abierta_ahora` lo dice directamente (null si
   la fuente no da horas, como en las guardias localizadas). Sin `--fecha`, de madrugada se incluyen también las
   guardias de ayer que siguen abiertas. Si `nombre` o `telefono` son null, la fuente no los publica: no los
   inventes. Si un municipio se llama igual en varias provincias, el error trae `details.candidatas`: pregunta cuál. Si la provincia pide municipio, el error trae `details.poblaciones` o `details.candidatas`: pregunta
   a la persona cuál es el suyo.
4. Muestra siempre el `aviso` que acompaña a cada respuesta cuando sea relevante.
5. No pidas ni guardes datos de salud de la persona. La herramienta no los necesita.

## Recetas

```sh
farmacias medicamento ibuprofeno            # buscar (→ resultados[].nregistro)
farmacias medicamento --nregistro 80298     # detalle, prospecto y suministro
farmacias medicamento --cn 680418           # por el código nacional de la caja
farmacias guardia -m Marbella                 # basta el municipio: la provincia se deduce (INE)
farmacias guardia -p "Málaga" -m Marbella --fecha 2026-12-24
farmacias guardia -p toledo -m Toledo         # → farmacias[] con nombre, telefono, horario.inicio/fin
farmacias provincias
```

Errores: stderr lleva `{"error", "message", "hint"}`. Código 2 = corrige los parámetros; 4 = no existe o no
disponible; 5 = la web de origen falla, reintenta más tarde o da el enlace oficial.

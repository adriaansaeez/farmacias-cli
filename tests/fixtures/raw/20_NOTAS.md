# Gipuzkoa (20)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil.**

Motor propio en `https://cofgipuzkoa.pretools.net/`, sin cookies ni token.

`POST /buscarFarmaciasGuardia`, JSON: `{"municipio":"21,21","fecha":"2026-12-15","festivos":[]}`.

- `municipio` es el par de zonas (día, noche) del select del HTML, con 61 municipios. Varios municipios comparten zona.
- `festivos` sale antes de `POST /festivos/<zona>` con `{"fechaInicio":"...","fechaFin":"..."}`, uno por zona del par. Hoy devuelve `[]` para Donostia.
- JSON UTF-8: `nombre`, `direccion`, `horario`, `telefono`, `poblacion`, `latitud`, `longitud`, `fecha`, `tipo`.
- `tipo`: `694c2fd7-…` guardia de día, `107665e3-…` noche, `c46368dd-…` refuerzo y `13h` (farmacias de 13 horas, **no son guardia**: 9:00 a 22:00).
- Otras fechas: sí. Donostia 38 hoy y 39 mañana; Irun 12 (cuentan también las de 13 h).

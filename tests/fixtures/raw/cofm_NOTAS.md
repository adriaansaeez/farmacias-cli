# Comunidad de Madrid, fuera de la capital (COFM)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil.**

`GET https://www.cofm.es/rest/farmacias/es?direccion=`, sin cookies ni token. Devuelve las 2966 farmacias de la Comunidad, capital incluida (1,1 MB). Es lo que usa `cofm_pharmacy.js`.

- `identificador`, `direccion`, `poblacion`, `codigoPostal`, `telefono`, `latitud`, `longitud`, `horarioHoy`, `horarioDesc`, `abierta`, `guardia`, `servicio24h`. Sin nombre.
- De guardia: `guardia: true` y `horarioGuardia` (`2026-12-15 09:30-2026-12-16 09:30`). Hoy 155 en 59 poblaciones: Alcalá de Henares 3, Móstoles 4.
- `GET /rest/poblaciones/` → 180 poblaciones.
- Otras fechas: no hay parámetro en el código; solo hoy. Sin captura de mañana.

**`cofm_farmacias_2026-12-15.json` está recortado**: las 155 de guardia y las demás de Alcalá de Henares y Móstoles.

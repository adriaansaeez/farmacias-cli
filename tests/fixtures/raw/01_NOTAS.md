# Álava (01)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil (descarga pesada).**

`GET https://cofalava.org/farmacias-de-guardia/`, sin cookies. No hay petición de búsqueda: la propia página trae **todo el año** en un JSON embebido, `"places":[...]` (5916 turnos de 366 días; 6,5 MB de HTML).

- Cada turno: `title` (nombre), `address`, `location.lat/lng`, `location.city` y `extra_fields` con `fecha` (DD/MM/YYYY), `horarios` (p. ej. `22:00-09:00`), `telefono`, `poblacion`, `zona` y `barrio`.
- Otras fechas: sí, filtrando por `fecha`. Conviene guardar la página en caché.
- Municipios: los de `poblacion`; los que no tienen farmacia de guardia se resuelven por `zona` (8 zonas). La página no trae qué municipios forman cada zona.

**`01_form.html` está recortado**: solo conserva los 32 turnos del 15/12 y 16/12 de 2026. El resto del HTML es el original.

# Cáceres (10)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: media.**

1. `GET https://farmacias.cofcaceres.es/` con cookies; leer `_token` (Laravel) y el select `municipio_id` (197 municipios, códigos propios: 32 Cáceres, 127 Plasencia).
2. `POST https://farmacias.cofcaceres.es/buscar-farmacias-por-municipios` con las mismas cookies: `_token`, `municipio_id`, `buscar_abiertas=1`.

- HTML UTF-8 con nombre, dirección, CP, teléfonos, horario semanal y coordenadas (en el enlace de Google Maps).
- **Devuelve las farmacias abiertas en ese momento**, no solo las de guardia. Ninguna ficha marca la guardia. Consulta de las 16:42: Cáceres 19, Plasencia 7. Para acercarse a la guardia habría que consultar de noche.
- Otras fechas: no hay campo de fecha, así que no hay captura de mañana.

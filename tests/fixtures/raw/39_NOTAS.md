# Cantabria (39)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil.**

`GET https://cofcantabria.org/cofguardiasclient/data/guardias.json`, sin cookies ni token. Trae todo el calendario por zona (4,8 MB sin comprimir, 150 KB en red).

- `zones[]`: `id`, `name`, `center` y `schedule["2026-12-15"]` con `name`, `address`, `hours`, `overnight`, `phone` (null en lo mirado) y `n`. También hay `annualFixedDuties`.
- La localidad va entre paréntesis al principio de `address`: `(SANTANDER) CL. ALTA, 80`.
- `39_telefonos.json` da el teléfono por nombre y dirección.
- Otras fechas: sí, 730 días por zona. No trae la lista de municipios de cada zona.

**`39_guardias.json` está recortado** a los días 15, 16 y 17 de diciembre de 2026.

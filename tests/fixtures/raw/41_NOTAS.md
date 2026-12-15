# Sevilla (41)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies. **Dificultad: fácil** (mismo motor que Almería; petición completa en `04_NOTAS.md`).

La URL de `territorio.py` incrusta por iframe `https://www.farmaceuticosdesevilla.es/buscador-de-farmacias/` → `41_form.html`, donde está el nonce. Otro iframe (servicios.farmaceuticosdesevilla.es) acaba en un login y no se usa.

POST a `https://www.farmaceuticosdesevilla.es/wp-admin/admin-ajax.php` con los mismos campos que Almería.

| Fichero | Resultado |
|---|---|
| `41_municipios.json` | 213 (con pedanías) |
| `41_sevilla_2026-12-15.json` | 44 farmacias |
| `41_dos-hermanas_2026-12-15.json` | 8 |
| `41_sevilla_2026-12-16.json` | 45 |

- A diferencia de Almería, trae `coordenadas` [lat, lon].
- Sin fecha, solo las abiertas en ese momento. `guardias[]` puede traer el turno de anoche: filtrar por fechas.
- Otras fechas: sí.

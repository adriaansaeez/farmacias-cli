# Las Palmas (35)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil.**

Mismo motor que Almería y Sevilla (`vcomm-buscador-farmacias`): ver `04_NOTAS.md`. Ajax en `https://www.coflaspalmas.es/wp-admin/admin-ajax.php`, con el `nonce` de `vbf_vars`.

- Con `vbf_req_municipio` vacío devuelve **toda la provincia**: 34 farmacias en 31 municipios hoy, 35 en 32 mañana. Por eso no se han hecho consultas por municipio.
- Municipios en `35_municipios.json`.
- Mismos campos que Almería y, además, `guardias_telefono` y coordenadas con valor.
- Otras fechas: sí (`vbf_req_fecha` y `vbf_req_aplica_filtro_fecha=true`).

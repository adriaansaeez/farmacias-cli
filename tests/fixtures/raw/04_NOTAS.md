# Almería (04)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. **Dificultad: fácil** (mismo motor que Sevilla).

La URL de `territorio.py` (`/farmacias-guardia`) da **404**. La buena es `https://www.cofalmeria.com/buscador-de-farmacias/?activo_guardias=on` → `04_form.html`.

Plugin de WordPress `vcomm-buscador-farmacias` (JS en `04_listado.js`). Todo va por POST a `https://www.cofalmeria.com/wp-admin/admin-ajax.php`, form-urlencoded, sin cookies.

Necesita un **nonce** público: está en el HTML del formulario, `var vbf_vars = {"nonce":"..."`. Caduca, hay que leerlo en cada sesión. Aquí sale como `NONCE_OMITIDO`.

Guardias: `action=bearer_authentication_with_params`, `nonce`, `vbf_req_endpoint=/farmacias-abiertas`, `vbf_req_municipio=Almería`, `vbf_req_es_listado_geo=false`, `vbf_req_latitud=null`, `vbf_req_longitud=null`, `vbf_req_solo_guardias=true`, `vbf_req_aplica_filtro_fecha=false`, `vbf_req_lang=es-ES`. Para otra fecha: `vbf_req_fecha=2026-12-16` y `vbf_req_aplica_filtro_fecha=true`.

Municipios: mismo `action`, `vbf_req_endpoint=/municipios`, `vbf_req_b=` (vacío = todos), `vbf_req_estilo=M001` → `04_municipios.json` (655, con pedanías). Se consulta por nombre, no por uuid.

| Fichero | Resultado |
|---|---|
| `04_almeria_2026-12-15.json` | 37 farmacias |
| `04_roquetas_2026-12-15.json` | 9 (Roquetas de Mar) |
| `04_almeria_2026-12-16.json` | 38 |

- JSON UTF-8 en `data.data.informacion[].contenido[]`: `nombre`, `direccion`, `telefono`, `municipio`, `codigo_postal`, `coordenadas` (null en lo mirado), `estado` y `guardias[]` con `tipo_guardia`, `guardia_horario_fecha_inicio` y `guardia_horario_fecha_fin` completas.
- **Sin fecha solo devuelve las abiertas en ese momento** y cada una puede traer también su guardia de mañana: filtrar por las fechas de `guardias[]`. Con fecha trae el día entero.
- Otras fechas: sí.

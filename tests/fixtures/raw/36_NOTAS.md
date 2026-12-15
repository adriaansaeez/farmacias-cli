# Pontevedra (36)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies ni tokens. **Dificultad: fácil.**

`POST https://farmacias.cofpo.org/farmaciasguardia.php` con `search_idmunicipio=5312` y `search_fecha=15/12/2026` (DD/MM/YYYY). Lo llama `36_cofpo.js` desde `36_form.html`.

- El desplegable del formulario llega vacío. Los 63 municipios con los mismos códigos están en `https://farmacias.cofpo.org/public/guardias_listado.php` → `36_listado.html`: Pontevedra 5312, Vigo 5327.
- Ficheros: `36_pontevedra_2026-12-15`, `36_vigo_2026-12-15`, `36_pontevedra_2026-12-16`.
- JSON UTF-8 (aunque la cabecera dice text/html). Lista con `nombre`, `direccion`, `telefono`, `latitud`, `longitud`, `municipio`, `fecha`, `tipo` (Diurno/Nocturno), `idHorario` y `observaciones` ("De 9:30 h. a 22 h.").
- **Incluye el turno nocturno del día anterior** (`fecha` = 14/12 al pedir el 15).
- El horario nocturno viene sin horas en `observaciones`.
- Otras fechas: sí.

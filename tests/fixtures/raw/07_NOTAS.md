# Illes Balears (07)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies ni tokens. **Dificultad: fácil.**

`GET https://www.cofib.es/es/llistat_guardies.aspx?z=<zona>&data=<DD/MM/YYYY>`. Es lo que hace el JS de la página (`canviar_zona`); no hace falta el postback de ASP.NET.

- `z` es el texto del `value` de los tres desplegables (Mallorca 54, Menorca 8, Pitiüses 6), que están en `07_form.html`. Con una `z` distinta no se ha probado qué pasa.
- Ficheros: `07_palma_2026-12-15`, `07_manacor_2026-12-15`, `07_eivissa_2026-12-15`, `07_palma_2026-12-16`.
- HTML UTF-8, en catalán: bloque "SERVEI D'URGÈNCIA" con el horario en el título ("DIURN de 09:00 a 22:00", "(09:00 - 09:00)"), y por farmacia nombre, teléfono y dirección. Algunas llevan enlace a Google Maps; sin coordenadas directas.
- Otras fechas: sí.

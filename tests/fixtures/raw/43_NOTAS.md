# Tarragona (43)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies ni tokens. **Dificultad: fácil.**

`GET https://www.coft.cat/font/gpobles.php?CODI=130&CONSUL=OK&MES=12&DIA=15`

- `CODI`: población, del `<select name="CODI">` de `43_form.html` (193): Tarragona 130, Reus 20. Sin `MES`/`DIA` da hoy. **No hay parámetro de año**: no se ha probado qué año usa para enero.
- Ficheros: `43_tarragona_2026-12-15`, `43_reus_2026-12-15`, `43_tarragona_2026-12-16`.
- HTML UTF-8, en catalán. Bloques "Servei d'Urgències Diürn (9:00h a 22:00h)" y "Nocturn (22:00h a 9:00h)" con nombre, Adreça, Població (CP), Telèfon, Telèfon Urgències. "Horari Normal" es el horario habitual, no el de guardia.
- En algunas poblaciones la misma farmacia sale repetida dentro del bloque (visto en Albinyana): quitar duplicados. La guardia puede ser de otro pueblo de la zona.
- Otras fechas: sí.

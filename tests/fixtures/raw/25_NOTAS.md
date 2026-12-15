# Lleida (25)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies ni tokens. **Dificultad: fácil.**

`GET https://www.coflleida.cat/cat/farmacies/farmacies.asp?Detall=Calendari&IdZona=14&Any=2026&Mes=12&Dia=15&PaginaAnterior=`

- `IdZona` es la población: Lleida 14, Les Borges Blanques 24. La lista se saca de `?Inicial=<letra>` (`25_form.html` es la A, `25_form_L.html` la L); hay que recorrer las letras enlazadas.
- Ficheros: `25_lleida_2026-12-15`, `25_les-borges-blanques_2026-12-15`, `25_lleida_2026-12-16`.
- HTML en ISO-8859-1 con entidades: nombre, dirección, población y teléfono. Lleida ciudad va en bloques "de 9 a 22 hores" y "GUÀRDIA DE NIT de 22 a 9 hores"; el resto, "DIA I NIT" o "DIA de 9 a 24 hores".
- Fuera de Lleida ciudad las guardias son **localizadas** (hay que llamar antes) y la lista puede incluir farmacias de pueblos vecinos. Hay también teléfonos del CAP y del ayuntamiento: no confundirlos con el de la farmacia.
- Otras fechas: sí (`Dia=-1` es el mes entero, no probado).

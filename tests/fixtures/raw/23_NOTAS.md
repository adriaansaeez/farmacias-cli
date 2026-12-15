# Jaén (23)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies ni tokens. **Dificultad: difícil (PDF por localidad).** Familia de Granada.

`POST https://www.farmaceuticosdejaen.es/Paginas/Farmacias_Guardia.asp` con `formBuscar=si` e `idPoblacion=46`. Códigos en el `<select name="idPoblacion">` de `23_form.html`: Jaén 46, Linares 51.

- La respuesta (ISO-8859-1) es una tabla Mes, Año, Archivo con enlaces `MostrarDocumento.asp?Documento=<nombre>.pdf&Tipo=Guardias`. Jaén capital tiene PDF mensual; Linares, anual. Los nombres no siguen un patrón fijo.
- Sin documentos dice "Actualmente no hay ninguna farmacia de guardia en la población seleccionada" (visto en Jabalquinto): significa que no hay PDF, no que no haya guardia.
- No hay parámetro de fecha, así que no hay captura de mañana.
- PDF de muestra: `23_guardias_jaen_2026-12.pdf` (3 páginas, con texto): tabla por día con columnas diurna (9:30 a 22:00) y nocturna (22:00 a 9:30). Solo direcciones.

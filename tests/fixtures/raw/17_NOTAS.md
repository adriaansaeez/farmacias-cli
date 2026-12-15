# Girona (17)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies ni tokens. **Dificultad: fácil.**

`POST https://www.cofgi.org/farmacies/farmacies-de-guardia` con `city=2527`, `city-group=0`, `date=2026-12-15`. Códigos en el `<select name="city">` de `17_form.html` (124 municipios): Girona 2527, Figueres 2514. `city-group` es la subzona (`GET .../change-city-group/<city>`); solo se ha mirado para Agullana, que no tiene.

- Ficheros: `17_girona_2026-12-15`, `17_figueres_2026-12-15`, `17_girona_2026-12-16`.
- HTML UTF-8, tablas con Farmàcia, Població, Horari, Adreça, Telèfon.
- **Leer solo la tabla "FARMÀCIES DE GUÀRDIA A ..."**: debajo vienen otras con las de 13/24 horas y el horario normal de todas las del municipio.
- Horario "09:15 - 09:15 (dia seg.)". Ojo al aviso "Guàrdia no presencial: cal trucar".
- Otras fechas: sí. `17_form.html` pesa 1 MB.

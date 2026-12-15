# Huelva (21)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies ni tokens. **Dificultad: difícil (PDF por localidad y mes).**

`GET https://cofhuelva.org/cuadro-de-guardias?guardia=<código>`. Códigos en el `<select name="guardia">` de `21_form.html` (94): Huelva 46 (es la que sale por defecto), Lepe 53.

- La respuesta no lista farmacias: enlaza PDF mensuales, `/template/modules/cuadro-de-guardias/downloader.php?file=<id>&localty=<localidad mes año>`. `21_lepe_2026-12-15.html` enlaza noviembre y diciembre de 2026.
- No hay parámetro de fecha, así que no hay captura de mañana.
- PDF de muestra: `21_guardias_huelva_2026-12.pdf` (1 página, con texto). No es un calendario por días: separa de lunes a viernes, sábados, domingos, festivos y 24 h. Solo direcciones, sin nombre ni teléfono. No se ha mirado si los demás municipios usan el mismo formato.

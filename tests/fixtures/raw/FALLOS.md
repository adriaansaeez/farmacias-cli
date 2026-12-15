# Fallos de captura (15/12/2026)

Ninguna petición falló: todas devolvieron 200, sin captcha ni bloqueo.

Limitaciones de los datos encontradas:

- Granada: el buscador devuelve enlaces a PDF, no una lista de farmacias.
- Madrid: el CSV solo cubre Madrid capital y no trae nombres de farmacia.
- Castellón: solo el día en curso.
- CGCOF: sin nombre ni teléfono, ni en el listado ni en la ficha capturada.

Cambios hechos a las capturas: valores de `Set-Cookie` sustituidos por `OMITIDO` en los `*_headers.txt` y la clave de Google Maps de `granada_contenido.html`. El resto está tal cual llegó.

# Fallos de las tandas 1 y 2 (15/12/2026)

## Tanda 1

- **08 Barcelona**: la API de farmaguia.net responde 403, también con la sesión anónima de la propia web. No se ha insistido.
- **27 Lugo**: el buscador exige un token de reCAPTCHA v3. No se ha enviado ninguna consulta.
- **04 Almería**: la URL de `territorio.py` da 404; la correcta está en `04_NOTAS.md`.
- **21 Huelva** y **23 Jaén**: sin consulta por fecha, solo PDF. No hay captura de mañana.

Cambios hechos a las capturas de estas tandas: cookies, claves de Google Maps y reCAPTCHA, nonces, tokens y `uuid` de cliente sustituidos por `*_OMITIDO` u `*_OMITIDA`.

## Tanda 2

- **24 León**: la URL de `territorio.py` da 404 y la buena respondió «No se ha podido consultar el servicio de farmacias de guardia». Sin datos; hay que repetir.
- **42 Soria**: la URL de `territorio.py` da 404; la correcta está en `42_NOTAS.md`.
- **49 Zamora**: la web ignora la zona pedida y devuelve siempre la capital.
- **30 Murcia**: hoy ninguna farmacia con `town` MURCIA figura de guardia.
- **10 Cáceres** y **COFM**: no admiten fecha, sin captura de mañana. **34 Palencia** y **40 Segovia**: solo PDF.
- **44 Teruel**: la planificación anual pide login. No se ha entrado.

Capturas recortadas (el resto está tal cual llegó): `01_form.html`, `30_calendario_farmacia94.json`, `39_guardias.json` y `cofm_farmacias_2026-12-15.json`. En `30_region_2026-12-15.json` se han ocultado los correos. Detalle en cada `_NOTAS.md`.

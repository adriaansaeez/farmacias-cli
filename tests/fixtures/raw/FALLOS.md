# Fallos de captura (15/12/2026)

Ninguna petición falló: todas devolvieron 200, sin captcha ni bloqueo.

Limitaciones de los datos encontradas:

- Granada: el buscador devuelve enlaces a PDF, no una lista de farmacias.
- Madrid: el CSV solo cubre Madrid capital y no trae nombres de farmacia.
- Castellón: solo el día en curso.
- CGCOF: sin nombre ni teléfono, ni en el listado ni en la ficha capturada.

Cambios hechos a las capturas: valores de `Set-Cookie` sustituidos por `OMITIDO` en los `*_headers.txt` y la clave de Google Maps de `granada_contenido.html`. El resto está tal cual llegó.

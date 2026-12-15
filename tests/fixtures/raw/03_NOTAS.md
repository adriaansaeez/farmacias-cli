# Alicante (03)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies ni tokens. **Dificultad: fácil.**

API REST de WordPress, JSON UTF-8:

| GET | Fichero |
|---|---|
| `https://cofalicante.com/wp-json/wp-cofa/v2/locations` | `03_locations.json` (140 localidades) |
| `.../wp-cofa/v2/pharmacies?d=2026-12-15&l=13` | `03_alicante_2026-12-15.json` |
| `...?d=2026-12-15&l=18` | `03_benidorm_2026-12-15.json` |
| `...?d=2026-12-16&l=13` | `03_alicante_2026-12-16.json` |

- `d`: YYYY-MM-DD. `l`: **código de zona de guardia, no de municipio**: varias localidades comparten valor (Agres, Alcoleja, Benilloba... = `03`). Hay también `pc` (código postal), no probado.
- Campos: `code`, `name`, `location`, `address`, `pc`, `schedule`, `from`, `until`. `phone` viene vacío en las tres capturas. Sin coordenadas.
- `open`: `today` = guardia que empieza el día pedido; `yesterday` = la del día anterior, que acaba la mañana del día pedido. Comprobado: los `today` del 15 son los `yesterday` del 16. `state` y `time_*` son relativos al momento de la consulta.
- Otras fechas: sí.

Excel anual enlazado en la página: `03_guardias2026.xlsx` (2 MB; también existe guardias2027.xlsx, no descargado). Hoja "Guardias", columnas FECHA, ZONA, NOMBRE ZONA, TURNO, Nº FARMACIA, NOMBRE FARMACIA, DIRECCIÓN, MUNICIPIO, HORARIO. `ZONA` es el mismo código que `l` en los casos mirados (Elche = 27, Jijona = 38).

# Resumen de portales de guardias

Capturado el 15/12/2026. El detalle de cada provincia está en `<cod>_NOTAS.md`.

Dificultad: fácil = petición directa con farmacias en la respuesta; media = funciona, con algún matiz que hay que resolver; difícil = PDF o datos incompletos; imposible = bloqueado para un cliente automático.

## Tanda 1

| Cód. | Provincia | Método | Campos | Otras fechas | Dificultad |
|---|---|---|---|---|---|
| 03 | Alicante | GET, JSON | nombre, dirección, CP, horario | sí | fácil |
| 04 | Almería | POST con nonce, JSON (vcomm nuevo) | nombre, dirección, teléfono, inicio y fin | sí | fácil |
| 07 | Illes Balears | GET, HTML | nombre, dirección, teléfono, horario | sí | fácil |
| 08 | Barcelona | API JSON que responde 403 | ninguno | no se sabe | imposible |
| 11 | Cádiz | GET, JSON (vcomm antiguo) | nombre, dirección, teléfono, horario, coordenadas | sí | fácil |
| 14 | Córdoba | POST, HTML | dirección, zona, horario | sí | fácil |
| 15 | A Coruña | POST con cookie y token, JSON | nombre, dirección, teléfono, horario, coordenadas | sí | fácil |
| 17 | Girona | POST, HTML | nombre, dirección, teléfono, horario | sí | fácil |
| 21 | Huelva | GET que enlaza PDF mensuales | dirección, horario | no (por mes) | difícil |
| 23 | Jaén | POST que enlaza PDF | dirección, horario | no (por mes o año) | difícil |
| 25 | Lleida | GET, HTML | nombre, dirección, teléfono, horario | sí | fácil |
| 27 | Lugo | POST con reCAPTCHA v3 | ninguno | no se sabe | imposible |
| 32 | Ourense | GET, JSON (vcomm antiguo) | nombre, dirección, teléfono, horario, coordenadas | sí | fácil |
| 36 | Pontevedra | POST, JSON | nombre, dirección, teléfono, turno, coordenadas | sí | fácil |
| 41 | Sevilla | POST con nonce, JSON (vcomm nuevo) | nombre, dirección, teléfono, inicio y fin, coordenadas | sí | fácil |
| 43 | Tarragona | GET, HTML | nombre, dirección, teléfono, horario | sí | fácil |
| 46 | Valencia | GET, HTML | dirección, teléfono, horario, coordenadas | sí, con hora | media |

Motores compartidos: Almería y Sevilla (`vcomm-buscador-farmacias`); Cádiz y Ourense (`wp-json/vcomm/v1`); Jaén y Granada (ASP con PDF).

## Tanda 2

| Cód. | Provincia | Método | Campos | Otras fechas | Dificultad |
|---|---|---|---|---|---|
| 01 | Álava | GET, JSON anual embebido en el HTML (6,5 MB) | nombre, dirección, teléfono, horario, coordenadas | sí | fácil |
| 10 | Cáceres | POST con token y cookies, HTML | nombre, dirección, teléfono, horario, coordenadas; abiertas ahora, sin marca de guardia | no | media |
| 20 | Gipuzkoa | POST JSON | nombre, dirección, teléfono, horario, coordenadas | sí | fácil |
| 22 | Huesca | POST, JSON | nombre, dirección, teléfono, coordenadas | sí | fácil |
| 24 | León | POST, HTML | sin datos: el servicio no respondió | sí, según el formulario | pendiente |
| 30 | Murcia | GET, JSON de toda la Región | nombre, dirección, teléfono, horario, UTM | una petición por farmacia | media |
| 31 | Navarra | ASP.NET, HTML | nombre, dirección, teléfono, horario, presencial | sí | fácil |
| 34 | Palencia | PDF por zona | nombre, dirección (capital) | las del PDF | difícil |
| 35 | Las Palmas | POST con nonce, JSON (vcomm nuevo) | nombre, dirección, teléfono, inicio y fin, coordenadas | sí | fácil |
| 38 | Santa Cruz de Tenerife | PDF con texto, por zona y mes | nombre, dirección, teléfono, horario | sí, por mes | media |
| 39 | Cantabria | GET, JSON anual por zona | nombre, dirección, horario, teléfono aparte | sí | fácil |
| 40 | Segovia | PDF | nombre, dirección, teléfono (capital) | las del PDF | difícil |
| 42 | Soria | GET, HTML de toda la provincia | municipio, dirección, tipo de horario; sin nombre | sí | fácil |
| 44 | Teruel | GET, HTML | nombre, localidad, distancia; sin dirección | sí | fácil |
| 47 | Valladolid | ASP.NET, datos en JavaScript | nombre, dirección, teléfono, coordenadas | sí | fácil |
| 48 | Bizkaia | GET, HTML | nombre, dirección, teléfono, horario | sí | fácil |
| 49 | Zamora | POST, HTML mensual | nombre, dirección, teléfono, diurna o nocturna; solo la capital | sí | media |
| - | Comunidad de Madrid (COFM) | GET, JSON | dirección, teléfono, guardia, coordenadas; sin nombre | no | fácil |
| - | Castellón | POST, JSON | nombre, dirección, teléfono, horario, coordenadas | sí | fácil |

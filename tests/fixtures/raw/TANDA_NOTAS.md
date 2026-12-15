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

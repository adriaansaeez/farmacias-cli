# CGCOF web_guardias: cómo se consulta

Capturado el 15/12/2026 con curl, sin cookies ni login.

## Formulario

`GET https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=<provincia>`

- `id`: código de provincia (29 Málaga, 50 Zaragoza, 26 La Rioja).
- `select[name=vzona]` y `select[name=vpoblacion]`: listas de códigos. Son dos numeraciones distintas: el mismo número puede ser un sitio distinto en cada lista (29000017 es San Pedro Alcántara como zona y Alameda como población).
- El `action="../Guardias.asp"` del `<form>` no se usa: el botón llama a `control('1')`, que carga el resultado por AJAX (`$("#divGuardias").load(...)`).
- Los formularios de 29, 50 y 26, quitando las `<option>`, solo difieren en el nombre y el código de provincia: mismo motor. No se ha lanzado ninguna búsqueda en 50 ni en 26.

## Búsqueda

`GET https://farmaciasguardia.farmaceuticos.com/web_guardias/GuardiasNew.asp`

| Parámetro | Valor |
|---|---|
| `date` | `d/m/yyyy` (la web no pone ceros a la izquierda) |
| `vzona` o `vpoblacion` | código del select; se manda uno de los dos |
| `vmenu` | `1` |
| `provincia` | código de provincia |

Si hay zona elegida manda `vzona`; si solo hay población, `vpoblacion`.

| Fichero | Query |
|---|---|
| `cgcof_29_resultado_marbella.html` | `date=15/12/2026&vpoblacion=29009092&vmenu=1&provincia=29` |
| `cgcof_29_resultado_marbella_zona.html` | `date=15/12/2026&vzona=29000068&vmenu=1&provincia=29` (idéntico byte a byte al anterior) |
| `cgcof_29_resultado_malaga_capital.html` | `date=15/12/2026&vzona=29000001&vmenu=1&provincia=29` |

Cookies: no hacen falta. El servidor devuelve una `ASPSESSIONID*`, pero estas peticiones se hicieron sin enviar ninguna. Tampoco se envió `Referer` ni `X-Requested-With`.

## Formato de la respuesta

- Fragmento HTML. La cabecera `Content-Type` no trae charset; los bytes son ISO-8859-1 (y hay entidades HTML). El formulario, en cambio, es UTF-8.
- Un `.accordion-item` por tipo: "GUARDIAS DE DÍA", "GUARDIAS DE NOCHE", "GUARDIAS TODO EL DÍA". Solo salen los que tienen datos.
- Dentro, un `<div>` con el horario ("De 9:30 de hoy a 9:30 de mañana"), otro con la población o sector y un `<li>` por farmacia.
- Cada `<li>` trae la dirección y el id en `abbre(29,<id>,0)`. **No hay nombre ni teléfono.**
- Hay `<li>` repetidos: Marbella 7 enlaces y 6 ids distintos; Málaga capital 81 y 78. Parte de la repetición puede ser la misma farmacia en dos tramos horarios.

## Ficha de farmacia

`GET https://farmaciasguardia.farmaceuticos.com/web_guardias/datosNew.asp?id=<id>` → `cgcof_29_farmacia_29000437.html`.
En la única ficha capturada hay dirección, localidad y observaciones, y el código postal solo dentro de la URL del mapa. Tampoco trae nombre ni teléfono.

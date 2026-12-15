# Valladolid (47)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil.**

Formulario ASP.NET (DevExpress) en `https://ciudadanos.farmaceuticosdevalladolid.es/FarmaciasGuardia.aspx`.

`GET` para leer `__VIEWSTATE`, `__VIEWSTATEGENERATOR` y `__EVENTVALIDATION`, y `POST` a la misma URL con esos campos, `ctl00$PageContent$BtnFecha=16/12/2026` y un botón:

| Botón (`ctl00$PageContent$...`) | Resultado el 15/12 |
|---|---|
| `BtnCapital` = `Guardia en la capital` | 6 |
| `BtnNocturnaCapital` = `Guardia nocturna en la capital` | 3 |
| `BtnProvincia` = `Guardia en la provincia` | 18 |
| `BtnBuscar` = `Buscar` | todas (24 marcadores, el primero vacío) |

- **Para otra fecha no basta el texto**: hay que enviar `ctl00$PageContent$BtnFecha$State` = `{&quot;rawValue&quot;:&quot;1797379200000&quot;,&quot;useMinDateInsteadOfNull&quot;:false}`, con los milisegundos UTC de ese día. Sin él devuelve la de hoy.
- Los datos están en el array `markers` del JavaScript: `title`, `lat`, `lng` y `description` (nombre, dirección, municipio y teléfono separados por `<br />`).
- El horario depende del botón y está en los títulos de la página. No ha hecho falta enviar cookies.

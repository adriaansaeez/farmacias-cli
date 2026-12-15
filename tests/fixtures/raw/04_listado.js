// Variables globales que contienen el código postal y el nombre del municipio que se está mostrando
let vbf_cp_global = null;
let vbf_municipio_global = null;

// Variables globales que contienen las farmacias del listado actual
let vbf_datos_global = [];
let vbf_datos_hoy_global = null;

let vbf_datos_metadata_hoy_global = null;

// Variable global que contiene la fecha del listado actual
let vbf_fecha_global = 'Hoy';
let vbf_fecha_back_global = null;

// Variables globales para el buscador por voz de las poblaciones
let voz_recognition = null;
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
    voz_recognition = new SpeechRecognition();
}
let voz_listening = false;

// Variable global que almacena el timeout en la búsqueda de poblaciones
let to;
let controller;

// Variables globales para los filtros
let vbf_hay_filtro = false;
let vbf_filtro_cp = '';
let vbf_filtro_municipio = '';
let vbf_handler_modal_sf = false;

// Variable global que almacena si se han activado las cookies
let vbf_cookies = false;

// Variables globales que almacenan las coordenadas del usuario. Por defecto, null
let vbf_lat_usuario_global = null;
let vbf_lon_usuario_global = null;

// Variable que controla si estamos en el listado inicial por geolocalización o no
let vbf_es_listado_geo_global = false;

// Variable global que almacena si está o no activo el switch de las guardias
let vbf_listado_guardias_activo = (vbf_vars.activo_guardias == 'on') ? true : false;

// Variable global que almacena si está activo el listado entero de municipios en el modal de poblaciones
let vbf_listado_municipios_entero_activo = false;
let vbf_esta_activo_listado_todos_municipios = false;

// Variable global, controlador para el aborto de la petición de mostrar todos los municipios de la provincia
let vbf_municipios_abort_controller = null;

// Variables globales que almacenan la fecha, CP y población de la búsqueda para cuando los filtros de fecha y población están juntos en el mismo modal
let vbf_fecha_busqueda_modal = vbf_fecha_actual();
let vbf_cp_busqueda_modal = null;
let vbf_municipio_busqueda_modal = null;
let vbf_fecha_busqueda_modal_aux = vbf_fecha_actual();
let vbf_cp_busqueda_modal_aux = null;
let vbf_municipio_busqueda_modal_aux = null;
let vbf_control_click_en_modal_junto = true;

// Variables globales que almacena la clase del modal en función de si los filtros de fecha y población van separados o juntos en el mismo modal
let vbf_busqueda_separado_o_junto = '.vbf-mp-search ';
let vbf_busqueda_separado_o_junto_bool = true;

// Variable global que almacena si se ha modificado la fecha, para mandar a la API la variable aplica_filtro_fecha a true
let vbf_fecha_cambiada = false;
let vbf_primera_vez_fecha_cambiada = true;

// Variable que contiene el idioma en el que está la web
const lang_web = document.documentElement.lang.substring(0, 2);
const lang_web_completo = document.documentElement.lang;
let t = null;

const localesFlatpickr = {
    es: flatpickr.l10ns.es,
    de: flatpickr.l10ns.de,
    en: flatpickr.l10ns.default,
    fr: flatpickr.l10ns.fr,
    it: flatpickr.l10ns.it,
};

/*
*   Función que inicializa la geolocalización y carga las configuraciones
*
*/
function vbf_app_init () {
    vbf_traducir_templates_html();

    if (vbf_vars.mostrar_distancia_mapa == 'no_mostrar_distancia_mapa') {
        jQuery('.vbf-contenedor-distancia-en-mapa').hide();
    }

    // Si el servidor ya ha inyectado las configuraciones en la página (porque
    // las tenía en caché), se aplican directamente y nos ahorramos la petición
    // AJAX a /configuraciones en cada carga.
    if (vbf_vars.configuraciones) {
        vbf_aplicar_configuraciones(vbf_vars.configuraciones);
        return;
    }

    // Si no venían inyectadas, se piden a la API como hasta ahora. La respuesta
    // queda cacheada en el servidor, de modo que las siguientes visitas ya se
    // ahorrarán esta petición.
    // Atacar el endpoint de configuraciones para traer las configuraciones pertinentes
    var endpoint = '/configuraciones';
    // Obtener el nonce
    const nonce = vbf_vars.nonce;
    // Hacer la solicitud AJAX
    var body_params = new URLSearchParams({
        action: 'bearer_authentication_with_params',
        nonce: nonce,
        vbf_req_endpoint: endpoint,
        vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
        vbf_req_lang: lang_web_completo,
    });

    fetch(vbf_vars.ajax_url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: body_params,
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            vbf_aplicar_configuraciones(data['data']['data']);
        } else {
            vbf_error_config();
        }
    })
    .catch(() => {
        vbf_error_config();
    });
}

/*
*   Función que aplica las configuraciones del buscador a la interfaz.
*
*   Recibe el objeto de configuraciones, venga inyectado por el servidor
*       (vbf_vars.configuraciones) o de la respuesta AJAX de /configuraciones.
*
*/
function vbf_aplicar_configuraciones (config) {
    if (!config) {
        vbf_error_config();
        return;
    }

    if (config.dialogo_filtros_separado == 1) {
        vbf_busqueda_separado_o_junto = '.vbf-mp-search ';
        vbf_busqueda_separado_o_junto_bool = true;
        jQuery('.vbf-md-busqueda-btn-container').hide();
        jQuery('.vbf-md-cambiar-btn-container').show();
    } else {
        vbf_busqueda_separado_o_junto = '.vbf-mb-search ';
        vbf_busqueda_separado_o_junto_bool = false;
        jQuery('.vbf-md-busqueda-btn-container').show();
        jQuery('.vbf-md-cambiar-btn-container').hide();
    }

    // Título
    if (config.texto_titulo) {
        jQuery('.vbf-no-location-inner-text > div').text(config.texto_titulo);
    } else {
        jQuery('.vbf-no-location-inner-text > div').text(t('buscador_de_farmacias'));
    }

    // Subtítulo o lema
    if (config.texto_subtitulo) {
        jQuery('.vbf-no-location-inner-text-subtitle > div').text(config.texto_subtitulo);
    } else {
        jQuery('.vbf-no-location-inner-text-subtitle > div').text(t('consulta_mas_cercanas'));
    }

    // Texto explicativo sobre la búsqueda de poblaciones
    if (config.texto_poblaciones) {
        jQuery('.vbf-mp-escribe').text(config.texto_poblaciones);
    } else {
        jQuery('.vbf-mp-escribe').text(t('busca_tu_municipio'));
    }

    // Texto de búsqueda fallida
    if (config.texto_busqueda_fallida) {
        jQuery('#vbf-no-result-text').text(config.texto_busqueda_fallida);
    } else {
        jQuery('#vbf-no-result-text').text(t('haz_otra_busqueda'));
    }

    // Pintar el aviso
    let aviso_texto = config.aviso_texto;
    let aviso_color = config.aviso_color;
    jQuery('#vbf-aviso-farmacias').text(aviso_texto);
    jQuery('#vbf-aviso-farmacias').css('color', aviso_color);

    // Mostrar u ocultar el switch de Solo farmacias de guardia en función de la opción de configuración
    if (vbf_vars.mostrar_switch_guardias == 'no_mostrar_switch_guardias') {
        jQuery('.switch-farmacias-guardia').hide();
    }

    // Mostrar el botón que lista todos los municipios de golpe en función de la opción de configuración
    if (config.mostrar_asistente_municipios == 1) {
        vbf_esta_activo_listado_todos_municipios = true;
        jQuery('.vbf-mp-listado-completo').css('display', 'flex');
    }

    vbf_start_search();

    // Actualizar los datepicker con la fecha mínima que puede ser seleccionada
    if (config.calendario_limite_dias_anteriores != 0 && config.calendario_limite_dias_anteriores != null) {
        let numero_dias = config.calendario_limite_dias_anteriores;

        let fecha_pasada = new Date();
        fecha_pasada.setDate(fecha_pasada.getDate() - numero_dias);
        fecha_pasada = fecha_pasada.getFullYear() + '-' + ('0' + (fecha_pasada.getMonth() + 1)).slice(-2) + '-' + ('0' + fecha_pasada.getDate()).slice(-2);

        // Actualizamos el minDate de los Flatpickr
        vbf_fp_calendario.set('minDate', fecha_pasada);
        vbf_fp_calendario_junto.set('minDate', fecha_pasada);
    }

    // Si se ha denegado previamente el permiso de ubicación, la próxima vez que
    // se entre a la página se mostrará al usuario un mensaje de que debe activarla
    // para visualizar las farmacias más cercanas
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            // ÉXITO: El usuario aceptó la ubicación
            vbf_mostrar_posicion,

            // ERROR: Rechazó, bloqueó o falló la geolocalización
            function(error) {
                // error.PERMISSION_DENIED equivale al código de error 1
                if (error.code === error.PERMISSION_DENIED) {
                    if (vbf_vars.mostrar_mensaje_ubi === 'si_mostrar_mensaje_ubi') {
                        vbf_abrir_modal_activar_ubi();
                    }
                }

                // Mantenemos tu lógica para cuando no hay ubicación
                vbf_no_encuentra_ubicacion(true);
            }
        );
    } else {
        vbf_no_encuentra_ubicacion(true);
    }

    // Si se activan las cookies, se habilita el botón de Cómo llegar
    vbf_cookies = true;
    jQuery('.vbf-mde-como-llegar').addClass('vbf-btn-como-llegar-cookies-act');
    jQuery('.vbf-activar-cookies').hide();
}

/*
*   Función que saca las coordenadas (latitud y
*       longitud) del usuario
*
*/
function vbf_mostrar_posicion (position) {
    let lat = position.coords.latitude;
    let lon = position.coords.longitude;

    vbf_lat_usuario_global = lat;
    vbf_lon_usuario_global = lon;

    vbf_obtener_cp(lat, lon);
}

/*
*   Función que gestiona cuando no encuentra la
*       ubicación del usuario
*
*/
function vbf_no_encuentra_ubicacion () {
    if (typeof google !== "undefined") {
        jQuery('#vbf-listado-standby').css('display', 'none');
        jQuery('#vbf-listado-content').show();
        jQuery('#vbf-got-location').hide();
        jQuery('#vbf-no-location').show();
    } else {
        vbf_vista_cookies();
    }
}

/*
*   Función que muestra en pantalla un mensaje al usuario
*       para que revise la configuración del plugin
*
*/
function vbf_error_config () {
    jQuery('#vbf-listado-standby').css('display', 'none');
    jQuery('#vbf-listado-content').show();
    jQuery('#vbf-got-location').hide();
    jQuery('#vbf-no-location').show();
    vbf_cerrar_modal_poblacion();
    vbf_cerrar_modal_busqueda();
    vbf_datos_hoy_global = null;
    vbf_datos_metadata_hoy_global = null;
    vbf_fecha_global = t('hoy');
    vbf_fecha_back_global = null;

    jQuery('.vbf-no-location-inner-text-subtitle > div').text(t('algo_salio_mal'));
}

/*
*   Función que devuelve la fecha actual
*
*/
function vbf_fecha_actual () {
    let d = new Date();
    let fecha = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    return fecha;
}

/*
*   Función que obtiene el código postal del
*       usuario a partir de sus coordenadas
*
*/
function vbf_obtener_cp (lat, lon) {
    if (typeof google !== "undefined") {
        let geocoder = new google.maps.Geocoder();
        let latLng = new google.maps.LatLng(lat, lon);
        geocoder.geocode({ 'location': latLng }, function (results, status) {
            if (status === 'OK') {
                if (results[0]) {
                    let cp = '';
                    let municipio = '';

                    for (let i = 0; i < results[0].address_components.length; i++) {
                        let component = results[0].address_components[i];

                        if (component.types.includes('postal_code')) {
                            cp = component.long_name;
                            vbf_cp_global = cp;
                        }

                        if (component.types.includes('locality')) {
                            municipio = component.long_name;
                        }

                        // En algunos países el municipio puede venir en otro campo
                        if (!municipio && component.types.includes('administrative_area_level_2')) {
                            municipio = component.long_name;
                        }
                    }

                    if (cp) {
                        let datos_ubicacion = [
                            cp,
                            municipio || null,
                        ];

                        if (municipio != null) {
                            vbf_do_req_municipios_alt(municipio, 'M001', datos_ubicacion);
                        } else {
                            vbf_no_encuentra_ubicacion();
                        }

                    } else {
                        vbf_no_encuentra_ubicacion();
                    }
                }
            } else {
                vbf_no_encuentra_ubicacion();
            }
        });
    } else {
        vbf_vista_cookies();
    }
}

/*
*   Función que se ejecuta cuando la variable google (cookies) es undefined
*
*/
function vbf_vista_cookies () {
    jQuery('#vbf-listado-standby').css('display', 'none');
    jQuery('#vbf-listado-content').show();
    jQuery('#vbf-got-location').hide();
    jQuery('#vbf-no-location').show();

    jQuery('.vbf-no-location-inner-text-subtitle > div').text(t('acepta_uso_cookies'));
    jQuery('.vbf-seleccionar-poblacion').hide();
}

/*
*   Función que envía la solicitud AJAX para los municipios y municipios alternativos
*
*/
function vbf_do_req_municipios_alt (search_text, estilo, datos_ubicacion) {
    if (vbf_vars.mostrar_cercanas == 'mas_cercanas') {
        vbf_es_listado_geo_global = true;

        vbf_cp_global = datos_ubicacion[0];
        vbf_municipio_global = datos_ubicacion[1];

        vbf_do_req_farmacias(false, null, datos_ubicacion);
    } else {
        var endpoint = '/municipios';
        // Obtener el nonce
        const nonce = vbf_vars.nonce;
        // Hacer la solicitud AJAX
        var body_params = new URLSearchParams({
            action: 'bearer_authentication_with_params',
            nonce: nonce,
            vbf_req_endpoint: endpoint,
            vbf_req_b: search_text,
            vbf_req_codpos: datos_ubicacion[0],
            vbf_req_estilo: estilo
        });

        fetch(vbf_vars.ajax_url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: body_params,
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                let municipio_alt = data?.data?.data?.informacion?.[0]?.municipio || null;
                if (municipio_alt != null || municipio_alt != undefined) {
                    datos_ubicacion[1] = municipio_alt;

                    vbf_cp_global = datos_ubicacion[0];
                    vbf_municipio_global = datos_ubicacion[1];

                    vbf_es_listado_geo_global = true;

                    vbf_do_req_farmacias(false, null, datos_ubicacion);
                } else {
                    vbf_no_encuentra_ubicacion();
                }
            } else {
                vbf_error_config();
            }
        })
        .catch(() => {
            vbf_error_config();
        });
    }
}

/*
*   Función que dibuja el listado de farmacias
*       con HTML y lo muestra en el frontend
*
*/
function vbf_dibujar_listado (fecha_diferente, fecha_onchange, data) {
    var datos = data?.data['informacion'];
    var datos_metadata = data?.data['metadatos'];
    if (datos) {
        if (datos.length == 0) {
            // Si se cambia la fecha y no existen farmacias, se muestra otra
            //      vez las farmacias de hoy y un mensaje de que no existen farmacias en esa fecha
            if (fecha_onchange) {
                vbf_fecha_global = t('hoy');
                vbf_fecha_back_global = null;
                vbf_dibujar_listado_con_datos(vbf_datos_hoy_global, fecha_diferente, vbf_datos_metadata_hoy_global);

                if (vbf_hay_filtro) {
                    if (vbf_filtro_cp == vbf_cp_global) {
                        jQuery('.vbf-md-fecha').html(t('hoy_en') + '<span>' + vbf_filtro_cp + ' - ' + vbf_filtro_municipio + '</span>');
                    } else {
                        jQuery('.vbf-md-fecha').html(t('hoy_en') + '<span>' + vbf_filtro_municipio + ' - ' + vbf_filtro_cp + '</span>');
                    }
                } else {
                    if ((!vbf_es_listado_geo_global && vbf_cp_global == '') || (vbf_es_listado_geo_global && vbf_vars.filtrar_listado_inicial_por == 'sin_cp')) {
                        jQuery('.vbf-md-fecha').html(t('hoy_en') + '<span>' + vbf_municipio_global + '</span>');
                    } else if ((!vbf_es_listado_geo_global && vbf_cp_global != '') || (vbf_es_listado_geo_global && vbf_vars.filtrar_listado_inicial_por == 'con_cp')) {
                        let contenidoFecha = '';
                        if (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas') {
                            contenidoFecha = t('hoy_farmacias_mas_cercanas');
                        } else {
                            contenidoFecha = t('hoy_en') + '<span>' + vbf_cp_global + ' - ' + vbf_municipio_global + '</span>';
                        }
                        jQuery('.vbf-md-fecha').html(contenidoFecha);
                    }
                }

                vbf_fp_calendario.setDate(new Date(), false);

                jQuery('.vbf-msf-mensaje-custom').text(t('no_farmacias_en_fecha_seleccionada'));
                vbf_abrir_modal_sin_farmacias();

                return;
            }

            if (vbf_hay_filtro) {

                vbf_hay_filtro = false;
                jQuery('#vbf-md-open-filter').removeClass('vbf-md-hay-filtros');
                vbf_filtro_cp = '';
                vbf_filtro_municipio = '';

                let datos_ubicacion = [
                    vbf_cp_global,
                    vbf_municipio_global
                ];

                vbf_handler_modal_sf = true;

                if (vbf_fecha_actual() == vbf_fecha_back_global) {
                    vbf_do_req_farmacias(false, null, datos_ubicacion);
                } else {
                    vbf_do_req_farmacias(false, vbf_fecha_back_global, datos_ubicacion);
                }

                return;
            }

            // No existen farmacias en ese municipio
            jQuery('#vbf-listado-standby').css('display', 'none');
            jQuery('#vbf-listado-content').show();
            jQuery('#vbf-got-location').show();
            jQuery('#vbf-no-location').hide();

            // Mostrar texto con el número de resultados encontrados
            let texto_resultados = '';

            if (vbf_listado_guardias_activo) {
                if (datos_metadata['numero_farmacias']['abiertas'] == 1) {
                    texto_resultados = datos_metadata['numero_farmacias']['abiertas'] + t('farmacia_guardia_abierta');
                } else if (datos_metadata['numero_farmacias']['abiertas'] == 0 || datos_metadata['numero_farmacias']['abiertas'] > 1) {
                    texto_resultados = datos_metadata['numero_farmacias']['abiertas'] + t('farmacias_guardia_abiertas');
                }
            } else {
                if (datos_metadata['numero_farmacias']['abiertas'] == 1) {
                    texto_resultados = datos_metadata['numero_farmacias']['abiertas'] + t('farmacia_abierta');
                } else if (datos_metadata['numero_farmacias']['abiertas'] == 0 || datos_metadata['numero_farmacias']['abiertas'] > 1) {
                    texto_resultados = datos_metadata['numero_farmacias']['abiertas'] + t('farmacias_abiertas');
                }
            }

            jQuery('#vbf-result-text').text(texto_resultados);
            jQuery('#vbf-result-text-total').html(t('abiertas_a_lo_largo_del_dia') + '<span>' + datos_metadata['paginacion']['totalElementos'] + '</span>');

            jQuery('.vbf-sin-resultados').show();
            jQuery('#vbf-no-result-text').show();
            jQuery('#vbf-loader-guardias-container').css('display', 'none');
            jQuery('#switch_farmacias_guardia').prop("disabled", false);
        } else {
            if (vbf_handler_modal_sf) {
                vbf_handler_modal_sf = false;
                jQuery('.vbf-msf-mensaje-custom').text(t('no_farmacias_en_filtro_seleccionado'));
                vbf_abrir_modal_sin_farmacias();
            }

            vbf_dibujar_listado_con_datos(datos, fecha_diferente, datos_metadata);
        }
    } else {
        vbf_no_encuentra_ubicacion();
    }
}

/*
*   Función que termina de dibujar el listado y lo
*       rellena con las distintas farmacias
*
*/
function vbf_dibujar_listado_con_datos (datos, fecha_diferente, datos_metadata) {
    if (vbf_datos_hoy_global == null) {
        vbf_datos_hoy_global = datos;
    }

    if (vbf_datos_metadata_hoy_global == null) {
        vbf_datos_metadata_hoy_global = datos_metadata;
    }

    if (!fecha_diferente) {
        if (vbf_hay_filtro) {
            if (vbf_filtro_cp == vbf_cp_global) {
                jQuery('.vbf-md-fecha').html(vbf_fecha_global + t('en') + '<span>' + vbf_filtro_cp + ' - ' + vbf_filtro_municipio + '</span>');
            } else {
                jQuery('.vbf-md-fecha').html(vbf_fecha_global + t('en') + '<span>' + vbf_filtro_municipio + ' - ' + vbf_filtro_cp + '</span>');
            }
        } else {
            if ((!vbf_es_listado_geo_global && vbf_cp_global == '') || (vbf_es_listado_geo_global && vbf_vars.filtrar_listado_inicial_por == 'sin_cp')) {
                jQuery('.vbf-md-fecha').html(vbf_fecha_global + t('en') + '<span>' + vbf_municipio_global + '</span>');
            } else if ((!vbf_es_listado_geo_global && vbf_cp_global != '') || (vbf_es_listado_geo_global && vbf_vars.filtrar_listado_inicial_por == 'con_cp')) {
                let contenidoFecha = '';
                if (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas') {
                    contenidoFecha = vbf_fecha_global + t('farmacias_mas_cercanas');
                } else {
                    contenidoFecha = vbf_fecha_global + t('en') + '<span>' + vbf_cp_global + ' - ' + vbf_municipio_global + '</span>';
                }
                jQuery('.vbf-md-fecha').html(contenidoFecha);
            }
        }
    }

    // Listado de farmacias
    vbf_dibujar_item_listado(datos, fecha_diferente, datos_metadata);
}

/*
*   Función que dibuja los items del listado
*       de farmacias
*
*/
function vbf_dibujar_item_listado (datos, fecha_diferente, datos_metadata) {
    vbf_datos_global = [];
    let index_counter = 0;
    let html = '';

    if (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas') {
        let farmacias = datos['Cercanas'];
        for (let j = 0; j < vbf_vars.limit_cercanas; j++) {
            if (farmacias[j] != null) {
                vbf_datos_global.push(farmacias[j]);
                // Item del listado
                html += '<div class="vbf-item-listado">';
                html +=     '<div class="vbf-il-fila1">';
                html +=             '<div class="vbf-il-nombre-container"><i class="ph-bold ph-info" data-index="' + index_counter + '"></i><div class="vbf-il-nombre"><div>' + farmacias[j]['nombre'] + '</div></div></div>';
                                    if (farmacias[j]['telefono']) {
                                        html += '<div class="vbf-il-telefono"><i class="ph-bold ph-phone"></i><span>' + vbf_separar_num_telefono(farmacias[j]['telefono']) + '</span></div>';
                                    }
                html +=     '</div>';
                html +=     '<div class="vbf-il-fila2">';
                html +=             '<div class="vbf-il-direccion"><div>' + farmacias[j]['direccion'];
                                    if (vbf_lat_usuario_global != null && vbf_lon_usuario_global != null && farmacias[j]['coordenadas'] != null) {
                                        html += '<span class="vbf-distancia-farmacia-tarjeta" style="' + (vbf_vars.mostrar_distancia == 'si_mostrar_distancia' ? 'display: inline-block;' : 'display: none;') + '">' + t('a') + formatearDistanciaKm(farmacias[j]['distancia']) + '</span>';
                                    }
                html +=     '</div></div></div>';
                html +=     '<div class="vbf-il-fila3">';
                html +=             '<div class="vbf-il-nota-localizacion">';
                                    if (farmacias[j]['nota_localizacion']) {
                                        html += '<div>' + farmacias[j]['nota_localizacion'] + '</div>';
                                    }
                html +=             '</div>';
                html +=     '</div>';
                html +=     '<div class="vbf-il-fila4">';
                html +=             '<div class="vbf-il-cp"><div>' + farmacias[j]['codigo_postal'] + ' - ' + farmacias[j]['municipio'] + '</div></div>';

                                    // Si la farmacia tiene definidas unas coordenadas, se muestra el botón de "Cómo llegar"
                                    if (farmacias[j]['coordenadas'] != null) {
                                        html += '<div class="' + (vbf_cookies ? 'vbf-btn-como-llegar vbf-btn-como-llegar-cookies-act' : 'vbf-btn-como-llegar') + '" data-lat="' + farmacias[j]['coordenadas'][0] + 
                                            '" data-lng="' + farmacias[j]['coordenadas'][1] + '" data-nombre="' + farmacias[j]['nombre'] + 
                                            '" data-direccion="' + (farmacias[j]['direccion'] ? farmacias[j]['direccion'] : '') + 
                                            '" data-telefono="' + (farmacias[j]['telefono'] ? farmacias[j]['telefono'] : '') + '">' + t('como_llegar') + '</div>';
                                    }

                html +=     '</div>';
                html +=     '<div class="vbf-il-fila5">';
                html +=             '<div class="vbf-il-estado" style="background:' + farmacias[j]['estado']['color'] + '">' + farmacias[j]['estado']['nombre'] + '</div>';
                html +=     '</div>';

                html += '</div>';

                index_counter++;
            }
        }
    } else if (vbf_lat_usuario_global != null && vbf_lon_usuario_global != null && !vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas') {
        datos = ordenarFarmaciasPorDistanciaYEstado(datos);
            
        for (let i = 0; i < datos.length; i++) {
            if (i > 0) {
                let nombre_separador = datos[i].titulo;
                html += '<div class="vbf-listado-linea-divisoria"><div>' + nombre_separador + '</div></div>';
            }

            let farmacias = datos[i].contenido;

            for (let j = 0; j < farmacias.length; j++) {

                vbf_datos_global.push(farmacias[j]);

                // Item del listado
                html += '<div class="vbf-item-listado">';
                html +=     '<div class="vbf-il-fila1">';
                html +=             '<div class="vbf-il-nombre-container"><i class="ph-bold ph-info" data-index="' + index_counter + '"></i><div class="vbf-il-nombre"><div>' + farmacias[j]['nombre'] + '</div></div></div>';
                                    if (farmacias[j]['telefono']) {
                                        html += '<div class="vbf-il-telefono"><i class="ph-bold ph-phone"></i><span>' + vbf_separar_num_telefono(farmacias[j]['telefono']) + '</span></div>';
                                    }
                html +=     '</div>';
                html +=     '<div class="vbf-il-fila2">';
                html +=             '<div class="vbf-il-direccion"><div>' + farmacias[j]['direccion'];
                                    if (vbf_lat_usuario_global != null && vbf_lon_usuario_global != null && farmacias[j]['coordenadas'] != null) {
                                        html += '<span class="vbf-distancia-farmacia-tarjeta" style="' + (vbf_vars.mostrar_distancia == 'si_mostrar_distancia' ? 'display: inline-block;' : 'display: none;') + '">' + t('a') + formatearDistanciaKm(farmacias[j]['distancia']) + '</span>';
                                    }
                html +=     '</div></div></div>';
                html +=     '<div class="vbf-il-fila3">';
                html +=             '<div class="vbf-il-nota-localizacion">';
                                    if (farmacias[j]['nota_localizacion']) {
                                        html += '<div>' + farmacias[j]['nota_localizacion'] + '</div>';
                                    }
                html +=             '</div>';
                html +=     '</div>';
                html +=     '<div class="vbf-il-fila4">';
                html +=             '<div class="vbf-il-cp"><div>' + farmacias[j]['codigo_postal'] + ' - ' + farmacias[j]['municipio'] + '</div></div>';

                                    // Si la farmacia tiene definidas unas coordenadas, se muestra el botón de "Cómo llegar"
                                    if (farmacias[j]['coordenadas'] != null) {
                                        html += '<div class="' + (vbf_cookies ? 'vbf-btn-como-llegar vbf-btn-como-llegar-cookies-act' : 'vbf-btn-como-llegar') + '" data-lat="' + farmacias[j]['coordenadas'][0] + 
                                            '" data-lng="' + farmacias[j]['coordenadas'][1] + '" data-nombre="' + farmacias[j]['nombre'] + 
                                            '" data-direccion="' + (farmacias[j]['direccion'] ? farmacias[j]['direccion'] : '') + 
                                            '" data-telefono="' + (farmacias[j]['telefono'] ? farmacias[j]['telefono'] : '') + '">' + t('como_llegar') + '</div>';
                                    }

                html +=     '</div>';
                html +=     '<div class="vbf-il-fila5">';
                html +=             '<div class="vbf-il-estado" style="background:' + farmacias[j]['estado']['color'] + '">' + farmacias[j]['estado']['nombre'] + '</div>';
                html +=     '</div>';

                html += '</div>';

                index_counter++;
            }
        }
    } else {
        for (let i = 0; i < datos.length; i++) {
            if (i > 0) {
                let nombre_separador = datos[i].titulo;
                html += '<div class="vbf-listado-linea-divisoria"><div>' + nombre_separador + '</div></div>';
            }

            let farmacias = datos[i].contenido;

            for (let j = 0; j < farmacias.length; j++) {

                vbf_datos_global.push(farmacias[j]);

                // Item del listado
                html += '<div class="vbf-item-listado">';
                html +=     '<div class="vbf-il-fila1">';
                html +=             '<div class="vbf-il-nombre-container"><i class="ph-bold ph-info" data-index="' + index_counter + '"></i><div class="vbf-il-nombre"><div>' + farmacias[j]['nombre'] + '</div></div></div>';
                                    if (farmacias[j]['telefono']) {
                                        html += '<div class="vbf-il-telefono"><i class="ph-bold ph-phone"></i><span>' + vbf_separar_num_telefono(farmacias[j]['telefono']) + '</span></div>';
                                    }
                html +=     '</div>';
                html +=     '<div class="vbf-il-fila2">';
                html +=             '<div class="vbf-il-direccion"><div>' + farmacias[j]['direccion'];
                                    if (vbf_lat_usuario_global != null && vbf_lon_usuario_global != null && farmacias[j]['coordenadas'] != null) {
                                        html += '<span class="vbf-distancia-farmacia-tarjeta vbf-distancia-farmacia-tarjeta-' + i + '-' + j + '" style="' + (vbf_vars.mostrar_distancia == 'si_mostrar_distancia' ? 'display: inline-block;' : 'display: none;') + '">...</span>';
                                    }
                html +=     '</div></div></div>';
                html +=     '<div class="vbf-il-fila3">';
                html +=             '<div class="vbf-il-nota-localizacion">';
                                    if (farmacias[j]['nota_localizacion']) {
                                        html += '<div>' + farmacias[j]['nota_localizacion'] + '</div>';
                                    }
                html +=             '</div>';
                html +=     '</div>';
                html +=     '<div class="vbf-il-fila4">';
                html +=             '<div class="vbf-il-cp"><div>' + farmacias[j]['codigo_postal'] + ' - ' + farmacias[j]['municipio'] + '</div></div>';

                                    // Si la farmacia tiene definidas unas coordenadas, se muestra el botón de "Cómo llegar"
                                    if (farmacias[j]['coordenadas'] != null) {
                                        html += '<div class="' + (vbf_cookies ? 'vbf-btn-como-llegar vbf-btn-como-llegar-cookies-act' : 'vbf-btn-como-llegar') + '" data-lat="' + farmacias[j]['coordenadas'][0] + 
                                            '" data-lng="' + farmacias[j]['coordenadas'][1] + '" data-nombre="' + farmacias[j]['nombre'] + 
                                            '" data-direccion="' + (farmacias[j]['direccion'] ? farmacias[j]['direccion'] : '') + 
                                            '" data-telefono="' + (farmacias[j]['telefono'] ? farmacias[j]['telefono'] : '') + '">' + t('como_llegar') + '</div>';
                                    }

                html +=     '</div>';
                html +=     '<div class="vbf-il-fila5">';
                html +=             '<div class="vbf-il-estado" style="background:' + farmacias[j]['estado']['color'] + '">' + farmacias[j]['estado']['nombre'] + '</div>';
                html +=     '</div>';

                html += '</div>';

                index_counter++;
            }
        }
    }

    // Mostrar texto con el número de resultados encontrados
    let texto_resultados = '';

    if (vbf_listado_guardias_activo) {
        if (datos_metadata['numero_farmacias']['abiertas'] == 1) {
            texto_resultados = datos_metadata['numero_farmacias']['abiertas'] + t('farmacia_guardia_abierta');
        } else if (datos_metadata['numero_farmacias']['abiertas'] == 0 || datos_metadata['numero_farmacias']['abiertas'] > 1) {
            texto_resultados = datos_metadata['numero_farmacias']['abiertas'] + t('farmacias_guardia_abiertas');
        }
    } else {
        if (datos_metadata['numero_farmacias']['abiertas'] == 1) {
            texto_resultados = datos_metadata['numero_farmacias']['abiertas'] + t('farmacia_abierta');
        } else if (datos_metadata['numero_farmacias']['abiertas'] == 0 || datos_metadata['numero_farmacias']['abiertas'] > 1) {
            texto_resultados = datos_metadata['numero_farmacias']['abiertas'] + t('farmacias_abiertas');
        }
    }

    if (!(vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas')) {
        if (datos_metadata['paginacion']['totalElementos'] > datos_metadata['numero_farmacias']['abiertas']) {
            jQuery('#vbf-result-text-total').html(t('abiertas_a_lo_largo_del_dia') + '<span>' + datos_metadata['paginacion']['totalElementos'] + '</span>');
        } else if (datos_metadata['paginacion']['totalElementos'] == datos_metadata['numero_farmacias']['abiertas']) {
            jQuery('#vbf-result-text-total').html(t('abiertas_a_lo_largo_del_dia') + '<span>' + datos_metadata['paginacion']['totalElementos'] + '</span>');
        }
    }

    let vbf_texto_resultados_cercanas = 0;
    let vbf_texto_resultados_cercanas_txt = '';
    let vbf_texto_resultados_cercanas_total = 0;
    if (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas') {
        for (let g = 0; g < vbf_vars.limit_cercanas; g++) {
            if (datos['Cercanas'][g] != null) {
                if (datos['Cercanas'][g]['estado']['codigo'] == 'abierta' || datos['Cercanas'][g]['estado']['codigo'] == 'abierta_sin_guardia' || datos['Cercanas'][g]['estado']['codigo'] == 'abierta_guardia_presencial' || datos['Cercanas'][g]['estado']['codigo'] == 'abierta_guardia_localizada') {
                    vbf_texto_resultados_cercanas++;
                }
                vbf_texto_resultados_cercanas_total++;
            }
        }

        if (vbf_listado_guardias_activo) {
            if (vbf_texto_resultados_cercanas == 1) {
                vbf_texto_resultados_cercanas_txt = vbf_texto_resultados_cercanas + t('farmacia_guardia_abierta_cerca_tuya');
            } else if (vbf_texto_resultados_cercanas == 0 || vbf_texto_resultados_cercanas > 1) {
                vbf_texto_resultados_cercanas_txt = vbf_texto_resultados_cercanas + t('farmacias_guardia_abiertas_mas_cerca');
            }
        } else {
            if (vbf_texto_resultados_cercanas == 1) {
                vbf_texto_resultados_cercanas_txt = vbf_texto_resultados_cercanas + t('farmacia_abierta_cerca_tuya');
            } else if (vbf_texto_resultados_cercanas == 0 || vbf_texto_resultados_cercanas > 1) {
                vbf_texto_resultados_cercanas_txt = vbf_texto_resultados_cercanas + t('farmacias_abiertas_mas_cerca');
            }
        }

        if (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas') {
            if (vbf_texto_resultados_cercanas_total > vbf_texto_resultados_cercanas) {
                jQuery('#vbf-result-text-total').html(t('abiertas_a_lo_largo_del_dia') + '<span>' + vbf_texto_resultados_cercanas_total + '</span>');
            }
        }
    }

    jQuery('#vbf-result-text').text((vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas') ? vbf_texto_resultados_cercanas_txt : texto_resultados);

    // Activar o desactivar el switch de Solo farmacias de guardia
    jQuery('#switch_farmacias_guardia').prop('checked', vbf_listado_guardias_activo);
    jQuery('#vbf-loader-guardias-container').css('display', 'none');
    jQuery('#switch_farmacias_guardia').prop("disabled", false);

    jQuery('.vbf-listado-farmacias').append(html);

    jQuery('.vbf-got-location-inner-container').hide();
    jQuery('.vbf-got-location-listado').css('display', 'flex');

    jQuery('#vbf-listado-standby').css('display', 'none');
    jQuery('#vbf-listado-content').show();
    jQuery('#vbf-got-location').show();
    jQuery('#vbf-no-location').hide();
    jQuery('.vbf-navegacion-fecha').show();

    // Botón "Cómo llegar"
    jQuery('.vbf-btn-como-llegar').on('click', function () {
        const coords_farmacia = [
            jQuery(this).data('lat'),
            jQuery(this).data('lng')
        ];

        const datos_farmacia = {
            nombre: jQuery(this).data('nombre'),
            direccion: jQuery(this).data('direccion'),
            telefono: jQuery(this).data('telefono')
        }

        vbf_crear_mapa_farmacia(coords_farmacia, datos_farmacia);

    });

    // Botón "Mostrar detalles"
    jQuery('.vbf-il-nombre-container > i').on('click', function () {
        let index = jQuery(this).data('index');
        vbf_abrir_modal_detalles(index);
    });
}

/*
*   Función que ordena las farmacias de cada estado de forma
*       independiente en función de su distancia de más cercana a
*       más lejana
*
*/
function ordenarFarmaciasPorDistanciaYEstado (datos) {

    for (const grupo of datos) {

        grupo.contenido.sort(
            (a, b) => a.distancia - b.distancia
        );
    }

    return datos;
}

/*
*   Función que redondea el valor de la distancia
*
*/
function formatearDistanciaKm(km) {
    let valor;

    if (km >= 1000) valor = Math.round(km);
    else if (km >= 100) valor = Math.round(km);
    else if (km >= 1) valor = Number(km.toFixed(2));
    else valor = Number(km.toFixed(3));

    return valor.toLocaleString('es-ES', {
        minimumFractionDigits: 0,
        maximumFractionDigits: km < 1 ? 3 : km < 100 ? 2 : 0
    }) + ' km';
}

/*
*   Función que dibuja el listado de municipios
*       en el modal con HTML y lo muestra en el frontend
*
*/
function vbf_dibujar_municipios (data, listado_completo) {
    var datos = data?.data['informacion'];

    jQuery('.vbf-mp-inputsearch').removeAttr('disabled');
    jQuery('.vbf-mp-micro-container').css('pointer-events', 'unset');
    jQuery('.vbf-mp-listado-completo').css('pointer-events', 'unset');
    jQuery('.vbf-mp-loading').css('display', 'none');
    jQuery('.vbf-mp-content-items').empty();
    jQuery('.vbf-mp-escribe').hide();
    jQuery('.vbf-mp-no-resultados').hide();

    if (jQuery(vbf_busqueda_separado_o_junto + '.vbf-mp-inputsearch').val() != '' || listado_completo) {
        if (datos && datos.length > 0) {
            // Listado de municipios
            let html = '';

            for (let i = 0; i < datos.length; i++) {
                html += '<div class="vbf-mp-content-item">';
                html += '<div>';

                // Si tiene código postal, lo muestra también
                if (datos[i]['codigo_postal']) {
                    html += '<span class="vbf-mp-content-item-cp">' + datos[i]['codigo_postal'] + '</span>';
                }

                html += '<span class="vbf-mp-content-item-municipio">' + datos[i]['municipio'] + '</span>';
                html += '</div>';
                html += '</div>';
            }

            jQuery('.vbf-mp-content-items').append(html);
            jQuery('.vbf-mp-content-item').on('click', vbf_busqueda_separado_o_junto_bool ? vbf_mp_click_municipio: vbf_mp_click_municipio_junto);
        } else if (datos.length == 0) {
            jQuery('.vbf-mp-sin-resultados').show();
            jQuery('.vbf-mp-escribe').hide();
        }
    } else {
        jQuery('.vbf-mp-escribe').show();
        jQuery('.vbf-mp-sin-resultados').hide();
    }

}

/*
*   Función que se ejecuta al pulsar sobre un elemento del listado
*       de municipios del modal de filtros de fecha y población juntos
*
*/
function vbf_mp_click_municipio_junto () {
    vbf_cp_busqueda_modal_aux = jQuery(this).children().children('.vbf-mp-content-item-cp').text();
    vbf_municipio_busqueda_modal_aux = jQuery(this).children().children('.vbf-mp-content-item-municipio').text();

    if (vbf_municipio_busqueda_modal_aux != null) {
        vbf_control_click_en_modal_junto = true;
        jQuery('#vbf-mb-boton-aplicar').addClass('vbf-mb-boton-aplicar-activo');
    }

    // Limpia los items del listado de municipios y escribe en el input el que se ha seleccionado
    jQuery('.vbf-mp-content-items').empty();
    jQuery(vbf_busqueda_separado_o_junto + '.vbf-mp-inputsearch').val((vbf_cp_busqueda_modal_aux != '')
        ? vbf_cp_busqueda_modal_aux : vbf_municipio_busqueda_modal_aux);
    jQuery('.vbf-mp-listado-completo i').css('background', 'transparent');
    vbf_listado_municipios_entero_activo = false;
}

/*
*   Función que se ejecuta al pulsar sobre un elemento del listado
*       de municipios para llamar a la función que hace la consulta que
*       saca el listado de farmacias de ese municipio
*
*/
function vbf_mp_click_municipio () {
    var cp = jQuery(this).children().children('.vbf-mp-content-item-cp').text();
    var municipio = jQuery(this).children().children('.vbf-mp-content-item-municipio').text();

    var datos_ubicacion = [
        cp,
        municipio,
    ];

    vbf_cp_global = cp;
    vbf_municipio_global = municipio;

    vbf_cerrar_modal_poblacion();

    // Limpia el listado de farmacias anterior para mostrar el nuevo
    jQuery('#vbf-no-result-text').hide();
    jQuery('.vbf-sin-resultados').hide();
    jQuery('#vbf-result-text').text('');
    jQuery('#vbf-result-text-total').html('');
    jQuery('.vbf-md-fecha').html('');
    jQuery('.vbf-listado-farmacias').empty();
    jQuery('#vbf-listado-standby').css('display', 'flex');
    jQuery('#vbf-listado-content').hide();
    vbf_datos_hoy_global = null;
    vbf_datos_metadata_hoy_global = null;
    vbf_hay_filtro = false;
    jQuery('#vbf-md-open-filter').removeClass('vbf-md-hay-filtros');
    vbf_filtro_cp = '';
    vbf_filtro_municipio = '';

    vbf_es_listado_geo_global = false;

    // Atacar el endpoint de configuraciones para traer las configuraciones pertinentes
    var endpoint = '/configuraciones';
    // Obtener el nonce
    const nonce = vbf_vars.nonce;

    // Hacer la solicitud AJAX
    var body_params = new URLSearchParams({
        action: 'bearer_authentication_with_params',
        nonce: nonce,
        vbf_req_endpoint: endpoint,
        vbf_req_fecha: vbf_fecha_back_global,
        vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
        vbf_req_lang: lang_web_completo,
    });

    fetch(vbf_vars.ajax_url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: body_params,
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Pintar el aviso
            let aviso_texto = data['data']['data'].aviso_texto;
            let aviso_color = data['data']['data'].aviso_color;
            jQuery('#vbf-aviso-farmacias').text(aviso_texto);
            jQuery('#vbf-aviso-farmacias').css('color', aviso_color);

            vbf_do_req_farmacias(false, vbf_fecha_back_global, datos_ubicacion);
        } else {
            vbf_error_config();
        }
    })
    .catch(() => {
        vbf_error_config();
    });
}

/*
*   Función que envía la solicitud AJAX para las farmacias
*
*/
function vbf_do_req_farmacias (fecha_diferente, fecha, datos_ubicacion, fecha_onchange = false) {
    var endpoint = '/farmacias-abiertas';

    // Parámetros
    const param_fecha = fecha;
    const param_cp = (datos_ubicacion && datos_ubicacion[0]) ? datos_ubicacion[0] : null;
    const param_municipio = (datos_ubicacion && datos_ubicacion[1]) ? datos_ubicacion[1] : null;

    // Obtener el nonce
    const nonce = vbf_vars.nonce;

    // Hacer la solicitud AJAX
    if (param_fecha == null && param_cp != null && param_municipio == null) {
        var body_params = new URLSearchParams({
            action: 'bearer_authentication_with_params',
            nonce: nonce,
            vbf_req_endpoint: endpoint,
            vbf_req_cp: param_cp,
            vbf_req_es_listado_geo: vbf_es_listado_geo_global,
            vbf_req_latitud: vbf_lat_usuario_global,
            vbf_req_longitud: vbf_lon_usuario_global,
            vbf_req_solo_guardias: vbf_listado_guardias_activo,
            vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
            vbf_req_lang: lang_web_completo,
        });
    } else if (param_fecha == null && param_cp != null && param_municipio != null) {
        var body_params = new URLSearchParams({
            action: 'bearer_authentication_with_params',
            nonce: nonce,
            vbf_req_endpoint: endpoint,
            vbf_req_cp: param_cp,
            vbf_req_municipio: param_municipio,
            vbf_req_es_listado_geo: vbf_es_listado_geo_global,
            vbf_req_latitud: vbf_lat_usuario_global,
            vbf_req_longitud: vbf_lon_usuario_global,
            vbf_req_solo_guardias: vbf_listado_guardias_activo,
            vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
            vbf_req_lang: lang_web_completo,
        });
    } else if (param_fecha == null && param_cp == null && param_municipio != null) {
        var body_params = new URLSearchParams({
            action: 'bearer_authentication_with_params',
            nonce: nonce,
            vbf_req_endpoint: endpoint,
            vbf_req_municipio: param_municipio,
            vbf_req_es_listado_geo: vbf_es_listado_geo_global,
            vbf_req_latitud: vbf_lat_usuario_global,
            vbf_req_longitud: vbf_lon_usuario_global,
            vbf_req_solo_guardias: vbf_listado_guardias_activo,
            vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
            vbf_req_lang: lang_web_completo,
        });
    } else if (param_fecha != null && param_cp == null && param_municipio != null) {
        var body_params = new URLSearchParams({
            action: 'bearer_authentication_with_params',
            nonce: nonce,
            vbf_req_endpoint: endpoint,
            vbf_req_fecha: param_fecha,
            vbf_req_municipio: param_municipio,
            vbf_req_es_listado_geo: vbf_es_listado_geo_global,
            vbf_req_latitud: vbf_lat_usuario_global,
            vbf_req_longitud: vbf_lon_usuario_global,
            vbf_req_solo_guardias: vbf_listado_guardias_activo,
            vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
            vbf_req_lang: lang_web_completo,
        });
    } else {
        var body_params = new URLSearchParams({
            action: 'bearer_authentication_with_params',
            nonce: nonce,
            vbf_req_endpoint: endpoint,
            vbf_req_fecha: param_fecha,
            vbf_req_cp: param_cp,
            vbf_req_municipio: param_municipio,
            vbf_req_es_listado_geo: vbf_es_listado_geo_global,
            vbf_req_latitud: vbf_lat_usuario_global,
            vbf_req_longitud: vbf_lon_usuario_global,
            vbf_req_solo_guardias: vbf_listado_guardias_activo,
            vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
            vbf_req_lang: lang_web_completo,
        });
    }

    // Si es el listado inicial de geolocalización, no mostrar el botón de Filtrar
    if (vbf_es_listado_geo_global) {
        jQuery('.vbf-md-filter-btns').hide();
    } else {
        jQuery('.vbf-md-filter-btns').show();
    }

    fetch(vbf_vars.ajax_url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: body_params
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Llamada a la función que dibuja el listado con los datos obtenidos
            vbf_dibujar_listado(fecha_diferente, fecha_onchange, data.data);
        } else {
            vbf_error_config();
        }
    })
    .catch(() => {
        vbf_error_config();
    });
}

/*
*   Función que envía la solicitud AJAX para los municipios
*
*/
function vbf_do_req_municipios (signal, es_filtro, search_text, estilo = 'M002') {
    var endpoint = '/municipios';
    // Obtener el nonce
    const nonce = vbf_vars.nonce;

    // Hacer la solicitud AJAX
    var body_params = new URLSearchParams({
        action: 'bearer_authentication_with_params',
        nonce: nonce,
        vbf_req_endpoint: endpoint,
        vbf_req_b: search_text,
        vbf_req_estilo: estilo
    });

    if (signal != null) {
        fetch(vbf_vars.ajax_url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: body_params,
            signal
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Llamada a la función que dibuja el listado con los datos obtenidos
                if (es_filtro) {
                    vbf_rellenar_modal_filtros(data.data);
                } else {
                    vbf_dibujar_municipios(data.data, false);
                }
            } else {
                vbf_error_config();
            }
        })
        .catch(err => {
            if (err.name !== 'AbortError') {
                vbf_error_config();
            }
        });
    } else {
        fetch(vbf_vars.ajax_url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: body_params
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Llamada a la función que dibuja el listado con los datos obtenidos
                if (es_filtro) {
                    vbf_rellenar_modal_filtros(data.data);
                } else {
                    vbf_dibujar_municipios(data.data, false);
                }
            } else {
                vbf_error_config();
            }
        })
        .catch(err => {
            if (err.name !== 'AbortError') {
                vbf_error_config();
            }
        });
    }
}

/*
*   Función que abre el modal con las poblaciones
*
*/
jQuery('.vbf-abrir-modal-poblacion').on('click', function () {
    vbf_busqueda_separado_o_junto_bool ? vbf_abrir_modal_poblacion() : vbf_abrir_modal_busqueda();
});
function vbf_abrir_modal_poblacion () {
    jQuery('.vbf-mp-escribe').show();
    jQuery('.vbf-mp-sin-resultados').hide();

    jQuery('.vbf-mp-inputsearch').removeAttr('disabled');
    jQuery('.vbf-mp-micro-container').css('pointer-events', 'unset');
    jQuery('.vbf-mp-listado-completo').css('pointer-events', 'unset');

    jQuery('body').addClass('vbf-ocultar-scroll');
    jQuery('.vbf-modal-poblacion-container').css('display', 'flex');

    setTimeout( () => {
        jQuery('.vbf-modal-poblacion-container').css('opacity', '1');
        jQuery('.vbf-modal-poblacion').css('transform', 'scale(1)');
        jQuery('.vbf-md-cambiar-dropdown').removeClass('vbf-md-cambiar-dropdown-active');
    }, 10);
}

/*
*   Función que abre el modal de búsqueda
*
*/
jQuery('#vbf-md-open-busqueda').on('click', vbf_abrir_modal_busqueda);
function vbf_abrir_modal_busqueda () {
    jQuery('.vbf-mp-escribe').show();
    jQuery('.vbf-mp-sin-resultados').hide();

    jQuery('.vbf-mp-inputsearch').removeAttr('disabled');
    jQuery('.vbf-mp-micro-container').css('pointer-events', 'unset');
    jQuery('.vbf-mp-listado-completo').css('pointer-events', 'unset');

    jQuery('body').addClass('vbf-ocultar-scroll');
    jQuery('.vbf-modal-busqueda-container').css('display', 'flex');

    let partes_fecha = vbf_fecha_busqueda_modal.split('-');
    let fecha_d_mm_aaaa = partes_fecha[2] + '/' + partes_fecha[1] + '/' + partes_fecha[0];
    jQuery('.vbf-mb-inputdate').val(fecha_d_mm_aaaa);

    let cp_o_municipio_seleccionado = vbf_cp_busqueda_modal ? vbf_cp_busqueda_modal : vbf_municipio_busqueda_modal;
    jQuery(vbf_busqueda_separado_o_junto + '.vbf-mp-inputsearch').val(cp_o_municipio_seleccionado);

    if (cp_o_municipio_seleccionado) {
        jQuery('.vbf-mp-escribe').hide();
    }

    if (vbf_municipio_busqueda_modal) {
        jQuery('#vbf-mb-boton-aplicar').addClass('vbf-mb-boton-aplicar-activo');
    }

    setTimeout( () => {
        jQuery('.vbf-modal-busqueda-container').css('opacity', '1');
        jQuery('.vbf-modal-busqueda').css('transform', 'scale(1)');
    }, 10);
}

/*
*   Función que limpia el string y elimina los
*       espacios al principio y al final, las comas,
*       los paréntesis y las tildes del buscador de municipios
*
*/
function vbf_limpiar_cadena (str) {
    str = str.normalize("NFD").replace(/[\u0300-\u036f]/g, '');
    str = str.replace(/[\(\),]/g, '').toLowerCase().trim();
    return str;
}

/*
*   Función que abre el modal del datepicker dentro del modal
*       de los filtros de fecha y población juntos
*
*/
jQuery('.vbf-mb-inputdate').on('click', vbf_abrir_mini_modal_datepicker);
function vbf_abrir_mini_modal_datepicker () {
    jQuery('.vbf-mb-datepicker-container').toggleClass('vbf-mb-datepicker-container-active');
}

/*
*   Cerrar el mini modal del datepicker del modal de filtros de
*       fecha y población juntos siempre que se pulse fuera del mismo
*
*/
jQuery(document).click(function (event) {
    if (!jQuery(event.target).closest('.vbf-mb-datepicker-container, .vbf-mb-inputdate').length) {
        jQuery('.vbf-mb-datepicker-container').removeClass('vbf-mb-datepicker-container-active');
    }
});

/*
*   Función para cuando se pulsa el botón de Aplicar en el modal
*       de fecha y población juntos
*
*/
jQuery('#vbf-mb-boton-aplicar').on('click', vbf_aplicar_modal_junto);
function vbf_aplicar_modal_junto () {
    vbf_fecha_busqueda_modal = vbf_fecha_busqueda_modal_aux;
    vbf_cp_busqueda_modal = vbf_cp_busqueda_modal_aux;
    vbf_municipio_busqueda_modal = vbf_municipio_busqueda_modal_aux;

    if (vbf_primera_vez_fecha_cambiada && (vbf_fecha_actual() != vbf_fecha_busqueda_modal)) {
        vbf_fecha_cambiada = true;
        vbf_primera_vez_fecha_cambiada = false;
    }

    if (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas' && vbf_municipio_busqueda_modal == null) {
        vbf_fecha_onchange(vbf_fecha_busqueda_modal, true, true);
    } else {
        vbf_fecha_onchange(vbf_fecha_busqueda_modal, true);
    }
}

/*
*   Buscador en tiempo real para el listado
*       de municipios del modal
*
*/
jQuery('.vbf-mp-inputsearch').on('input', function () {
    let txt = jQuery(this).val();

    jQuery('.vbf-mp-listado-completo i').css('background', 'transparent');

    vbf_listado_municipios_entero_activo = false;

    clearTimeout(to);
    if (controller) controller.abort();

    // Si nos encontramos en el modal con los filtros juntos, deshabilitamos el botón de aplicar cuando se escribe para
    // que haya que volver a seleccionar un elemento del listado de municipios
    if (!vbf_busqueda_separado_o_junto_bool) {
        if (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas') {
            vbf_municipio_busqueda_modal_aux = null;
        }

        if (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas' && (vbf_fecha_busqueda_modal_aux == vbf_fecha_busqueda_modal) && vbf_municipio_busqueda_modal_aux == null) {
            jQuery('#vbf-mb-boton-aplicar').removeClass('vbf-mb-boton-aplicar-activo');
        } else if (!vbf_es_listado_geo_global) {
            vbf_control_click_en_modal_junto = false;
            jQuery('#vbf-mb-boton-aplicar').removeClass('vbf-mb-boton-aplicar-activo');
        }
    }

    // Si hay menos de 3 caracteres, limpiamos vista y salimos
    if (txt.length < 3) {
        jQuery('.vbf-mp-content-items').empty();
        jQuery('.vbf-mp-loading').hide();
        jQuery('.vbf-mp-escribe').show();
        jQuery('.vbf-mp-sin-resultados').hide();
        jQuery('.vbf-mp-listado-completo').css('pointer-events', 'unset');
        jQuery('.vbf-mp-micro-container').css('pointer-events', 'unset');
        return;
    }

    jQuery('.vbf-mp-listado-completo').css('pointer-events', 'none');
    jQuery('.vbf-mp-micro-container').css('pointer-events', 'none');

    to = setTimeout(function () {
        controller = new AbortController();
        let search_text = vbf_limpiar_cadena(txt);

        let estilo = '';
        if (Number(search_text) > 0) {
            estilo = 'M001';
        } else {
            estilo = 'M002';
        }

        jQuery('.vbf-mp-escribe').hide();
        jQuery('.vbf-mp-sin-resultados').hide();
        jQuery('.vbf-mp-loading').css('display', 'flex');
        jQuery('.vbf-mp-content-items').empty();

        vbf_do_req_municipios(controller.signal, false, search_text, estilo);
    }, 300);
});

/*
*   Función que cierra el modal con las poblaciones
*
*/
jQuery('.vbf-mp-close').on('click', vbf_cerrar_modal_poblacion);
function vbf_cerrar_modal_poblacion () {
    jQuery('.vbf-modal-poblacion-container').css('opacity', '0');
    jQuery('.vbf-modal-poblacion').css('transform', 'scale(.8)');
    jQuery('.vbf-mp-overlay').show();

    setTimeout( () => {
        if (voz_recognition) {
            voz_recognition.stop();
        }
        jQuery('.vbf-mp-micro-container i').show();
        jQuery('.vbf-mp-micro-container svg').hide();
        voz_listening = false;

        if (vbf_municipios_abort_controller) {
            vbf_municipios_abort_controller.abort();
            vbf_municipios_abort_controller = null;
        }

        jQuery('body').removeClass('vbf-ocultar-scroll');
        jQuery('.vbf-modal-poblacion-container').css('display', 'none');
        jQuery('.vbf-mp-overlay').hide();

        jQuery('.vbf-mp-loading').css('display', 'none');
        jQuery(vbf_busqueda_separado_o_junto + '.vbf-mp-inputsearch').val('');
        jQuery('.vbf-mp-content-items').empty();

        jQuery('.vbf-mp-listado-completo i').css('background', 'transparent');

        vbf_listado_municipios_entero_activo = false;
    }, 300);
}

/*
*   Función que cierra el modal de búsqueda
*
*/
jQuery('.vbf-mb-close').on('click', vbf_cerrar_modal_busqueda);
function vbf_cerrar_modal_busqueda () {
    jQuery('.vbf-modal-busqueda-container').css('opacity', '0');
    jQuery('.vbf-modal-busqueda').css('transform', 'scale(.8)');
    jQuery('.vbf-mb-overlay').show();

    setTimeout( () => {
        if (voz_recognition) {
            voz_recognition.stop();
        }
        jQuery('.vbf-mp-micro-container i').show();
        jQuery('.vbf-mp-micro-container svg').hide();
        voz_listening = false;

        if (vbf_municipios_abort_controller) {
            vbf_municipios_abort_controller.abort();
            vbf_municipios_abort_controller = null;
        }

        jQuery('body').removeClass('vbf-ocultar-scroll');
        jQuery('.vbf-modal-busqueda-container').css('display', 'none');
        jQuery('.vbf-mb-overlay').hide();

        vbf_municipio_busqueda_modal_aux = vbf_municipio_busqueda_modal;
        vbf_fecha_busqueda_modal_aux = vbf_fecha_busqueda_modal;
        vbf_cp_busqueda_modal_aux = vbf_cp_busqueda_modal;

        jQuery('.vbf-mp-loading').css('display', 'none');
        jQuery(vbf_busqueda_separado_o_junto + '.vbf-mp-inputsearch').val('');
        jQuery('.vbf-mp-content-items').empty();

        jQuery('.vbf-mp-listado-completo i').css('background', 'transparent');

        jQuery('#vbf-mb-boton-aplicar').removeClass('vbf-mb-boton-aplicar-activo');

        vbf_listado_municipios_entero_activo = false;

        vbf_fp_calendario_junto.setDate(vbf_fecha_busqueda_modal);
    }, 300);
}

/*
*   Función que carga el listado completo de municipios
*       de la provincia en el modal de poblaciones
*
*/
jQuery('.vbf-mp-listado-completo').on('click', vbf_cargar_listado_municipios_entero);
function vbf_cargar_listado_municipios_entero () {

    if (!vbf_listado_municipios_entero_activo) {

        vbf_municipios_abort_controller = new AbortController();

        jQuery('#vbf-mb-boton-aplicar').removeClass('vbf-mb-boton-aplicar-activo');
        jQuery(vbf_busqueda_separado_o_junto + '.vbf-mp-inputsearch').val('');
        jQuery('.vbf-mp-inputsearch').attr('disabled', 'true');
        jQuery('.vbf-mp-micro-container').css('pointer-events', 'none');
        jQuery('.vbf-mp-listado-completo').css('pointer-events', 'none');
        jQuery('.vbf-mp-escribe').hide();
        jQuery('.vbf-mp-sin-resultados').hide();
        jQuery('.vbf-mp-loading').css('display', 'flex');
        jQuery('.vbf-mp-content-items').empty();
        jQuery('.vbf-mp-listado-completo i').css('background', 'lightblue');

        var endpoint = '/municipios';
        // Obtener el nonce
        const nonce = vbf_vars.nonce;
        // Hacer la solicitud AJAX
        var body_params = new URLSearchParams({
            action: 'bearer_authentication_with_params',
            nonce: nonce,
            vbf_req_endpoint: endpoint
        });

        fetch(vbf_vars.ajax_url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: body_params,
            signal: vbf_municipios_abort_controller.signal
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Llamada a la función que dibuja el listado con los datos obtenidos
                vbf_dibujar_municipios(data.data, true);
            } else {
                vbf_error_config();
            }
        })
        .catch(err => {
            if (err.name !== 'AbortError') {
                vbf_error_config();
            }
        });
    } else {
        jQuery('.vbf-mp-content-items').empty();
        jQuery('.vbf-mp-escribe').show();
        jQuery('.vbf-mp-sin-resultados').hide();
        jQuery('.vbf-mp-listado-completo i').css('background', 'transparent');
    }

    vbf_listado_municipios_entero_activo = !vbf_listado_municipios_entero_activo;
}

/*
*   Función que abre el modal del datepicker
*
*/
jQuery('#vbf-md-open-fecha').on('click', vbf_abrir_modal_datepicker);
function vbf_abrir_modal_datepicker () {
    jQuery('body').addClass('vbf-ocultar-scroll');
    jQuery('#vbf-modal-datepicker').css('display', 'flex');

    setTimeout( () => {
        jQuery('#vbf-modal-datepicker').css('opacity', '1');
        jQuery('.vbf-md-inner').css('transform', 'scale(1)');
        jQuery('.vbf-md-cambiar-dropdown').removeClass('vbf-md-cambiar-dropdown-active');
    }, 10);
}

/*
*   Función que cierra el modal del datepicker
*
*/
jQuery('.vbf-md-close').on('click', vbf_cerrar_modal_datepicker);
function vbf_cerrar_modal_datepicker () {
    jQuery('#vbf-modal-datepicker').css('opacity', '0');
    jQuery('.vbf-md-inner').css('transform', 'scale(.8)');
    jQuery('.vbf-md-overlay').show();

    setTimeout( () => {
        jQuery('body').removeClass('vbf-ocultar-scroll');
        jQuery('#vbf-modal-datepicker').css('display', 'none');
        jQuery('.vbf-md-overlay').hide();
    }, 300);
}

/*
*   Inicialización de Flatpickr dentro del modal
*
*/
const vbf_fp_calendario = flatpickr("#vbf-datepicker", {
    inline: true,
    minDate: 'today',
    defaultDate: 'today',
    locale: localesFlatpickr[lang_web] || flatpickr.l10ns.es,
    onChange: function (selectedDates, dateStr, instance) {
        if (vbf_primera_vez_fecha_cambiada && (vbf_fecha_actual() != dateStr)) {
            vbf_fecha_cambiada = true;
            vbf_primera_vez_fecha_cambiada = false;
        }
        vbf_fecha_onchange(dateStr, false);
    }
});

/*
*   Inicialización de Flatpickr dentro del modal de los
*       filtros de fecha y población juntos
*
*/
const vbf_fp_calendario_junto = flatpickr("#vbf-datepicker-junto", {
    inline: true,
    minDate: 'today',
    defaultDate: 'today',
    locale: localesFlatpickr[lang_web] || flatpickr.l10ns.es,
    onChange: function (selectedDates, dateStr, instance) {
        vbf_fecha_busqueda_modal_aux = dateStr;
        let partes_fecha = vbf_fecha_busqueda_modal_aux.split('-');
        let fecha_d_mm_aaaa = partes_fecha[2] + '/' + partes_fecha[1] + '/' + partes_fecha[0];

        jQuery('.vbf-mb-inputdate').val(fecha_d_mm_aaaa);

        if ((vbf_municipio_busqueda_modal || (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas')) && vbf_control_click_en_modal_junto) {
            jQuery('#vbf-mb-boton-aplicar').addClass('vbf-mb-boton-aplicar-activo');
        }

        if (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas' && vbf_fecha_busqueda_modal_aux == vbf_fecha_busqueda_modal && vbf_municipio_busqueda_modal_aux == null) {
            jQuery('#vbf-mb-boton-aplicar').removeClass('vbf-mb-boton-aplicar-activo');
        }

        // Cerrar mini modal del datepicker
        jQuery('.vbf-mb-datepicker-container').removeClass('vbf-mb-datepicker-container-active');
    }
});

/*
*   Función que obtiene si la fecha seleccionada en el
*       datepicker es hoy, mañana, pasado mañana o cualquier
*       otra fecha
*
*/
function vbf_fecha_onchange (dateStr, es_modal_junto, cambio_fecha_mas_cercanas = false) {
    var d = new Date();
    // Fecha actual
    var fecha_hoy = new Date(d.getFullYear(), d.getMonth(), d.getDate());

    // Fecha de mañana
    var fecha_manana = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

    // Fecha de pasado mañana
    var fecha_pasado = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 2);

    // Fecha seleccionada
    var fecha_seleccionada = dateStr.split('-');
    fecha_seleccionada[1] = fecha_seleccionada[1] - 1;

    if (fecha_hoy.getFullYear() == fecha_seleccionada[0] && fecha_hoy.getMonth() == fecha_seleccionada[1] && fecha_hoy.getDate() == fecha_seleccionada[2]) {
        // Si la fecha seleccionada es la de hoy
        vbf_fecha_global = t('hoy');
        if (es_modal_junto) {
            actualizar_listado_modal_junto(t('hoy'), cambio_fecha_mas_cercanas);
        } else {
            vbf_fecha_back_global = dateStr;
            vbf_actualizar_listado_nueva_fecha(t('hoy'), dateStr, true);
        }

    } else if (fecha_manana.getFullYear() == fecha_seleccionada[0] && fecha_manana.getMonth() == fecha_seleccionada[1] && fecha_manana.getDate() == fecha_seleccionada[2]) {
        // Si la fecha seleccionada es la de mañana
        vbf_fecha_global = t('manana');

        if (es_modal_junto) {
            actualizar_listado_modal_junto(t('manana'), cambio_fecha_mas_cercanas);
        } else {
            vbf_fecha_back_global = dateStr;
            vbf_actualizar_listado_nueva_fecha(t('manana'), dateStr);
        }

    } else if (fecha_pasado.getFullYear() == fecha_seleccionada[0] && fecha_pasado.getMonth() == fecha_seleccionada[1] && fecha_pasado.getDate() == fecha_seleccionada[2]) {
        // Si la fecha seleccionada es la de pasado mañana
        vbf_fecha_global = t('pasado_manana');

        if (es_modal_junto) {
            actualizar_listado_modal_junto(t('pasado_manana'), cambio_fecha_mas_cercanas);
        } else {
            vbf_fecha_back_global = dateStr;
            vbf_actualizar_listado_nueva_fecha(t('pasado_manana'), dateStr);
        }

    } else {
        // Si la fecha seleccionada es cualquiera que no sea ni hoy, ni mañana ni pasado mañana
        var meses = t('meses');
        var fecha_front = fecha_seleccionada[2] + t('de') + meses[fecha_seleccionada[1]] + t('de') + fecha_seleccionada[0];
        vbf_fecha_global = fecha_front;

        if (es_modal_junto) {
            actualizar_listado_modal_junto(fecha_front, cambio_fecha_mas_cercanas);
        } else {
            vbf_fecha_back_global = dateStr;
            vbf_actualizar_listado_nueva_fecha(fecha_front, dateStr);
        }

    }
}

/*
*   Función que actualiza el listado con el nuevo listado
*       (viene del modal de filtros de fecha y población juntos)
*
*/
function actualizar_listado_modal_junto (fecha_front, cambio_fecha_mas_cercanas) {
    if (cambio_fecha_mas_cercanas) {
        vbf_cerrar_modal_busqueda();

        vbf_fecha_back_global = (vbf_fecha_busqueda_modal == vbf_fecha_actual()) ? null : vbf_fecha_busqueda_modal;

        let datos_ubicacion = [
            vbf_cp_global,
            vbf_municipio_global
        ];

        // Limpia el listado de farmacias anterior para mostrar el nuevo
        jQuery('#vbf-no-result-text').hide();
        jQuery('.vbf-sin-resultados').hide();
        jQuery('#vbf-result-text').text('');
        jQuery('#vbf-result-text-total').html('');
        jQuery('.vbf-md-fecha').html('');
        jQuery('.vbf-listado-farmacias').empty();
        jQuery('#vbf-listado-standby').css('display', 'flex');
        jQuery('#vbf-listado-content').hide();

        let contenidoFecha = fecha_front + t('farmacias_mas_cercanas');
        jQuery('.vbf-md-fecha').html(contenidoFecha);

        // Atacar el endpoint de configuraciones para traer las configuraciones pertinentes
        var endpoint = '/configuraciones';
        // Obtener el nonce
        const nonce = vbf_vars.nonce;

        // Hacer la solicitud AJAX
        if (vbf_fecha_back_global) {
            var body_params = new URLSearchParams({
                action: 'bearer_authentication_with_params',
                nonce: nonce,
                vbf_req_endpoint: endpoint,
                vbf_req_fecha: vbf_fecha_back_global,
                vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
                vbf_req_lang: lang_web_completo,
            });
        } else {
            var body_params = new URLSearchParams({
                action: 'bearer_authentication_with_params',
                nonce: nonce,
                vbf_req_endpoint: endpoint,
                vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
                vbf_req_lang: lang_web_completo,
            });
        }

        fetch(vbf_vars.ajax_url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: body_params,
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Pintar el aviso
                let aviso_texto = data['data']['data'].aviso_texto;
                let aviso_color = data['data']['data'].aviso_color;
                jQuery('#vbf-aviso-farmacias').text(aviso_texto);
                jQuery('#vbf-aviso-farmacias').css('color', aviso_color);

                if (!vbf_fecha_back_global) {
                    vbf_do_req_farmacias(false, null, datos_ubicacion);
                } else {
                    vbf_do_req_farmacias(true, vbf_fecha_back_global, datos_ubicacion, true);
                }
            } else {
                vbf_error_config();
            }
        })
        .catch(() => {
            vbf_error_config();
        });
    } else {
        vbf_cp_global = vbf_cp_busqueda_modal;
        vbf_municipio_global = vbf_municipio_busqueda_modal;
        vbf_fecha_back_global = (vbf_fecha_busqueda_modal == vbf_fecha_actual()) ? null : vbf_fecha_busqueda_modal;

        if (!((vbf_filtro_municipio == vbf_municipio_global) ? true : false)) {
            vbf_hay_filtro = false;
            jQuery('#vbf-md-open-filter').removeClass('vbf-md-hay-filtros');
            vbf_filtro_cp = '';
            vbf_filtro_municipio = '';
        }

        let datos_ubicacion = [];
        if (vbf_hay_filtro) {
            datos_ubicacion = [
                vbf_filtro_cp,
                vbf_filtro_municipio,
            ];
        } else {
            datos_ubicacion = [
                vbf_cp_busqueda_modal,
                vbf_municipio_busqueda_modal,
            ];
        }

        vbf_cerrar_modal_busqueda();

        // Limpia el listado de farmacias anterior para mostrar el nuevo
        jQuery('#vbf-no-result-text').hide();
        jQuery('.vbf-sin-resultados').hide();
        jQuery('#vbf-result-text').text('');
        jQuery('#vbf-result-text-total').html('');
        jQuery('.vbf-md-fecha').html('');
        jQuery('.vbf-listado-farmacias').empty();
        jQuery('#vbf-listado-standby').css('display', 'flex');
        jQuery('#vbf-listado-content').hide();
        vbf_datos_hoy_global = null;
        vbf_datos_metadata_hoy_global = null;

        vbf_es_listado_geo_global = false;

        if (vbf_hay_filtro) {
            if (vbf_filtro_cp == vbf_cp_global) {
                jQuery('.vbf-md-fecha').html(fecha_front + t('en') + '<span>' + vbf_filtro_cp + ' - ' + vbf_filtro_municipio + '</span>');
            } else {
                jQuery('.vbf-md-fecha').html(fecha_front + t('en') + '<span>' + vbf_filtro_municipio + ' - ' + vbf_filtro_cp + '</span>');
            }
        } else {
            if ((!vbf_es_listado_geo_global && vbf_cp_global == '') || (vbf_es_listado_geo_global && vbf_vars.filtrar_listado_inicial_por == 'sin_cp')) {
                jQuery('.vbf-md-fecha').html(fecha_front + t('en') + '<span>' + vbf_municipio_global + '</span>');
            } else if ((!vbf_es_listado_geo_global && vbf_cp_global != '') || (vbf_es_listado_geo_global && vbf_vars.filtrar_listado_inicial_por == 'con_cp')) {
                let contenidoFecha = '';
                if (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas') {
                    contenidoFecha = fecha_front + t('farmacias_mas_cercanas');
                } else {
                    
                    contenidoFecha = fecha_front + t('en') + '<span>' + vbf_cp_global + ' - ' + vbf_municipio_global + '</span>';
                }
                jQuery('.vbf-md-fecha').html(contenidoFecha);
            }
        }

        // Atacar el endpoint de configuraciones para traer las configuraciones pertinentes
        var endpoint = '/configuraciones';
        // Obtener el nonce
        const nonce = vbf_vars.nonce;

        // Hacer la solicitud AJAX
        if (vbf_fecha_back_global) {
            var body_params = new URLSearchParams({
                action: 'bearer_authentication_with_params',
                nonce: nonce,
                vbf_req_endpoint: endpoint,
                vbf_req_fecha: vbf_fecha_back_global,
                vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
                vbf_req_lang: lang_web_completo,
            });
        } else {
            var body_params = new URLSearchParams({
                action: 'bearer_authentication_with_params',
                nonce: nonce,
                vbf_req_endpoint: endpoint,
                vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
                vbf_req_lang: lang_web_completo,
            });
        }

        fetch(vbf_vars.ajax_url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: body_params,
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Pintar el aviso
                let aviso_texto = data['data']['data'].aviso_texto;
                let aviso_color = data['data']['data'].aviso_color;
                jQuery('#vbf-aviso-farmacias').text(aviso_texto);
                jQuery('#vbf-aviso-farmacias').css('color', aviso_color);

                if (!vbf_fecha_back_global) {
                    vbf_do_req_farmacias(false, null, datos_ubicacion);
                } else {
                    vbf_do_req_farmacias(true, vbf_fecha_back_global, datos_ubicacion);
                }

            } else {
                vbf_error_config();
            }
        })
        .catch(() => {
            vbf_error_config();
        });
    }
}

/*
*   Función que llama al método para actualizar
*       el listado de farmacias con la nueva fecha
*       seleccionada en el datepicker
*
*/
function vbf_actualizar_listado_nueva_fecha (fecha_front, fecha_back, es_hoy = false) {
    if (vbf_hay_filtro) {
        if (vbf_filtro_cp == vbf_cp_global) {
            jQuery('.vbf-md-fecha').html(fecha_front + t('en') + '<span>' + vbf_filtro_cp + ' - ' + vbf_filtro_municipio + '</span>');
        } else {
            jQuery('.vbf-md-fecha').html(fecha_front + t('en') + '<span>' + vbf_filtro_municipio + ' - ' + vbf_filtro_cp + '</span>');
        }
    } else {
        if ((!vbf_es_listado_geo_global && vbf_cp_global == '') || (vbf_es_listado_geo_global && vbf_vars.filtrar_listado_inicial_por == 'sin_cp')) {
            jQuery('.vbf-md-fecha').html(fecha_front + t('en') + '<span>' + vbf_municipio_global + '</span>');
        } else if ((!vbf_es_listado_geo_global && vbf_cp_global != '') || (vbf_es_listado_geo_global && vbf_vars.filtrar_listado_inicial_por == 'con_cp')) {
            let contenidoFecha = '';
            if (vbf_es_listado_geo_global && vbf_vars.mostrar_cercanas == 'mas_cercanas') {
                contenidoFecha = fecha_front + t('farmacias_mas_cercanas');
            } else {
                contenidoFecha = fecha_front + t('en') + '<span>' + vbf_cp_global + ' - ' + vbf_municipio_global + '</span>';
            }
            jQuery('.vbf-md-fecha').html(contenidoFecha);
        }
    }

    vbf_cerrar_modal_datepicker();

    let datos_ubicacion = [];
    if (vbf_hay_filtro) {
        datos_ubicacion = [
            vbf_filtro_cp,
            vbf_filtro_municipio,
        ];
    } else {
        datos_ubicacion = [
            vbf_cp_global,
            vbf_municipio_global,
        ];
    }

    // Limpia el listado de farmacias anterior para mostrar el nuevo
    jQuery('#vbf-no-result-text').hide();
    jQuery('.vbf-sin-resultados').hide();
    jQuery('#vbf-result-text').text('');
    jQuery('#vbf-result-text-total').html('');
    jQuery('.vbf-listado-farmacias').empty();
    jQuery('#vbf-listado-standby').css('display', 'flex');
    jQuery('#vbf-listado-content').hide();

    if (es_hoy) {
        // Atacar el endpoint de configuraciones para traer las configuraciones pertinentes
        var endpoint = '/configuraciones';
        // Obtener el nonce
        const nonce = vbf_vars.nonce;

        // Hacer la solicitud AJAX
        var body_params = new URLSearchParams({
            action: 'bearer_authentication_with_params',
            nonce: nonce,
            vbf_req_endpoint: endpoint,
            vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
            vbf_req_lang: lang_web_completo,
        });

        fetch(vbf_vars.ajax_url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: body_params,
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Pintar el aviso
                let aviso_texto = data['data']['data'].aviso_texto;
                let aviso_color = data['data']['data'].aviso_color;
                jQuery('#vbf-aviso-farmacias').text(aviso_texto);
                jQuery('#vbf-aviso-farmacias').css('color', aviso_color);

                vbf_do_req_farmacias(true, null, datos_ubicacion);
            } else {
                vbf_error_config();
            }
        })
        .catch(() => {
            vbf_error_config();
        });
    } else {
        // Atacar el endpoint de configuraciones para traer las configuraciones pertinentes
        var endpoint = '/configuraciones';
        // Obtener el nonce
        const nonce = vbf_vars.nonce;

        // Hacer la solicitud AJAX
        var body_params = new URLSearchParams({
            action: 'bearer_authentication_with_params',
            nonce: nonce,
            vbf_req_endpoint: endpoint,
            vbf_req_fecha: fecha_back,
            vbf_req_aplica_filtro_fecha: vbf_fecha_cambiada,
            vbf_req_lang: lang_web_completo,
        });

        fetch(vbf_vars.ajax_url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: body_params,
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Pintar el aviso
                let aviso_texto = data['data']['data'].aviso_texto;
                let aviso_color = data['data']['data'].aviso_color;
                jQuery('#vbf-aviso-farmacias').text(aviso_texto);
                jQuery('#vbf-aviso-farmacias').css('color', aviso_color);

                vbf_do_req_farmacias(true, fecha_back, datos_ubicacion, true);
            } else {
                vbf_error_config();
            }
        })
        .catch(() => {
            vbf_error_config();
        });
    }
}

/*
*   Función que crea el mapa cuando se pulsa
*       el botón de "Cómo llegar"
*
*/
function vbf_crear_mapa_farmacia (coords_farmacia, datos_farmacia) {
    jQuery('.vbf-global-overlay').css('display', 'flex');
    jQuery('body').addClass('vbf-ocultar-scroll');

    let posicion_destino = {
        lat: coords_farmacia[0],
        lng: coords_farmacia[1]
    };

    jQuery('.vbf-mm-titulo').text(datos_farmacia['nombre']);
    if (datos_farmacia['direccion']) {
        jQuery('.vbf-mm-direccion').html('<span>' + t('direccion') + '</span>' + datos_farmacia['direccion']);
    }
    if (datos_farmacia['telefono']) {
        jQuery('.vbf-mm-telefono').html('<span>' + t('telefono') + '</span>' + vbf_separar_num_telefono(datos_farmacia['telefono']));
    }

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function (position) {

            let vbf_mapa_con_ruta = new google.maps.Map(document.getElementById('vbf-mapa-farmacia-con-ruta'), {
                center: {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                },
                zoom: 16,
                mapId: 'DEMO_MAP_ID'
            });

            const posicion_usuario = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };

            const faPin = new google.maps.marker.PinElement({
                glyphSrc: vbf_vars.ruta_plugin + '/frontend/img/user-fill.svg',
                glyphColor: '#111',
                background: '#FFD514',
                borderColor: '#ff8300',
            });

            // Marcador del usuario
            const marcador_usuario = new google.maps.marker.AdvancedMarkerElement({
                position: posicion_usuario,
                map: vbf_mapa_con_ruta,
                content: faPin,
                title: t('tu_ubicacion')
            });

            // Marcador para el destino
            const marcador_destino = new google.maps.marker.AdvancedMarkerElement({
                position: posicion_destino,
                map: vbf_mapa_con_ruta,
                title: t('destino')
            });

            let directionsRenderer = new google.maps.DirectionsRenderer();

            vbf_crear_ruta_mapa(directionsRenderer, vbf_mapa_con_ruta, posicion_usuario, posicion_destino);

            jQuery('.vbf-mm-ih-medios > div').on('click', function () {
                vbf_cambiar_modo_mapa(jQuery(this), directionsRenderer, vbf_mapa_con_ruta, posicion_usuario, posicion_destino);
            });

        }, function () {
            vbf_crear_mapa_farmacia_sin_ruta(posicion_destino);
        });
    } else {
        vbf_crear_mapa_farmacia_sin_ruta(posicion_destino);
    }
}

/*
*   Función que crea la ruta del mapa
*
*/
function vbf_crear_ruta_mapa (directionsRenderer, vbf_mapa_con_ruta, posicion_usuario, posicion_destino, modo = null) {
    const directionsService = new google.maps.DirectionsService();
    
    directionsRenderer.setMap(vbf_mapa_con_ruta);
    directionsRenderer.setOptions({ suppressMarkers: true });

    // Parámetros para la petición de las direcciones entre la ubicación del usuario y el destino
    const request = {
        origin: posicion_usuario,
        destination: posicion_destino,
        travelMode: google.maps.TravelMode[modo ? modo : 'DRIVING']
    };

    directionsService.route(request, function (response, status) {
        if (status === google.maps.DirectionsStatus.OK) {
            directionsRenderer.setDirections(response);

            let response_short = response['routes'][0]['legs'][0];

            jQuery('.vbf-mm-ih-datos').css('display', 'flex');
            jQuery('.vbf-mm-ih-error').hide();

            // Se rellena el modal con los datos
            vbf_abrir_modal_mapa(response_short, modo);
        } else {
            // No existe una ruta para el medio de transporte seleccionado
            directionsRenderer.setDirections({ routes: [] });

            jQuery('.vbf-mm-ih-datos').css('display', 'none');
            jQuery('.vbf-mm-ih-error').show();
        }
    });
}

/*
*   Función que crea el mapa sin ruta, sólo con la ubicación
*       de la farmacia
*
*/
function vbf_crear_mapa_farmacia_sin_ruta (posicion_destino) {
    // Dibuja el mapa centrado en la farmacia
    const vbf_mapa_sin_ruta = new google.maps.Map(document.getElementById('vbf-mapa-farmacia-sin-ruta'), {
        center: posicion_destino,
        zoom: 16,
        mapId: 'DEMO_MAP_ID'
    });

    // Marcador para la farmacia
    const marcador_farmacia = new google.maps.marker.AdvancedMarkerElement({
        position: posicion_destino,
        map: vbf_mapa_sin_ruta,
        title: t('destino')
    });

    // Abre el modal con el mapa sin ruta
    jQuery('#vbf-mm-mapa-sin-ruta').show();
    jQuery('#vbf-modal-mapa').css('display', 'flex');

    setTimeout( () => {
        jQuery('#vbf-modal-mapa').css('opacity', '1');
        jQuery('#vbf-modal-mapa').css('transform', 'scale(1)');
        jQuery('.vbf-global-overlay').css('display', 'none');
    }, 10);
}

/*
*   Función que abre el modal del mapa con ruta y lo rellena
*       con los datos de la farmacia
*
*/
function vbf_abrir_modal_mapa (response, modo) {
    jQuery('#vbf-mm-mapa-con-ruta').show();
    if (modo) {
        jQuery('.vbf-mm-ih-datos-distancia').text(response['distance']['text']);
        jQuery('.vbf-mm-ih-datos-tiempo').text(response['duration']['text'] + t('aprox'));
    } else {
        jQuery('.vbf-mm-ih-u-origen').text(response['start_address']);
        jQuery('.vbf-mm-ih-u-destino').text(response['end_address']);
        jQuery('.vbf-mm-ih-datos-distancia').text(response['distance']['text']);
        jQuery('.vbf-mm-ih-datos-tiempo').text(response['duration']['text'] + t('aprox'));

        jQuery('#vbf-modal-mapa').css('display', 'flex');

        setTimeout( () => {
            jQuery('#vbf-modal-mapa').css('opacity', '1');
            jQuery('#vbf-modal-mapa').css('transform', 'scale(1)');
            jQuery('.vbf-global-overlay').css('display', 'none');
        }, 10);
    }
}

/*
*   Función que cierra el modal del mapa
*
*/
jQuery('.vbf-mm-close').on('click', vbf_cerrar_modal_mapa);
function vbf_cerrar_modal_mapa () {
    jQuery('#vbf-modal-mapa').css('opacity', '0');
    jQuery('#vbf-modal-mapa').css('transform', 'scale(.8)');
    jQuery('.vbf-mm-overlay').show();

    setTimeout( () => {

        if (jQuery('#vbf-modal-detalles').css('display') == 'none') {
            jQuery('body').removeClass('vbf-ocultar-scroll');
        }

        jQuery('#vbf-modal-mapa').css('display', 'none');
        jQuery('.vbf-mm-overlay').hide();
        jQuery('.vbf-mm-ih-medios > div').css('background', 'transparent');
        jQuery('.vbf-mm-ih-medios i').css('color', '#fff');
        jQuery('.vbf-mm-ih-medios > div:first-of-type').css('background', '#fff');
        jQuery('.vbf-mm-ih-medios > div:first-of-type i').css('color', '#4196fd');

        jQuery('.vbf-mm-titulo').text('');
        jQuery('.vbf-mm-direccion').text('');
        jQuery('.vbf-mm-telefono').text('');

        jQuery('.vbf-mm-ih-medios > div').off('click');
        jQuery('#vbf-mm-mapa-con-ruta').hide();
        jQuery('#vbf-mm-mapa-sin-ruta').hide();
    }, 300);
}

/*
*   Función que cambia el mapa y la ruta actual
*       por otra nueva dependiendo del medio de
*       transporte (coche, transporte público, andando y bicicleta)
*
*/
function vbf_cambiar_modo_mapa (element, directionsRenderer, vbf_mapa_con_ruta, posicion_usuario, posicion_destino) {
    jQuery('.vbf-mm-ih-medios > div').css('background', 'transparent');
    jQuery('.vbf-mm-ih-medios i').css('color', '#fff');
    element.css('background', '#fff');
    element.children().css('color', '#4196fd');

    const modo = element.data('mode');

    vbf_crear_ruta_mapa(directionsRenderer, vbf_mapa_con_ruta, posicion_usuario, posicion_destino, modo);
}

/*
*   Función que separa el número de teléfono en tres partes
*       para que se muestre con el formato XXX XXX XXX
*
*/
function vbf_separar_num_telefono (numero) {
    return numero.toString().slice(0, 3) + ' ' + numero.toString().slice(3, 6) + ' ' + numero.toString().slice(6, 9);
}

/*
*   Función que abre el modal que muestra un mensaje al usuario
*       de que no existen farmacias
*
*/
function vbf_abrir_modal_sin_farmacias () {
    jQuery('body').addClass('vbf-ocultar-scroll');
    jQuery('#vbf-modal-sin-farmacias').css('display', 'flex');

    setTimeout( () => {
        jQuery('#vbf-modal-sin-farmacias').css('opacity', '1');
        jQuery('.vbf-msf-inner').css('transform', 'scale(1)');
    }, 10);
}

/*
*   Función que cierra el modal con el mensaje de que no
*       existen farmacias
*
*/
jQuery('.vbf-msf-close').on('click', vbf_cerrar_modal_sin_farmacias);
function vbf_cerrar_modal_sin_farmacias () {
    jQuery('#vbf-modal-sin-farmacias').css('opacity', '0');
    jQuery('.vbf-msf-inner').css('transform', 'scale(.8)');
    jQuery('.vbf-msf-overlay').show();

    setTimeout( () => {
        jQuery('body').removeClass('vbf-ocultar-scroll');
        jQuery('#vbf-modal-sin-farmacias').css('display', 'none');
        jQuery('.vbf-msf-overlay').hide();
    }, 300);
}

/*
*   Función que abre el modal que muestra un mensaje al usuario
*       para activar la ubi
*
*/
function vbf_abrir_modal_activar_ubi () {
    jQuery('body').addClass('vbf-ocultar-scroll');
    jQuery('#vbf-modal-activar-ubi').css('display', 'flex');

    setTimeout( () => {
        jQuery('#vbf-modal-activar-ubi').css('opacity', '1');
        jQuery('.vbf-mau-inner').css('transform', 'scale(1)');
    }, 10);
}

/*
*   Función que cierra el modal con el mensaje para
*       activar la ubi
*
*/
jQuery('.vbf-mau-close').on('click', vbf_cerrar_modal_activar_ubi);
function vbf_cerrar_modal_activar_ubi () {
    jQuery('#vbf-modal-activar-ubi').css('opacity', '0');
    jQuery('.vbf-mau-inner').css('transform', 'scale(.8)');
    jQuery('.vbf-mau-overlay').show();

    setTimeout( () => {
        jQuery('body').removeClass('vbf-ocultar-scroll');
        jQuery('#vbf-modal-activar-ubi').css('display', 'none');
        jQuery('.vbf-mau-overlay').hide();
    }, 300);
}

/*
*   Función que abre el modal con los detalles de la farmacia
*
*/
function vbf_abrir_modal_detalles (index) {
    var farmacia = vbf_datos_global[index];

    vbf_rellenar_modal_detalles(farmacia);

    jQuery('body').addClass('vbf-ocultar-scroll');
    jQuery('#vbf-modal-detalles').css('display', 'flex');

    setTimeout( () => {
        jQuery('#vbf-modal-detalles').css('opacity', '1');
        jQuery('.vbf-mde-inner').css('transform', 'scale(1)');
    }, 10);
}

/*
*   Función que cierra el modal con los detalles de la farmacia
*
*/
jQuery('.vbf-mde-close').on('click', vbf_cerrar_modal_detalles);
function vbf_cerrar_modal_detalles () {
    jQuery('#vbf-modal-detalles').css('opacity', '0');
    jQuery('.vbf-mde-inner').css('transform', 'scale(.8)');
    jQuery('.vbf-mde-overlay').show();

    setTimeout( () => {
        jQuery('body').removeClass('vbf-ocultar-scroll');
        jQuery('#vbf-modal-detalles').css('display', 'none');
        jQuery('.vbf-mde-overlay').hide();

        jQuery('.vbf-mde-telefono').css('display', 'none');
        jQuery('.vbf-mde-telefono-guardias').css('display', 'none');
        jQuery('.vbf-mde-como-llegar').off('click');
        jQuery('.vbf-mde-telefono span').text('');
        jQuery('.vbf-mde-telefono-guardias span').text('');
        jQuery('.vbf-mde-nombre').text('');
        jQuery('.vbf-mde-direccion').text('');
        jQuery('.vbf-mde-nota-loc').text('');
        jQuery('.vbf-mde-cp-municipio').text('');
        jQuery('.vbf-mde-como-llegar-container').css('display', 'none');
        jQuery('.vbf-mde-horario-title').html('');
        jQuery('.vbf-mde-horario-partido-m').text('');
        jQuery('.vbf-mde-horario-partido-t').text('');
        jQuery('.vbf-mde-horario-continuo').text('');
        jQuery('.vbf-mde-horario-continuo').hide();
        jQuery('.vbf-mde-horario-partido-title').show();
        jQuery('.vbf-mde-horario-partido-content').show();
        jQuery('.vbf-mde-guardia-container').hide();
        jQuery('.vbf-mde-horario-title').hide();
        jQuery('.vbf-mde-horario-container').hide();
        jQuery('.vbf-mde-estado').text('');
        jQuery('.vbf-mde-estado').css('background', '');
        jQuery('.vbf-mde-listado-guardias').empty();
    }, 300);
}

/*
*   Función que rellena el modal de los detalles de la farmacia
*
*/
function vbf_rellenar_modal_detalles (farmacia) {
    if (farmacia['telefono']) {
        jQuery('.vbf-mde-telefono').css('display', 'flex');
        jQuery('.vbf-mde-telefono span').text(vbf_separar_num_telefono(farmacia['telefono']));
    }
    if (farmacia['guardias_telefono']) {
        jQuery('.vbf-mde-telefono-guardias').css('display', 'flex');
        jQuery('.vbf-mde-telefono-guardias span').text(farmacia['guardias_telefono']);
    }

    jQuery('.vbf-mde-nombre').text(farmacia['nombre']);
    jQuery('.vbf-mde-direccion').text(farmacia['direccion']);
    if (farmacia['nota_localizacion']) {
        jQuery('.vbf-mde-nota-loc').text(farmacia['nota_localizacion']);
    }
    jQuery('.vbf-mde-cp-municipio').text(farmacia['codigo_postal'] + ' - ' + farmacia['municipio']);

    // Dibujar el horario
    if (!(farmacia['hora_inicio_m'] == '' && farmacia['hora_fin_m'] == '' && farmacia['hora_inicio_t'] == '' && farmacia['hora_fin_t'] == '')) {
        jQuery('.vbf-mde-horario-title').html(t('horario') + ' (<span class="vbf-fecha-mde-lowercase">' + vbf_fecha_global + '</span>):');
        vbf_dibujar_horario_farmacia(farmacia['hora_inicio_m'], farmacia['hora_fin_m'], farmacia['hora_inicio_t'], farmacia['hora_fin_t']);

        jQuery('.vbf-mde-horario-title').show();
        jQuery('.vbf-mde-horario-container').css('display', 'flex');
    }

    // Guardias
    if (farmacia['guardias'].length > 0) {
        // Dibujar el horario de cada una de las guardias
        for (let i = 0; i < farmacia['guardias'].length; i++) {
            let html = '<div class="vbf-mde-guardia-arr">';
            html += '<div class="vbf-mde-guardia-tipo">' + (farmacia['guardias'][i]['tipo_guardia'] == 'presencial' ? t('guardia_presencial') : t('guardia_localizada')) + '</div>';
            html += '<div class="vbf-mde-horario-guardia-container">' + t('de_mayus') + farmacia['guardias'][i]['guardia_hora_inicio'] + t('a_espacios') + farmacia['guardias'][i]['guardia_hora_fin'] + '</div>';
            html += '</div>';

            jQuery('.vbf-mde-listado-guardias').append(html);
        }
        jQuery('.vbf-mde-guardia-container').show();
    }

    // Si la farmacia tiene unas coordenadas definidas
    if (farmacia['coordenadas'] != null) {
        jQuery('.vbf-mde-como-llegar-container').css('display', 'flex');

        // Botón "Cómo llegar"
        jQuery('.vbf-mde-como-llegar').on('click', function () {
            const coords_farmacia = [
                farmacia['coordenadas'][0],
                farmacia['coordenadas'][1]
            ];

            const datos_farmacia = {
                nombre: farmacia['nombre'],
                direccion: (farmacia['direccion'] ? farmacia['direccion'] : ''),
                telefono: (farmacia['telefono'] ? farmacia['telefono'] : '')
            }

            vbf_crear_mapa_farmacia(coords_farmacia, datos_farmacia);

        });
    }
    jQuery('.vbf-mde-estado').css('background', farmacia['estado']['color']);
    jQuery('.vbf-mde-estado').text(farmacia['estado']['nombre']);
}

/*
*   Función que dibuja el horario de la farmacia
*       en el modal de detalles
*
*/
function vbf_dibujar_horario_farmacia (inicio_m, fin_m, inicio_t, fin_t) {
    if (inicio_m != '' && fin_m != '' && inicio_t != '' && fin_t != '') {
        // Horario partido, por la mañana y por la tarde
        jQuery('.vbf-mde-horario-partido-m').text(inicio_m + t('a_espacios') + fin_m);
        jQuery('.vbf-mde-horario-partido-t').text(inicio_t + t('a_espacios') + fin_t);
    } else if (inicio_m != '' && fin_m != '' && inicio_t == '' && fin_t == '') {
        // Horario continuo
        jQuery('.vbf-mde-horario-partido-title').hide();
        jQuery('.vbf-mde-horario-partido-content').hide();

        jQuery('.vbf-mde-horario-continuo').text(t('de_mayus') + inicio_m + t('a_espacios') + fin_m);

        jQuery('.vbf-mde-horario-continuo').show();
    }
}

/*
*   Función que controla la búsqueda por voz del
*       modal de las poblaciones
*
*/
function vbf_start_search () {
    const input = jQuery('.vbf-mp-inputsearch');
    const btnListen = jQuery('.vbf-mp-micro-container');

    // Si hay SpeechRecognition, se muestra el botón del micrófono
    if (SpeechRecognition) {
        btnListen.css('display', 'flex');
        jQuery('.vbf-mp-listado-completo').css('border-radius', 0);
    } else {
        if (!vbf_esta_activo_listado_todos_municipios) {
            jQuery(vbf_busqueda_separado_o_junto + '.vbf-mp-inputsearch').css('border-radius', '0 20px 20px 0');
            jQuery(vbf_busqueda_separado_o_junto + '.vbf-mp-inputsearch').css('padding-right', '15px');
        } else {
            jQuery(vbf_busqueda_separado_o_junto + '.vbf-mp-inputsearch').css('border-radius', '0');
        }
    }

    // Cuando se pulsa el botón del micrófono
    btnListen.on('click', function () {
        if (!voz_listening) {
            voz_recognition.onstart = function () {
                jQuery('.vbf-mp-micro-container i').hide();
                jQuery('.vbf-mp-micro-container svg').show();
                voz_listening = true;

                jQuery('.vbf-mp-listado-completo').css('pointer-events', 'none');
                jQuery('.vbf-mp-listado-completo i').css('background', 'transparent');
                vbf_listado_municipios_entero_activo = false;
                jQuery('.vbf-mp-content-items').empty();
            };

            voz_recognition.onspeechend = function () {
                voz_recognition.stop();
                jQuery('.vbf-mp-micro-container i').show();
                jQuery('.vbf-mp-micro-container svg').hide();
                jQuery('.vbf-mp-listado-completo').css('pointer-events', 'unset');
                voz_listening = false;
            };

            voz_recognition.onerror = function () {
                jQuery('.vbf-mp-micro-container i').show();
                jQuery('.vbf-mp-micro-container svg').hide();
                jQuery('.vbf-mp-listado-completo').css('pointer-events', 'unset');
                voz_listening = false;
            };

            voz_recognition.onresult = function (event) {
                const transcript = event.results[0][0].transcript;

                input.val(transcript);
                input.focus();

                var search_text = vbf_limpiar_cadena(transcript);
                vbf_do_req_municipios(null, false, search_text);

                jQuery('.vbf-mp-listado-completo').css('pointer-events', 'unset');
                jQuery('.vbf-mp-escribe').hide();
                jQuery('.vbf-mp-sin-resultados').hide();
                jQuery('.vbf-mp-loading').css('display', 'flex');
                jQuery('.vbf-mp-content-items').empty();

            };

            voz_recognition.start();
        }
    });
};

/*
*   Función que muestra u oculta el dropdown para
*       seleccionar la fecha o la población
*
*/
jQuery('#vbf-md-open-cambiar').on('click', vbf_cambiar_dropdown);
function vbf_cambiar_dropdown () {
    jQuery('.vbf-md-cambiar-dropdown').toggleClass('vbf-md-cambiar-dropdown-active');
}

/*
*   Cerrar el dropdown del botón "Cambiar" siempre
*       que se pulse fuera del mismo
*
*/
jQuery(document).click(function (event) {
    if (!jQuery(event.target).closest('.vbf-md-cambiar-dropdown, #vbf-md-open-cambiar').length) {
        jQuery('.vbf-md-cambiar-dropdown').removeClass('vbf-md-cambiar-dropdown-active');
    }
});

/*
*   Función que se ejecuta cuando se pulsa el botón de
*       acción del teclado del dispositivo móvil, haciendo
*       que este se oculte
*
*/
jQuery('.vbf-mp-inputsearch').on('keydown', function (event) {
    if (event.keyCode == 13) {
        event.preventDefault();
        event.target.blur();
    }
});

/*
*   Función que abre el modal de los filtros
*
*/
jQuery('.vbf-md-open-filter-cp').on('click', vbf_abrir_modal_filtros);
jQuery('.vbf-md-open-filter-municipio').on('click', vbf_abrir_modal_filtros);
function vbf_abrir_modal_filtros () {

    jQuery('.vbf-mf-loading').css('display', 'flex');

    if (vbf_cp_global != '') {
        vbf_do_req_municipios(null, true, vbf_cp_global, 'M001');
        jQuery('.vbf-mf-subtitulo-1 span').text(t('filtrar_poblacion'));
        jQuery('.vbf-mf-subtitulo-2').html(t('poblaciones_en') + '<span>' + vbf_cp_global + '</span>');
    } else {
        vbf_do_req_municipios(null, true, vbf_municipio_global, 'M003');
        jQuery('.vbf-mf-subtitulo-1 span').text(t('filtrar_cp'));
        jQuery('.vbf-mf-subtitulo-2').html(t('cp_en') + '<span>' + vbf_municipio_global + '</span>');
    }

    jQuery('body').addClass('vbf-ocultar-scroll');
    jQuery('#vbf-modal-filtros').css('display', 'flex');

    setTimeout( () => {
        jQuery('#vbf-modal-filtros').css('opacity', '1');
        jQuery('.vbf-mf-inner').css('transform', 'scale(1)');
        jQuery('.vbf-md-filter-dropdown').removeClass('vbf-md-filter-dropdown-active');
    }, 10);
}

/*
*   Función que cierra el modal de los filtros
*
*/
jQuery('.vbf-mf-close').on('click', vbf_cerrar_modal_filtros);
function vbf_cerrar_modal_filtros () {
    jQuery('#vbf-modal-filtros').css('opacity', '0');
    jQuery('.vbf-mf-inner').css('transform', 'scale(.8)');
    jQuery('.vbf-mf-overlay').show();

    setTimeout( () => {
        jQuery('body').removeClass('vbf-ocultar-scroll');
        jQuery('#vbf-modal-filtros').css('display', 'none');
        jQuery('.vbf-mf-overlay').hide();

        jQuery('.vbf-mf-no-filtros').hide();
        jQuery('.vbf-mf-no-filtros').text('');
        jQuery('.vbf-mf-loading').css('display', 'none');
        jQuery('.vbf-mf-subtitulo-1 span').text('');
        jQuery('.vbf-mf-subtitulo-2').html('');
        jQuery('.vbf-mf-listado').empty();
    }, 300);
}

/*
*   Función que rellena el modal de los filtros
*       con la información adecuada
*
*/
function vbf_rellenar_modal_filtros (data) {
    var datos = data?.data['informacion'];

    jQuery('.vbf-mf-loading').css('display', 'none');

    if (datos && datos.length > 1) {
        let html = '';
        for (let i = 0; i < datos.length; i++) {

            if (vbf_cp_global == '') {
                if (vbf_hay_filtro) {
                    html += '<div class="vbf-mf-listado-item ' + ((vbf_filtro_cp == datos[i]['codigo_postal']) ? 'vbf-mf-listado-item-active' : '') + '">';
                } else {
                    html += '<div class="vbf-mf-listado-item ' + ((vbf_cp_global == datos[i]['codigo_postal']) ? 'vbf-mf-listado-item-active' : '') + '">';
                }
                html +=     '<span>' + datos[i]['codigo_postal'] + '</span><i class="ph-bold ph-arrow-up-left"></i>';
                html += '</div>';
            } else {
                if (vbf_hay_filtro) {
                    html += '<div class="vbf-mf-listado-item ' + ((vbf_filtro_municipio == datos[i]['municipio']) ? 'vbf-mf-listado-item-active' : '') + '">';
                } else {
                    html += '<div class="vbf-mf-listado-item ' + ((vbf_municipio_global == datos[i]['municipio']) ? 'vbf-mf-listado-item-active' : '') + '">';
                }
                html +=     '<span>' + datos[i]['municipio'] + '</span><i class="ph-bold ph-arrow-up-left"></i>';
                html += '</div>';
            }
        }

        jQuery('.vbf-mf-listado').append(html);

        jQuery('.vbf-mf-listado-item').on('click', function () {
            let text = jQuery(this).text();

            vbf_hay_filtro = true;
            jQuery('#vbf-md-open-filter').addClass('vbf-md-hay-filtros');

            let datos_ubicacion = [];
            if (vbf_cp_global == '') {
                vbf_filtro_cp = text;
                vbf_filtro_municipio = vbf_municipio_global;
                datos_ubicacion = [
                    text,
                    vbf_municipio_global,
                ];
            } else {
                vbf_filtro_cp = vbf_cp_global;
                vbf_filtro_municipio = text;
                if (!(vbf_cp_global == vbf_filtro_cp && vbf_municipio_global == vbf_filtro_municipio)) {
                    datos_ubicacion = [
                        vbf_cp_global,
                        text,
                    ];
                } else {
                    vbf_cerrar_modal_filtros();
                    vbf_eliminar_filtros();
                    return;
                }
            }
            vbf_cerrar_modal_filtros();

            // Limpia el listado de farmacias anterior para mostrar el nuevo
            jQuery('#vbf-no-result-text').hide();
            jQuery('.vbf-sin-resultados').hide();
            jQuery('#vbf-result-text').text('');
            jQuery('#vbf-result-text-total').html('');
            jQuery('.vbf-md-fecha').html('');
            jQuery('.vbf-listado-farmacias').empty();
            jQuery('#vbf-listado-standby').css('display', 'flex');
            jQuery('#vbf-listado-content').hide();

            if (vbf_fecha_actual() == vbf_fecha_back_global) {
                vbf_do_req_farmacias(false, null, datos_ubicacion, false);
            } else {
                vbf_do_req_farmacias(false, vbf_fecha_back_global, datos_ubicacion, false);
            }
        });
    } else {
        if (vbf_cp_global == '') {
            jQuery('.vbf-mf-no-filtros').text(t('no_existen_multiples_cp'));
        } else {
            jQuery('.vbf-mf-no-filtros').text(t('no_existen_multiples_poblaciones'));
        }
        jQuery('.vbf-mf-no-filtros').show();
    }
}

/*
*   Función para eliminar todos los filtros
*       activos del listado
*
*/
jQuery('.vbf-quitar-filtros').on('click', vbf_eliminar_filtros);
function vbf_eliminar_filtros () {
    // Limpia el listado de farmacias anterior para mostrar el nuevo
    jQuery('#vbf-no-result-text').hide();
    jQuery('.vbf-sin-resultados').hide();
    jQuery('#vbf-result-text').text('');
    jQuery('#vbf-result-text-total').html('');
    jQuery('.vbf-md-fecha').html('');
    jQuery('.vbf-listado-farmacias').empty();
    jQuery('#vbf-listado-standby').css('display', 'flex');
    jQuery('#vbf-listado-content').hide();
    jQuery('.vbf-quitar-filtros').removeClass('vbf-quitar-filtros-active');
    jQuery('.vbf-md-open-filter-cp').removeClass('vbf-md-open-filter-cp-active');
    jQuery('.vbf-md-open-filter-municipio').removeClass('vbf-md-open-filter-municipio-active');
    jQuery('.vbf-md-filter-dropdown').removeClass('vbf-md-filter-dropdown-active');

    vbf_hay_filtro = false;
    jQuery('#vbf-md-open-filter').removeClass('vbf-md-hay-filtros');
    vbf_filtro_cp = '';
    vbf_filtro_municipio = '';

    let datos_ubicacion = [
        vbf_cp_global,
        vbf_municipio_global
    ];

    if (vbf_fecha_actual() == vbf_fecha_back_global) {
        vbf_do_req_farmacias(false, null, datos_ubicacion);
    } else {
        vbf_do_req_farmacias(false, vbf_fecha_back_global, datos_ubicacion);
    }
}

/*
*   Función que muestra u oculta el dropdown para
*       seleccionar filtros
*
*/
jQuery('#vbf-md-open-filter').on('click', vbf_cambiar_dropdown_filter);
function vbf_cambiar_dropdown_filter () {
    jQuery('.vbf-md-filter-dropdown').toggleClass('vbf-md-filter-dropdown-active');

    if (vbf_cp_global == '') {
        if (jQuery('.vbf-md-filter-dropdown').hasClass('vbf-md-filter-dropdown-active')) {
            jQuery('.vbf-md-open-filter-cp').addClass('vbf-md-open-filter-cp-active');
        } else {
            jQuery('.vbf-md-open-filter-cp').removeClass('vbf-md-open-filter-cp-active');
        }
    } else {
        if (jQuery('.vbf-md-filter-dropdown').hasClass('vbf-md-filter-dropdown-active')) {
            jQuery('.vbf-md-open-filter-municipio').addClass('vbf-md-open-filter-municipio-active');
        } else {
            jQuery('.vbf-md-open-filter-municipio').removeClass('vbf-md-open-filter-municipio-active');
        }
    }

    if (vbf_hay_filtro) {
        if (jQuery('.vbf-md-filter-dropdown').hasClass('vbf-md-filter-dropdown-active')) {
            jQuery('.vbf-quitar-filtros').addClass('vbf-quitar-filtros-active');
        } else {
            jQuery('.vbf-quitar-filtros').removeClass('vbf-quitar-filtros-active');
        }
    }
}

/*
*   Cerrar el dropdown del botón "Filtrar" siempre
*       que se pulse fuera del mismo
*
*/
jQuery(document).click(function (event) {
    if (!jQuery(event.target).closest('.vbf-md-filter-dropdown, #vbf-md-open-filter').length) {
        jQuery('.vbf-md-filter-dropdown').removeClass('vbf-md-filter-dropdown-active');

        jQuery('.vbf-md-open-filter-cp').removeClass('vbf-md-open-filter-cp-active');
        jQuery('.vbf-md-open-filter-municipio').removeClass('vbf-md-open-filter-municipio-active');
        if (vbf_hay_filtro) {
            jQuery('.vbf-quitar-filtros').removeClass('vbf-quitar-filtros-active');
        }
    }
});

/*
*   Función que controla cuando cambia el switch
*       de Solo farmacias de guardia
*
*/
jQuery('#switch_farmacias_guardia').on('change', function () {
    // Limpia el listado de farmacias anterior para mostrar el nuevo
    jQuery('.vbf-listado-farmacias').empty();
    jQuery('.vbf-sin-resultados').hide();
    jQuery('#vbf-loader-guardias-container').css('display', 'flex');
    jQuery('#switch_farmacias_guardia').prop("disabled", true);

    let datos_ubicacion = [];
    if (vbf_hay_filtro) {
        datos_ubicacion = [
            vbf_filtro_cp,
            vbf_filtro_municipio,
        ];
    } else {
        datos_ubicacion = [
            vbf_cp_global,
            vbf_municipio_global,
        ];
    }

    if (jQuery(this).is(':checked')) {
        vbf_listado_guardias_activo = true;
    } else {
        vbf_listado_guardias_activo = false;
    }

    if (vbf_fecha_actual() == vbf_fecha_back_global) {
        vbf_do_req_farmacias(false, null, datos_ubicacion);
    } else {
        vbf_do_req_farmacias(false, vbf_fecha_back_global, datos_ubicacion);
    }
});

/*
*   Carga el JSON de los idiomas cuando se carga la página
*
*/
document.addEventListener("DOMContentLoaded", function () {
    let traducciones = {};

    fetch(vbf_vars.url_archivo_traducciones)
        .then(res => res.json())
        .then(data => {
            traducciones = data;

            t = (key) => {
                return traducciones[lang_web]?.[key] || key;
            };

            vbf_fecha_global = t('hoy');

            vbf_app_init();
        });
});

/*
*   Función que traduce las cadenas de texto de los templates HTML
*
*/
function vbf_traducir_templates_html () {
    jQuery('.traduce-construyendo-mapa').text(t('construyendo_mapa'));
    jQuery('.traduce-vaya').text(t('vaya'));
    jQuery('.traduce-seleccionar-poblacion').text(t('seleccionar_poblacion'));
    jQuery('.traduce-busqueda').text(t('busqueda'));
    jQuery('.traduce-cambiar').text(t('cambiar'));
    jQuery('.traduce-fecha').text(t('fecha'));
    jQuery('.traduce-poblacion').text(t('poblacion'));
    jQuery('.traduce-filtrar').text(t('filtrar'));
    jQuery('.traduce-por-codigo-postal').text(t('por_codigo_postal'));
    jQuery('.traduce-por-poblacion').text(t('por_poblacion'));
    jQuery('.traduce-quitar-filtros').text(t('quitar_filtros'));
    jQuery('.traduce-todas-las-farmacias').text(t('todas_las_farmacias'));
    jQuery('.traduce-farmacias-de-guardia').text(t('farmacias_de_guardia'));
    jQuery('.traduce-visualizar-mapa').text(t('visualizar_mapa'));
    jQuery('.traduce-no-encontrado-resultados').text(t('no_encontrado_resultados'));
    jQuery('.traduce-aplicar').text(t('aplicar'));
    jQuery('.traduce-direccion-no-espacios').text(t('direccion_no_espacios'));
    jQuery('.traduce-manana-espacio').html(t('manana_espacio'));
    jQuery('.traduce-tarde-espacio').html(t('tarde_espacio'));
    jQuery('.traduce-servicio-guardia').text(t('servicio_guardia'));
    jQuery('.traduce-como-llegar').text(t('como_llegar'));
    jQuery('.traduce-no-existe-ruta').text(t('no_existe_ruta'));
    jQuery('.traduce-poblaciones').text(t('poblaciones'));
    jQuery('.vbf-mau-mensaje-custom').text(t('mensaje_activar_ubi'));
}
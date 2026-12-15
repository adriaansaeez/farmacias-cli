/* eslint-disable no-inner-declarations */
angular
    .module("VCommBuscadorFarmacias", ["ngMaterial", "ngMessages"]) // "ngMap"
    .component("vBuscadorFarmacias", vBuscadorFarmaciasComm())
    .factory("$vFarmaSrv", ["$http", "$q", vFarmaSrv])
    .config(function ($sceDelegateProvider) {
      $sceDelegateProvider.resourceUrlWhitelist([
        // Allow same origin resource loads.
        "self",
        // Allow loading from our assets domain.  Notice the difference between * and **.
        "http*://**"
      ]);
    })
    .config(function ($mdDateLocaleProvider) {
      // Example of a French localization.
      $mdDateLocaleProvider.months = [
        "enero",
        "febrero",
        "marzo",
        "abril",
        "mayo",
        "junio",
        "julio",
        "agosto",
        "septiembre",
        "octubre",
        "noviembre",
        "diciembre"
      ];
      $mdDateLocaleProvider.shortMonths = [
        "en.",
        "feb.",
        "mar.",
        "abr.",
        "may.",
        "jun.",
        "jul.",
        "ag.",
        "sept.",
        "oct.",
        "nov.",
        "dic."
      ];
      $mdDateLocaleProvider.days = [
        "domingo",
        "lunes",
        "martes",
        "miércoles",
        "jueves",
        "viernes",
        "sabado"
      ];
      $mdDateLocaleProvider.shortDays = [
        "Do",
        "Lu",
        "Ma",
        "Mi",
        "Ju",
        "Vi",
        "Sa"
      ];

      $mdDateLocaleProvider.parseDate = function (dateString) {
        var m = moment(dateString, "DD/MM/YYYY", true);
        return m.isValid() ? m.toDate() : new Date(NaN);
      };

      $mdDateLocaleProvider.formatDate = function(date) {
        return moment(date).format('DD/MM/YYYY');
      };

      // Can change week display to start on Monday.
      $mdDateLocaleProvider.firstDayOfWeek = 1;
    });

/**
 * Componente para el buscador de farmacias
 * @param {string} coordenadasCentro Coordenadas donde queremos que se centre el mapa al inicio
 * @example Ejemplo de uso
 * <v-buscador-farmacias coordenadasCentro="[28.34703980451351,-14.579469229399365]"></v-buscador-farmacias>
 */
function vBuscadorFarmaciasComm() {
  var componente = {
    restrict: "E",
    bindings: {
      coordenadasCentro: "@", // coordenadas para centrar el mapa
      urlActual: "@",
      urlBase: "@",
      zoom: "@",
      tipo: "@",
    },
    controller: vBuscadorFarmaciasCtrl,
    controllerAs: "vBuscadorFarmaciasCtrl",
    templateUrl: [
      "$attrs",
      $attrs => {
        var url_act = $attrs.urlActual;
        return url_act;
      }
    ],
    transclude: true,
    bindToController: true
  };
  return componente;
}

vBuscadorFarmaciasCtrl.$inject = [
  "$controller",
  "$vFarmaSrv",
  "$timeout",
  "$scope",
  // "NgMap",
  "$q",
  "$mdToast",
  "$window",
  "$rootScope"
];

/**
 * Controlador del componente <v-buscador-farmacias></v-buscador-farmacias>
 * @param {*} $controller
 * @param {*} $vFarmaSrv
 * @param {*} $timeout
 * @param {*} $scope
 * @param {*} $q
 * @param {*} $mdToast
 */ // * @param {*} NgMap
function vBuscadorFarmaciasCtrl(
    $controller,
    $vFarmaSrv,
    $timeout,
    $scope,
    // NgMap,
    $q,
    $mdToast,
    $window,
    $rootScope
) {
  var self = this;

  // Inicializaciones
  self.$onInit = _init;

  //propiedades públicas
  self.initCentro;
  self.initZoom = 8;
  self.usuario = {};
  self.showComoLlegar = false;
  self.farmaciaDestino;
  self.showFarmaciasGuardia = true;

  if(self.tipo == 'guardia' || self.tipo == 'guardiaabiertas'){
    self.fguardia = true;
    self.mtop = '5%';
  }
  else {
    self.fguardia = false;
    self.mtop = '0%';
  }
  self.cliente = object.cliente;

  self.loading = true;
  self.sinResultados = false;

  self.farmacias = [];

  self.farmacia = {
    id: "",
    Farmacia: "",
    Telefono: "",
    Municipio: "",
    Localizacion: []
  };

  /*self.provincias = ['Las Palmas'];*/
  /*self.municipioes = ['Todas', "Las Palmas De G.C.", "Telde", "San Bartolomé de Tirajana", "Arrecife", "Santa Lucía de Tirajana", "Arucas", "Gáldar", "Ingenio", "Mogán", "Tías", "Pto.Rosario", "Agüimes", "Santa Brígida", "La Oliva", "Santa María de Guía", "Teguise", "Teror", "Moya", "Pájara", "San Bartolomé", "San Mateo", "Tuineje", "Valsequillo", "Yaiza", "Agaete", "Antigua", "Doctoral", "Firgas", "Haría", "Las Palmas de Gran Canaria", "Morrojable", "Playa del Inglés", "Vecindario", "Aguimes", "Argana Alta", "Balos", "Corralejo", "Costa Calma", "Costa Teguise", "El Castillo", "El Matorral", "Jinamar", "La Lajita", "Los Giles", "Los LLanos", "Los Quintana", "Playa Blanca", "Pto. Rosario", "San Agustín", "San Fracisco Javier", "San Nicolás de Tolentino", "San Nícolás de Tolentino", "Tejeda", "Tinajo", "Titerroy", "Tunte", "Valleseco"];*/

  self.query = {
    order: "name",
    limit: 1000,
    page: 1,
    filter: "",
    search: ""
  };

  //metodos públicos
  self.formatTelefono = _formatTelefono;
  //self.hideDetail = _hideDetail;
  //self.showDetail = _showDetail;
  self.getUrlSitio = _getUrlSitio;
  //self.comoLlegar = _comoLlegar;
  //self.showDetailUsuario = _showDetailUsuario;
  self.onChangeCheckFarmacias = _onChangeCheckFarmacias;
  self.onScroll = _onScroll;
  self.formatHora = _formatHora;
  self.isServicioSet = _isServicioSet;

  // nuevas variables y métodos públicos
  self.showMarkerInMap = _showMarkerInMap;
  self.mapy = null;
  self.marker = null;
  self.showTheMap = true;
  self.isUsedTheMap = false;
  //infoWindow = null;

  // AUTOCOMPLETE
  self.noCache = false;
  self.selectedFarmacia;
  self.searchText = "";
  //self.searchFarmacia = _searchFarmacia;
  self.searchMunicipio = _searchMunicipio; /* Para buscar por municipio */
  self.selectedFarmaciaChange = _selectedFarmaciaChange;
  self.selectedMunicipioChange = _selectedMunicipioChange; /* Cuando una municipio cambia */
  self.searchTextChange = _searchTextChange; /* Cuando cambia el texto del recuadro */
  self.selectedFechaChange = _selectedFechaChange; /* Cuando se cambia la fecha */

  self.fecha = new Date(); /*Fecha del calendario*/
  self.isOpen = false; /*Boolean de si esta abierto o*/

  self.currentPositionUsuario = false;

  self.globalMunicipio = ''; /*Variable global que devuelve la municipio*/
  self.globalZoom = 8;

  self.guardia = true;
  self.refuerzo = false;

  /**
   * Inicializacion del componente
   */
  function _init() {
    console.log('tipo',self.tipo);
    _initFarmacias();
    /*
    // Inicializamos el mapa
    NgMap.getMap().then(function (map) {

        self.map = map;

        if (typeof self.coordenadasCentro !== typeof undefined && self.coordenadasCentro !== "") {

          self.initCentro = self.coordenadasCentro;

          if ( typeof self.zoom !== typeof undefined && self.zoom !== "") {
            self.initZoom = self.zoom;
          }

        } else {
          self.initCentro = "[0, 0]";
          self.initZoom = 2;
          console.warn("Necesita las coordenadas para centrar el mapa");
        }

        _geolocalizar();
      })
      .catch(function (error) {
        console.warn(error);
      });
    */
  }

  /**
   * Obtiene la localizacion actual del usuario
   * @param {boolean} isFromComoLlegar True si viene desde la funcion "comoLlegar"
   */
  /*
  function _geolocalizar(isFromComoLlegar) {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(successCallback, errorCallback);
      // Solicitud de ubicacion aceptada
      function successCallback(position) {
        if (
          typeof position.coords !== typeof undefined &&
          typeof position.coords.latitude !== typeof undefined &&
          position.coords.longitude
        ) {
          let localizacion =
            "[" +
            position.coords.latitude +
            ", " +
            position.coords.longitude +
            "]";

          self.usuario = {};
          self.usuario.id = "1";
          self.usuario.localizacion = localizacion;
          // self.usuario.localizacion = '[27.988078399073938, -15.433693982823229]'; // geolocalizacion para hacer pruebas
          $timeout(function () {
            self.currentPositionUsuario = true;
            if (isFromComoLlegar) {
              self.showComoLlegar = true;
            } else {
              self.map.setZoom(15);
            }
          }, 1500);
        } else {
          console.warn("No se ha encontrado la ubicación del usuario");
          self.initCentro = "[0, 0]";
          self.initZoom = 2;
        }
      }

      let errorCode;
      // Solicitud de ubicacion denegada
      function errorCallback(error) {
        errorCode = error.code;
      }

      // Si no ha marcado ninguna opcion sobre la ubicacion o ya estaba denegada
      if (isFromComoLlegar === true || errorCode === 1) {
        _showAlertaUsuario();
      }

      / **
       * Muestra un toast advirtiendo al usuario
       * /
      function _showAlertaUsuario() {
        $mdToast
          .show(
            $mdToast
              .simple()
              .textContent(
                "Permite a tu navegador usar tu ubicación para saber cómo llegar"
              )
              .position("bottom left")
              .hideDelay(3000)
          )
          .then(function () { })
          .catch(function () { });
      }
    }
  }
  */

  /**
   * Inicializa las farmacias. Obtiene el listado y se muestran en el mapa (ng-repeat de self.farmacias)
   */
  function _initFarmacias() {
    let farmaciasGuardia = self.showFarmaciasGuardia === true ? 1 : 0;
    $rootScope.$broadcast('vdesplegable:close');
    self.loading = true;
    self.sinResultados = false;

    //_colocarMapa();

    if (self.isUsedTheMap === true) {
      self.showTheMap = false;
      //_deleteMapa();
      _hiddenTheMap();
    }

    self.farmacias = [];

    $vFarmaSrv
        .getFarmacias(
            self.query.limit,
            self.query.filter,
            self.query.search,
            self.globalMunicipio,
            moment(self.fecha).format('YYYY-MM-DD\THH:mm') + 'Z',
            self.tipo
        )
        .then(function (response) {
          self.globalMunicipio = self.query.search;

          if (
              typeof response !== typeof undefined &&
              typeof response.data.informacion !== typeof undefined
          ) {
            self.farmacias = angular.copy(response.data.informacion);
          } else {
            console.warn("No se han podido obtener las farmacias.", response);
            self.farmacias = [];
          }
          self.loading = false;

          $timeout(function(){
            console.log('test 1');
            if(self.farmacias.length === 0){
              console.log('test 2');
              self.sinResultados = true;
            }

            console.log('test 3');

          }, 1000);
        })
        .catch(function (response) {
          self.loading = false;
          self.sinResultados = true;
          self.farmacias = [];
          console.warn("No se han podido obtener las farmacias.", response);
        });
  }

  function _formatHora(hora){
    return hora.slice(0,5);
  }

  function _isServicioSet(servicios, servicio){

    if(!Array.isArray(servicios) || servicios.length === 0 || !servicio){
      return false;
    }

    for(let i = 0; i < servicios.length; i++){
      if(servicios[i].codigo === servicio){
        return true;
      }
    }

    return false;
  }


  /**
   * Funcion que hace la busqueda del autocompletar pero buscando por municipio en vez de por farmacias
   * @param {string} query
   *                      Texto a buscar
   */
  function _searchMunicipio(query) {
    var deferred = $q.defer();
    var query_string = String(query);


    if (self.timeoutControl) {
      $timeout.cancel(self.timeoutControl);
    }

    self.timeoutControl = $timeout(function () {
      farmaciasGuardia = self.showFarmaciasGuardia === true ? 1 : 0;
      //self.globalMunicipio = query_string;

      $vFarmaSrv
          .getMunicipios(query_string)
          .then(function (response) {
            deferred.resolve(response.data.informacion);
          })
          .catch(function (response) {
            deferred.reject(response);
          });
    }, 200);

    return deferred.promise;
  }

  /**
   * Cuando cambia el texto de busqueda
   */
  function _searchTextChange(/*text*/) {
    //self.map.setZoom(8);
  }

  /**
   * Cuando se elije una farmacia en el autocomplete.
   * Llama a la funcion que muestra la ventana de info de una farmacia.
   * @param {Object} farmacia Farmacia elejida
   */
  function _selectedFarmaciaChange(farmacia) {
    if (typeof farmacia === typeof undefined) {
      return;
    }
    _showMarkerInMap(farmacia);
  }

  /**
   * Cuando se elije una municipio en el autocomplete.
   * Llama a la funcion que muestra la ventana de info de una farmacia.
   * @param {Object} farmacia
   *                          Farmacia elejida
   */
  function _selectedMunicipioChange(municipio) {
    if (typeof municipio === typeof undefined) {
      return;
    }
    if (municipio === "") {
      //self.map.setZoom(8);
      $rootScope.$broadcast('vdesplegable:close');
      _initFarmacias();
    }
    else if (municipio != self.globalMunicipio) {
      //self.farmacias = [];
      _initMunicipio(municipio, 1);

    }
  }

  /**
   * Funcion que cambia las farmacias si cambia la fecha
   */
  function _selectedFechaChange() {
    if (
        !angular.isDefined(self.globalMunicipio) ||
        self.globalMunicipio === ""
    ) {
      _initFarmacias();
    } else {
      _initMunicipio(self.globalMunicipio, 1);
    }
  }

  /**
   * Función que inicia las farmacias por municipio
   *
   * @param {Object} municipio
   *                          Municipio para iniciar
   * @param {bool} cambio
   *                      Booleano que indica si se debe colocar el mapa (si es un cambio de municipio)
   */
  function _initMunicipio(municipio, cambio) {
    let farmaciasGuardia = self.showFarmaciasGuardia === true ? 1 : 0;
    self.globalMunicipio = municipio;
    $rootScope.$broadcast('vdesplegable:close');

    if (self.isUsedTheMap === true) {
      self.showTheMap = false;
      //_deleteMapa();
      _hiddenTheMap();
    }

    self.farmacias = [];

    $vFarmaSrv
        .getFarmacias(
            self.query.limit,
            self.query.filter,
            self.query.search,
            self.globalMunicipio,
            moment(self.fecha).format("YYYY-MM-DD"),
            self.tipo
        )
        .then(function (response) {
          if (
              typeof response !== typeof undefined &&
              typeof response.data.informacion !== typeof undefined
          ) {
            self.farmacias = angular.copy(response.data.informacion);
            self.farma_aux = response.data.informacion;
            if (cambio === 1) {
              if (self.globalMunicipio == "Las Palmas de Gran Canaria") {
                //_colocarMapa(self.farma_aux[0], 12);
              } else {
                //_colocarMapa(self.farma_aux[0], 14);
              }
            } else {
              //self.map.setZoom(8);
            }
          } else {
            console.warn("No se han podido obtener las farmacias. -> Municipio", response);
          }
        })
        .catch(function (response) {
          console.warn("No se han podido obtener las farmacias. -> Municipio 2", response);
        });
  }

  /**
   * Funcion que en caso de cambio reinicializa las farmacias
   */
  function _onChangeCheckFarmacias(text) {
    if (text.length == 0 || text === '') {
      self.globalMunicipio = '';
      //self.map.setZoom(8);
      //self.farmacias = [];
      _initFarmacias();
    }
  }

  /**
   * Muestra la info de una farmacia
   * @param {object} e evento
   * @param {object} farmacia farmacia
   */
  /*
  function _showDetail(e, farmacia, info) {
    self.farmacia = farmacia;

    self.map.setCenter(self.map.markers[farmacia.soe].getPosition());
    if (info == 1) {
      self.map.setZoom(19);
      self.map.showInfoWindow("info-farmacia", self.farmacia.soe);
    } else {
      self.map.setZoom(18);
    }

    gotomap();
  }
  */

  /**
   * Función que es en los dispositivos más peuqeños (en los que el mapa aparece arriba del todo) lleva al mapa al
   * seleccionar una farmacia
   */
  function gotomap() {
    if (angular.element($window).width() > 1280) {
      /*
      jQuery([document.documentElement, document.body]).animate(
        {
          scrollTop: 0 / * $('#map').offset().top * /
        },
        600
      );
      */
      const divToMove = document.getElementById('mapy');
      divToMove.scrollIntoView({ behavior: 'smooth' });
    }
  }

  /**
   * Coloca el mapa en una municipio al seleccionarla
   * @param {Object} farma
   *                       Farmacia que nos servirá de centro
   * @param {int} zoom
   *                   Nivel de zoom para colocar el mapa
   */
  /*
  function _colocarMapa(farma, zoom) {

    if (angular.isDefined(farma)) {
      if (!angular.isDefined(farma.contactos_profesionales[0].coordenadas) || farma.contactos_profesionales[0].coordenadas == "") {
        return;
      }
      self.map.setZoom(zoom);
      var lati = parseFloat(
        farma.contactos_profesionales[0].coordenadas.slice(1, farma.contactos_profesionales[0].coordenadas.indexOf(","))
      );
      var long = parseFloat(
        farma.contactos_profesionales[0].coordenadas.slice(
          farma.contactos_profesionales[0].coordenadas.indexOf(",") + 1,
          farma.contactos_profesionales[0].coordenadas.length - 1
        )
      );
      self.map.setCenter({
        lat: lati,
        lng: long
      });
    }
  }
  */

  /**
   * Oculta la info de una farmacia
   */
  /*
  function _hideDetail() {
    self.map.hideInfoWindow("info-farmacia");
    self.map.setZoom(8);
  }
  */

  /**
   * Formatea el telefono xxx.xxx.xxx
   * @param {string} telefono telefono a formatear
   */
  function _formatTelefono(telefono) {
    if (typeof telefono === typeof undefined || telefono === "") {
      return;
    }

    if (telefono.length == 9) {
      return (
          telefono.substring(0, 3) +
          "." +
          telefono.substring(3, 6) +
          "." +
          telefono.substring(6, 9)
      );
    }

    return telefono;
  }

  /**
   * Crear la url para ver la farmacia en google
   * maps y la abre en una ventana nueva.
   * @param {object} farmacia
   */
  function _getUrlSitio(farmacia) {
    let coordenadas = angular.isDefined(farmacia.contactos_profesionales[0].coordenadas) ? farmacia.contactos_profesionales[0].coordenadas.slice(
        1,
        farmacia.contactos_profesionales[0].coordenadas.length - 1
    ) : angular.isDefined(farmacia.contacto_profesional.coordenadas) ? farmacia.contacto_profesional.coordenadas.slice(
        1,
        farmacia.contacto_profesional.coordenadas.length - 1
    ) : '';
    let url = "https://maps.google.com/?q=" + coordenadas;
    let win = window.open(url, "_blank");
    win.focus();
  }

  /**
   * Muestra la ruta para llegar a una farmacia desde la posicion del usuario
   * @param {Object} farmacia
   */
  /*
  function _comoLlegar(farmacia) {
    if (self.currentPositionUsuario === false) {
      self.farmaciaDestino = farmacia.contactos_profesionales[0].coordenadas;
      _geolocalizar(true);
    } else {
      self.farmaciaDestino = farmacia.contactos_profesionales[0].coordenadas;
      $timeout(function () {
        self.showComoLlegar = true;
      }, 500);
    }
  }
  */

  /**
   * Muestra la ventana de informacion de la geolocalizacion del usuario
   */
  /*
  function _showDetailUsuario() {
    self.map.setZoom(19);
    self.map.setCenter(self.map.markers["marker-usuario"].getPosition());
    self.map.showInfoWindow("info-usuario", "marker-usuario");
  }
  */

  // NUEVOS METODOS

  /**
   * Muestra la info de una farmacia
   * @param {object} e evento
   * @param {object} farmacia farmacia
   */
  function _showMarkerInMap(farmacia) {
    self.farmacia = farmacia;

    var device = navigator.userAgent;

    if (device.match(/Iphone/i) || device.match(/Ipod/i) || device.match(/iPhone|iPad|iPod/i)) {
      let coordenadas = farmacia.contactos_profesionales[0].coordenadas.replace('[', '');
      coordenadas = coordenadas.replace(']', '');

      let url = 'https://maps.apple.com/maps?q=' + coordenadas;
      window.location.href = url;

    } else if (device.match(/Android/i)) {
      let coordenadas = farmacia.contactos_profesionales[0].coordenadas.replace('[', '');
      coordenadas = coordenadas.replace(']', '');

      let url = 'geo:0,0?q=' + coordenadas;
      window.location.href = url;

    } else {
      // muestra en el mapa de la propia pagina
      if(angular.isDefined(farmacia.soe)){
        _processMarkerInMap(farmacia, 19, farmacia.soe)
      }
      else if (angular.isDefined(farmacia.rca)) {
        _processMarkerInMap(farmacia, 19, farmacia.rca);
      }
    }
  }

  function _processMarkerInMapTest(farma, zoom, numero) {
    if (angular.isDefined(farma)) {
      self.isUsedTheMap = true;

      if (!angular.isDefined(farma.contactos_profesionales[0].coordenadas) || farma.contactos_profesionales[0].coordenadas == "") {
        return;
      }

      // Parsear los datos de coordenadas

      var lati = parseFloat(
          farma.contactos_profesionales[0].coordenadas.slice(1, farma.contactos_profesionales[0].coordenadas.indexOf(","))
      );

      var long = parseFloat(
          farma.contactos_profesionales[0].coordenadas.slice(
              farma.contactos_profesionales[0].coordenadas.indexOf(",") + 1,
              farma.contactos_profesionales[0].coordenadas.length - 1
          )
      );

      // Verificar existencia del mapa

      // if (!angular.isDefined(self.mapy) || self.mapy === null || self.createdTheMap) {
      if (self.mapy === null) { //  || self.createdTheMap
        self.mapy = new google.maps.Map(document.getElementById("mapy"), {
          /*
          center: {
              lat: lati,
              lng: long
          },
          zoom: zoom,
          mapId: 'search_boutiques_labs'
          */
        });
      }

      if (self.showTheMap === false) {
        self.showTheMap = true;
        _showTheMap();
      }

      //

      let nombre = self.tipo != 'laboratorios' ? 'Farmacia ' : '';
      nombre = nombre + farma.nombre;

      if (angular.isDefined(self.marker) && self.marker instanceof google.maps.Marker) { // google.maps.marker.AdvancedMarkerElement
        //self.marker.setMap(null);
        self.marker.setPosition({ lat: lati, lng: long })
        self.marker.setTitle(nombre);
        infoWindow.setContent(_buildMarkerContent(farma));

      } else {
        self.marker = new google.maps.Marker({
          map: self.mapy,
          position: {
            lat: lati,
            lng: long
          },
          title: nombre,
          id: numero
        });

        infoWindow = new google.maps.InfoWindow();

        self.marker.addListener('click', () => {
          infoWindow.setContent(_buildMarkerContent(farma));
          infoWindow.open(self.mapy, self.marker);
        });
      }

      //

      self.mapy.setZoom(zoom);
      self.mapy.setCenter({
        lat: lati,
        lng: long
      });

      gotomap();
    }
  }

  function _processMarkerInMap(farma, zoom, numero) {
    if (angular.isDefined(farma)) {
      self.isUsedTheMap = true;

      if (!angular.isDefined(farma.contactos_profesionales[0].coordenadas) || farma.contactos_profesionales[0].coordenadas == "") {
        return;
      }

      // Parsear los datos de coordenadas

      var lati = parseFloat(
          farma.contactos_profesionales[0].coordenadas.slice(1, farma.contactos_profesionales[0].coordenadas.indexOf(","))
      );

      var long = parseFloat(
          farma.contactos_profesionales[0].coordenadas.slice(
              farma.contactos_profesionales[0].coordenadas.indexOf(",") + 1,
              farma.contactos_profesionales[0].coordenadas.length - 1
          )
      );

      // Verificar existencia del mapa

      // if (!angular.isDefined(self.mapy) || self.mapy === null || self.createdTheMap) {
      if (self.mapy === null) { //  || self.createdTheMap
        self.mapy = new google.maps.Map(document.getElementById("mapy"), {
          /*
          center: {
              lat: lati,
              lng: long
          },
          zoom: zoom,
          mapId: 'search_boutiques_labs'
          */
        });
      }

      if (self.showTheMap === false) {
        self.showTheMap = true;
        _showTheMap();
      }

      //

      if (angular.isDefined(self.marker) && self.marker instanceof google.maps.Marker) { // google.maps.marker.AdvancedMarkerElement
        self.marker.setMap(null);
      }

      //

      let nombre = self.tipo != 'laboratorios' ? 'Farmacia ' : '';
      nombre = nombre + farma.nombre;

      self.marker = new google.maps.Marker({
        map: self.mapy,
        position: {
          lat: lati,
          lng: long
        },
        title: nombre,
        id: numero
      });

      const infoWindow = new google.maps.InfoWindow();

      self.marker.addListener('click', () => {
        infoWindow.setContent(_buildMarkerContent(farma));
        infoWindow.open(self.mapy, self.marker);
      });

      self.mapy.setZoom(zoom);
      self.mapy.setCenter({
        lat: lati,
        lng: long
      });

      gotomap();
    }
  }

  function _hiddenTheMap() {
    const divToHide = document.getElementById('mapy');
    if (divToHide) {
      divToHide.style.display = 'none';
    }
  }

  function _showTheMap() {
    const divToShow = document.getElementById('mapy');
    if (divToShow) {
      divToShow.style.display = 'block';
    }
  }

  function _deleteMapa() {
    console.log('Eliminar mapa');

    self.mapy = null;

    // Eliminar div mapa

    const divMapa = document.getElementById('mapy');
    if (divMapa) {
      divMapa.remove();
    }

    // Crear div mapa

    const contenedor = document.getElementById('mapydiv');
    const nuevoDiv = document.createElement('div');
    nuevoDiv.id = 'mapy';
    nuevoDiv.style.flex = '1';
    //nuevoDiv.propertiestextContent = 'Este es el nuevo div';
    contenedor.appendChild(nuevoDiv);

    //document.getElementById("mapy").innerHTML = "";


  }

  function _buildMarkerContent(farmacia) {
    const content = document.createElement("div");

    let telefono = self.formatTelefono(farmacia.contactos_profesionales[0].telefono);
    let nombre = self.tipo != 'laboratorios' ? 'Farmacia ' : '';
    nombre = nombre + farmacia.nombre;

    content.classList.add("property");
    content.innerHTML = `
      <div ng-non-bindable="">
        <div id="wrapper-info-farmacia">
          <div class="title-farmacia">${nombre}</div>
          <div class="text-info-farmacia">${farmacia.contactos_profesionales[0].direccion}</div>
          <div class="text-info-farmacia">${farmacia.contactos_profesionales[0].codigo_postal},&nbsp;${farmacia.contactos_profesionales[0].municipio}</div>
          <div class="text-info-farmacia">${farmacia.contactos_profesionales[0].provincia}</div>
          <div class="text-info-farmacia">Tlf.&nbsp;${telefono}</div>
          <div id="guardia" class="text-info-farmacia">${farmacia.horarios[0].tipo}</div>
          <div class="text-info-farmacia">
            <div><a href="https://maps.apple.com/maps?q=${farmacia.contactos_profesionales[0].direccion},${farmacia.contactos_profesionales[0].codigo_postal},${farmacia.contactos_profesionales[0].municipio},${farmacia.contactos_profesionales[0].provincia}" target="_blank" style="color:blue;">Ver en Google maps</a></div>
          </div>
        </div>
      </div>
      `;
    return content;
  }
}

/**
 * Añade al mapa una clase cuando se hace scroll (sticky)
 * @returns {undefined}
 */
function _onScroll() {
  var mapa = angular.element(document.querySelector("#map"));
  mapa.addClass("mapa-scroll");
}

function queryString(str){
  var n = str.indexOf('?');
  if( n === -1){
    return '?';
  }
  else{
    return '&';
  }
}

/*Convierte contindo campo Fecha y Hora*/
function parseYMDHM(s) {
  var b = s.split(/\D+/);
  return new Date(b[0], --b[1], b[2], b[3], b[4], b[5]||0, b[6]||0);
}
document.getElementById("ActualizaFechaHora").onclick = function() {
  vBuscadorFarmaciasComm();
  //document.getElementById("searchform").submit();
};
/**
 * Servicio para obtener las farmacias.
 * @param {*}
 * @param {*}
 */
function vFarmaSrv($http, $q) {
  return {
    getFarmacias: function (
        limit,
        filter,
        b,
        municipio,
        fecha,
        tipo
    ) {
      var defered = $q.defer();
      var promise = defered.promise;
      var url_farmacias = object.farmacias;

      url_farmacias += queryString(url_farmacias) + 'estilo=completo';
      console.log('url_farmacias:' + url_farmacias);
      if (tipo=='guardiaabiertas'){

        //if (municipio==''){municipio='cadiz'}


        //Para poder seleccionar desde la página la fecha/hora de las farmacias de guardia abiertas.
        /*var FechaHora = document.getElementById('FechaHora').value;
        FechaActual=parseYMDHM(FechaHora);
        if (FechaActual==''){
          var FechaActual = new Date;
        };
        console.log("FechaActual: " + FechaActual);*/


        var intervalId = window.setInterval(function(){
          var FechaGuardia = new Date;
          var Anio = FechaGuardia.getFullYear();
          var Mes = FechaGuardia.getMonth() + 1;
          Mes = ('0' + Mes).slice(-2);
          var Dia = ('0' + FechaGuardia.getDate()).slice(-2);
          var minutes = ('0' + FechaGuardia.getMinutes()).slice(-2);
          var hour = ('0' + FechaGuardia.getHours()).slice(-2);
          var seconds = ('0' + FechaGuardia.getSeconds()).slice(-2);
          var FechaActual=Dia+'/'+Mes+'/'+Anio;
          var HoraActual=hour+':'+minutes+':'+seconds;
          document.getElementById("FechaHoraGuardia").innerHTML="<button class='vc_general vc_btn3 vc_btn3-size-md vc_btn3-shape-square vc_btn3-style-modern vc_btn3-icon-left vc_btn3-color-grey' style='cursor:default;'><i class='vc_btn3-icon far fa-clock'></i>"+ FechaActual+' - '+HoraActual+ "</button>";
        }, 1000);
        var FechaActual = new Date;
        var Segundos = ('0' + FechaActual.getSeconds()).slice(-2);
        var Minutos = ('0' + FechaActual.getMinutes()).slice(-2);
        var Horas = ('0' + FechaActual.getHours()).slice(-2);

        var AnioActual = FechaActual.getFullYear();
        var MesActual = FechaActual.getMonth() + 1;
        MesActual = ('0' + MesActual).slice(-2);
        var DiaActual = ('0' + FechaActual.getDate()).slice(-2);

        var FechaActualCompleta=AnioActual+'-'+MesActual+'-'+DiaActual+' '+Horas+':'+Minutos;


        var fecha_inicio=AnioActual+'-'+MesActual+'-'+DiaActual
        var hora_inicio = Horas+':'+Minutos+':'+Segundos;

        var FechaSiguiente = new Date();
        FechaSiguiente.setDate(FechaSiguiente.getDate() + 1);
        var AnioSiguiente = FechaSiguiente.getFullYear();
        var MesSiguiente = FechaSiguiente.getMonth() + 1;
        MesSiguiente = ('0' + MesSiguiente).slice(-2);
        var DiaSiguiente = ('0' + FechaSiguiente.getDate()).slice(-2);
        FechaSiguiente = AnioSiguiente+'-'+MesSiguiente+'-'+DiaSiguiente;

        var Fecha1='';
        var Hora1='';
        var Fecha2='';
        var Hora2='';

        if ( Horas<22 && ( Horas>9 || ( Horas==9 && Minutos>30 ) ) ) {
          Fecha1=fecha_inicio;
          Hora1=hora_inicio;
          Fecha2=fecha_inicio;
          Hora2="23:59:59";
        } else if ( Horas>21 && (Horas<=23 && Minutos<=59) ) {
          Fecha1=fecha_inicio;
          Hora1=hora_inicio;
          Fecha2=FechaSiguiente;
          Hora2="21:59:59"
        } else {
          Fecha1=fecha_inicio;
          Hora1=hora_inicio;
          Fecha2=fecha_inicio;
          Hora2="21:59:59"
        }
        url_farmacias += queryString(url_farmacias) + 'fecha_inicio=' + encodeURI(Fecha1);
        url_farmacias += queryString(url_farmacias) + 'hora_inicio=' + encodeURI(Hora1);
        url_farmacias += queryString(url_farmacias) + 'fecha_fin=' + encodeURI(Fecha1);
        url_farmacias += queryString(url_farmacias) + 'hora_fin=' + encodeURI(Hora1);
        //url_farmacias += queryString(url_farmacias) + 'fecha=' + FechaActualCompleta;
      } else {
        if(angular.isDefined(fecha)){
          url_farmacias += queryString(url_farmacias) + 'fecha=' + fecha;
        }
      }
      /*if(angular.isDefined(fecha)){
        url_farmacias += queryString(url_farmacias) + 'fecha=' + fecha;
      }*/
      if(angular.isDefined(municipio)){
        if(tipo=='guardia'){
          url_farmacias += queryString(url_farmacias) + 'zona=' + encodeURI(municipio);
        } else if (tipo=='guardiaabiertas'){
          url_farmacias += queryString(url_farmacias) + 'zona=' + encodeURI(municipio);
        } else {
          url_farmacias += queryString(url_farmacias) + 'municipio=' + encodeURI(municipio);
        }
      }
      if(angular.isDefined(b)){
        url_farmacias += queryString(url_farmacias) + 'b=' + b;
      }
      if(angular.isDefined(limit) && limit>30){
        url_farmacias += queryString(url_farmacias) + 'limit=' + limit;
      } else{
        url_farmacias += queryString(url_farmacias) + 'limit=999';
      }
      if(angular.isDefined(fecha)){
        //url_farmacias += queryString(url_farmacias) + 'filter=' + filter; //2022-02-04 No muestra todas las farmacias de guardia
      }

      console.log('tipo:' + tipo + ' - url: ' + url_farmacias);

      // query
      $http({
        method: "GET",
        url: encodeURI(url_farmacias),
        headers: {
          "Content-Type": undefined
        }
      })
          .then(function (response) {
            if (typeof response.data.error === "string") {
              defered.reject(response.data.error);
              return;
            }

            if (typeof response.data === "string") {
              defered.reject(response.data);
              return;
            }

            defered.resolve(response);
          })
          .catch(function (err /*status*/) {
            console.warn(object.farmacias);
            defered.reject(err);
          });

      return promise;
    },

    getMunicipios: function (b) {
      var defered = $q.defer();
      var promise = defered.promise;
      var jFormData = new FormData();

      // query
      $http({
        method: "GET",
        url: encodeURI(object.municipios + '?b=' + b + '&uuid=' + object.uuid),
        data: jFormData,
        headers: {
          "Content-Type": undefined
        }
      })
          .then(function (response) {
            if (typeof response.data.error === "string") {
              defered.reject(response.data.error);
              return;
            }

            if (typeof response.data === "string") {
              defered.reject(response.data);
              return;
            }

            if(response.data.informacion.length == 32){
              response.data.informacion.shift();
            }

            defered.resolve(response);
          })
          .catch(function (err /*status*/) {
            defered.reject(err);
          });

      return promise;
    }
  };
}

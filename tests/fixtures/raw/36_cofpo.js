/////////////////////////////////////////////////////////////////////////////////////////////////
//FOOTER.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////
var hiddenId;
var urlActual = location.href;

document.addEventListener("DOMContentLoaded", function(event) {

		

       // 20-06-25: Reemplazar los mapas de la página de contacto por imágenes de los mapas con enlace a google maps. Tras los cambios de google en su api de mapas no funcionan los mapas del tema.
       if( urlActual.includes('/contacto') ){
            const mapa_ponte = document.querySelector("#principal > div.ancho-limitado.content.contacto > div.secciones-interior > div.seccion.dos_columnas_no_superpuestas.derecha > div > div.mitad_fondo.fondo_mapa");            
            if(mapa_ponte){
                const containerMapa = mapa_ponte.children;                
                containerMapa[0].remove();
                mapa_ponte.innerHTML = `
                    <a href='https://www.google.com/maps/place/Colegio+de+Farmac%C3%A9uticos+de+Pontevedra/@42.4315047,-8.649653,17z/data=!3m1!4b1!4m6!3m5!1s0xd2f71dac8ab8ec7:0xc877fc0d5b1df93a!8m2!3d42.4315047!4d-8.649653!16s%2Fg%2F11b6d01fs9?entry=ttu&g_ep=EgoyMDI1MDYxNi4wIKXMDSoASAFQAw%3D%3D' target='_blank'>
                        <img src='https://cofpo.org/wp-content/uploads/Publico/2025/06/cofpo_map_ponte.png' >                        
                    </a>
                `;
            }
            const mapa_vigo = document.querySelector("#principal > div.ancho-limitado.content.contacto > div.secciones-interior > div.seccion.dos_columnas_no_superpuestas.izquierda > div > div.mitad_fondo.fondo_mapa");            
            if(mapa_vigo){
                const containerMapa = mapa_vigo.children;                
                containerMapa[0].remove();
                mapa_vigo.innerHTML = `
                    <a href='https://www.google.es/maps/place/Colexio+Oficial+de+Farmac%C3%A9uticos/@42.2277922,-8.7330669,16z/data=!3m1!4b1!4m6!3m5!1s0xd2f620df23bd8bd:0xd009b8803068992!8m2!3d42.2277883!4d-8.730492!16s%2Fg%2F1z44bh6yb?hl=es&entry=ttu&g_ep=EgoyMDI1MDYxNi4wIKXMDSoASAFQAw%3D%3D' target='_blank'>
                        <img src='https://cofpo.org/wp-content/uploads/Publico/2025/06/cofpo_map_vigo.png' >
                    </a>
                `;
            }
       }
    
    
        //Eliminar un lightbox de eventOn ya que al pinchar en un evento cargaba 2
        if( urlActual.includes("/event-directory/") || urlActual.includes("/colegiados/formacion/formacion-colegial/")  || urlActual.includes("/inicio/comunicacion/dias-conmemorativos/") ){
            var eventOn = document.querySelectorAll('.evo_lightboxes');
            if(eventOn){
                if(eventOn.length > 1){
                    for(var j = 1; j < eventOn.length; j++){
                        eventOn[j].remove();
                    }
                }
            }
        }
        
    

		// Formulario búsqueda: Hacer que solo se vea la lupa y al hacer click se expanda
		var searchForm = document.querySelector('.searchform');
		var searchBtn = document.querySelector('#searchsubmit');
		var inputSearch = document.querySelector('#s');
		
		inputSearch.style.width = '0px';
		inputSearch.value = '';

		searchBtn.addEventListener('click', (e) =>{
			if(inputSearch.value == ''){
				inputSearch.style.width = '215px';
				inputSearch.style.borderBottom = '1px solid #6F6F6F';
				inputSearch.focus();
			}
		})
		inputSearch.addEventListener('focusout', () => {
			if(inputSearch.value == ''){
				inputSearch.style.width = '0px';
				inputSearch.style.borderBottom = '';
			}
		})
		// Fin Formulario búsqueda

		//Añadir el título de la página a las migas de pan
		var breadCrum = document.querySelector('.breadcrumbs');
		var h1 = document.querySelector('h1.noline');
		if(breadCrum && h1){
			var tmp = `<span property="itemListElement" typeof="ListItem">
							<a property="item" typeof="WebPage" title="${h1.innerHTML}" href="" class="post post-page">
								${h1.innerHTML}
							</a><meta property="position">
						</span>`;
			var html = breadCrum.innerHTML;
			html = html +"  »  "+tmp;
			breadCrum.innerHTML = html;
        }
        
        //Eliminar Privado: de las migas de pan
        var migas = document.querySelector('div.contenido-title div.breadcrumbs');
        if(migas){
            var migasNew = migas.innerHTML.replace(/Privado:/g,'');
            migas.innerHTML = migasNew;
        }


		//Eliminar la palabra Privado: de los títulos
		var titulo = document.querySelector("#title > div > div > div > div > h1");
		if(titulo){
			var txtTit = titulo.innerHTML;
			txtTit = txtTit.replace("Privado:","");
			titulo.innerHTML = txtTit;
		}

		var principal = document.querySelector("#principal");
		if(principal){
			principal.style.visibility = "visible";
		}

		var fotos = document.querySelectorAll("dl.gallery-item dt a");

		lightbox.option({
		'resizeDuration': 200,
		'wrapAround': true,
			'albumLabel': "Imagen %1 de %2"
		})


		fotos.forEach(function(foto) {
			foto.setAttribute("data-lightbox", "galeria");
		});

		var divContacto = document.querySelector("div.derecha");
		if( divContacto != null ){
			divContacto.style.marginBottom = "35px";
			divContacto.style.paddingBottom = "35px";
			divContacto.style.borderBottom = "2px solid #009874";
		}
		
	// ANULAR RSS
	//	// Añadir rss a menús de redes sociales del footer y del header
	//	var litwitterHeader = document.querySelector(".twitter_24").parentElement;
	//	var redesHeader = litwitterHeader.parentElement;
	//	var redesFooter =  document.querySelector("#redes-sociales-footer");

	//	var url = "https://cofpo.org/canales-de-noticias-rss/";
	//	//url = url.replace("https://", "news:");
	//	var template = `
	//		<li><a target="_blank" title="Suscríbete a nuestro canal de noticias" href="${url}" class="twitter_24"><span class="fa fas fa-rss"></span></a></li>
	//	`;
	//	redesHeader.innerHTML += template;
	//	redesFooter.innerHTML += template;


		
		//ACCIONES PARA EL FORMULARIO DE FARMACIAS DE GUARDIA
		var select2 = document.querySelector("#ff-localidades");
		var fecha = document.querySelector("#ff-fecha");
		if(select2){
			select2.setAttribute("required","");
		}
		if(fecha){
			fecha.setAttribute("required","");
		}

		hiddenId = document.createElement("input");
		hiddenId.setAttribute("type", "hidden");
		hiddenId.setAttribute("name", "idMunicipio");
		var form = document.querySelector("#formFarmacias");
		if( form != null ){
            form.appendChild(hiddenId);
			cargarMunicipios();
		}

		//Eliminar mapa y tabla con horarios de expacioweb de las paginas del plugin wp job manager
		if( !window.location.href.includes("/zona-privada/") ){
			var divHorarios = document.querySelector("#horarios-semana");
			if(divHorarios !=  null){
				divHorarios.remove();
			}
			var divMapa = document.querySelector("#sidebar");
			if(divMapa !=  null){
				divMapa.remove();
			}
		}

  });



	async function cargarMunicipios(){

		var select =  document.querySelector("#ff-localidades");
		var options = document.querySelectorAll("#ff-localidades > option");

		var requestMunicipios = await fetch("https://farmacias.cofpo.org/municipios.php" , {
			method: "POST",
			headers:{
							'Content-Type': 'application/x-www-form-urlencoded'
						}
		});

		var municipios = await requestMunicipios.json();
        
        /*
		for(var i = 1; i < options.length; i++){
			var option = options[i];

            var municipio = municipios.filter( mun => mun.nombre == option.text );
            option.setAttribute("id", municipio[0].id);
            
        }
        */
        
        var opt = '<option></option>';
        municipios.forEach(function(municipio){
            opt += `<option value="${municipio.nombre}" id="${municipio.id}">${municipio.nombre}</option>`;
        });
        select.innerHTML = opt;
	}
		
	document.addEventListener("DOMContentLoaded", function(event) {
		var hayTags;

		var listadoPublicaciones = document.querySelector("ul.job_listings");
		if( listadoPublicaciones ){
			listadoPublicaciones.style.display = "none";
		}


		if( urlActual.includes("/listado-de-trabajos/") ){
				//Cambiamos el formulario de busqueda de trabajos ya que el que trae no busca nada
				newSearchForm();
				
				setTimeout(() => {
					hayTags = tags();					
				}, 1000);
		}

		//Ajustes visuales
		var pub = document.querySelector("#job-manager-job-dashboard > table > thead > tr > th.job_title");
		if(pub){
			pub.textContent = "Publicación";
		}
		var caduca = document.querySelector("#job-manager-job-dashboard > table > thead > tr > th.expires");
		if(caduca){
			caduca.textContent = "La Publicación caduca";
		}
		var btnenviar = document.querySelector("#job_preview_submit_button");
		if(btnenviar){
			btnenviar.value = "Publicar";
		}
		var txtprevisualizar = document.querySelector("div.job_listing_preview_title h2");
		if(txtprevisualizar){
			txtprevisualizar.textContent = "¿Continuar?";
			txtprevisualizar.style.visibility = "visible";
		}
		var confirmacionpublicado = document.querySelector("div.ancho-limitado"); 
		if(confirmacionpublicado){
			//console.log(confirmacionpublicado.innerHTML);
		}
		var borrador = document.querySelector("div.job-manager-info");
		if(borrador){
			var html = borrador.innerHTML;
			var newhtml = html.replace("Borrador de trabajo guardado. Los borradores de trabajos se pueden reanudar desde el", "Borrador guardado correctamente. Los borradores se pueden reanudar desde el");
			borrador.innerHTML = newhtml;
		}
		var logueado = document.querySelector("#logueado");

		if(logueado){
			if(logueado.value == 0 && urlActual.includes("/escritorio-de-trabajos/") ){
				var div = document.querySelector("div.contenedor-farmacias");
				div.innerHTML = "<h1>Usted no está registrado. Si tiene cuenta <a href='https://cofpo.org/wp-login.php'>Inicie sesión</a> para administrar sus publicaciones. Si no tiene cuenta, para modificar y/o borrar sus publicaciones envíe un correo a cofpontevedra.web@cofpo.org<h1>";
			}
		}

		//Si estamos en la pagina de una publicación llamamos a la función que añade el boton y hace ajustes visuales
		if( urlActual.includes("/trabajo/") ){
				//Función que añade el botón de inscripción en ofertas en las páginas individuales de cada oferta además del resto de acciones como ocultar campos en caso de datos anónimos.
				ajustesPublicacionesIndividuales();
					
		}

		var btnSubmitJob = document.querySelector("#submit-job-form input[name='submit_job']");
		if (btnSubmitJob){
			btnSubmitJob.value = 'Continuar';
		}

		
		//FIN ajustes visuales

		var select =  document.querySelector("#ff-localidades");
		if(select){
			document.querySelector("#ff-localidades").onchange =  function(e){
				var opcion = select.options[select.selectedIndex];
				if(opcion){
					var municipio = "'"+opcion.value+"'";
					var option = document.querySelector("[value="+municipio+"]");
					var id = option.getAttribute("id");
					hiddenId.value = id;
				}
			};
		}
	
		//////////////////////////////
		//BUSCADOR
		//////////////////////////////
		function newSearchForm(){
			var searchForm = document.querySelector(".search_jobs");
			if(searchForm){
				searchForm.style.backgroundColor = "#97DECC";
				searchForm.innerHTML = `
						<input type="text" id="campoBusqueda" placeholder="Busca publicaciones filtrando por localidad, oferta, demanda, farmacéutico, auxiliar..." />
						<p style="font-weight: normal;">Filtrar por:</p>
						<p id="checkTipo"><span style="font-weight: normal;">Tipo de publicación:</span>
							<input type="checkbox" id="oferta" name="tipo" value="oferta">
							<label for="oferta" style="padding-left: 0px">Oferta</label>
							<input type="checkbox" id="demanda" name="tipo" value="demanda">
							<label for="demanda" style="padding-left: 0px">Demanda</label>
						</p>
						<p id="checkCategoria"><span style="font-weight: normal;">Categoría:</span>
							<input type="checkbox" id="farmaceutico" name="categoria" value="farmacéutico">
							<label for="farmaceutico" style="padding-left: 0px">Farmacéutico</label>
							<input type="checkbox" id="auxiliar" name="categoria" value="auxiliar">
							<label for="auxiliar" style="padding-left: 0px">Auxiliar</label>
                            <input type="checkbox" id="tecnico" name="categoria" value="tecnico">
							<label for="tecnico" style="padding-left: 0px">Técnico</label>
						</p>
				`;
				searchForm.style.visibility = "visible";
			}
		}
		var checkTipo = document.querySelector("#checkTipo");
		var checkCategoria = document.querySelector("#checkCategoria");
		var buscador = document.querySelector("#campoBusqueda");

		if(checkCategoria){
			checkCategoria.addEventListener('change', function(e){
				filtro();
			});
		}

		if(checkTipo){
			checkTipo.addEventListener('change', function(e){
				filtro();
			} );
		}
		
		if(buscador){
			buscador.addEventListener("input", () => {
				filtarTexto();
			} )
		}

		function filtro(){
			var oferta = document.querySelector("#oferta");
			var demanda = document.querySelector("#demanda");
			var farmaceutico = document.querySelector("#farmaceutico");
			var auxiliar = document.querySelector("#auxiliar");
            var tecnico = document.querySelector("#tecnico");

			var publicaciones = document.querySelectorAll("ul.job_listings > li");

			publicaciones.forEach((publicacion) => {
					var muestra = false;
					var atributoVisible = publicacion.getAttribute("data-visible");

					var campos = publicacion.childNodes[1].children[3].children;
					var valorTipo = campos[0].textContent.toLowerCase().trim().split(":")[1].trim();
					var valorCategoria = campos[1].textContent.toLowerCase().trim().split(":")[1].trim();
					var valorTotal = valorTipo+" "+valorCategoria;

					//Si atributoVisible es null quiere decir que no se filtro aun por texto
					//Si es igual a true se busco por texto y se muestra
					//Si es igual a false se busco por texto y NO se muestra

					if( atributoVisible == null ){
							muestra = condiciones(oferta, demanda, farmaceutico, auxiliar, tecnico, muestra, valorTipo, valorCategoria);
					}else if( atributoVisible == "true" ){
							muestra = condiciones(oferta, demanda, farmaceutico, auxiliar, tecnico, muestra, valorTipo, valorCategoria);
					}


					if( muestra ){
						publicacion.classList.remove("ocultarPublicacion");
					}else{
						publicacion.classList.add("ocultarPublicacion");
					}
			});
		}

		function filtarTexto(){
				
				var valorBuscado = buscador.value.toLowerCase();
				var publicaciones = document.querySelectorAll("ul.job_listings > li");	
				
				publicaciones.forEach((publicacion) => {
					var valores = [];

					var campos = publicacion.childNodes[1].children[3].children;

					var titulo = publicacion.children[0].children[1].textContent.toLowerCase().trim();
					var muestra = false;
					var cadena = titulo;

					for(var i = 0; i < campos.length; i++){
						if( !campos[i].classList[0].includes("date") ){
							valores.push(campos[i].textContent.toLowerCase().trim().split(":")[1]);
						}
					}

					for(var j = 0; j <  valores.length; j++){
						cadena = cadena+""+valores[j];
						if( cadena.includes(valorBuscado) ){
							muestra = true;
							break;
						}else{
							muestra = false;
						}
					}

					if( muestra ){
						publicacion.classList.remove("ocultarPublicacion");
						publicacion.setAttribute("data-visible", "true");
					}else{
						publicacion.classList.add("ocultarPublicacion");
						publicacion.setAttribute("data-visible", "false");

					}				
				} )
		}
		// function condiciones(oferta, demanda, farmaceutico, auxiliar, muestra, valorTipo, valorCategoria){

		// 				if( oferta.checked == false && demanda.checked == false && farmaceutico.checked == false && auxiliar.checked == false ){
		// 					muestra = true;
		// 				}
		// 				if( oferta.checked == true && demanda.checked == false && farmaceutico.checked == false && auxiliar.checked == false ){
		// 					if( valorTipo == oferta.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == true && demanda.checked == true && farmaceutico.checked == false && auxiliar.checked == false ){
		// 					if( valorTipo == oferta.value.trim() || valorTipo == demanda.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == true && demanda.checked == true && farmaceutico.checked == true && auxiliar.checked == false ){
		// 					if( (valorTipo == oferta.value.trim() || valorTipo == demanda.value.trim()) && valorCategoria == farmaceutico.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == true && demanda.checked == true && farmaceutico.checked == true && auxiliar.checked == true ){
		// 					if( (valorTipo == oferta.value.trim() || valorTipo == demanda.value.trim()) && (valorCategoria == farmaceutico.value.trim() || valorCategoria == auxiliar.value.trim()) ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == false && demanda.checked == true && farmaceutico.checked == true && auxiliar.checked == true ){
		// 					if( valorTipo == demanda.value.trim() && (valorCategoria == farmaceutico.value.trim() || valorCategoria == auxiliar.value.trim()) ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == false && demanda.checked == false && farmaceutico.checked == true && auxiliar.checked == true ){
		// 					if( valorCategoria == farmaceutico.value.trim() || valorCategoria == auxiliar.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == false && demanda.checked == false && farmaceutico.checked == false && auxiliar.checked == true ){
		// 					if( valorCategoria == auxiliar.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == false && demanda.checked == true && farmaceutico.checked == false && auxiliar.checked == false ){
		// 					if(  valorTipo == demanda.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == false && demanda.checked == true && farmaceutico.checked == true && auxiliar.checked == false ){
		// 					if(  valorTipo == demanda.value.trim() && valorCategoria == farmaceutico.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == false && demanda.checked == false && farmaceutico.checked == true && auxiliar.checked == false ){
		// 					if( valorCategoria == farmaceutico.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == true && demanda.checked == false && farmaceutico.checked == false && auxiliar.checked == true ){
		// 					if( valorTipo == oferta.value.trim()  && valorCategoria == auxiliar.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == true && demanda.checked == false && farmaceutico.checked == true && auxiliar.checked == false ){
		// 					if( valorTipo == oferta.value.trim()  && valorCategoria == farmaceutico.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == false && demanda.checked == true && farmaceutico.checked == false && auxiliar.checked == true ){
		// 					if( valorTipo == demanda.value.trim() && valorCategoria == auxiliar.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == true && demanda.checked == false && farmaceutico.checked == true && auxiliar.checked == true ){
		// 					if( valorTipo == oferta.value.trim() && (valorCategoria == farmaceutico.value.trim() || valorCategoria == auxiliar.value.trim()) ){
		// 						muestra = true;
		// 					}
		// 				}
		// 				if( oferta.checked == true && demanda.checked == true && farmaceutico.checked == false && auxiliar.checked == true ){
		// 					if( (valorTipo == oferta.value.trim() || valorTipo == demanda.value.trim()) && valorCategoria == auxiliar.value.trim() ){
		// 						muestra = true;
		// 					}
		// 				}

		// 				return muestra;
		// }
        function condiciones(oferta, demanda, farmaceutico, auxiliar, tecnico, muestra, valorTipo, valorCategoria) {
            // Arrays de filtros activos
            const tipos = [oferta, demanda].filter(t => t.checked);
            const categorias = [farmaceutico, auxiliar, tecnico].filter(c => c.checked);

            // Caso base: si no hay ningún filtro activo, siempre muestra
            if (tipos.length === 0 && categorias.length === 0) {
                return true;
            }

            // Si hay filtros de tipo (oferta/demanda)
            if (tipos.length > 0) {
                // El valorTipo debe coincidir con alguno de los seleccionados
                const tipoOk = tipos.some(t => valorTipo === t.value.trim());

                // Si también hay categorías, se requiere coincidencia doble
                if (categorias.length > 0) {
                    const categoriaOk = categorias.some(c => valorCategoria === c.value.trim());
                    return tipoOk && categoriaOk;
                }

                // Si no hay categorías, solo importa el tipo
                return tipoOk;
            }

            // Si no hay tipos pero sí categorías → validar por categoría
            if (categorias.length > 0) {
                return categorias.some(c => valorCategoria === c.value.trim());
            }

            // Si no cae en ningún caso (seguridad)
            return false;
        }



		//////////////////////////////
		//FIN BUSCADOR
		//////////////////////////////


        //Detectamos cuando finalizan todas las llamadas ajax, ya que la pagina del listado de trabajos carga los trabajos por ajax
        if( urlActual.includes("/listado-de-trabajos/") ){
            $( document ).ajaxStop(function() {
                 hayTags = tags();
                 filtro();			
            })
        }
		


		function tags(){
				
					//Cambiamos los colores al tag de categoría en función de si su valor es Auxiliar o Farmacéutico
					var tagsCategoria = document.querySelectorAll(".categoria");
					tagsCategoria.forEach( (tag) => {
						if(tag.textContent == "Auxiliar"){
							tag.parentElement.style.backgroundColor  = "#97DECC";
							tag.parentElement.style.color  = "black";

						}else if(tag.textContent == "Técnico" || tag.textContent == "Tecnico"){
							tag.parentElement.style.backgroundColor  = "#17a2b8";
							tag.parentElement.style.color  = "white";						
						}else if(tag.textContent == "Farmacéutico"){
							tag.parentElement.style.backgroundColor  = "#971892";
							tag.parentElement.style.color  = "white";						
						}
					} )
			

					//Cambiamos los colores del tag de tip en función de si su valor es Oferta o Demanda
					var tagsTipo = document.querySelectorAll(".tipo");
					tagsTipo.forEach( (tag) => {
						if(tag.textContent == "Oferta"){
							tag.parentElement.style.backgroundColor  = "#ffc107";
							tag.parentElement.style.color  = "black";

						}else if(tag.textContent == "Demanda"){
							tag.parentElement.style.backgroundColor  = "#dc3545";
							tag.parentElement.style.color  = "white";						
						}
					} );

					if( listadoPublicaciones ){
						listadoPublicaciones.style.display = "block";
					}

					return tags;
			} // fin tags()


	})

		function ajustesPublicacionesIndividuales(){			
				var valorAnonimos;
				var emailValue;



				//Cambiamos el color del tag tipo de publicacion
				var tipo = document.querySelector(".tipo");

				if(tipo){
					if(tipo.textContent == "Oferta"){
						tipo.parentElement.style.backgroundColor  = "#ffc107";
						//tipo.parentElement.setAttribute("style", "background-color: yellow !important");
						tipo.parentElement.style.color  = "black";

					}else if(tipo.textContent == "Demanda"){
						tipo.parentElement.style.backgroundColor  = "#dc3545";
						tipo.parentElement.style.color  = "white";						
					}
				}

				//Cambiamos los colores al tag de categoría en función de si su valor es Auxiliar o Farmacéutico
				var categoria = document.querySelector(".categoria");
				if(categoria){
					if(categoria.textContent == "Auxiliar"){
						categoria.parentElement.style.backgroundColor  = "#97DECC";
						categoria.parentElement.style.color  = "black";

					}else if(categoria.textContent == "Técnico" || categoria.textContent == "Tecnico"){
						categoria.parentElement.style.backgroundColor  = "#17a2b8";
						categoria.parentElement.style.color  = "white";						
					}else if(categoria.textContent == "Farmacéutico"){
						categoria.parentElement.style.backgroundColor  = "#971892";
						categoria.parentElement.style.color  = "white";						
					}
				}

				//Añadimos el div con el boton y el correo que se mostrará al pulsar el botón y desplegar el div
				if( urlActual.includes("/trabajo/") ){
		
					document.querySelector("#btnInscripcion").addEventListener('click', (e)=>{
						var div = document.querySelector("#datosInscripcion");
						div.classList.toggle('ocultardiv');
					} )

				}



		} //cierre ajustesPublicacionesIndividuales()
        
        function downloadPrivClick(e) {
			e.preventDefault();

			var dir = this.getAttribute('data-dir');
			var nomFile = this.getAttribute('data-name');
			var root = this.getAttribute('data-root');

			$.ajax({
					url: "/wp-admin/admin-ajax.php",
					type: 'POST',
					async: false,
					data: {
						'action':'copyFile',
						'root' : root,
						'dir' : dir,
						'nomFile' :  nomFile
						},
					success: function(res){
						if(res.trim() == "10"){

							var tmp = "https://cofpo.org/wp-content/tmpdown/"+nomFile;
							var nuevoEnlace = document.createElement('a');
							nuevoEnlace.setAttribute('href', tmp);
							nuevoEnlace.setAttribute('download','');

							nuevoEnlace.setAttribute("type", "hidden"); 
							document.querySelector('body').appendChild(nuevoEnlace);  

							nuevoEnlace.click();
							nuevoEnlace.remove();
							
							$.ajax({
								url: "/wp-admin/admin-ajax.php",
								type: 'POST',
								data: {
									'action':'deleteFile',
									'nomFile' :  nomFile
									},
							})
				
						}else{
							swal("En estos momentos tenemos problemas técnicos con las descargas. Vuelva a probar en unos minutos. Si el problema persiste póngase en contacto con el colegio", "", "error");
						}
					}
			})                		
		}
		
		function accordionClick() {
			this.classList.toggle("active");
			var panel = this.nextElementSibling;
			while(!panel.matches("#acordeonpanel")){
				panel = panel.nextElementSibling;
			}
			
			if (panel.style.maxHeight){
				panel.style.maxHeight = null;
			} else {
				// panel.style.maxHeight = panel.scrollHeight + "px";
				panel.style.maxHeight = "100%";
			} 
		}
		
		function historyClick() {
			this.classList.toggle("active");
			var panel = this.nextElementSibling;
			while(!panel.matches("#historypanel")){
				panel = panel.nextElementSibling;
			}
			
			if (panel.style.maxHeight){
				panel.style.maxHeight = null;
			} else {
				// panel.style.maxHeight = panel.scrollHeight + "px";
				panel.style.maxHeight = "100%";
			} 
		}
		
		function togglerClick() {
			this.classList.toggle("active");
			var panel = this.nextElementSibling;				
			if (panel.style.maxHeight){
										panel.style.height = "0px";
										panel.style.overflow = "hidden";
										panel.style.visibility = "hidden";
										panel.style.opacity = 0;
				panel.style.maxHeight = null;
			} else {
				// panel.style.maxHeight = panel.scrollHeight + "px";
				panel.style.maxHeight = "100%";
										panel.style.height = null;
										panel.style.overflow = null;
										panel.style.visibility = null;
										panel.style.opacity = null;
			} 
        }
        
/////////////////////////////////////////////////////////////////////////////////////////////////
//FIN FOOTER.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////



/////////////////////////////////////////////////////////////////////////////////////////////////
//PAGE.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////
        /////////////////////////////////////////////////
        //FARMACIAS DE GUARDIA
        /////////////////////////////////////////////////
        if( urlActual.includes("/farmacias-de-guardia") ){
            var idMunicipio, municipio, fecha, chart, hoy;
            var horGuardias = [];
            var municipios = [];
			var farmaciasGuardia = [];
            var divMapa = document.querySelector('.mapa-farmacias');
            var divFarmacias = document.querySelector('.contenedor-farmacias');
            var divSpinner = document.querySelector('#spinner');
            var txtFarma = document.querySelector("div#nfarmacias > span");
            var mensajeFarmacias = document.querySelector("#nfarmacias");

            if(txtFarma){
                txtFarma.innerHTML = ""; 
                txtFarma.style.display = "none";
            }
            if(divMapa){
                divMapa.style.display = "none";
            }
            if(divFarmacias){
                divFarmacias.style.display = "none";
            }
            if(divSpinner){
                divSpinner.style.display = "none";
            }
            if(mensajeFarmacias){
                mensajeFarmacias.style.display = "none";
            }

            document.addEventListener("DOMContentLoaded", function(event) {
                //Quitar opción seleccionada select
                $("#ff-localidades").val('').trigger('change');

                var inputIdMun = document.querySelector("#idMun");
                var inputFecha = document.querySelector("#fecha");
                if(inputIdMun){
                    idMunicipio = inputIdMun.value;
                }
                if(inputFecha){
                    fecha = inputFecha.value;
                }
                
                if( idMunicipio != "" && fecha != "" ){
                    cargarFarmaciasGuardia();
                }

                var formularioFarmacias = document.querySelector("#formFarmacias");
                if(formularioFarmacias){
                    formularioFarmacias.addEventListener("submit", (e) => {
                        e.preventDefault();
                        cargarFarmaciasGuardia();
                    } );
                }

                
                $('#ff-fecha').on('change', function (e) {
                    var select =  document.querySelector("#ff-localidades");
                    var opcion = select.options[select.selectedIndex];

                    idMunicipio = opcion.getAttribute("id");
                    fecha = document.querySelector("#ff-fecha").value;
                })

                $('#ff-localidades').on('change', function (e) {
                    var select =  document.querySelector("#ff-localidades");
                    var opcion = select.options[select.selectedIndex];

                    idMunicipio = opcion.getAttribute("id");
                    fecha = document.querySelector("#ff-fecha").value;

                    /*
                        if(opcion){
                            var municipio = "'"+opcion.value+"'";
                            var option = document.querySelector("[value="+municipio+"]");
                            var id = option.getAttribute("id");
                            hiddenId.value = id;
                        }
                    
                    var form = document.querySelector('#formFarmacias');
                    var l = $('#ff-localidades').val();
                    var m = document.querySelector('option[value="'+l+'"]');
                    var idnuevo = m.getAttribute("id");


                    var munRep = document.querySelector("#munRep");
                    if( munRep != null ){
                        munRep.remove();
                    }

                    var input = document.createElement('input');
                    input.setAttribute("type", "hidden");
                    input.setAttribute("id", "munRep");
                    input.setAttribute("name", "munRep");
                    input.setAttribute("value", idnuevo);
                    form.appendChild(input);
                    */

                });

            });
            /*
            function ejecutarLlamada(){
                    divSpinner.style.display = "block";
                    //#formFarmacias > input[type=hidden]:nth-child(6)
                    hiddenMunicipio = document.querySelector("#idMun");

                    if(  hiddenMunicipio != null){
                        idMunicipio = hiddenMunicipio.value;
                    }
                    municipio = document.querySelector("#municipio");
                    if( municipio != null ){
                        municipio = municipio.value;
                    }
                    fecha = document.querySelector("#fecha");
                    if( fecha != null ){
                        fecha = fecha.value;
                    }else{
                        fecha = document.querySelector("#fecha").value;
                    }

                    if( idMunicipio != "municipio" && idMunicipio != "" ){
                        //cargarFarmaciasGuardia();
                    }
                    else{
                        var rep = document.querySelector("#idRep").value;
                        idMunicipio = rep;
                        console.log(idMunicipio);
                    // cargarFarmaciasGuardia();
                    }
            }
            */


            async function cargarFarmaciasGuardia(){

                if(divSpinner){
                    divSpinner.style.display = "visible";
                }
                if(divMapa){
                    divMapa.style.display = "none";
                }
                if(divFarmacias){
                    divFarmacias.style.display = "none";
                    divFarmacias.innerHTML = "";
                }

                var parametros = "";
                if( idMunicipio != null ){
                    parametros += `search_idmunicipio=${idMunicipio}`;
                } 
                if( fecha != null ) {
                    if( idMunicipio != null ){
                        parametros += `&search_fecha=${fecha}`;
                    }else{
                        parametros += `search_fecha=${fecha}`;
                    }
                }
                var url = "https://farmacias.cofpo.org/farmaciasguardia.php?";

                var requestFarmaciasGuardia = await fetch( url , {
                        method: "POST",
                        body: parametros,
                        headers:{
                                        'Content-Type': 'application/x-www-form-urlencoded'
                                    }
                    });

                    farmaciasGuardia = await requestFarmaciasGuardia.json();

                    if( farmaciasGuardia.length > 0 ){
                        divMapa.style.display = "visible";
                        divFarmacias.style.display = "block";
                        divSpinner.style.display = "none";

                        mostrarTemplate(farmaciasGuardia, fecha, idMunicipio);
                    }else{
                        divFarmacias.style.display = "block";
                        divSpinner.style.display = "none";
                        divFarmacias.innerHTML = `<h1 style="text-align: center; color: #009874; font-size: 1.3em; font-weight: 500;">No existe información para el ${fecha} en el municipio seleccionado.</h1>`;
                    }
            }
			
			function mostrarTemplate(farmacias, fecha, idMunicipio){
                var farmaciasMap = [];
                var template = "";
                var contador = 1;
                var cont2 = 0;
				var municipioNombre = "";
				
				municipios.forEach( function(tmpMunicipio){
					if(tmpMunicipio["idmunicipio"] == idMunicipio){
						municipioNombre = tmpMunicipio["municipio"];
					}
				});
				
				var dateParts = fecha.split("/");
				var objfecha = new Date(+dateParts[2], dateParts[1] - 1, +dateParts[0]); 
				var objfechaDiaAnterior = new Date(+dateParts[2], dateParts[1] - 1, +dateParts[0]); 
				objfechaDiaAnterior.setDate(objfecha.getDate() - 1);
				
				var template = `
					
					<div class="reloj" style="display: inline-block; width: 150px; color: #971892">
								<span id="liveclock" class="reloj" style="position:absolute;left:0;top:0;">
									<font size="5" face="Arial">
										<b>
											<font size="1">
												Hora actual:
											</font>
											<br>
										</b>
									</font>
								</span>
					</div>
					<div></div>
					<div style="clear:both"></div>
					<div  style="background-color:#971892;color:white;"><p style="text-align:center;">Horario de guardia para el día: <br/><span style="color: white; font-weight: bold;font-size:15pt;">${fecha}</span></p></div>
					<button class="accordion">Madrugada: 00:00 a 09:30</button>
					<div id="acordeonpanel" class="panel" style="">
						<div id="listado-farmacias-0" style="margin-top: 20px;margin-bottom: 20px; border: 5px solid gray;">
							<p style="font-size:120%;text-align:center;margin:10px;line-height:1.2;">El servicio de guardia de madrugada hasta las 09:30h. corresponde a la farmacia de guardia nocturna que se inicia a las 22:00h. del día anterior.</p>
							<div style="position: relative; width: 100%; height: 100px;" dir="ltr"><div style="position: absolute; left: 0px; top: 0px; width: 100%; height: 100%;">						
							<img src="/wp-content/themes/base/images/madrugada.svg" width="100%"/></div></div><div style="display: none; position: absolute; top: 160px; left: 1545px;  font-family: Arial; font-size: 13px;" aria-hidden="true">23:00</div><div></div>
						</div>
					</div>
					<button class="accordion">Día: 09:30 a 22:00</button>
					<div id="acordeonpanel" class="panel" style="">
						<div id="listado-farmacias-1" style="margin-top: 20px;margin-bottom: 20px; border: 5px solid gray;">
							<div style="position: relative; width: 100%; height: 100px;" dir="ltr"><div style="position: absolute; left: 0px; top: 0px; width: 100%; height: 100%;">
							<img src="/wp-content/themes/base/images/diurno.svg" width="100%"/></div></div><div style="display: none; position: absolute; top: 160px; left: 1545px; font-family: Arial; font-size: 13px;" aria-hidden="true">23:00</div><div></div>
						</div>
					</div>
					<button class="accordion">Noche: 22:00 a 09:30(AM)</button>
					<div id="acordeonpanel" class="panel" style="">
						<div id="listado-farmacias-2" style="margin-top: 20px;margin-bottom: 20px; border: 5px solid gray;">
							<div style="position: relative; width: 100%; height: 100px;" dir="ltr"><div style="position: absolute; left: 0px; top: 0px; width: 100%; height: 100%;">
							<img src="/wp-content/themes/base/images/nocturno.svg" width="100%"/></div></div><div style="display: none; position: absolute; top: 160px; left: 1545px;  font-family: Arial; font-size: 13px;" aria-hidden="true">23:00</div><div></div>
						</div>
					</div>
					`;
				
				
				imprimirTemplate(template);
				
				// añadimos el evento click al desplegable
				var acc = document.getElementsByClassName("accordion");
				var i = 0;
				for (i = 0; i < acc.length; i++) {
					acc[i].removeEventListener('click', accordionClick);
					acc[i].addEventListener('click', accordionClick);
				}
				
                farmacias.forEach( function(farmacia){
					if(farmacia["idmunicipio"] == idMunicipio){
						municipioNombre = farmacia["municipio"];
					}
                    

                    if( farmacia["foto"] == "" ){
                        farmacia["foto"] = "https://cofpo.org/wp-content/themes/base/images/farmacia-por-defecto-mini.jpg";
                    }

                    if( farmacia["id"] == 0 ){
						var txtHorario = "";
						var diaSiguiente = "";

						//Convertimos la fecha de la guardia
						var fechaGuardia = new Date(farmacia["fecha"]);
						var ddGuardia = String(fechaGuardia.getDate()).padStart(2, '0');
						var mmGuardia = String(fechaGuardia.getMonth() + 1).padStart(2, '0'); //January is 0!
						var yyyyGuardia = fechaGuardia.getFullYear();

						fecGuardia = ddGuardia + '/' + mmGuardia + '/' + yyyyGuardia;

						if( farmacia["idHorario"] == "1" ){
							txtHorario = "de 09:30h a 22:00h";
							diaSiguiente = "";
						}else if( farmacia["idHorario"] == "2" ){
							txtHorario = "de 22:00h a 09:30h";
							//Día siguiente al día de guardia que viene en el json. Así mostramos en este caso la fecha en la que termina que es el día siguiente
							diaSiguiente = fechaGuardia.getTime()+(24*60*60*1000);
							diaSiguiente = new Date(diaSiguiente);
							var dddiaSiguiente = String(diaSiguiente.getDate()).padStart(2, '0');
							var mmdiaSiguiente = String(diaSiguiente.getMonth() + 1).padStart(2, '0'); //January is 0!
							var yyyydiaSiguiente = diaSiguiente.getFullYear();

							diaSiguiente = ' del '+ dddiaSiguiente + '/' + mmdiaSiguiente + '/' + yyyydiaSiguiente;
						}else if( farmacia["idHorario"] == "3" ){
							txtHorario = "de 00:00h a 24:00h";
						}

						

						var template = `
						<div id="listado-farmacias" style="margin-top: 10px;">
							<div id="farmacia-${farmacia["id"]}" class="farmacia-listado">
											<a class="imagen-listado" href="#">
												<img src="${farmacia["foto"]}" title="${farmacia["nombre"]}" alt="${farmacia["nombre"]}" style="width: 200px; height: 1">
													<div class="hover-imagen">
														<i class="fa fa-link"></i>
													</div>
											</a>
											<div class="info-farmacia-listado">
												<h2 style="font-weight: bold; color: #009874">Información sobre las farmacias de guardia en ${farmacia["municipio"]}</h2>
												<h2 style="color: #009874">${farmacia["observaciones"]}</h2>
												<h2 style="color: #971892">Horario: ${fecGuardia} ${txtHorario} ${diaSiguiente}</h2>
											</div>
											<div style="clear:both"></div>                                                                                                                                   
							</div>
						</div>                    
						`;
						imprimirTemplate(template);

						if( contador == farmacias.length ){
							if( farmaciasMap.length == 0 ){
								document.querySelector(".mapa-farmacias").style.display = "none";
							}else{
								document.querySelector(".mapa-farmacias").style.display = "block";
								generarMapa(farmaciasMap);
							}
							/*if( farmaciasMap.length == 1 ){
								mensajeFarmacias.innerHTML = `Las farmacias de guardia en ${municipioNombre} el día ${fecha} son: 
								<span style="margin-right: 5px; font-size: 40px;"> ${farmaciasMap.length} <span>Farmacia</span></span>`;
							}else{
								mensajeFarmacias.innerHTML = `Las farmacias de guardia en ${municipioNombre} el día ${fecha} son:
								<span style="margin-right: 5px;  font-size: 40px;"> ${farmaciasMap.length} <span>Farmacias</span></span>`;
							}*/
							if(mensajeFarmacias){
								mensajeFarmacias.style.display = "none";
							}
						}    
                    }else{
						if( !existeFarmacia(farmacia["id"], farmaciasMap) ){
							farmaciasMap[cont2] = {direccion: farmacia["direccion"], id: farmacia["id"], latitud: farmacia["latitud"], longitud: farmacia["longitud"],municipio: farmacia["municipio"], nombre: farmacia["nombre"], telefono: farmacia["telefono"] };    
							cont2++;
						}
						
						//Convertimos la fecha de la guardia
						var fechaGuardia = new Date(farmacia["fecha"]);
						
						fechaGuardia.setHours(0,0,0,0);
						objfecha.setHours(0,0,0,0);
						
						var containerFarmacias=document.getElementById("listado-farmacias-0");
						if(farmacia["idHorario"] == 1)
							containerFarmacias=document.getElementById("listado-farmacias-1");
						if(farmacia["idHorario"] == 2 && fechaGuardia.getTime() === objfecha.getTime())
							containerFarmacias=document.getElementById("listado-farmacias-2");
						
						var template = `
								<div id="farmacia-${farmacia["id"]}-${farmacia["idHorario"]}-${farmacia["fecha"]}" class="farmacia-listado">

									<a class="imagen-listado" href="https://cofpo.org/detalles-de-farmacia/?id=${farmacia["id"]}">
										<img src="${farmacia["foto"]}" title="${farmacia["nombre"]}" alt="${farmacia["nombre"]}" style="width: 200px; height: 1">
											<div class="hover-imagen">
												<i class="fa fa-link"></i>
											</div>
									</a>
									<div class="info-farmacia-listado">
										
										<p style="line-height:100%;margin:0px;padding:0px;">
											<b><a href="https://cofpo.org/detalles-de-farmacia/?id=${farmacia["id"]}">
											${farmacia["nombre"]} 
											</a></b>
										</p>
										<span  style="margin-top:10px;padding:0px;">
												<i class="fa fa-map-signs">
												</i> 
												<span id="direccion"  style="margin-top:10px;padding:0px;">
												${farmacia["direccion"]} - ${farmacia["municipio"]}
												</span>
										</span>							
										<span  style="margin-top:10px;margin-bottom:0px;padding-bottom:0px;">
											<i class="fa fa-phone">
											</i> 
											<span id="telefono"  style="margin-top:10px;margin-bottom:0px;padding-bottom:0px;">
												<a href="tel:${farmacia["telefono"]}">
												${farmacia["telefono"]}
												</a>
											</span>
										</span>

										<a href="https://cofpo.org/detalles-de-farmacia/?id=${farmacia["id"]}">Ver detalles</a>
									</div>
									<div style="clear:both"></div>									
								</div>
										
							`;
						
						imprimirTemplateFarmacia(containerFarmacias, template);
						
						/*template = `
							<div id="listado-farmacias" style="margin-top: 10px;">
								<div id="farmacia-${farmacia["id"]}-${farmacia["idHorario"]}-${farmacia["fecha"]}" class="farmacia-listado">

									<a class="imagen-listado" href="https://cofpo.org/detalles-de-farmacia/?id=${farmacia["id"]}">
										<img src="${farmacia["foto"]}" title="${farmacia["nombre"]}" alt="${farmacia["nombre"]}" style="width: 200px; height: 1">
											<div class="hover-imagen">
												<i class="fa fa-link"></i>
											</div>
									</a>
									<div class="info-farmacia-listado">
										
										<h2>
											<a href="https://cofpo.org/detalles-de-farmacia/?id=${farmacia["id"]}">
											${farmacia["nombre"]} 
											</a>
										</h2>
										<span>
												<i class="fa fa-map-signs">
												</i> 
												<span id="direccion">
												${farmacia["direccion"]} - ${farmacia["municipio"]}
												</span>
										</span>							
										<span>
											<i class="fa fa-phone">
											</i> 
											<span id="telefono">
												<a href="tel:${farmacia["telefono"]}">
												${farmacia["telefono"]}
												</a>
											</span>
										</span>

										<a href="https://cofpo.org/detalles-de-farmacia/?id=${farmacia["id"]}">Ver detalles</a>
									</div>
									<div style="clear:both"></div>
									<buttom class="btnVerHorario ff-verHorario">Ver horario</buttom>
									<div class="" style="background-color: inherit; color: #009874; margin-top: 10px">
										<div id="${farmacia["id"]}-${farmacia["idHorario"]}-${farmacia["fecha"]}" class="timeline" style="height: 0px;">
										</div>
									</div>
																		
								</div>
							</div>
										
							`;
						imprimirTemplate(template);*/
						

						if( contador == farmacias.length ){

							if( farmaciasMap.length == 0 ){
								document.querySelector(".mapa-farmacias").style.display = "none";
							}else{
								document.querySelector(".mapa-farmacias").style.display = "block";
								generarMapa(farmaciasMap);
							}

							/*if( farmaciasMap.length == 1 ){
								mensajeFarmacias.innerHTML = `Las farmacias de guardia en ${municipioNombre} el día ${fecha} son: 
								<span style="margin-right: 5px; font-size: 40px;"> ${farmaciasMap.length} <span>Farmacia</span></span>`;
							}else{
								mensajeFarmacias.innerHTML = `Las farmacias de guardia en ${municipioNombre} el día ${fecha} son:
								<span style="margin-right: 5px;  font-size: 40px;"> ${farmaciasMap.length} <span>Farmacias</span></span>`;
							}*/
							if(mensajeFarmacias){
								mensajeFarmacias.style.display = "none";
							}
						}               
                    }
                    contador++;

                } );
                
				// Desplegamos el acordeon actual
				var fechaActual = new Date();
				var fechaActualTipo0 = new Date();
				fechaActualTipo0.setHours(9,30,0,0);
				
				var fechaActualTipo1 = new Date();
				fechaActualTipo1.setHours(22,0,0,0);
				// Seleccionamos el desplegable
				var containerTurno=document.getElementById("listado-farmacias-0").parentElement;
				if(fechaActual.getTime() >= fechaActualTipo0.getTime())
					containerTurno=document.getElementById("listado-farmacias-1").parentElement;
				if(fechaActual.getTime() >= fechaActualTipo1.getTime())
					containerTurno=document.getElementById("listado-farmacias-2").parentElement;
				
				// hacemos click en el adecuado, solo si estamos en el día actual
				fechaActual.setHours(0,0,0,0);
				if(objfecha.getTime() === fechaActual.getTime())
					containerTurno.previousElementSibling.click();
				
				
				
				
				//Forzar click boton ver horario de todas las farmacias para que muestre el horario directamente
                var botonesVerHorario = document.querySelectorAll('.btnVerHorario');
                botonesVerHorario.forEach( (boton) => {
                    boton.click();
                } )
            
            }

            function existeFarmacia(id, farmacias){

                var existe =  false;

                for(var i = 0; i < farmacias.length; i++){
                    if( id == farmacias[i]["id"]){
                        existe =  true;
                        break;
                    }
                }
                return existe;

            }
			
			function imprimirTemplateFarmacia(content, tmp){
				if(content != null){
					content.innerHTML += tmp;

					var divs =  document.querySelectorAll("div.contenedor-farmacias div#listado-farmacias:nth-child(even) > div");

					divs.forEach( function(div){
						div.style.background = "#fff";
					} );

					//obtenemos el dia de hoy
					var today = new Date();
					var dd = String(today.getDate()).padStart(2, '0');
					var mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
					var yyyy = today.getFullYear();

					today = dd + '/' + mm + '/' + yyyy;

					mensajeFarmacias.style.display = "block";
					txtFarma.style.display = "block";

					if(today == fecha){
						show5();
					}
				}

            //  showTimeline();
            }

            function imprimirTemplate(tmp){
                var content = document.querySelector("div.contenedor-farmacias");
                content.innerHTML += tmp;

                var divs =  document.querySelectorAll("div.contenedor-farmacias div#listado-farmacias:nth-child(even) > div");

                divs.forEach( function(div){
                    div.style.background = "#fff";
                } );

                //obtenemos el dia de hoy
                var today = new Date();
                var dd = String(today.getDate()).padStart(2, '0');
                var mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
                var yyyy = today.getFullYear();

                today = dd + '/' + mm + '/' + yyyy;

                mensajeFarmacias.style.display = "block";
                txtFarma.style.display = "block";

                if(today == fecha){
                    show5();
                }

            //  showTimeline();
            }
			
			/*function showTimelineNuevaVista(container){
                container.style.height = "150px";

                //Timeline
                google.charts.load("current", {packages:["timeline"]});
                google.charts.setOnLoadCallback(drawChart);
                function drawChart() {
                    var idsConHora = [];
                //  var containers = document.querySelectorAll('div.timeline');
                    var horarios = [];

                //  containers.forEach( function(container){

                            chart = new google.visualization.Timeline(container);
                            var dataTable = new google.visualization.DataTable();
                            dataTable.addColumn({ type: 'string', id: 'Room' });
                            dataTable.addColumn({ type: 'string', id: 'Name' });
                            dataTable.addColumn({ type: 'date', id: 'Start' });
                            dataTable.addColumn({ type: 'date', id: 'End' });


                            var id = container.getAttribute("id");
                            var horario = {};
                            for(var i = 0; i < farmaciasGuardia.length; i++){

                                if( id == farmaciasGuardia[i]["id"] +"-"+farmaciasGuardia[i]["idHorario"]+"-"+farmaciasGuardia[i]["fecha"]){
                                        var h = {id : farmaciasGuardia[i]["id"]+"-"+farmaciasGuardia[i]["idHorario"]+"-"+farmaciasGuardia[i]["fecha"], nocheAnterior: null, dia: null, noche : null};
                                        var f = farmaciasGuardia[i]["fecha"].split("-");
                                        var fecRegistro = `${f[2]}/${f[1]}/${f[0]}`;
                                        
                                        var date = new Date();
                                        var mesHoy = date.getMonth() + 1;
                                        var h = date.getDate();
                                        hoy = (h < 10 ? h = "0"+h : h = h )+"/"+(mesHoy < 10 ? meshoy = "0"+mesHoy : mesHoy = mesHoy )+"/"+date.getFullYear();                                                                      
                                        
                                        var dateAnterior = new Date(f[0], f[1]-1, f[2]);
                                        var anteriorGuardia =  new Date(dateAnterior.getTime() - 24*60*60*1000);
                                        var mesPre = anteriorGuardia.getMonth() + 1;
                                        var preGuardia = anteriorGuardia.getDate()+"/"+(mesPre < 10 ? mesPre = "0"+mesPre : mesPre = mesPre )+"/"+anteriorGuardia.getFullYear();
                                        
                                        var manhana = new Date(date.getTime() + 24*60*60*1000);
                                        var mesManhana = manhana.getMonth() + 1;
                                        manhana = manhana.getDate()+"/"+(mesManhana < 10 ? mesManhana = "0"+mesManhana : mesManhana = mesManhana)+"/"+manhana.getFullYear();

                                        var ayer = new Date(date.getTime() - 24*60*60*1000);
                                        var mesAyer = ayer.getMonth() + 1;
                                        ayer = ayer.getDate()+"/"+(mesAyer < 10 ? mesAyer = "0"+mesAyer : mesAyer = mesAyer)+"/"+ayer.getFullYear();                               


                                        if( farmaciasGuardia[i]["idHorario"] == "1" ){

                                            if( idsConHora.indexOf(farmaciasGuardia[i]["id"]) == -1 ){
                                                var hora = new Date();
                                                if(hoy == fecha){
                                                    dataTable.addRows([
                                                        [ 'Hora Actual:', '', new Date(0,0,0,hora.getHours(),hora.getMinutes(),0), new Date(0,0,0,hora.getHours(),hora.getMinutes()+1,0)],
                                                        [ 'Guardia:', 'De 09:30 a 22:00', new Date(0,0,0,9,30,0), new Date(0,0,0,22,0,0)],
                                                    ]);
                                                }else{
                                                    dataTable.addRows([
                                                        [ 'Guardia:', 'De 09:30 a 22:00', new Date(0,0,0,9,30,0), new Date(0,0,0,22,0,0)],
                                                    ]);
                                                }
                                                horario["id"] = farmaciasGuardia[i]["id"];
                                                horario["diurno"] = 1;
                                                idsConHora.push( farmaciasGuardia[i]["id"] );
                                            }else{
                                                dataTable.addRows([
                                                    [ 'Guardia:', 'De 09:30 a 22:00', new Date(0,0,0,9,30,0), new Date(0,0,0,22,0,0)],
                                                ]);
                                                horario["id"] = farmaciasGuardia[i]["id"];
                                                horario["diurno"] = 1;
                                            }

                                        }

                                        if( farmaciasGuardia[i]["idHorario"] == "2" ){ 
                                
                                                
                                                if( fecRegistro == fecha ){
                                                    if( idsConHora.indexOf(farmaciasGuardia[i]["id"]) == -1 ){
                                                        var hora = new Date();
                                                        if(hoy == fecha){
                                                            dataTable.addRows([
                                                                [ 'Hora Actual:', '', new Date(0,0,0,hora.getHours(),hora.getMinutes(),0), new Date(0,0,0,hora.getHours(),hora.getMinutes()+1,0)],
                                                                [ 'Guardia:', '22:00 a 09:30(AM)', new Date(0,0,0,22,0,0), new Date(0,0,0,24,0,0)],
                                                            ]);
                                                        }else{
                                                            dataTable.addRows([
                                                                [ 'Guardia:', '22:00 a 09:30(AM)', new Date(0,0,0,22,0,0), new Date(0,0,0,24,0,0)],
                                                            ]);
                                                        }
                                                        horario["id"] = farmaciasGuardia[i]["id"];
                                                        horario["nocturno"] = 1;
                                                        idsConHora.push( farmaciasGuardia[i]["id"] );
                                                    }else{
                                                        dataTable.addRows([
                                                            [ 'Guardia:', '22:00 a 09:30(AM)', new Date(0,0,0,22,0,0), new Date(0,0,0,24,0,0)],
                                                        ]);
                                                        horario["id"] = farmaciasGuardia[i]["id"];
                                                        horario["nocturno"] = 1;
                                                    }
                                                }else{
                                                    if( idsConHora.indexOf(farmaciasGuardia[i]["id"]) == -1 ){

                                                        var hora = new Date();
                                                        if(hoy == fecha){
                                                            dataTable.addRows([
                                                                [ 'Hora Actual:', '', new Date(0,0,0,hora.getHours(),hora.getMinutes(),0), new Date(0,0,0,hora.getHours(),hora.getMinutes()+1,0)],
                                                                [ 'Guardia:', '00:00 a 09:30', new Date(0,0,0,0,0,0), new Date(0,0,0,9,30,0)],
                                                            ]);
                                                        }else{
                                                            dataTable.addRows([
                                                                [ 'Guardia:', '00:00 a 09:30', new Date(0,0,0,0,0,0), new Date(0,0,0,9,30,0)],
                                                            ]); 
                                                        }
                                                        idsConHora.push( farmaciasGuardia[i]["id"] );
                                                        horario["id"] = farmaciasGuardia[i]["id"];
                                                        horario["nocturnoAnterior"] = 1;
                                                    }else{
                                                        dataTable.addRows([
                                                            [ 'Guardia:', '00:00 a 09:00', new Date(0,0,0,0,0,0), new Date(0,0,0,9,30,0)],
                                                        ])
                                                        horario["id"] = farmaciasGuardia[i]["id"];
                                                        horario["nocturnoAnterior"] = 1;
                                                    }

                                                
                                                }                                        
                                        }

                                }
                            }
                            
                            horarios.push(horario);

                            if(hoy == fecha){
                                var options = {
                                    timeline: { 
                                        showRowLabels: true,
                                        colorByRowLabel: true 
                                        },
                                    avoidOverlappingGridLines: true,
                                    width: '100%',
                                    colors: ['#971892', '#009874'],
                                    backgroundColor: '#fff',
                                    enableInteractivity: false,
                                    hAxis: {
                                        format: 'HH:mm',
                                        gridlines: {count: 15},
                                        minValue: new Date(0,0,0,0,0,0),
                                        maxValue: new Date(0,0,0,24,0,0)
                                    },
                                };
                            }else{
                                var options = {
                                    timeline: { 
                                        showRowLabels: true,
                                        colorByRowLabel: true 
                                        },
                                    avoidOverlappingGridLines: true,
                                    width: '100%',
                                    colors: ['#009874'],
                                    backgroundColor: '#fff',
                                    enableInteractivity: false,
                                    hAxis: {
                                        format: 'HH:mm',
                                        gridlines: {count: 15},
                                        minValue: new Date(0,0,0,0,0,0),
                                        maxValue: new Date(0,0,0,24,0,0)
                                    },
                                };
                            }


                            chart.draw(dataTable, options);
                //  } )
                            horasGuardias(horarios);

                            //Cambiar color letras
                            var horas = document.querySelectorAll('svg g:nth-child(3) text');
                            horas.forEach( function(hora){
                                hora.setAttribute("fill", "#009874");
                            } )

                            var svg = document.querySelectorAll('svg');
                            svg.forEach( function(s){
                                s.setAttribute("height", "150px");
                            } )

                            var dirs =  document.querySelectorAll('div[dir=ltr]');
                            dirs.forEach( function(dir){
                                dir.style.height = "150px";
                            } )

                            var textHora = document.querySelectorAll('svg > g:nth-child(2) > text:nth-child(54)');
                            textHora.forEach( function(text){
                                text.setAttribute("fill", "#971892");
                            } )


                }
            }*/

            function showTimeline(container){
                container.style.height = "150px";

                //Timeline
                google.charts.load("current", {packages:["timeline"]});
                google.charts.setOnLoadCallback(drawChart);
                function drawChart() {
                    var idsConHora = [];
                //  var containers = document.querySelectorAll('div.timeline');
                    var horarios = [];

                //  containers.forEach( function(container){

                            chart = new google.visualization.Timeline(container);
                            var dataTable = new google.visualization.DataTable();
                            dataTable.addColumn({ type: 'string', id: 'Room' });
                            dataTable.addColumn({ type: 'string', id: 'Name' });
                            dataTable.addColumn({ type: 'date', id: 'Start' });
                            dataTable.addColumn({ type: 'date', id: 'End' });


                            var id = container.getAttribute("id");
                            var horario = {};
                            for(var i = 0; i < farmaciasGuardia.length; i++){

                                if( id == farmaciasGuardia[i]["id"] +"-"+farmaciasGuardia[i]["idHorario"]+"-"+farmaciasGuardia[i]["fecha"]){
                                        var h = {id : farmaciasGuardia[i]["id"]+"-"+farmaciasGuardia[i]["idHorario"]+"-"+farmaciasGuardia[i]["fecha"], nocheAnterior: null, dia: null, noche : null};
                                        var f = farmaciasGuardia[i]["fecha"].split("-");
                                        var fecRegistro = `${f[2]}/${f[1]}/${f[0]}`;
                                        
                                        var date = new Date();
                                        var mesHoy = date.getMonth() + 1;
                                        var h = date.getDate();
                                        hoy = (h < 10 ? h = "0"+h : h = h )+"/"+(mesHoy < 10 ? meshoy = "0"+mesHoy : mesHoy = mesHoy )+"/"+date.getFullYear();                                                                      
                                        
                                        var dateAnterior = new Date(f[0], f[1]-1, f[2]);
                                        var anteriorGuardia =  new Date(dateAnterior.getTime() - 24*60*60*1000);
                                        var mesPre = anteriorGuardia.getMonth() + 1;
                                        var preGuardia = anteriorGuardia.getDate()+"/"+(mesPre < 10 ? mesPre = "0"+mesPre : mesPre = mesPre )+"/"+anteriorGuardia.getFullYear();
                                        
                                        var manhana = new Date(date.getTime() + 24*60*60*1000);
                                        var mesManhana = manhana.getMonth() + 1;
                                        manhana = manhana.getDate()+"/"+(mesManhana < 10 ? mesManhana = "0"+mesManhana : mesManhana = mesManhana)+"/"+manhana.getFullYear();

                                        var ayer = new Date(date.getTime() - 24*60*60*1000);
                                        var mesAyer = ayer.getMonth() + 1;
                                        ayer = ayer.getDate()+"/"+(mesAyer < 10 ? mesAyer = "0"+mesAyer : mesAyer = mesAyer)+"/"+ayer.getFullYear();                               


                                        if( farmaciasGuardia[i]["idHorario"] == "1" ){

                                            if( idsConHora.indexOf(farmaciasGuardia[i]["id"]) == -1 ){
                                                var hora = new Date();
                                                if(hoy == fecha){
                                                    dataTable.addRows([
                                                        [ 'Hora Actual:', '', new Date(0,0,0,hora.getHours(),hora.getMinutes(),0), new Date(0,0,0,hora.getHours(),hora.getMinutes()+1,0)],
                                                        [ 'Guardia:', 'De 09:30 a 22:00', new Date(0,0,0,9,30,0), new Date(0,0,0,22,0,0)],
                                                    ]);
                                                }else{
                                                    dataTable.addRows([
                                                        [ 'Guardia:', 'De 09:30 a 22:00', new Date(0,0,0,9,30,0), new Date(0,0,0,22,0,0)],
                                                    ]);
                                                }
                                                horario["id"] = farmaciasGuardia[i]["id"];
                                                horario["diurno"] = 1;
                                                idsConHora.push( farmaciasGuardia[i]["id"] );
                                            }else{
                                                dataTable.addRows([
                                                    [ 'Guardia:', 'De 09:30 a 22:00', new Date(0,0,0,9,30,0), new Date(0,0,0,22,0,0)],
                                                ]);
                                                horario["id"] = farmaciasGuardia[i]["id"];
                                                horario["diurno"] = 1;
                                            }

                                        }

                                        if( farmaciasGuardia[i]["idHorario"] == "2" ){ 
                                
                                                
                                                if( fecRegistro == fecha ){
                                                    if( idsConHora.indexOf(farmaciasGuardia[i]["id"]) == -1 ){
                                                        var hora = new Date();
                                                        if(hoy == fecha){
                                                            dataTable.addRows([
                                                                [ 'Hora Actual:', '', new Date(0,0,0,hora.getHours(),hora.getMinutes(),0), new Date(0,0,0,hora.getHours(),hora.getMinutes()+1,0)],
                                                                [ 'Guardia:', '22:00 a 09:30(AM)', new Date(0,0,0,22,0,0), new Date(0,0,0,24,0,0)],
                                                            ]);
                                                        }else{
                                                            dataTable.addRows([
                                                                [ 'Guardia:', '22:00 a 09:30(AM)', new Date(0,0,0,22,0,0), new Date(0,0,0,24,0,0)],
                                                            ]);
                                                        }
                                                        horario["id"] = farmaciasGuardia[i]["id"];
                                                        horario["nocturno"] = 1;
                                                        idsConHora.push( farmaciasGuardia[i]["id"] );
                                                    }else{
                                                        dataTable.addRows([
                                                            [ 'Guardia:', '22:00 a 09:30(AM)', new Date(0,0,0,22,0,0), new Date(0,0,0,24,0,0)],
                                                        ]);
                                                        horario["id"] = farmaciasGuardia[i]["id"];
                                                        horario["nocturno"] = 1;
                                                    }
                                                }else{
                                                    if( idsConHora.indexOf(farmaciasGuardia[i]["id"]) == -1 ){

                                                        var hora = new Date();
                                                        if(hoy == fecha){
                                                            dataTable.addRows([
                                                                [ 'Hora Actual:', '', new Date(0,0,0,hora.getHours(),hora.getMinutes(),0), new Date(0,0,0,hora.getHours(),hora.getMinutes()+1,0)],
                                                                [ 'Guardia:', '00:00 a 09:30', new Date(0,0,0,0,0,0), new Date(0,0,0,9,30,0)],
                                                            ]);
                                                        }else{
                                                            dataTable.addRows([
                                                                [ 'Guardia:', '00:00 a 09:30', new Date(0,0,0,0,0,0), new Date(0,0,0,9,30,0)],
                                                            ]); 
                                                        }
                                                        idsConHora.push( farmaciasGuardia[i]["id"] );
                                                        horario["id"] = farmaciasGuardia[i]["id"];
                                                        horario["nocturnoAnterior"] = 1;
                                                    }else{
                                                        dataTable.addRows([
                                                            [ 'Guardia:', '00:00 a 09:00', new Date(0,0,0,0,0,0), new Date(0,0,0,9,30,0)],
                                                        ])
                                                        horario["id"] = farmaciasGuardia[i]["id"];
                                                        horario["nocturnoAnterior"] = 1;
                                                    }

                                                
                                                }                                        
                                        }

                                }
                            }
                            
                            horarios.push(horario);

                            if(hoy == fecha){
                                var options = {
                                    timeline: { 
                                        showRowLabels: true,
                                        colorByRowLabel: true 
                                        },
                                    avoidOverlappingGridLines: true,
                                    width: '100%',
                                    colors: ['#971892', '#009874'],
                                    backgroundColor: '#fff',
                                    enableInteractivity: false,
                                    hAxis: {
                                        format: 'HH:mm',
                                        gridlines: {count: 15},
                                        minValue: new Date(0,0,0,0,0,0),
                                        maxValue: new Date(0,0,0,24,0,0)
                                    },
                                };
                            }else{
                                var options = {
                                    timeline: { 
                                        showRowLabels: true,
                                        colorByRowLabel: true 
                                        },
                                    avoidOverlappingGridLines: true,
                                    width: '100%',
                                    colors: ['#009874'],
                                    backgroundColor: '#fff',
                                    enableInteractivity: false,
                                    hAxis: {
                                        format: 'HH:mm',
                                        gridlines: {count: 15},
                                        minValue: new Date(0,0,0,0,0,0),
                                        maxValue: new Date(0,0,0,24,0,0)
                                    },
                                };
                            }


                            chart.draw(dataTable, options);
                //  } )
                            horasGuardias(horarios);

                            //Cambiar color letras
                            var horas = document.querySelectorAll('svg g:nth-child(3) text');
                            horas.forEach( function(hora){
                                hora.setAttribute("fill", "#009874");
                            } )

                            var svg = document.querySelectorAll('svg');
                            svg.forEach( function(s){
                                s.setAttribute("height", "150px");
                            } )

                            var dirs =  document.querySelectorAll('div[dir=ltr]');
                            dirs.forEach( function(dir){
                                dir.style.height = "150px";
                            } )

                            var textHora = document.querySelectorAll('svg > g:nth-child(2) > text:nth-child(54)');
                            textHora.forEach( function(text){
                                text.setAttribute("fill", "#971892");
                            } )


                }
            }

            function horasGuardias(horarios){

                var date = new Date();
                var mesHoy = date.getMonth() + 1;
                var h = date.getDate();
                var hoy = (h < 10 ? h = "0"+h : h = h )+"/"+(mesHoy < 10 ? meshoy = "0"+mesHoy : mesHoy = mesHoy )+"/"+date.getFullYear();
                var h = new Date();
                var minutos = h.getMinutes();
                var hora = h.getHours();
                var horaActual = String((hora < 10 ? hora = "0"+hora : hora = hora)+":"+(minutos < 10 ? minutos = "0"+minutos : minutos = minutos)+":"+h.getSeconds());

                if( hoy == fecha){
                    horarios.forEach(function(horario){

                        var h1Empieza = "00:00:00";
                        var h1Fin = "09:30:00";
                        var h2Empieza = "09:30:00";
                        var h2Fin = "22:00:00";
                        var h3Empieza = "22:00:00";
                        var h3Fin = "24:00:00";
                        var now = new Date();
                        var manhana = new Date(now.getTime() + 24*60*60*1000);
                        var diaManhana = (manhana.getDate() < 10 ? diaManhana = "0"+manhana.getDate(): diaManhana = manhana.getDate());
                        var mesManhana = (Number(manhana.getMonth()+1) < 10 ? mesManhana = "0"+Number(manhana.getMonth()+1): mesManhana = Number(manhana.getMonth()+1));
                        var anhoManhana =  manhana.getFullYear().toString();
                        var selector = "#farmacia-"+horario["id"]+" > div:nth-child(5)";
                        var hoy2 = hoy.split("/");
                        var mensaje = '<p style="font-weight: bold; color: #971892; margin-top: 0px; margin-bottom: 0px;">Guardia Finalizada</p>';
                        //primero detectar en que horario estoy con localcompara y la horaactual y luego hacer comprobaciones de de los horarios para mandar a cuenta atras según horario

                        //Hora actual dentro del horario de mañana. De 00:00 a 09:30
                        if( horaActual.localeCompare(h1Empieza) == 1 && horaActual.localeCompare(h1Fin) == -1 ){
                            if( horario["nocturnoAnterior"] == 1 ){
                                    if( horario["diurno"] == 1 && horario["nocturno"] == 1 ){
                                        cuentaAtras(`${mesManhana} ${diaManhana} ${anhoManhana} 09:30:00`, selector, mensaje);
                                    }
                                    if( horario["diurno"] == 1 && horario["nocturno"] != 1 ){
                                        cuentaAtras(`${hoy2[1]} ${hoy2[0]} ${hoy2[2]} 22:00:00`, selector, mensaje);
                                    }
                                    if( horario["nocturnoAnterior"] == 1 ){
                                        cuentaAtras(`${hoy2[1]} ${hoy2[0]} ${hoy2[2]} 09:30:00`, selector, mensaje);
                                    }
                                    if( horario["nocturnoAnterior"] == 1 && horario["diurno"] == 1 && horario["nocturno"] == 1){
                                        cuentaAtras(`${mesManhana} ${diaManhana} ${anhoManhana} 09:30:00`, selector, mensaje);
                                    }else  if( horario["diurno"] == 1 && horario["nocturnoAnterior"] == 1 ){
                                        cuentaAtras(`${hoy2[1]} ${hoy2[0]} ${hoy2[2]} 22:00:00`, selector, mensaje);
                                    }
                            }
                        }
                        //Hora actual dentro del horario de día. De 09:30 a 22:00
                        if( horaActual.localeCompare(h2Empieza) == 1 && horaActual.localeCompare(h2Fin) == -1 ){
                            if( horario["diurno"] == 1 ){
                                if( horario["diurno"] == 1 && horario["nocturno"] == 1 ){
                                        cuentaAtras(`${mesManhana} ${diaManhana} ${anhoManhana} 09:30:00`, selector, mensaje);
                                }
                                if( horario["diurno"] == 1 && horario["nocturno"] != 1 ){
                                        cuentaAtras(`${hoy2[1]} ${hoy2[0]} ${hoy2[2]} 22:00:00`, selector, mensaje);
                                }
                            }
                        }
                        //Hora actual dentro del horario nocturno. De 22:00 a 00:00
                        if( horaActual.localeCompare(h3Empieza) == 1 && horaActual.localeCompare(h3Fin) == -1 ){
                            if( horario["nocturno"] == 1 ){
                                    cuentaAtras(`${mesManhana} ${diaManhana} ${anhoManhana} 09:30:00`, selector, mensaje);
                            }
                        }

                    })
                }
            }

            function getRemainTime (horaLimite){

                var diaLimite = horaLimite.split(" ");
                var horaLimite = diaLimite[3].split(":");
                let ahora = new Date,
                    hLimite = new Date(new Date(diaLimite[2], diaLimite[0]-1, diaLimite[1], horaLimite[0], horaLimite[1], horaLimite[2], 0));
                    tiempoDeGuardia = ( hLimite - ahora + 1000) / 1000,
                    segundosDeGuardia = ('0' + Math.floor(tiempoDeGuardia % 60)).slice(-2),
                    minutosDeGuardia = ('0' + Math.floor(tiempoDeGuardia / 60 % 60)).slice(-2),
                    horasDeGuardia = ('0' + Math.floor(tiempoDeGuardia / 3600 % 24)).slice(-2),
                    diasDeGuardia = Math.floor(tiempoDeGuardia / (3600 * 24));

                    return{
                        tiempoDeGuardia,
                        segundosDeGuardia,
                        minutosDeGuardia,
                        horasDeGuardia,
                        diasDeGuardia
                    }
            }

            function cuentaAtras (horaLimite, selector, mensajeFinal){

                var elem =  document.querySelector(selector);

                const timerUpdate =  setInterval( ()=>{
                    let t = getRemainTime(horaLimite);
                    if(t.diasDeGuardia > 0){
                        elem.innerHTML = `
                        <p style="color: #971892; margin-top: 0px; margin-bottom: 0px;"><span style="font-weight: bold;">Farmacia de guardia</span>, finaliza en: <span style="color: #971892; font-weight: bold">${Number(t.diasDeGuardia)} día y  ${t.horasDeGuardia}h:${t.minutosDeGuardia}m:${t.segundosDeGuardia}s</span></p>
                        `;
                    }else{
                        elem.innerHTML = `
                        <p style="color: #971892; margin-top: 0px; margin-bottom: 0px;"><span style="font-weight: bold;">Farmacia de guardia</span>, finaliza en: <span style="color: #971892; font-weight: bold">${t.horasDeGuardia}h:${t.minutosDeGuardia}m:${t.segundosDeGuardia}s</span></p>
                        `;
                    }

                    if(t.tiempoDeGuardia <= 1){
                        clearInterval(timerUpdate);
                        elem.innerHTML = mensajeFinal;
                    }

                } ,1000)
            }



            //Hacer responsive el grafico de horario
        /*    function resizeHandler () {
                    showTimeline();
                    }
            if (window.addEventListener) {
                window.addEventListener('resize', resizeHandler, false);
            }
            else if (window.attachEvent) {
                window.attachEvent('onresize', resizeHandler);
            }
        */


            function generarMapa(farmaciasMap){
                var limites;
                var locations = [];
                var direcciones = [];
                var resultado = farmaciasMap;


                    //Iniciliazar y obtener la propiedad del mapa
                    this.mapa = new google.maps.Map(document.querySelector(".mapa-farmacias"), {
                    });
                    limites = new google.maps.LatLngBounds(); 

                    let infoWindowActivo;
                    var i = 0;
                    var info = [];
                    var template = "";
                    var latitud;
                    var longitud;
                    var contador = 0;
                    var x;
                    resultado.forEach(dato =>{
                        template = "";
                        latitud = dato["latitud"]
                        longitud = dato["longitud"]
                        locations[contador] = {lat : Number(latitud), lng: Number(longitud)};
                        contador++;
                    });


                            //INICIO CLUSTERING        
                            var markers = locations.map(function(location, i) {

                                return new google.maps.Marker({
                                position: location,
                                icon: 'https://cofpo.org/wp-content/themes/base/images/map-marker-farmacia.png'
                                });
                            });


                            var cont = 0;
                            markers.forEach( marker => {

                                limites.extend(marker.position);
                                template = "";

                                template += `<p class="pInfoWindow"><span class="negrita">${resultado[cont]["nombre"]}</span></p>`;
                                var id = resultado[cont]["id"];

                                template += "<p style='margin: 0px !important; text-align:center'>"+resultado[cont]['direccion']+"</p>";
                                template += "<p style='margin: 0px !important; text-align:center'>"+resultado[cont]['municipio']+"</p>";


                                latitud = resultado[cont]["latitud"];
                                longitud = resultado[cont]["longitud"];


                                if( typeof latitud != "undefined" && typeof longitud != "undefined" ){
                                    var url = `https://www.google.com/maps/search/?api=1&query=${latitud},${longitud}`;
                                    template += `<p style='margin: 0px !important; text-align:center'><a style="color: #009874" href=${url} target="_blank">Ver en Google Maps</a></p>`;
                                } 
                                
                                let infoWindow = new google.maps.InfoWindow({
                                    content: template
                                    });

                                //Mostrar InfoWindow al hacer click
                                marker.addListener("click", () =>{
                                    //Cerrar infoWindowActivo
                                    if(infoWindowActivo){
                                        infoWindowActivo.close();
                                    }

                                    //Mostrar el infoWindow
                                    infoWindow.open(this.mapa, marker);

                                    //Asignarlo a activo
                                    infoWindowActivo = infoWindow;
                                })         
                                cont++;
                            } );
                           
                            // Dani: 05-07-2024: Deprecated
                            // var markerCluster = new MarkerClusterer(this.mapa, markers,
                            //     {imagePath: "https://developers.google.com/maps/documentation/javascript/examples/markerclusterer/m"}
                            // );
                            var markerCluster = new markerClusterer.MarkerClusterer({
                                    map: this.mapa,
                                    markers: markers
                                }
                            );

                            //FIN CLUSTERING
                            this.mapa.fitBounds(limites);
                            //this.mapa.setZoom(8);
                            
            }

            function show5(){
                    if (!document.layers&&!document.all&&!document.getElementById)
                    return

                    var Digital=new Date()
                    var hours=Digital.getHours()
                    var minutes=Digital.getMinutes()
                    var seconds=Digital.getSeconds()

                    var dn="PM"
                    if (hours<12)
                    dn="AM"
                    if (hours>12)
                    hours=hours
                    if (hours==0)
                    hours=12

                    if (minutes<=9)
                    minutes="0"+minutes
                    if (seconds<=9)
                    seconds="0"+seconds
                    if (hours<=9)
                    hours="0"+hours
                    //change font size here to your desire
                    myclock="<font size='5' face='Arial' ><b><font size='1'>Hora actual:</font></br>"+hours+":"+minutes+":"
                    +seconds+" "+dn+"</b></font>"
                    if (document.layers){
                    document.layers.liveclock.document.write(myclock)
                    document.layers.liveclock.document.close()
                    }
                    else if (document.all)
                    liveclock.innerHTML=myclock
                    else if (document.getElementById)
                // document.getElementById("liveclock").innerHTML=myclock
                    var relojes =  document.querySelectorAll(".reloj");

                    relojes.forEach( function(reloj){
                        reloj.innerHTML=myclock;
                    } );
                    setTimeout("show5()",1000)
            }

            document.addEventListener('DOMContentLoaded', () => {
                var contenedorFarmacias = document.querySelector(".contenedor-farmacias");
                if(contenedorFarmacias){
                    contenedorFarmacias.addEventListener("click", (e) => {
                        if(e.target.classList.contains("ff-verHorario")){
                            var container = e.target.nextSibling.nextElementSibling.children[0];
                            e.target.remove();
                            showTimeline(container);
                        }
                    })
                }
            })


    }

/////////////////////////////////////////////////////////////////////////////////////////////////
//FIN PAGE.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////


/////////////////////////////////////////////////////////////////////////////////////////////////
//PAGE-BUSCADOR-DE-FARMACIAS.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////
if( urlActual.includes("/buscador-de-farmacias/") ){
    var limites;
    var resultado;
    var locations = [];
    var direcciones = [];


    class API{

        async obtenerDatos(){
        var respuestaJSON;
        var datos;

                //obtener desde la API
                datos = await fetch("https://farmacias.cofpo.org/mapa.php");

                //retornar como JSON
                var respuestaJSON = await datos.json();

                var requestfarmacia = await fetch("https://farmacias.cofpo.org/listado.php" , {
                    method: "POST",
                // body: "search_idfarmacia="+id,
                    headers:{
                                'Content-Type': 'application/x-www-form-urlencoded'
                            }
                });

                var detalles = await requestfarmacia.json();
                detalles.forEach( function(detalle){
                var id = detalle["id"];
                var dir = "<p>"+detalle['direccion']+" - "+detalle['municipio']+", "+detalle['cpostal']+" - "+detalle['telefono']+"</p>";
                    direcciones[id] = `${dir}`;
                } )

                //retornar el objeto
                return{
                    respuestaJSON
                }
            }
    }

    class UI{
        constructor(){
            //Instanciar la api
            this.api = new API();

        //  this.api.obtenerDatos();
        
            //Iniciar el mapa
            this.iniciarMapa();
        }

        iniciarMapa(){
            
            //Iniciliazar y obtener la propiedad del mapa
            this.mapa = new google.maps.Map(document.querySelector("#mapa"), {
            });
            limites = new google.maps.LatLngBounds(); 
        }

        //Mostrar establecimientos
        mostrarLugares(){
                    this.api.obtenerDatos()
                        .then(datos=> {
                                resultado = datos.respuestaJSON;                          
                                //muestra los pines en el mapa
                                this.mostrarMapa(resultado);
                        })

        }

        mostrarMapa(resultado){
                    let infoWindowActivo;
                    var i = 0;
                    var info = [];
                    var template = "";
                    var latitud;
                    var longitud;
                    var contador = 0;
                    resultado.forEach(dato =>{
                        template = "";
                        latitud = dato["latitud"];
                        longitud = dato["longitud"];
                        locations[contador] = {lat : Number(latitud), lng: Number(longitud)};
                        contador++;
                    });


                    //INICIO CLUSTERING        
                    var markers = locations.map(function(location, i) {

                        return new google.maps.Marker({
                        position: location,
                        icon: 'https://cofpo.org/wp-content/themes/base/images/map-marker-farmacia.png'
                    });
                    });


                    var cont = 0;                   
                    markers.forEach( marker => {

                        limites.extend(marker.position);
                        template = "";

                        template += `<p class="pInfoWindow"><span class="negrita">${resultado[cont]["nombre"]}</span></p>`;
                        var id = resultado[cont]["id"];

                            template += direcciones[resultado[cont]["id"]];


                        latitud = resultado[cont]["latitud"];
                        longitud = resultado[cont]["longitud"];
                        if( resultado[cont]["foto"] != ""){
                            template += `<p class="pInfoWindow"><img class="miniatura" src="${resultado[cont]["foto"]}"></p>`;
                        }

                        if( typeof latitud != "undefined" && typeof longitud != "undefined" ){
                            var url = `https://www.google.com/maps/search/?api=1&query=${latitud},${longitud}`;
                            template += `<a style="color: #009874" href=${url} target="_blank">Ver en Google Maps</a>`;
                        } 
                        
                        let infoWindow = new google.maps.InfoWindow({
                            content: template
                            });

                        //Mostrar InfoWindow al hacer click
                        marker.addListener("click", () =>{
                            //Cerrar infoWindowActivo
                            if(infoWindowActivo){
                                infoWindowActivo.close();
                            }

                            //Mostrar el infoWindow
                            infoWindow.open(this.mapa, marker);

                            //Asignarlo a activo
                            infoWindowActivo = infoWindow;
                        })         
                        cont++;
                    } );

                    // Dani: 05-07-2024: Deprecated
                    // var markerCluster = new MarkerClusterer(this.mapa, markers,
                    //     {imagePath: "https://developers.google.com/maps/documentation/javascript/examples/markerclusterer/m"}
                    // );
                    var markerCluster = new markerClusterer.MarkerClusterer({
                            map: this.mapa,
                            markers: markers
                        }
                    );

                    //FIN CLUSTERING
                    this.mapa.fitBounds(limites);
                    this.mapa.setZoom(9);
        }
    }
    const ui = new UI();

    document.addEventListener("DOMContentLoaded", () =>{
    ui.mostrarLugares();

        fetch('https://farmacias.cofpo.org/listado.php')
            .then(function(response) {
                return response.json();
            })
            .then(function(farmacias) {
                var tabla =  document.getElementById("listado");

                    farmacias.forEach(function(farmacia){

                        farmacia["nombre"] = `<i style="color: #009874;" class="fas fa-info-circle"></i><span style="margin-left:5px" name="${farmacia["nombre"]}">${farmacia["nombre"]}</span>`;
                        farmacia["direccion"] = `<i style="color: #009874;" class="fas fa-map-marker-alt"></i><span style="margin-left:5px" >${farmacia["direccion"]}</span>`;

                        if( farmacia["ortopedia"] == 1 ){
                            farmacia["ortopedia"] = "Si";
                        }else{
                            farmacia["ortopedia"] = "No";
                        }
                        if( farmacia["optica"] == 1 ){
                            farmacia["optica"] = "Si";
                        }else{
                            farmacia["optica"] = "No";
                        }
                        if( farmacia["audioprotesis"] == 1 ){
                            farmacia["audioprotesis"] = "Si";
                        }else{
                            farmacia["audioprotesis"] = "No";
                        }
                        if( farmacia["telefono"] ){
                            farmacia["telefono"] = `<a href='tel:${farmacia["telefono"]}' style='color:#009874'>${farmacia["telefono"]}</a>`;
                        }

                    })
                    
					
					// Locale with configuration options
					$.fn.dataTable.ext.order.intl('es');
					
                    $('#listado').DataTable({
                        data: farmacias,
                        "columns":[    
                            { "data": "nombre" },
                            { "data": "direccion" },
                            { "data": "cpostal" },
                            { "data": "municipio" },
                            { "data": "telefono" },
                            { "data": "optica" },
                            { "data": "ortopedia" },
                            { "data": "audioprotesis" }
                        ],
                        language: {
                            "sProcessing":     "Procesando...",
                            "sLengthMenu":     "Mostrar _MENU_ registros",
                            "sZeroRecords":    "No se encontraron resultados",
                            "sEmptyTable":     "Ningún dato disponible en esta tabla",
                            "sInfo":           "Mostrando registros del _START_ al _END_ de un total de _TOTAL_ registros",
                            "sInfoEmpty":      "Mostrando registros del 0 al 0 de un total de 0 registros",
                            "sInfoFiltered":   "(filtrado de un total de _MAX_ registros)",
                            "sInfoPostFix":    "",
                            "sSearch":         "Buscar:",
                            "sUrl":            "",
                            "sInfoThousands":  ",",
                            "sLoadingRecords": "Cargando...",
                            "oPaginate": {
                                "sFirst":    "Primero",
                                "sLast":     "Último",
                                "sNext":     "Siguiente",
                                "sPrevious": "Anterior"
                            },
                            "oAria": {
                                "sSortAscending":  ": Activar para ordenar la columna de manera ascendente",
                                "sSortDescending": ": Activar para ordenar la columna de manera descendente"
                            }
                        },
                        "columnDefs" : [ {
                            "targets": "_all",
                            "row" : farmacias,
                            "render": function(data, type, row, meta){
                                return '<a href="https://cofpo.org/detalles-de-farmacia/?id='+row["id"]+'">'+data+'</a>';
						}},
							{ "type": "html", "targets": 0 }
                        ]
                    });
					
					
                    

                
            });
    } );

}


/////////////////////////////////////////////////////////////////////////////////////////////////
//FIN PAGE-BUSCADOR-DE-FARMACIAS.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////



/////////////////////////////////////////////////////////////////////////////////////////////////
//PAGE-CIRCULARES.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////
if( urlActual.includes("/circulares/") ){
    document.addEventListener("DOMContentLoaded", function(event) {
        
        $('#tableCirculares').DataTable({
                        "columns": [
                                    { "searchable": true, "orderable": false }
                        ],
                        "pageLength": 3,
                        "ordering": false,
                        "info":     false,
                        "paging":   true,
                        "bLengthChange" : false,
                        language: {
                            "sProcessing":     "Procesando...",
                            "sLengthMenu":     "Mostrar _MENU_ registros",
                            "sZeroRecords":    "Actualmente no hay ninguna circular disponbile.",
                            "sEmptyTable":     "Ningún dato disponible en esta tabla",
                            "sInfo":           "Mostrando registros del _START_ al _END_ de un total de _TOTAL_ registros",
                            "sInfoEmpty":      "Mostrando registros del 0 al 0 de un total de 0 registros",
                            "sInfoFiltered":   "(filtrado de un total de _MAX_ registros)",
                            "sInfoPostFix":    "",
                            "sSearch":         "Buscar:",
                            "sUrl":            "",
                            "sInfoThousands":  ",",
                            "sLoadingRecords": "Cargando...",
                            "oPaginate": {
                                "sFirst":    "Primero",
                                "sLast":     "Último",
                                "sNext":     "Siguiente",
                                "sPrevious": "Anterior"
                            },
                            "oAria": {
                                "sSortAscending":  ": Activar para ordenar la columna de manera ascendente",
                                "sSortDescending": ": Activar para ordenar la columna de manera descendente"
                            }
                        }

                    });


    }) //cierre document.addEventListener
}
/////////////////////////////////////////////////////////////////////////////////////////////////
//FIN PAGE-CIRCULARES.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////


/////////////////////////////////////////////////////////////////////////////////////////////////
//PAGE-DOCUMENTACION.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////
if( urlActual.includes("/documentacion/") ){
    document.addEventListener('DOMContentLoaded', () => {
        //DESACTIVAR BOTON DERECHO PARA NO PODER ABRIR EN OTRA PESTAÑA. MIRAR DONDE HACERLO
        document.querySelector('.contenedor_listados').oncontextmenu = function(){ 
                swal("Por motivos de seguridad el menú contextual ha sido deshabilitado", "", "warning");
                return false
            }

            document.querySelector('.contenedor_listados').addEventListener('click', (e) => {
                if( e.target.classList.contains('down') ){
                    e.preventDefault();

                    var dir = e.target.getAttribute('data-dir');
                    var nomFile = e.target.getAttribute('data-name');

                    $.ajax({
                            url: "/wp-admin/admin-ajax.php",
                            type: 'POST',
                            async: false,
                            data: {
                                'action':'copyFile',
                                'dir' : dir,
                                'nomFile' :  nomFile
                                },
                            success: function(res){
                                if(res.trim() == "10"){

                                    var tmp = "https://cofpo.org/wp-content/tmpdown/"+nomFile;
                                    var nuevoEnlace = document.createElement('a');
                                    nuevoEnlace.setAttribute('href', tmp);
                                    nuevoEnlace.setAttribute('download','');

                                    nuevoEnlace.setAttribute("type", "hidden"); 
                                    document.querySelector('body').appendChild(nuevoEnlace);  

                                    nuevoEnlace.click();
                                    nuevoEnlace.remove();
                                    
                                    $.ajax({
                                        url: "/wp-admin/admin-ajax.php",
                                        type: 'POST',
                                        data: {
                                            'action':'deleteFile',
                                            'nomFile' :  nomFile
                                            },
                                    })
                        
                                }else{
                                    swal("En estos momentos tenemos problemas técnicos con las descargas. Vuelva a probar en unos minutos. Si el problema persiste póngase en contacto con el colegio", "", "error");
                                }
                            }
		            })	

                }
            } )

            var acc = document.getElementsByClassName("accordion");
            var i;
                for (i = 0; i < acc.length; i++) {
                    acc[i].addEventListener("click", function() {
                        this.classList.toggle("active");
                        var panel = this.nextElementSibling;
                            if (panel.style.maxHeight){
                                panel.style.maxHeight = null;
                            } else {
                                // panel.style.maxHeight = panel.scrollHeight + "px";
                                panel.style.maxHeight = "100%";
                            } 
                    });
                }
    } )
}
/////////////////////////////////////////////////////////////////////////////////////////////////
//FIN PAGE-DOCUMENTACION.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////

/////////////////////////////////////////////////////////////////////////////////////////////////
//PAGE-LISTADOS-DE-MEDICAMENTOS-Y-PRODUCTOS-SANITARIOS.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////
if( urlActual.includes("/listados-de-medicamentos-y-productos-sanitarios/") ){
    document.addEventListener("DOMContentLoaded", function(event) {
        var consultados = [];
        var acc = document.getElementsByClassName("accordion");
        var i;
        var separador, cabeceras, tabla, idBtn, spinner;
            for (i = 0; i < acc.length; i++) {
                acc[i].addEventListener("click", function() {
                    this.classList.toggle("active");
                    var panel = this.nextElementSibling;
                        if (panel.style.maxHeight){
                             panel.style.maxHeight = null;
                        } else {
                            // panel.style.maxHeight = panel.scrollHeight + "px";
                            panel.style.maxHeight = "100%";
                        } 
                });
            }

        var botones = document.querySelectorAll("button.accordion");

        botones.forEach( function(boton){
            boton.addEventListener("click", function(event){
                idBtn = this.getAttribute("id");
                var url = document.getElementById("h-"+idBtn).getAttribute("value");
                separador = document.getElementById("separador-"+idBtn).getAttribute("value");
                var cabs = document.getElementById("cabeceras-"+idBtn).getAttribute("value");
                cabeceras =  cabs.split(",");
                spinner = document.getElementById("spinner-"+idBtn);

                if( url != "" ){
                    consultaCSV(url, idBtn);
                }else{
                    $(spinner).remove();
                }
            } )
        } )

        function consultaCSV(url, idBtn){

            if( !consultado(idBtn) ){
                $.ajax({
                    url: url,
                    dataType: "text",
                    success: function(data){
                        var datos = data.split(/\r?\n|\r/);
                        tabla = document.getElementById("table-"+idBtn);

                        datos = csvTojson(datos, cabeceras);                        


                        createDataTable(cabeceras, datos, tabla, spinner);


                        consultados.push(idBtn);
                    }
                })
            }

        }

        function csvTojson(datos, cabeceras){

            var json = [];
            for(var i = 0; i < datos.length; i++){
                var item = {};
                var fila = datos[i].split(separador);
                var filaBlanco = true;

               
                for(var j = 0; j < fila.length; j++){
                    if(fila[j] == ""){
                        fila[j] = fila[j].replace("", " ");
                    }
                }

                for(var j = 0; j < fila.length; j++){
                    if(fila[j] != " "){
                        filaBlanco = false;
                        break;
                    }
                }

                if( !filaBlanco ){
                        var valido;
                        for(var x = 0; x < cabeceras.length; x++){
                            if( typeof fila[x] != "undefined" ){
                                    if( fila[x].length > 0 && fila[x] != "" ){
                                        item[cabeceras[x]] = fila[x];
                                        valido = true;
                                    } else{
                                        valido = false;
                                    }
                            }else{
                                valido = false;
                            }
                        }

                        if( valido ){
                            json.push(item);
                            valido = false;
                        }
                }               
            }
            return json;
        }

        function consultado(id){
            var retorno;

            var result = consultados.indexOf(id);

            if( result == -1 ){
                retorno = false;
            }else{
                retorno = true;
            }
            return retorno;
        }

        function createDataTable(cabeceras, datos, tabla, spinner){

            cabeceraHTML = `<thead>`;
            var cabs = [];
            for(var i = 0; i < cabeceras.length; i++){
                var item = {};
                cabeceraHTML += `<th>${cabeceras[i]}</th>`;
                item["data"] = cabeceras[i];
                cabs.push(item);
            }
            cabeceraHTML += `</thead><tbody>`;

            tabla.innerHTML = cabeceraHTML;

            $(tabla).DataTable({
                    data: datos,
                    "initComplete": function( settings, json ) {
                        $(spinner).remove();
                    },
                    "columns": cabs,
                    "pageLength": 25,
                    language: {
                        "sProcessing":     "Procesando...",
                        "sLengthMenu":     "Mostrar _MENU_ registros",
                        "sZeroRecords":    "No se encontraron resultados",
                        "sEmptyTable":     "Ningún dato disponible en esta tabla",
                        "sInfo":           "Mostrando registros del _START_ al _END_ de un total de _TOTAL_ registros",
                        "sInfoEmpty":      "Mostrando registros del 0 al 0 de un total de 0 registros",
                        "sInfoFiltered":   "(filtrado de un total de _MAX_ registros)",
                        "sInfoPostFix":    "",
                        "sSearch":         "Buscar:",
                        "sUrl":            "",
                        "sInfoThousands":  ",",
                        "sLoadingRecords": "Cargando...",
                        "oPaginate": {
                            "sFirst":    "Primero",
                            "sLast":     "Último",
                            "sNext":     "Siguiente",
                            "sPrevious": "Anterior"
                        },
                        "oAria": {
                            "sSortAscending":  ": Activar para ordenar la columna de manera ascendente",
                            "sSortDescending": ": Activar para ordenar la columna de manera descendente"
                        }
                    }

                });

        }


  });

}
/////////////////////////////////////////////////////////////////////////////////////////////////
//FIN PAGE-LISTADOS-DE-MEDICAMENTOS.PHP
/////////////////////////////////////////////////////////////////////////////////////////////////

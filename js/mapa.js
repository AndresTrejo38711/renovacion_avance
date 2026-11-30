/* ==================================================================
   mapa.js – Sección "Mapa del territorio"
   Resguardo Indígena El Gran Mallama
   ------------------------------------------------------------------
   Qué hace este archivo:
   1. Espera a que la persona llegue a la sección del mapa (carga diferida):
      así, quien no baja hasta el mapa no gasta datos móviles en él.
   2. Lee data/resguardo.json, data/veredas.json y data/lugares.json.
   3. Muestra las tarjetas "Sobre el territorio" y la lista de fuentes.
   4. Carga la librería Leaflet (desde internet) y dibuja el mapa con
      las veredas, las escuelas, la salud y los sitios naturales y culturales.
   5. Crea los filtros, la leyenda y la lista de "Lugares y veredas por ubicar".

   REGLA IMPORTANTE: nunca se inventan datos. Si un dato está en null,
   se muestra "Sin datos" o no se muestra.
   ================================================================== */

"use strict";

// Todo va dentro de una función para no mezclar variables con main.js
(function () {

  /* ----------------------------------------------------------------
     1. CONFIGURACIÓN
     ---------------------------------------------------------------- */

  // Leaflet: versión fija. "integrity" es una huella digital del archivo:
  // si alguien lo modificara en el servidor, el navegador no lo cargaría.
  const LEAFLET_CSS = {
    url: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
    integrity: "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
  };
  const LEAFLET_JS = {
    url: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
    integrity: "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
  };

  const RUTAS = {
    resguardo: "data/resguardo.json",
    veredas: "data/veredas.json",
    lugares: "data/lugares.json"
  };

  // Por la alerta temprana de la Defensoría del Pueblo (2026), el mapa no
  // incluye la casa del cabildo ni lugares de reunión. Un lugar marcado en
  // los datos con "nunca_publicar": true no se muestra NUNCA, aunque tenga
  // aval y coordenadas (ver la función esPublico más abajo).

  // Íconos SVG propios de cada tipo de lugar (dibujados en un cuadro de 24 x 24).
  // Cada tipo tiene una FORMA distinta, no solo un color distinto.
  const ICONOS = {
    educativa: '<path d="M12 4 1 9.5 12 15l9-4.5V16h2V9.5L12 4Zm-6 9.2V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-3.8l-6 3-6-3Z"/>',
    salud: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"/>',
    natural: '<path d="M1 20 8.5 7l4 7 2.5-4L23 20Z"/><circle cx="18" cy="5" r="2.4"/>',
    cultural: '<path d="M12 2 2 7v2h20V7L12 2ZM4 10h3v8H4Zm6.5 0h3v8h-3Zm6.5 0h3v8h-3ZM2 19h20v3H2Z"/>',
    // El sitio sagrado usa el churo cósmico del sprite de index.html
    sagrado: '<use href="#churo"/>'
  };
  // Insignia de "Sede priorizada para Centro Digital": ondas de señal
  const ICONO_DIGITAL =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M2.5 9a14 14 0 0 1 19 0M6 12.5a9 9 0 0 1 12 0M9.4 16a4 4 0 0 1 5.2 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>' +
    '<circle cx="12" cy="19.3" r="1.9" fill="currentColor"/></svg>';

  // Datos de cada tipo de lugar (el orden es el orden de los filtros)
  const TIPOS = {
    "Institución educativa": { clase: "educativa", plural: "Instituciones educativas" },
    "Salud": { clase: "salud", plural: "Salud" },
    "Sitio natural": { clase: "natural", plural: "Sitios naturales" },
    "Sitio cultural": { clase: "cultural", plural: "Sitios culturales" },
    "Sitio sagrado": { clase: "sagrado", plural: "Sitios sagrados" }
  };

  // Niveles de conectividad: cada uno tiene color Y letra, para que la
  // información no dependa solo del color.
  const CONECTIVIDAD = {
    "Buena": { clase: "buena", letra: "B" },
    "Regular": { clase: "regular", letra: "R" },
    "Mala": { clase: "mala", letra: "M" },
    "Sin datos": { clase: "sin-datos", letra: "?" }
  };

  const TEXTO_PRIORIZADA = "Sede priorizada para Centro Digital (MinTIC, 2020) – instalación por confirmar";

  // Elementos de la página
  const seccion = document.getElementById("mapa");
  const lienzo = document.getElementById("mapa-lienzo");
  const cajaTerritorio = document.getElementById("territorio");
  const cajaFiltros = document.getElementById("mapa-filtros");
  const cajaLeyenda = document.getElementById("mapa-leyenda");
  const listaFuentes = document.getElementById("lista-fuentes");
  const cajaPorUbicar = document.getElementById("por-ubicar-contenido");
  const cuentaPorUbicar = document.getElementById("por-ubicar-cuenta");

  // Estado: datos cargados, mapa, capas y filtros activos
  const estado = {
    resguardo: null,
    veredas: [],
    lugares: [],            // solo los lugares PÚBLICOS (ya filtrados)
    nombresVereda: {},      // id de vereda → nombre
    mapa: null,
    capaVeredas: null,
    capaLugares: null,
    filtros: {
      veredas: true,
      tipos: {},            // tipo → true / false
      soloPriorizadas: false
    }
  };

  if (!seccion || !lienzo) return; // la sección no existe en esta página


  /* ----------------------------------------------------------------
     2. FUNCIONES DE AYUDA
     ---------------------------------------------------------------- */

  // ¿Tiene latitud y longitud numéricas?
  function tieneCoordenadas(item) {
    return typeof item.lat === "number" && typeof item.lng === "number" &&
      isFinite(item.lat) && isFinite(item.lng);
  }

  // Si la precisión no es "alta", la ubicación es aproximada
  function esAproximada(item) {
    return item.precision_ubicacion !== "alta";
  }

  // ¿Se puede mostrar este lugar en la página?
  // - Debe estar marcado como visible para el público.
  // - No puede tener "nunca_publicar": true (lugares de reunión).
  // - Si requiere aval del cabildo (o es un sitio sagrado), además debe
  //   tener coordenadas. Si no, no aparece en NINGUNA parte de la página.
  function esPublico(lugar) {
    if (lugar.visible_publico !== true) return false;
    if (lugar.nunca_publicar === true) return false;
    const requiereAval = lugar.requiere_aval_cabildo === true || lugar.tipo === "Sitio sagrado";
    if (requiereAval && !tieneCoordenadas(lugar)) return false;
    return true;
  }

  function nivelConectividad(vereda) {
    return CONECTIVIDAD[vereda.conectividad] ? vereda.conectividad : "Sin datos";
  }

  function datosTipo(tipo) {
    return TIPOS[tipo] || { clase: "otro", plural: tipo };
  }

  // Texto o "Sin datos"
  function texto(valor) {
    return valor === null || valor === undefined || valor === "" ? "Sin datos" : String(valor);
  }

  // Número con formato colombiano (9.440 / 93,33) o "Sin datos"
  function numero(valor) {
    return typeof valor === "number" ? valor.toLocaleString("es-CO") : "Sin datos";
  }

  function porcentaje(valor) {
    return typeof valor === "number" ? valor.toLocaleString("es-CO") + " %" : "Sin datos";
  }

  function nombreVereda(id) {
    return id && estado.nombresVereda[id] ? estado.nombresVereda[id] : "Sin datos";
  }

  // Crea un elemento HTML con clase y texto. Se usa textContent
  // (nunca innerHTML) para que los datos no se interpreten como código.
  function crear(etiqueta, clase, contenido) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (contenido !== undefined) elemento.textContent = contenido;
    return elemento;
  }

  // Ícono SVG de un tipo de lugar
  function iconoTipo(tipo) {
    const clase = datosTipo(tipo).clase;
    const dibujo = ICONOS[clase] || '<circle cx="12" cy="12" r="6"/>';
    const caja = clase === "sagrado" ? 'viewBox="-46 -50 100 100"' : 'viewBox="0 0 24 24"';
    return '<svg ' + caja + ' aria-hidden="true" focusable="false" fill="currentColor">' + dibujo + "</svg>";
  }

  // Mensaje de error dentro de una caja
  function aviso(caja, mensaje) {
    caja.innerHTML = "";
    const parrafo = crear("p", "aviso", mensaje);
    parrafo.setAttribute("role", "alert");
    caja.appendChild(parrafo);
  }


  /* ----------------------------------------------------------------
     3. CARGA DIFERIDA
     IntersectionObserver avisa cuando la sección está por aparecer en
     pantalla (300 px antes). Solo entonces se descargan los datos y Leaflet.
     ---------------------------------------------------------------- */
  let iniciado = false;

  function iniciar() {
    if (iniciado) return;
    iniciado = true;

    cargarDatos()
      .then(function () {
        mostrarTerritorio();
        mostrarFuentes();
        mostrarPorUbicar();
        // Los datos ya están; ahora la librería del mapa
        return cargarLeaflet().then(crearMapa, function (error) {
          console.error(error);
          aviso(lienzo, "No se pudo cargar el mapa. Revisa tu conexión a internet y vuelve a cargar la página.");
        });
      })
      .catch(function (error) {
        console.error(error);
        aviso(cajaTerritorio, "No se pudo cargar la información del territorio.");
        aviso(lienzo, "No se pudo cargar el mapa.");
      });
  }

  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver(function (entradas) {
      if (entradas.some(function (e) { return e.isIntersecting; })) {
        observador.disconnect();
        iniciar();
      }
    }, { rootMargin: "300px 0px" });
    observador.observe(seccion);
  } else {
    iniciar(); // navegadores muy antiguos: se carga de una vez
  }

  // Descarga un archivo JSON
  function cargarJSON(ruta) {
    return fetch(ruta).then(function (respuesta) {
      if (!respuesta.ok) throw new Error("No se pudo leer " + ruta + " (" + respuesta.status + ")");
      return respuesta.json();
    });
  }

  function cargarDatos() {
    return Promise.all([
      cargarJSON(RUTAS.resguardo),
      cargarJSON(RUTAS.veredas),
      cargarJSON(RUTAS.lugares)
    ]).then(function (r) {
      estado.resguardo = r[0] || {};
      estado.veredas = (r[1] && r[1].veredas) || [];
      // Aquí se filtran los lugares: los que no son públicos se descartan
      // y ya no llegan a ninguna parte de la página.
      estado.lugares = ((r[2] && r[2].lugares) || []).filter(esPublico);
      estado.veredas.forEach(function (v) { estado.nombresVereda[v.id] = v.nombre; });
    });
  }

  // Agrega a la página la hoja de estilos o el script de Leaflet
  function cargarRecurso(tipo, recurso) {
    return new Promise(function (resolver, fallar) {
      const elemento = document.createElement(tipo);
      if (tipo === "link") {
        elemento.rel = "stylesheet";
        elemento.href = recurso.url;
      } else {
        elemento.src = recurso.url;
      }
      elemento.integrity = recurso.integrity;
      elemento.crossOrigin = "anonymous";
      elemento.onload = resolver;
      elemento.onerror = function () { fallar(new Error("No se pudo cargar " + recurso.url)); };
      document.head.appendChild(elemento);
    });
  }

  function cargarLeaflet() {
    if (window.L) return Promise.resolve();
    return Promise.all([cargarRecurso("link", LEAFLET_CSS), cargarRecurso("script", LEAFLET_JS)]);
  }


  /* ----------------------------------------------------------------
     4. SOBRE EL TERRITORIO (tarjetas desde resguardo.json)
     ---------------------------------------------------------------- */
  function mostrarTerritorio() {
    const r = estado.resguardo;
    const poblacion = r.poblacion || {};
    const division = r.division || {};
    const cabecera = r.cabecera_municipal || {};
    const cabildo = r.cabildo || {};
    const corregimientos = Array.isArray(division.corregimientos) ? division.corregimientos : [];

    // Cada tarjeta: título, valor principal y líneas extra (las vacías se omiten)
    const tarjetas = [
      { titulo: "Pueblo", valor: texto(r.pueblo) },
      { titulo: "Organización", valor: texto(r.organizacion) },
      {
        titulo: "Población",
        valor: typeof poblacion.total === "number" ? numero(poblacion.total) + " habitantes" : "Sin datos",
        extras: [typeof poblacion.porcentaje_indigena === "number" ? porcentaje(poblacion.porcentaje_indigena) + " indígena" : null],
        fuente: poblacion.fuente
      },
      {
        titulo: "Veredas y corregimientos",
        valor: (typeof division.numero_veredas === "number" ? division.numero_veredas + " veredas" : "Veredas: sin datos") +
          " · " + (corregimientos.length ? corregimientos.length + " corregimientos" : "corregimientos: sin datos"),
        extras: [corregimientos.length ? "Corregimientos: " + corregimientos.join(", ") + "." : null],
        fuente: division.fuente
      },
      {
        titulo: "Cabecera municipal",
        valor: texto(cabecera.nombre),
        extras: [
          typeof cabecera.altitud_msnm === "number" ? "Altitud: " + numero(cabecera.altitud_msnm) + " msnm" : null,
          typeof cabecera.distancia_pasto_km === "number" ? "A " + numero(cabecera.distancia_pasto_km) + " km de Pasto" : null
        ]
      },
      {
        titulo: "Cabildo",
        valor: Array.isArray(cabildo.cargos) && cabildo.cargos.length ? "Cargos: " + cabildo.cargos.join(", ") + "." : "Cargos: sin datos",
        extras: [cabildo.elecciones ? "Elecciones: " + cabildo.elecciones + "." : null],
        fuente: cabildo.fuente
      }
    ];

    cajaTerritorio.innerHTML = "";
    tarjetas.forEach(function (t) {
      const tarjeta = crear("article", "territorio__item");
      tarjeta.appendChild(crear("h4", "territorio__titulo", t.titulo));
      tarjeta.appendChild(crear("p", "territorio__valor", t.valor));
      (t.extras || []).forEach(function (linea) {
        if (linea) tarjeta.appendChild(crear("p", "territorio__extra", linea));
      });
      if (t.fuente) tarjeta.appendChild(crear("p", "territorio__fuente", "Fuente: " + t.fuente));
      cajaTerritorio.appendChild(tarjeta);
    });
  }

  // Lista desplegable "Fuentes" (desde resguardo.json)
  function mostrarFuentes() {
    const fuentes = Array.isArray(estado.resguardo.fuentes) ? estado.resguardo.fuentes : [];
    listaFuentes.innerHTML = "";
    if (!fuentes.length) {
      listaFuentes.appendChild(crear("li", null, "Sin datos"));
      return;
    }
    fuentes.forEach(function (f) { listaFuentes.appendChild(crear("li", null, f)); });
  }


  /* ----------------------------------------------------------------
     5. LUGARES Y VEREDAS POR UBICAR (los públicos sin coordenadas)
     ---------------------------------------------------------------- */
  function mostrarPorUbicar() {
    const veredas = estado.veredas.filter(function (v) { return !tieneCoordenadas(v); });
    const lugares = estado.lugares.filter(function (l) { return !tieneCoordenadas(l); });

    cuentaPorUbicar.textContent = "(" + (veredas.length + lugares.length) + ")";
    cajaPorUbicar.innerHTML = "";

    if (veredas.length) {
      cajaPorUbicar.appendChild(crear("h4", "por-ubicar__titulo", "Veredas (" + veredas.length + ")"));
      const lista = crear("ul", "por-ubicar__lista");
      veredas.forEach(function (v) {
        const item = crear("li", null, v.nombre);
        if (v.corregimiento) item.appendChild(crear("span", "por-ubicar__detalle", " – corregimiento " + v.corregimiento));
        lista.appendChild(item);
      });
      cajaPorUbicar.appendChild(lista);
    }

    if (lugares.length) {
      cajaPorUbicar.appendChild(crear("h4", "por-ubicar__titulo", "Lugares (" + lugares.length + ")"));
      const lista = crear("ul", "por-ubicar__lista");
      lugares.forEach(function (l) {
        const item = crear("li", null, l.nombre);
        const detalle = l.tipo + (l.vereda ? ", vereda " + nombreVereda(l.vereda) : "");
        item.appendChild(crear("span", "por-ubicar__detalle", " – " + detalle));
        lista.appendChild(item);
      });
      cajaPorUbicar.appendChild(lista);
    }

    if (!veredas.length && !lugares.length) {
      cajaPorUbicar.appendChild(crear("p", null, "¡Todos los lugares y veredas ya están en el mapa!"));
    }
  }


  /* ----------------------------------------------------------------
     6. EL MAPA
     ---------------------------------------------------------------- */
  function crearMapa() {
    const L = window.L;
    lienzo.innerHTML = ""; // quita el mensaje "Cargando mapa…"

    estado.mapa = L.map(lienzo, {
      scrollWheelZoom: false, // la rueda del ratón sigue bajando la página
      zoomSnap: 0.5
    });

    // Mapa base de OpenStreetMap, con su atribución obligatoria
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">Colaboradores de OpenStreetMap</a>'
    }).addTo(estado.mapa);

    estado.capaVeredas = L.layerGroup().addTo(estado.mapa);
    estado.capaLugares = L.layerGroup().addTo(estado.mapa);

    // Al principio todos los tipos de lugar están activos
    Object.keys(TIPOS).forEach(function (tipo) { estado.filtros.tipos[tipo] = true; });

    dibujarVeredas();
    dibujarLugares();
    crearFiltros();
    crearLeyenda();
    ajustarVista();
  }

  // Vista inicial: centrada en Piedrancha y con todos los puntos a la vista.
  // Truco: por cada punto se agrega también su "reflejo" al otro lado de
  // Piedrancha; así el recuadro queda centrado justo en la cabecera.
  function ajustarVista() {
    const L = window.L;
    const cabecera = estado.resguardo.cabecera_municipal || {};
    const puntos = []
      .concat(estado.veredas.filter(tieneCoordenadas))
      .concat(estado.lugares.filter(tieneCoordenadas))
      .map(function (p) { return [p.lat, p.lng]; });

    if (!tieneCoordenadas(cabecera)) {
      if (puntos.length) estado.mapa.fitBounds(puntos, { padding: [24, 24] });
      else estado.mapa.setView([1.1411, -77.8648], 12);
      return;
    }

    const limites = L.latLngBounds([[cabecera.lat, cabecera.lng]]);
    puntos.forEach(function (p) {
      limites.extend(p);
      limites.extend([2 * cabecera.lat - p[0], 2 * cabecera.lng - p[1]]);
    });
    estado.mapa.fitBounds(limites, { padding: [16, 16], maxZoom: 14 });
  }

  // Crea un marcador accesible: se puede enfocar con Tab y abrir con
  // Enter o la barra espaciadora; tiene una etiqueta para lectores de pantalla.
  function crearMarcador(lat, lng, icono, etiqueta, contenido, prioridad) {
    const L = window.L;
    const marcador = L.marker([lat, lng], {
      icon: icono,
      title: etiqueta,
      keyboard: true,
      zIndexOffset: prioridad,
      riseOnHover: true
    });
    marcador.bindPopup(contenido, { maxWidth: 300, maxHeight: 360, autoPanPadding: [20, 20] });
    // Cada vez que el marcador se dibuja (también al volver a activar un
    // filtro) se le ponen sus atributos de accesibilidad.
    marcador.on("add", function () {
      const elemento = marcador.getElement();
      if (!elemento) return;
      elemento.setAttribute("aria-label", etiqueta);
      elemento.setAttribute("role", "button");
      // Leaflet ya abre la ventana con Enter. Aquí se agrega la barra
      // espaciadora, que es la otra tecla habitual para activar un botón.
      elemento.addEventListener("keydown", function (evento) {
        if (evento.key === " ") {
          evento.preventDefault(); // evita que la página baje
          marcador.openPopup();
        }
      });
    });
    return marcador;
  }

  /* ---------- 6.1 Veredas: anillo de color + letra ---------- */
  function dibujarVeredas() {
    const L = window.L;
    estado.capaVeredas.clearLayers();

    estado.veredas.filter(tieneCoordenadas).forEach(function (v) {
      const nivel = nivelConectividad(v);
      const datos = CONECTIVIDAD[nivel];
      const aproximada = esAproximada(v);

      const icono = L.divIcon({
        className: "m-cont",
        html: '<span class="m-vereda m-vereda--' + datos.clase + (aproximada ? " m-aprox" : "") + '">' +
          '<span class="m-vereda__nivel" aria-hidden="true">' + datos.letra + "</span></span>",
        iconSize: [64, 64],
        iconAnchor: [32, 32],
        popupAnchor: [0, -30]
      });

      const etiqueta = "Vereda " + v.nombre + ". Conectividad: " + nivel +
        (aproximada ? ". Ubicación aproximada" : "");

      // Prioridad baja (-1000): las veredas quedan DEBAJO de los lugares
      crearMarcador(v.lat, v.lng, icono, etiqueta, fichaVereda(v), -1000).addTo(estado.capaVeredas);
    });
  }

  /* ---------- 6.2 Lugares: ícono por tipo, agrupados si comparten punto ---------- */
  function pasaFiltros(lugar) {
    if (estado.filtros.tipos[lugar.tipo] === false) return false;
    if (estado.filtros.soloPriorizadas && lugar.centro_digital_priorizado !== true) return false;
    return true;
  }

  function dibujarLugares() {
    const L = window.L;
    estado.capaLugares.clearLayers();

    // Agrupa los lugares visibles que tienen EXACTAMENTE la misma coordenada
    const grupos = {};
    estado.lugares.filter(tieneCoordenadas).filter(pasaFiltros).forEach(function (l) {
      const clave = l.lat + "," + l.lng;
      (grupos[clave] = grupos[clave] || []).push(l);
    });

    Object.keys(grupos).forEach(function (clave) {
      const grupo = grupos[clave];
      const primero = grupo[0];
      const aproximada = grupo.some(esAproximada);
      const priorizada = grupo.some(function (l) { return l.centro_digital_priorizado === true; });
      const insignia = priorizada ? '<span class="m-insignia">' + ICONO_DIGITAL + "</span>" : "";
      let html, etiqueta, contenido;

      if (grupo.length === 1) {
        // Un solo lugar: su ícono
        html = '<span class="m-lugar m-lugar--' + datosTipo(primero.tipo).clase + (aproximada ? " m-aprox" : "") + '">' +
          iconoTipo(primero.tipo) + insignia + "</span>";
        etiqueta = primero.nombre + ". " + primero.tipo +
          (priorizada ? ". Sede priorizada para Centro Digital" : "") +
          (aproximada ? ". Ubicación aproximada" : "");
        contenido = fichaLugar(primero);
      } else {
        // Varios lugares en el mismo punto: un solo marcador con el número
        html = '<span class="m-lugar m-lugar--grupo' + (aproximada ? " m-aprox" : "") + '">' +
          '<span class="m-lugar__numero">' + grupo.length + "</span>" + insignia + "</span>";
        etiqueta = grupo.length + " lugares en este punto: " +
          grupo.map(function (l) { return l.nombre; }).join(", ");
        contenido = fichaGrupo(grupo);
      }

      const icono = L.divIcon({
        className: "m-cont",
        html: html,
        iconSize: [46, 46],
        iconAnchor: [23, 23],
        popupAnchor: [0, -22]
      });
      crearMarcador(primero.lat, primero.lng, icono, etiqueta, contenido, 500).addTo(estado.capaLugares);
    });
  }

  /* ---------- 6.3 Ventanas emergentes (popups) ---------- */

  // Agrega una fila "título: valor" a una lista de datos <dl>
  function fila(lista, titulo, valor) {
    const grupo = crear("div", "ficha__fila");
    grupo.appendChild(crear("dt", null, titulo));
    grupo.appendChild(crear("dd", null, valor));
    lista.appendChild(grupo);
  }

  function fichaVereda(v) {
    const ficha = crear("div", "ficha");
    ficha.appendChild(crear("p", "ficha__tipo", "Vereda"));
    ficha.appendChild(crear("h3", "ficha__nombre", v.nombre));
    if (esAproximada(v)) ficha.appendChild(crear("p", "ficha__aproximada", "Ubicación aproximada"));

    const datos = crear("dl", "ficha__datos");
    fila(datos, "Corregimiento", texto(v.corregimiento));
    fila(datos, "Población (2018)", numero(v.poblacion_2018));
    fila(datos, "Conectividad", nivelConectividad(v));
    fila(datos, "% con internet en casa", porcentaje(v.porcentaje_internet_casa));
    fila(datos, "Respuestas de la encuesta", numero(v.respuestas_encuesta));
    if (v.notas) fila(datos, "Notas", v.notas);
    ficha.appendChild(datos);
    return ficha;
  }

  function fichaLugar(l) {
    const ficha = crear("div", "ficha");
    ficha.appendChild(crear("p", "ficha__tipo", l.tipo));
    ficha.appendChild(crear("h3", "ficha__nombre", l.nombre));
    if (l.centro_digital_priorizado === true) {
      ficha.appendChild(crear("p", "ficha__priorizada", TEXTO_PRIORIZADA));
    }
    if (esAproximada(l)) ficha.appendChild(crear("p", "ficha__aproximada", "Ubicación aproximada"));

    const datos = crear("dl", "ficha__datos");
    fila(datos, "Tipo", texto(l.tipo));
    fila(datos, "Vereda", nombreVereda(l.vereda));
    fila(datos, "Descripción", texto(l.descripcion));
    fila(datos, "Estado de verificación", texto(l.estado_verificacion));
    fila(datos, "Fuente", texto(l.fuente));
    ficha.appendChild(datos);
    return ficha;
  }

  function fichaGrupo(grupo) {
    const caja = crear("div", "ficha-grupo");
    caja.appendChild(crear("p", "ficha-grupo__titulo", grupo.length + " lugares en este punto"));
    grupo.forEach(function (l) { caja.appendChild(fichaLugar(l)); });
    return caja;
  }


  /* ----------------------------------------------------------------
     7. FILTROS (botones que se prenden y apagan)
     aria-pressed="true" indica a los lectores de pantalla que el botón
     está activo. Además del color, el botón activo muestra un ✓.
     ---------------------------------------------------------------- */
  function crearBotonFiltro(iconoHTML, textoBoton, activo, alCambiar) {
    const boton = crear("button", "filtro");
    boton.type = "button";
    boton.setAttribute("aria-pressed", activo ? "true" : "false");
    const icono = crear("span", "filtro__icono");
    icono.innerHTML = iconoHTML; // ícono fijo del propio código, no viene de los datos
    boton.appendChild(icono);
    boton.appendChild(crear("span", "filtro__texto", textoBoton));
    boton.addEventListener("click", function () {
      const nuevo = boton.getAttribute("aria-pressed") !== "true";
      boton.setAttribute("aria-pressed", nuevo ? "true" : "false");
      alCambiar(nuevo);
    });
    return boton;
  }

  function crearFiltros() {
    cajaFiltros.innerHTML = "";
    const enMapa = estado.lugares.filter(tieneCoordenadas);

    // Capa de veredas
    const conVeredas = estado.veredas.filter(tieneCoordenadas).length;
    cajaFiltros.appendChild(crearBotonFiltro(
      '<span class="filtro__anillo" aria-hidden="true"></span>',
      "Veredas (" + conVeredas + ")",
      true,
      function (activo) {
        estado.filtros.veredas = activo;
        if (activo) estado.capaVeredas.addTo(estado.mapa);
        else estado.mapa.removeLayer(estado.capaVeredas);
      }
    ));

    // Un botón por cada tipo de lugar que tenga al menos un lugar en el mapa
    Object.keys(TIPOS).forEach(function (tipo) {
      const cantidad = enMapa.filter(function (l) { return l.tipo === tipo; }).length;
      if (!cantidad) return;
      cajaFiltros.appendChild(crearBotonFiltro(
        '<span class="m-mini m-lugar--' + TIPOS[tipo].clase + '">' + iconoTipo(tipo) + "</span>",
        TIPOS[tipo].plural + " (" + cantidad + ")",
        true,
        function (activo) {
          estado.filtros.tipos[tipo] = activo;
          dibujarLugares();
        }
      ));
    });

    // Solo sedes priorizadas para Centros Digitales
    if (enMapa.some(function (l) { return l.centro_digital_priorizado === true; })) {
      cajaFiltros.appendChild(crearBotonFiltro(
        '<span class="m-mini m-mini--digital">' + ICONO_DIGITAL + "</span>",
        "Solo sedes priorizadas para Centros Digitales",
        false,
        function (activo) {
          estado.filtros.soloPriorizadas = activo;
          dibujarLugares();
        }
      ));
    }
  }


  /* ----------------------------------------------------------------
     8. LEYENDA
     ---------------------------------------------------------------- */
  function itemLeyenda(lista, muestraHTML, textoItem) {
    const item = crear("li", "leyenda__item");
    const muestra = crear("span", "leyenda__muestra");
    muestra.setAttribute("aria-hidden", "true");
    muestra.innerHTML = muestraHTML; // dibujo fijo del propio código
    item.appendChild(muestra);
    item.appendChild(crear("span", null, textoItem));
    lista.appendChild(item);
  }

  function crearLeyenda() {
    cajaLeyenda.innerHTML = "";
    cajaLeyenda.appendChild(crear("h3", "leyenda__titulo", "Leyenda"));

    // Tipos de lugar presentes en el mapa
    const listaLugares = crear("ul", "leyenda__lista");
    const enMapa = estado.lugares.filter(tieneCoordenadas);
    Object.keys(TIPOS).forEach(function (tipo) {
      if (!enMapa.some(function (l) { return l.tipo === tipo; })) return;
      itemLeyenda(listaLugares,
        '<span class="m-lugar m-lugar--' + TIPOS[tipo].clase + '">' + iconoTipo(tipo) + "</span>", tipo);
    });
    itemLeyenda(listaLugares,
      '<span class="m-lugar m-lugar--grupo"><span class="m-lugar__numero">3</span></span>',
      "Número: varios lugares en el mismo punto (toca para ver la lista)");
    itemLeyenda(listaLugares,
      '<span class="m-lugar m-lugar--educativa">' + iconoTipo("Institución educativa") +
      '<span class="m-insignia">' + ICONO_DIGITAL + "</span></span>",
      "Insignia: sede priorizada para Centro Digital (MinTIC, 2020)");
    itemLeyenda(listaLugares,
      '<span class="m-lugar m-lugar--educativa m-aprox">' + iconoTipo("Institución educativa") + "</span>",
      "Borde punteado: ubicación aproximada");
    cajaLeyenda.appendChild(listaLugares);

    // Conectividad de las veredas (color + letra)
    cajaLeyenda.appendChild(crear("h4", "leyenda__subtitulo", "Veredas: conectividad"));
    const listaVeredas = crear("ul", "leyenda__lista");
    Object.keys(CONECTIVIDAD).forEach(function (nivel) {
      const datos = CONECTIVIDAD[nivel];
      itemLeyenda(listaVeredas,
        '<span class="m-vereda m-vereda--chica m-vereda--' + datos.clase + '"><span class="m-vereda__nivel">' +
        datos.letra + "</span></span>",
        datos.letra + " = " + nivel);
    });
    cajaLeyenda.appendChild(listaVeredas);
  }

})();

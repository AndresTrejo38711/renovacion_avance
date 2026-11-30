/* ==================================================================
   main.js – Elecciones del Cabildo 2027 · Resguardo Indígena El Gran Mallama
   ------------------------------------------------------------------
   Qué hace este archivo:
   1. Lee los datos de data/candidatos.json.
   2. Llena la "Información de la jornada".
   3. Ordena los candidatos AL AZAR (neutralidad) y crea sus tarjetas.
   4. Abre y cierra la ventana con el perfil de cada candidato.
   JavaScript puro: no usa librerías.
   ================================================================== */

// "use strict" ayuda a detectar errores comunes de programación.
"use strict";

// Ruta del archivo de datos (relativa a index.html).
const RUTA_DATOS = "data/candidatos.json";

// Foto que se usa si un candidato no tiene foto o si la foto no carga.
const FOTO_TEMPORAL = "img/silueta.svg";

// Referencias a elementos de la página que usaremos varias veces.
const listaCandidatos = document.getElementById("lista-candidatos");
const plantillaTarjeta = document.getElementById("plantilla-tarjeta");
const ventanaPerfil = document.getElementById("perfil");
const botonCerrar = document.getElementById("perfil-cerrar");

// Guarda qué botón abrió el perfil, para devolverle el foco al cerrar
// (así quien navega con teclado no se "pierde" en la página).
let botonQueAbrio = null;


/* ------------------------------------------------------------------
   1. CARGAR LOS DATOS
   fetch() pide el archivo JSON y lo convierte en un objeto de JavaScript.
   ------------------------------------------------------------------ */
async function cargarDatos() {
  try {
    const respuesta = await fetch(RUTA_DATOS);
    if (!respuesta.ok) {
      throw new Error("No se encontró el archivo de datos (" + respuesta.status + ")");
    }
    const datos = await respuesta.json();

    llenarJornada(datos.jornada || {});
    mostrarCandidatos(datos.candidatos || []);
  } catch (error) {
    console.error(error);
    mostrarError();
  }
}


/* ------------------------------------------------------------------
   2. INFORMACIÓN DE LA JORNADA
   Cada <dd data-campo="..."> del HTML se llena con el valor que tenga
   el mismo nombre dentro de "jornada" en el JSON.
   ------------------------------------------------------------------ */
function llenarJornada(jornada) {
  document.querySelectorAll("[data-campo]").forEach(function (elemento) {
    const valor = jornada[elemento.dataset.campo];
    if (valor) {
      // textContent (y no innerHTML) evita que se interprete código HTML.
      elemento.textContent = valor;
    }
  });
}


/* ------------------------------------------------------------------
   3. ORDEN ALEATORIO (NEUTRALIDAD)
   Algoritmo de Fisher-Yates: recorre la lista de atrás hacia adelante
   e intercambia cada elemento con otro elegido al azar. Así cada orden
   posible tiene exactamente la misma probabilidad de aparecer.
   ------------------------------------------------------------------ */
function mezclar(lista) {
  const copia = lista.slice(); // copia para no modificar los datos originales
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temporal = copia[i];
    copia[i] = copia[j];
    copia[j] = temporal;
  }
  return copia;
}


/* ------------------------------------------------------------------
   4. CREAR LAS TARJETAS
   Todas salen de la MISMA plantilla (<template id="plantilla-tarjeta">),
   por eso tienen el mismo tamaño, estructura y diseño.
   ------------------------------------------------------------------ */
function mostrarCandidatos(candidatos) {
  listaCandidatos.innerHTML = ""; // quita el mensaje "Cargando…"

  if (candidatos.length === 0) {
    listaCandidatos.innerHTML = '<p class="aviso">Aún no hay candidatos registrados.</p>';
    return;
  }

  mezclar(candidatos).forEach(function (candidato) {
    // Copia el contenido de la plantilla
    const tarjeta = plantillaTarjeta.content.cloneNode(true);

    const foto = tarjeta.querySelector(".tarjeta__foto");
    ponerFoto(foto, candidato);

    tarjeta.querySelector(".tarjeta__nombre").textContent = candidato.nombre;
    tarjeta.querySelector(".tarjeta__vereda-valor").textContent = candidato.vereda;

    const boton = tarjeta.querySelector(".tarjeta__boton");
    // aria-label: el lector de pantalla dirá "Ver perfil de [nombre]"
    boton.setAttribute("aria-label", "Ver perfil de " + candidato.nombre);
    boton.addEventListener("click", function () {
      abrirPerfil(candidato, boton);
    });

    listaCandidatos.appendChild(tarjeta);
  });
}

// Coloca la foto con su texto alternativo. Si la foto falla, usa la silueta.
function ponerFoto(imagen, candidato) {
  imagen.src = candidato.foto || FOTO_TEMPORAL;
  imagen.alt = "Foto de " + (candidato.nombreCompleto || candidato.nombre);
  imagen.onerror = function () {
    imagen.onerror = null; // evita un ciclo si la silueta tampoco carga
    imagen.src = FOTO_TEMPORAL;
  };
}

// Mensaje si no se pudo leer el JSON
function mostrarError() {
  listaCandidatos.innerHTML =
    '<p class="aviso" role="alert">No se pudo cargar la información de los candidatos. ' +
    "Revisa tu conexión y vuelve a cargar la página.</p>";
}


/* ------------------------------------------------------------------
   5. VENTANA DEL PERFIL
   ------------------------------------------------------------------ */
function abrirPerfil(candidato, boton) {
  botonQueAbrio = boton;

  ponerFoto(document.getElementById("perfil-foto"), candidato);
  document.getElementById("perfil-nombre").textContent =
    candidato.nombreCompleto || candidato.nombre;
  document.getElementById("perfil-vereda").textContent = candidato.vereda;
  document.getElementById("perfil-trayectoria").textContent = candidato.trayectoria;
  document.getElementById("perfil-lema").textContent = candidato.lema;

  // Lista de propuestas: un <li> por cada propuesta
  const lista = document.getElementById("perfil-propuestas");
  lista.innerHTML = "";
  (candidato.propuestas || []).forEach(function (propuesta) {
    const item = document.createElement("li");
    item.textContent = propuesta;
    lista.appendChild(item);
  });

  // showModal() abre la ventana encima de todo, bloquea el resto de la
  // página y permite cerrarla con la tecla Esc (lo hace el navegador).
  if (typeof ventanaPerfil.showModal === "function") {
    ventanaPerfil.showModal();
  } else {
    ventanaPerfil.setAttribute("open", ""); // navegadores muy antiguos
  }
  ventanaPerfil.scrollTop = 0;        // siempre empieza desde arriba
  document.body.classList.add("modal-abierto");
  botonCerrar.focus();                // el foco va al botón "Cerrar"
}

function cerrarPerfil() {
  if (typeof ventanaPerfil.close === "function") {
    ventanaPerfil.close();            // dispara el evento "close" (abajo)
  } else {
    ventanaPerfil.removeAttribute("open");
    alCerrar();
  }
}

// Se ejecuta siempre que la ventana se cierra (botón, Esc o clic afuera)
function alCerrar() {
  document.body.classList.remove("modal-abierto");
  if (botonQueAbrio) {
    botonQueAbrio.focus();            // devuelve el foco a la tarjeta
  }
}

// Botón visible "Cerrar"
botonCerrar.addEventListener("click", cerrarPerfil);

// Clic en el fondo oscuro (fuera de la ventana) también cierra
ventanaPerfil.addEventListener("click", function (evento) {
  if (evento.target === ventanaPerfil) {
    const caja = ventanaPerfil.getBoundingClientRect();
    const fuera =
      evento.clientX < caja.left || evento.clientX > caja.right ||
      evento.clientY < caja.top || evento.clientY > caja.bottom;
    if (fuera) cerrarPerfil();
  }
});

// Evento "close": lo lanza el navegador al cerrar (incluida la tecla Esc)
ventanaPerfil.addEventListener("close", alCerrar);

// Respaldo para la tecla Esc en navegadores sin <dialog>
// (los navegadores modernos ya lo hacen solos con <dialog>)
document.addEventListener("keydown", function (evento) {
  const sinDialogo = typeof ventanaPerfil.showModal !== "function";
  if (sinDialogo && evento.key === "Escape" && ventanaPerfil.hasAttribute("open")) {
    cerrarPerfil();
  }
});


/* ------------------------------------------------------------------
   ¡Arrancar!
   ------------------------------------------------------------------ */
cargarDatos();

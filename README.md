# Elecciones del Cabildo 2027 – Resguardo Indígena El Gran Mallama

Página web informativa para que la comunidad del Resguardo Indígena El Gran
Mallama (Mallama, Nariño, Colombia) conozca la información de la jornada
electoral y el perfil de los 3 candidatos al cabildo.

> **Esta página es informativa y no apoya a ningún candidato.**

Incluye además un **mapa interactivo del territorio** (veredas, instituciones
educativas, salud y sitios naturales y culturales).

Hecha con HTML, CSS y JavaScript puro (sin frameworks). La única librería
externa es [Leaflet](https://leafletjs.com) 1.9.4, solo para el mapa, y se
descarga únicamente cuando la persona llega a la sección del mapa. Pensada
para celulares y conexiones con datos móviles. Lista para publicar gratis en
GitHub Pages.

---

## 1. ¿Qué hay en cada carpeta?

```
index.html              → La estructura de la página (secciones y textos fijos)
css/styles.css          → Colores, tipografías, tamaños y diseño
js/main.js              → Carga los datos, ordena al azar y abre los perfiles
js/mapa.js              → Sección "Mapa del territorio" (carga diferida, Leaflet)
data/candidatos.json    → ★ AQUÍ se edita la información (candidatos y jornada)
data/resguardo.json     → ★ Datos generales del resguardo y del municipio
data/veredas.json       → ★ Veredas: ubicación, población y conectividad
data/lugares.json       → ★ Escuelas, salud y sitios naturales y culturales
data/privado/           → 🔒 Sitios sagrados (NO se sube: está en .gitignore)
FUENTES.md              → Fuentes consultadas y estado de los datos del mapa
img/                    → Fotos e imágenes decorativas
   silueta.svg          → Foto temporal (silueta genérica)
   sol-pastos.svg       → Sol de los Pastos (estrella de ocho puntas)
   patron-chumbe.svg    → Chumbe: faja tejida con cadena de rombos
   wiphala.svg          → Cuadriculado de la wiphala
   patron-rombos.svg    → Línea de rombos (subtítulos del perfil)
   patron-escalonado.svg→ Borde escalonado (se usa como máscara en el CSS)
   favicon.svg          → Ícono de la pestaña (Sol de los Pastos)
```

### Identidad visual del pueblo de los Pastos

- **Colores de la cerámica Pasto:** rojo tierra, negro y crema, con los 7
  colores de la wiphala como acentos.
- **Plato de cerámica (encabezado):** inspirado en los platos de los Pastos.
  Tiene la **danza de los monos** (8 monos en círculo con la cola enroscada)
  girando despacio, y en el centro el **Sol de los Pastos** con el **churo
  cósmico**.
- **Sol de los Pastos:** aparece sobre cada título de sección, en los datos
  de la jornada, en los subtítulos del perfil y en el pie de página.
- **Churo cósmico** (espiral doble): en el centro del plato, en el separador,
  en el mensaje de carga y en la sección "¿Por qué es importante participar?".
- **Chumbe** (faja tejida): cierra el encabezado, encabeza cada tarjeta y el
  perfil, y separa las secciones.
- **Escalonados y rombos:** en el borde de la banda roja, en las casillas de la
  jornada y debajo de los subtítulos del perfil.

Los símbolos (churo, Sol de los Pastos, mono y danza) están dibujados en SVG
una sola vez al inicio de `index.html` (`<symbol>` y `<g>` dentro de
`<defs>`) y se reutilizan en toda la página con `<use href="#nombre">`.

---

## 2. Cómo editar `data/candidatos.json`

Toda la información se cambia en este archivo; **no hay que tocar el código**.
Ábrelo con cualquier editor de texto (Bloc de notas, VS Code, o directamente en
GitHub con el ícono del lápiz ✏️).

### 2.1 Datos de la jornada

```json
"jornada": {
  "fecha": "[Fecha de la jornada, ...]",
  "horario": "[Hora de apertura] a [Hora de cierre]",
  "lugar": "[Lugar de votación]",
  "quienPuedeVotar": "[Quiénes pueden votar, ...]",
  "documento": "[Documento que se debe presentar el día de la votación]"
}
```

Reemplaza solo el texto que está **entre las comillas**, por ejemplo:

```json
"lugar": "[Escribe aquí el lugar real de votación]",
```

### 2.2 Datos de cada candidato

```json
{
  "id": "candidato-1",
  "nombre": "[Nombre del candidato 1]",
  "nombreCompleto": "[Nombre completo del candidato 1]",
  "vereda": "[Vereda o sector del candidato 1]",
  "foto": "img/silueta.svg",
  "trayectoria": "[Trayectoria y experiencia en la comunidad del candidato 1]",
  "propuestas": [
    "[Propuesta 1 del candidato 1]",
    "[Propuesta 2 del candidato 1]"
  ],
  "lema": "[Lema o mensaje a la comunidad del candidato 1]"
}
```

| Campo            | Qué es                                                         | Dónde se ve              |
|------------------|----------------------------------------------------------------|--------------------------|
| `id`             | Identificador interno (no se muestra). No usar tildes ni espacios. | —                    |
| `nombre`         | Nombre como aparece en la tarjeta (corto)                      | Tarjeta                  |
| `nombreCompleto` | Nombre completo                                                | Perfil                   |
| `vereda`         | Vereda o sector al que pertenece                               | Tarjeta y perfil         |
| `foto`           | Ruta de la foto, por ejemplo `img/candidato-1.jpg`             | Tarjeta y perfil         |
| `trayectoria`    | Trayectoria y experiencia en la comunidad (un párrafo)         | Perfil                   |
| `propuestas`     | Lista de propuestas, cada una entre comillas y separadas por coma | Perfil (lista numerada) |
| `lema`           | Lema o mensaje a la comunidad                                  | Perfil                   |

### 2.3 Reglas para no dañar el archivo

El formato JSON es estricto. Si hay un error, la página mostrará el mensaje
*"No se pudo cargar la información de los candidatos"*.

- Todo texto va **entre comillas dobles** `"así"` (no comillas simples ni “curvas”).
- Entre un elemento y el siguiente va una **coma** `,`, pero **después del
  último no** va coma.
- Si necesitas escribir comillas dentro de un texto, escríbelas así: `\"`.
- No borres las llaves `{ }` ni los corchetes `[ ]`.
- Las tildes y la ñ se pueden escribir normalmente.
- Para revisar el archivo, copia su contenido en <https://jsonlint.com> y
  presiona *Validate JSON*: te dirá si hay un error y en qué línea.

### 2.4 Recomendaciones de neutralidad

- Usa para los 3 candidatos **la misma cantidad de propuestas** (por ejemplo, 4)
  y textos de **extensión parecida**.
- Las fotos deben tener el **mismo encuadre, tamaño y calidad** para todos.
- El orden de las tarjetas **cambia al azar** en cada carga de la página
  (lo hace `js/main.js`); el orden del archivo JSON no importa.
- No agregues colores, frases de apoyo, encuestas ni botones de votar.

---

## 3. Cómo cambiar las fotos

1. **Prepara la foto:** recórtala **cuadrada** (por ejemplo 400 × 400 píxeles),
   con la cara centrada. Usa el mismo encuadre para los 3 candidatos.
2. **Hazla liviana:** que pese **menos de 60 KB**. Puedes usar la herramienta
   gratuita <https://squoosh.app>: arrastra la foto, elige formato **WebP** o
   **MozJPEG**, calidad alrededor de 70, ancho 400 px, y descárgala.
3. **Nómbrala sin espacios ni tildes**, por ejemplo `candidato-1.webp`.
4. **Guárdala en la carpeta `img/`.**
5. **Cambia la ruta en `data/candidatos.json`:**

   ```json
   "foto": "img/candidato-1.webp",
   ```

Si la ruta está mal escrita o la foto no existe, la página muestra
automáticamente la silueta genérica. Ojo: en GitHub Pages las mayúsculas
importan (`Foto.JPG` no es lo mismo que `foto.jpg`).

El texto alternativo (para lectores de pantalla) se genera solo:
*"Foto de [nombre completo]"*.

---

## 4. Ver la página en tu computador

Por seguridad, los navegadores **no permiten leer el archivo JSON** si abres
`index.html` con doble clic (verás el mensaje de error). Hay que usar un
pequeño servidor local. Cualquiera de estas opciones sirve:

- **VS Code:** instala la extensión *Live Server*, abre la carpeta del
  proyecto, clic derecho sobre `index.html` → *Open with Live Server*.
- **Python** (si está instalado): abre una terminal en la carpeta del proyecto y escribe

  ```
  python -m http.server 8000
  ```

  Luego abre <http://localhost:8000> en el navegador.

En GitHub Pages funciona directamente, sin hacer nada extra.

---

## 5. Publicar en GitHub Pages (paso a paso)

### Opción A: desde la página web de GitHub (sin instalar nada)

1. Crea una cuenta gratuita en <https://github.com> (si no tienes).
2. Arriba a la derecha haz clic en **+** → **New repository**.
3. Escribe un nombre, por ejemplo `elecciones-cabildo-2027`, deja marcado
   **Public** y haz clic en **Create repository**.
4. En la página del repositorio nuevo, haz clic en el enlace
   **uploading an existing file**.
5. Arrastra **todo el contenido** de la carpeta del proyecto (el archivo
   `index.html`, `README.md` y las carpetas `css`, `js`, `data` e `img`).
   Importante: `index.html` debe quedar en la raíz, no dentro de otra carpeta.
6. Abajo, haz clic en **Commit changes**.
7. Ve a **Settings** (Configuración) → en el menú izquierdo, **Pages**.
8. En **Build and deployment** → **Source**, elige **Deploy from a branch**.
9. En **Branch**, elige **main** y la carpeta **/ (root)**. Haz clic en **Save**.
10. Espera 1 o 2 minutos y recarga la página de *Settings → Pages*. Aparecerá
    el enlace de tu sitio, parecido a:
    `https://TU-USUARIO.github.io/elecciones-cabildo-2027/`

### Opción B: con Git desde la terminal

```
git init
git add .
git commit -m "Página de elecciones del cabildo"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/elecciones-cabildo-2027.git
git push -u origin main
```

Luego sigue los pasos 7 a 10 de la opción A.

### Actualizar la información después de publicada

1. En GitHub, entra a `data/candidatos.json` y haz clic en el lápiz ✏️ (*Edit*).
2. Haz los cambios y presiona **Commit changes**.
3. En 1 o 2 minutos la página se actualiza sola. Si no ves el cambio en el
   celular, recarga la página (o borra el caché del navegador).

Para subir una foto nueva: entra a la carpeta `img/` → **Add file** →
**Upload files**.

---

## 6. Personalizar el diseño

- **Colores:** al inicio de `css/styles.css`, en la sección `:root`, están
  todas las variables de color (los de la cerámica Pasto, los 7 de la wiphala
  y los fondos tipo tela cruda). Cambiando un valor ahí se cambia en toda la
  página.
- **Textos fijos** (títulos, sección "¿Por qué es importante participar?",
  pie de página): están en `index.html`.
- **Animación del plato:** en `css/styles.css`, busca `.plato__danza` (la
  danza de los monos, `90s` por vuelta) y `.plato__churo` (el churo del
  centro, `30s` por vuelta). Si en el celular está activada la opción
  "reducir movimiento", las animaciones se desactivan solas.
- **Si cambias el CSS o el JS y no ves el cambio:** el navegador está usando
  una copia vieja guardada (caché). En `index.html` sube el número de versión
  de los enlaces (`styles.css?v=2` → `?v=3`, y lo mismo en `main.js` y
  `mapa.js`). En tu computador también puedes recargar sin caché con
  **Ctrl + F5**. Los cambios en los archivos `.json` no necesitan esto.

---

## 7. Mapa del territorio

La sección "Mapa del territorio" se arma sola con tres archivos de la
carpeta `data/`. **No hay que tocar el código** para actualizarla.

### 7.1 Cómo funciona

- **Carga diferida:** el mapa, la librería Leaflet y los tres archivos JSON
  se descargan solo cuando la persona baja hasta la sección. Quien no llega al
  mapa no gasta datos en él.
- **Veredas:** cada vereda con coordenadas es un **anillo** de color con una
  letra: **B** = Buena, **R** = Regular, **M** = Mala, **?** = Sin datos.
- **Lugares:** cada tipo tiene su propio ícono (birrete = institución
  educativa, cruz = salud, montaña = sitio natural, edificio con columnas =
  sitio cultural).
- **Varios lugares en el mismo punto:** se muestra un solo marcador con el
  número de lugares; al tocarlo aparece la lista completa.
- **Insignia amarilla de señal:** sede priorizada para Centro Digital
  (MinTIC, 2020). La instalación está por confirmar.
- **Borde punteado:** la ubicación es aproximada, es decir, el valor de
  `precision_ubicacion` no es `"alta"`.
- **Lugares y veredas por ubicar:** la lista desplegable muestra lo que es
  público pero todavía no tiene coordenadas.
- **Datos vacíos:** si un dato está en `null`, la página muestra
  "Sin datos". Nunca se inventa información.
- **Fecha de la encuesta:** en `index.html`, busca el texto `[mes y año]` debajo
  del mapa y reemplázalo por la fecha real de la encuesta de diagnóstico
  digital.

### 7.2 Cómo agregar coordenadas a una vereda o lugar

1. Abre [Google Maps](https://www.google.com/maps) y busca el sitio. Lo mejor
   es confirmarlo con alguien de la vereda.
2. Haz **clic derecho** exactamente sobre el punto. En el celular, deja el dedo
   presionado.
3. El primer renglón del menú son dos números, por ejemplo
   `1.14110, -77.86480`. Haz clic sobre ellos y quedan copiados.
4. El primer número es la **latitud** (`lat`) y el segundo la **longitud**
   (`lng`). En Mallama la latitud es cercana a `1.1` y la longitud cercana a
   `-77.8` (con signo menos).
5. En `data/veredas.json` o `data/lugares.json`, busca el elemento y cambia
   los `null` por los números, **sin comillas**:

   ```json
   "lat": 1.1411, "lng": -77.8648,
   ```
6. Si el punto lo sacaste tú del mapa y no lo has confirmado en el terreno,
   deja `"precision_ubicacion": "aproximada"`.

Si dos lugares tienen exactamente las mismas coordenadas, la página los junta
en un solo marcador con número.

### 7.3 Cómo cambiar `precision_ubicacion` cuando se verifique un punto

Cuando alguien confirme en el terreno que el punto es correcto, por ejemplo
parado en la escuela con el GPS del celular:

```json
"precision_ubicacion": "alta",
"estado_verificacion": "verificado en terreno (mes y año)",
```

Con `"alta"` el marcador pasa a tener **borde continuo** y desaparece el aviso
"Ubicación aproximada". Cualquier otro texto (`"aproximada"`,
`"aproximada (baja)"`, etc.) se dibuja con borde punteado.

### 7.4 Cómo cargar los resultados de la encuesta en `veredas.json`

Para cada vereda llena estos cuatro campos con los resultados de la encuesta
de diagnóstico digital:

```json
"conectividad": "Regular",
"respuestas_encuesta": 23,
"porcentaje_internet_casa": 41.5,
```

| Campo                       | Qué escribir                                                       |
|-----------------------------|--------------------------------------------------------------------|
| `conectividad`              | Exactamente una de estas: `"Buena"`, `"Regular"`, `"Mala"` o `"Sin datos"` (con mayúscula inicial). Otro texto se muestra como "Sin datos". |
| `respuestas_encuesta`       | Número de personas de esa vereda que respondieron, sin comillas.   |
| `porcentaje_internet_casa`  | Porcentaje de 0 a 100, sin comillas y **sin** el signo `%`. Usa punto para los decimales (`41.5`). |

Si una vereda no tiene respuestas, deja `"Sin datos"` y `null`. Así no se
inventa un nivel. Conviene acordar antes con el equipo qué cuenta como
"Buena", "Regular" o "Mala", por ejemplo según el porcentaje con internet en
casa, y escribir ese criterio en `FUENTES.md`.

### 7.5 Sitios sagrados: solo con aval del cabildo

Los sitios sagrados **no están en el repositorio**. Se guardan en
`data/privado/sitios-sagrados.json`, una carpeta que está en `.gitignore`: no
se sube a GitHub ni se publica en la página. Solo existe en el computador de
quien administra el proyecto.

> 💾 **Haz una copia de respaldo** de `data/privado/` en un lugar privado
> (idealmente una copia que tenga el propio cabildo). Si se pierde el
> computador, esa información no está en GitHub.

Para publicar uno:

1. Solicita el **aval del cabildo**, preferiblemente por escrito o en acta, y
   guarda la constancia.
2. Pregunta al cabildo si autoriza la ubicación exacta o solo una aproximada.
3. Copia la ficha de ese sitio desde `data/privado/sitios-sagrados.json` a la
   lista `"lugares"` de `data/lugares.json`. Revisa que quede una coma entre
   una ficha y la siguiente.
4. Agrega las coordenadas (`lat` y `lng`) que el cabildo autorice.
5. Cambia `"visible_publico": false` por `"visible_publico": true` y anota el
   aval en `estado_verificacion`, por ejemplo
   `"aval del cabildo, acta del (fecha)"`.

Si el cabildo solo autoriza mostrar el nombre en la lista "por ubicar", pero
no el punto en el mapa, la regla de abajo lo impide a propósito: un sitio que
requiere aval **solo** se publica con coordenadas.

Las reglas del código son estas:

- Un lugar con `"requiere_aval_cabildo": true` solo aparece si tiene
  `"visible_publico": true` **y** coordenadas. Si le falta cualquiera de las
  dos, no se muestra en ningún lado.
- Todo lugar de tipo `"Sitio sagrado"` se trata siempre como si requiriera
  aval.
- **No se agregan la casa del cabildo ni lugares de reunión.** Por la alerta
  temprana de la Defensoría del Pueblo (2026), un lugar con
  `"nunca_publicar": true` no se muestra nunca, aunque tenga coordenadas y
  aval. Los lugares de reunión del archivo privado ya tienen esa marca: no se
  la quites.

> ⚠️ **Recuerda:** todo lo que esté en `data/lugares.json` (y en cualquier
> archivo fuera de `data/privado/`) queda público en GitHub, aunque la página
> no lo muestre. Y lo que se sube una vez queda en el historial de Git aunque
> después se borre.

---

## 8. Accesibilidad incluida

- Contraste suficiente entre texto y fondo (colores oscuros para el texto).
- Textos alternativos en todas las fotos.
- El perfil se cierra con la tecla **Esc**, con el botón **Cerrar** o tocando
  fuera de la ventana; el foco del teclado vuelve a la tarjeta.
- Se puede navegar toda la página con la tecla **Tab**; hay un enlace
  "Saltar al contenido" al inicio y un menú con las secciones.
- Textos grandes (18 px) y botones de al menos 46 px de alto, cómodos para tocar.
- **Mapa:** los filtros son botones que se usan con el teclado e indican su
  estado con ✓ / ○ (no solo con color). Los marcadores se recorren con **Tab**
  y se abren con **Enter** o la barra espaciadora. Cada uno tiene una etiqueta
  para lectores de pantalla, y la conectividad se indica con letra además del
  color.

---

**Proyecto:** Innovación digital en el territorio indígena – Fondo Álvaro Ulcué Chocué

---
name: "zona·os — Ópalo Perla"
description: "Identidad visual del deck final del reto DNSSEC: un sistema operativo de vidrio lechoso sobre grises perla, con un solo azul de señal."
colors:
  pearl-ground: "#f1f1ef"
  orb-ash: "#d6d6d1"
  orb-bone: "#e6e2da"
  orb-silver: "#c9ced3"
  orb-linen: "#ddd7ce"
  orb-mist: "#cfd5dc"
  glass-fill: "rgba(255,255,255,0.56)"
  glass-edge: "rgba(255,255,255,0.85)"
  bar-fill: "rgba(255,255,255,0.45)"
  row-fill: "rgba(255,255,255,0.55)"
  hairline: "rgba(23,24,27,0.10)"
  ink: "#17181b"
  graphite: "#52545a"
  cobalt: "#1d4ed8"
  cobalt-wash: "rgba(29,78,216,0.12)"
  secure: "#1b7a4a"
  secure-wash: "rgba(27,122,74,0.12)"
  insecure: "#845a08"
  insecure-wash: "rgba(132,90,8,0.12)"
  bogus: "#b42335"
  bogus-wash: "rgba(180,35,53,0.12)"
  dot-close: "#f2a5a5"
  dot-min: "#f2d49b"
  dot-max: "#a8dcc0"
typography:
  display:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "46px"
    fontWeight: 300
    lineHeight: 1.12
    letterSpacing: "-0.015em"
  display-strong:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "46px"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 300
    lineHeight: 1.1
  title:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    letterSpacing: "0.16em"
  bar:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
  mono:
    fontFamily: "Red Hat Mono, ui-monospace, monospace"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.65
  mono-small:
    fontFamily: "Red Hat Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  pane: "28px"
  row: "16px"
  item: "14px"
  swatch: "10px"
  pill: "999px"
spacing:
  hair: "8px"
  gap: "14px"
  gutter: "24px"
  pane-pad: "26px"
  caption-pad: "34px"
components:
  glass-pane:
    backgroundColor: "{colors.glass-fill}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pane}"
    padding: "{spacing.pane-pad}"
  menu-bar:
    backgroundColor: "{colors.bar-fill}"
    textColor: "{colors.ink}"
    typography: "{typography.bar}"
    height: "40px"
    padding: "0 26px"
  sidebar-item:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.item}"
    padding: "11px 12px"
  sidebar-item-active:
    backgroundColor: "{colors.cobalt-wash}"
    textColor: "{colors.cobalt}"
    rounded: "{rounded.item}"
    padding: "11px 12px"
  chain-row:
    backgroundColor: "{colors.row-fill}"
    textColor: "{colors.ink}"
    rounded: "{rounded.row}"
    padding: "9px 12px"
  state-secure:
    backgroundColor: "{colors.secure-wash}"
    textColor: "{colors.secure}"
    rounded: "{rounded.pill}"
    padding: "5px 12px"
  state-insecure:
    backgroundColor: "{colors.insecure-wash}"
    textColor: "{colors.insecure}"
    rounded: "{rounded.pill}"
    padding: "5px 12px"
  state-bogus:
    backgroundColor: "{colors.bogus-wash}"
    textColor: "{colors.bogus}"
    rounded: "{rounded.pill}"
    padding: "5px 12px"
  terminal-highlight:
    backgroundColor: "{colors.secure-wash}"
    textColor: "{colors.secure}"
    typography: "{typography.mono}"
    padding: "0 24px"
  eyebrow:
    textColor: "{colors.cobalt}"
    typography: "{typography.label}"
---

# Design System: zona·os — Ópalo Perla

## Overview

**Creative North Star: "El vidrio de laboratorio"**

El deck del reto DNSSEC es un sistema operativo inventado, **zona·os**, visto a través de vidrio esmerilado de laboratorio: paneles lechosos que dejan ver, borroso, lo que hay detrás; grises de instrumento; y un único azul de señal. Todo está a la vista y nada hace ruido. La identidad no se apoya en decoración, sino en el material (el vidrio), en el orden (un foco por diapositiva) y en la disciplina del color (el cobalto señala; verde, ocre y carmín sólo hablan de estados de validación).

Detrás del vidrio vive el mundo persistente: un campo gris perla con cinco manchas desenfocadas y, en línea muy fina, el árbol DNS del laboratorio (raíz → signed. / unsigned. → beta. / gamma.). Ese fondo no cambia entre diapositivas; lo que cambia es qué ventana ocupa el primer plano. Las ventanas son herramientas reales del lab (terminal con `delv` y `dig`, la cadena de confianza, archivos de zona) con su salida real.

El sistema es de **sólo claro**: se proyecta en un salón con luz, y el vidrio lechoso sobre perla es lo que mejor se lee desde el fondo. Rechazos confirmados por el equipo: los paneles de telemetría alrededor del contenido (distraen), el verde neón tipo «Matrix» y que parezca un PowerPoint con piel.

**Key Characteristics:**
- Vidrio lechoso (blanco al 56 %, desenfoque 32 px) sobre un campo perla con manchas grises.
- Un solo color de marca: cobalto, para lo activo y lo que se debe mirar.
- Tres colores de estado DNSSEC, siempre con su palabra: seguro, inseguro, bogus.
- Urbanist ligera para ideas, Red Hat Mono para todo lo que sale de una terminal.
- Barra lateral con el índice del reto: la audiencia siempre sabe en qué capítulo va y quién presenta.
- Esquinas amplias y suaves; nada de sombras duras ni bordes negros.

## Colors

Grises perla casi neutros, un azul cobalto saturado como única voz de marca, y tres tonos de estado oscurecidos para leerse sobre vidrio claro.

### Primary
- **Cobalto de señal** (`cobalt`): el capítulo activo en la barra lateral, el rótulo de cada diapositiva, el prompt y los key tags en la terminal, los enlaces DS de la cadena y la línea fina del árbol de fondo. Su lavado (`cobalt-wash`) es el fondo del elemento activo.

### Neutral
- **Perla** (`pearl-ground`): el campo del escritorio; nunca se ve puro, siempre detrás del vidrio.
- **Ceniza, Hueso, Plata, Lino y Niebla** (`orb-ash`, `orb-bone`, `orb-silver`, `orb-linen`, `orb-mist`): las cinco manchas desenfocadas detrás del vidrio. Dan al vidrio su textura; sin ellas el panel se lee como un gris plano.
- **Vidrio lechoso** (`glass-fill`) con **canto de luz** (`glass-edge`): todas las ventanas. La barra superior usa un vidrio más fino (`bar-fill`) y las filas internas, uno intermedio (`row-fill`).
- **Tinta** (`ink`): todo el texto principal y los títulos.
- **Grafito** (`graphite`): texto secundario, metadatos, comentarios de terminal, números de capítulo. Pasa 4.5:1 sobre el vidrio.
- **Filete** (`hairline`): separadores dentro de un panel.

### Estados DNSSEC
- **Seguro** (`secure`): respuesta validada (`; fully validated`, AD=1), zonas encadenadas hasta el ancla.
- **Inseguro** (`insecure`): zona sin DS en el padre (gamma.signed.), respuesta entregada sin AD.
- **Bogus** (`bogus`): firma que no coincide, SERVFAIL. También es el color de «Riesgo» y de cualquier falla.
- Cada estado tiene su lavado al 12 % (`secure-wash`, `insecure-wash`, `bogus-wash`) para el fondo de su píldora.

### Named Rules
**The One Signal Rule.** El cobalto es el único color de marca. No aparece en más de un elemento de foco por pantalla además del capítulo activo y el rótulo; si todo es azul, nada señala.

**The States Are Not Decoration Rule.** Verde, ocre y carmín significan seguro, inseguro y bogus, y nada más. Nunca se usan para adornar, separar secciones o resaltar algo que no sea un resultado de validación.

**The Word Always Rule.** Ningún estado depende sólo del color: cada píldora o línea lleva su palabra (seguro / inseguro / bogus) o el texto real de la herramienta.

## Typography

**Display Font:** Urbanist (con system-ui, sans-serif)
**Body Font:** Urbanist (con system-ui, sans-serif)
**Label/Mono Font:** Red Hat Mono (con ui-monospace, monospace)

**Character:** Urbanist es geométrica y amable; en peso 300 a tamaño grande se siente como rotulación de instrumento, y su 700 marca la idea clave sin cambiar de familia. Red Hat Mono es redonda y legible: la voz de las herramientas, nunca de las ideas.

### Hierarchy
- **Display** (300, 46 px, 1.12): la tesis de cada diapositiva, en el panel de abajo. La frase clave dentro de ella sube a 700 (`display-strong`).
- **Headline** (300, 40 px, 1.1): títulos de sección y portada.
- **Title** (600, 21 px, 1.2): nombres de zona en la cadena (`.`, `signed.`, `beta.signed.`).
- **Body** (400, 17 px, 1.55): ítems de la barra lateral y texto de apoyo. Nada proyectado baja de 17 px salvo metadatos.
- **Label** (600, 14 px, 0.16em, mayúsculas): el rótulo de la diapositiva («04 · VALIDACIÓN») y los encabezados de panel.
- **Bar** (600, 15 px): la barra superior.
- **Mono** (400, 17 px, 1.65): salida de terminal.
- **Mono small** (400, 13 px): key tags, nombres de archivo, números de capítulo.

### Named Rules
**The Two Voices Rule.** Urbanist habla por el equipo; Red Hat Mono habla por las herramientas. Una idea nunca se escribe en mono y una salida de `dig` nunca se escribe en Urbanist.

**The Light Thesis Rule.** La tesis va en 300 y sólo su frase clave en 700. Si una tesis entera va en negritas, no hay frase clave.

## Layout

Lienzo de diapositiva de 1600 × 900 (16:9), escalado para llenar la pantalla del proyector. El escritorio ocupa todo; encima, una barra superior de 40 px a todo lo ancho.

La composición base, con medianiles de 24 px entre paneles:
- **Barra lateral** (270 px de ancho, de la barra superior al pie): índice del reto en seis capítulos, el activo resaltado, y al pie quién presenta y el número de diapositiva.
- **Zona de foco** a la derecha de la barra lateral: una ventana principal (terminal, cadena o archivo) y, si hace falta, una secundaria de igual alto.
- **Panel de tesis** abajo, a lo ancho de la zona de foco (≈228 px de alto): rótulo + tesis.

Ritmo: 8 px entre filas, 14 px dentro de una fila, 24 px entre paneles, 26 px de relleno en paneles y 34 px en el panel de tesis. Más aire arriba de un rótulo que abajo.

**The One Focus Rule.** Cada diapositiva tiene un solo protagonista (una idea, una terminal o la cadena). Las ventanas secundarias pueden existir, pero nunca compiten en tamaño con la principal, y no hay paneles de métricas alrededor.

**The Fixed World Rule.** La barra superior, la barra lateral y el fondo no se mueven entre diapositivas; sólo cambia lo que ocupa la zona de foco. Las transiciones son de cámara sobre ese mundo, no de diapositiva a diapositiva.

## Elevation & Depth

La profundidad viene del vidrio, no de sombras duras. Cada ventana es un panel translúcido con desenfoque del fondo (32 px, saturación 180 %), un canto superior de luz blanca de 1 px y una sombra muy amplia y suave (24 px de desplazamiento, 60 px de difusión, tinta al 12 %). Las filas dentro de un panel suben un nivel con un vidrio más denso y un borde blanco, sin sombra.

### Shadow Vocabulary
- **Panel** (`box-shadow: inset 0 1px 0 #fff, 0 24px 60px rgba(23,24,27,0.12)`): toda ventana de vidrio.
- **Fila** (sin sombra; `row-fill` + borde `rgba(255,255,255,0.9)`): filas de la cadena y tarjetas internas.

### Named Rules
**The Frosted Not Floating Rule.** Un panel se distingue por lo que deja ver detrás, no por cuánto flota. Si una sombra se nota como sombra, es demasiado oscura.

## Shapes

Esquinas amplias y suaves, en escala decreciente hacia adentro: paneles de 28 px, filas de 16 px, ítems de la barra lateral de 14 px, muestras de 10 px y píldoras de estado completamente redondas. Los únicos círculos son los tres puntos de ventana (12 px) y los nodos del árbol de fondo. Los bordes siempre son luz (blanco translúcido), nunca líneas oscuras; la única línea oscura permitida es el filete interno al 10 %.

## Components

### Ventana de vidrio (Glass Pane)
Lo que define al sistema.
- **Corner Style:** 28 px.
- **Background:** vidrio lechoso con desenfoque de 32 px y saturación 180 %.
- **Shadow Strategy:** la sombra Panel (ver Elevation & Depth).
- **Border:** 1 px de canto de luz.
- **Internal Padding:** 26 px; 34 px en el panel de tesis.
- **Cabecera de ventana:** tres puntos de 12 px (cerrar, minimizar, maximizar) a la izquierda y el nombre del archivo real en mono small a la derecha (p. ej. `fig_delv.txt`).

### Barra superior (Navigation)
- **Style:** 40 px, vidrio fino (`bar-fill`) con desenfoque de 24 px y filete blanco abajo.
- **Contenido:** a la izquierda, la marca «◐ Zona» en 700 y la app activa («Terminal») en 600; los menús restantes en grafito 400. A la derecha, el resolver (172.30.0.200) y la fecha y hora en grafito.

### Barra lateral de capítulos (Navigation)
- **Style:** panel de vidrio de 270 px con encabezado «RETO DNSSEC» en label grafito.
- **Ítems:** número de capítulo en mono small grafito + nombre en body; 11 × 12 px de relleno, 14 px de radio.
- **Activo:** lavado cobalto, texto cobalto en 600, número en cobalto.
- **Pie:** «Presenta» + nombre en 700 tinta + «diapositiva N de M», separado por un filete.

### Fila de cadena (Chain Row)
- **Style:** vidrio intermedio, radio de 16 px, relleno de 9 × 12 px, 8 px entre filas.
- **Contenido:** nombre de zona en title, key tags debajo en mono small grafito («KSK 23779 · ZSK 41363»), píldora de estado a la derecha.
- **Enlace DS:** entre filas encadenadas, «↓ DS 23779» en mono small cobalto, con sangría.
- Las zonas fuera de la cadena (gamma, el bogus) van separadas por un espacio mayor.

### Píldoras de estado (Chips)
- **Style:** completamente redondas, 13 px en 700, relleno de 5 × 12 px, lavado del estado al 12 % con texto del estado.
- **Variantes:** seguro / ancla (verde), inseguro (ocre), bogus (carmín). Siempre con la palabra.

### Terminal
- **Style:** ventana de vidrio con Red Hat Mono de 17 px e interlínea de 1.65.
- **Color:** prompt `›` y key tags en cobalto; comentarios y TTL en grafito, comentarios en cursiva; `SERVFAIL` en carmín 600.
- **La línea que importa:** una sola línea por ventana va resaltada a todo lo ancho con el lavado verde y texto verde 600 (p. ej. `; fully validated`).

### Panel de tesis (Signature Component)
- Panel de vidrio a lo ancho de la zona de foco, con 34 px de relleno.
- Rótulo en label cobalto («04 · VALIDACIÓN») y debajo la tesis en display 300 con la frase clave en 700.
- Es lo que debe leerse desde la última fila del salón; nada en la diapositiva es más grande.

## Do's and Don'ts

### Do:
- **Do** poner cada ventana sobre el campo perla con sus cinco manchas; sin algo detrás que desenfocar, el vidrio no existe.
- **Do** usar la salida real del laboratorio (`lab/evidence/`) en terminales y cadenas; si algo es ilustrativo, decirlo en pantalla.
- **Do** resaltar exactamente una línea por terminal con el lavado verde.
- **Do** escribir la tesis en Urbanist 300 a 46 px con sólo su frase clave en 700.
- **Do** mantener fijos la barra superior, la barra lateral y el fondo entre diapositivas; mover la cámara, no el mundo.
- **Do** acompañar cada color de estado con su palabra.

### Don't:
- **Don't** agregar paneles de telemetría, métricas o bitácoras alrededor del contenido; el equipo los descartó por distraer.
- **Don't** usar verde neón sobre negro ni lluvia de código tipo «Matrix».
- **Don't** convertir el deck en diapositivas planas dentro de una ventana (un PowerPoint con piel).
- **Don't** usar el cobalto para estados, ni verde, ocre o carmín para decorar.
- **Don't** poner texto proyectado por debajo de 17 px, salvo metadatos en mono small.
- **Don't** usar bordes oscuros o sombras duras; los bordes de este sistema son luz.
- **Don't** introducir una tercera familia tipográfica ni escribir ideas en mono.

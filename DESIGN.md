---
name: "zona·os — Ópalo Perla"
description: "Identidad visual del deck final del reto DNSSEC: un sistema operativo de vidrio lechoso sobre grises perla, con el árbol DNS del laboratorio de fondo y un solo azul de señal."
colors:
  pearl-ground: "#f1f1ef"
  letterbox: "#e4e4e1"
  orb-ash: "#d6d6d1"
  orb-bone: "#e6e2da"
  orb-silver: "#c9ced3"
  orb-linen: "#ddd7ce"
  orb-mist: "#cfd5dc"
  glass-fill: "rgba(255,255,255,0.56)"
  glass-edge: "rgba(255,255,255,0.85)"
  bar-fill: "rgba(255,255,255,0.45)"
  row-fill: "rgba(255,255,255,0.55)"
  ghost-fill: "#f7f7f5"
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
  bogus-card: "rgba(255,240,242,0.78)"
  dot-close: "#f2a5a5"
  dot-min: "#f2d49b"
  dot-max: "#a8dcc0"
  sim-brand: "#2b3a67"
  sim-warning: "#7a5208"
  sim-warning-wash: "#fdf3e2"
typography:
  hero:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "132px"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.03em"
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
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.2
  title:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.15
  lead:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.5
  body-large:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.4
  caption:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.4
  bar:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
  label:
    fontFamily: "Urbanist, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.02em"
  mono:
    fontFamily: "Red Hat Mono, ui-monospace, monospace"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  mono-code:
    fontFamily: "Red Hat Mono, ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  mono-meta:
    fontFamily: "Red Hat Mono, ui-monospace, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
  mono-lens:
    fontFamily: "Red Hat Mono, ui-monospace, monospace"
    fontSize: "20px"
    fontWeight: 500
    lineHeight: 1.55
rounded:
  pane: "28px"
  card: "18px"
  row: "16px"
  item: "14px"
  control: "10px"
  mark: "4px"
  pill: "999px"
spacing:
  hair: "8px"
  gap: "14px"
  gutter: "24px"
  pane-pad: "26px"
  thesis-pad: "44px"
components:
  glass-pane:
    backgroundColor: "{colors.glass-fill}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pane}"
  window-header:
    textColor: "{colors.graphite}"
    typography: "{typography.mono-meta}"
    height: "44px"
    padding: "0 20px 0 22px"
  menu-bar:
    backgroundColor: "{colors.bar-fill}"
    textColor: "{colors.ink}"
    typography: "{typography.bar}"
    height: "40px"
    padding: "0 26px"
  sidebar:
    backgroundColor: "{colors.glass-fill}"
    rounded: "{rounded.pane}"
    width: "270px"
    padding: "24px 16px"
  sidebar-item:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.item}"
    padding: "11px 12px"
  sidebar-item-active:
    backgroundColor: "{colors.cobalt-wash}"
    textColor: "{colors.cobalt}"
    typography: "{typography.body}"
    rounded: "{rounded.item}"
    padding: "11px 12px"
  sidebar-scene:
    textColor: "{colors.graphite}"
    typography: "{typography.bar}"
  sidebar-scene-current:
    textColor: "{colors.ink}"
    typography: "{typography.bar}"
  thesis-panel:
    backgroundColor: "{colors.glass-fill}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
    rounded: "{rounded.pane}"
    padding: "0 44px"
    height: "162px"
  tree-node:
    backgroundColor: "{colors.row-fill}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.row}"
    padding: "11px 18px 13px"
    width: "206px"
  tree-node-ghost:
    backgroundColor: "{colors.ghost-fill}"
    rounded: "{rounded.row}"
    width: "206px"
    height: "72px"
  tree-node-bogus:
    backgroundColor: "{colors.bogus-card}"
    textColor: "{colors.bogus}"
    typography: "{typography.title}"
    rounded: "{rounded.row}"
    padding: "11px 18px 13px"
  ds-link:
    textColor: "{colors.cobalt}"
    typography: "{typography.mono-meta}"
    rounded: "{rounded.pill}"
    padding: "6px 11px"
  state-secure:
    backgroundColor: "{colors.secure-wash}"
    textColor: "{colors.secure}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "5px 11px"
  state-insecure:
    backgroundColor: "{colors.insecure-wash}"
    textColor: "{colors.insecure}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "5px 11px"
  state-bogus:
    backgroundColor: "{colors.bogus-wash}"
    textColor: "{colors.bogus}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "5px 11px"
  terminal:
    textColor: "{colors.ink}"
    typography: "{typography.mono}"
    padding: "4px 24px 22px"
  line-focus:
    backgroundColor: "{colors.cobalt-wash}"
    textColor: "{colors.ink}"
    typography: "{typography.mono}"
  line-validated:
    backgroundColor: "{colors.secure-wash}"
    textColor: "{colors.secure}"
    typography: "{typography.mono}"
  line-bogus:
    backgroundColor: "{colors.bogus-wash}"
    textColor: "{colors.bogus}"
    typography: "{typography.mono}"
  lens:
    backgroundColor: "{colors.glass-fill}"
    textColor: "{colors.ink}"
    typography: "{typography.mono-lens}"
    rounded: "{rounded.pane}"
    padding: "20px 26px 16px"
  note-card:
    backgroundColor: "{colors.glass-fill}"
    textColor: "{colors.ink}"
    typography: "{typography.body-large}"
    rounded: "{rounded.pane}"
    padding: "24px 26px"
  capture-properties:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.card}"
    padding: "20px 26px 18px"
  sim-button:
    backgroundColor: "{colors.sim-brand}"
    textColor: "#ffffff"
    typography: "{typography.caption}"
    rounded: "{rounded.control}"
    padding: "12px 22px"
---

# Design System: zona·os — Ópalo Perla

## Overview

**Creative North Star: "El vidrio de laboratorio"**

El deck final del reto DNSSEC es un sistema operativo inventado, **zona·os**, visto a través de vidrio esmerilado de laboratorio: paneles lechosos que dejan ver, borroso, lo que hay detrás; grises de instrumento; y un único azul de señal. Una sola persona lo presenta. Cada demostración es una ventana de una app del sistema (terminal, editor, Wireshark, navegador) que reproduce **salida real** del laboratorio y nombra su archivo de origen en la cabecera.

Detrás del vidrio vive el mundo persistente: un campo gris perla con cinco manchas desenfocadas y, encima, el árbol DNS del laboratorio (raíz → unsigned. / signed. → alpha. / beta. / gamma., más los dos recursivos). Nada de eso se reemplaza entre escenas: una **cámara** lo recorre. En las escenas de árbol la cámara se acerca y los nodos se vuelven tarjetas con direcciones, llaves y estados. En las escenas de ventanas, el árbol espera completo, en siluetas, detrás de la ventana principal.

El sistema es de **sólo claro**: se proyecta en un salón con luz, y el vidrio lechoso sobre perla es lo que mejor se lee desde el fondo. Rechazos confirmados por el equipo: paneles de telemetría alrededor del contenido (distraen), verde neón tipo «Matrix» y que parezca un PowerPoint con piel.

**Key Characteristics:**
- Vidrio lechoso (blanco al 56 %, desenfoque de 16 px, saturación 170 %) sobre un campo perla con manchas grises.
- Un mundo fijo y una cámara: el árbol DNS es el fondo y se mueve con transformaciones, no con cortes.
- Un solo color de marca: el cobalto marca lo activo y la línea que importa.
- Tres colores de estado DNSSEC, siempre con su palabra: seguro, inseguro y bogus.
- Urbanist ligera para las ideas; Red Hat Mono para todo lo que sale de una herramienta.
- Una barra lateral con el capítulo activo y sus escenas: la audiencia sabe dónde va y quién presenta.
- La tesis de cada escena es lo más grande de la pantalla (46 px) y no lleva rótulo encima.

## Colors

Grises perla casi neutros, un cobalto saturado como única voz de marca, y tres tonos de estado oscurecidos para leerse sobre vidrio claro.

### Primary
- **Cobalto de señal** (`cobalt`): capítulo activo, prompt `›` y key tags en terminal y editor, etiquetas DS del árbol, flechas de consulta, aristas activas y la columna «diferencia» de Wireshark. Su lavado (`cobalt-wash`) es el fondo del capítulo activo, de la fila seleccionada y de **la línea que importa** cuando no es un resultado de validación.

### Neutral
- **Perla** (`pearl-ground`): el campo del escritorio. Alrededor del escenario de 1600 × 900, la franja de ajuste usa **Margen** (`letterbox`).
- **Ceniza, Hueso, Plata, Lino y Niebla** (`orb-ash`, `orb-bone`, `orb-silver`, `orb-linen`, `orb-mist`): las cinco manchas desenfocadas (50 px). Le dan textura al vidrio; sin ellas el panel se lee como un gris plano.
- **Vidrio lechoso** (`glass-fill`) con **canto de luz** (`glass-edge`): ventanas, barra lateral y panel de tesis. La barra superior usa un vidrio más fino (`bar-fill`); las tarjetas del árbol y las filas internas, uno intermedio (`row-fill`).
- **Silueta** (`ghost-fill`): el relleno opaco de los nodos del árbol en modo fondo. Las aristas terminan en su borde.
- **Tinta** (`ink`): texto principal y títulos.
- **Grafito** (`graphite`): texto secundario, metadatos, comentarios de terminal, marcas de omisión y escenas no actuales. Pasa 4.5:1 sobre el vidrio.
- **Filete** (`hairline`): separadores dentro de un panel.
- **Puntos de ventana** (`dot-close`, `dot-min`, `dot-max`): los tres puntos de 12 px de cada cabecera.

### Estados DNSSEC
- **Seguro** (`secure`): respuesta validada (`; fully validated`, bit AD), ancla de confianza y cadena completa.
- **Inseguro** (`insecure`): zona sin DS en el padre (gamma.signed., la rama unsigned.).
- **Bogus** (`bogus`): firma que no coincide, `SERVFAIL`, la respuesta falsa servida por quien no valida y el registro editado sin volver a firmar. La tarjeta del nodo bogus usa además un relleno rosado (`bogus-card`).
- Cada estado tiene su lavado al 12 % (`secure-wash`, `insecure-wash`, `bogus-wash`) para píldoras y líneas resaltadas.

### Simulación
- **Marca simulada, aviso y lavado de aviso** (`sim-brand`, `sim-warning`, `sim-warning-wash`): sólo dentro de la página falsa del navegador (caso sintético de la Actividad 3.1.1, dominios `.example`). Le dan a la página atacante una identidad propia para que nunca use los colores de zona·os ni los de estado.

### Named Rules
**The One Signal Rule.** El cobalto es el único color de marca y señala foco: lo activo, lo que se consulta y la línea que importa. Si todo es azul, nada señala.

**The States Are Not Decoration Rule.** Verde, ocre y carmín significan seguro, inseguro y bogus, y nada más. Para resaltar una línea que no es un resultado de validación se usa el lavado cobalto, nunca el verde. La única excepción es la barra de filtro de Wireshark, que se tiñe de verde al ser válida, como en la herramienta real.

**The Word Always Rule.** Ningún estado depende sólo del color: cada píldora o línea lleva su palabra (seguro / inseguro / bogus / ancla) o el texto real de la herramienta (`SERVFAIL`, `fully validated`, `Answer authenticated`).

## Typography

**Display Font:** Urbanist (con system-ui, sans-serif)
**Body Font:** Urbanist (con system-ui, sans-serif)
**Label/Mono Font:** Red Hat Mono (con ui-monospace, monospace)

Las dos familias van incrustadas en el archivo (woff2, OFL), así que el deck se ve igual sin internet.

**Character:** Urbanist es geométrica y amable; en 300 y a tamaño grande se siente como rotulación de instrumento, y su 700 marca la idea clave sin cambiar de familia. Red Hat Mono es redonda y legible: la voz de las herramientas, nunca de las ideas.

### Hierarchy
- **Hero** (700, 132 px, 0.95, −0.03em): «DNSSEC» en la portada. Aparece una sola vez.
- **Display** (300, 46 px, 1.12): la tesis de cada escena y el subtítulo de la portada. La frase clave sube a 700 (`display-strong`).
- **Headline** (600, 28 px, 1.2): títulos de notas altas, del índice y de páginas dentro del navegador.
- **Title** (600, 22 px, 1.15): nombres de zona en los nodos, títulos de nota, presentadora, actores del diagrama y diálogos.
- **Lead** (400, 20 px, 1.5): cuerpo de notas altas, mensajes vacíos y filas de la minicadena.
- **Body large** (400, 18 px, 1.5): cuerpo de notas, correo e integrantes del equipo.
- **Body** (400, 17 px, 1.4): capítulos de la barra lateral, listas y tarjetas de defensa.
- **Caption** (500, 16 px, 1.4): notas dentro de la terminal, etiquetas del diagrama y pie de la portada.
- **Bar** (600, 15 px): barra superior y escenas del capítulo en la barra lateral.
- **Label** (700, 14 px): píldoras de estado de los nodos.
- **Mono** (400, 16 px, 1.6): salida de terminal. Baja a 15 o 14 px sólo cuando la ventana es angosta.
- **Mono code** (400, 15 px, 1.6): editor y Wireshark (lista y árbol de detalle).
- **Mono meta** (400, 14 px, 1.45): archivos de origen, IP, key tags, marcas de omisión y bytes.
- **Mono lens** (500, 20 px, 1.55): la línea de evidencia ampliada en la lente.

### Named Rules
**The Two Voices Rule.** Urbanist habla por el equipo; Red Hat Mono habla por las herramientas. Una idea nunca se escribe en mono y una salida de `dig` nunca se escribe en Urbanist.

**The Light Thesis Rule.** La tesis va en 300 y sólo su frase clave en 700. Si toda la tesis va en negritas, no hay frase clave.

**The Back Row Rule.** Nada proyectado baja de 14 px en el escenario de 1600 × 900. La línea de la que depende una demostración no se deja a tamaño de ventana: se amplía en la lente a 20 px.

## Layout

Escenario fijo de 1600 × 900 (16:9), escalado para llenar la pantalla; si la proporción no coincide, sobra una franja `letterbox`. Las capas, de atrás hacia adelante: manchas, plano del árbol (la cámara), ventanas, barra lateral, panel de tesis y barra superior.

Zonas del escenario, con medianiles de 24 px:
- **Barra superior:** 40 px, a todo lo ancho.
- **Barra lateral:** x 24, y 64, 270 × 812. Se ensancha a 600 px en el paso del recorrido de capítulos y se oculta en la portada.
- **Zona de foco:** x 318, y 64, 1258 × 626. Admite una ventana (foco), dos mitades de 617, una ancha de 820 con una columna de 414, o una ventana a la izquierda con el árbol a la derecha.
- **Panel de tesis:** x 318, y 714, 1258 × 162, con 44 px de relleno horizontal.

**La cámara** encuadra un rectángulo del mundo dentro de una zona (`foco`, columna derecha `der`, lado de texto `txt`), con escala uniforme. Sin toma propia, el árbol entero se encuadra detrás de la ventana más grande (con 40 px de margen y 64 px bajo la cabecera); si no hay ventanas, en el espacio libre.

Ritmo: 8 px entre filas, 14 px dentro de una fila, 24 px entre paneles y 26 px de relleno en paneles.

### Named Rules
**The One Focus Rule.** Cada escena tiene un solo protagonista (una idea, una terminal o el árbol). Las ventanas secundarias nunca compiten en tamaño con la principal, y no hay paneles de métricas alrededor.

**The Fixed World Rule.** La barra superior, la barra lateral, el fondo y el árbol no se reemplazan entre escenas. Lo que cambia es el encuadre de la cámara y qué ventanas ocupan la zona de foco.

**The Whole Tree Rule.** El árbol se ve completo o no se ve: nunca a medias en el medianil entre dos ventanas, donde sus aristas parecerían conectores. Ninguna arista se dibuja sin los nodos que une.

## Elevation & Depth

La profundidad viene del vidrio, no de sombras duras. Cada ventana es un panel translúcido que desenfoca lo que tiene detrás (16 px, saturación 170 %, así las siluetas del árbol todavía se adivinan), con un canto superior de luz de 1 px y una sombra muy amplia y suave. Las tarjetas del árbol desenfocan menos (10 px) y flotan un poco. Las tarjetas que se abren sobre una ventana (la lente, la lupa del navegador, la defensa, el diálogo de Wireshark) son casi opacas y proyectan una sombra mayor, porque tapan contenido a propósito.

### Shadow Vocabulary
- **Panel** (`box-shadow: inset 0 1px 0 #fff, 0 24px 60px rgba(23,24,27,0.12)`): ventanas, barra lateral y panel de tesis.
- **Nodo** (`box-shadow: 0 10px 30px rgba(23,24,27,0.08)`): tarjetas del árbol. En estado de consulta, seguro o bogus se le suma un anillo de 4 a 5 px con el lavado del estado.
- **Tarjeta flotante** (`box-shadow: 0 20px 60px rgba(23,24,27,0.18)`): tarjetas que cubren parte de una ventana.

### Named Rules
**The Frosted Not Floating Rule.** Un panel se distingue por lo que deja ver detrás, no por cuánto flota. Si una sombra se nota como sombra, es demasiado oscura.

**The Light Mode Escape.** La tecla `L` quita todos los desenfoques y sube el vidrio al 94 % para computadoras lentas del salón; la jerarquía se sostiene igual.

## Shapes

Esquinas amplias y suaves, en escala decreciente hacia adentro: paneles de 28 px, tarjetas flotantes de 18 px, nodos y filas de 16 px, ítems de lista de 14 px, controles (barra de filtro, botones, campos) de 10 px, marcas de texto en línea de 4 px y píldoras completamente redondas. Los únicos círculos son los puntos de ventana. Los bordes siempre son luz (blanco translúcido); las únicas líneas oscuras permitidas son el filete al 10 % y los bordes de estado de los nodos (punteado ocre para inseguro, carmín para bogus).

## Components

### Ventana de vidrio (Glass Pane)
Lo que define al sistema.
- **Esquinas:** 28 px.
- **Fondo:** vidrio lechoso con desenfoque de 16 px y saturación 170 %, borde de 1 px de canto de luz y sombra Panel.
- **Cabecera:** 44 px; tres puntos de 12 px, el nombre de la app en 600 tinta y, a la derecha, el **archivo de origen real** en mono meta grafito. Si no cabe, se recorta por la izquierda para conservar el nombre del archivo.
- **Movimiento:** entra subiendo 12 px desde 98.5 % de escala; se mueve y cambia de tamaño en 0.7 s con la curva del sistema.

### Barra superior (Navigation)
- 40 px de vidrio fino (`bar-fill`, desenfoque de 24 px) con filete blanco abajo.
- A la izquierda, la marca «Zona» con su ícono de medio círculo y la app activa en 600; los menús en grafito 400. A la derecha, el resolver en uso en mono meta y la hora.

### Barra lateral de capítulos (Navigation)
- Panel de vidrio de 270 px **sin rótulo encima de la lista**.
- **Capítulos:** número en mono meta grafito y nombre en body, con 11 × 12 px de relleno y 14 px de radio.
- **Capítulo activo:** lavado cobalto, nombre en cobalto 600 y, debajo, sus escenas en bar: la actual en tinta 600 y las demás en grafito.
- **Pie:** «Presenta», el nombre en 700 tinta, «escena N de 16» y un punto por paso (7 px; los pasos ya vistos en cobalto).
- **Variante expandida** (600 px): cada capítulo muestra su descripción en una línea. Se usa en el paso del recorrido.

### Panel de tesis (Signature Component)
- Panel de vidrio de 1258 × 162 con 44 px de relleno horizontal.
- La tesis en display 300 con la frase clave en 700, centrada en vertical. No lleva rótulo ni número de sección.
- Al cambiar de paso, el texto se desvanece y sube 6 px. Es lo que se lee desde la última fila del salón.

### Nodo del árbol
- Tarjeta de vidrio de fila (`row-fill`, desenfoque de 10 px), de 206 a 264 px de ancho, 16 px de radio y 11 / 18 / 13 px de relleno.
- Nombre de zona en title; debajo, una línea en mono meta grafito: la IP o las llaves (`KSK 23779 · ZSK 41363`), y si hace falta una línea extra de estado.
- **Píldora de estado** en la esquina superior derecha (izquierda en recursive1, de donde salen las flechas): label 14 px en el lavado del estado, o cobalto cuando el nodo está siendo consultado.
- **Estados:** consulta (borde cobalto con anillo), seguro (borde verde con anillo), inseguro (borde punteado ocre), bogus (borde carmín de 1.5 px, relleno `bogus-card`, anillo y línea extra en carmín). **Tenue:** la tarjeta se conserva y sólo el contenido baja al 40 %, para que las aristas no crucen el texto.
- **Silueta** (modo fondo): rectángulo opaco de 206 × 72 en `ghost-fill` con filete cobalto al 36 %; los resolvers con trazo punteado.
- **Aristas:** codos de 1.4 px en cobalto (55 %; 30 % en fondo). Activa: cobalto de 2.4 px. Segura: verde de 2.6 px. Insegura: ocre punteado. Rota: carmín discontinuo de 2.8 px.
- **Enlace DS:** píldora en mono meta 600 cobalto sobre la arista (`DS 23779`). Cuando la escena compara el DS con la KSK del hijo, ambos laten una vez con un anillo cobalto. Se vuelve carmín cuando la cadena se rompe.
- **Flechas de consulta:** curvas cobalto discontinuas que van de borde a borde de las tarjetas y se dibujan de forma escalonada. Su curvatura es el 25 % del tramo visible (máximo 120 px): las cortas casi rectas, la larga pasa por encima de los nodos intermedios.

### Terminal
- Red Hat Mono de 16 px con interlínea de 1.6 (15 o 14 px en ventanas angostas) y 24 px de relleno lateral.
- **Color:** prompt `›` en cobalto 600, comando en 600, comentarios en grafito, key tags en cobalto 600, `SERVFAIL` en carmín 700 y `fully validated` en verde 700.
- **La línea que importa:** resaltada a todo lo ancho. En lavado cobalto con tinta 600 si es un dato; en verde si es una validación; en carmín si es un fallo o una respuesta falsa; en ocre si es inseguro.
- **Omisiones:** «⋯ N líneas omitidas» en grafito al 82 % (como mínimo 14 px). Las firmas largas se cortan con «…». Nada se omite sin decirlo.
- **Nota en línea:** tarjeta blanca al 78 % en caption que explica la línea anterior.
- Los comandos se escriben letra por letra; si la salida no cabe, la parte de arriba se desvanece en 26 px.

### Editor
- Mono code de 15 px con números de línea en grafito al 62 % y tabuladores de 8.
- Las líneas se resaltan igual que en la terminal. El número de una línea modificada pasa a carmín 700.
- Pie de 38 px en mono meta («modificado · sin volver a firmar» en carmín).

### Wireshark
- **Barra de filtro:** control de 38 px que se tiñe de verde cuando el filtro es válido, como en la herramienta.
- **Pestañas de captura:** píldoras en mono meta; la activa en cobalto.
- **Lista de paquetes:** mono code con filas de 27 px y cebra al 2.5 %; la fila seleccionada va en lavado cobalto con texto cobalto 600. La lista mide lo que muestra, y si no hay coincidencias aparece «Ningún paquete coincide con este filtro» en lead, centrado.
- **Árbol de detalle:** mono code con triángulos de despliegue; la línea `Answer authenticated` en verde. **Bytes:** mono meta con los dos bytes de las banderas resaltados.
- **Propiedades de la captura:** tabla al estilo de Wireshark (filas Paquetes y Bytes, una columna por captura y la diferencia en cobalto 600) en una tarjeta flotante sobre el lugar de los paneles, que se ocultan. Nunca bloques de cifras gigantes.

### Lente
- Tarjeta de vidrio sin cabecera, junto a la ventana que amplía y alineada con la línea resaltada.
- Mono lens de 20 px. Contiene la línea de `tshark` tal cual y el segundo byte de las banderas de ambas capturas en binario (`a0 → 1010 0000`, `80 → 1000 0000`), con el único bit distinto resaltado.
- Pie en mono meta con los marcos y los resolvers de origen.

### Nota
- Panel de vidrio con 24 × 26 px de relleno: título en title, cuerpo en body large y fuente en mono meta grafito al pie.
- **Variante alta:** título en headline y cuerpo en lead.

### Navegador (simulación)
- **Barra de dirección:** píldora en mono de 15 px. La letra impostora va en carmín sobre su lavado, con 4 px de radio.
- **Insignia DNSSEC:** píldora verde «respuesta autenticada (AD)». Es una validación verdadera: el dominio del atacante sí está firmado.
- **Franja «Simulación»:** banda de tinta al 3.5 % a todo lo ancho, con 14 px 600 grafito y borde inferior punteado.
- **Página falsa:** usa sólo la paleta `sim-*`.
- **Lupa:** compara los dos dominios en mono 600. Una **tarjeta de defensa** con íconos de 22 px en cobalto.

### Portada
- Ventana de 1408 × 748 sin cabecera. «DNSSEC» en hero, el subtítulo en display 300 y la presentadora en title.
- **Adelanto de la cadena real** a la derecha: tarjetas con la zona en title y la KSK en mono 17 cobalto, unidas por una línea cobalto de 2 px con `DS 23779` y `DS 4639`.
- **Equipo** en tres columnas (nombres en body large, matrículas en mono meta grafito) y un pie con profesor, materia, institución y fecha.

## Do's and Don'ts

### Do:
- **Do** poner cada ventana sobre el campo perla con sus cinco manchas; sin algo detrás que desenfocar, el vidrio no existe.
- **Do** usar sólo salida real del laboratorio, con el archivo de origen en la cabecera de cada ventana, y decir en pantalla cuando algo es ilustrativo o simulado.
- **Do** marcar cada omisión con «⋯ N líneas omitidas» y cortar las firmas con «…».
- **Do** resaltar una sola línea que importa por ventana: cobalto si es un dato, verde, ocre o carmín sólo si es un estado.
- **Do** escribir la tesis en Urbanist 300 a 46 px con sólo su frase clave en 700.
- **Do** mover la cámara sobre el árbol en vez de cambiar de diapositiva, y encuadrar el árbol completo.
- **Do** ampliar en una lente la línea de la que depende una demostración.
- **Do** respetar «reducir movimiento»: las animaciones se vuelven cortes.

### Don't:
- **Don't** agregar paneles de telemetría, métricas o bitácoras alrededor del contenido; el equipo los descartó por distraer.
- **Don't** poner rótulos en mayúsculas espaciadas encima de un título o de una lista; el capítulo ya está en la barra lateral.
- **Don't** usar bloques de cifras gigantes con etiquetas pequeñas; las comparaciones van en una tabla.
- **Don't** usar verde neón sobre negro ni lluvia de código tipo «Matrix».
- **Don't** convertir el deck en diapositivas planas dentro de una ventana (un PowerPoint con piel).
- **Don't** usar el cobalto para estados, ni verde, ocre o carmín para decorar o para resaltar algo que no sea un estado.
- **Don't** dejar fragmentos del árbol entre dos ventanas ni dibujar una arista sin sus nodos.
- **Don't** proyectar texto por debajo de 14 px.
- **Don't** usar bordes oscuros o sombras duras; los bordes de este sistema son luz.
- **Don't** introducir una tercera familia tipográfica ni escribir ideas en mono.

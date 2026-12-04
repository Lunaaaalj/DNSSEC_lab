# Plan de estructura y escenas — deck final del reto DNSSEC

Estado: borrador para revisión del equipo · 3 de diciembre de 2026
Identidad visual: `DESIGN.md` (Ópalo Perla, «El vidrio de laboratorio»)

## 1. Marco

| | |
|---|---|
| Presenta | Jannette Cristina Flores Rodríguez (una sola persona) |
| Equipo en portada y créditos | Montserrat Rodríguez Ramírez, Jannette Cristina Flores Rodríguez, Angel Eduardo Luna, Carolina Sarahí Sánchez Meneses, Elías Alejandro Corral Rodríguez |
| Profesor | Mohd Anas Wajid · Tecnológico de Monterrey |
| Idioma | Español |
| Duración | 10–15 min; el guion suma **13:15** y marca escenas recortables |
| Fecha | Antes del 22 de diciembre de 2026 |
| Formato | Página HTML que emula un sistema operativo (zona·os), sólo guiada por teclado |
| Demostraciones | **Dentro del deck**: el OS «teclea» los comandos y abre un Wireshark simulado, siempre con salida y capturas **reales** del laboratorio |

**Regla de honestidad de las demos.** Cada ventana de demo lleva en su cabecera el archivo de origen (`lab/evidence/fig_delv.txt`, `captura_recursivo_dnssec.pcapng`, etc.). Jannette lo dice una vez al inicio de la primera demo: «lo que van a ver es la salida real de nuestro laboratorio, reproducida». Nada se inventa; lo ilustrativo se rotula como tal.

## 2. El mundo persistente (zona·os)

Un solo escritorio que nunca se reemplaza; la cámara se mueve sobre él (gramática de los decks del equipo).

- **Fondo:** campo perla con cinco manchas y el árbol DNS del laboratorio en línea fina cobalto (raíz → signed. / unsigned. → beta. / gamma. / alpha.). En el capítulo 1 la cámara entra a ese árbol: el fondo se vuelve contenido.
- **Barra superior:** «◐ Zona», app activa, resolver activo (172.30.0.200 / .100), hora.
- **Barra lateral:** el índice del reto en seis capítulos, el activo en cobalto; al pie «Presenta Jannette» y «diapositiva N de 16».
- **Apps** (las únicas ventanas que existen):
  - **Terminal** (`zsh`): `dig`, `delv`, `named-checkzone`, `sed`. Escribe el comando al pulsar → y muestra la salida al siguiente →.
  - **Wireshark**: lista de paquetes, árbol de detalle y panel de bytes, alimentados por los `.pcapng` reales; filtro escrito en su barra.
  - **Editor**: `named.conf`, archivos de zona, `dsset-*`.
  - **Cadena**: visor propio de la cadena de confianza (zonas, KSK/ZSK, DS, estado). Es la app «firma» del OS.
  - **Navegador**: sólo en el capítulo 5, para el caso sintético de ingeniería social.
- **Panel de tesis:** abajo, la idea de cada escena en Urbanist 46 px.

## 3. Arco narrativo

> ¿Cómo sabe tu computadora que una respuesta DNS es verdadera?

1. **DNS funciona, pero confía a ciegas** (Act. 2): construimos el árbol y vemos cómo responde.
2. **Afuera ya hay quien firma** (Act. 2): `starcke.mx` está firmado, y el camino puede quitarle las firmas.
3. **Firmamos nuestro árbol** (Act. 3): llaves, DS y NSEC3.
4. **Un resolver validante rechaza la mentira** (Act. 3): ★ el ataque bogus.
5. **Pero el eslabón humano sigue abierto** (Act. 3.1.1): DNSSEC autentica datos, no intenciones.
6. **Lo que sigue** (Act. 4, pendiente).

**Momento estrella:** la escena 12. Se altera un registro sin volver a firmar, y el resolver validante prefiere no responder a responder algo falso, mientras el otro entrega el dato falso.

## 4. Mapa de capítulos y tiempos

| # | Escena | Capítulo | Tipo | Tiempo | Recortable |
|---|---|---|---|---|---|
| 01 | Arranque y portada | — | apertura | 0:30 | |
| 02 | DNS responde, pero no demuestra | — | idea | 1:00 | |
| 03 | Internet en miniatura | 1 · Árbol DNS | idea | 0:45 | |
| 04 | Siguiendo la delegación | 1 · Árbol DNS | **demo** terminal | 1:00 | |
| 05 | Un dominio real ya firma | 2 · Dominio real | **demo** terminal | 1:00 | |
| 06 | El camino puede quitar las firmas | 2 · Dominio real | hallazgo | 0:30 | sí |
| 07 | Dos llaves por zona, un DS hacia arriba | 3 · Firmar | idea + Cadena | 1:00 | |
| 08 | La zona firmada por dentro | 3 · Firmar | editor | 0:45 | sí |
| 09 | Mismo árbol, dos políticas | 4 · Validar | idea | 0:30 | sí |
| 10 | delv recorre la cadena | 4 · Validar | **demo** terminal | 0:45 | |
| 11 | El bit AD en el cable | 4 · Validar | **demo** Wireshark | 1:15 | |
| 12 | ★ Alteramos la zona | 4 · Validar | **demo** estrella | 1:30 | |
| 13 | El eslabón humano | 5 · Ingeniería social | navegador | 1:00 | |
| 14 | Actividad 4 | 6 · Actividad 4 | reservado | 0:45 | sí, hasta tener contenido |
| 15 | Lo que aprendimos | cierre | idea | 0:45 | |
| 16 | Referencias, créditos y preguntas | cierre | cierre | 0:15 | |
| | **Total** | | | **13:15** | sin recortables: **10:45** |

## 5. Escenas

Formato: hash de URL · qué hay en pantalla · pasos (cada → avanza uno) · fuente real · línea clave para las notas (`N`).

### 01 · Arranque y portada · `#s01` · 0:30
- **Pantalla:** escritorio perla vacío; aparece la barra superior; una terminal escribe `./presentar --reto dnssec`; la ventana se transforma en la portada.
- **Pasos:** 1) arranque · 2) portada: «DNSSEC: la cadena de confianza en un laboratorio BIND», equipo con matrículas, «Presenta: Jannette Cristina Flores Rodríguez», profesor, materia, fecha.
- **Línea clave:** «Somos cinco; hoy les cuento lo que construimos en el laboratorio».

### 02 · DNS responde, pero no demuestra · `#s02` · 1:00
- **Pantalla:** aparece la barra lateral con los seis capítulos; un diagrama simple compu → resolver → servidor.
- **Pasos:** 1) la pregunta del arco · 2) DNS clásico: llega una respuesta y nadie la verifica · 3) una respuesta falsa entra igual (rotulado *ilustrativo*) · 4) la promesa de DNSSEC: firmas y una cadena hasta la raíz · 5) recorrido de capítulos en la barra lateral.
- **Tesis:** «DNS responde rápido, pero no prueba quién respondió».

### Capítulo 1 · Árbol DNS (Actividad 2)

### 03 · Internet en miniatura · `#s03` · 0:45
- **Pantalla:** la cámara entra al árbol del fondo, que se vuelve el protagonista: raíz 172.30.0.10 → unsigned. .20 → alpha.unsigned. .30; recursivo .100.
- **Pasos:** 1) el árbol · 2) «4 servidores BIND en direcciones de loopback: raíz, unsigned., alpha.unsigned. y un recursivo» · 3) cada nodo muestra su `named.conf` en miniatura · 4) se asoma, tenue, la rama que vendrá en la Actividad 3 (signed. .40, beta. .50, gamma. .60, recursivo validante .200): el árbol crece a 8 instancias en el capítulo 3.
- **Fuente:** `lab/v1/*/named.conf`, `lab/v2/*/named.conf`, `lab/scripts/00-ips.sh`.
- **Tesis:** «Construimos nuestra propia raíz para poder romperla».

### 04 · Siguiendo la delegación · `#s04` · 1:00 · DEMO
- **Pantalla:** Terminal; a la derecha, el árbol se ilumina nodo por nodo según la respuesta.
- **Pasos:** 1) `dig @172.30.0.10 www.alpha.unsigned` → referencia a unsigned. con glue · 2) `dig @172.30.0.20 …` → referencia a alpha · 3) `dig @172.30.0.30 …` → `A 172.30.0.30`, autoritativa · 4) `dig @172.30.0.100 www.alpha.unsigned` dos veces → TTL 86400 y luego menor, desde caché.
- **Fuente:** capturas `docs/actividad2/07…10_*.png` y §«Resolution through the recursive server» del reporte. ⚠ La salida existe sólo como imagen: hay que transcribirla a texto.
- **Tesis:** «Cada nivel sólo sabe a quién preguntarle después».

### Capítulo 2 · Dominio real (Actividad 2)

### 05 · Un dominio real ya firma · `#s05` · 1:00 · DEMO
- **Pantalla:** Terminal + mini-cadena `.mx → starcke.mx`.
- **Pasos:** 1) `dig @8.8.8.8 starcke.mx DNSKEY +dnssec` → llaves 257/256 y RRSIG · 2) `… DS` → el DS publicado en .mx · 3) `… A +dnssec` → **flag `ad`** resaltado · 4) `delv` → *fully validated*.
- **Fuente:** `docs/actividad2/13_*.png`, `14_*.png`, `19_delv_fully_validated.png`, `20_Wireshark_RRSIG_NSEC3.png`. ⚠ Transcribir; las consultas públicas también pueden volver a correrse para obtener texto fresco.
- **Tesis:** «Afuera ya hay quien firma: el resolver público confirma con AD».

### 06 · El camino puede quitar las firmas · `#s06` · 0:30 · recortable
- **Pantalla:** dos terminales lado a lado: red 1 (sin RRSIG, sin AD) contra red 2 (con RRSIG y AD).
- **Fuente:** `docs/actividad2/16_*.png` y conclusiones del reporte (posible intercepción de DNS en la primera red).
- **Tesis:** «Si alguien en medio quita las firmas, un cliente que no valida ni se entera».

### Capítulo 3 · Firmar (Actividad 3)

### 07 · Dos llaves por zona, un DS hacia arriba · `#s07` · 1:00
- **Pantalla:** app Cadena a pantalla completa.
- **Pasos:** 1) la ZSK firma los registros (RRSIG) · 2) la KSK firma las llaves · 3) el padre publica un DS, que es el hash de la KSK del hijo; el número viaja y empata: `DS 23779 ↔ KSK 23779`, `DS 4639 ↔ KSK 4639` · 4) gamma.signed. queda fuera: sin DS, insegura, no falsa.
- **Datos:** raíz KSK 8232 / ZSK 1467 · signed. KSK 23779 / ZSK 41363 · beta.signed. KSK 4639 / ZSK 40382 · algoritmo 13 (ECDSAP256SHA256) · NSEC3 sin sal y 0 iteraciones.
- **Fuente:** `lab/v2/*/keys/*.key`, `lab/v2/*/zones/dsset-*`.
- **Tesis:** «La confianza baja de la raíz como una cadena de firmas».

### 08 · La zona firmada por dentro · `#s08` · 0:45 · recortable
- **Pantalla:** Editor con `db.beta.signed.signed`; terminal chica con `named-checkzone` → `loaded serial 2026112202 (DNSSEC signed) · OK`.
- **Pasos:** 1) el registro `www A 172.30.0.50` · 2) su RRSIG con key tag 40382 · 3) los NSEC3 que prueban lo que no existe.
- **Fuente:** `lab/v2/beta/zones/db.beta.signed.signed`, `lab/evidence/fig_checkzone.txt`.
- **Tesis:** «La misma zona, más pruebas criptográficas».

### Capítulo 4 · Validar (Actividad 3)

### 09 · Mismo árbol, dos políticas · `#s09` · 0:30 · recortable
- **Pantalla:** dos ventanas de Editor: `recursive1/named.conf` (`dnssec-validation no`, .100) y `recursive2/named.conf` (`dnssec-validation yes` + ancla privada, .200).
- **Tesis:** «Firmar no basta: alguien tiene que validar».

### 10 · delv recorre la cadena · `#s10` · 0:45 · DEMO
- **Pantalla:** Terminal + app Cadena; los nodos se encienden en verde mientras delv valida.
- **Pasos:** 1) `delv @172.30.0.200 -a anchor.conf.delv www.beta.signed A` → **`; fully validated`** (la línea que importa) · 2) `… www.gamma.signed A` → `; unsigned answer`.
- **Fuente:** `lab/evidence/fig_delv.txt`.
- **Tesis:** «Validada de la raíz a la hoja».

### 11 · El bit AD en el cable · `#s11` · 1:15 · DEMO
- **Pantalla:** Wireshark con dos pestañas: `captura_recursivo_dnssec` y `captura_recursivo_sin_dnssec`.
- **Pasos:** 1) filtro `dns.flags.authenticated == 1` → 5 paquetes en el validante, 0 en el otro · 2) se abre el paquete 18: árbol de detalle con `Flags: 0x81a0` y el bit **AD = 1** resaltado; una **lente** amplía esa línea a 20 px y muestra el segundo byte de las banderas en binario (`a0 → 1010 0000` contra `80 → 1000 0000` del otro resolver): un solo bit distinto · 3) filtro de consultas DNSKEY → 4 contra 1 · 4) Estadísticas › Propiedades de la captura, como tabla: 64 paquetes / 11 967 B contra 47 / 9 472 B (**+17**, **+26 %**).
- **Fuente:** `lab/evidence/captura_recursivo_*.pcapng`, `fig_ad.txt`, `fig_dnskey.txt`, `docs/actividad3/img/01…06_Wireshark_*.png`.
- **Tesis:** «Validar cuesta tráfico y se nota en un solo bit».

### 12 · ★ Alteramos la zona · `#s12` · 1:30 · DEMO estrella
- **Pantalla:** a la izquierda, el Editor arriba y debajo las terminales de .200 y .100; a la derecha, el árbol del fondo con la rama raíz → signed. → beta.signed. / gamma.signed.
- **Pasos:** 1) en el Editor, `www A 172.30.0.50` se cambia a `.66` **sin volver a firmar** · 2) terminal .200: `dig … +dnssec` → **`status: SERVFAIL`** (id 11474); en el árbol, la arista signed. → beta.signed. se rompe en carmín y beta.signed. pasa a **bogus** · 3) terminal .100: misma consulta → `NOERROR`, `A 172.30.0.66`: acepta el dato falso · 4) `.200` con `+cd` (sin validar) → `NOERROR .66`, lo que prueba que fue la validación la que lo detuvo · 5) la tarjeta de beta.signed. muestra la causa: «RRSIG 40382 ≠ A .66».
- **Fuente:** `lab/evidence/dig_bogus.txt`, `captura_bogus.pcapng`, `lab/scripts/50-bogus.sh`.
- **Tesis:** «El validante prefiere no responder a responder algo falso».

### Capítulo 5 · Ingeniería social (Actividad 3.1.1)

### 13 · El eslabón humano · `#s13` · 1:00
- **Pantalla:** Navegador con una página de inicio de sesión **sintética y rotulada como simulación** (caso «Meridian Logistics» de la Actividad 3.1.1), en un dominio parecido al real; el candado y la validación DNSSEC están en verde.
- **Pasos:** 1) el correo urgente (caso de la 3.1.1) · 2) la página falsa en un dominio que el atacante sí firmó · 3) DNSSEC dice «auténtico»: es auténticamente el dominio del atacante · 4) la defensa: verificar por otro canal, no confiar en la urgencia.
- **Fuente:** `docs/actividad3.1.1/content.js` (todo es sintético; el porcentaje de clics sigue como «por medir»).
- **Tesis:** «DNSSEC garantiza que la respuesta es auténtica, no que sea el sitio correcto».

### Capítulo 6 · Actividad 4 (pendiente)

### 14 · Actividad 4 · `#s14` · 0:45 · reservado
- **Pantalla:** carpeta `actividad4/` en el Editor, vacía y con la etiqueta «pendiente».
- **Nota:** se diseña cuando exista el contenido; si no está lista para la fecha, se quita la escena y el capítulo 6 de la barra lateral.

### Cierre

### 15 · Lo que aprendimos · `#s15` · 0:45
- **Pantalla:** la cámara se aleja y se ve el escritorio completo; el árbol del fondo ya está firmado, con cada nodo en su estado.
- **Pasos:** 1) firmar no basta, hay que validar · 2) la cadena vale lo que su eslabón más débil: DS, vigencia y re-firma (nuestras firmas duran 30 días; en producción, `dnssec-policy`) · 3) DNSSEC autentica datos, no intenciones.
- **Tesis:** «Confianza verificable, de la raíz a la persona».

### 16 · Referencias, créditos y preguntas · `#s16` · 0:15
- **Pantalla:** Editor con `referencias.bib` resumido: RFC 4033, 4035, 5155, 6605, 9276, BIND 9 ARM y NIST SP 800-115; créditos del equipo; declaración de uso de IA; terminal con el prompt y el cursor parpadeando: «¿Preguntas?».

## 6. Cómo funcionan las demos dentro del deck

- **Terminal:** al pulsar → el comando se escribe (unos 30 caracteres por segundo, que se puede saltar con otro →); el siguiente → muestra la salida de golpe y resalta la línea que importa. La salida es texto copiado tal cual de `lab/evidence` o transcrito de las capturas.
- **Wireshark:** la lista, el árbol y los bytes se generan en tiempo de build a partir de los `.pcapng` reales (se analizan con un script, sin inventar campos). Los filtros que se «escriben» sólo filtran esa lista.
- **Editor:** el cambio de `.50` a `.66` se anima como una edición real (cursor, borrar, escribir).
- **Cadena:** visualización de los key tags reales; el estado de cada nodo sale de la salida de `delv` y `dig`.
- **Movimiento:** la cámara recorre el escritorio fijo y respeta «reducir movimiento» (en ese caso hay cortes en vez de recorridos). Cada paso es reversible con ←.

## 7. Evidencia: lo que hay y lo que falta

| Escena | Fuente | Estado |
|---|---|---|
| 03, 09 | `lab/v1`, `lab/v2` `named.conf` | listo |
| 04 | capturas `docs/actividad2/07–10` | ⚠ transcribir a texto |
| 05, 06 | capturas `docs/actividad2/13, 14, 16, 19, 20` | ⚠ transcribir o volver a consultar `starcke.mx` |
| 07, 08 | `lab/v2/*/keys`, zonas firmadas, `fig_checkzone.txt` | listo |
| 10 | `fig_delv.txt` | listo |
| 11 | `.pcapng`, `fig_ad.txt`, `fig_dnskey.txt` | listo (falta el script que analiza los pcap) |
| 12 | `dig_bogus.txt`, `captura_bogus.pcapng` | listo |
| 13 | `docs/actividad3.1.1/content.js` | listo (sintético) |
| 14 | — | pendiente: Actividad 4 |

## 8. Controles

| Tecla | Acción |
|---|---|
| → / espacio | siguiente paso; al terminar los pasos, siguiente escena |
| ← | paso anterior |
| `O` | índice de escenas (salto directo, útil en preguntas) |
| `N` | notas de Jannette: línea clave, tiempo objetivo y reloj acumulado |
| `F` | pantalla completa |
| URL `#s12.3` | escena 12, paso 3 |

## 9. Riesgos y decisiones abiertas

- **Actividad 4:** sin contenido todavía; la escena 14 es reservada y desmontable.
- **Tiempo:** 13:15 con todo; quitando las recortables (06, 08, 09, 14) quedan 10:45. Ensayar con reloj usando las notas.
- **Transcripción de la Act. 2:** es la principal dependencia antes de construir las escenas 04–06.
- **Firmas del lab:** vencen el 22-dic; no afecta al deck porque reproduce salida capturada, pero si en preguntas piden correr algo en vivo, hay que re-firmar antes (`lab/scripts/10-sign.sh`).
- **Ingeniería social:** el caso es 100 % sintético y se rotula como tal en pantalla; ningún dominio, persona o credencial real.
- **Proyección:** probar Ópalo Perla en el proyector del salón; el vidrio claro depende del contraste de las manchas del fondo.

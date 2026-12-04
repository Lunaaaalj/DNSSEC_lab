# Guion sugerido · presentación final del reto DNSSEC

Presenta **Jannette Cristina Flores Rodríguez**, en nombre del equipo. Dura **13:15** con todas las escenas y **10:45** sin las cuatro recortables (6, 8, 9 y 14). Se presenta con el archivo `dist/presentacion-reto-dnssec.html`, que es el mismo que `index.html`.

Este guion sirve para ensayar, no para leerlo palabra por palabra. Lo esencial de cada paso va en **negritas**; si lo dices con otras palabras, está bien. Las notas que aparecen con `P` en la laptop son la versión corta de este mismo guion.

## Antes de empezar

1. Conecta la laptop al proyector en modo **pantalla extendida**. Abre el archivo en la pantalla del proyector y pulsa `F`.
2. Pulsa `P`. La ventana de notas se abre aparte: arrástrala a la pantalla de la laptop. Las teclas funcionan en las dos ventanas.
3. Pulsa `T` justo al empezar a hablar: el reloj de las notas vuelve a cero.
4. Si las animaciones van a saltos, pulsa `L` (quita los desenfoques).
5. Un control de presentaciones sirve: avanza con `PageDown` y regresa con `PageUp`. Ojo: un clic del mouse sobre la presentación también avanza.
6. Si algo se desacomoda: `Home` vuelve al inicio y `O` salta a cualquier escena (flechas para moverte, `Enter` para ir, `Esc` para cerrar).

## Cómo leer este guion

- **▸ n** es una pulsación de `→` (o espacio, `Enter`, `PageDown`). La `n` es el paso al que llegas, el mismo número de la dirección del navegador: `#s04.2` es la escena 4, paso 2. **▸ 0** es la pulsación que entra a la escena.
- Después del número va lo que aparece en pantalla; «entre comillas», lo que se sugiere decir.
- **En las demos, cada pulsación escribe un comando y luego muestra su salida.** Espera a ver la salida antes de comentarla. Si pulsas mientras se escribe, sólo se termina de escribir: no se salta nada.
- Di una vez, al principio, que lo que se ve es **salida real del laboratorio, reproducida**. Cada ventana nombra su archivo de origen en la esquina superior derecha.

## Mapa de tiempos

| # | Escena | Capítulo | Dura | Al terminar vas en |
|---|---|---|---|---|
| 1 | Arranque y portada | — | 0:30 | 0:30 |
| 2 | DNS responde, pero no demuestra | — | 1:00 | 1:30 |
| 3 | Internet en miniatura | Árbol DNS | 0:45 | 2:15 |
| 4 | Siguiendo la delegación · demo | Árbol DNS | 1:00 | 3:15 |
| 5 | Un dominio real ya firma · demo | Dominio real | 1:00 | 4:15 |
| 6 | El camino puede quitar las firmas | Dominio real | 0:30 · recortable | 4:45 |
| 7 | Dos llaves por zona, un DS hacia arriba | Firmar | 1:00 | 5:45 |
| 8 | La zona firmada por dentro | Firmar | 0:45 · recortable | 6:30 |
| 9 | Mismo árbol, dos políticas | Validar | 0:30 · recortable | 7:00 |
| 10 | delv recorre la cadena · demo | Validar | 0:45 | 7:45 |
| 11 | El bit AD en el cable · demo | Validar | 1:15 | 9:00 |
| 12 | ★ Alteramos la zona · demo | Validar | 1:30 | 10:30 |
| 13 | El eslabón humano | Ingeniería social | 1:00 | 11:30 |
| 14 | Actividad 4 | Actividad 4 | 0:45 · recortable | 12:15 |
| 15 | Lo que aprendimos | — | 0:45 | 13:00 |
| 16 | Referencias, créditos y preguntas | — | 0:15 | 13:15 |

Puntos de control: al **entrar a la escena 7** deberías ir en unos **4:45**, y al **entrar a la 12**, en unos **9:00**. Si vas más de un minuto tarde, recorta (ver [Si vas tarde](#si-vas-tarde)).

---

## 1 · Arranque y portada · 0:30

**Al abrir · el escritorio de zona·os,** con el árbol del laboratorio en siluetas y una terminal que escribe `./presentar --reto dnssec`.
«Buenos días (o buenas tardes). Somos cinco en el equipo; hoy presento yo, en nombre de todos.»

**▸ 1 · La portada:** el título, tu nombre, el equipo y, a la derecha, la cadena real de llaves del laboratorio.
«Lo que van a ver es un laboratorio DNS que **construimos, firmamos y rompimos a propósito**. Todo lo que aparece en pantalla es salida real de ese laboratorio, reproducida aquí.»

## 2 · DNS responde, pero no demuestra · 1:00

**▸ 0 · Un diagrama:** tu computadora, el resolver y los servidores DNS.
«Una pregunta antes de empezar: **¿cómo sabe su computadora que la IP que recibe es la verdadera?**» *(Deja dos segundos de silencio.)*

**▸ 1 · La consulta recorre el diagrama** y la respuesta se acepta sin verificar.
«En el DNS clásico, el resolver pregunta por el árbol de servidores y entrega la respuesta. **Nadie la verifica.**»

**▸ 2 · Aparece «alguien en medio»** con una respuesta falsa (.66).
«Si alguien en medio contesta primero con otra IP, la computadora le cree igual. Este diagrama es ilustrativo; todo lo demás que van a ver es real.»

**▸ 3 · La respuesta llega con su firma verificada hasta la raíz;** la falsa queda tachada.
«Con DNSSEC, la respuesta viaja **firmada** y el resolver sigue las firmas hasta la raíz. **Si no cuadran, no responde.**»

**▸ 4 · La barra lateral se abre con los seis capítulos.**
«El recorrido: construimos un árbol DNS, lo firmamos, lo validamos, **lo rompimos a propósito** y, al final, vemos lo que DNSSEC no puede cubrir.»

## 3 · Internet en miniatura · 0:45

**▸ 0 · La cámara se acerca al fondo:** el árbol del laboratorio.
«Este fondo que ha estado detrás de toda la presentación **es nuestro laboratorio**. Construimos nuestra propia raíz para poder romperla.»

**▸ 1 · Los primeros servidores, con sus direcciones.**
«En la Actividad 2 fueron **cuatro servidores BIND en una sola máquina**, cada uno en su dirección: la raíz, `unsigned.`, `alpha.unsigned.` y un resolver recursivo.»

**▸ 2 · La nota sobre la delegación.**
«Cada servidor sólo sabe **a quién delegar**. Nadie conoce el árbol completo.»

**▸ 3 · Aparecen las zonas nuevas y el segundo recursivo.**
«En la Actividad 3 el árbol crece **y se firma**: se suman `signed.`, `beta.signed.`, `gamma.signed.` y un segundo recursivo. Ocho servidores.»

## 4 · Siguiendo la delegación · 1:00 · demo

**▸ 0 · Una terminal a la izquierda** y la rama `unsigned.` del árbol a la derecha.
«Vamos a hacer a mano lo que hace un resolver. Estas consultas las corrió Montserrat en la Actividad 2.»

**▸ 1 · `dig @172.30.0.10 unsigned. NS +norecurse`**
«A la raíz le preguntamos por `unsigned.`. No sabe la respuesta final, pero **dice quién la sabe**: es una referencia, sin la bandera `aa`.»

**▸ 2 · `dig @172.30.0.20 alpha.unsigned. NS +norecurse`**
«`unsigned.` hace lo mismo con `alpha.unsigned.`.»

**▸ 3 · `dig @172.30.0.30 www.alpha.unsigned. A +norecurse`**
«Y `alpha.unsigned.` responde **con autoridad**: bandera `aa` y la dirección 172.30.0.30.»

**▸ 4 · `dig @172.30.0.100 www.alpha.unsigned. A`.** La cámara se abre y entra el recursivo con sus flechas.
«El resolver recursivo hace ese recorrido completo por su cuenta: **una sola pregunta, la misma respuesta**.»

**▸ 5 · La nota de la caché.**
«Además guarda la respuesta. 49 minutos después, el TTL había bajado **exactamente lo que pasó en el reloj**: de 86 400 a 83 425 segundos. Eso prueba que no volvió a preguntar.»

## 5 · Un dominio real ya firma · 1:00 · demo

**▸ 0 · Una terminal** y, a la derecha, la cadena de `starcke.mx`.
«Salimos del laboratorio: `starcke.mx`, un dominio real. **Esto lo corrí yo en mi máquina.**»

**▸ 1 · `delv @8.8.8.8 starcke.mx DNSKEY`**
«`delv` pide las llaves de la zona y responde **«fully validated»**: la cadena desde la raíz de internet cuadra. Sus llaves son la KSK 25609 y la ZSK 17096.»

**▸ 2 · `delv @8.8.8.8 starcke.mx A`**
«La dirección también viene firmada, con la ZSK 17096.»

**▸ 3 · Se resaltan el DS de `.mx` y la KSK.**
«El DS que publica `.mx` es 25609: **el mismo número que la KSK**. Ése es el amarre entre padre e hijo, y es justo lo que vamos a construir nosotros.»

## 6 · El camino puede quitar las firmas · 0:30 · recortable

**▸ 0 · Dos terminales:** la red 1, de Montserrat, y la red 2, la tuya.
«La misma consulta, desde dos redes distintas.»

**▸ 1 · Se resaltan las diferencias.**
«En la red 1 llegan las llaves, pero **sin firmas** y sin la bandera `ad`. En la red 2 llegan con sus RRSIG y se validan.»

**▸ 2 · La conclusión del reporte de la Actividad 2.**
«Algo en la primera red quitó las firmas, probablemente un equipo que intercepta el DNS. **Si tu resolver no valida, nunca te enteras.**»

## 7 · Dos llaves por zona, un DS hacia arriba · 1:00

**▸ 0 · La rama firmada del árbol, de cerca.**
«Firmamos tres zonas, la raíz, `signed.` y `beta.signed.`, y dejamos `gamma.signed.` sin firmar para comparar.»

**▸ 1 · Se resalta la ZSK.**
«Cada zona tiene dos llaves. La **llave de zona, la ZSK**, firma cada registro, y el número de la llave viaja dentro de la firma.»

**▸ 2 · Se resalta la KSK.**
«La **llave de firma de llaves, la KSK**, firma el conjunto de llaves.»

**▸ 3 · Los DS y las KSK laten juntos.**
«Y la clave de todo: **el padre publica el hash de la KSK del hijo**, el registro DS. Miren los números: el DS 23779 de la raíz es la KSK 23779 de `signed.`, y el DS 4639 de `signed.` es la KSK 4639 de `beta.signed.`.»

**▸ 4 · `gamma.signed.` queda punteada, en ocre.**
«`gamma.signed.` no tiene DS: el validante la acepta como **insegura, no como falsa**.»

## 8 · La zona firmada por dentro · 0:45 · recortable

**▸ 0 · El archivo de zona de `beta.signed.` en el editor.**
«Así queda la zona de `beta.signed.` después de firmarla.»

**▸ 1 · `named-checkzone` y `dnssec-verify` en la terminal.**
«El registro sigue igual: `www` apunta a 172.30.0.50.»

**▸ 2 · Se resalta la firma.**
«Debajo va su firma, el RRSIG: algoritmo 13, vigente **hasta el 22 de diciembre** y hecha con la llave 40382.»

**▸ 3 · Se resalta el NSEC3.**
«Esto es NSEC3, **la prueba de lo que no existe**. A la derecha están el DS que se sube a `signed.` y la verificación: «Zone fully signed».»

## 9 · Mismo árbol, dos políticas · 0:30 · recortable

**▸ 0 · La configuración de los dos resolvers, lado a lado.**
«Dos resolvers recursivos sobre el mismo árbol firmado.»

**▸ 1 · Se resalta `dnssec-validation`.**
«Una sola línea los distingue: **`dnssec-validation no` contra `yes`**.»

**▸ 2 · El ancla de confianza.**
«El que valida necesita un **ancla de confianza**: el DS de nuestra raíz, la KSK 8232. Desde ahí verifica todo hacia abajo.»

## 10 · delv recorre la cadena · 0:45 · demo

**▸ 0 · Una terminal** y la cadena del árbol a la derecha.
«`delv` le pide la respuesta al resolver validante y **repite la verificación por su cuenta**.»

**▸ 1 · `delv @172.30.0.200 … www.beta.signed A`**
«**«fully validated»**: cada firma, de la raíz hasta `www.beta.signed`, cuadró.»

**▸ 2 · `delv @172.30.0.200 … www.gamma.signed A`**
«Con `gamma`: **«unsigned answer»**. Sin DS no hay cadena, pero tampoco hay mentira.»

## 11 · El bit AD en el cable · 1:15 · demo con Wireshark

**▸ 0 · Wireshark con las dos capturas.**
«Éstas son las capturas de los dos resolvers mientras respondían las mismas preguntas.»

**▸ 1 · Se escribe el filtro `dns.flags.authenticated == 1`.**
«Filtramos las respuestas con la bandera AD, la de «respuesta autenticada». En el validante hay **cinco**.»

**▸ 2 · El mismo filtro en la captura del que no valida.**
«En el que no valida: **cero**. Nunca afirma que algo esté verificado.»

**▸ 3 · El paquete 18 abierto** y una lente con el bit ampliado.
«Dentro del paquete, las banderas valen 0x81a0. **Ese 1 es el bit AD**, «Answer authenticated». La misma respuesta desde el otro resolver sale con 0x8180. En binario, a0 contra 80: **un solo bit de diferencia**.»

**▸ 4 · El filtro de consultas DNSKEY.**
«Para validar hay que pedir llaves: **cuatro consultas DNSKEY contra una**.»

**▸ 5 · Las propiedades de las dos capturas.**
«En total, 64 paquetes contra 47: **17 paquetes y 26 % más de bytes**. Ése es el costo de validar.»

## 12 · ★ Alteramos la zona · 1:30 · demo, el momento central

Habla más despacio aquí: es la idea de toda la presentación.

**▸ 0 · El editor con la zona de `beta.signed.`** y dos terminales: arriba el resolver que valida (.200), abajo el que no (.100).
«El momento de la verdad: **vamos a mentir en una zona firmada**.»

**▸ 1 · La línea de `www` cambia de .50 a .66.**
«Cambiamos la IP de `www` de .50 a **.66**, directamente en el archivo y **sin volver a firmar**. Es lo que haría un atacante que alcanzara el servidor.»

**▸ 2 · `dig @172.30.0.200 … +dnssec`.** En el árbol, la rama de `beta.signed.` se rompe en rojo. Espera a que salga `SERVFAIL` en la terminal.
«El resolver que valida responde **SERVFAIL**. La firma de la llave 40382 corresponde a .50, no a .66, así que **prefiere no responder**.»

**▸ 3 · `dig @172.30.0.100 … +dnssec`**
«El que no valida entrega .66 **sin quejarse**. Cualquier cliente detrás de él ya fue engañado.»

**▸ 4 · `dig @172.30.0.200 … +cd`**
«Y la prueba: al mismo validante le pedimos la respuesta con `+cd`, sin validar, y **sí entrega .66**. Lo que detuvo la mentira fue la validación.»

**▸ 5 · La tarjeta de `beta.signed.` muestra la causa:** «RRSIG 40382 ≠ A .66».
«**El validante prefiere no responder a responder algo falso.** Ésta es la idea de toda la presentación.» *(Pausa.)*

## 13 · El eslabón humano · 1:00

**▸ 0 · Un navegador con un correo urgente;** la franja de arriba dice «Simulación».
«Ahora, lo que DNSSEC no cubre. Éste es el caso sintético de la Actividad 3.1.1: un correo urgente de una supuesta mesa de ayuda. **Las personas y los dominios son inventados.**»

**▸ 1 · El portal de acceso, con la insignia de DNSSEC.**
«El enlace lleva a un portal en un dominio parecido. Y está firmado: **DNSSEC dice que la respuesta es auténtica**.»

**▸ 2 · La lupa sobre el dominio.**
«Y lo es: es auténticamente el dominio del atacante, con **una «l» en lugar de la «i»**. DNSSEC no sabe cuál es el sitio correcto.»

**▸ 3 · La tarjeta de defensa.**
«La defensa está en el proceso: **verificar por otro canal, usar MFA y tener un botón para reportar** el correo sin culpar a quien dio clic.»

## 14 · Actividad 4 · 0:45 · recortable

**▸ 0 · La carpeta de la Actividad 4,** vacía, «todavía en preparación».
Si la Actividad 4 sigue sin contenido el día de la presentación, es mejor **quitar la escena**: cambia `INCLUIR_ACT4` a `false` en `src/escenas.js` y corre `python3 construir.py`. Si se queda, basta con decir:
«Lo que sigue es la Actividad 4, que todavía estamos preparando.»

## 15 · Lo que aprendimos · 0:45

**▸ 0 · El laboratorio completo,** con el estado de cada zona.
«Éste es el laboratorio completo: **confianza verificable, de la raíz a la persona**.»

**▸ 1 · Primera lección.**
«Lección uno: **firmar sin validar no protege a nadie**.»

**▸ 2 · Segunda lección.**
«Lección dos: la cadena vale lo que su eslabón más débil. Nuestras firmas **vencen el 22 de diciembre** y no se renuevan solas; en producción eso se automatiza con `dnssec-policy`.»

**▸ 3 · Tercera lección.**
«Y lección tres: **DNSSEC autentica datos, no intenciones**. Protege la respuesta, no a la persona que decide hacer clic.»

## 16 · Referencias, créditos y preguntas · 0:15

**▸ 0 · Las referencias, el equipo y la declaración de uso de IA.**
«Éstas son nuestras referencias y el equipo. **Gracias. ¿Preguntas?**»

Durante las preguntas, `O` abre el índice para volver a cualquier demo.

---

## Si vas tarde

Recorta en este orden. Para saltar una escena: `O`, baja con `↓` hasta la siguiente que sí vas a dar y pulsa `Enter`. Di la frase puente mientras cambia la pantalla.

1. **Escena 14** (ahorra 0:45). Sáltala si la Actividad 4 sigue pendiente; no necesita frase puente.
2. **Escena 8** (0:45). Desde la 7, ve a la 9.
   «Por dentro, cada registro de la zona lleva su firma, con fecha de vencimiento.»
3. **Escena 9** (0:30). Desde la 8, o desde la 7 si ya saltaste la 8, ve a la 10.
   «Firmar no basta: alguien tiene que validar. En el laboratorio, sólo el resolver .200 valida, desde el DS de nuestra raíz.»
4. **Escena 6** (0:30). Desde la 5, ve a la 7.
   «Y si algo en el camino le quita las firmas a una respuesta, sólo un resolver que valida lo nota. Ahora firmamos las nuestras.»

Sin las cuatro, la presentación dura **10:45**. Nunca recortes la 12: es la demostración central.

## Preguntas probables

Cada respuesta dice a qué escena volver con `O` para mostrar la evidencia.

**¿Por qué dos llaves y no una?**
La KSK sólo firma el conjunto de llaves y es la que el padre referencia con el DS; la ZSK firma todo lo demás. Así la ZSK se puede cambiar seguido sin tocar al padre. *(Escena 7.)*

**¿Qué es exactamente el DS?**
Un hash (SHA-256) de la KSK del hijo, publicado y firmado en la zona del padre. En el laboratorio, el DS 23779 de la raíz corresponde a la KSK 23779 de `signed.`. *(Escenas 7 y 8.)*

**¿Cómo firmaron las zonas?**
De abajo hacia arriba: primero `beta.signed.`, luego `signed.` y al final la raíz, con `lab/scripts/10-sign.sh`. Cada zona tiene una KSK y una ZSK creadas con `dnssec-keygen` (algoritmo 13). El DS del hijo se agrega a la zona del padre antes de firmarla con `dnssec-signzone`. *(Escena 8.)*

**¿Por qué `gamma.signed.` es «insegura» y no «bogus»?**
Su padre demuestra, con NSEC3, que no existe un DS para ella. Así el validante sabe que esa zona no está firmada y la responde sin la bandera AD. «Bogus» es cuando sí hay cadena y una firma no cuadra, como en la escena 12. *(Escenas 7 y 10.)*

**¿Qué hace `+cd`?**
Le pide al resolver que no valide (*checking disabled*). Por eso el mismo resolver .200 entrega .66: demuestra que el SERVFAIL lo causó la validación. *(Escena 12.)*

**¿Por qué el resolver .100 no detecta nada si recibe las firmas?**
Porque su configuración dice `dnssec-validation no`: pasa las firmas, pero no las revisa. *(Escena 9.)*

**¿DNSSEC cifra las consultas?**
No. Firma las respuestas: garantiza que son auténticas y que no se alteraron, pero no las oculta. Para cifrar el DNS existen DNS sobre TLS y DNS sobre HTTPS.

**¿Por qué el validante necesita un ancla de confianza?**
Necesita un punto de partida en el que confíe sin preguntar. En el laboratorio es el DS de nuestra raíz (KSK 8232); en internet, los resolvers traen el de la raíz real. *(Escena 9.)*

**¿Qué pasa el 22 de diciembre?**
Vencen las firmas. Desde ese día, el resolver que valida respondería SERVFAIL hasta que volvamos a firmar con `lab/scripts/10-sign.sh`. La presentación no se afecta porque reproduce salida guardada. *(Escenas 8 y 15.)*

**¿Qué pasó en la red 1 con `starcke.mx`?**
Las llaves llegaron sin sus firmas, sin la bandera `ad` y con una sección EDNS distinta (`udp: 512`). Algo en esa red reescribió la respuesta, probablemente un equipo que intercepta el DNS. Desde la red 2, la misma consulta se validó completa. *(Escena 6.)*

**¿Cuánto cuesta validar?**
En nuestras capturas, 17 paquetes más (64 contra 47) y 26 % más de bytes, por las consultas DNSKEY y DS que hace el validante. *(Escena 11.)*

**¿Qué algoritmo usaron?**
El 13: ECDSA con la curva P-256 y SHA-256 (RFC 6605). Da firmas cortas, así que las respuestas siguen siendo chicas.

**¿Por qué NSEC3 y no NSEC?**
NSEC3 demuestra que un nombre no existe usando hashes, lo que dificulta listar la zona completa. Lo usamos sin sal y con 0 iteraciones, como recomienda el RFC 9276. *(Escena 8.)*

**Entonces, ¿DNSSEC sirve contra el phishing?**
No directamente. Autentica que la respuesta viene del dueño del dominio, pero un dominio parecido es auténticamente del atacante. La defensa es de proceso: verificar por otro canal, MFA y reportar. *(Escena 13.)*

**Si preguntan algo que no probamos:**
«Eso no lo probamos en el laboratorio; lo revisamos y les contamos.» Es mejor que adivinar.

## Qué no decir

- Que DNSSEC **cifra**: firma, no cifra.
- Que las demos son **en vivo**: son salida real del laboratorio, reproducida.
- Que el caso del navegador es **real**: es sintético, con personas y dominios inventados.
- Que `gamma.signed.` está **mal** o es falsa: es insegura a propósito, para comparar.

## Cómo pronunciar

| Se escribe | Se dice |
|---|---|
| DNSSEC | «de-ene-ese-sec» |
| KSK / ZSK | «ka-ese-ka» / «zeta-ese-ka» |
| DS | «de-ese» |
| RRSIG | «ar-ar-sig» |
| NSEC3 | «en-sec tres» |
| SERVFAIL | «serv-feil» |
| `dig` / `delv` | «dig» / «delv» |
| AD | «a-de» |

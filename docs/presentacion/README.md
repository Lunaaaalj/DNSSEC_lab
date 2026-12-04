# Presentación final — reto DNSSEC

`index.html` es la presentación completa en **un solo archivo** (≈ 260 KB): fuentes, evidencia y código van adentro, así que se abre con doble clic y funciona sin internet. Es un sistema operativo inventado, **zona·os**, cuyo fondo es el árbol DNS del laboratorio; las demostraciones son ventanas de sus apps (terminal, Wireshark, editor, navegador) con **salida real** del laboratorio, reproducida.

16 escenas, 61 pasos, 13:15 en total (10:45 sin las escenas recortables). El guion para ensayar, paso por paso y con preguntas probables, está en [`guion.md`](guion.md); el plan completo, en [`plan-escenas.md`](plan-escenas.md), y la identidad visual, en [`DESIGN.md`](../../DESIGN.md).

## El archivo para presentar

`dist/presentacion-reto-dnssec.html` es la presentación **standalone**: el mismo contenido que `index.html`, con un nombre claro para mandarlo por correo, USB o chat. Es lo único que necesita la computadora del salón: no usa internet ni archivos del repositorio, porque las fuentes (Urbanist y Red Hat Mono), la evidencia y el código van adentro. Cada `python3 construir.py` lo regenera, así que nunca queda una copia vieja; `dist/` no se versiona.

Se probó copiándolo solo a una carpeta vacía y recorriendo los 61 pasos en Chrome: cero peticiones fuera del archivo, fuentes cargadas y la ventana de la presentadora funcionando.

## Presentar

| Tecla | Acción |
|---|---|
| `→` `espacio` `Enter` | siguiente paso; si un comando se está escribiendo, primero lo termina |
| `←` | paso anterior |
| `O` | índice de escenas (salto directo; útil en preguntas) |
| `N` | notas sobre la presentación: línea clave del paso, reloj y siguiente escena |
| `P` | **ventana de la presentadora**: las mismas notas en otra ventana, para la pantalla de la laptop |
| `T` | reinicia el reloj |
| `F` | pantalla completa |
| `L` | modo ligero: quita el desenfoque del vidrio si la computadora del salón va lenta |
| `Esc` | cierra notas e índice |

La URL guarda la posición: `index.html#s12.3` es la escena 12, paso 3.

**En el salón.** Con la laptop en modo *pantalla extendida*, abre `index.html` en el proyector (`F`) y pulsa `P`: la ventana de notas aparece aparte y se arrastra a la pantalla de la laptop. Las teclas funcionan en cualquiera de las dos ventanas. `N` dibuja las notas **sobre** la proyección: úsalo sólo para ensayar.

**Las demos.** Cada pulsación en una escena de demostración escribe un comando y muestra su salida. Pulsar otra vez mientras se escribe sólo termina de escribirlo: no se salta nada. Di una vez, en voz alta, que lo que se ve es la salida real del laboratorio reproducida; cada ventana nombra su archivo de origen en la esquina.

## Escenas

| # | Escena | Capítulo | Tiempo |
|---|---|---|---|
| 1 | Arranque y portada | — | 0:30 |
| 2 | DNS responde, pero no demuestra | — | 1:00 |
| 3 | Internet en miniatura | Árbol DNS | 0:45 |
| 4 | Siguiendo la delegación (demo) | Árbol DNS | 1:00 |
| 5 | Un dominio real ya firma (demo) | Dominio real | 1:00 |
| 6 | El camino puede quitar las firmas | Dominio real | 0:30 · recortable |
| 7 | Dos llaves por zona, un DS hacia arriba | Firmar | 1:00 |
| 8 | La zona firmada por dentro | Firmar | 0:45 · recortable |
| 9 | Mismo árbol, dos políticas | Validar | 0:30 · recortable |
| 10 | delv recorre la cadena (demo) | Validar | 0:45 |
| 11 | El bit AD en el cable (demo Wireshark) | Validar | 1:15 |
| 12 | Alteramos la zona (demo, momento estrella) | Validar | 1:30 |
| 13 | El eslabón humano | Ingeniería social | 1:00 |
| 14 | Actividad 4 (pendiente) | Actividad 4 | 0:45 · recortable |
| 15 | Lo que aprendimos | — | 0:45 |
| 16 | Referencias, créditos y preguntas | — | 0:15 |

## De dónde sale cada dato

| Escenas | Origen |
|---|---|
| 3, 4 | `lab/v1/*/named.conf` y las capturas `docs/actividad2/07–10`, transcritas en `evidencia/act2/` |
| 5, 6 | capturas `docs/actividad2/13` y `19`, transcritas; las llaves y el DS de `starcke.mx` se verificaron contra el DNS real el 2026-12-03 |
| 7–10, 12 | `lab/v2` (llaves públicas `.key`, zonas firmadas, `dsset`, `named.conf`) y `lab/evidence/*.txt` |
| 11 | `lab/evidence/captura_recursivo_*.pcapng`, leídas con `tshark` (lista, árbol de detalle y bytes) y guardadas en `evidencia/capturas.json` |
| 13 | el caso sintético de la Actividad 3.1.1 (`.example`, rotulado como simulación) |

Las salidas largas se resumen, pero cada omisión aparece en pantalla («⋯ 4 líneas omitidas») y las firmas largas se recortan con «…». Nada se escribe a mano.

## Editar y regenerar

El texto de las escenas (tesis, notas, títulos) está en `src/escenas.js`. `index.html` **se genera**; no lo edites directamente:

```bash
python3 construir.py          # regenera index.html
python3 construir.py --pcap   # además vuelve a leer las capturas con tshark (Wireshark instalado)
```

- La Actividad 4 se activa o se quita con `INCLUIR_ACT4` en `src/escenas.js`.
- `src/apps.js` tiene las apps del sistema y el árbol del fondo; `src/motor.js`, la cámara, las ventanas y el teclado; `src/estilo.css`, la identidad.

## Revisar y exportar

```bash
python3 herramientas/capturar.py                  # último paso de cada escena → capturas/ (sin animación)
python3 herramientas/capturar.py --todos          # los 61 pasos
python3 herramientas/capturar.py --pdf deck.pdf   # además las une en un PDF (ImageMagick)
python3 herramientas/capturar.py --tam 1280x720 s11.3  # otra resolución (proyectores comunes)
node herramientas/recorrer.mjs                    # recorre el deck con animaciones y reporta errores de consola
node herramientas/recorrer.mjs --archivo /otra/carpeta/presentacion-reto-dnssec.html  # prueba una copia suelta (red, fuentes, notas)
```

`index.html?estatico#s07.3` muestra cualquier paso sin animación; así se generan las capturas y el PDF. El deck también respeta «reducir movimiento» del sistema: en ese caso hay cortes en vez de recorridos de cámara.

## Pendientes

- La Actividad 4 (escena 14) no tiene contenido todavía.
- Confirmar el nombre oficial de la materia en español (la portada dice «Aplicaciones de Criptografía y Ciberseguridad»).
- Las firmas del laboratorio vencen el 22 de diciembre de 2026. No afecta al deck, que reproduce salida guardada; sólo importa si en preguntas alguien pide correr algo en vivo (`lab/scripts/10-sign.sh`).

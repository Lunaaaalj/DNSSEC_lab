# Actividad 4 — árbol DNSSEC ampliado, mala configuración y herramienta de auditoría

Todo el laboratorio corre **sin sudo** dentro de un *network/mount namespace* (`unshare -rnm`): cada servidor es un `named` independiente escuchando en su propia IP `172.30.0.X/32` sobre el loopback del namespace. No se toca `/etc/bind` ni la red del host.

```bash
./build.sh --clean     # llaves + firmado (hojas → raíz, insertando DS) + named.conf en run/
./lab.sh up            # namespace + IPs + 19 named;  ./lab.sh status | shell | exec CMD | down
./evidence.sh          # puntos 3–6: dig/delv con ambos recursivos, auditoría, pcap
./lab.sh exec python3 tool/dnssec_audit.py audit                    # reporte completo
./lab.sh exec python3 tool/dnssec_audit.py walk epsilon.signed delta.signed
./lab.sh exec python3 tool/dnssec_audit.py audit www.delta.signed   # un dominio
```

Requisitos: BIND 9.20 (`named`, `dnssec-*`, `dig`, `delv`), Python 3 + dnspython ≥ 2.6 y `cryptography`; opcionales `tshark` y `graphviz`.

## 1. Respaldo
`../v2/` contiene la Actividad 3 v2 completa (configuración, zonas y llaves). Ver `../v2/README.md`.

## 2. Diseño del árbol

| Zona | IP | Firma | Algoritmo | Negación | DS en el padre | Estado esperado |
|---|---|---|---|---|---|---|
| `.` | .10 | sí (llaves Act. 3) | 13 ECDSAP256SHA256 | NSEC3 | trust anchor 8232 | SECURE |
| `unsigned` | .20 | no | – | – | no | INSECURE |
| `alpha` / `kappa` / `lambda` / `mu .unsigned` | .30–.33 | no | – | – | no | INSECURE |
| `signed` | .40 | sí (llaves Act. 3) | 13 ECDSAP256SHA256 | NSEC3 | sí | SECURE |
| `beta.signed` | .50 | sí (llaves Act. 3) | 13 ECDSAP256SHA256 | NSEC3 | sí | SECURE |
| `gamma.signed` | .60 | no | – | – | no | INSECURE |
| `delta.signed` (nueva) | .51 | **sí** | 8 RSASHA256 (2048) | NSEC3 | sí | SECURE |
| `epsilon.signed` (nueva) | .52 | **sí** | 15 ED25519 | NSEC | sí | SECURE |
| `zeta.signed` (nueva) | .53 | no | – | – | no | INSECURE |
| `test` (nuevo TLD) | .70 | sí | 14 ECDSAP384SHA384 | NSEC | sí | SECURE |
| `expired.test` | .71 | firmas caducadas (1–30 nov 2026) | 13 | NSEC | sí | **BOGUS** |
| `nods.test` | .72 | sí | 13 | NSEC | **falta** | INSECURE (cadena rota) |
| `badalgo.test` | .73 | sí | **5 RSASHA1, RSA‑1024** | NSEC | sí | INSECURE (RFC 9905) |
| `wrongds.test` | .74 | sí | 13 | NSEC | **digest alterado** | **BOGUS** |
| recursive1 | .100 | `dnssec-validation no` | | | | |
| recursive2 | .200 | `dnssec-validation yes` + trust anchor + `disable-algorithms` RSASHA1 (RFC 9905) | | | | |

El diseño está codificado en `build.sh` (tabla `DESIGN`) y la predicción teórica en `tool/design.json`.
NSEC3 sigue RFC 9276: sin sal y 0 iteraciones. Bajo `test` hay **4** casos de mala configuración; se pedían 3 y `wrongds` se agregó para ilustrar un DS presente pero no funcional.

## 3–6. Resultados (`evidence/`)

| Archivo | Qué muestra |
|---|---|
| `resolvers-dig.txt`, `dig/` | Punto 3: los 13 nombres en ambos recursivos. recursive1 responde todo (NOERROR); recursive2 pone AD en las zonas seguras y devuelve SERVFAIL en `expired` y `wrongds`. |
| `delv-resumen.txt`, `delv/` | Validación de `delv` con `+rtrace`. |
| `antes-rfc9905/` | Con la configuración por defecto, BIND 9.20 **valida RSASHA1** y pone AD en `badalgo.test`; RFC 9905 exige tratarlo como no soportado. Por eso recursive2 usa `disable-algorithms` (`delv` conserva el comportamiento por defecto). |
| `audit/report.txt` | Reporte completo: árbol, DNSKEY, RRSIG, NSEC/NSEC3, DS, estado por zona, TTL, zone walking, recursivos, diseño vs. medido y métricas. |
| `audit/*.csv`, `metrics.json` | Los mismos datos en formato tabular. |
| `audit/tree.{txt,dot,png}` | Árbol desde la raíz hasta los dominios consultados, con las aristas DS ✓ / ✗ / sin DS. |
| `audit/auditoria.pcapng` | Tráfico DNS generado por la auditoría. |

Métricas principales: 17 zonas (6 SECURE, 9 INSECURE, 2 BOGUS) · 20 DNSKEY (10 KSK / 10 ZSK; 2 expiradas, 2 inválidas por política) · 72 RRSIG (65 válidas, 7 expiradas) · 9 DS (7 funcionales) · 8 delegaciones sin DS · zone walking: NSEC expone 14/14 nombres de `epsilon.signed`; NSEC3 en `delta.signed` solo deja ver 14 hashes, de los cuales un diccionario de 71 palabras recupera 12 · **diseño vs. medido: 111/111**.

## Herramienta `tool/dnssec_audit.py`
Resuelve de forma iterativa desde la raíz, sin pasar por un recursivo, y para cada zona hace lo siguiente:
* **DNSKEY**: algoritmo y si está autorizado (RFC 8624 + RFC 9905), familia (RSA / curva elíptica), KSK/ZSK (bit SEP), bits, REVOKE, qué RRsets firma y estado: válida, expirada, inválida o sin uso.
* **RRSIG**: llave (key tag y rol), autor (signer), inicio y expiración, días restantes. La comprobación criptográfica se hace aparte de la temporal, para distinguir una firma *expirada* de una *inválida*.
* **NSEC / NSEC3 / NSEC3PARAM**: mecanismo usado, hash, iteraciones, sal, opt-out y cumplimiento de RFC 9276. Además verifica la prueba de inexistencia del DS en el padre.
* **DS**: coincidencia del digest con la DNSKEY, bit SEP, que la llave firme el DNSKEY RRset, la RRSIG del DS en el padre y el tipo de digest. El estado SECURE / INSECURE / BOGUS se calcula de arriba hacia abajo (RFC 4035 §5).
* **TTL**: TTL de cada RRset y del DS frente al TTL original de la RRSIG, TTL que sobrevive a la firma y TTL de NSEC según RFC 9077.
* **Zone walking**: recorre la cadena NSEC, recolecta hashes NSEC3 y los somete a un ataque de diccionario offline (`tool/wordlist.txt`).

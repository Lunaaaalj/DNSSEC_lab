# Actividad 3 — versión 2 (respaldo)

Respaldo íntegro del árbol DNSSEC de la Actividad 3 (v2) antes de modificarlo en la Actividad 4.

| Ruta | Contenido |
|---|---|
| `config/` | Copia de `/etc/bind/dns-lab/` tal como quedó: `named.conf` de cada servidor, zonas fuente y firmadas, `dsset-*`, trust anchor. |
| `config/managed-keys.bind` | Copia de `/var/cache/bind/managed-keys.bind`. |
| `root/keys`, `signed/keys`, `beta/keys` | Llaves ECDSAP256SHA256 (alg. 13). Los `.key` públicos son los originales de `dnssec-keygen`, recuperados de la rama `actividad3/dnssec-tree`. Durante la Actividad 4 se usaron copias reconstruidas a partir de los DNSKEY de las zonas firmadas (mismo material público; se verificó con `dnssec-signzone` + `dnssec-verify` que corresponden a los `.private`). |

Árbol v2: `.` (firmada, KSK 8232 / ZSK 1467, NSEC3) → `unsigned` (insegura) → `alpha.unsigned`; `.` → `signed` (firmada, DS 23779) → `beta.signed` (firmada, DS 4639) y `gamma.signed` (sin firmar).
La Actividad 4 (`../v3`) reutiliza estas llaves, por lo que el trust anchor `. DS 8232 13 2 992CFA2F…` no cambia.

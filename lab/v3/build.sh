#!/usr/bin/env bash
# build.sh -- Actividad 4: genera llaves, firma las zonas (de las hojas hacia la raíz,
# insertando los DS en cada padre) y escribe un named.conf por servidor en run/.
#
#   ./build.sh            construye todo (idempotente: reutiliza las llaves existentes)
#   ./build.sh --clean    borra run/ antes de construir
#   RFC9905=0 ./build.sh  recursive2 SIN disable-algorithms (comportamiento por defecto de BIND)
#
# Nada se escribe en /etc/bind: todo vive dentro de lab/v3/run/ (ignorado por git).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
RUN="$HERE/run"
KEYS="$HERE/keys"
SRC="$HERE/zones"
V2="$HERE/../v2"

[[ "${1:-}" == "--clean" ]] && rm -rf "$RUN"
mkdir -p "$RUN/zones" "$RUN/ns"

# ---------------------------------------------------------------------------
# Diseño del árbol. Una línea por zona:
#   zona | IP (172.30.0.X) | modo | algoritmo | bits | negación | DS en el padre
# modo:   plain = sin firmar, sign = firmada, expired = firmada con fechas pasadas
# DS:     ds = DS correcto, none = sin DS, bad = DS que no coincide
# ---------------------------------------------------------------------------
DESIGN='
.              |10|sign   |ECDSAP256SHA256|    |nsec3|anchor
unsigned       |20|plain  |               |    |     |none
alpha.unsigned |30|plain  |               |    |     |none
kappa.unsigned |31|plain  |               |    |     |none
lambda.unsigned|32|plain  |               |    |     |none
mu.unsigned    |33|plain  |               |    |     |none
signed         |40|sign   |ECDSAP256SHA256|    |nsec3|ds
beta.signed    |50|sign   |ECDSAP256SHA256|    |nsec3|ds
gamma.signed   |60|plain  |               |    |     |none
delta.signed   |51|sign   |RSASHA256      |2048|nsec3|ds
epsilon.signed |52|sign   |ED25519        |    |nsec |ds
zeta.signed    |53|plain  |               |    |     |none
test           |70|sign   |ECDSAP384SHA384|    |nsec |ds
expired.test   |71|expired|ECDSAP256SHA256|    |nsec |ds
nods.test      |72|sign   |ECDSAP256SHA256|    |nsec |none
badalgo.test   |73|sign   |RSASHA1        |1024|nsec |ds
wrongds.test   |74|sign   |ECDSAP256SHA256|    |nsec |bad
'
RESOLVERS='recursive1|100|no
recursive2|200|yes'

trim() { local s="$1"; s="${s#"${s%%[![:space:]]*}"}"; echo "${s%"${s##*[![:space:]]}"}"; }
fqdn() { [[ "$1" == "." ]] && echo "." || echo "$1."; }
label() { [[ "$1" == "." ]] && echo "root" || echo "$1"; }
parent() { [[ "$1" == *.* ]] && echo "${1#*.}" || echo "."; }
depth() { [[ "$1" == "." ]] && echo 0 || awk -F. '{print NF}' <<<"$1"; }

declare -A IP MODE ALG BITS DENIAL DSPOL
ZONES=()
while IFS='|' read -r z ip mode alg bits den ds; do
  z=$(trim "$z"); [[ -z "$z" ]] && continue
  ZONES+=("$z"); IP[$z]="172.30.0.$(trim "$ip")"; MODE[$z]=$(trim "$mode")
  ALG[$z]=$(trim "$alg"); BITS[$z]=$(trim "$bits"); DENIAL[$z]=$(trim "$den"); DSPOL[$z]=$(trim "$ds")
done <<<"$DESIGN"

# ---------------------------------------------------------------------------
# 1) Llaves. root/signed/beta reutilizan las de la Actividad 3 (lab/v2), así el
#    trust anchor (KSK 8232 de la raíz) no cambia.
# ---------------------------------------------------------------------------
for z in "${ZONES[@]}"; do
  [[ "${MODE[$z]}" == plain ]] && continue
  kd="$KEYS/$(label "$z")"; mkdir -p "$kd"
  ls "$kd"/K*.key >/dev/null 2>&1 && continue
  if [[ -d "$V2/$(label "$z" | sed 's/\.signed$//')/keys" && "$z" =~ ^(\.|signed|beta\.signed)$ ]]; then
    cp "$V2/$(label "$z" | sed 's/\.signed$//')/keys/"K* "$kd/"
    echo "[keys] $z: reutilizadas de la Actividad 3"
    continue
  fi
  b=(); [[ -n "${BITS[$z]}" ]] && b=(-b "${BITS[$z]}")
  dnssec-keygen -q -K "$kd" -a "${ALG[$z]}" "${b[@]}" -f KSK "$(fqdn "$z")" >/dev/null
  dnssec-keygen -q -K "$kd" -a "${ALG[$z]}" "${b[@]}" "$(fqdn "$z")" >/dev/null
  echo "[keys] $z: KSK+ZSK ${ALG[$z]} ${BITS[$z]}"
done

# ---------------------------------------------------------------------------
# 2) Firma: de la zona más profunda a la raíz. Antes de firmar un padre se le
#    agregan los DS de sus hijos (según la política ds/none/bad).
# ---------------------------------------------------------------------------
NOW=$(date -u +%s)
ORDER=$(for z in "${ZONES[@]}"; do echo "$(depth "$z") $z"; done | sort -rn | awk '{print $2}')
for z in $ORDER; do
  in="$RUN/zones/$(label "$z").db"
  cp "$SRC/$(label "$z").db" "$in"
  for c in "${ZONES[@]}"; do
    [[ "$c" == "." || "$(parent "$c")" != "$z" ]] && continue
    case "${DSPOL[$c]}" in
      ds)  { echo "; DS de $c (generado por build.sh)"
             dnssec-dsfromkey -2 -f "$RUN/zones/$c.signed" "$c."; } >>"$in" ;;
      bad) { echo "; DS INCORRECTO de $c (digest alterado a propósito)"
             dnssec-dsfromkey -2 -f "$RUN/zones/$c.signed" "$c." |
               awk '{d=$NF; $NF=substr(d,1,length(d)-8) "DEADBEEF"; print}'; } >>"$in" ;;
    esac
  done
  [[ "${MODE[$z]}" == plain ]] && { cp "$in" "$RUN/zones/$(label "$z").signed"; echo "[zone] $z: sin firmar"; continue; }

  args=(-S -K "$KEYS/$(label "$z")" -o "$(fqdn "$z")" -N increment -f "$RUN/zones/$(label "$z").signed")
  [[ "${DENIAL[$z]}" == nsec3 ]] && args+=(-3 - -H 0)          # RFC 9276: sin sal, 0 iteraciones
  if [[ "${MODE[$z]}" == expired ]]; then
    # firmas válidas del 1 al 30 de noviembre de 2026: ya caducaron
    args+=(-P -s 20261101000000 -e 20261130000000)
  fi
  dnssec-signzone -q "${args[@]}" "$in" >/dev/null
  echo "[sign] $z: ${ALG[$z]} ${DENIAL[$z]^^} ${MODE[$z]/sign/}"
done

# ---------------------------------------------------------------------------
# 3) Trust anchor = DS de la KSK raíz (mismo que en la Actividad 3).
# ---------------------------------------------------------------------------
read -r _ _ _ tag alg dt dig < <(dnssec-dsfromkey -2 -f "$RUN/zones/root.signed" . | tr -s ' \t' ' ' | awk '{d=""; for(i=7;i<=NF;i++) d=d $i; print $1,$2,$3,$4,$5,$6,d}')
cat >"$RUN/trust-anchor.conf" <<EOF
trust-anchors {
    . static-ds $tag $alg $dt "$dig";
};
EOF
echo "[anchor] . DS $tag $alg $dt"

# ---------------------------------------------------------------------------
# 4) named.conf por servidor (un proceso named por zona, como en la Act. 2/3).
# ---------------------------------------------------------------------------
for z in "${ZONES[@]}"; do
  d="$RUN/ns/$(label "$z")"; mkdir -p "$d"
  cat >"$d/named.conf" <<EOF
// $(label "$z") -- autoritativo ${IP[$z]}
options {
    directory "$d";
    pid-file "$d/named.pid";
    session-keyfile "$d/session.key";
    listen-on { ${IP[$z]}; };
    listen-on-v6 { none; };
    recursion no;
    allow-query { any; };
    dnssec-validation no;
};
zone "$(fqdn "$z")" { type primary; file "$RUN/zones/$(label "$z").signed"; };
controls { };
EOF
done
while IFS='|' read -r r o v; do
  d="$RUN/ns/$r"; mkdir -p "$d"
  cat >"$d/named.conf" <<EOF
// $r -- recursivo 172.30.0.$o, dnssec-validation $v
options {
    directory "$d";
    pid-file "$d/named.pid";
    session-keyfile "$d/session.key";
    listen-on { 172.30.0.$o; };
    listen-on-v6 { none; };
    query-source address 172.30.0.$o;
    recursion yes;
    allow-recursion { any; };
    allow-query { any; };
    dnssec-validation $v;
$( [[ $v == yes && "${RFC9905:-1}" == 1 ]] && printf '    // RFC 9905: RSASHA1 y RSASHA1-NSEC3-SHA1 se tratan como NO soportados\n    disable-algorithms "." { RSASHA1; NSEC3RSASHA1; };' )
};
$( [[ $v == yes ]] && echo "include \"$RUN/trust-anchor.conf\";" )
zone "." { type hint; file "$RUN/root.hints"; };
controls { };
EOF
done <<<"$RESOLVERS"
printf '. 86400 IN NS ns.root.\nns.root. 86400 IN A 172.30.0.10\n' >"$RUN/root.hints"

# Tabla de servidores para lab.sh y la herramienta
{ for z in "${ZONES[@]}"; do echo "$(label "$z") ${IP[$z]}"; done
  while IFS='|' read -r r o v; do echo "$r 172.30.0.$o"; done <<<"$RESOLVERS"; } >"$RUN/servers.txt"
for d in "$RUN"/ns/*/; do named-checkconf "$d/named.conf"; done
echo "[ok] build listo en $RUN"

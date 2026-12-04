#!/usr/bin/env bash
# evidence.sh -- reúne la evidencia de la Actividad 4 en evidence/ (el laboratorio debe estar arriba).
#   punto 3: dig + delv contra recursive1 (sin validación) y recursive2 (validador)
#   punto 4: comportamiento de las 4 zonas mal configuradas bajo test.
#   punto 5/6: reporte completo de dnssec_audit.py (+ CSV, JSON, árbol DOT/PNG)
#   extra: captura pcap del tráfico de la auditoría
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; cd "$HERE"
E="$HERE/evidence"; mkdir -p "$E/dig" "$E/delv" "$E/audit"
L="./lab.sh exec"
NAMES=$(python3 -c "import json;print(' '.join(json.load(open('tool/design.json'))['objetivos']))")

echo "[3] consultas con ambos recursivos"
{ printf '%-22s %-12s %-9s %-4s %s\n' NOMBRE RECURSIVO STATUS AD RESPUESTA
for n in $NAMES; do
  for r in recursive1:172.30.0.100 recursive2:172.30.0.200; do
    out=$($L dig +dnssec +multi +time=3 +tries=1 @"${r#*:}" "$n" A || true)
    echo "$out" >"$E/dig/${n}__${r%%:*}.txt"
    st=$(grep -oP 'status: \K\w+' <<<"$out" || echo TIMEOUT)
    ad=$(grep -qP 'flags:[^;]* ad[ ;]' <<<"$out" && echo sí || echo no)
    ans=$(awk '/ANSWER SECTION/{f=1;next} /^$/{f=0} f && $4=="A"{print $5}' <<<"$out" | head -1)
    printf '%-22s %-12s %-9s %-4s %s\n' "$n" "${r%%:*}" "$st" "$ad" "${ans:--}"
  done
done; } | tee "$E/resolvers-dig.txt"

echo "[3] delv (validación con el trust anchor del laboratorio)"
for n in $NAMES; do
  $L delv -a run/trust-anchor.conf @172.30.0.200 "$n" A +rtrace >"$E/delv/$n.txt" 2>&1 || true
  printf '%-22s %s\n' "$n" "$(grep -m1 -oE '; (fully validated|unsigned answer|negative response.*|resolution failed.*|validation failed.*)' "$E/delv/$n.txt" || head -1 "$E/delv/$n.txt")"
done | tee "$E/delv-resumen.txt"

echo "[5/6] auditoría completa (con captura de tráfico)"
$L dumpcap -q -i lo -w "$E/audit/auditoria.pcapng" -f 'udp port 53 or tcp port 53' >/dev/null 2>&1 &
TS=$!; sleep 2
$L python3 tool/dnssec_audit.py audit --out "$E/audit" >/dev/null
sleep 1; $L pkill -INT -x dumpcap || true; wait $TS 2>/dev/null || true; sleep 1
command -v dot >/dev/null && dot -Tpng "$E/audit/tree.dot" -o "$E/audit/tree.png" || true
sed -n '/^1\. /,/^2\. /p' "$E/audit/report.txt" | head -n -2
grep -A3 '^10\. ' "$E/audit/report.txt" | head -1
echo "[ok] evidencia en $E"

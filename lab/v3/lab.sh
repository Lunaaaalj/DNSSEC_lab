#!/usr/bin/env bash
# lab.sh -- levanta el árbol DNS de la Actividad 4 dentro de un network namespace
# sin privilegios (unshare -rnm). No requiere sudo ni toca la red del host.
#
#   ./lab.sh up          crea el namespace, asigna las IP 172.30.0.X y arranca los named
#   ./lab.sh status      muestra qué servidores responden
#   ./lab.sh exec CMD    ejecuta CMD dentro del namespace (dig, delv, python3, tshark...)
#   ./lab.sh shell       abre una shell dentro del namespace
#   ./lab.sh restart     reconstruye (build.sh) y reinicia los named
#   ./lab.sh down        detiene todo
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
RUN="$HERE/run"
PIDF="$RUN/netns.pid"

ns_pid() { [[ -f "$PIDF" ]] && kill -0 "$(cat "$PIDF")" 2>/dev/null && cat "$PIDF"; }
in_ns() { nsenter -t "$(ns_pid)" -U -n -m --preserve-credentials --wd="$PWD" -- "$@"; }

start_named() {
  while read -r name ip; do
    in_ns named -4 -c "$RUN/ns/$name/named.conf" -L "$RUN/ns/$name/named.log"
  done <"$RUN/servers.txt"
}
stop_named() {
  for p in "$RUN"/ns/*/named.pid; do [[ -f "$p" ]] && kill "$(cat "$p")" 2>/dev/null || true; rm -f "$p"; done
  sleep 0.5
}

case "${1:-}" in
  up)
    [[ -f "$RUN/servers.txt" ]] || "$HERE/build.sh"
    if [[ -z "$(ns_pid || true)" ]]; then
      unshare -rnm sleep infinity & echo $! >"$PIDF"; sleep 0.3
      in_ns ip link set lo up
      # resolv.conf propio: por defecto dig/delv usan el recursivo validador
      printf 'nameserver 172.30.0.200\n' >"$RUN/resolv.conf"
      in_ns mount --bind "$RUN/resolv.conf" /etc/resolv.conf
      while read -r _ ip; do in_ns ip addr add "$ip/32" dev lo; done <"$RUN/servers.txt"
    fi
    stop_named; start_named; sleep 1; "$0" status ;;
  restart) "$HERE/build.sh"; "$0" up ;;
  status)
    [[ -n "$(ns_pid || true)" ]] || { echo "namespace no activo"; exit 1; }
    while read -r name ip; do
      if in_ns dig +time=1 +tries=1 +short @"$ip" . SOA >/dev/null 2>&1 || in_ns dig +time=1 +tries=1 @"$ip" version.bind CH TXT >/dev/null 2>&1; then
        printf '  %-16s %-14s OK\n' "$name" "$ip"; else printf '  %-16s %-14s CAÍDO\n' "$name" "$ip"; fi
    done <"$RUN/servers.txt" ;;
  exec) shift; in_ns "$@" ;;
  shell) in_ns "${SHELL:-bash}" ;;
  down) stop_named; [[ -n "$(ns_pid || true)" ]] && kill "$(cat "$PIDF")"; rm -f "$PIDF"; echo "laboratorio detenido" ;;
  *) sed -n '2,12p' "$0"; exit 1 ;;
esac

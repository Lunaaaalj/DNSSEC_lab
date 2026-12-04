#!/usr/bin/env python3
"""Construye la presentación final del reto DNSSEC en un solo index.html.

    python3 construir.py          # une src/, la evidencia y las fuentes en index.html
                                  # y deja la misma presentación en dist/presentacion-reto-dnssec.html
    python3 construir.py --pcap   # además vuelve a leer las capturas con tshark

Toda la evidencia sale de archivos del repositorio: lab/evidence, lab/v1, lab/v2,
las transcripciones de evidencia/act2 y, para las capturas, la salida de tshark
guardada en evidencia/capturas.json. Las salidas largas se resumen, pero cada
omisión queda marcada en pantalla; ningún dato se escribe a mano.
"""
from __future__ import annotations

import base64
import datetime as dt
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
LAB = RAIZ / 'lab'
EVL = LAB / 'evidence'
V1, V2 = LAB / 'v1', LAB / 'v2'
ACT2 = AQUI / 'evidencia' / 'act2'
CAPTURAS = AQUI / 'evidencia' / 'capturas.json'
SRC = AQUI / 'src'


def rel(ruta: Path) -> str:
    return str(Path(ruta).resolve().relative_to(RAIZ))


# ---------------------------------------------------------------- salidas de texto
MARCA = re.compile(r'^(?:\$|###) (.+)$')
BANNER = re.compile(r'^; <<>> DiG \S+ <<>> (.+)$')


def bloques(ruta: Path) -> list[tuple[str, list[str]]]:
    """Divide una salida guardada en [(comando, líneas)] por sus líneas «$ cmd» o «### cmd»."""
    out, cmd, lin = [], None, []
    for linea in Path(ruta).read_text(encoding='utf-8').splitlines():
        if linea.startswith('# ') or linea == '#':      # metadatos de una transcripción
            continue
        m = MARCA.match(linea)
        if m:
            if cmd is not None:
                out.append((cmd, lin))
            cmd, lin = m.group(1).strip(), []
        elif cmd is not None:
            lin.append(linea)
    if cmd is not None:
        out.append((cmd, lin))
    return out


def comando_real(cmd: str, lineas: list[str]) -> str:
    """El banner de dig dice qué se ejecutó de verdad (incluye opciones como +multi)."""
    for linea in lineas:
        m = BANNER.match(linea)
        if m:
            return 'dig ' + m.group(1).strip()
    return cmd


def une_parentesis(lineas: list[str]) -> list[str]:
    """Junta los registros que dig +multi o un archivo de zona parten en varias líneas."""
    out, acc = [], None
    for linea in lineas:
        if acc is not None:
            acc += ' ' + linea.strip()
            if ')' in linea:
                out.append(acc.replace('( ', '').replace(' )', '').replace('(', '').replace(')', ''))
                acc = None
            continue
        if '(' in linea and ')' not in linea and not linea.startswith(';'):
            acc = linea.rstrip()
            continue
        out.append(linea)
    if acc is not None:
        out.append(acc)
    return out


def registro(linea: str):
    t = linea.split()
    if len(t) >= 5 and t[2] == 'IN' and t[1].isdigit():
        return t[0], t[1], t[3], ' '.join(t[4:])
    return None


def une_continuaciones(lineas: list[str]) -> list[str]:
    """Une los renglones en que la terminal partió un registro largo (p. ej. la RRSIG de fig_delv)."""
    out: list[str] = []
    for linea in lineas:
        if (out and linea.strip() and not linea.startswith(';') and registro(linea) is None
                and registro(out[-1]) is not None):
            out[-1] = out[-1].rstrip() + ' ' + linea.strip()
        else:
            out.append(linea)
    return out


def busca(patron: str, texto: str, flags: int = 0) -> re.Match:
    m = re.search(patron, texto, flags)
    if m is None:
        raise SystemExit(f'no se encontró {patron!r}')
    return m


def corto(tipo: str, rdata: str) -> str:
    """Recorta firmas y llaves (base64) para que quepan en pantalla; la omisión se ve como «…»."""
    comentario = ''
    if ';' in rdata:
        rdata, comentario = rdata.split(';', 1)
        rdata = rdata.strip()
    f = rdata.split()
    if tipo == 'RRSIG' and len(f) >= 9:
        return f'{f[0]} {f[1]} {f[2]} {f[3]} … {f[6]} {f[7]} {f[8][:8]}…'
    if tipo == 'DNSKEY' and len(f) >= 4:
        s = f'{f[0]} {f[1]} {f[2]} {f[3][:8]}…'
        kid = re.search(r'key id = (\d+)', comentario)
        rol = re.match(r'\s*(KSK|ZSK)', comentario)
        if kid:
            s += f'  ; {rol.group(1) if rol else ""}; … key id = {kid.group(1)}'
        return s
    if tipo == 'DS' and len(f) >= 4:
        return f'{f[0]} {f[1]} {f[2]} {f[3][:8]}…'
    return rdata


def alinea(regs: list[tuple[str, str, str, str]]) -> list[str]:
    if not regs:
        return []
    wo = max(len(r[0]) for r in regs)
    wt = max(len(r[1]) for r in regs)
    wy = max(len(r[2]) for r in regs)
    return [f'{o:<{wo}}  {t:>{wt}} IN {y:<{wy}}  {corto(y, d)}' for o, t, y, d in regs]


def resumen_dig(lineas: list[str], edns: bool = False) -> list[dict]:
    """Encabezado, banderas y secciones con registros; lo demás se marca como omitido."""
    lineas = une_parentesis(lineas)
    tipos = []          # ('t', texto) | ('r', registro) | ('e', n)
    omitidas = 0
    for linea in lineas:
        if not linea.strip():
            continue
        r = None if linea.startswith(';') else registro(linea)
        guardar = (
            '->>HEADER<<-' in linea or linea.startswith(';; flags:')
            or (edns and linea.startswith('; EDNS:'))
            or bool(re.match(r';; (ANSWER|AUTHORITY|ADDITIONAL) SECTION:', linea))
            or r is not None
        )
        if not guardar:
            omitidas += 1
            continue
        if omitidas:
            tipos.append(('e', omitidas))
            omitidas = 0
        tipos.append(('r', r) if r else ('t', linea.strip()))
    if omitidas:
        tipos.append(('e', omitidas))
    texto_regs = iter(alinea([x for k, x in tipos if k == 'r']))
    out = []
    for k, x in tipos:
        if k == 'e':
            out.append({'e': x})
        elif k == 'r':
            out.append({'t': next(texto_regs)})
        else:
            out.append({'t': x})
    return out


def salida_delv(lineas: list[str]) -> list[dict]:
    lineas = [x for x in une_continuaciones(une_parentesis(lineas)) if x.strip()]
    regs = [registro(x) for x in lineas]
    texto = iter(alinea([r for r in regs if r]))
    return [{'t': next(texto)} if r else {'t': x.strip()} for x, r in zip(lineas, regs)]


def demo_dig(ruta: Path, i: int = 0, **kw) -> dict:
    cmd, lin = bloques(ruta)[i]
    return {'cmd': comando_real(cmd, lin), 'out': resumen_dig(lin, **kw), 'fuente': rel(ruta)}


def demo_delv(ruta: Path, i: int = 0) -> dict:
    cmd, lin = bloques(ruta)[i]
    return {'cmd': cmd, 'out': salida_delv(lin), 'fuente': rel(ruta)}


def demo_texto(ruta: Path, contiene: str) -> dict:
    for cmd, lin in bloques(ruta):
        if contiene in cmd:
            return {'cmd': cmd, 'out': [{'t': x} for x in lin if x.strip()], 'fuente': rel(ruta)}
    raise SystemExit(f'{ruta}: no hay un bloque con «{contiene}»')


def archivo(ruta: Path, desde: int = 1, hasta: int | None = None) -> dict:
    """Líneas reales de un archivo, con su número de línea."""
    lineas = Path(ruta).read_text(encoding='utf-8').splitlines()
    hasta = hasta or len(lineas)
    return {'ruta': rel(ruta), 'lineas': [[n, lineas[n - 1]] for n in range(desde, hasta + 1)]}


# ---------------------------------------------------------------- llaves y DS del árbol firmado
def llaves() -> dict:
    out = {}
    for zona, carpeta in (('.', 'root'), ('signed.', 'signed'), ('beta.signed.', 'beta')):
        d = {}
        for k in sorted((V2 / carpeta / 'keys').glob('*.key')):
            tag = int(busca(r'\+(\d{5})\.key$', k.name).group(1))
            flags = busca(r'DNSKEY (25[67])', k.read_text(encoding='utf-8')).group(1)
            d['ksk' if flags == '257' else 'zsk'] = tag
        out[zona] = d
    return out


def ds_publicados() -> dict:
    raiz = (V2 / 'root' / 'zones' / 'db.root.signed').read_text(encoding='utf-8')
    m = busca(r'^signed\.\s.*?\n\s+\d+\s+DS\s+(\d+)', raiz, re.M | re.S)
    beta = (V2 / 'beta' / 'zones' / 'dsset-beta.signed.').read_text(encoding='utf-8')
    return {'signed.': int(m.group(1)), 'beta.signed.': int(beta.split()[3])}


def linea_de(ruta: Path, patron: str) -> int:
    for n, linea in enumerate(Path(ruta).read_text(encoding='utf-8').splitlines(), 1):
        if re.search(patron, linea):
            return n
    raise SystemExit(f'{ruta}: falta {patron}')


# ---------------------------------------------------------------- capturas (tshark)
def tshark() -> str | None:
    for c in (shutil.which('tshark'), '/Applications/Wireshark.app/Contents/MacOS/tshark'):
        if c and Path(c).exists():
            return c
    return None


def corre(t: str, *args: str) -> str:
    return subprocess.run([t, *args], check=True, capture_output=True, text=True, encoding='utf-8').stdout


def info_captura(t: str, cap: Path, resolver: str) -> dict:
    filas = []
    for linea in corre(t, '-r', str(cap), '-T', 'fields', '-E', 'separator=\t',
                       '-e', 'frame.number', '-e', 'frame.time_relative', '-e', 'ip.src',
                       '-e', 'ip.dst', '-e', '_ws.col.protocol', '-e', 'frame.len',
                       '-e', '_ws.col.info').splitlines():
        n, tiempo, src, dst, proto, largo, info = linea.split('\t')
        filas.append([int(n), f'{float(tiempo):.6f}', src, dst, proto, int(largo), info])

    def filtro(f: str) -> list[int]:
        return [int(x) for x in corre(t, '-r', str(cap), '-Y', f, '-T', 'fields', '-e', 'frame.number').split()]

    f_ad = 'dns.flags.authenticated == 1'
    f_dnskey = f'dns.qry.type == 48 && dns.flags.response == 0 && ip.dst != {resolver}'
    f_resp = (f'dns.flags.response == 1 && dns.qry.name == "www.beta.signed" '
              f'&& dns.qry.type == 1 && ip.src == {resolver}')
    resp = filtro(f_resp)[0]
    arbol = []
    for linea in corre(t, '-r', str(cap), '-Y', f'frame.number=={resp}', '-O', 'dns', '-V').splitlines():
        if linea.strip():
            sangria = len(linea) - len(linea.lstrip(' '))
            arbol.append([sangria // 4, linea.strip()])
    hexa = []
    for linea in corre(t, '-r', str(cap), '-Y', f'frame.number=={resp}', '-x').splitlines():
        m = re.match(r'^([0-9a-f]{4})  ((?:[0-9a-f]{2} ){1,16})', linea)
        if m:
            hexa += [int(b, 16) for b in m.group(2).split()]
    tid = int(busca(r'Transaction ID: 0x([0-9a-f]{4})', '\n'.join(x[1] for x in arbol)).group(1), 16)
    off = next(i for i in range(len(hexa) - 1) if hexa[i] == tid >> 8 and hexa[i + 1] == tid & 0xff)
    return {
        'archivo': rel(cap), 'resolver': resolver, 'filas': filas,
        'paquetes': len(filas), 'bytes': sum(f[5] for f in filas),
        'filtros': {'ad': {'texto': f_ad, 'marcos': filtro(f_ad)},
                    'dnskey': {'texto': f_dnskey, 'marcos': filtro(f_dnskey)}},
        'respuesta': {'marco': resp, 'filtro': f_resp, 'arbol': arbol, 'bytes': hexa, 'flags_off': off + 2},
    }


def capturas() -> dict:
    t = tshark()
    if '--pcap' not in sys.argv and CAPTURAS.exists():
        return json.loads(CAPTURAS.read_text(encoding='utf-8'))
    if not t:
        if CAPTURAS.exists():
            print('tshark no está instalado: uso evidencia/capturas.json', file=sys.stderr)
            return json.loads(CAPTURAS.read_text(encoding='utf-8'))
        raise SystemExit('Hace falta tshark (Wireshark) para leer las capturas la primera vez.')
    data = {
        'tshark': corre(t, '--version').splitlines()[0],
        'dnssec': info_captura(t, EVL / 'captura_recursivo_dnssec.pcapng', '172.30.0.200'),
        'sin': info_captura(t, EVL / 'captura_recursivo_sin_dnssec.pcapng', '172.30.0.100'),
    }
    CAPTURAS.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return data


# ---------------------------------------------------------------- todo junto
def evidencia() -> dict:
    zona = V2 / 'beta' / 'zones' / 'db.beta.signed.signed'
    www = linea_de(zona, r'^www\.beta\.signed\.')
    nsec3 = linea_de(zona, r'^6PO8VKGIFHOOJEO6TONQEBH61OUUHI1N')
    k = llaves()
    ds = ds_publicados()
    caps = capturas()
    return {
        'generado': dt.date.today().isoformat(),
        'llaves': k,
        'ds': ds,
        'keytags': sorted({v for z in k.values() for v in z.values()} | {17096, 25609}),
        'delegacion': [demo_dig(ACT2 / n) for n in (
            '07_delegacion_raiz.txt', '08_delegacion_unsigned.txt',
            '09_alpha_autoritativa.txt', '10_recursivo.txt')],
        'ttl': json.loads((ACT2 / '12_ttl_cache.json').read_text(encoding='utf-8')),
        'starcke_red1': {'dnskey': demo_dig(ACT2 / '13_starcke_red1.txt', 0, edns=True),
                         'ds': demo_dig(ACT2 / '13_starcke_red1.txt', 1)},
        'starcke_red2': {'a': demo_delv(ACT2 / '19_starcke_red2_delv.txt', 0),
                         'dnskey': demo_delv(ACT2 / '19_starcke_red2_delv.txt', 1)},
        'zona_beta': archivo(zona, www, nsec3 + 7),
        'dsset_beta': archivo(V2 / 'beta' / 'zones' / 'dsset-beta.signed.'),
        'checkzone': demo_texto(EVL / 'fig_checkzone.txt', 'named-checkzone beta.signed'),
        'verify': demo_texto(EVL / 'fig_checkzone.txt', 'dnssec-verify -o beta.signed'),
        'named_rec1': archivo(V2 / 'recursive1' / 'named.conf'),
        'named_rec2': archivo(V2 / 'recursive2' / 'named.conf'),
        'ancla': archivo(V2 / 'recursive2' / 'trust-anchor.conf'),
        'named_v1': {n: archivo(V1 / n / 'named.conf') for n in ('root', 'unsigned', 'alpha', 'recursive1')},
        'delv': {'beta': demo_delv(EVL / 'fig_delv.txt', 0), 'gamma': demo_delv(EVL / 'fig_delv.txt', 1)},
        'bogus': {'q200': demo_dig(EVL / 'dig_bogus.txt', 0),
                  'q200cd': demo_dig(EVL / 'dig_bogus.txt', 1),
                  'q100': demo_dig(EVL / 'dig_bogus.txt', 2)},
        'capturas': caps,
    }


def fuentes_css() -> str:
    reglas = []
    for f in json.loads((AQUI / 'fuentes' / 'fuentes.json').read_text(encoding='utf-8')):
        datos = base64.b64encode((AQUI / 'fuentes' / f['archivo']).read_bytes()).decode()
        reglas.append(
            f"@font-face{{font-family:'{f['familia']}';font-style:{f['estilo']};"
            f"font-weight:{f['peso']};font-display:block;"
            f"src:url(data:font/woff2;base64,{datos}) format('woff2');unicode-range:{f['rango']}}}")
    return '\n'.join(reglas)


DIST = AQUI / 'dist' / 'presentacion-reto-dnssec.html'


def construir() -> None:
    ev = evidencia()
    plantilla = (SRC / 'plantilla.html').read_text(encoding='utf-8')
    css = (SRC / 'estilo.css').read_text(encoding='utf-8')
    js = '\n'.join((SRC / n).read_text(encoding='utf-8') for n in ('apps.js', 'escenas.js', 'motor.js'))
    datos = json.dumps(ev, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    html = (plantilla.replace('/*@FUENTES@*/', fuentes_css())
            .replace('/*@CSS@*/', css)
            .replace('@EVIDENCIA@', datos)
            .replace('/*@JS@*/', js.replace('</script', '<\\/script')))
    (AQUI / 'index.html').write_text(html, encoding='utf-8')
    DIST.parent.mkdir(exist_ok=True)
    DIST.write_text(html, encoding='utf-8')
    print(f'index.html · {len(html) / 1024:.0f} KB · evidencia de {ev["generado"]} · {ev["capturas"]["tshark"]}')
    print(f'standalone → {DIST.relative_to(AQUI)} (el mismo archivo con un nombre para enviar)')


if __name__ == '__main__':
    construir()

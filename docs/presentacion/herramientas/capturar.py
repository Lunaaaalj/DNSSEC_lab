#!/usr/bin/env python3
"""Captura escenas del deck con Chrome sin interfaz (modo ?estatico, sin animación).

    python3 herramientas/capturar.py                    # último paso de cada escena → capturas/
    python3 herramientas/capturar.py s04.3 s12.5        # pasos concretos
    python3 herramientas/capturar.py --todos            # cada paso de cada escena
    python3 herramientas/capturar.py --pdf deck.pdf     # además une las capturas en un PDF (ImageMagick)
    python3 herramientas/capturar.py --tam 1440x900 s12 # otra pantalla (comprueba el escalado)
"""
from __future__ import annotations

import re
import shutil
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parents[1]
INDEX = AQUI / 'index.html'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'


def pasos_por_escena() -> list[tuple[str, int]]:
    """Lee id y número de pasos de src/escenas.js sin ejecutarlo."""
    texto = (AQUI / 'src' / 'escenas.js').read_text()
    return [(m.group(1), int(m.group(2))) for m in re.finditer(r"id: '(s\d\d)'.*?pasos: (\d+)", texto, re.S)]


def capturar(hash_: str, destino: Path, ancho: int = 1600, alto: int = 900) -> Path:
    destino.mkdir(parents=True, exist_ok=True)
    salida = destino / f'{hash_}.png'
    url = f'{INDEX.as_uri()}?estatico#{hash_}'
    subprocess.run([CHROME, '--headless=new', '--hide-scrollbars', '--force-device-scale-factor=1',
                    f'--window-size={ancho},{alto}', '--virtual-time-budget=5000',
                    f'--screenshot={salida}', url], check=True, capture_output=True)
    return salida


def main() -> None:
    args = [a for a in sys.argv[1:]]
    pdf = None
    if '--pdf' in args:
        i = args.index('--pdf')
        pdf = Path(args[i + 1]).resolve()
        del args[i:i + 2]
    destino = AQUI / 'capturas'
    ancho, alto = 1600, 900
    if '--tam' in args:
        i = args.index('--tam')
        ancho, alto = map(int, args[i + 1].lower().split('x'))
        del args[i:i + 2]
    if '--salida' in args:
        i = args.index('--salida')
        destino = Path(args[i + 1]).resolve()
        del args[i:i + 2]
    if '--todos' in args:
        hashes = [f'{e}.{p}' if p else e for e, n in pasos_por_escena() for p in range(n)]
    elif args:
        hashes = args
    else:
        hashes = [f'{e}.{n - 1}' if n > 1 else e for e, n in pasos_por_escena()]
    hechas = [capturar(h, destino, ancho, alto) for h in hashes]
    for h in hechas:
        print(h)
    if pdf:
        magick = shutil.which('magick')
        if not magick:
            raise SystemExit('Para el PDF hace falta ImageMagick (magick).')
        subprocess.run([magick, *map(str, hechas), str(pdf)], check=True)
        print(pdf)


if __name__ == '__main__':
    main()

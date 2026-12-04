# Fuentes

| Familia | Archivos | Licencia | Origen |
|---|---|---|---|
| Urbanist (variable, 300–700) | `Urbanist-normal-*.woff2` | SIL Open Font License 1.1 | Google Fonts (subconjuntos latin y latin-ext) |
| Red Hat Mono (variable, 400–600; cursiva 400) | `RedHatMono-*.woff2` | SIL Open Font License 1.1 | Google Fonts (subconjuntos latin y latin-ext) |

`construir.py` las incrusta en `index.html` como `data:` para que la presentación funcione sin conexión. `fuentes.json` guarda el `unicode-range` de cada subconjunto.

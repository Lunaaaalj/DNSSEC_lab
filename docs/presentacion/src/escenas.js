/* zona·os · escenas
   Cada escena es una función de su paso p (0 … pasos-1): qué ventanas hay, qué muestra el árbol,
   dónde está la cámara y qué dice la tesis. Para editar texto, este es el archivo. */
'use strict';

/* La Actividad 4 aún no existe: con false desaparecen su escena y su capítulo. */
const INCLUIR_ACT4 = true;

const CAPITULOS = [
  { cap: 1, nombre: 'Árbol DNS', desc: 'Construimos la raíz y seguimos la delegación' },
  { cap: 2, nombre: 'Dominio real', desc: 'starcke.mx firma; el camino puede quitarlo' },
  { cap: 3, nombre: 'Firmar', desc: 'Dos llaves por zona y un DS hacia arriba' },
  { cap: 4, nombre: 'Validar', desc: 'Un resolver que rechaza la mentira' },
  { cap: 5, nombre: 'Ingeniería social', desc: 'El eslabón que DNSSEC no cubre' },
  { cap: 6, nombre: 'Actividad 4', desc: 'Pendiente' },
].filter((c) => INCLUIR_ACT4 || c.cap !== 6);

/* Zonas de la pantalla (coordenadas del escenario de 1600 × 900). */
const R = {
  foco: [318, 64, 1258, 626],
  izq: [318, 64, 640, 626],
  ancha: [318, 64, 820, 626],
  colDer: [1162, 64, 414, 626],
  mitadI: [318, 64, 617, 626],
  mitadD: [959, 64, 617, 626],
  colTxt: [318, 64, 386, 626],
};

/* ---------------------------------------------------------------- ayudas */
function marcar(out, marcas) {
  return out.map((x) => {
    if (x.t == null) return x;
    for (const [re, c] of marcas) if (re.test(x.t)) return { ...x, c };
    return x;
  });
}
const T = (d, marcas = [], extra = {}) => ({ id: d.cmd, cmd: d.cmd, out: marcar(d.out, marcas), ...extra });
/* Conserva sólo las líneas que importan y junta todo lo omitido en un marcador al final. */
function solo(d, quedan) {
  let omitidas = 0;
  const out = [];
  d.out.forEach((x) => {
    if (x.e != null) { omitidas += x.e; return; }
    if (quedan.some((re) => re.test(x.t))) out.push(x); else omitidas += 1;
  });
  if (omitidas) out.push({ e: omitidas });
  return { ...d, out };
}
const term = (id, rect, titulo, fuente, props) => ({ id, app: 'terminal', rect, titulo, fuente, props });
const nota = (id, rect, titulo, html, fuente, tipo) => ({ id, app: 'nota', rect, sinCab: true, props: { titulo, html, fuente, tipo } });
const lineasDe = (archivo) => archivo.lineas;
const desde = (p, n, x) => (p >= n ? x : undefined);

const V1 = ['root', 'unsigned', 'alpha', 'rec1'];
const V2 = ['root', 'signed', 'beta', 'gamma'];
const TODOS = ['root', 'unsigned', 'alpha', 'signed', 'beta', 'gamma', 'rec1', 'rec2'];
const L = EV.llaves;
const DSP = EV.ds;
const CAPS = EV.capturas;

/* Agrupa las líneas de la zona firmada por registro: www A, su RRSIG, el NSEC3 y su RRSIG. */
const ZB = EV.zona_beta.lineas;
const gruposZona = (() => {
  const g = [];
  ZB.forEach(([n, t]) => {
    const nuevo = !t.startsWith('\t') || /\tRRSIG\t/.test(t);
    if (nuevo || !g.length) g.push([n]); else g[g.length - 1].push(n);
  });
  return g;
})();
const conMarca = (nums, c) => nums.map((n) => [n, c]);

/* Comandos de la demostración (salida real; ver construir.py). */
const D = EV.delegacion.map((d, i) => T(d, [
  [/^ns\.unsigned\.\s.*172\.30\.0\.20$/, 'sel'],
  [/^ns\.alpha\.unsigned\.\s.*172\.30\.0\.30$/, i === 1 ? 'sel' : null],
  [/^www\.alpha\.unsigned\.\s/, 'sel'],
].filter(([, c]) => c)));
const S_DNSKEY = T(EV.starcke_red2.dnskey, [[/fully validated/, 'ok']]);
const S_A = T(EV.starcke_red2.a, [[/fully validated/, 'ok']]);
const DELV_B = T(EV.delv.beta, [[/fully validated/, 'ok']]);
const DELV_G = T(EV.delv.gamma, [[/unsigned answer/, 'ins']]);
const B200 = T(solo(EV.bogus.q200, [/HEADER/]), [[/status: SERVFAIL/, 'mal']]);
const B200CD = T(solo(EV.bogus.q200cd, [/HEADER/, /\sA\s+172\.30\.0\.66/]), [[/\sA\s+172\.30\.0\.66/, 'ins']]);
const B100 = T(solo(EV.bogus.q100, [/HEADER/, /\sA\s+172\.30\.0\.66/]), [[/\sA\s+172\.30\.0\.66/, 'mal']]);

/* La lente del bit AD: la línea tal como la escribe tshark y los bytes de las banderas de las dos
   respuestas (los mismos del panel de bytes). El segundo byte, en binario, difiere en un solo bit:
   0x20, la tercera cifra, que es AD. */
const LENTE_AD = (() => {
  const r = CAPS.dnssec.respuesta;
  const s = CAPS.sin.respuesta;
  const flags = (x) => x.arbol.find(([, t]) => t.startsWith('Flags:'))[1].split(' ')[1];
  const ad = r.arbol.find(([, t]) => /Answer authenticated/.test(t))[1].split(' = ')[0];
  const hex = (b) => b.toString(16).padStart(2, '0');
  const bin = (b, cls) => { const t = b.toString(2).padStart(8, '0'); return `${t.slice(0, 2)}<span class="${cls}">${t[2]}</span>${t[3]} ${t.slice(4)}`; };
  const fila = (x, cls) => `${hex(x.bytes[x.flags_off])} ${hex(x.bytes[x.flags_off + 1])} → ${bin(x.bytes[x.flags_off + 1], cls)}`;
  return {
    titulo: `Paquete ${r.marco} · Flags: ${flags(r)}`,
    lineas: [
      `${esc(ad).replace('..1.', '..<span class="on">1</span>.')} = Answer authenticated`,
      `con validación  ${fila(r, 'on')}`,
      `<span class="no">sin validación  ${fila(s, 'cero')}</span>`,
    ],
    fuente: `tshark · marco ${r.marco} (${CAPS.dnssec.resolver}) · marco ${s.marco} (${CAPS.sin.resolver})`,
  };
})();

/* ---------------------------------------------------------------- escenas */
const ESCENAS_TODAS = [
  {
    id: 's01', cap: 0, titulo: 'Arranque y portada', seg: 30, pasos: 2,
    lateral: false, app: 'Terminal', camara: (p) => (p === 0 ? 'arranque' : 'base'), arbol: { modo: 'fondo' }, tesis: null,
    ventanas: (p) => (p === 0
      ? [term('t-inicio', [480, 650, 640, 150], 'Terminal', '~/DNSSEC_lab', {
        cmds: [{ id: 'presentar', cmd: './presentar --reto dnssec', prompt: 'equipo@zona ~ %', out: [] }], cursor: false, fs: 18,
      })]
      : [{ id: 'portada', app: 'portada', rect: [96, 88, 1408, 748], sinCab: true }]),
    notas: [
      'Saluda: «Somos cinco; hoy presento yo, en nombre del equipo».',
      'Qué van a ver: un laboratorio DNS que construimos, firmamos y rompimos a propósito. Todo lo que aparece en pantalla es salida real del laboratorio.',
    ],
  },
  {
    id: 's02', cap: 0, titulo: 'DNS responde, pero no demuestra', seg: 60, pasos: 5,
    app: 'Diagrama', camara: 'base', arbol: { modo: 'fondo' },
    expandido: (p) => p === 4,
    tesis: (p) => (p < 4 ? 'DNS responde rápido, pero <b>no prueba quién respondió</b>.' : null),
    ventanas: (p) => (p < 4 ? [{ id: 'diagrama', app: 'diagrama', rect: R.foco, titulo: 'Cómo viaja una consulta', fuente: 'diagrama ilustrativo', props: { fase: p } }] : []),
    notas: [
      'Pregunta al salón: «¿cómo sabe su computadora que la IP que recibe es la verdadera?».',
      'DNS clásico: el resolver pregunta por el árbol y entrega la respuesta. Nadie la verifica.',
      'Si alguien en medio contesta primero con otra IP, la computadora le cree igual. El diagrama es ilustrativo.',
      'DNSSEC: la respuesta viaja firmada y el resolver sigue las firmas hasta la raíz. Si no cuadran, no responde.',
      'El recorrido: seis capítulos, de construir el árbol a romperlo, y lo que DNSSEC no puede cubrir.',
    ],
  },
  {
    id: 's03', cap: 1, titulo: 'Internet en miniatura', seg: 45, pasos: 4,
    app: 'Árbol', camara: (p) => (p < 3 ? 'v1-txt' : 'todo'), resolver: '172.30.0.100',
    arbol: (p) => ({
      modo: 'v1', ver: p < 3 ? V1 : TODOS, tenue: p < 3 ? [] : ['signed', 'beta', 'gamma', 'rec2'], datos: 'ip',
      n: p === 2 ? { root: { x: 'listen-on { 172.30.0.10; };' }, unsigned: { x: 'listen-on { 172.30.0.20; };' }, alpha: { x: 'listen-on { 172.30.0.30; };' }, rec1: { x: 'recursion yes;' } } : {},
    }),
    tesis: (p) => (p < 3 ? 'Construimos nuestra propia raíz <b>para poder romperla</b>.' : 'En la Actividad 3 el árbol crece <b>y se firma</b>.'),
    ventanas: (p) => [
      [null,
        ['Cuatro servidores BIND', '<p>Cada nodo es un proceso <code>named</code> en su propia dirección de loopback: la raíz, <b>unsigned.</b>, <b>alpha.unsigned.</b> y un resolver recursivo.</p>', 'lab/v1/*/named.conf · lab/scripts/00-ips.sh'],
        ['Cada uno conoce sólo a su hijo', '<p>La raíz delega <b>unsigned.</b>; <b>unsigned.</b> delega <b>alpha.unsigned.</b>. El recursivo no guarda zonas: sólo sabe dónde está la raíz.</p>', 'lab/v1/*/named.conf'],
      ][p],
    ].filter(Boolean).map(([t, h, f]) => nota('n-arbol', [318, 64, 386, 300], t, h, f)),
    notas: [
      'Este fondo que ha estado detrás de todo es nuestro laboratorio.',
      'Cuatro servidores BIND en una sola máquina, cada uno en su dirección.',
      'Cada servidor sólo sabe a quién delegar: nadie conoce el árbol completo.',
      'En la Actividad 3 se suman signed. (.40), beta.signed. (.50), gamma.signed. (.60) y un segundo recursivo (.200): ocho servidores, ahora con firmas.',
    ],
  },
  {
    id: 's04', cap: 1, titulo: 'Siguiendo la delegación', seg: 60, pasos: 6,
    app: 'Terminal', camara: (p) => (p < 4 ? 'v1-raiz-der' : 'v1-der-ancha'), resolver: '172.30.0.100',
    arbol: (p) => ({
      modo: 'v1', ver: p < 4 ? ['root', 'unsigned', 'alpha'] : V1, datos: 'ip',
      n: {
        root: p === 1 ? { e: 'consulta', etq: 'referencia' } : (p > 1 ? { e: 'resp' } : {}),
        unsigned: p === 2 ? { e: 'consulta', etq: 'referencia' } : (p > 2 ? { e: 'resp' } : {}),
        alpha: p === 3 ? { e: 'consulta', etq: 'aa · autoritativa' } : (p > 3 ? { e: 'resp' } : {}),
        rec1: p === 4 ? { e: 'consulta', etq: 'resuelve solo' } : (p === 5 ? { e: 'consulta', etq: 'caché · TTL 83425' } : {}),
      },
      a: { 'root-unsigned': p >= 1 ? 'activa' : '', 'unsigned-alpha': p >= 2 ? 'activa' : '' },
      flechas: p === 4 ? [['rec1', 'root'], ['rec1', 'unsigned'], ['rec1', 'alpha']] : [],
    }),
    tesis: 'Cada nivel sólo sabe <b>a quién preguntarle después</b>.',
    ventanas: (p) => [
      term('t-v1', p === 5 ? [318, 64, 560, 374] : (p === 4 ? [318, 64, 560, 626] : R.izq), 'Terminal · montserrat@kali-dnssec', 'docs/actividad2/07–10 · transcrito', { cmds: D.slice(0, Math.min(p, 4)), fs: 16, envolver: true }),
      ...(p === 5 ? [nota('n-ttl', [318, 462, 560, 228], 'La misma pregunta, 49 min 35 s después',
        `<p>El recursivo respondió desde su caché: TTL <b>${EV.ttl.repetida.ttl}</b> en lugar de <b>${EV.ttl.primera.ttl}</b> (${EV.ttl.primera.ttl} − ${EV.ttl.diferencia_s} s). No volvió a preguntarle al árbol.</p>`,
        `captura_dns.pcapng · paquete ${EV.ttl.repetida.paquete} (${EV.ttl.repetida.hora}) · tabla del reporte, Actividad 2`)] : []),
    ],
    notas: [
      'Vamos a hacer a mano lo que hace un resolver. Lo que van a ver es la salida real que guardamos en el laboratorio.',
      'A la raíz le preguntamos por unsigned.: no sabe la respuesta final, pero dice quién la sabe (referencia, sin aa).',
      'unsigned. hace lo mismo con alpha.unsigned.',
      'alpha.unsigned. responde con autoridad: bandera aa, 172.30.0.30.',
      'El recursivo hace ese recorrido completo por su cuenta: una sola pregunta, la misma respuesta.',
      'Caché: 49 minutos después el TTL bajó exactamente lo que pasó en el reloj. Eso prueba que no volvió a preguntar.',
    ],
  },
  {
    id: 's05', cap: 2, titulo: 'Un dominio real ya firma', seg: 60, pasos: 4,
    app: 'Terminal', camara: 'base', resolver: '8.8.8.8', arbol: { modo: 'fondo' },
    tesis: 'Afuera ya hay quien firma: <b>starcke.mx se valida completo</b>.',
    ventanas: (p) => [
      term('t-starcke', R.ancha, 'Terminal · jannette@kali (red 2)', 'docs/actividad2/19_delv_fully_validated.png · transcrito', { cmds: [S_DNSKEY, S_A].slice(0, Math.min(p, 2)), fs: 16, envolver: true }),
      { id: 'cadena-mx', app: 'minicadena', rect: R.colDer, titulo: 'Cadena · starcke.mx', fuente: 'delv @8.8.8.8', props: { fase: p } },
    ],
    notas: [
      'Salimos del laboratorio: starcke.mx, un dominio real. Esto lo corrí yo en mi máquina.',
      'delv pide las llaves de la zona y responde «fully validated»: la cadena desde la raíz de internet cuadra. KSK 25609 y ZSK 17096.',
      'La dirección también viene firmada, con la ZSK 17096.',
      'El DS que publica .mx es 25609: el mismo número que la KSK. Es el mismo amarre que vamos a construir nosotros.',
    ],
  },
  {
    id: 's06', cap: 2, titulo: 'El camino puede quitar las firmas', seg: 30, pasos: 3, recortable: true,
    app: 'Terminal', camara: 'base', resolver: '8.8.8.8', arbol: { modo: 'fondo' },
    tesis: 'Si alguien en medio quita las firmas, <b>un cliente que no valida ni se entera</b>.',
    ventanas: (p) => [
      term('t-red1', [318, 64, 560, 626], 'Red 1 · montserrat@kali-dnssec', 'docs/actividad2/13_Google_DNSKEY_DS_SOA.png', {
        fs: 14, envolver: true,
        cmds: [p >= 1
          ? { ...T(EV.starcke_red1.dnskey, [[/flags:/, 'sel'], [/EDNS:/, 'sel']]), out: [...marcar(EV.starcke_red1.dnskey.out, [[/flags:/, 'sel'], [/EDNS:/, 'sel']]), { nota: 'Las mismas llaves, pero <b>sin RRSIG</b>, sin bandera <b>ad</b> y con <b>udp: 512</b>.' }] }
          : T(EV.starcke_red1.dnskey)],
      }),
      term('t-red2', [902, 64, 674, 626], 'Red 2 · jannette@kali', 'docs/actividad2/19_delv_fully_validated.png', {
        fs: 14, envolver: true,
        cmds: [p >= 1
          ? { ...T(EV.starcke_red2.dnskey, [[/fully validated/, 'ok'], [/\sRRSIG\s/, 'ok']]), out: [...marcar(EV.starcke_red2.dnskey.out, [[/fully validated/, 'ok'], [/\sRRSIG\s/, 'ok']]), { nota: 'Llaves <b>con sus RRSIG</b>: la cadena se puede verificar.' }] }
          : T(EV.starcke_red2.dnskey)],
      }),
      ...(p >= 2 ? [nota('n-redes', [338, 520, 1218, 150], 'Conclusión del reporte de la Actividad 2',
        '<p>Mismo dominio y mismo resolver público, pero en la primera red las firmas no llegaron: probablemente un equipo intercepta el DNS. Un cliente que no valida no tiene forma de notarlo.</p>',
        'docs/actividad2/main.typ · Conclusions')] : []),
    ],
    notas: [
      'Misma consulta desde dos redes distintas.',
      'Red 1: llegan las llaves, pero sin firmas y sin la bandera ad. Red 2: llegan con sus RRSIG y se validan.',
      'Algo en la primera red quitó las firmas. Si tu resolver no valida, nunca te enteras.',
    ],
  },
  {
    id: 's07', cap: 3, titulo: 'Dos llaves por zona, un DS hacia arriba', seg: 60, pasos: 5,
    app: 'Árbol', camara: 'v2-txt', resolver: '172.30.0.200',
    arbol: (p) => ({
      modo: 'v2', ver: V2, datos: 'llaves',
      resalta: p === 1 ? 'zsk' : (p === 2 ? 'ksk' : null),
      ds: p >= 3, match: p === 3,
      n: { gamma: p >= 4 ? { e: 'ins', etq: 'sin DS' } : {} },
      a: { 'signed-gamma': p >= 4 ? 'ins' : '' },
    }),
    tesis: 'La confianza baja de la raíz <b>como una cadena de firmas</b>.',
    ventanas: (p) => [[
      ['Un árbol firmado', `<p>La raíz, <b>signed.</b> y <b>beta.signed.</b> se firmaron con ECDSAP256SHA256 (algoritmo 13). <b>gamma.signed.</b> se dejó sin firmar a propósito.</p>`, 'lab/v2/*/keys · lab/scripts/10-sign.sh'],
      ['La ZSK firma los registros', `<p>Cada registro lleva su firma (RRSIG) con el número de la llave que la hizo: la de <b>www.beta.signed</b> dice <span class="kt">${L['beta.signed.'].zsk}</span>, la ZSK de beta.</p>`, 'lab/v2/beta/zones/db.beta.signed.signed'],
      ['La KSK firma las llaves', '<p>La KSK firma el conjunto de llaves (DNSKEY) de su zona. Es la llave que el padre tiene que conocer.</p>', 'lab/v2/*/keys/*.key'],
      ['El DS amarra hijo y padre', `<p>El padre publica un DS: el hash de la KSK de su hijo. <span class="kt">DS ${DSP['signed.']}</span> en la raíz es la KSK de signed.; <span class="kt">DS ${DSP['beta.signed.']}</span> en signed. es la KSK de beta.</p>`, 'lab/v2/root/zones/db.root.signed · dsset-beta.signed.'],
      ['Sin DS no hay cadena', '<p>signed. no publica DS para gamma, y NSEC3 (sin sal, 0 iteraciones) demuestra que ese DS no existe. La respuesta de gamma es <b>insegura, no falsa</b>.</p>', 'lab/v2/signed/zones/db.signed.signed'],
    ][p]].map(([t, h, f]) => nota('n-llaves', [318, 64, 386, 430], t, h, f, 'alta')),
    notas: [
      'Firmamos tres zonas y dejamos una sin firmar para comparar.',
      'La llave de zona (ZSK) firma cada registro; el número de llave viaja en la firma.',
      'La llave de firma de llaves (KSK) firma el conjunto de llaves.',
      'Clave de todo: el padre publica el hash de la KSK del hijo. Los números empatan: 23779 y 4639.',
      'gamma no tiene DS: el validante la acepta como insegura, no como falsa.',
    ],
  },
  {
    id: 's08', cap: 3, titulo: 'La zona firmada por dentro', seg: 45, pasos: 4, recortable: true,
    app: 'Editor', camara: 'base', resolver: '172.30.0.200', arbol: { modo: 'fondo' },
    tesis: 'La misma zona, <b>más pruebas criptográficas</b>.',
    ventanas: (p) => [
      { id: 'ed-zona', app: 'editor', rect: R.ancha, titulo: 'Editor', fuente: EV.zona_beta.ruta, props: {
        lineas: lineasDe(EV.zona_beta), fs: 15, tab: 4,
        marcas: p === 1 ? conMarca(gruposZona[0], 'sel') : (p === 2 ? conMarca(gruposZona[1], 'sel') : (p === 3 ? conMarca([...gruposZona[2], ...(gruposZona[3] || [])], 'sel') : [])),
      } },
      term('t-check', [1162, 64, 414, 360], 'Terminal', 'lab/evidence/fig_checkzone.txt', {
        fs: 14, envolver: true,
        cmds: [T(EV.checkzone, [[/^OK$/, 'ok']]), T(solo(EV.verify, [/Zone fully signed/, /KSKs:/, /ZSKs:/]), [[/Zone fully signed/, 'ok']])].slice(0, p >= 1 ? 2 : 0),
      }),
      { id: 'ed-ds', app: 'editor', rect: [1162, 448, 414, 242], titulo: 'Editor', fuente: EV.dsset_beta.ruta, props: { lineas: lineasDe(EV.dsset_beta), fs: 14, marcas: p >= 1 ? [[1, 'sel']] : [] } },
    ],
    notas: [
      'Así queda la zona de beta después de firmarla.',
      'El registro sigue igual: www apunta a 172.30.0.50.',
      'Debajo, su firma: algoritmo 13, vigencia hasta el 22 de diciembre y la llave 40382.',
      'NSEC3: la prueba de lo que no existe. A la derecha, el DS que se sube a signed. y la verificación: OK.',
    ],
  },
  {
    id: 's09', cap: 4, titulo: 'Mismo árbol, dos políticas', seg: 30, pasos: 3, recortable: true,
    app: 'Editor', camara: 'base', resolver: '172.30.0.200', arbol: { modo: 'fondo' },
    tesis: 'Firmar no basta: <b>alguien tiene que validar</b>.',
    ventanas: (p) => {
      const linea = (a, re) => a.lineas.filter(([, t]) => re.test(t)).map(([n]) => n);
      const val1 = linea(EV.named_rec1, /dnssec-validation/);
      const val2 = linea(EV.named_rec2, /dnssec-validation|trust-anchor/);
      return [
        { id: 'ed-rec1', app: 'editor', rect: R.mitadI, titulo: 'Editor · recursive1 (.100)', fuente: EV.named_rec1.ruta, props: { lineas: lineasDe(EV.named_rec1), fs: 14, marcas: p >= 1 ? conMarca(val1, 'sel') : [], desplaza: false } },
        { id: 'ed-rec2', app: 'editor', rect: [959, 64, 617, 430], titulo: 'Editor · recursive2 (.200)', fuente: EV.named_rec2.ruta, props: { lineas: lineasDe(EV.named_rec2), fs: 14, marcas: p >= 1 ? conMarca(val2, 'sel') : [], desplaza: false } },
        { id: 'ed-ancla', app: 'editor', rect: [959, 518, 617, 172], titulo: 'Editor · ancla de confianza', fuente: EV.ancla.ruta, props: { lineas: lineasDe(EV.ancla), fs: 13.5, marcas: p >= 2 ? conMarca(EV.ancla.lineas.map(([n]) => n), 'sel') : [] } },
      ];
    },
    notas: [
      'Dos resolvers recursivos sobre el mismo árbol firmado.',
      'Una sola línea los distingue: dnssec-validation no contra yes.',
      'El que valida necesita un ancla: el DS de nuestra raíz, KSK 8232. Desde ahí verifica todo hacia abajo.',
    ],
  },
  {
    id: 's10', cap: 4, titulo: 'delv recorre la cadena', seg: 45, pasos: 3,
    app: 'Terminal', camara: 'v2-der', resolver: '172.30.0.200',
    arbol: (p) => ({
      modo: 'v2', ver: V2, datos: 'llaves',
      secuencia: p === 1 ? ['root', 'signed', 'beta'] : [],
      n: {
        root: p >= 1 ? { e: 'ok', etq: 'ancla' } : {},
        signed: p >= 1 ? { e: 'ok', etq: 'seguro' } : {},
        beta: p >= 1 ? { e: 'ok', etq: 'seguro' } : {},
        gamma: p >= 2 ? { e: 'ins', etq: 'inseguro' } : {},
      },
      a: { 'root-signed': p >= 1 ? 'ok' : '', 'signed-beta': p >= 1 ? 'ok' : '', 'signed-gamma': p >= 2 ? 'ins' : '' },
    }),
    tesis: 'Validada <b>de la raíz a la hoja</b>.',
    ventanas: (p) => [term('t-delv', R.izq, 'Terminal · recursive2 valida', EV.delv.beta.fuente, { cmds: [DELV_B, DELV_G].slice(0, p), fs: 16, envolver: true })],
    notas: [
      'delv le pide al resolver validante la respuesta y repite la verificación por su cuenta.',
      '«fully validated»: cada firma, de la raíz a www.beta.signed, cuadró.',
      'gamma: «unsigned answer». Sin DS no hay cadena, pero tampoco hay mentira.',
    ],
  },
  {
    id: 's11', cap: 4, titulo: 'El bit AD en el cable', seg: 75, pasos: 6,
    app: 'Wireshark', camara: 'base', resolver: '172.30.0.200', arbol: { modo: 'fondo' },
    tesis: 'Validar cuesta tráfico y <b>se nota en un solo bit</b>.',
    ventanas: (p) => {
      const sel = CAPS.dnssec.respuesta.marco;
      const ws = [
        { cap: 'dnssec' },
        { cap: 'dnssec', filtro: 'ad' },
        { cap: 'sin', filtro: 'ad' },
        { cap: 'dnssec', filtro: 'ad', sel, sinHex: true },
        { cap: 'dnssec', filtro: 'dnskey' },
        { cap: 'sin', filtro: 'dnskey', resumen: true },
      ][p];
      const v = [{ id: 'ws', app: 'wireshark', rect: R.foco, titulo: 'Wireshark', fuente: CAPS[ws.cap].archivo, props: ws }];
      if (p === 3) v.push({ id: 'lente-ad', app: 'lente', rect: [950, 418, 606, 196], sinCab: true, props: LENTE_AD });
      return v;
    },
    notas: [
      'Las capturas de los dos resolvers mientras respondían las mismas preguntas.',
      'Filtro: respuestas con la bandera AD. En el validante hay 5.',
      'En el que no valida: cero. Nunca afirma que algo esté verificado.',
      'Dentro del paquete: flags 0x81a0. Ese 1 es el bit AD, «Answer authenticated». En el otro resolver la misma respuesta sale con 0x8180.',
      'Para validar hay que pedir llaves: 4 consultas DNSKEY contra 1.',
      'En total: 17 paquetes y 26 % más de bytes. Ese es el costo de validar.',
    ],
  },
  {
    id: 's12', cap: 4, titulo: 'Alteramos la zona', seg: 90, pasos: 6,
    app: 'Terminal', camara: 'v2-der', resolver: (p) => (p === 3 ? '172.30.0.100' : '172.30.0.200'),
    arbol: (p) => ({
      modo: 'v2', ver: V2, datos: 'llaves',
      n: {
        root: { e: 'ok', etq: 'ancla' },
        signed: { e: 'ok', etq: 'seguro' },
        beta: p >= 2 ? { e: 'bogus', etq: 'bogus', x: p >= 5 ? 'RRSIG 40382 ≠ A .66' : 'A 172.30.0.66' } : { e: 'ok', etq: 'seguro', x: p === 1 ? 'A .66 · sin firmar' : '' },
        gamma: { e: 'ins', etq: 'inseguro' },
      },
      a: { 'root-signed': 'ok', 'signed-beta': p >= 2 ? 'rota' : 'ok', 'signed-gamma': 'ins' },
    }),
    tesis: (p) => (p < 2 ? 'Cambiamos un registro <b>sin volver a firmar</b>.' : 'El validante <b>prefiere no responder</b> a responder algo falso.'),
    ventanas: (p) => {
      const www = ZB.find(([, t]) => /^www\.beta\.signed\./.test(t))[0];
      return [
        { id: 'ed-bogus', app: 'editor', rect: [318, 64, 640, 158], titulo: 'Editor', fuente: EV.zona_beta.ruta, props: {
          lineas: ZB.filter(([n]) => n >= www && n <= www + 1), fs: 15, tab: 4, desplaza: false,
          marcas: p >= 1 ? [[www, 'mal']] : [],
          edicion: p >= 1 ? { n: www, de: '172.30.0.50', a: '172.30.0.66' } : null,
          pie: p >= 1 ? { html: 'modificado · <b>sin volver a firmar</b>', tipo: 'mal' } : null,
        } },
        term('t-200', [318, 240, 640, 250], 'recursive2 · 172.30.0.200 · valida', EV.bogus.q200.fuente, { fs: 15, envolver: true, cmds: [B200, B200CD].slice(0, p >= 4 ? 2 : (p >= 2 ? 1 : 0)) }),
        term('t-100', [318, 508, 640, 182], 'recursive1 · 172.30.0.100 · no valida', EV.bogus.q100.fuente, { fs: 15, envolver: true, cmds: p >= 3 ? [B100] : [] }),
      ];
    },
    notas: [
      'El momento de la verdad: vamos a mentir en una zona firmada.',
      'Cambiamos la IP de www de .50 a .66 directamente en el archivo, sin volver a firmar. Como haría un atacante que alcanzara el servidor.',
      'El resolver que valida: SERVFAIL. La firma 40382 no corresponde a .66 y prefiere no responder.',
      'El que no valida entrega .66 sin quejarse. Cualquier cliente detrás de él ya fue engañado.',
      'La prueba: el mismo validante con +cd (sin validar) sí entrega .66. Lo que detuvo la mentira fue la validación.',
      'Ésta es la idea de toda la presentación.',
    ],
  },
  {
    id: 's13', cap: 5, titulo: 'El eslabón humano', seg: 60, pasos: 4,
    app: 'Navegador', camara: 'base', resolver: '172.30.0.200', arbol: { modo: 'fondo' },
    tesis: 'DNSSEC garantiza que la respuesta es auténtica, <b>no que sea el sitio correcto</b>.',
    ventanas: (p) => [{ id: 'nav', app: 'navegador', rect: R.foco, titulo: 'Navegador', fuente: 'docs/actividad3.1.1 · caso sintético', props: {
      vista: p === 0 ? 'correo' : 'acceso', badge: p >= 1, lupa: p >= 2, defensa: p >= 3,
    } }],
    notas: [
      'Caso sintético de la Actividad 3.1.1: correo urgente de una «mesa de ayuda».',
      'El enlace lleva a un portal en un dominio parecido. Y está firmado: DNSSEC dice que la respuesta es auténtica.',
      'Es auténticamente el dominio del atacante: una «l» en lugar de la «i». DNSSEC no sabe cuál es el sitio correcto.',
      'La defensa está en el proceso: verificar por otro canal, MFA y un botón para reportar.',
    ],
  },
  {
    id: 's14', cap: 6, titulo: 'Actividad 4', seg: 45, pasos: 1, recortable: true,
    app: 'Archivos', camara: 'base', arbol: { modo: 'fondo' },
    tesis: 'Lo que sigue: <b>la Actividad 4</b>.',
    ventanas: () => [{ id: 'carpeta', app: 'carpeta', rect: R.ancha, titulo: 'Archivos', fuente: 'docs/actividad4', props: { ruta: '~/DNSSEC_lab/docs/actividad4/', texto: 'La Actividad 4 todavía está en preparación.' } }],
    notas: ['Pendiente: se diseña cuando exista el contenido de la Actividad 4.'],
  },
  {
    id: 's15', cap: 0, titulo: 'Lo que aprendimos', seg: 45, pasos: 4,
    app: 'Árbol', camara: 'todo', resolver: '172.30.0.200',
    arbol: (p) => ({
      modo: 'todo', ver: TODOS, datos: p === 2 ? 'llaves' : 'ip', ds: p === 2,
      n: {
        root: { e: 'ok', etq: 'ancla', x: p === 2 ? 'firma vence 22 dic' : '' },
        signed: { e: 'ok', etq: 'seguro', x: p === 2 ? 'firma vence 22 dic' : '' },
        beta: { e: 'ok', etq: 'seguro', x: p === 2 ? 'firma vence 22 dic' : '' },
        gamma: { e: 'ins', etq: 'inseguro' },
        unsigned: { e: 'ins', etq: 'inseguro' },
        alpha: { e: 'ins', etq: 'inseguro' },
        rec2: p === 1 ? { e: 'consulta', etq: 'valida' } : {},
        rec1: p === 1 ? { e: 'ins', etq: 'no valida' } : {},
      },
      a: { 'root-signed': 'ok', 'signed-beta': 'ok', 'signed-gamma': 'ins', 'root-unsigned': 'ins', 'unsigned-alpha': 'ins' },
    }),
    tesis: (p) => [
      'Confianza verificable, <b>de la raíz a la persona</b>.',
      'Firmar no basta: <b>hay que validar</b>.',
      'La cadena vale lo que su eslabón más débil: <b>DS, vigencia y re-firma</b>.',
      'DNSSEC autentica datos, <b>no intenciones</b>.',
    ][p],
    ventanas: () => [],
    notas: [
      'El laboratorio completo, con el estado de cada zona.',
      'Lección 1: firmar sin validar no protege a nadie.',
      'Lección 2: nuestras firmas vencen el 22 de diciembre y no hay re-firma automática. En producción eso se resuelve con dnssec-policy.',
      'Lección 3: DNSSEC protege los datos, no a la persona que decide hacer clic.',
    ],
  },
  {
    id: 's16', cap: 0, titulo: 'Referencias, créditos y preguntas', seg: 15, pasos: 1,
    app: 'Editor', camara: 'base', arbol: { modo: 'fondo' },
    tesis: 'Gracias. <b>¿Preguntas?</b>',
    ventanas: () => [
      { id: 'refs', app: 'lista', rect: R.ancha, titulo: 'Referencias', fuente: 'docs/actividad3/main.typ · docs/actividad3.1.1', props: {
        items: [
          'RFC 4033 · DNS Security Introduction and Requirements',
          'RFC 4035 · Protocol Modifications for the DNS Security Extensions',
          'RFC 5155 · DNS Security (DNSSEC) Hashed Authenticated Denial of Existence',
          'RFC 6605 · ECDSA for DNSSEC',
          'RFC 9276 · Guidance for NSEC3 Parameter Settings',
          'Internet Systems Consortium · BIND 9 Administrator Reference Manual',
          'NIST SP 800-115 · Technical Guide to Information Security Testing and Assessment',
          'TrustedSec · The Social-Engineer Toolkit (SET)',
        ],
      } },
      { id: 'creditos', app: 'lista', rect: [1162, 64, 414, 626], titulo: 'Equipo', fuente: '', props: {
        items: [
          'Montserrat Rodríguez Ramírez <span>A01661271</span>',
          'Jannette Cristina Flores Rodríguez <span>A01255711</span>',
          'Angel Eduardo Luna <span>A00842657</span>',
          'Carolina Sarahí Sánchez Meneses <span>A00227980</span>',
          'Elías Alejandro Corral Rodríguez <span>A01743624</span>',
        ],
        pie: 'Uso de IA: usamos Claude Code (Anthropic) para planear el laboratorio, escribir configuraciones y scripts, redactar los reportes y construir esta presentación. Las cifras se verificaron contra <code>lab/evidence/</code>.',
      } },
    ],
    notas: ['Cierra y abre preguntas. Tecla O: índice para volver a cualquier demo; N: notas.'],
  },
];

const ESCENAS = ESCENAS_TODAS.filter((e) => INCLUIR_ACT4 || e.cap !== 6);

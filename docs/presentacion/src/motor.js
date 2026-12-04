/* zona·os · motor
   Escenario fijo de 1600 × 900 escalado a la pantalla; cámara sobre el árbol del fondo;
   ventanas de vidrio por encima; barra, lateral y tesis fijos. */
'use strict';

const W = 1600;
const H = 900;
const $ = (s) => document.querySelector(s);
const stage = $('#stage');
const plano = $('#plano');
const manchas = $('#manchas');
const capaVentanas = $('#ventanas');
const lateral = $('#lateral');
const tesis = $('#tesis');
const tesisP = tesis.querySelector('p');
const notas = $('#notas');
const indice = $('#indice');
const val = (x, p) => (typeof x === 'function' ? x(p) : x);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

if (ESTATICO) document.documentElement.classList.add('estatico');
if (QUIETO) document.documentElement.classList.add('quieto');

/* ---------------------------------------------------------------- escala */
function ajustar() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(${(innerWidth - W * s) / 2}px, ${(innerHeight - H * s) / 2}px) scale(${s})`;
}
addEventListener('resize', ajustar);
ajustar();

/* ---------------------------------------------------------------- cámara
   Cada toma encuadra un rectángulo del árbol dentro de una zona de la pantalla. */
const ZONAS = {
  foco: [318, 64, 1258, 626],
  der: [982, 64, 594, 626],
  txt: [728, 64, 848, 626],
};
const RV1 = [140, 96, 820, 480];
const RV2 = [690, 96, 600, 470];
const ARBOL = [150, 100, 1260, 460];
const CAMARAS = {
  arranque: [ARBOL, [170, 84, 1260, 520]],
  'v1-txt': [RV1, 'txt'],
  'todo-txt': [[140, 96, 1300, 480], 'txt'],
  'v1-der': [RV1, 'der'],
  'v1-raiz-der': [[440, 96, 480, 470], 'der'],
  'v1-der-ancha': [[150, 96, 770, 460], [902, 64, 674, 626]],
  'v2-txt': [RV2, 'txt'],
  'v2-der': [RV2, 'der'],
  todo: [[140, 96, 1300, 480], 'foco'],
};
/* Sin toma propia ('base'), el árbol queda completo detrás de la ventana más grande:
   nunca a medias entre dos ventanas, donde sus líneas parecerían conectores. */
function tomaFondo(vs, expandido) {
  const grandes = vs.filter((v) => !v.sinCab || v.app === 'portada');
  if (!grandes.length) return [ARBOL, expandido ? [664, 64, 912, 626] : 'foco'];
  const [x, y, w, h] = grandes.map((v) => v.rect).reduce((a, b) => (b[2] * b[3] > a[2] * a[3] ? b : a));
  return [ARBOL, [x + 40, y + 64, w - 80, h - 104]];
}
function camara(c) {
  let s = 1;
  let tx = 0;
  let ty = 0;
  if (c) {
    const [[x, y, w, h], z] = c;
    const [zx, zy, zw, zh] = typeof z === 'string' ? ZONAS[z] : z;
    s = Math.min(zw / w, zh / h);
    tx = zx + (zw - w * s) / 2 - x * s;
    ty = zy + (zh - h * s) / 2 - y * s;
  }
  plano.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  manchas.style.transform = `translate(${tx * 0.06}px, ${ty * 0.06}px)`;
}

/* ---------------------------------------------------------------- ventanas */
const WM = (() => {
  const vivas = new Map();
  function crear(s) {
    const nodo = el('section', `ventana${s.sinCab ? ' sin-cab' : ''}`);
    nodo.dataset.app = s.app;
    if (!s.sinCab) nodo.innerHTML = '<header class="cab"><i></i><i></i><i></i><span class="tit"></span><span class="fte"></span></header>';
    const cuerpo = el('div', 'cuerpo');
    nodo.append(cuerpo);
    const v = { nodo, cuerpo };
    poner(v, s);
    capaVentanas.append(nodo);
    v.inst = Apps[s.app](v);
    return v;
  }
  function poner(v, s) {
    const [x, y, w, h] = s.rect;
    Object.assign(v.nodo.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    if (!s.sinCab) {
      v.nodo.querySelector('.tit').textContent = s.titulo || '';
      v.nodo.querySelector('.fte').innerHTML = s.fuente ? `<bdi>${esc(s.fuente)}</bdi>` : '';
    }
  }
  function cerrar(v) {
    if (QUIETO) { v.nodo.remove(); return; }
    v.nodo.classList.add('sale');
    setTimeout(() => v.nodo.remove(), 320);
  }
  function sincronizar(specs, animar) {
    const ids = new Set(specs.map((s) => s.id));
    for (const [id, v] of vivas) if (!ids.has(id)) { vivas.delete(id); cerrar(v); }
    specs.forEach((s, i) => {
      let v = vivas.get(s.id);
      if (!v) {
        v = crear(s);
        vivas.set(s.id, v);
        if (!QUIETO) {
          v.nodo.classList.add('entra');
          requestAnimationFrame(() => requestAnimationFrame(() => v.nodo.classList.remove('entra')));
        }
      } else poner(v, s);
      v.nodo.style.zIndex = String(10 + i);
      v.inst.actualizar(s.props || {}, animar);
    });
  }
  return { sincronizar };
})();

/* ---------------------------------------------------------------- barra, lateral y tesis */
$('#barra .logo').insertAdjacentHTML('afterbegin', ICONO.logo);
lateral.querySelector('ol').innerHTML = CAPITULOS.map((c) => `<li data-cap="${c.cap}"><span class="num">${c.cap}</span><span class="nom">${esc(c.nombre)}</span><span class="desc">${esc(c.desc)}</span></li>`).join('');
const capItems = [...lateral.querySelectorAll('li')];
let tesisActual = null;

function chrome(e, p) {
  lateral.classList.toggle('oculto', e.lateral === false);
  lateral.classList.toggle('expandido', !!val(e.expandido, p));
  capItems.forEach((li) => {
    const activo = Number(li.dataset.cap) === e.cap;
    li.classList.toggle('on', activo);
    const sub = li.querySelector('.sub');
    if (sub) sub.remove();
    if (activo) {
      const propias = ESCENAS.filter((x) => x.cap === e.cap);
      if (propias.length > 1) li.insertAdjacentHTML('beforeend', `<ul class="sub">${propias.map((x) => `<li class="${x === e ? 'actual' : ''}">${esc(x.titulo)}</li>`).join('')}</ul>`);
    }
  });
  $('#lateral .cont').textContent = `escena ${ie + 1} de ${ESCENAS.length}`;
  $('#lateral .puntos').innerHTML = Array.from({ length: e.pasos }, (_, i) => `<i class="${i <= p ? 'on' : ''}"></i>`).join('');
  $('#barra .app').textContent = val(e.app, p) || 'Escritorio';
  $('#barra .res').textContent = `resolver ${val(e.resolver, p) || '172.30.0.200'}`;
  const t = val(e.tesis, p);
  if (t === tesisActual) return;
  tesisActual = t;
  tesis.classList.toggle('oculto', !t);
  if (!t) return;
  if (QUIETO) { tesisP.innerHTML = t; return; }
  tesisP.classList.add('cambia');
  setTimeout(() => { tesisP.innerHTML = t; tesisP.classList.remove('cambia'); }, 180);
}

function reloj() {
  const h = ESTATICO ? '10:42' : new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false });
  $('#barra .hora').textContent = h;
}
reloj();
if (!ESTATICO) setInterval(reloj, 15000);

/* ---------------------------------------------------------------- navegación */
let ie = 0;
let ip = 0;
let inicio = null;

function leerHash() {
  const m = location.hash.match(/^#(s\d\d)(?:\.(\d+))?$/);
  if (!m) return null;
  const i = ESCENAS.findIndex((e) => e.id === m[1]);
  return i < 0 ? null : [i, Number(m[2] || 0)];
}

function render(animar) {
  const e = ESCENAS[ie];
  document.documentElement.dataset.escena = e.id;
  chrome(e, ip);
  const vs = val(e.ventanas, ip) || [];
  const toma = val(e.camara, ip) || 'base';
  camara(toma === 'base' ? tomaFondo(vs, !!val(e.expandido, ip)) : CAMARAS[toma]);
  Arbol.poner(val(e.arbol, ip) || { modo: 'fondo' }, animar);
  WM.sincronizar(vs, animar);
  const hash = `#${e.id}${ip ? `.${ip}` : ''}`;
  if (location.hash !== hash) history.replaceState(null, '', hash);
  $('#lector').textContent = `Escena ${ie + 1} de ${ESCENAS.length}: ${e.titulo}. ${tesisP.textContent}`;
  pintaNotas();
}

function ir(i, p, animar) {
  Anim.terminar();
  ie = Math.max(0, Math.min(ESCENAS.length - 1, i));
  ip = Math.max(0, Math.min(ESCENAS[ie].pasos - 1, p));
  render(animar);
}
function avanzar() {
  if (inicio === null) inicio = Date.now();
  if (Anim.terminar()) return;
  if (ip < ESCENAS[ie].pasos - 1) ir(ie, ip + 1, true);
  else if (ie < ESCENAS.length - 1) ir(ie + 1, 0, true);
}
function retroceder() {
  if (ip > 0) ir(ie, ip - 1, false);
  else if (ie > 0) ir(ie - 1, ESCENAS[ie - 1].pasos - 1, false);
}

/* ---------------------------------------------------------------- notas de la presentadora */
const metaAcum = (i) => ESCENAS.slice(0, i + 1).reduce((a, e) => a + e.seg, 0);
const total = ESCENAS.reduce((a, e) => a + e.seg, 0);

function htmlNotas() {
  const e = ESCENAS[ie];
  const sig = ESCENAS[ie + 1];
  const llevas = inicio === null ? 0 : (Date.now() - inicio) / 1000;
  const meta = metaAcum(ie);
  const atraso = llevas - meta;
  return `
    <header><b>${ie + 1}. ${esc(e.titulo)}</b><span>paso ${ip + 1} de ${e.pasos}${e.recortable ? ' · recortable' : ''}</span></header>
    <ol>${(e.notas || []).map((n, i) => `<li class="${i === ip ? 'on' : ''}">${n}</li>`).join('')}</ol>
    <footer>
      <span>escena ${mmss(e.seg)}</span>
      <span class="${inicio !== null && atraso > 15 ? 'tarde' : ''}">${inicio === null ? `total previsto ${mmss(total)}` : `llevas ${mmss(llevas)} · meta ${mmss(meta)}`}</span>
      <span>sigue: ${sig ? esc(sig.titulo) : 'fin'}</span>
    </footer>`;
}
let ventanaNotas = null;
function pintaNotas() {
  if (!notas.hidden) notas.innerHTML = htmlNotas();
  if (ventanaNotas && !ventanaNotas.closed) ventanaNotas.document.getElementById('notas').innerHTML = htmlNotas();
}
setInterval(pintaNotas, 1000);

function abrirPresentadora() {
  ventanaNotas = window.open('', 'zona-notas', 'popup,width=820,height=620');
  if (!ventanaNotas) return;
  const d = ventanaNotas.document;
  d.title = 'Notas · DNSSEC';
  const estilo = [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n');
  d.head.innerHTML = `<meta charset="utf-8"><style>${estilo}</style>`;
  d.body.className = 'pagina-notas';
  d.body.innerHTML = '<aside id="notas" class="sola"></aside>';
  d.addEventListener('keydown', teclas);
  pintaNotas();
}

/* ---------------------------------------------------------------- índice */
function abrirIndice() {
  indice.innerHTML = `<div class="ix-caja"><h2>Escenas</h2><ol>${ESCENAS.map((e, i) => `
    <li><button type="button" data-i="${i}" class="${i === ie ? 'on' : ''}">
      <span class="ix-n">${i + 1}</span><span class="ix-t">${esc(e.titulo)}</span>
      <span class="ix-c">${e.cap ? esc((CAPITULOS.find((c) => c.cap === e.cap) || {}).nombre || '') : ''}</span>
      <span class="ix-s">${mmss(e.seg)}${e.recortable ? ' · recortable' : ''}</span></button></li>`).join('')}</ol>
    <p class="ix-ayuda">← → ↑ ↓ para moverte · Enter para ir · Esc para cerrar</p></div>`;
  indice.hidden = false;
  indice.querySelector('button.on').focus();
}
function cerrarIndice() { indice.hidden = true; stage.focus(); }
indice.addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-i]');
  if (b) { cerrarIndice(); ir(Number(b.dataset.i), 0, true); } else if (ev.target === indice) cerrarIndice();
});

/* ---------------------------------------------------------------- teclado, clic y gestos */
function teclas(ev) {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const k = ev.key;
  if (!indice.hidden) {
    const bs = [...indice.querySelectorAll('button')];
    const i = bs.indexOf(document.activeElement);
    if (k === 'Escape' || k === 'o' || k === 'O') { ev.preventDefault(); cerrarIndice(); }
    else if (['ArrowDown', 'ArrowRight'].includes(k)) { ev.preventDefault(); bs[Math.min(bs.length - 1, i + 1)].focus(); }
    else if (['ArrowUp', 'ArrowLeft'].includes(k)) { ev.preventDefault(); bs[Math.max(0, i - 1)].focus(); }
    return;
  }
  if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(k)) { ev.preventDefault(); avanzar(); }
  else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { ev.preventDefault(); retroceder(); }
  else if (k === 'Home') { ev.preventDefault(); ir(0, 0, false); }
  else if (k === 'End') { ev.preventDefault(); ir(ESCENAS.length - 1, ESCENAS[ESCENAS.length - 1].pasos - 1, false); }
  else if (k === 'o' || k === 'O') { ev.preventDefault(); abrirIndice(); }
  else if (k === 'n' || k === 'N') { notas.hidden = !notas.hidden; pintaNotas(); }
  else if (k === 'p' || k === 'P') abrirPresentadora();
  else if (k === 'f' || k === 'F') {
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {});
  } else if (k === 'l' || k === 'L') document.documentElement.classList.toggle('ligero');
  else if (k === 't' || k === 'T') { inicio = Date.now(); pintaNotas(); }
  else if (k === 'Escape') notas.hidden = true;
}
document.addEventListener('keydown', teclas);
stage.addEventListener('click', (ev) => { if (!ev.target.closest('a, button')) avanzar(); });
let toqueX = null;
stage.addEventListener('pointerdown', (ev) => { toqueX = ev.pointerType === 'touch' ? ev.clientX : null; });
stage.addEventListener('pointerup', (ev) => {
  if (toqueX === null) return;
  const dx = ev.clientX - toqueX;
  if (Math.abs(dx) > 60) { ev.preventDefault(); if (dx < 0) avanzar(); else retroceder(); }
  toqueX = null;
});
addEventListener('hashchange', () => {
  const h = leerHash();
  if (h && (h[0] !== ie || h[1] !== ip)) ir(h[0], h[1], false);
});

/* ---------------------------------------------------------------- arranque */
Arbol.montar(plano);
const h0 = leerHash();
if (h0) { ie = h0[0]; ip = Math.min(h0[1], ESCENAS[ie].pasos - 1); }
document.fonts.ready.then(() => {
  render(!ESTATICO);
  requestAnimationFrame(() => document.documentElement.classList.add('listo'));
});

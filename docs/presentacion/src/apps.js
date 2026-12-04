/* zona·os · apps
   Cada ventana del sistema es una app: crear(ventana) → { actualizar(props, animar) }.
   Todo dato que se muestra sale de EV, la evidencia que construir.py incrusta en la página. */
'use strict';

const EV = JSON.parse(document.getElementById('evidencia').textContent);
const PARAMS = new URLSearchParams(location.search);
const ESTATICO = PARAMS.has('estatico');
const QUIETO = ESTATICO || matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEYTAGS = new Set(EV.keytags.map(String));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}
const miles = (n) => n.toLocaleString('es-MX').replace(/,/g, ' ');

/* ---------------------------------------------------------------- animaciones interrumpibles
   La tecla de avanzar termina lo que esté corriendo (tecleo, edición) antes de cambiar de paso. */
const Anim = {
  vivas: new Set(),
  registrar(fin) { this.vivas.add(fin); return fin; },
  quitar(fin) { this.vivas.delete(fin); },
  terminar() {
    let hubo = false;
    for (let vuelta = 0; this.vivas.size && vuelta < 30; vuelta++) {
      hubo = true;
      const v = [...this.vivas];
      this.vivas.clear();
      v.forEach((f) => f());
    }
    return hubo;
  },
};

function teclear(nodo, texto, alFinal) {
  if (QUIETO) { nodo.textContent = texto; if (alFinal) alFinal(); return; }
  let i = 0;
  let hecho = false;
  const ms = Math.max(14, Math.min(34, 1500 / Math.max(texto.length, 1)));
  const fin = () => {
    if (hecho) return;
    hecho = true;
    clearInterval(reloj);
    Anim.quitar(fin);
    nodo.textContent = texto;
    if (alFinal) alFinal();
  };
  const reloj = setInterval(() => { i += 1; nodo.textContent = texto.slice(0, i); if (i >= texto.length) fin(); }, ms);
  Anim.registrar(fin);
}

function espera(ms, fn) {
  if (QUIETO || ms <= 0) { fn(); return; }
  let hecho = false;
  const fin = () => { if (hecho) return; hecho = true; clearTimeout(reloj); Anim.quitar(fin); fn(); };
  const reloj = setTimeout(fin, ms);
  Anim.registrar(fin);
}

/* Secuencia de pasos (p. ej. borrar y escribir en el editor); la tecla la completa de golpe. */
function secuencia(pasos, ms, alFinal) {
  if (QUIETO) { pasos.forEach((f) => f()); if (alFinal) alFinal(); return; }
  let i = 0;
  let hecho = false;
  const fin = () => {
    if (hecho) return;
    hecho = true;
    clearInterval(reloj);
    Anim.quitar(fin);
    while (i < pasos.length) pasos[i++]();
    if (alFinal) alFinal();
  };
  const reloj = setInterval(() => { if (i < pasos.length) pasos[i++](); else fin(); }, ms);
  Anim.registrar(fin);
}

/* ---------------------------------------------------------------- iconos (trazo propio, 24 × 24) */
const trazo = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONO = {
  logo: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8z" fill="currentColor"/></svg>',
  compu: trazo('<rect x="4" y="5" width="16" height="11" rx="1.6"/><path d="M2.5 19.2h19"/>'),
  resolver: trazo('<path d="M19.4 9.2A7.6 7.6 0 0 0 5.6 7.8"/><path d="M4.6 14.8a7.6 7.6 0 0 0 13.8 1.4"/><path d="M5.2 4.4v3.6h3.6"/><path d="M18.8 19.6V16h-3.6"/>'),
  servidor: trazo('<rect x="4" y="4" width="16" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="16" height="6.5" rx="1.6"/><path d="M7.6 7.25h.01M7.6 16.75h.01"/>'),
  intruso: trazo('<circle cx="12" cy="8.4" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/><path d="M8.2 8.2h7.6"/>'),
  firma: trazo('<path d="M12 3.5 19 6.6v5c0 4.4-3 7.6-7 8.9-4-1.3-7-4.5-7-8.9v-5z"/><path d="m8.8 12.2 2.2 2.2 4.4-4.6"/>'),
  candado: trazo('<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7"/>'),
  carpeta: trazo('<path d="M3.5 7.2a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2v8.4a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'),
  correo: trazo('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4.5 7 7.5 6 7.5-6"/>'),
  telefono: trazo('<path d="M6.6 3.8h2.6l1.4 3.8-1.9 1.3a10.8 10.8 0 0 0 6.4 6.4l1.3-1.9 3.8 1.4v2.6a1.8 1.8 0 0 1-2 1.8A16.4 16.4 0 0 1 4.8 5.8a1.8 1.8 0 0 1 1.8-2z"/>'),
  filtro: trazo('<path d="M4 5.5h16l-6.2 7.2v5.6l-3.6-1.8v-3.8z"/>'),
  aviso: trazo('<path d="M12 4.2 20.6 19H3.4z"/><path d="M12 10v4.2M12 16.8h.01"/>'),
};

/* ---------------------------------------------------------------- resaltado de salidas */
function resaltaTags(t) {
  return t.replace(/\b(\d{4,5})\b/g, (m) => (KEYTAGS.has(m) ? `<span class="kt">${m}</span>` : m));
}

function lineaTerm(it) {
  if (it.e != null) return `<span class="elide">⋯ ${it.e} ${it.e === 1 ? 'línea omitida' : 'líneas omitidas'}</span>`;
  if (it.nota != null) return `<span class="tnota">${it.nota}</span>`;
  let t = esc(it.t);
  t = t.replace(/status: (SERVFAIL|NXDOMAIN)/, 'status: <span class="err">$1</span>');
  t = t.replace(/(flags: [a-z ]*?)\bad\b/, '$1<span class="okw">ad</span>');
  t = resaltaTags(t);
  if (it.t.startsWith(';') && !it.c) t = `<span class="c">${t}</span>`;
  return it.c ? `<span class="hl hl-${it.c}">${t}</span>` : `<span class="ln">${t}</span>`;
}

function lineaCodigo(t) {
  const crudo = t;
  let s = esc(crudo);
  const pos = crudo.indexOf('//');
  if (crudo.trimStart().startsWith(';') || crudo.trimStart().startsWith('//')) return `<span class="c">${s}</span>`;
  if (pos >= 0) {
    const a = esc(crudo.slice(0, pos));
    const b = esc(crudo.slice(pos));
    return `${resaltaTags(a)}<span class="c">${b}</span>`;
  }
  return resaltaTags(s);
}

/* ---------------------------------------------------------------- apps */
const Apps = {};

/* Terminal: los comandos se escriben al llegar a su paso y la salida aparece al terminar. */
Apps.terminal = (v) => {
  const caja = el('div', 'term');
  const pre = el('pre');
  caja.append(pre);
  v.cuerpo.append(caja);
  let previos = [];
  let gen = 0;
  const clave = (c) => c.id || c.cmd;
  const prompt = (c) => `<span class="pr">${esc(c.prompt || '›')}</span> `;
  const bloque = (c) => `<span class="ln">${prompt(c)}<span class="cmd">${esc(c.cmd)}</span></span>${(c.out || []).map(lineaTerm).join('')}`;
  const abajo = (suave) => {
    caja.scrollTo({ top: caja.scrollHeight, behavior: suave && !QUIETO ? 'smooth' : 'auto' });
    caja.classList.toggle('desplazado', caja.scrollHeight > caja.clientHeight + 2);
  };
  return {
    actualizar(p, animar) {
      const g = ++gen;
      pre.style.fontSize = `${p.fs || 16}px`;
      pre.classList.toggle('envuelve', !!p.envolver);
      const cmds = p.cmds || [];
      const espera0 = p.promptFinal || (cmds[0] && cmds[0].prompt) || '›';
      const cola = p.cursor === false ? '' : `<span class="ln"><span class="pr">${esc(espera0)}</span> <span class="cursor"></span></span>`;
      const n0 = previos.length;
      const extiende = animar && cmds.length === n0 + 1 && previos.every((c, i) => clave(c) === clave(cmds[i]));
      previos = cmds.slice();
      if (!extiende) {
        pre.innerHTML = cmds.map(bloque).join('') + cola;
        abajo(false);
        return;
      }
      const nuevo = cmds[n0];
      pre.innerHTML = cmds.slice(0, n0).map(bloque).join('');
      const ln = el('span', 'ln', prompt(nuevo));
      const cmd = el('span', 'cmd');
      const cur = el('span', 'cursor');
      ln.append(cmd, cur);
      pre.append(ln);
      abajo(true);
      teclear(cmd, nuevo.cmd, () => {
        if (g !== gen) return;
        cur.remove();
        espera(240, () => {
          if (g !== gen) return;
          pre.append(el('span', 'salida nueva', (nuevo.out || []).map(lineaTerm).join('') + cola));
          abajo(true);
        });
      });
    },
  };
};

/* Editor: líneas reales con su número; puede animar una edición (s12). */
Apps.editor = (v) => {
  const caja = el('div', 'editor');
  v.cuerpo.append(caja);
  let pie = null;
  let editado = false;
  let gen = 0;
  return {
    actualizar(p, animar) {
      const g = ++gen;
      caja.style.fontSize = `${p.fs || 15}px`;
      caja.style.tabSize = String(p.tab || 8);
      const marcas = new Map(p.marcas || []);
      const ed = p.edicion || null;
      caja.innerHTML = p.lineas.map(([n, t]) => {
        const texto = ed && ed.n === n ? t.replace(ed.de, ed.a) : t;
        const cls = [marcas.get(n) || '', ed && ed.n === n ? 'mod' : ''].join(' ');
        return `<div class="ed-l ${cls}" data-n="${n}"><span class="ed-n">${n}</span><span class="ed-t">${lineaCodigo(texto)}</span></div>`;
      }).join('');
      if (p.pie) {
        if (!pie) { pie = el('div', 'ed-pie'); v.cuerpo.append(pie); }
        pie.className = `ed-pie ${p.pie.tipo || ''}`;
        pie.innerHTML = p.pie.html;
      } else if (pie) { pie.remove(); pie = null; }
      caja.classList.toggle('con-pie', !!p.pie);
      const primera = caja.querySelector('.ed-l.sel, .ed-l.ok, .ed-l.mal, .ed-l.ins');
      if (primera && p.desplaza !== false) caja.scrollTop = Math.max(0, primera.offsetTop - 24);
      if (ed && animar && !editado) {
        const linea = p.lineas.find(([n]) => n === ed.n)[1];
        const nodo = caja.querySelector(`.ed-l[data-n="${ed.n}"] .ed-t`);
        let comun = 0;
        while (comun < ed.de.length && ed.de[comun] === ed.a[comun]) comun += 1;
        const antes = linea.slice(0, linea.indexOf(ed.de) + comun);
        const despues = linea.slice(linea.indexOf(ed.de) + ed.de.length);
        let medio = ed.de.slice(comun);
        const pinta = () => { nodo.innerHTML = `${esc(antes)}<span class="edit">${esc(medio)}</span><span class="caret"></span>${esc(despues)}`; };
        pinta();
        const pasos = [];
        for (let i = medio.length; i > 0; i--) pasos.push(() => { medio = medio.slice(0, -1); pinta(); });
        const nuevo = ed.a.slice(comun);
        for (let i = 1; i <= nuevo.length; i++) pasos.push(() => { medio = nuevo.slice(0, i); pinta(); });
        espera(420, () => secuencia(pasos, 150, () => { if (g === gen) nodo.innerHTML = lineaCodigo(linea.replace(ed.de, ed.a)); }));
      }
      editado = !!ed;
    },
  };
};

/* Wireshark: lista, detalle y bytes salen de tshark sobre las capturas guardadas. */
Apps.wireshark = (v) => {
  const C = EV.capturas;
  const raiz = el('div', 'ws');
  raiz.innerHTML = `
    <div class="ws-filtro"><span class="ws-ico">${ICONO.filtro}</span><span class="ws-f"></span><span class="ws-ph">Aplica un filtro de visualización…</span></div>
    <div class="ws-tabs"></div>
    <div class="ws-lista"><table><thead><tr><th>No.</th><th>Tiempo</th><th>Origen</th><th>Destino</th><th>Protocolo</th><th>Long.</th><th>Info</th></tr></thead><tbody></tbody></table>
      <p class="ws-vacio">Ningún paquete coincide con este filtro</p></div>
    <div class="ws-abajo"><div class="ws-det"></div><div class="ws-hex"></div></div>
    <div class="ws-estado"></div>
    <div class="ws-dialogo"></div>`;
  v.cuerpo.append(raiz);
  const $ = (s) => raiz.querySelector(s);
  let filtroPrevio = '';
  let gen = 0;

  function pintaDetalle(cap, sel) {
    const det = $('.ws-det');
    if (sel === 'nada') { det.innerHTML = ''; return; }
    if (!sel) { det.innerHTML = '<p class="ws-nada">Selecciona un paquete para ver su detalle</p>'; return; }
    const lineas = cap.respuesta.arbol;
    const out = [];
    let enDns = false;
    let enFlags = false;
    lineas.forEach(([nivel, t], i) => {
      const hijos = lineas[i + 1] && lineas[i + 1][0] > nivel;
      if (nivel === 0) enDns = t.startsWith('Domain Name System');
      if (nivel === 1) enFlags = t.startsWith('Flags:');
      const visible = nivel === 0 || (enDns && nivel === 1) || (enDns && enFlags && nivel === 2);
      if (!visible) return;
      const abierto = (nivel === 0 && enDns) || (nivel === 1 && enFlags);
      const ad = /Answer authenticated/.test(t);
      const cls = ad ? (/\.\.1\. \.\.\.\./.test(t) ? 'hl-ok' : 'hl-mal') : '';
      const flecha = hijos ? `<span class="tri ${abierto ? 'abierto' : ''}"></span>` : '<span class="tri vacio"></span>';
      out.push(`<div class="ws-n n${nivel} ${cls}">${flecha}${esc(t)}</div>`);
    });
    det.innerHTML = out.join('');
    const marca = det.querySelector('.hl-ok, .hl-mal');
    if (marca) det.scrollTop = Math.max(0, marca.offsetTop - det.clientHeight / 2 + 12);
  }

  function pintaBytes(cap, sel) {
    const hex = $('.ws-hex');
    if (!sel) { hex.innerHTML = ''; return; }
    const b = cap.respuesta.bytes;
    const off = cap.respuesta.flags_off;
    const filas = [];
    for (let i = 0; i < b.length; i += 16) {
      const hx = [];
      let txt = '';
      for (let j = i; j < i + 16 && j < b.length; j++) {
        const on = j === off || j === off + 1;
        hx.push(`<span class="${on ? 'on' : ''}">${b[j].toString(16).padStart(2, '0')}</span>`);
        const c = b[j] >= 32 && b[j] < 127 ? String.fromCharCode(b[j]) : '.';
        txt += on ? `<span class="on">${esc(c)}</span>` : esc(c);
      }
      filas.push(`<div class="ws-hx"><span class="off">${i.toString(16).padStart(4, '0')}</span><span class="by">${hx.join(' ')}</span><span class="as">${txt}</span></div>`);
    }
    hex.innerHTML = filas.join('');
    const on = hex.querySelector('.on');
    if (on) hex.scrollTop = Math.max(0, on.parentElement.parentElement.offsetTop - 30);
  }

  return {
    actualizar(p, animar) {
      const g = ++gen;
      const cap = C[p.cap];
      $('.ws-tabs').innerHTML = ['dnssec', 'sin'].map((k) => `<span class="ws-tab ${k === p.cap ? 'on' : ''}">${esc(C[k].archivo.split('/').pop())}</span>`).join('');
      const f = p.filtro ? cap.filtros[p.filtro] : null;
      const texto = f ? f.texto : '';
      const marcos = f ? f.marcos : cap.filas.slice(0, 8).map((x) => x[0]);
      const filas = cap.filas.filter((x) => marcos.includes(x[0]));
      $('tbody').innerHTML = filas.map((x) => `<tr class="${x[0] === p.sel ? 'sel' : ''}"><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td><td>${x[4]}</td><td>${x[5]}</td><td>${esc(x[6])}</td></tr>`).join('');
      $('.ws-vacio').hidden = filas.length > 0;
      $('.ws-lista').style.height = p.resumen ? '220px' : `${(f ? Math.max(filas.length ? 3 : 6, filas.length) : 8) * 27 + 36}px`;
      const mostrados = f ? filas.length : cap.paquetes;
      $('.ws-estado').innerHTML = `<span>Paquetes: ${cap.paquetes}</span><span>Mostrados: ${mostrados} (${(100 * mostrados / cap.paquetes).toFixed(1)} %)</span><span class="der">${esc(EV.capturas.tshark)}</span>`;
      const campo = $('.ws-f');
      const caja = $('.ws-filtro');
      $('.ws-ph').hidden = !!texto;
      caja.classList.toggle('valido', !!texto);
      if (animar && texto && texto !== filtroPrevio) {
        campo.textContent = '';
        $('.ws-ph').hidden = true;
        teclear(campo, texto, () => {});
      } else campo.textContent = texto;
      filtroPrevio = texto;
      raiz.classList.toggle('resumen', !!p.resumen);
      raiz.classList.toggle('sin-hex', !!p.sinHex);
      pintaDetalle(cap, p.resumen ? 'nada' : p.sel);
      pintaBytes(cap, p.sel);
      const dlg = $('.ws-dialogo');
      if (p.resumen) {
        const a = C.dnssec;
        const b = C.sin;
        const extra = Math.round(100 * (a.bytes - b.bytes) / b.bytes);
        dlg.innerHTML = `<h4>Estadísticas › Propiedades de la captura</h4>
          <table class="ws-props"><thead><tr><th></th><th>con validación · ${esc(a.resolver)}</th><th>sin validación · ${esc(b.resolver)}</th><th>diferencia</th></tr></thead>
          <tbody><tr><td>Paquetes</td><td>${a.paquetes}</td><td>${b.paquetes}</td><td class="delta">+${a.paquetes - b.paquetes}</td></tr>
          <tr><td>Bytes</td><td>${miles(a.bytes)}</td><td>${miles(b.bytes)}</td><td class="delta">+${extra} %</td></tr></tbody></table>
          <p>La diferencia son las consultas DNSKEY y DS que el validante hace para seguir la cadena.</p>`;
        dlg.classList.add('on');
      } else dlg.classList.remove('on');
      if (g !== gen) return;
    },
  };
};

/* Navegador: el caso sintético de la Actividad 3.1.1 (dominios .example, rotulado como simulación). */
Apps.navegador = (v) => {
  const raiz = el('div', 'nav');
  v.cuerpo.append(raiz);
  const DOMINIO = 'meridian-logistlcs.example';
  return {
    actualizar(p) {
      const url = p.vista === 'correo' ? 'https://correo.meridian.example/bandeja' : `https://portal.${DOMINIO}/acceso`;
      const badge = p.badge ? `<span class="nav-dnssec">${ICONO.firma}DNSSEC · respuesta autenticada (AD)</span>` : '';
      const correo = `
        <div class="nav-correo">
          <aside><b>Bandeja de entrada</b><span class="on">Mesa de ayuda TI</span><span>Nómina · diciembre</span><span>Recordatorio: junta del viernes</span></aside>
          <article>
            <p class="nav-de"><b>De:</b> Mesa de ayuda TI &lt;helpdesk@<span class="${p.lupa ? 'resal' : ''}">${DOMINIO}</span>&gt;</p>
            <h3>Acción requerida: tu contraseña vence en 2 horas</h3>
            <p>Hola, Sam: tu contraseña vence hoy a las 17:00. Para no perder el acceso, confírmala ahora.</p>
            <span class="nav-btn">Confirmar contraseña</span>
          </article>
        </div>`;
      const acceso = `
        <div class="nav-acceso">
          <div class="nav-tarjeta">
            <p class="nav-marca">Meridian Logistics</p>
            <h3>Portal de empleados</h3>
            <p class="nav-aviso">${ICONO.aviso}Tu contraseña vence en 2 horas</p>
            <label>Usuario<span class="nav-campo">sam.ortega</span></label>
            <label>Contraseña<span class="nav-campo punteado"></span></label>
            <span class="nav-btn ancho">Confirmar contraseña</span>
          </div>
        </div>`;
      const lupa = p.lupa ? `<div class="nav-lupa"><p>portal.meridian-logist<b>l</b>cs.example</p><p class="real">portal.meridian-logist<b>i</b>cs.example</p><span>Una «l» en lugar de la «i». El atacante registró y firmó su propio dominio: DNSSEC lo valida porque <b>es</b> auténticamente suyo.</span></div>` : '';
      const defensa = p.defensa ? `<div class="nav-defensa"><h4>Cómo se rompe el ataque</h4><p>${ICONO.telefono}Verificar por otro canal: llamar a la mesa de ayuda al número que ya conoces.</p><p>${ICONO.candado}MFA: la contraseña sola no basta.</p><p>${ICONO.correo}Un botón para reportar el correo, sin culpa para quien dio clic.</p></div>` : '';
      raiz.innerHTML = `
        <div class="nav-barra"><span class="nav-url">${p.vista === 'correo' ? '' : ICONO.candado}<span>${p.lupa ? esc(url).replace('logistlcs', 'logist<b class="impostora">l</b>cs') : esc(url)}</span></span>${badge}</div>
        <div class="nav-pagina">
          <p class="nav-sim">Simulación · caso sintético de la Actividad 3.1.1 · personas y dominios inventados</p>
          ${p.vista === 'correo' ? correo : acceso}
          ${lupa}${defensa}
        </div>`;
    },
  };
};

/* Diagrama de la escena 2: cómo viaja una consulta, sin y con DNSSEC (ilustrativo). */
Apps.diagrama = (v) => {
  const raiz = el('div', 'dg');
  raiz.innerHTML = `
    <svg class="dg-svg" viewBox="0 0 1256 580" aria-hidden="true">
      <defs><marker id="pt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>
      <path class="dg-a a0" d="M290,222 H508"/>
      <path class="dg-a a1" d="M748,222 H966"/>
      <path class="dg-a a2" d="M966,258 H748"/>
      <path class="dg-a a3" d="M508,258 H290"/>
      <path class="dg-a a4 falsa" d="M296,430 C248,414 206,376 196,312"/>
    </svg>
    <div class="dg-actor x0">${ICONO.compu}<b>Tu computadora</b><span>pregunta por un nombre</span></div>
    <div class="dg-actor x1">${ICONO.resolver}<b>Resolver</b><span>busca la respuesta por ti</span></div>
    <div class="dg-actor x2">${ICONO.servidor}<b>Servidores DNS</b><span>raíz, TLD y zona</span></div>
    <div class="dg-actor x3">${ICONO.intruso}<b>Alguien en medio</b><span>responde antes</span></div>
    <span class="dg-m m0">¿IP de www.beta.signed?</span>
    <span class="dg-m m1">pregunta por el árbol</span>
    <span class="dg-m m2">172.30.0.50</span>
    <span class="dg-m m3">172.30.0.50</span>
    <span class="dg-m m4">172.30.0.66</span>
    <span class="dg-tag t0">la acepta: nadie verifica</span>
    <span class="dg-tag t1 mal">también aceptaría la falsa</span>
    <span class="dg-tag t2 ok">${ICONO.firma}firma verificada hasta la raíz</span>
    <span class="dg-tag t3 mal">sin firma válida · SERVFAIL</span>`;
  v.cuerpo.append(raiz);
  return { actualizar(p) { raiz.dataset.fase = p.fase; } };
};

/* Lente: la línea que importa, en grande, junto a la ventana de donde sale. */
Apps.lente = (v) => {
  const raiz = el('div', 'lente');
  v.cuerpo.append(raiz);
  return {
    actualizar(p) {
      raiz.innerHTML = `<h4>${p.titulo}</h4><pre>${p.lineas.join('\n')}</pre>${p.fuente ? `<p class="fte">${esc(p.fuente)}</p>` : ''}`;
    },
  };
};

/* Tarjeta de texto sin cabecera de ventana. */
Apps.nota = (v) => {
  const raiz = el('div', 'nota');
  v.cuerpo.append(raiz);
  return {
    actualizar(p) {
      raiz.className = `nota ${p.tipo || ''}`;
      raiz.innerHTML = `${p.titulo ? `<h4>${p.titulo}</h4>` : ''}${p.html || ''}${p.fuente ? `<p class="fte">${esc(p.fuente)}</p>` : ''}`;
    },
  };
};

/* Cadena de starcke.mx (escena 5). */
Apps.minicadena = (v) => {
  const raiz = el('div', 'mini');
  v.cuerpo.append(raiz);
  return {
    actualizar(p) {
      const f = p.fase;
      const ok = f >= 1 ? '<span class="pill ok">validada</span>' : '';
      raiz.innerHTML = `
        <div class="fila tenue"><b>. raíz</b><span class="k">la raíz de internet</span></div>
        <div class="enlace tenue"></div>
        <div class="fila ${f >= 3 ? '' : 'tenue'}"><b>mx.</b><span class="k">publica <span class="kt ${f >= 3 ? 'match' : ''}">DS 25609</span></span></div>
        <div class="enlace ${f >= 3 ? 'on' : ''}"></div>
        <div class="fila ${f >= 1 ? '' : 'pendiente'}"><b>starcke.mx.</b><span class="k">${f >= 1 ? `<span class="kt ${f >= 3 ? 'match' : ''}">KSK 25609</span> · <span class="kt">ZSK 17096</span>` : 'algoritmo 13'}</span>${ok}</div>
        ${f >= 2 ? '<div class="fila hoja"><b>A 212.8.207.35</b><span class="k">RRSIG con la ZSK <span class="kt">17096</span></span><span class="pill ok">validada</span></div>' : ''}
        <p class="mini-nota">${f >= 3 ? 'El DS que publica <b>mx.</b> es el hash de la KSK de starcke.mx: <b>25609</b> en los dos lados. Fuente del DS: <code>dig @8.8.8.8 starcke.mx DS</code> (captura 13).' : 'delv valida cada firma desde la raíz real de internet.'}</p>`;
    },
  };
};

/* Portada (escena 1). */
Apps.portada = (v) => {
  const raiz = el('div', 'portada');
  raiz.innerHTML = `
    <div class="pt-titulo">
      <h1>DNSSEC</h1>
      <p class="pt-sub">La cadena de confianza en un laboratorio BIND</p>
      <p class="pt-pres">Presenta <b>Jannette Cristina Flores Rodríguez</b></p>
    </div>
    <div class="pt-cadena" aria-hidden="true">
      <div><b>. raíz</b><span>KSK ${EV.llaves['.'].ksk}</span></div>
      <i><span>DS ${EV.ds['signed.']}</span></i>
      <div><b>signed.</b><span>KSK ${EV.llaves['signed.'].ksk}</span></div>
      <i><span>DS ${EV.ds['beta.signed.']}</span></i>
      <div><b>beta.signed.</b><span>KSK ${EV.llaves['beta.signed.'].ksk}</span></div>
    </div>
    <ul class="pt-equipo">
      <li>Montserrat Rodríguez Ramírez<span>A01661271</span></li>
      <li>Jannette Cristina Flores Rodríguez<span>A01255711</span></li>
      <li>Angel Eduardo Luna<span>A00842657</span></li>
      <li>Carolina Sarahí Sánchez Meneses<span>A00227980</span></li>
      <li>Elías Alejandro Corral Rodríguez<span>A01743624</span></li>
    </ul>
    <p class="pt-pie">Prof. Mohd Anas Wajid · Aplicaciones de Criptografía y Ciberseguridad · Tecnológico de Monterrey · diciembre de 2026</p>`;
  v.cuerpo.append(raiz);
  return { actualizar() {} };
};

/* Carpeta vacía (Actividad 4). */
Apps.carpeta = (v) => {
  const raiz = el('div', 'carpeta');
  v.cuerpo.append(raiz);
  return {
    actualizar(p) {
      raiz.innerHTML = `<p class="cp-ruta">${ICONO.carpeta}<span>${esc(p.ruta)}</span></p><div class="cp-vacia">${ICONO.carpeta}<b>Esta carpeta está vacía</b><span>${esc(p.texto)}</span></div>`;
    },
  };
};

/* Referencias y créditos (escena 16). */
Apps.lista = (v) => {
  const raiz = el('div', 'lista');
  v.cuerpo.append(raiz);
  return {
    actualizar(p) {
      raiz.innerHTML = `${p.titulo ? `<h4>${p.titulo}</h4>` : ''}<ul>${p.items.map((x) => `<li>${x}</li>`).join('')}</ul>${p.pie ? `<p class="lista-pie">${p.pie}</p>` : ''}`;
    },
  };
};

/* ---------------------------------------------------------------- el árbol del fondo
   Es el mundo persistente: en fondo son siluetas completas detrás de la ventana principal; en las escenas
   de árbol y de cadena la cámara se acerca y los nodos muestran direcciones, llaves y estados. */
const Arbol = (() => {
  const L = EV.llaves;
  const N = {
    root: { x: 800, y: 150, n: '. raíz', ip: '172.30.0.10', z: '.' },
    unsigned: { x: 560, y: 330, n: 'unsigned.', ip: '172.30.0.20' },
    alpha: { x: 560, y: 510, n: 'alpha.unsigned.', ip: '172.30.0.30' },
    signed: { x: 1040, y: 330, n: 'signed.', ip: '172.30.0.40', z: 'signed.', hijo: true },
    beta: { x: 920, y: 510, n: 'beta.signed.', ip: '172.30.0.50', z: 'beta.signed.', hijo: true },
    gamma: { x: 1160, y: 510, n: 'gamma.signed.', ip: '172.30.0.60' },
    rec1: { x: 260, y: 440, n: 'recursive1', ip: '172.30.0.100', resolver: true },
    rec2: { x: 1300, y: 330, n: 'recursive2', ip: '172.30.0.200', resolver: true },
  };
  const A = [['root', 'unsigned'], ['unsigned', 'alpha'], ['root', 'signed'], ['signed', 'beta'], ['signed', 'gamma']];
  const DS = { 'root-signed': EV.ds['signed.'], 'signed-beta': EV.ds['beta.signed.'] };
  let plano;
  let capaFlechas;
  const chips = {};
  const aristas = {};
  const etiquetasDS = {};
  let flechasPrevias = '';

  const codo = (a, b) => { const ym = (a.y + b.y) / 2; return `M${a.x},${a.y} V${ym} H${b.x} V${b.y}`; };

  function montar(contenedor) {
    plano = contenedor;
    const svg = [`<svg class="arbol" viewBox="0 0 1600 900" aria-hidden="true">
      <defs><marker id="punta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="#1d4ed8"/></marker></defs>`];
    A.forEach(([a, b]) => svg.push(`<path class="arista" data-a="${a}-${b}" d="${codo(N[a], N[b])}"/>`));
    Object.entries(N).forEach(([id, n]) => svg.push(`<rect class="fantasma" data-id="${id}" x="${n.x - 103}" y="${n.y - 36}" width="206" height="72" rx="16"${n.resolver ? ' stroke-dasharray="5 5"' : ''}/>`));
    svg.push('<g class="flechas"></g></svg>');
    plano.innerHTML = svg.join('');
    capaFlechas = plano.querySelector('.flechas');
    plano.querySelectorAll('.arista').forEach((p) => { aristas[p.dataset.a] = p; });
    Object.entries(N).forEach(([id, n]) => {
      const k = n.z && L[n.z];
      const c = el('div', `nodo${n.resolver ? ' resolver' : ''}${n.hijo ? ' hijo' : ''}`, `
        <span class="etq"></span>
        <div class="n">${esc(n.n)}</div>
        <div class="s">${n.ip}</div>
        ${k ? `<div class="k"><span class="ksk">KSK ${k.ksk}</span><span class="zsk">ZSK ${k.zsk}</span></div>` : (n.resolver ? '' : '<div class="k sinfirma">sin firmar</div>')}
        <div class="x"></div>`);
      c.dataset.id = id;
      c.style.left = `${n.x}px`;
      c.style.top = `${n.y}px`;
      plano.append(c);
      chips[id] = c;
    });
    Object.entries(DS).forEach(([a, tag]) => {
      const [p, h] = a.split('-');
      const ym = (N[p].y + N[h].y) / 2;
      const e = el('span', 'ds', `DS ${tag}`);
      e.style.left = `${(N[p].x + N[h].x) / 2}px`;
      e.style.top = `${ym}px`;
      plano.append(e);
      etiquetasDS[a] = e;
    });
  }

  function flecha(a, b) {
    const p = N[a];
    const q = N[b];
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const largo = Math.hypot(dx, dy);
    const ux = dx / largo;
    const uy = dy / largo;
    /* nace y muere en el borde de cada tarjeta (≈ 212 × 80), no en su centro */
    const borde = (Math.min(110 / Math.max(Math.abs(ux), 1e-6), 42 / Math.max(Math.abs(uy), 1e-6))) + 8;
    const x1 = p.x + ux * borde;
    const y1 = p.y + uy * borde;
    const x2 = q.x - ux * (borde + 4);
    const y2 = q.y - uy * (borde + 4);
    /* la curva depende del tramo visible: las flechas cortas casi rectas, la larga (a la raíz) pasa por encima de unsigned. */
    const curva = Math.min(120, Math.hypot(x2 - x1, y2 - y1) * 0.25);
    const cx = (x1 + x2) / 2 + uy * curva;
    const cy = (y1 + y2) / 2 - ux * curva;
    return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  }

  function poner(e, animar) {
    const modo = e.modo || 'fondo';
    plano.dataset.modo = modo;
    plano.dataset.datos = e.datos || 'ip';
    plano.classList.toggle('con-ds', !!e.ds);
    plano.classList.toggle('match', !!e.match);
    plano.dataset.resalta = e.resalta || '';
    const ver = e.ver ? new Set(e.ver) : null;
    const tenue = new Set(e.tenue || []);
    const sec = e.secuencia || [];
    Object.entries(chips).forEach(([id, c]) => {
      const st = (e.n && e.n[id]) || {};
      const visible = !ver || ver.has(id) || tenue.has(id);
      c.classList.toggle('oculto', !visible);
      c.classList.toggle('tenue', tenue.has(id));
      ['consulta', 'resp', 'ok', 'ins', 'bogus'].forEach((k) => c.classList.toggle(k, st.e === k));
      const etq = c.querySelector('.etq');
      etq.textContent = st.etq || '';
      etq.className = `etq ${st.e || ''}`;
      c.querySelector('.x').textContent = st.x || '';
      const i = sec.indexOf(id);
      c.style.transitionDelay = animar && i >= 0 && !QUIETO ? `${0.35 + i * 0.45}s` : '0s';
    });
    plano.querySelectorAll('.fantasma').forEach((p) => p.classList.toggle('oculto', !!ver && !ver.has(p.dataset.id) && !tenue.has(p.dataset.id)));
    Object.entries(aristas).forEach(([a, p]) => {
      const [x, y] = a.split('-');
      const visibles = !ver || ((ver.has(x) || tenue.has(x)) && (ver.has(y) || tenue.has(y)));
      const st = (e.a && e.a[a]) || '';
      p.setAttribute('class', `arista ${st} ${visibles ? '' : 'oculta'} ${tenue.has(x) || tenue.has(y) ? 'tenue' : ''}`);
      const i = sec.indexOf(y);
      p.style.transitionDelay = animar && i >= 0 && !QUIETO ? `${0.35 + i * 0.45 - 0.2}s` : '0s';
    });
    Object.entries(etiquetasDS).forEach(([a, d]) => d.classList.toggle('roto', !!(e.a && e.a[a] === 'rota')));
    const fl = (e.flechas || []).map(([a, b]) => `${a}-${b}`).join('|');
    if (fl !== flechasPrevias) {
      capaFlechas.innerHTML = (e.flechas || []).map(([a, b], i) => `<path class="flecha ${animar && !QUIETO ? 'dibuja' : ''}" style="animation-delay:${0.25 + i * 0.5}s" d="${flecha(a, b)}" marker-end="url(#punta)"/>`).join('');
      flechasPrevias = fl;
    }
  }

  return { montar, poner };
})();

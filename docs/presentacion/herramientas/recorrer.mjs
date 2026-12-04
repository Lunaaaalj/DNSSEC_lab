#!/usr/bin/env node
/* Recorre el deck con animaciones, como en el salón: pulsa → por todos los pasos, prueba ←, O, N y Esc,
   y reporta excepciones y errores de consola. Usa Chrome por el protocolo DevTools (sin dependencias).

     node herramientas/recorrer.mjs                 # recorrido completo
     node herramientas/recorrer.mjs --capturas DIR  # además guarda capturas a media animación
     node herramientas/recorrer.mjs --archivo RUTA  # prueba otra copia (p. ej. el standalone, solo en una carpeta)

   También vigila la red: un archivo standalone no debe pedir nada fuera de sí mismo. */
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = 9333;
const i = process.argv.indexOf('--capturas');
const DIR = i > 0 ? resolve(process.argv[i + 1]) : null;
const j = process.argv.indexOf('--archivo');
const PAGINA = pathToFileURL(j > 0 ? resolve(process.argv[j + 1]) : join(AQUI, 'index.html')).href;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const perfil = mkdtempSync(join(tmpdir(), 'zona-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PUERTO}`, `--user-data-dir=${perfil}`,
  '--window-size=1600,900', '--hide-scrollbars', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });

let pestaña;
for (let k = 0; k < 60 && !pestaña; k++) {
  await espera(250);
  try { pestaña = (await (await fetch(`http://127.0.0.1:${PUERTO}/json/list`)).json()).find((t) => t.type === 'page'); } catch { /* aún arranca */ }
}
if (!pestaña) { chrome.kill(); throw new Error('Chrome no respondió'); }

const ws = new WebSocket(pestaña.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pendientes = new Map();
const errores = [];
const pedidos = [];
ws.addEventListener('message', (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pendientes.has(msg.id)) { pendientes.get(msg.id)(msg); pendientes.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') errores.push(`excepción: ${msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text}`);
  if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) errores.push(`console.${msg.params.type}: ${msg.params.args.map((a) => a.value ?? a.description).join(' ')}`);
  if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') errores.push(`log: ${msg.params.entry.text}`);
  if (msg.method === 'Network.requestWillBeSent') pedidos.push(msg.params.request.url);
});
const cdp = (method, params = {}) => new Promise((r) => { const n = ++id; pendientes.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const evalua = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, returnByValue: true })).result?.result?.value;
const tecla = async (key, code = key, keyCode = 0) => {
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode });
};
const captura = async (nombre) => {
  if (!DIR) return;
  mkdirSync(DIR, { recursive: true });
  const r = await cdp('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(DIR, `${nombre}.png`), Buffer.from(r.result.data, 'base64'));
};

await cdp('Runtime.enable');
await cdp('Log.enable');
await cdp('Page.enable');
await cdp('Network.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
await cdp('Page.navigate', { url: PAGINA });
await espera(2500);
const fuentes = await evalua('[...new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/"/g, "")))].join(", ")');

const total = await evalua('ESCENAS.reduce((a, e) => a + e.pasos, 0)');
const ultimo = await evalua('(() => { const e = ESCENAS[ESCENAS.length - 1]; return `#${e.id}${e.pasos > 1 ? "." + (e.pasos - 1) : ""}`; })()');
console.log(`pasos totales: ${total} · último: ${ultimo}`);
let visitados = 0;
let consumidas = 0;
let previo = await evalua('location.hash');
const vistos = new Set([previo]);
while (previo !== ultimo && visitados < 3 * total) {
  await tecla('ArrowRight', 'ArrowRight', 39);
  visitados += 1;
  const h = await evalua('location.hash');
  if (h === previo) consumidas += 1;
  vistos.add(h);
  if (['#s01.1', '#s04.1', '#s12.1', '#s12.2', '#s07.3', '#s11.1'].includes(h) && h !== previo) { await espera(450); await captura(`media_${h.slice(1)}`); }
  previo = h;
  await espera(1100);
}
const final = await evalua('location.hash');
console.log(`pasos distintos visitados: ${vistos.size} de ${total} · pulsaciones que terminaron una animación: ${consumidas}`);
for (let k = 0; k < 4; k++) { await tecla('ArrowLeft', 'ArrowLeft', 37); await espera(250); }
const trasAtras = await evalua('location.hash');
await tecla('o', 'KeyO', 79); await espera(300);
const indiceAbierto = await evalua('!document.querySelector("#indice").hidden');
await tecla('Escape', 'Escape', 27); await espera(200);
await tecla('n', 'KeyN', 78); await espera(300);
const notasAbiertas = await evalua('!document.querySelector("#notas").hidden');
await captura('notas');
await tecla('n', 'KeyN', 78);
await tecla('p', 'KeyP', 80); await espera(600);
const presentadora = await evalua('ventanaNotas && !ventanaNotas.closed ? ventanaNotas.document.body.innerText.trim().split("\\n")[0] : "no abrió"');
await evalua('ventanaNotas && ventanaNotas.close()');
await cdp('Page.navigate', { url: `${PAGINA}#s12.4` });
await espera(1500);
const salto = await evalua('location.hash + " · " + document.querySelectorAll(".ventana").length + " ventanas"');

console.log(`avances: ${visitados} · final: ${final} · tras 4 ← : ${trasAtras} · índice: ${indiceAbierto} · notas: ${notasAbiertas} · salto directo: ${salto}`);
const base = PAGINA.split('#')[0];
const externos = [...new Set(pedidos.filter((u) => !u.startsWith('data:') && u.split(/[?#]/)[0] !== base))];
console.log(`archivo: ${decodeURIComponent(base.replace('file://', ''))}`);
console.log(`fuentes cargadas: ${fuentes || 'ninguna'} · ventana de la presentadora: ${presentadora}`);
console.log(externos.length ? `PIDE ARCHIVOS FUERA DE SÍ MISMO (${externos.length}):\n${externos.join('\n')}` : 'red: 0 peticiones fuera del propio archivo');
console.log(errores.length ? `ERRORES (${errores.length}):\n${[...new Set(errores)].join('\n')}` : 'sin errores ni advertencias en consola');
ws.close();
chrome.kill();

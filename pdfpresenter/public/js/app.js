// Consola del presentador: arranque, proyector, modo rendimiento, atajos y arrastrar un PDF a la ventana.
import { createStore } from './store.js';
import { hydrateIcons } from './icons.js';
import { createPresenter } from './presenter.js';
import { QUALITIES, qualityOf, setQuality } from '../shared/model.js';

const $ = (id) => document.getElementById(id);
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  let value;
  for (const [k, v] of Object.entries(props ?? {})) {
    if (k === 'class') e.className = v;
    else if (k === 'value') value = v;
    else if (k === 'style' && typeof v === 'object') for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) e.style.setProperty(sk, sv); else e.style[sk] = sv; } // las variables CSS (--c) necesitan setProperty
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...kids.flat(Infinity).filter(x => x != null && x !== false));
  if (value !== undefined) e.value = value;
  return e;
}
let toastTimer;
function toast(msg) {
  $('toast').textContent = msg; $('toast').classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2800);
}

const store = await createStore('presenter');
store.db.settings ??= {};
setQuality(store.db.settings, qualityOf(store.db.settings)); // por defecto: modo rendimiento
hydrateIcons();

// ---------- Proyector ----------
let projWin = null;
function openProjector() {
  projWin = window.open(new URL('output.html', location.href).href, 'pdfpresenter-proyector', 'width=960,height=540');
  if (!projWin) return toast('El navegador bloqueó la ventana: permite las ventanas emergentes y vuelve a pulsar');
  twoScreens().then(sc => {
    if (sc) { moveTo(projWin, sc.other); toast('Proyector colocado en la otra pantalla. Pulsa F en él para pantalla completa'); }
    else toast('Lleva esa ventana al proyector y pulsa F (o doble clic) para pantalla completa');
  });
}
// Con dos pantallas, Chrome y Edge dejan colocar las ventanas (piden permiso una sola vez). Si no, se arrastran a mano.
async function twoScreens() {
  if (!('getScreenDetails' in window) || !window.screen?.isExtended) return null;
  try {
    const d = await window.getScreenDetails();
    if (d.screens.length < 2) return null;
    return { here: d.currentScreen, other: d.screens.find(sc => sc !== d.currentScreen) ?? d.screens[1], all: d.screens };
  } catch { return null; }
}
const moveTo = (w, sc) => { if (!w || !sc) return; try { w.moveTo(sc.availLeft, sc.availTop); w.resizeTo(sc.availWidth, sc.availHeight); } catch { /* no permitido */ } };
async function swapScreens() {
  if (!projWin || projWin.closed) return toast('Primero abre el proyector');
  const sc = await twoScreens();
  if (!sc) return toast('No veo una segunda pantalla (o el navegador no deja mover ventanas). Arrastra el proyector; en Windows: tecla Windows + Mayús + flecha');
  const now = sc.all.find(x => projWin.screenX >= x.left - 1 && projWin.screenX < x.left + x.width) ?? sc.here;
  moveTo(projWin, sc.all.find(x => x !== now) ?? now);
  toast('Proyector movido a la otra pantalla');
}
const hasProjector = () => (store.clients?.output ?? 0) > 0;
function renderClients() {
  const open = hasProjector();
  $('btnProjector').classList.toggle('open', open);
  $('projLabel').textContent = open ? 'Proyector abierto' : 'Abrir proyector';
  $('btnProjector').title = open ? 'El proyector está conectado. Clic para abrir otra ventana.' : 'Abre la ventana que se muestra en el proyector';
}
$('btnProjector').onclick = openProjector;

// ---------- Calidad de imagen (modo rendimiento, 1080p o 2K) ----------
function renderPerf() {
  const q = QUALITIES.find(x => x.id === qualityOf(store.db.settings));
  document.body.classList.toggle('perf', q.id === 'perf');
  $('btnPerf').classList.toggle('on', q.id === 'perf');
  $('perfLabel').textContent = q.id === 'perf' ? 'Modo rendimiento (720p)' : `Calidad ${q.name.toLowerCase()} (${q.res})`;
  $('btnPerf').title = `Calidad de imagen: ${q.name}, ${q.size}. Clic para cambiarla.`;
}
function showQuality() {
  const d = $('dlg'), cur = qualityOf(store.db.settings);
  const pick = (id) => {
    setQuality(store.db.settings, id); store.saveDb(); renderPerf(); d.close();
    const q = QUALITIES.find(x => x.id === id);
    toast(`Calidad ${q.name.toLowerCase()} (${q.size}). Se usa en los PDF que abras desde ahora; para mejorar uno ya guardado, ábrelo otra vez.`);
  };
  d.replaceChildren(h('div', { class: 'in' },
    h('h2', {}, 'Calidad de imagen'),
    h('p', { class: 'muted' }, 'Elige qué tan nítidas se preparan las páginas. Si no sabes cuál, deja «Rendimiento».'),
    h('div', { class: 'qlist' }, QUALITIES.map(q => h('button', { class: 'qopt' + (q.id === cur ? ' on' : ''), onclick: () => pick(q.id) },
      h('span', { class: 'qres' }, q.res),
      h('span', { class: 'qtxt' }, h('b', {}, q.name, q.id === 'perf' ? h('em', {}, 'Recomendado') : null), h('small', {}, q.desc), h('small', { class: 'qsize' }, `Páginas de hasta ${q.size}`))))),
    h('p', { class: 'muted small' }, `Esta pantalla mide ${Math.round(screen.width * devicePixelRatio)}×${Math.round(screen.height * devicePixelRatio)}. La que importa es la del proyector o televisor.`),
    h('div', { class: 'row' }, h('button', { onclick: () => d.close() }, 'Cerrar'))));
  d.showModal();
}
$('btnPerf').onclick = showQuality;

// ---------- Atajos ----------
const KEYS = [['→  Espacio  Av Pág', 'Página siguiente'], ['←  Re Pág', 'Página anterior'], ['Inicio / Fin', 'Primera / última página'], ['Enter', 'Empezar a proyectar'],
  ['G', 'Ir a una página'], ['D', 'Ver todas las páginas'], ['B', 'Pantalla en negro'], ['L', 'Puntero láser'], ['H', 'Resaltador y lápiz'],
  ['1 – 7', 'Elegir color de resaltador o lápiz'], ['E  o  0', 'Borrador'], ['Ctrl+Z / Ctrl+Y', 'Deshacer / rehacer'], ['Z', 'Lupa (arrastra un recuadro)'],
  ['U', 'Quitar la lupa'], ['P', 'Iniciar o pausar el cronómetro'], ['R', 'Reiniciar el cronómetro'], ['T', 'Duración prevista'], ['S', 'Intercambiar pantallas'],
  ['Esc', 'Cerrar, soltar la herramienta o terminar'], ['F (en el proyector)', 'Pantalla completa']];
function showKeys() {
  const d = $('dlg');
  d.replaceChildren(h('div', { class: 'in' }, h('h2', {}, 'Atajos de teclado'),
    h('div', { class: 'keys' }, KEYS.map(([k, t]) => [h('kbd', {}, k), h('span', {}, t)])),
    h('div', { class: 'row' }, h('button', { class: 'primary', onclick: () => d.close() }, 'Entendido'))));
  d.showModal();
}
$('btnKeys').onclick = showKeys;

// ---------- Consola ----------
const presenter = createPresenter({ store, root: $('app'), h, toast, openProjector, swapScreens, hasProjector });
addEventListener('keydown', (e) => {
  if ($('dlg').open) return;
  if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { showKeys(); return e.preventDefault(); }
  if (presenter.onKey(e)) e.preventDefault();
});
// Arrastrar un PDF a cualquier parte de la ventana
addEventListener('dragover', (e) => { if ([...(e.dataTransfer?.items ?? [])].some(i => i.kind === 'file')) e.preventDefault(); });
addEventListener('drop', (e) => {
  const f = [...(e.dataTransfer?.files ?? [])].find(x => /\.pdf$/i.test(x.name) || x.type === 'application/pdf');
  if (!e.dataTransfer?.files?.length) return;
  e.preventDefault();
  if (f) presenter.importFile(f); else toast('Eso no es un PDF');
});

store.on((what) => {
  if (what === 'clients') renderClients();
  else if (what === 'db') renderPerf();
  else if (what === 'online') { $('status').hidden = store.online; $('status').textContent = 'Sin conexión con el servidor'; $('status').className = 'chip bad'; }
});
renderClients(); renderPerf();
store.pruneLocalPdfs();

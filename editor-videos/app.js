'use strict';
/* Editor de videos verticales — PWA de código propio.
 * Un PROYECTO es una secuencia de clips (gancho → cuerpo → showcase) con textos, zonas tapadas y una canción
 * cuyo drop cae al empezar el showcase. «Multiplicar» genera muchos videos combinando los clips de cada parte
 * sin repetir combinaciones. Todo se procesa en el teléfono (canvas + Web Audio + MediaRecorder + IndexedDB). */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const W = 720, H = 1280;
const cv = $('#cv'), cx = cv.getContext('2d');

/* ---------- utilidades ---------- */
const fmt = (n) => (Number.isFinite(n) ? n : 0).toFixed(1);
const reloj = (n) => { n = Math.max(0, Number.isFinite(n) ? n : 0); return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(Math.floor(n % 60)).padStart(2, '0')}`; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let _espejo = null;
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); _espejo?.(); } catch (e) { /* lleno o bloqueado */ } };
const leer = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? def; } catch (e) { return def; } };
const nuevoId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ahora = () => Date.now();
const esperarMs = (ms) => new Promise((r) => setTimeout(r, ms));
const PARTES = ['gancho', 'cuerpo', 'showcase'];
const NOMBRE_PARTE = { gancho: 'Gancho', cuerpo: 'Cuerpo', showcase: 'Showcase' };
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const mezclar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const CFG = Object.assign({
  ortBase: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/',
  modeloUrl: 'https://huggingface.co/aaatmy/uvr-mdx-net-onnx/resolve/main/Kim_Vocal_2.onnx',
}, leer('ev_cfg', {}));

/* Fuentes: las del sistema y las libres de la carpeta fuentes/ (ver fuentes/LICENCIAS.md). El último recurso son los emojis del sistema (Apple en el iPhone). */
const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
/* Emojis estilo iOS en todos los equipos: imágenes de emoji-datasource-apple (64 px) desde la CDN jsDelivr.
 * Solo se bajan los emojis que se usan; el service worker los guarda para usarlos sin conexión.
 * Si una imagen no carga, ese emoji se dibuja con la fuente del sistema. */
const EMO_CDN = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@16.0.0/img/apple/64/';
const EMO_ESC = 1.08, EMO_AV = 1.18; // tamaño dibujado y avance de cada emoji, en veces el tamaño de la letra
const EMO = new Map(); // emoji → { img, listo, fallo }
const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('es', { granularity: 'grapheme' }) : null;
const ES_PICTO = /\p{Extended_Pictographic}|\p{Regional_Indicator}|⃣/u;
const ES_GRAFICO = /\p{Emoji_Presentation}|️|⃣|‍|\p{Emoji_Modifier}|\p{Regional_Indicator}/u;
const grafemas = (s) => (SEG ? Array.from(SEG.segment(s), (x) => x.segment) : Array.from(s));
const esEmoji = (g) => ES_PICTO.test(g) && ES_GRAFICO.test(g);
function nombresEmoji(g) { // nombres posibles del archivo: con FE0F, sin FE0F y con FE0F añadido
  const cps = Array.from(g, (c) => c.codePointAt(0).toString(16).padStart(4, '0'));
  return [...new Set([cps.join('-'), cps.filter((c) => c !== 'fe0f').join('-'), cps.length === 1 ? cps[0] + '-fe0f' : ''].filter(Boolean))];
}
const urlEmoji = (g, i = 0) => EMO_CDN + nombresEmoji(g)[i] + '.png';
function imgEmoji(g) {
  let e = EMO.get(g); if (e) return e;
  const nombres = nombresEmoji(g), img = new Image(); let i = 0;
  e = { img, listo: false, fallo: false }; EMO.set(g, e);
  img.crossOrigin = 'anonymous'; img.decoding = 'async'; // CORS: el canvas no queda «contaminado» y se puede exportar
  img.onload = () => { e.listo = true; };
  img.onerror = () => { if (++i < nombres.length) img.src = EMO_CDN + nombres[i] + '.png'; else e.fallo = true; };
  img.src = EMO_CDN + nombres[0] + '.png';
  return e;
}
function trozosTexto(s) { // separa el texto en tramos de letras y emojis sueltos
  const out = []; let buf = '';
  for (const g of grafemas(s)) { if (esEmoji(g)) { if (buf) out.push({ t: buf }); buf = ''; out.push({ t: g, emo: true }); } else buf += g; }
  if (buf) out.push({ t: buf });
  return out;
}
const tamLetra = () => parseFloat((/([\d.]+)px/.exec(cx.font) || [0, 40])[1]);
/** Ancho de un texto con emojis (los emojis miden lo que su imagen, no lo que la fuente del sistema). */
function anchoTexto(s) {
  if (!ES_PICTO.test(s)) return cx.measureText(s).width;
  const k = tamLetra(); let w = 0;
  for (const r of trozosTexto(s)) w += r.emo && !imgEmoji(r.t).fallo ? k * EMO_AV : cx.measureText(r.t).width;
  return w;
}
/** fillText/strokeText que pinta los emojis con sus imágenes. Respeta textAlign y textBaseline. */
function textoConEmojis(s, x, y, modo = 'fill', conEmojis = true) {
  const letra = (t, px) => (modo === 'stroke' ? cx.strokeText(t, px, y) : cx.fillText(t, px, y));
  if (!ES_PICTO.test(s)) return letra(s, x);
  const k = tamLetra(), al = cx.textAlign, bl = cx.textBaseline, w = anchoTexto(s);
  let px = al === 'center' ? x - w / 2 : al === 'right' || al === 'end' ? x - w : x;
  const cy = bl === 'middle' ? y : bl === 'top' || bl === 'hanging' ? y + k / 2 : bl === 'bottom' ? y - k / 2 : y - k * 0.36;
  cx.textAlign = 'left';
  for (const r of trozosTexto(s)) {
    const e = r.emo && imgEmoji(r.t);
    if (e && !e.fallo) {
      if (conEmojis && modo !== 'stroke' && e.listo) { const d = k * EMO_ESC; cx.imageSmoothingQuality = 'high'; cx.drawImage(e.img, px + (k * EMO_AV - d) / 2, cy - d / 2, d, d); }
      px += k * EMO_AV;
    } else { letra(r.t, px); px += cx.measureText(r.t).width; }
  }
  cx.textAlign = al;
}
/** Antes de exportar: espera a que estén listas las imágenes de los emojis del proyecto (máx. 10 s). */
async function precargarEmojis() {
  const es = new Set();
  for (const L of P?.texts || []) for (const s of [L.text, L.usuario]) for (const g of grafemas(String(s || ''))) if (esEmoji(g)) es.add(imgEmoji(g));
  const fin = Date.now() + 10000;
  while ([...es].some((e) => !e.listo && !e.fallo) && Date.now() < fin) await new Promise((r) => setTimeout(r, 60));
}
/* El selector usa las mismas imágenes; si una falla, prueba el otro nombre y al final deja el emoji del sistema. */
document.addEventListener('error', (ev) => {
  const im = ev.target; if (!(im instanceof HTMLImageElement) || !im.classList.contains('emo')) return;
  const i = +(im.dataset.i || 0) + 1, nombres = nombresEmoji(im.alt);
  if (i < nombres.length) { im.dataset.i = i; im.src = EMO_CDN + nombres[i] + '.png'; } else im.replaceWith(document.createTextNode(im.alt));
}, true);
const imgEmojiHtml = (g) => `<img class="emo" src="${urlEmoji(g)}" alt="${g}" crossorigin="anonymous" loading="lazy" decoding="async" draggable="false">`;
const LISTA_FUENTES = [
  ['sans', 'Sistema (moderna)', '-apple-system,"Segoe UI",Roboto,Helvetica,Arial', 800],
  ['tiktok', 'Sans redonda', '"TikTok Sans"', 700], ['tiktok-negra', 'Sans redonda negra', '"TikTok Sans"', 900],
  ['montserrat', 'Clásica (Montserrat)', 'Montserrat', 800], ['poppins', 'Redonda (Poppins)', 'Poppins', 800],
  ['impact', 'Gruesa (Impact)', 'Impact,"Arial Narrow Bold","Arial Black"', 800], ['anton', 'Anton', 'Anton', 400],
  ['bebas', 'Bebas Neue', '"Bebas Neue"', 400], ['oswald', 'Oswald', 'Oswald', 600], ['bungee', 'Bungee', 'Bungee', 400], ['righteous', 'Righteous', 'Righteous', 400],
  ['instrument', 'Serif elegante (Instrument)', '"Instrument Serif"', 400], ['dmserif', 'DM Serif Display', '"DM Serif Display"', 400],
  ['playfair', 'Playfair Display', '"Playfair Display"', 700], ['abril', 'Abril Fatface', '"Abril Fatface"', 400], ['serif', 'Clásica (Georgia)', 'Georgia,"Times New Roman"', 800],
  ['pacifico', 'Pacifico', 'Pacifico', 400], ['dancing', 'Dancing Script', '"Dancing Script"', 700], ['caveat', 'A mano (Caveat)', 'Caveat', 700], ['lobster', 'Lobster', 'Lobster', 400],
  ['marker', 'Marcador', '"Permanent Marker"', 400], ['luckiest', 'Cómic (Luckiest Guy)', '"Luckiest Guy"', 400],
  ['pixel', 'Pixel', '"Press Start 2P"', 400], ['maquina', 'Máquina de escribir', '"Courier Prime"', 700],
];
const FUENTES = Object.fromEntries(LISTA_FUENTES.map(([k, , f]) => [k, `${f},${EMOJI}`]));
const PESO_FUENTE = Object.fromEntries(LISTA_FUENTES.map(([k, , , w]) => [k, w]));
const fuentesCargadas = new Set();
/** Carga la fuente antes de dibujarla en el lienzo (si no, el primer cuadro sale con otra letra). */
function cargarFuente(k) {
  if (fuentesCargadas.has(k) || !document.fonts?.load) return Promise.resolve();
  fuentesCargadas.add(k); const f = LISTA_FUENTES.find((x) => x[0] === k); if (!f) return Promise.resolve();
  return document.fonts.load(`${f[3]} 48px ${f[2].split(',')[0]}`, 'Aa ñ 😀').catch(() => {});
}
const asegurarFuentes = () => Promise.all((P?.texts || []).map((L) => cargarFuente(L.fuente || 'sans')));
const opcionesFuente = (sel) => LISTA_FUENTES.map(([k, n, f]) => `<option value="${k}" style="font-family:${f.replace(/"/g, "'")}"${k === sel ? ' selected' : ''}>${n}</option>`).join('');

/* ---------- base de datos local ---------- */
const DB = (() => {
  let p = null;
  const abrir = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('editor-videos', 4);
    r.onupgradeneeded = () => {
      const db = r.result;
      for (const t of ['clips', 'canciones', 'avatares', 'videos', 'medios', 'papelera', 'rayos']) if (!db.objectStoreNames.contains(t)) db.createObjectStore(t, { keyPath: 'id' });
    };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const op = async (tienda, modo, fn) => {
    const db = await abrir();
    return new Promise((res, rej) => {
      const t = db.transaction(tienda, modo); const req = fn(t.objectStore(tienda));
      t.oncomplete = () => res(req ? req.result : undefined); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  };
  return {
    todos: (t) => op(t, 'readonly', (s) => s.getAll()),
    uno: (t, id) => op(t, 'readonly', (s) => s.get(id)),
    poner: (t, v) => op(t, 'readwrite', (s) => s.put(v)),
    quitar: (t, id) => op(t, 'readwrite', (s) => s.delete(id)),
    claves: (t) => op(t, 'readonly', (s) => s.getAllKeys()),
  };
})();

/* ---------- estado ---------- */
let P = null; // proyecto abierto
const R = {
  clips: new Map(), // clipId → { id, nombre, dur, mini, url, carpeta }
  els: [], gains: [], starts: [], total: 0, t: 0, activo: 0,
  playing: false, exporting: false, cancel: false, cancelMult: false,
  musica: null, // { libId, buffer, drop, nombre }
  sep: new Map(), // clipId → { voz, musica } (AudioBuffers)
  variante: 0, avatares: [], sel: -1, tapaSel: -1, ultimo: null,
  sobre: new Map(), // id de capa encima → { el, gain } (clips) o { img } (imágenes)
  sobreSel: -1, pistasBuf: new Map(), // id de pista → AudioBuffer
};

/* ---------- navegación ---------- */
function mostrar(v) {
  if (v !== 'editor' && R.playing) pausar();
  for (const s of $$('.vista')) s.hidden = s.id !== 'v-' + v;
  document.body.classList.toggle('en-editor', v === 'editor'); if (v !== 'editor') cerrarHoja();
  const menu = { asistente: 'inicio', editor: 'inicio' }[v] || v;
  for (const b of $$('#menu button')) b.classList.toggle('activa', b.dataset.ir === menu);
  window.scrollTo(0, 0);
  if (v === 'inicio') dibujarInicio();
  if (v === 'clips') dibujarClips();
  if (v === 'canciones') dibujarCanciones();
  if (v === 'drop') dibujarSelectDrop();
  if (v === 'fotos') dibujarFotos();
  if (v === 'ajustes') dibujarMoldes();
  if (v === 'publicar' && typeof dibujarPublicar === 'function') dibujarPublicar();
  if (v === 'rayos' && typeof dibujarRayos === 'function') dibujarRayos();
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); if (b) mostrar(b.dataset.ir); });

/* ---------- clips (biblioteca) ---------- */
function miniatura(blob) {
  return new Promise((res) => {
    const v = document.createElement('video'); const url = URL.createObjectURL(blob);
    let listo = false;
    const fin = (dato) => { if (listo) return; listo = true; URL.revokeObjectURL(url); v.removeAttribute('src'); v.load(); res(dato); };
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
    v.onloadedmetadata = () => { v.currentTime = Math.min(1, v.duration / 2 || 0); };
    v.onseeked = () => {
      const c = document.createElement('canvas'); c.width = 180; c.height = 320; const k = c.getContext('2d');
      const s = Math.max(180 / v.videoWidth, 320 / v.videoHeight), dw = v.videoWidth * s, dh = v.videoHeight * s;
      k.fillStyle = '#000'; k.fillRect(0, 0, 180, 320); k.drawImage(v, (180 - dw) / 2, (320 - dh) / 2, dw, dh);
      fin({ mini: c.toDataURL('image/jpeg', 0.7), dur: v.duration });
    };
    v.onerror = () => fin({ mini: null, dur: 0 });
    setTimeout(() => fin({ mini: null, dur: v.duration || 0 }), 8000);
  });
}
function carpetas() { return leer('ev_carpetas', ['General']); }
async function importarClips(files, carpeta) {
  const ids = [];
  for (const f of files) {
    const { mini, dur } = await miniatura(f);
    const id = nuevoId('c'); ids.push(id);
    await DB.poner('clips', { id, nombre: f.name, carpeta, tipo: f.type, tam: f.size, dur, mini, fecha: ahora(), blob: f });
  }
  return ids;
}
async function infoClips() { return (await DB.todos('clips')).map(({ blob, ...r }) => r).sort((a, b) => a.fecha - b.fecha); }
function llenarCarpetas(sel, conTodas) {
  const act = sel.value; sel.innerHTML = '';
  if (conTodas) sel.add(new Option('Todas las carpetas', '__todas'));
  for (const c of carpetas()) sel.add(new Option(`📁 ${c}`, c));
  if ([...sel.options].some((o) => o.value === act)) sel.value = act;
}
/** Dibuja una cuadrícula de clips. marcados: array ordenado de ids (se muestra el número de orden). */
function cuadricula(cont, clips, { marcados = [], botones = false } = {}) {
  cont.innerHTML = '';
  if (!clips.length) { cont.innerHTML = '<p class="nota">No hay clips aquí. Añádelos con «＋ Añadir clips».</p>'; return; }
  for (const c of clips) {
    const d = document.createElement('div'); const n = marcados.indexOf(c.id);
    d.className = 'clip' + (n >= 0 ? ' marcado' : ''); d.dataset.id = c.id;
    d.innerHTML = `${c.mini ? `<img alt="" src="${c.mini}">` : ''}<span class="tick">${n + 1}</span>
      <div class="pie"><div></div><div>${fmt(c.dur)} s</div>${botones ? '<div class="botones"><button data-a="usar">Usar</button><button data-a="borrar">🗑</button></div>' : ''}</div>`;
    $('.pie div', d).textContent = c.nombre;
    cont.appendChild(d);
  }
}
/* ---------- papelera (borrar no es para siempre) ---------- */
const DIAS_PAPELERA = 30;
async function aPapelera(tipo, id) {
  const item = await DB.uno(tipo, id); if (!item) return;
  await DB.poner('papelera', { id: `${tipo}:${id}`, tipo, item, fecha: ahora() }); await DB.quitar(tipo, id);
}
async function dibujarPapelera() {
  const cont = $('#lista-papelera'); if (!cont) return;
  const limite = ahora() - DIAS_PAPELERA * 864e5, xs = [];
  for (const x of await DB.todos('papelera')) { if (x.fecha < limite) await DB.quitar('papelera', x.id); else xs.push(x); }
  xs.sort((p, q) => q.fecha - p.fecha);
  $('#papelera-n').textContent = xs.length ? `(${xs.length})` : '';
  cont.innerHTML = xs.length ? '' : '<p class="nota">La papelera está vacía.</p>';
  for (const x of xs) {
    const d = document.createElement('div'); d.className = 'tarjeta'; d.dataset.id = x.id;
    const dias = Math.max(0, DIAS_PAPELERA - Math.floor((ahora() - x.fecha) / 864e5));
    d.innerHTML = `<div class="cab"><b></b><span class="suave">${x.tipo === 'clips' ? 'Clip' : 'Canción'} · se borra en ${dias} días</span></div>
      <div class="acciones"><button data-a="restaurar">Restaurar</button><button data-a="eliminar" class="peligro">Borrar para siempre</button></div>`;
    $('b', d).textContent = x.item.nombre || 'Sin nombre'; cont.appendChild(d);
  }
  $('#btn-vaciar-papelera').hidden = !xs.length;
}
$('#lista-papelera').addEventListener('click', async (e) => {
  const a = e.target.dataset.a; if (!a) return;
  const x = await DB.uno('papelera', e.target.closest('.tarjeta').dataset.id); if (!x) return;
  if (a === 'restaurar') {
    if (x.tipo === 'clips' && !carpetas().includes(x.item.carpeta)) guardar('ev_carpetas', [...carpetas(), x.item.carpeta || 'General']);
    await DB.poner(x.tipo, x.item); await DB.quitar('papelera', x.id); dibujarClips(); dibujarCanciones();
  }
  if (a === 'eliminar' && confirm(`¿Borrar «${x.item.nombre}» para siempre?`)) await DB.quitar('papelera', x.id);
  dibujarPapelera();
});
$('#btn-vaciar-papelera').onclick = async () => {
  if (!confirm('¿Vaciar la papelera? Lo que hay dentro se borra para siempre.')) return;
  for (const k of await DB.claves('papelera')) await DB.quitar('papelera', k);
  dibujarPapelera();
};
async function dibujarClips() {
  dibujarPapelera();
  llenarCarpetas($('#carpeta'), false);
  const clips = (await infoClips()).filter((c) => c.carpeta === ($('#carpeta').value || 'General')).reverse();
  cuadricula($('#grid-clips'), clips, { botones: true });
  try { const e = await navigator.storage.estimate(); $('#espacio').textContent = `Espacio usado: ${(e.usage / 1048576).toFixed(0)} MB de ${(e.quota / 1048576).toFixed(0)} MB.`; } catch (e) { /* nada */ }
}
$('#grid-clips').addEventListener('click', async (e) => {
  const card = e.target.closest('.clip'); if (!card) return;
  const id = card.dataset.id, a = e.target.dataset.a;
  if (a === 'borrar') { if (confirm('¿Mandar este clip a la papelera? Podrás recuperarlo durante 30 días.')) { await aPapelera('clips', id); R.clips.delete(id); dibujarClips(); } return; }
  const c = await DB.uno('clips', id); if (!c) return;
  await crearProyecto({ nombre: c.nombre.replace(/\.[^.]+$/, ''), sel: { gancho: [], cuerpo: [id], showcase: [] }, k: { gancho: 0, cuerpo: 1, showcase: 0 } });
});
$('#f-clips').onchange = async (e) => {
  const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return;
  $('#espacio').textContent = `Importando ${fs.length} clip(s)…`; await importarClips(fs, $('#carpeta').value || 'General'); dibujarClips();
};
$('#carpeta').onchange = dibujarClips;
$('#btn-nueva-carpeta').onclick = () => {
  const n = (prompt('Nombre de la carpeta (por ejemplo, el producto):') || '').trim(); if (!n) return;
  if (!carpetas().includes(n)) guardar('ev_carpetas', [...carpetas(), n]);
  llenarCarpetas($('#carpeta'), false); $('#carpeta').value = n; dibujarClips();
};

/** Diálogo para elegir clips. Devuelve un array de ids (en el orden en que se tocaron) o null. */
async function elegirClips({ titulo = 'Elige un clip', multi = false, previos = [] } = {}) {
  const dlg = $('#dlg-elegir'); $('#dlg-titulo').textContent = titulo;
  const sel = $('#dlg-carpeta'); llenarCarpetas(sel, true);
  const todos = await infoClips(); let marcados = [...previos];
  const pintar = () => cuadricula($('#dlg-grid'), todos.filter((c) => sel.value === '__todas' || c.carpeta === sel.value), { marcados });
  sel.onchange = pintar; pintar();
  const fila = $('.fila', dlg); $('#dlg-listo')?.remove();
  if (multi) { const b = Object.assign(document.createElement('button'), { id: 'dlg-listo', className: 'btn primario', value: 'listo', textContent: 'Listo' }); fila.appendChild(b); }
  return new Promise((res) => {
    $('#dlg-grid').onclick = (e) => {
      const card = e.target.closest('.clip'); if (!card) return;
      const id = card.dataset.id;
      if (!multi) { dlg.close('uno'); res([id]); return; }
      marcados = marcados.includes(id) ? marcados.filter((x) => x !== id) : [...marcados, id]; pintar();
    };
    dlg.onclose = () => { if (dlg.returnValue === 'listo') res(marcados); else if (dlg.returnValue !== 'uno') res(null); };
    dlg.returnValue = ''; dlg.showModal();
  });
}

/* ---------- audio ---------- */
let actx = null, bus = null;
const fuentes = []; // BufferSources activas (canción y pistas separadas)
function asegurarAudio() {
  if (!actx) {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    bus = actx.createGain(); bus.connect(actx.destination);
  }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
function decodificar(buf) { asegurarAudio(); return new Promise((res, rej) => actx.decodeAudioData(buf, res, rej)); }
function pararFuentes() { for (const s of fuentes.splice(0)) { try { s.stop(); } catch (e) { /* ya */ } try { s.disconnect(); } catch (e) { /* nada */ } } }
const cacheCanciones = new Map();
async function bufferCancion(id) {
  if (cacheCanciones.has(id)) return cacheCanciones.get(id);
  const c = await DB.uno('canciones', id); if (!c) return null;
  const v = { libId: id, buffer: await decodificar(await c.blob.arrayBuffer()), drop: c.drop, nombre: c.nombre };
  cacheCanciones.set(id, v); return v;
}

/* ---------- motor: secuencia de clips ---------- */
const contVideos = document.createElement('div');
Object.assign(contVideos.style, { position: 'fixed', left: '-10px', top: '0', width: '2px', height: '2px', overflow: 'hidden', opacity: '0', pointerEvents: 'none' });
document.body.appendChild(contVideos);
function elemento(i) {
  while (R.els.length <= i) {
    const v = document.createElement('video'); v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', '');
    contVideos.appendChild(v); R.els.push(v); R.gains.push(null);
  }
  return R.els[i];
}
function conectar(i) {
  asegurarAudio();
  if (!R.gains[i]) { const s = actx.createMediaElementSource(R.els[i]); const g = actx.createGain(); g.gain.value = 0; s.connect(g); g.connect(bus); R.gains[i] = g; }
  return R.gains[i];
}
/** En el toque del usuario (antes de cualquier await): deja los videos «desbloqueados» para el iPhone. */
function calentar() {
  asegurarAudio();
  R.els.forEach((v, i) => { if (!v.src) return; conectar(i).gain.value = 0; const p = v.play(); if (p) p.then(() => { if (!R.playing || i !== R.activo) v.pause(); }).catch(() => {}); });
  for (const o of R.sobre.values()) { if (!o.el) continue; o.gain.gain.value = 0; const p = o.el.play(); if (p) p.then(() => { if (!R.playing) o.el.pause(); }).catch(() => {}); }
}
function esperarEvento(el, ok, ms = 4000) {
  return new Promise((res) => {
    const fin = () => { clearTimeout(t); el.removeEventListener(ok, fin); el.removeEventListener('error', fin); res(); };
    const t = setTimeout(fin, ms); el.addEventListener(ok, fin); el.addEventListener('error', fin);
  });
}
async function buscarEl(el, t) {
  if (Math.abs(el.currentTime - t) < 0.01) return;
  const p = esperarEvento(el, 'seeked', 2500); el.currentTime = t; await p;
}
async function infoClip(id) {
  if (R.clips.has(id)) return R.clips.get(id);
  const c = await DB.uno('clips', id); if (!c) return null;
  const v = { id, nombre: c.nombre, dur: c.durFuente || c.dur, ini: c.ini || 0, fin: c.fin ?? null, mini: c.mini, carpeta: c.carpeta, url: URL.createObjectURL(c.blob), blob: c.blob };
  R.clips.set(id, v); return v;
}
const durSeg = (s) => Math.max(0.1, (s.fin - s.ini) / s.vel);
function calcular() {
  R.starts = []; let acc = 0;
  for (const s of P?.segs || []) { R.starts.push(acc); acc += durSeg(s); }
  R.total = acc;
}
function segEn(t) { let i = 0; for (let k = 0; k < R.starts.length; k++) if (t >= R.starts[k] - 1e-6) i = k; return i; }
const inicioShowcase = () => { const i = (P?.segs || []).findIndex((s) => s.parte === 'showcase'); return i < 0 ? null : R.starts[i]; };
/** Segundo del video donde cae el drop: el inicio del showcase más el ajuste fino del pin (arrastrable en la pista de audio). */
const inicioDrop = () => { const sc = inicioShowcase(); return sc == null ? null : clamp(sc + (P?.music?.ajusteDrop || 0), 0, Math.max(0, R.total)); };
/** Desfase canción↔video: segundo de la canción = segundo del video + desfase (el mismo que suena al reproducir y exportar). */
function desfaseMusica() { const m = R.musica, sd = inicioDrop(); return m?.drop != null && sd != null ? m.drop - sd : (P?.music?.start || 0); }
/** Carga los clips de la secuencia en sus elementos de video. */
async function prepararSecuencia() {
  calcular();
  const faltan = [];
  await Promise.all(P.segs.map(async (s, i) => {
    const c = await infoClip(s.clipId); const el = elemento(i);
    if (!c) { faltan.push(i); return; }
    if (el.dataset.clip !== s.clipId) {
      el.dataset.clip = s.clipId; el.src = c.url; el.load();
      await esperarEvento(el, 'loadedmetadata', 8000);
      if (el.duration && Number.isFinite(el.duration)) c.dur = el.duration;
    }
    s.fin = Math.min(s.fin, c.dur || s.fin);
    if (s.fin - s.ini < 0.2) { s.ini = 0; s.fin = Math.min(c.dur || 1, Math.max(0.5, s.fin)); }
  }));
  if (faltan.length) { P.segs = P.segs.filter((_, i) => !faltan.includes(i)); return prepararSecuencia(); }
  for (let i = P.segs.length; i < R.els.length; i++) { R.els[i].pause(); }
  calcular();
}
function ganancia(i) {
  const s = P.segs[i]; if (!s) return 0;
  const separado = s.pista !== 'original' && R.sep.has(s.clipId);
  return separado ? 0 : (P.origVol / 100) * (s.vol / 100);
}
async function irA(t) {
  if (!P || !P.segs.length) return;
  t = clamp(t, 0, Math.max(0, R.total - 0.001)); const i = segEn(t), s = P.segs[i];
  await buscarEl(R.els[i], s.ini + (t - R.starts[i]) * s.vel);
  R.activo = i; R.t = t;
  await Promise.all((P.sobre || []).map((z) => { const o = R.sobre.get(z.id); return o?.el && activaEn(z, t) ? buscarEl(o.el, localSobre(z, o.el, t)) : null; }));
}
function iniciarAudio(tSalida) {
  pararFuentes(); asegurarAudio();
  const t0 = actx.currentTime + 0.03, resta = R.total - tSalida;
  const m = R.musica;
  if (m && m.buffer) {
    const sc = inicioDrop();
    let start = P.music.start || 0, delay = 0;
    if (m.drop != null && sc != null) { if (m.drop >= sc) start = m.drop - sc; else { start = 0; delay = sc - m.drop; } }
    const local = tSalida - delay, offset = start + Math.max(0, local);
    if (offset < m.buffer.duration) {
      const src = actx.createBufferSource(); src.buffer = m.buffer;
      const g = actx.createGain(); g.gain.value = P.music.vol / 100; src.connect(g); g.connect(bus);
      if (resta > 0.6) { g.gain.setValueAtTime(P.music.vol / 100, t0 + resta - 0.4); g.gain.linearRampToValueAtTime(0, t0 + resta); }
      src.start(local < 0 ? t0 - local : t0, offset); src.stop(t0 + resta + 0.05); fuentes.push(src);
    }
  }
  P.segs.forEach((s, i) => {
    const sep = R.sep.get(s.clipId); if (!sep || s.pista === 'original') return;
    const ini = R.starts[i], fin = ini + durSeg(s); if (fin <= tSalida) return;
    const desde = Math.max(ini, tSalida), buf = sep[s.pista];
    const src = actx.createBufferSource(); src.buffer = buf; src.playbackRate.value = s.vel;
    const g = actx.createGain(); g.gain.value = (P.origVol / 100) * (s.vol / 100); src.connect(g); g.connect(bus);
    src.start(t0 + (desde - tSalida), s.ini + (desde - ini) * s.vel); src.stop(t0 + (fin - tSalida)); fuentes.push(src);
  });
  for (const pz of P.pistas || []) {
    const buf = R.pistasBuf.get(pz.id); if (!buf) continue;
    const largo = buf.duration - (pz.desde || 0); if (pz.start + largo <= tSalida || pz.start >= R.total) continue;
    const src = actx.createBufferSource(); src.buffer = buf;
    const g = actx.createGain(); g.gain.value = (pz.vol ?? 100) / 100; src.connect(g); g.connect(bus);
    const espera = Math.max(0, pz.start - tSalida), dentro = Math.max(0, tSalida - pz.start);
    src.start(t0 + espera, (pz.desde || 0) + dentro); src.stop(t0 + resta + 0.05); fuentes.push(src);
  }
}
async function reproducir() {
  if (!P || !P.segs.length || R.playing) return;
  calentar();
  if (R.t >= R.total - 0.05) R.t = 0;
  await irA(R.t);
  R.els.forEach((v, i) => { if (i !== R.activo) v.pause(); if (R.gains[i]) R.gains[i].gain.value = 0; });
  const i = R.activo, el = R.els[i];
  el.playbackRate = P.segs[i].vel; conectar(i).gain.value = ganancia(i);
  if (P.segs[i + 1]) buscarEl(R.els[i + 1], P.segs[i + 1].ini);
  R.playing = true;
  try { await el.play(); } catch (e) { R.playing = false; throw e; }
  iniciarAudio(R.t);
}
function pausar() {
  R.playing = false; pararFuentes();
  for (const v of R.els) v.pause();
  for (const o of R.sobre.values()) o.el?.pause();
}
/** Avanza el tiempo de salida y cambia de clip al llegar al final de cada uno. */
function avanzar() {
  if (!R.playing || !P) return;
  sincronizarSobre();
  const i = R.activo, s = P.segs[i], el = R.els[i]; if (!s) { pausar(); return; }
  R.t = R.starts[i] + (el.currentTime - s.ini) / s.vel;
  if (el.currentTime >= s.fin - 0.035 || el.ended) {
    el.pause(); if (R.gains[i]) R.gains[i].gain.value = 0;
    const j = i + 1;
    if (j >= P.segs.length) { R.t = R.total; pausar(); R.terminado = true; return; }
    const sj = P.segs[j], ej = R.els[j];
    R.activo = j; R.t = R.starts[j];
    ej.playbackRate = sj.vel; conectar(j).gain.value = ganancia(j);
    if (Math.abs(ej.currentTime - sj.ini) > 0.05) ej.currentTime = sj.ini;
    ej.play().catch(() => {});
    if (P.segs[j + 1]) buscarEl(R.els[j + 1], P.segs[j + 1].ini);
  }
}
setInterval(avanzar, 15);

/* ---------- capas encima del video (clips e imágenes) ---------- */
const activaEn = (z, t) => t >= z.start && (z.end == null || t < z.end);
function localSobre(z, el, t) { const d = el.duration || 0; const l = (t - z.start) + (z.desde || 0); return d > 0.1 ? l % d : l; }
async function prepararSobre() {
  const ids = new Set((P.sobre || []).map((z) => z.id));
  for (const [id, o] of R.sobre) if (!ids.has(id)) { o.el?.pause(); if (o.el) { o.el.removeAttribute('src'); o.el.load(); } R.sobre.delete(id); }
  for (const z of P.sobre || []) {
    if (R.sobre.has(z.id)) continue;
    if (z.tipo === 'clip') {
      const c = await infoClip(z.ref); if (!c) continue;
      const el = document.createElement('video'); el.playsInline = true; el.setAttribute('playsinline', ''); el.preload = 'auto'; el.loop = true; el.src = c.url;
      contVideos.appendChild(el); await esperarEvento(el, 'loadedmetadata', 8000);
      asegurarAudio(); const src = actx.createMediaElementSource(el), g = actx.createGain(); g.gain.value = 0; src.connect(g); g.connect(bus);
      R.sobre.set(z.id, { el, gain: g });
    } else {
      const m = await DB.uno('medios', z.ref); if (!m) continue;
      const img = new Image(); img.src = URL.createObjectURL(m.blob); await img.decode().catch(() => {});
      R.sobre.set(z.id, { img });
    }
  }
}
function sincronizarSobre() {
  for (const z of P.sobre || []) {
    const o = R.sobre.get(z.id); if (!o?.el) continue;
    if (!activaEn(z, R.t)) { if (!o.el.paused) o.el.pause(); o.gain.gain.value = 0; continue; }
    const quiere = localSobre(z, o.el, R.t);
    if (Math.abs(o.el.currentTime - quiere) > 0.3) o.el.currentTime = quiere;
    o.gain.gain.value = (z.vol ?? 0) / 100;
    if (o.el.paused) o.el.play().catch(() => {});
  }
}
function rectSobre(z, o) {
  const fw = o.el ? o.el.videoWidth : o.img.naturalWidth, fh = o.el ? o.el.videoHeight : o.img.naturalHeight;
  if (z.forma === 'completo') { // B-roll: tapa toda la pantalla (recorta lo que sobra)
    const k = fw && fh ? Math.max(W / fw, H / fh) : 1, w = fw ? fw * k : W, h = fh ? fh * k : H;
    return { x: (W - w) / 2, y: (H - h) / 2, w, h };
  }
  const w = (z.w / 100) * W, h = fw && fh ? w * fh / fw : w;
  return { x: (z.x / 100) * W, y: (z.y / 100) * H, w, h };
}
function dibujarSobre(t) {
  for (const z of P.sobre || []) {
    const o = R.sobre.get(z.id); if (!o || !activaEn(z, t)) continue;
    const fuente = o.el || o.img; if (o.el && o.el.readyState < 2) continue;
    const r = rectSobre(z, o), giro = z.forma === 'completo' ? 0 : (z.rot || 0) * Math.PI / 180;
    cx.save(); if (giro) { cx.translate(r.x + r.w / 2, r.y + r.h / 2); cx.rotate(giro); cx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2)); }
    cx.save();
    if (z.forma === 'completo') { cx.beginPath(); cx.rect(0, 0, W, H); cx.clip(); }
    else if (z.forma === 'circulo') { cx.beginPath(); cx.arc(r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) / 2, 0, Math.PI * 2); cx.clip(); }
    else { rr(r.x, r.y, r.w, r.h, z.forma === 'recto' ? 0 : 18); cx.clip(); }
    cx.drawImage(fuente, r.x, r.y, r.w, r.h); cx.restore();
    if (z.borde && z.forma !== 'completo') { cx.save(); cx.lineWidth = 6; cx.strokeStyle = '#ffffff'; if (z.forma === 'circulo') { cx.beginPath(); cx.arc(r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) / 2, 0, Math.PI * 2); } else rr(r.x, r.y, r.w, r.h, z.forma === 'recto' ? 0 : 18); cx.stroke(); cx.restore(); }
    cx.restore();
  }
}

/* ---------- pistas de audio extra y efectos hechos con código ---------- */
const SFX = { whoosh: 'Whoosh', pop: 'Pop', impacto: 'Impacto', subida: 'Subida', clic: 'Clic', ding: 'Ding' };
const cacheSfx = new Map();
function ruido(oac, seg) {
  const b = oac.createBuffer(1, Math.ceil(seg * oac.sampleRate), oac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = oac.createBufferSource(); s.buffer = b; return s;
}
/** Genera un efecto de sonido (sin archivos ni licencias: es síntesis). */
async function bufferSfx(tipo) {
  if (cacheSfx.has(tipo)) return cacheSfx.get(tipo);
  const largo = { whoosh: 0.8, pop: 0.25, impacto: 1.2, subida: 2.2, clic: 0.08, ding: 1.4 }[tipo] || 0.5;
  const sr = 44100, oac = new OfflineAudioContext(1, Math.ceil(largo * sr), sr), out = oac.createGain(); out.connect(oac.destination);
  const env = (g, pico, ataque, caida) => { g.gain.setValueAtTime(0.0001, 0); g.gain.exponentialRampToValueAtTime(pico, ataque); g.gain.exponentialRampToValueAtTime(0.0001, caida); };
  if (tipo === 'whoosh' || tipo === 'subida') {
    const n = ruido(oac, largo), f = oac.createBiquadFilter(), g = oac.createGain(); f.type = 'bandpass'; f.Q.value = 1.2;
    if (tipo === 'whoosh') { f.frequency.setValueAtTime(300, 0); f.frequency.exponentialRampToValueAtTime(3500, largo * 0.45); f.frequency.exponentialRampToValueAtTime(400, largo); env(g, 0.9, largo * 0.45, largo); }
    else { f.frequency.setValueAtTime(200, 0); f.frequency.exponentialRampToValueAtTime(6000, largo); g.gain.setValueAtTime(0.0001, 0); g.gain.exponentialRampToValueAtTime(0.8, largo - 0.05); g.gain.linearRampToValueAtTime(0, largo); }
    n.connect(f); f.connect(g); g.connect(out); n.start();
    if (tipo === 'subida') { const o = oac.createOscillator(), go = oac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110, 0); o.frequency.exponentialRampToValueAtTime(880, largo); go.gain.setValueAtTime(0.0001, 0); go.gain.exponentialRampToValueAtTime(0.15, largo - 0.05); go.gain.linearRampToValueAtTime(0, largo); o.connect(go); go.connect(out); o.start(); }
  } else if (tipo === 'pop') {
    const o = oac.createOscillator(), g = oac.createGain(); o.frequency.setValueAtTime(900, 0); o.frequency.exponentialRampToValueAtTime(180, 0.08); env(g, 0.9, 0.005, 0.2); o.connect(g); g.connect(out); o.start();
  } else if (tipo === 'impacto') {
    const o = oac.createOscillator(), g = oac.createGain(); o.frequency.setValueAtTime(140, 0); o.frequency.exponentialRampToValueAtTime(38, 0.7); env(g, 1, 0.005, largo); o.connect(g); g.connect(out); o.start();
    const n = ruido(oac, 0.4), f = oac.createBiquadFilter(), gn = oac.createGain(); f.type = 'lowpass'; f.frequency.value = 1800; env(gn, 0.7, 0.003, 0.35); n.connect(f); f.connect(gn); gn.connect(out); n.start();
  } else if (tipo === 'clic') {
    const n = ruido(oac, largo), f = oac.createBiquadFilter(), g = oac.createGain(); f.type = 'highpass'; f.frequency.value = 2500; env(g, 0.8, 0.001, 0.05); n.connect(f); f.connect(g); g.connect(out); n.start();
  } else {
    for (const [fr, v] of [[1320, 0.5], [2640, 0.2], [3960, 0.08]]) { const o = oac.createOscillator(), g = oac.createGain(); o.frequency.value = fr; env(g, v, 0.005, largo); o.connect(g); g.connect(out); o.start(); }
  }
  const b = await oac.startRendering(); cacheSfx.set(tipo, b); return b;
}
async function prepararPistas() {
  for (const pz of P.pistas || []) {
    if (R.pistasBuf.has(pz.id)) continue;
    try { R.pistasBuf.set(pz.id, pz.tipo === 'sfx' ? await bufferSfx(pz.ref) : (await bufferCancion(pz.ref))?.buffer); } catch (e) { /* sin audio */ }
  }
}

/* ---------- dibujo ---------- */
function rr(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  cx.beginPath();
  cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r);
  cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath();
}
function contraste(hex) {
  const n = parseInt((hex || '#ffffff').slice(1), 16);
  const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l > 0.6 ? '#000000' : '#ffffff';
}
function partir(texto, maxW) {
  const out = [];
  for (const parrafo of String(texto).split('\n')) {
    let linea = '';
    for (const w of parrafo.split(/\s+/).filter(Boolean)) {
      const t = linea ? linea + ' ' + w : w;
      if (anchoTexto(t) > maxW && linea) { out.push(linea); linea = w; } else linea = t;
    }
    out.push(linea);
  }
  return out;
}
/** Un texto puede traer variantes separadas por «||»: cada video multiplicado usa una. */
function textoDe(L) {
  const ops = String(L.text || '').split('||').map((s) => s.trim()).filter(Boolean);
  return ops.length ? ops[R.variante % ops.length] : '';
}
function dibujarVideo(el, s) {
  const vw = el.videoWidth, vh = el.videoHeight; if (!vw || !vh) return;
  const z = s.zoom || 1;
  const k = (P.fit === 'contain' ? Math.min(W / vw, H / vh) : Math.max(W / vw, H / vh)) * z;
  const dw = vw * k, dh = vh * k;
  cx.drawImage(el, (W - dw) / 2, (H - dh) / 2, dw, dh);
}
const lienzoTapa = document.createElement('canvas'), cxTapa = lienzoTapa.getContext('2d');
function dibujarTapas(t) {
  const k = cv.width / W;
  for (const z of P.tapas || []) {
    if (z.end != null && (t < z.start || t >= z.end)) continue;
    const x = (z.x / 100) * W, y = (z.y / 100) * H, w = (z.w / 100) * W, h = (z.h / 100) * H;
    if (w < 2 || h < 2) continue;
    if (z.modo === 'color') { cx.fillStyle = z.color || '#000'; rr(x, y, w, h, 10); cx.fill(); continue; }
    // difuminado: se reduce la zona a un tamaño pequeño y se vuelve a ampliar suavizada (funciona en todos los navegadores)
    const sw = Math.max(2, Math.round(w / 14)), sh = Math.max(2, Math.round(h / 14));
    lienzoTapa.width = sw; lienzoTapa.height = sh; cxTapa.imageSmoothingEnabled = true;
    cxTapa.drawImage(cv, x * k, y * k, w * k, h * k, 0, 0, sw, sh);
    cx.save(); rr(x, y, w, h, 10); cx.clip(); cx.imageSmoothingEnabled = true;
    cx.drawImage(lienzoTapa, 0, 0, sw, sh, x - 4, y - 4, w + 8, h + 8); cx.restore();
  }
}
/** Día y hora locales para el nombre del archivo (lección «Descargar, guardar y ordenar»: carpeta por producto y por día, con la hora). */
function fechaArchivo(d = new Date()) {
  const z = (n) => String(n).padStart(2, '0');
  return `${z(d.getDate())}-${z(d.getMonth() + 1)}-${d.getFullYear()}_${z(d.getHours())}h${z(d.getMinutes())}-${z(d.getSeconds())}`;
}
/* Estilos de texto de editor móvil: contorno, contorno fino, caja, caja por línea, caja translúcida, sombra, neón y sin adorno. */
function capaSimple(L, fam, texto) {
  const size = L.size, peso = PESO_FUENTE[L.fuente || 'sans'] ?? 800, e = L.estilo;
  cx.font = `${e === 'fino' ? Math.min(peso, 600) : peso} ${size}px ${fam}`; cx.textBaseline = 'middle';
  const al = L.alinear || 'center'; cx.textAlign = al;
  const lineas = partir(texto, W * clamp((L.ancho || 84) / 100, 0.3, 0.95)), lh = size * 1.2, bh = lineas.length * lh;
  const yc = clamp(H * L.y / 100, bh / 2 + 20, H - bh / 2 - 20), top = yc - bh / 2;
  const anchos = lineas.map((l) => anchoTexto(l)), maxW = Math.max(...anchos);
  const xc = al === 'left' ? W / 2 - maxW / 2 : al === 'right' ? W / 2 + maxW / 2 : W / 2;
  const xIzq = (w) => (al === 'left' ? xc : al === 'right' ? xc - w : xc - w / 2);
  R.caja = { x: xIzq(maxW) - size * 0.3, y: top - size * 0.12, w: maxW + size * 0.6, h: bh + size * 0.24 };
  const fondo = L.colorCaja || (contraste(L.color) === '#000000' ? '#ffffff' : '#000000');
  if (e === 'caja' || e === 'semi') {
    const bw = maxW + size * 0.9;
    rr(xIzq(maxW) - size * 0.45, top - size * 0.3, bw, bh + size * 0.6, size * 0.35);
    cx.save(); if (e === 'semi') cx.globalAlpha *= 0.55; cx.fillStyle = L.colorCaja || (contraste(L.color) === '#000000' ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.72)'); cx.fill(); cx.restore();
  }
  if (e === 'linea') { // una caja por renglón, como un fondo de texto por renglón
    cx.fillStyle = fondo;
    lineas.forEach((l, i) => { const w = anchos[i] + size * 0.6; rr(xIzq(anchos[i]) - size * 0.3, top + lh * i - size * 0.08, w, lh + size * 0.16, size * 0.25); cx.fill(); });
  }
  lineas.forEach((l, i) => {
    const y = top + lh * (i + 0.5);
    if (e === 'contorno' || e === 'fino') { cx.lineJoin = 'round'; cx.lineWidth = size * (e === 'fino' ? 0.1 : 0.2); cx.strokeStyle = L.colorContorno || contraste(L.color); textoConEmojis(l, xc, y, 'stroke'); }
    if (e === 'sombra') { cx.save(); cx.shadowColor = 'rgba(0,0,0,.65)'; cx.shadowBlur = size * 0.18; cx.shadowOffsetY = size * 0.06; cx.fillStyle = L.color; textoConEmojis(l, xc, y); cx.restore(); return; }
    if (e === 'neon') { cx.save(); cx.shadowColor = L.colorContorno || L.color; for (const bl of [size * 0.6, size * 0.3, size * 0.12]) { cx.shadowBlur = bl; cx.fillStyle = L.color; textoConEmojis(l, xc, y, 'fill', false); } cx.restore(); cx.fillStyle = '#ffffff'; cx.globalAlpha *= 0.85; textoConEmojis(l, xc, y); cx.globalAlpha /= 0.85; return; }
    cx.fillStyle = L.color; textoConEmojis(l, xc, y);
  });
}
function fotoDe(L) {
  const a = L.avatar || ''; if (!a) return null;
  if (a.startsWith('random')) {
    const sexo = a === 'random-m' ? 'm' : a === 'random-h' ? 'h' : null;
    const xs = R.avatares.filter((x) => !sexo || x.sexo === sexo); if (!xs.length) return null;
    return xs[hash(L.id + ':' + R.variante + ':' + (P?.id || '')) % xs.length].img;
  }
  return R.avatares.find((x) => x.id === a)?.img || null;
}
function capaComentario(L, fam, texto) {
  const size = L.size * 0.8, pad = size * 0.7, avD = size * 1.5, nameS = size * 0.7, lh = size * 1.3;
  cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
  cx.font = `500 ${size}px ${fam}`;
  const lineas = partir(texto, W * 0.86 - pad * 3.8 - avD);
  const usuario = L.usuario || 'usuario';
  cx.font = `700 ${nameS}px ${fam}`; const nameW = anchoTexto(usuario);
  cx.font = `500 ${size}px ${fam}`;
  const textW = Math.max(nameW, ...lineas.map((l) => anchoTexto(l)));
  const bw = pad + avD + pad * 0.8 + textW + pad, bh = pad + nameS * 1.3 + lineas.length * lh + pad * 0.7;
  const x = (W - bw) / 2, y = clamp(H * L.y / 100 - bh / 2, 20, H - bh - 20); R.caja = { x, y, w: bw, h: bh };
  cx.save(); cx.globalAlpha *= 0.97; rr(x, y, bw, bh, pad); cx.fillStyle = '#ffffff'; cx.fill(); cx.restore();
  const ax = x + pad + avD / 2, ay = y + pad + avD / 2, img = fotoDe(L);
  cx.save(); cx.beginPath(); cx.arc(ax, ay, avD / 2, 0, Math.PI * 2); cx.closePath();
  if (img && img.complete && img.naturalWidth) { cx.clip(); cx.drawImage(img, ax - avD / 2, ay - avD / 2, avD, avD); }
  else {
    cx.fillStyle = `hsl(${hash(usuario) % 360} 55% 52%)`; cx.fill();
    cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.font = `700 ${avD * 0.5}px ${fam}`; cx.fillText(usuario[0].toUpperCase(), ax, ay + avD * 0.18);
  }
  cx.restore(); cx.textAlign = 'left';
  const tx = x + pad + avD + pad * 0.8;
  cx.fillStyle = '#6b7280'; cx.font = `700 ${nameS}px ${fam}`; textoConEmojis(usuario, tx, y + pad + nameS * 0.95);
  cx.fillStyle = '#111827'; cx.font = `500 ${size}px ${fam}`;
  lineas.forEach((l, i) => textoConEmojis(l, tx, y + pad + nameS * 1.3 + lh * (i + 0.8)));
}
/* Animaciones de entrada y salida del texto (estilo editor móvil) */
const ANIM_ENTRADA = [['', 'Ninguna'], ['fade', 'Aparecer'], ['pop', 'Pop'], ['subir', 'Subir'], ['rebote', 'Rebote'], ['maquina', 'Escribir'], ['zoom', 'Acercar']];
const ANIM_SALIDA = [['', 'Normal'], ['fade', 'Desvanecer'], ['bajar', 'Bajar']];
const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const easeOutCubic = (x) => 1 - (1 - x) ** 3;
const easeOutBounce = (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; };
function animarCapa(L, t, texto) {
  const a = L.anim || '', sal = L.animSalida || '', letras = Array.from(texto);
  const dIn = a === 'maquina' ? clamp(letras.length * 0.045, 0.4, 1.6) : a ? 0.4 : 0.15, dOut = sal ? 0.3 : 0.1;
  // sin animación, un texto que empieza en el 0 o termina con el video se ve entero: el primer cuadro es la portada (el gancho debe leerse ya)
  // «Sin animación» = el texto cambia de golpe (como en los anuncios de referencia): ni fundido de entrada ni de salida
  const pi = !a ? 1 : clamp((t - L.start) / dIn, 0, 1);
  const po = !sal ? 1 : clamp((L.end - t) / dOut, 0, 1);
  let alfa = a === 'maquina' ? 1 : a === 'pop' || a === 'rebote' || a === 'zoom' ? Math.min(1, pi * 3) : pi, esc = 1, dy = 0;
  if (a === 'pop') esc = 0.4 + 0.6 * easeOutBack(pi);
  if (a === 'zoom') esc = 1.6 - 0.6 * easeOutCubic(pi);
  if (a === 'subir') dy = (1 - easeOutCubic(pi)) * 70;
  if (a === 'rebote') dy = -(1 - easeOutBounce(pi)) * 110;
  if (sal === 'bajar') dy += (1 - po) * 70;
  alfa = Math.min(alfa, po);
  return { alfa, esc, dy, texto: a === 'maquina' ? letras.slice(0, Math.max(1, Math.ceil(letras.length * pi))).join('') : texto };
}
/* Lo seleccionado en el editor (como en un editor multipista): un clip, un texto o la canción. */
const SEL = { tipo: null, id: null };
function dibujarCapas(t) {
  R.cajas = new Map();
  const quieto = !R.playing && !R.exporting; // en pausa el texto se ve entero, para editarlo
  for (const L of P.texts) {
    let texto = textoDe(L);
    if (t < L.start || t >= L.end || !texto) continue;
    const an = quieto ? { alfa: 1, esc: 1, dy: 0, texto } : animarCapa(L, t, texto); texto = an.texto;
    cx.save(); cx.globalAlpha = clamp(an.alfa, 0, 1);
    const ox = ((L.x ?? 50) - 50) / 100 * W; if (ox) cx.translate(ox, 0);
    const pivY = H * L.y / 100 + an.dy, giro = (L.rot || 0) * Math.PI / 180;
    if (giro) { cx.translate(W / 2, pivY); cx.rotate(giro); cx.translate(-W / 2, -pivY); }
    if (an.esc !== 1 || an.dy) { const cy = H * L.y / 100; cx.translate(W / 2, cy + an.dy); cx.scale(an.esc, an.esc); cx.translate(-W / 2, -cy); }
    const fam = FUENTES[L.fuente] || FUENTES.sans; cargarFuente(L.fuente || 'sans');
    R.caja = null; if (L.kind === 'comentario') capaComentario(L, fam, texto); else capaSimple(L, fam, texto);
    cx.restore();
    if (R.caja) R.cajas.set(L.id, { x: R.caja.x + ox, y: R.caja.y + an.dy, w: R.caja.w, h: R.caja.h, rot: giro, px: W / 2 + ox, py: pivY });
  }
  if (R.exporting) return;
  if (R.guiaV || R.guiaH) { // guías de centrado magnético
    cx.save(); cx.strokeStyle = '#25f4ee'; cx.lineWidth = 3; cx.setLineDash([14, 10]); cx.beginPath();
    if (R.guiaV) { cx.moveTo(W / 2, 0); cx.lineTo(W / 2, H); }
    if (R.guiaH) { cx.moveTo(0, H / 2); cx.lineTo(W, H / 2); }
    cx.stroke(); cx.restore();
  }
  const c = SEL.tipo === 'texto' && R.cajas.get(SEL.id);
  if (c) marcoSeleccion(c);
}
const ASA_GIRO = 60;
/** Marco de lo seleccionado en el visor, girado con el objeto: esquina para escalar y asa de arriba para girar. */
function marcoSeleccion(c, color = '#ffffff') {
  {
    cx.save(); if (c.rot) { cx.translate(c.px, c.py); cx.rotate(c.rot); cx.translate(-c.px, -c.py); }
    const rx = c.x + c.w / 2, ry = c.y - 10 - ASA_GIRO;
    cx.strokeStyle = color; cx.lineWidth = 3; cx.shadowColor = 'rgba(0,0,0,.5)'; cx.shadowBlur = 6;
    cx.beginPath(); cx.moveTo(rx, c.y - 10); cx.lineTo(rx, ry + 18); cx.stroke();
    cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(rx, ry, 18, 0, Math.PI * 2); cx.fill();
    cx.save(); cx.shadowBlur = 0; cx.strokeStyle = '#000'; cx.lineWidth = 3; cx.beginPath(); cx.arc(rx, ry, 8, -Math.PI * 0.85, Math.PI * 0.55); cx.stroke();
    const fx = rx + 8 * Math.cos(Math.PI * 0.55), fy = ry + 8 * Math.sin(Math.PI * 0.55); cx.beginPath(); cx.moveTo(fx - 6, fy - 1); cx.lineTo(fx, fy); cx.lineTo(fx + 1, fy - 6); cx.stroke(); cx.restore();
    cx.strokeStyle = color;
    rr(c.x - 10, c.y - 10, c.w + 20, c.h + 20, 14); cx.stroke();
    cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(c.x + c.w + 10, c.y + c.h + 10, 20, 0, Math.PI * 2); cx.fill();
    cx.shadowBlur = 0; cx.strokeStyle = '#000'; cx.lineWidth = 3.5; cx.beginPath();
    const hx = c.x + c.w + 10, hy = c.y + c.h + 10; cx.moveTo(hx - 8, hy - 8); cx.lineTo(hx + 8, hy + 8); cx.moveTo(hx + 1, hy + 8); cx.lineTo(hx + 8, hy + 8); cx.lineTo(hx + 8, hy + 1); cx.moveTo(hx - 1, hy - 8); cx.lineTo(hx - 8, hy - 8); cx.lineTo(hx - 8, hy - 1); cx.stroke();
    cx.restore();
  }
  if (R.angulo != null) { // grados mientras se gira
    const t = `${Math.round(R.angulo)}°`; cx.save(); cx.font = '700 30px -apple-system,system-ui,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    const w = cx.measureText(t).width + 28; rr(c.px - w / 2, c.py - 22, w, 44, 22); cx.fillStyle = 'rgba(0,0,0,.72)'; cx.fill(); cx.fillStyle = '#fff'; cx.fillText(t, c.px, c.py + 1); cx.restore();
  }
}
let pestana = 'clip';
/** Dibuja el cuadro del tiempo R.t en el lienzo (lo usan la vista previa y la exportación cuadro a cuadro). */
function pintarCuadro() {
  const k = cv.width / W;
  cx.setTransform(k, 0, 0, k, 0, 0);
  cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
  if (P && P.segs.length) {
    const s = P.segs[R.activo], el = R.els[R.activo];
    if (s && el) dibujarVideo(el, s);
    dibujarSobre(R.t); dibujarTapas(R.t); dibujarCapas(R.t);
    const zs = !R.exporting && (pestana === 'extras' || SEL.tipo === 'sobre') && P.sobre?.[R.sobreSel], os = zs && R.sobre.get(zs.id);
    if (os) {
      const r = rectSobre(zs, os);
      if (zs.forma === 'completo') { cx.strokeStyle = '#2f7cf6'; cx.lineWidth = 4; cx.setLineDash([12, 8]); cx.strokeRect(r.x, r.y, r.w, r.h); cx.setLineDash([]); }
      else if (activaEn(zs, R.t)) marcoSeleccion({ ...r, rot: (zs.rot || 0) * Math.PI / 180, px: r.x + r.w / 2, py: r.y + r.h / 2 }, '#4c8dff');
    }
    if (!R.exporting && pestana === 'tapar' && P.tapas[R.tapaSel]) {
      const z = P.tapas[R.tapaSel]; cx.strokeStyle = '#2f7cf6'; cx.lineWidth = 4; cx.setLineDash([12, 8]);
      cx.strokeRect(z.x / 100 * W, z.y / 100 * H, z.w / 100 * W, z.h / 100 * H); cx.setLineDash([]);
      cx.fillStyle = '#2f7cf6'; cx.fillRect((z.x + z.w) / 100 * W - 18, (z.y + z.h) / 100 * H - 18, 26, 26);
    }
  }
}
function cuadro() {
  if (R.rapido) { requestAnimationFrame(cuadro); return; } // la exportación rápida dibuja ella misma cada cuadro
  pintarCuadro();
  if (!R.exporting) {
    $('#tiempo').textContent = `${fmt(R.t)} / ${fmt(R.total)}`;
    $('#t-actual').textContent = reloj(R.t); $('#t-total').textContent = reloj(R.total);
    if (document.activeElement !== $('#pos')) $('#pos').value = R.t;
    if (R.iconoPlay !== R.playing) { R.iconoPlay = R.playing; $('#btn-play').innerHTML = R.playing ? ICONO_PAUSA : ICONO_PLAY; }
    sincronizarTimeline();
  }
  requestAnimationFrame(cuadro);
}

/* ---------- proyectos ---------- */
const leerProyectos = () => leer('ev_proyectos', []);
let tGuardar = null;
function guardarProyecto() {
  if (!P) return; clearTimeout(tGuardar);
  tGuardar = setTimeout(() => {
    P.actualizado = ahora();
    guardar('ev_proyectos', [P, ...leerProyectos().filter((x) => x.id !== P.id)].slice(0, 60));
    anotarHistoria(); dibujarPistaTextos();
  }, 300);
}
function nuevaCapa(kind = 'texto', extra = {}) {
  return {
    id: nuevoId('l'), kind, text: kind === 'comentario' ? '¿Dónde lo compro? 😍' : kind === 'caption' ? 'Escribe aquí el caption' : 'Tu texto aquí',
    start: 0, end: Math.min(R.total || 3, 3), y: kind === 'comentario' ? 62 : kind === 'caption' ? 80 : 32, size: kind === 'caption' ? 44 : 64, color: '#ffffff',
    estilo: kind === 'caption' ? 'caja' : 'contorno', ancho: kind === 'caption' ? 80 : 84, fuente: P?.fuente || P?.texts?.[0]?.fuente || 'sans', usuario: 'maria_82', avatar: kind === 'comentario' ? 'random' : '', ...extra,
  };
}
function segDe(clip, parte, molde) {
  // un corte guardado desde Rayos X es el video entero con su inicio y su fin (ini/fin)
  const a = clip.ini || 0, b = clip.fin ?? (clip.durFuente || clip.dur || 5), quiere = molde?.dur;
  return { id: nuevoId('g'), clipId: clip.id, parte, ini: a, fin: quiere ? Math.min(b, a + quiere) : b, vel: molde?.vel || 1, zoom: molde?.zoom || 1, vol: molde?.vol ?? 100, pista: 'original' };
}
/** Crea un proyecto con los clips elegidos en el asistente (o desde un molde) y lo abre. */
async function crearProyecto({ nombre, sel, k, molde = null, cancionId = null, textos = [] }) {
  const clips = new Map((await infoClips()).map((c) => [c.id, c]));
  const estructura = molde ? estructuraDe(molde) : null;
  const segs = [];
  for (const parte of PARTES) {
    const ids = sel[parte].filter((id) => clips.has(id));
    const plantillas = estructura ? estructura.filter((e) => e.parte === parte) : [];
    const n = Math.min(k[parte], ids.length);
    for (let j = 0; j < n; j++) segs.push(segDe(clips.get(ids[j]), parte, plantillas[j] || plantillas[plantillas.length - 1]));
  }
  P = {
    id: nuevoId('p'), nombre: nombre || 'Proyecto', creado: ahora(), actualizado: ahora(), segs,
    pools: { gancho: [...sel.gancho], cuerpo: [...sel.cuerpo], showcase: [...sel.showcase] },
    texts: [], tapas: [], sobre: [], pistas: [], music: { libId: cancionId ?? molde?.music?.libId ?? null, vol: molde?.music?.vol ?? 80, start: molde?.music?.start || 0 },
    origVol: molde?.origVol ?? 0, fit: molde?.fit || 'cover', calidad: leer('ev_calidad', 1080), usados: [], moldeId: molde?.id || null,
  };
  await abrirProyecto(P);
  if (molde) {
    const kx = molde.dur > 0 && R.total > 0 ? R.total / molde.dur : 1;
    const f = Math.abs(kx - 1) < 0.03 ? 1 : kx;
    P.texts = (molde.texts || []).map((t) => ({ ...nuevaCapa(t.kind || 'texto'), ...t, id: nuevoId('l'), start: +(t.start * f).toFixed(2), end: +Math.min(t.end * f, R.total).toFixed(2) }));
    P.tapas = (molde.tapas || []).map((z) => ({ ...z, id: nuevoId('z') }));
    dibujarListaTextos(); dibujarTapasLista();
  }
  if (textos.length) { P.texts.push(...capasDelAsistente(textos)); dibujarListaTextos(); }
  guardarProyecto();
}
async function abrirProyecto(p) {
  pausar(); P = p; R.sel = P.segs.length ? 0 : -1; R.tapaSel = -1; R.t = 0; R.activo = 0; R.variante = 0;
  P.tapas ||= []; P.texts ||= []; P.usados ||= []; P.pools ||= { gancho: [], cuerpo: [], showcase: [] }; P.sobre ||= []; P.pistas ||= [];
  R.sobreSel = -1; R.pistasBuf.clear();
  mostrar('editor'); activarPestana('clip'); cerrarHoja();
  $('#ed-nombre').value = P.nombre;
  await prepararSecuencia(); await ponerMusica(P.music.libId); await prepararSobre(); await prepararPistas();
  await irA(0); reiniciarHistoria();
  $('#vacio').hidden = P.segs.length > 0;
  dibujarEditor(); dibujarListaTextos(); dibujarTapasLista(); dibujarAudio(); dibujarMultiplicar(); dibujarCalidad(); dibujarExtras();
}
async function dibujarInicio() {
  const h = new Date().getHours();
  $('#saludo').textContent = h < 12 ? 'Buenos días.' : h < 19 ? 'Buenas tardes.' : 'Buenas noches.';
  const ps = leerProyectos();
  $('#n-proyectos').textContent = ps.length; $('#n-videos').textContent = leer('ev_n_videos', 0);
  const cont = $('#lista-proyectos'); cont.innerHTML = '';
  if (!ps.length) { cont.innerHTML = '<p class="nota">Aún no hay proyectos. Pulsa «Nuevo proyecto» para montar el primero.</p>'; return; }
  const clips = new Map((await infoClips()).map((c) => [c.id, c]));
  for (const p of ps) {
    const d = document.createElement('div'); d.className = 'tarjeta proyecto'; d.dataset.id = p.id;
    const mini = clips.get(p.segs[0]?.clipId)?.mini;
    const dur = p.segs.reduce((a, s) => a + durSeg(s), 0);
    d.innerHTML = `${mini ? `<img alt="" src="${mini}">` : '<img alt="">'}<div class="info"><b></b><span class="nota">${p.segs.length} clip${p.segs.length === 1 ? "" : "s"} · ${fmt(dur)} s · ${new Date(p.actualizado).toLocaleDateString()}</span></div>
      <div class="acciones"><button data-a="abrir">Abrir</button><button data-a="dup">Duplicar</button><button data-a="borrar" class="peligro">🗑</button></div>`;
    $('b', d).textContent = p.nombre; cont.appendChild(d);
  }
}
$('#lista-proyectos').addEventListener('click', async (e) => {
  const card = e.target.closest('.proyecto'); if (!card) return;
  const a = e.target.dataset.a || 'abrir', ps = leerProyectos(), p = ps.find((x) => x.id === card.dataset.id); if (!p) return;
  if (a === 'abrir') await abrirProyecto(p);
  if (a === 'dup') { guardar('ev_proyectos', [{ ...structuredClone(p), id: nuevoId('p'), nombre: p.nombre + ' (copia)', usados: [], actualizado: ahora() }, ...ps]); dibujarInicio(); }
  if (a === 'borrar' && confirm(`¿Borrar el proyecto «${p.nombre}»? Los clips siguen en tu biblioteca.`)) { guardar('ev_proyectos', ps.filter((x) => x.id !== p.id)); dibujarInicio(); }
});
$('#ed-nombre').oninput = (e) => { if (P) { P.nombre = e.target.value; guardarProyecto(); } };

/* ---------- asistente: nuevo proyecto / usar molde ---------- */
const AS = { modo: 'nuevo', molde: null, pasos: [], i: 0, sel: {}, k: {}, cancion: null, textos: [] };
function estructuraDe(m) {
  if (m.estructura?.length) return m.estructura;
  return [{ parte: 'cuerpo', dur: m.dur || 15, vel: 1, zoom: 1, vol: 100 }]; // moldes antiguos: un solo clip
}
function empezarAsistente(molde = null) {
  AS.modo = molde ? 'molde' : 'nuevo'; AS.molde = molde; AS.i = 0; AS.cancion = molde?.music?.libId ?? null; AS.textos = []; AS.grupo = 'cuerpo';
  AS.sel = { gancho: [], cuerpo: [], showcase: [] };
  if (molde) {
    const e = estructuraDe(molde); AS.k = Object.fromEntries(PARTES.map((p) => [p, e.filter((x) => x.parte === p).length]));
    AS.pasos = [...PARTES.filter((p) => AS.k[p] > 0), 'textos', 'cancion'];
  } else { AS.k = { gancho: 1, cuerpo: 1, showcase: 1 }; AS.pasos = [...PARTES, 'textos', 'cancion']; }
  mostrar('asistente'); pasoAsistente();
}
const AYUDAS = {
  gancho: ['Escoge los ganchos', 'Lo que se ve en el primer segundo. Elige varios: al multiplicar, cada video usa uno distinto.'],
  cuerpo: ['Escoge los clips de cuerpo', 'El producto en uso. Puedes elegirlos de varias carpetas.'],
  showcase: ['Escoge los clips de showcase', 'El producto de cerca: aquí cae el drop de la canción.'],
  textos: ['Escribe los textos', 'Piensa en quién lo compraría y qué siente. Mezcla gatillos (abre «Ideas»: son ejemplos para adaptar, no reglas) y usa palabras que tu público busca. El texto del viral, traducido, es un buen punto de partida. Cada texto puede tener variantes: escríbelas separadas con «||» o pega una lista (una por línea) y cada video usará una distinta.'],
  cancion: ['Elige la canción', 'Usa la misma canción del video viral. Si la cambias, que sea del mismo género y transmita la misma emoción. Su drop caerá al empezar el showcase.'],
};
async function pasoAsistente() {
  const paso = AS.pasos[AS.i], esParte = PARTES.includes(paso);
  $('#as-pasos').textContent = `Paso ${AS.i + 1} de ${AS.pasos.length}${AS.molde ? ` · Molde «${AS.molde.name}»` : ''}`;
  $('#as-titulo').textContent = AYUDAS[paso][0]; $('#as-ayuda').textContent = AYUDAS[paso][1];
  for (const id of ['#as-cuantos', '#as-grid', '#as-carpeta']) $(id).hidden = !esParte;
  $('#as-f-clips').closest('label').hidden = !esParte;
  $('#as-canciones').hidden = paso !== 'cancion'; $('#as-textos').hidden = paso !== 'textos';
  $('#as-saltar').hidden = !(esParte && AS.modo !== 'molde') && paso !== 'textos';
  $('#as-atras').hidden = AS.i === 0;
  $('#as-sig').textContent = AS.i === AS.pasos.length - 1 ? 'Crear proyecto' : 'Siguiente';
  if (paso === 'textos') { dibujarAsTextos(); return; }
  if (esParte) {
    $('#as-cuantos-txt').textContent = `¿Cuántos clips de ${paso} quieres en cada video?`;
    $('#as-n').textContent = AS.k[paso];
    $('#as-cuantos').querySelectorAll('button').forEach((b) => { b.disabled = AS.modo === 'molde'; });
    llenarCarpetas($('#as-carpeta'), true);
    const todos = await infoClips();
    cuadricula($('#as-grid'), todos.filter((c) => $('#as-carpeta').value === '__todas' || c.carpeta === $('#as-carpeta').value), { marcados: AS.sel[paso] });
  } else {
    const cs = (await DB.todos('canciones')).sort((a, b) => b.fecha - a.fecha);
    const cont = $('#as-canciones'); cont.innerHTML = '';
    const op = (id, nombre, det) => {
      const d = document.createElement('label'); d.className = 'tarjeta'; d.style.flexDirection = 'row'; d.style.alignItems = 'center';
      d.innerHTML = `<input type="radio" name="as-c"><span style="flex:1"><b></b><br><small class="suave">${det}</small></span>`;
      $('b', d).textContent = nombre; const r = $('input', d); r.checked = AS.cancion === id; r.onchange = () => { AS.cancion = id; };
      cont.appendChild(d);
    };
    op(null, 'Sin canción', 'Puedes ponerla después');
    for (const c of cs) op(c.id, c.nombre, `${fmt(c.dur)} s · ${c.drop == null ? 'sin drop marcado' : 'drop en ' + fmt(c.drop) + ' s'}`);
    if (!cs.length) cont.insertAdjacentHTML('beforeend', '<p class="nota">No tienes canciones todavía. Añádelas en la sección Canciones.</p>');
  }
}
$('#as-carpeta').onchange = pasoAsistente;
/* Paso «Textos»: textos con variantes, su estilo y cuándo salen. Se ponen al crear el proyecto. */
const CUANDO_TEXTO = { cadena: 'En cadena (lo que tarda en leerse)', inicio: 'Al inicio (3 s)', todo: 'Todo el video', showcase: 'Desde el showcase', final: 'Al final (3 s)' };
function opcionesEstilo() {
  return [['viral', 'Viral: blanco, contorno fino, arriba'], ['texto', 'Texto'], ['caption', 'Caption'], ['comentario', 'Comentario'], ...leerEstilos().map((e) => ['e:' + e.id, '★ ' + e.nombre])];
}
/* Los textos se agrupan por parte del video, igual que los clips: cada parte tiene su propio grupo de ideas.
   El gancho puede quedarse SIN texto (gancho visual); el cuerpo y el showcase llevan las ideas de lectura. */
const GRUPOS_TEXTO = {
  gancho: ['Gancho', 'Opcional. Si el gancho es visual (que lo que se ve ya detenga el dedo), déjalo sin texto. Si lo usas: curiosidad o identificación, corto.'],
  cuerpo: ['Cuerpo', 'Aquí se explica: dolor → alivio, lo concreto, prueba social. Varias ideas en cadena, una tras otra.'],
  showcase: ['Showcase', 'El producto de cerca y el drop: emoción y cierre (qué hacer después).'],
  todo: ['Todo el video', 'Un texto que no depende de la parte (por ejemplo, uno fijo arriba todo el tiempo).'],
};
AS.grupo = 'cuerpo';
const gruposVisibles = () => [...PARTES.filter((p) => AS.pasos.includes(p)), 'todo'];
const CUANDO_PARTE = { cadena: 'En cadena dentro de esta parte', inicio: 'Al inicio de esta parte (3 s)', todo: 'Durante toda esta parte' };
const avisoGrupo = () => { $('#as-grupo-activo').textContent = `Las ideas y los textos guardados que toques se añaden a: ${GRUPOS_TEXTO[AS.grupo][0]}.`; };
function tarjetaTexto(t, i) {
  const d = crear('div', { className: 'tarjeta' }); d.dataset.i = i;
  const ta = crear('textarea', { rows: 2, value: t.text, placeholder: 'Tu texto… (variantes: uno || otro)' }); ta.dataset.f = 'text';
  const se = crear('select'); se.dataset.f = 'estilo';
  for (const [v, n] of opcionesEstilo()) se.append(crear('option', { value: v, textContent: n }));
  se.value = t.estilo; if (se.value !== t.estilo) se.value = 'viral';
  const sc = crear('select'); sc.dataset.f = 'cuando';
  for (const [v, n] of Object.entries((t.parte || 'todo') === 'todo' ? CUANDO_TEXTO : CUANDO_PARTE)) sc.append(crear('option', { value: v, textContent: n }));
  sc.value = t.cuando; if (sc.value !== t.cuando) { sc.value = 'cadena'; t.cuando = 'cadena'; }
  const nv = (t.text || '').split('||').filter((x) => x.trim()).length;
  const fila = crear('div', { className: 'fila' }); fila.append(se, sc);
  const pie = crear('div', { className: 'fila' });
  const ac = crear('div', { className: 'acciones' }); ac.append(botonA('Quitar', 'quitar', 'peligro'));
  pie.append(crear('small', { className: 'suave', textContent: nv > 1 ? `${nv} variantes` : '' }), ac); pie.style.justifyContent = 'space-between';
  d.append(ta, crear('p', { className: 'nota consejo', textContent: revisarTexto(t.text) }), fila, pie);
  return d;
}
function dibujarAsTextos() {
  const cont = $('#as-lista-textos'); cont.innerHTML = '';
  const base = AS.molde?.texts?.length || 0;
  if (base) cont.append(crear('p', { className: 'nota', textContent: `El molde ya trae ${base} ${base === 1 ? 'texto' : 'textos'}. Los que escribas aquí se suman.` }));
  if (!gruposVisibles().includes(AS.grupo)) AS.grupo = 'todo';
  for (const g of gruposVisibles()) {
    const sec = crear('div', { className: 'grupo-textos' + (AS.grupo === g ? ' activo' : '') }); sec.dataset.g = g;
    const cab = crear('div', { className: 'fila' }); cab.style.justifyContent = 'space-between';
    cab.append(crear('b', { textContent: GRUPOS_TEXTO[g][0] }));
    const mas = crear('button', { className: 'btn chico', textContent: '＋ Idea de texto' }); mas.type = 'button'; mas.dataset.a = 'mas-grupo'; cab.append(mas);
    sec.append(cab, crear('p', { className: 'nota', textContent: GRUPOS_TEXTO[g][1] }));
    const mios = AS.textos.map((t, i) => [t, i]).filter(([t]) => (t.parte || 'todo') === g);
    for (const [t, i] of mios) sec.append(tarjetaTexto(t, i));
    if (!mios.length) sec.append(crear('p', { className: 'nota suave', textContent: g === 'gancho' ? '✓ Sin texto: gancho visual.' : 'Sin textos en esta parte.' }));
    cont.append(sec);
  }
  avisoGrupo();
  const ideas = $('#as-ideas-textos'); ideas.innerHTML = '';
  for (const g of GATILLOS) {
    ideas.append(crear('p', { className: 'nota', innerHTML: '' }));
    const p = ideas.lastChild; p.append(crear('b', { textContent: g.n + ': ' }), g.p + (g.va ? ` (Suele ir en: ${g.va}.)` : ''));
    const fila = crear('div', { className: 'chips' });
    for (const t of g.ej) { const c = crear('button', { className: 'chip', textContent: t }); c.type = 'button'; c.dataset.t = t; fila.append(c); }
    ideas.append(fila);
  }
  const lib = $('#as-lib-textos'); lib.innerHTML = ''; const ts = leerTextos();
  $('#as-lib-caja').hidden = !ts.length;
  for (const { texto } of ts) { const c = crear('button', { className: 'chip', textContent: texto }); c.type = 'button'; c.dataset.t = texto; lib.append(c); }
}
function nuevoAsTexto(text = '', parte = AS.grupo) { AS.grupo = parte; AS.textos.push({ text, parte, estilo: AS.textos.at(-1)?.estilo || 'viral', cuando: 'cadena' }); dibujarAsTextos(); }
/* Ideas por gatillo psicológico (marketing y neuromarketing). Son EJEMPLOS para adaptar al producto y a su público, no reglas. */
const GATILLOS = [
  { n: 'Identificación', va: 'gancho o cuerpo', p: 'Háblale a alguien concreto: se siente visto («esto es para mí») y el algoritmo sabe a quién enseñarlo.', ej: ['Si tienes [público], mira esto…', 'Para las que [situación concreta]…'] },
  { n: 'Curiosidad', va: 'gancho', p: 'Deja algo abierto: el cerebro quiere cerrar lo que queda a medias y se queda a ver.', ej: ['Nadie me dijo que esto existía…', 'Mira lo que pasa cuando [acción]…'] },
  { n: 'Dolor → alivio', va: 'cuerpo', p: 'Evitar un problema mueve más que ganar algo (aversión a la pérdida).', ej: ['Si estás harta de [problema], mira esto…', 'Dejé de [problema] gracias a esto…'] },
  { n: 'Prueba social', va: 'cuerpo', p: 'Si otros lo usan y les gusta, baja el miedo a comprar.', ej: ['Todo el mundo me pregunta dónde lo compré…', 'Mis hijos no paran de usarlo…'] },
  { n: 'Novedad y sorpresa', va: 'gancho', p: 'Lo nuevo e inesperado dispara la atención.', ej: ['Esto parece mentira, pero funciona…', 'No sabía que se podía hacer esto…'] },
  { n: 'Concreto', va: 'cuerpo', p: 'Lo específico se cree más que lo general: qué hace, en cuánto tiempo, como se lo contarías a un amigo.', ej: ['Es un [producto] que [lo que hace] en [tiempo]…'] },
  { n: 'Emoción', va: 'showcase', p: 'Muestra cómo se siente después: la gente compra el sentimiento, no el objeto.', ej: ['Así reaccionó [persona] cuando lo vio…', '[Persona] no para de reírse con esto…'] },
  { n: 'Cierre', va: 'showcase', p: 'Di qué hacer después, sin presión falsa ni promesas que no puedas cumplir.', ej: ['Si quieres el tuyo, está en mi perfil…', 'Te dejo dónde conseguirlo en mi perfil…'] },
];
/** Revisa un texto con principios de lectura y persuasión, y devuelve consejos cortos. */
function revisarTexto(texto) {
  const t = (texto.split('||')[0] || '').trim(); if (!t) return '';
  const pal = t.split(/\s+/).length, low = t.toLowerCase(), out = [];
  if (/\[[^\]]*\]/.test(t)) return '⚠ cambia lo que está entre [corchetes] por tu producto y tu público';
  if (/\b(tú|tu|tienes|eres|estás|te|quieres|puedes|si)\b/.test(low)) out.push('✓ le habla a alguien');
  if (/(…|\.\.\.|\bmira\b|\besto\b|nadie|no sab[ií]a|as[ií]|lo que pasa)/.test(low)) out.push('✓ deja curiosidad');
  if (/\d/.test(t)) out.push('✓ concreto');
  if (/\b(incre[ií]ble|el mejor|la mejor|producto|calidad|perfecto)\b/.test(low)) out.push('⚠ palabras vacías: di qué hace');
  if (t.length > 6 && t === t.toUpperCase()) out.push('⚠ todo en mayúsculas cansa');
  out.push(pal > 14 ? `⚠ ${pal} palabras: ~${tiempoLectura(t).toFixed(1)} s de lectura, recórtalo` : `~${tiempoLectura(t).toFixed(1)} s de lectura`);
  return out.join(' · ');
}
$('#as-mas-texto').onclick = () => nuevoAsTexto();
$('#as-pegar-textos').onclick = () => {
  const s = prompt('Pega tus textos, uno por línea. Se guardan como variantes de un mismo texto: cada video usará uno distinto.'); if (!s) return;
  const xs = s.split(/\r?\n/).map((x) => x.replace(/\|\|/g, ' ').trim()).filter(Boolean); if (!xs.length) return;
  nuevoAsTexto(xs.join(' || '));
};
for (const id of ['#as-lib-textos', '#as-ideas-textos']) $(id).addEventListener('click', (e) => { if (e.target.dataset.t) nuevoAsTexto(e.target.dataset.t); });
$('#as-lista-textos').addEventListener('input', (e) => {
  const d = e.target.closest('.tarjeta'), f = e.target.dataset.f; if (!d || !f) return;
  AS.textos[+d.dataset.i][f] = e.target.value;
  if (f === 'text') { $('.consejo', d).textContent = revisarTexto(e.target.value); const nv = e.target.value.split('||').filter((x) => x.trim()).length; $('small', d).textContent = nv > 1 ? `${nv} variantes` : ''; }
});
$('#as-lista-textos').addEventListener('click', (e) => {
  if (e.target.dataset.a === 'mas-grupo') { nuevoAsTexto('', e.target.closest('.grupo-textos').dataset.g); return; }
  const gs = e.target.closest('.grupo-textos');
  if (gs && gs.dataset.g !== AS.grupo && e.target.dataset.a !== 'quitar') { AS.grupo = gs.dataset.g; avisoGrupo(); document.querySelectorAll('.grupo-textos').forEach((x) => x.classList.toggle('activo', x === gs)); }
  if (e.target.dataset.a !== 'quitar') return; AS.textos.splice(+e.target.closest('.tarjeta').dataset.i, 1); dibujarAsTextos();
});
/** Convierte los textos del asistente en capas, con sus tiempos según el video ya montado. */
/** Segundos que tarda en leerse un texto a ritmo normal (con variantes «||», la media). */
function tiempoLectura(texto) {
  const vs = texto.split('||').map((x) => x.trim()).filter(Boolean);
  const pal = vs.reduce((n, v) => n + v.split(/\s+/).length, 0) / Math.max(1, vs.length);
  return Math.max(1.5, 0.8 + pal * 0.32);
}
/** Tramo [inicio, fin] de una parte del video ya montado (null si no tiene clips). */
function tramoDeParte(parte) {
  const segs = P?.segs || []; const is = segs.map((s, i) => (s.parte === parte ? i : -1)).filter((i) => i >= 0);
  if (!is.length) return null;
  const j = is.at(-1); return [R.starts[is[0]], R.starts[j] + durSeg(segs[j])];
}
function capasDelAsistente(textos) {
  const T = R.total || 3, sc = inicioShowcase();
  textos = textos.filter((t) => t.text.trim());
  // Cada grupo (una parte o «todo el video») tiene su propio tramo; «en cadena» reparte sus textos uno tras otro dentro de ese tramo según lo que tardan en leerse.
  const tramo = new Map(), rango = (t) => { const p = t.parte || 'todo'; return p === 'todo' ? [0, T] : tramoDeParte(p); };
  const grupos = new Map();
  for (const t of textos) { const r = rango(t); if (!r) continue; const k = (t.parte || 'todo') + (t.cuando === 'cadena' ? ':c' : ''); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(t); }
  for (const [k, xs] of grupos) {
    if (!k.endsWith(':c')) continue;
    const [a0, b0] = rango(xs[0]), lect = xs.map((t) => tiempoLectura(t.text)), kk = (b0 - a0) / (lect.reduce((a, b) => a + b, 0) || 1); let t0 = a0;
    xs.forEach((t, i) => { const d = lect[i] * kk; tramo.set(t, [t0, i === xs.length - 1 ? b0 : t0 + d]); t0 += d; });
  }
  const out = [];
  for (const t of textos) {
    const r = rango(t); if (!r) continue; const [r0, r1] = r, parte = (t.parte || 'todo') !== 'todo';
    const [a, b] = tramo.get(t) || (t.cuando === 'todo' ? [r0, r1] : parte && t.cuando === 'inicio' ? [r0, Math.min(r1, r0 + 3)] : t.cuando === 'showcase' ? [sc ?? 0, T] : t.cuando === 'final' ? [Math.max(0, T - 3), T] : [0, Math.min(T, 3)]);
    const es = t.estilo.startsWith('e:') ? leerEstilos().find((x) => 'e:' + x.id === t.estilo) : null;
    const capa = es ? { ...structuredClone(es.capa) } : t.estilo === 'viral' ? nuevaCapa('texto', { estilo: 'fino', y: 16, size: 52, ancho: 80 }) : nuevaCapa(t.estilo);
    out.push({ ...capa, id: nuevoId('l'), text: t.text.trim(), start: +a.toFixed(2), end: +b.toFixed(2) });
  }
  return out;
}
$('#as-grid').addEventListener('click', (e) => {
  const card = e.target.closest('.clip'); if (!card) return;
  const paso = AS.pasos[AS.i], id = card.dataset.id, xs = AS.sel[paso];
  AS.sel[paso] = xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]; pasoAsistente();
});
$('#as-cuantos').addEventListener('click', (e) => {
  const d = +e.target.dataset.d; if (!d) return; const p = AS.pasos[AS.i];
  AS.k[p] = clamp(AS.k[p] + d, 1, 8); $('#as-n').textContent = AS.k[p];
});
$('#as-f-clips').onchange = async (e) => {
  const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return;
  const carpeta = $('#as-carpeta').value === '__todas' ? 'General' : $('#as-carpeta').value;
  const ids = await importarClips(fs, carpeta); const p = AS.pasos[AS.i]; AS.sel[p] = [...AS.sel[p], ...ids]; pasoAsistente();
};
$('#as-atras').onclick = () => { AS.i = Math.max(0, AS.i - 1); pasoAsistente(); };
$('#as-saltar').onclick = () => { const p = AS.pasos[AS.i]; if (p === 'textos') AS.textos = []; else { AS.sel[p] = []; AS.k[p] = 0; } AS.i++; pasoAsistente(); };
$('#as-sig').onclick = async () => {
  const p = AS.pasos[AS.i];
  if (PARTES.includes(p) && !AS.sel[p].length) {
    if (AS.modo === 'molde') { alert(`Elige al menos un clip de ${p}.`); return; }
    AS.k[p] = 0;
  } else if (PARTES.includes(p) && AS.k[p] === 0) AS.k[p] = 1;
  if (AS.i < AS.pasos.length - 1) { AS.i++; pasoAsistente(); return; }
  if (!PARTES.some((x) => AS.sel[x].length && AS.k[x] > 0)) { alert('Faltan clips: vuelve atrás y elige al menos uno.'); return; }
  const nombre = AS.molde ? AS.molde.name : `Proyecto ${leerProyectos().length + 1}`;
  await crearProyecto({ nombre, sel: AS.sel, k: AS.k, molde: AS.molde, cancionId: AS.cancion, textos: AS.textos });
};
$('#btn-nuevo').onclick = () => empezarAsistente();
$('#btn-usar-molde').onclick = () => {
  const cont = $('#dlg-lista-moldes'); cont.innerHTML = '';
  const ms = leerMoldes();
  if (!ms.length) cont.innerHTML = '<p class="nota">Aún no tienes moldes. Monta un video y pulsa «Guardar molde».</p>';
  for (const m of ms) {
    const e = estructuraDe(m), b = document.createElement('button'); b.type = 'button'; b.className = 'tarjeta'; b.style.textAlign = 'left';
    b.innerHTML = `<b></b><span class="nota">${PARTES.map((p) => `${e.filter((x) => x.parte === p).length} ${p}`).join(' · ')} · ${m.texts.length} textos · ${fmt(m.dur)} s</span>`;
    $('b', b).textContent = m.name; b.onclick = () => { $('#dlg-moldes').close(); empezarAsistente(m); };
    cont.appendChild(b);
  }
  $('#dlg-moldes').showModal();
};
$('#btn-ir-multiplicar').onclick = async () => {
  const p = leerProyectos()[0]; if (!p) { empezarAsistente(); return; }
  await abrirProyecto(p); activarPestana('multiplicar'); abrirHoja('Multiplicar');
};

/* ---------- editor: línea de tiempo y clip seleccionado ---------- */
function activarPestana(n) {
  pestana = n;
  for (const b of $$('.pestanas button')) b.classList.toggle('activa', b.dataset.tab === n);
  for (const p of $$('[data-panel]')) p.hidden = p.dataset.panel !== n;
  if (n === 'multiplicar') dibujarMultiplicar();
  if (n === 'extras') dibujarExtras();
}
$$('.pestanas button[data-tab]').forEach((b) => { b.onclick = () => activarPestana(b.dataset.tab); });
const ICONO_PLAY = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor"/></svg>';
const ICONO_PAUSA = '<svg viewBox="0 0 24 24" width="26" height="26"><rect x="6" y="4" width="4" height="16" rx="1.2" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1.2" fill="currentColor"/></svg>';
/* Línea de tiempo de editor multipista: el cabezal queda fijo al centro y las pistas se deslizan por debajo. */
const pxSeg = () => clamp(64 * (R.zoomTl || 1), 12, 260);
function dibujarEditor() {
  calcular();
  const px = pxSeg(); R.px = px; const ancho = Math.max(1, R.total * px);
  const fila = $('#tl-clips'), altoFila = fila.clientHeight || 58; fila.innerHTML = ''; // medir antes de vaciar: leer medidas a medio construir recorta el desplazamiento
  P.segs.forEach((s, i) => {
    const c = R.clips.get(s.clipId), d = document.createElement('div');
    const esSel = SEL.tipo === 'clip' && i === R.sel; d.className = `tl-seg ${s.parte}${esSel ? ' sel' : ''}`; d.dataset.i = i; d.style.width = Math.max(8, durSeg(s) * px) + 'px';
    d.innerHTML = `<span>${NOMBRE_PARTE[s.parte]} · ${fmt(durSeg(s))}s</span>${esSel ? '<i class="asa izq" data-asa="izq"></i><i class="asa der" data-asa="der"></i>' : ''}`;
    fila.appendChild(d);
    if (!pintarTira(d, s, px, altoFila)) { if (c?.mini) d.style.backgroundImage = `url(${c.mini})`; if (!R.exporting) pedirTira(s.clipId); }
  });
  const mas = crear('button', { className: 'tl-mas', title: 'Añadir clip', innerHTML: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' }); mas.type = 'button'; mas.dataset.a = 'add-clip'; fila.append(mas);
  // regla de segundos
  const regla = $('#tl-regla'); regla.innerHTML = ''; regla.style.width = ancho + 'px';
  const paso = px >= 50 ? 1 : px >= 25 ? 2 : px >= 12 ? 5 : 10;
  for (let x = 0; x <= R.total + 0.001; x += paso / 2) {
    const m = document.createElement('i'), entero = Math.abs(x / paso - Math.round(x / paso)) < 1e-6;
    m.className = entero ? 'marca-s' : 'marca-m'; m.style.left = (x * px) + 'px'; if (entero && x > 0) m.dataset.s = `${Math.round(x)}s`; regla.append(m);
  }
  dibujarPistaTextos();
  const mus = $('#tl-cancion'); mus.innerHTML = ''; mus.style.width = ancho + 'px'; mus.classList.toggle('sel', SEL.tipo === 'musica' && !!R.musica); mus.classList.toggle('vacia', !R.musica);
  if (R.musica) {
    mus.insertAdjacentHTML('beforeend', '<span class="nombre"></span>'); mus.firstChild.textContent = R.musica.nombre;
    const sc = inicioDrop();
    if (R.musica.drop != null && sc != null && R.total) { const m = document.createElement('div'); m.className = 'drop'; m.style.left = (sc * px) + 'px'; mus.appendChild(m); }
    if (R.total) { pintarOndaPista(mus, ancho, px); pintarPinDrop(mus, px); }
  } else mus.innerHTML = '<span class="tl-vacia">＋ Agregar canción</span>';
  $('#pos').max = R.total || 1;
  $('#btn-play').disabled = !P.segs.length; $('#btn-exportar').disabled = !P.segs.length; $('#vacio').hidden = P.segs.length > 0;
  dibujarSeg(); requestAnimationFrame(() => sincronizarTimeline(true));
}
/* Tira de fotogramas de cada clip: se sacan en segundo plano, uno por clip a la vez, y quedan en memoria. */
const TIRAS = new Map(), tiraPend = new Set(); let tiraCola = Promise.resolve(), tiraRedibujo = 0;
function pedirTira(clipId) {
  if (TIRAS.has(clipId) || tiraPend.has(clipId)) return; tiraPend.add(clipId);
  tiraCola = tiraCola.then(() => sacarTira(clipId)).catch(() => null).then((t) => {
    tiraPend.delete(clipId); TIRAS.set(clipId, t || null);
    if (t && P && document.body.classList.contains('en-editor')) { clearTimeout(tiraRedibujo); tiraRedibujo = setTimeout(() => { if (!R.exporting && P) dibujarEditor(); }, 150); }
  });
}
async function sacarTira(clipId) {
  const c = await infoClip(clipId); if (!c?.blob) return null;
  const url = URL.createObjectURL(c.blob); // URL propia: la del clip la comparte el reproductor y no se puede anular
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
  const espera = (ev, ms) => new Promise((res) => { const ok = () => { clearTimeout(h); v.removeEventListener(ev, ok); res(true); }; const h = setTimeout(() => { v.removeEventListener(ev, ok); res(false); }, ms); v.addEventListener(ev, ok); });
  try {
    if (v.readyState < 2 && !(await espera('loadeddata', 6000))) return null;
    const dur = v.duration || c.dur || 0; if (!dur || !isFinite(dur) || !v.videoWidth) return null;
    const paso = Math.max(0.5, dur / 36), n = Math.max(1, Math.ceil(dur / paso)), fw = 54, fh = 96, frames = [];
    for (let i = 0; i < n; i++) {
      v.currentTime = Math.min(dur - 0.05, i * paso + paso / 2);
      if (!(await espera('seeked', 2500))) break;
      const k = document.createElement('canvas'); k.width = fw; k.height = fh; const g = k.getContext('2d');
      const e = Math.max(fw / v.videoWidth, fh / v.videoHeight), dw = v.videoWidth * e, dh = v.videoHeight * e;
      g.fillStyle = '#000'; g.fillRect(0, 0, fw, fh); g.drawImage(v, (fw - dw) / 2, (fh - dh) / 2, dw, dh); frames.push(k);
    }
    return frames.length ? { frames, paso, dur } : null;
  } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); }
}
/** Pinta en el clip de la línea de tiempo los fotogramas del tramo que usa (respeta recorte y velocidad). */
function pintarTira(d, s, px, h = 58) {
  const t = TIRAS.get(s.clipId); if (!t) return false;
  const w = Math.max(8, durSeg(s) * px), dpr = Math.min(2, devicePixelRatio || 1);
  const k = document.createElement('canvas'); k.className = 'tl-fotos'; k.width = Math.max(1, Math.min(8192, Math.ceil(w * dpr))); k.height = Math.ceil(h * dpr);
  const g = k.getContext('2d'); g.scale(k.width / w, dpr);
  const tw = h * 9 / 16;
  for (let x = 0; x < w; x += tw) { const ts = s.ini + ((x + tw / 2) / px) * s.vel; g.drawImage(t.frames[clamp(Math.floor(ts / t.paso), 0, t.frames.length - 1)], x, 0, tw + 0.5, h); }
  d.prepend(k); return true;
}
/* Forma de onda de la canción alineada con el video (con el mismo desfase con que suena). */
function picosCancion(m) {
  if (m.picosTl) return m.picosTl;
  const d = m.buffer.getChannelData(0), por = 50, paso = m.buffer.sampleRate / por, n = Math.ceil(m.buffer.duration * por), out = new Float32Array(n);
  let top = 0;
  for (let i = 0; i < n; i++) { let mx = 0; const b = Math.min(d.length, Math.floor((i + 1) * paso)); for (let j = Math.floor(i * paso); j < b; j += 8) { const v = Math.abs(d[j]); if (v > mx) mx = v; } out[i] = mx; if (mx > top) top = mx; }
  if (top > 0) for (let i = 0; i < n; i++) out[i] /= top;
  return (m.picosTl = out);
}
function pintarOndaPista(mus, ancho, px) {
  const m = R.musica; if (!m?.buffer) return;
  const pk = picosCancion(m), h = 42, dpr = Math.min(2, devicePixelRatio || 1), des = desfaseMusica(), fin = m.buffer.duration;
  const k = document.createElement('canvas'); k.className = 'onda'; k.style.width = ancho + 'px';
  k.width = Math.max(1, Math.min(8192, Math.ceil(ancho * dpr))); k.height = h * dpr;
  const g = k.getContext('2d'); g.scale(k.width / ancho, dpr); g.fillStyle = 'rgba(94,234,212,.6)';
  for (let x = 0; x < ancho; x += 4) {
    const t0 = x / px + des, t1 = (x + 3) / px + des; if (t1 < 0 || t0 > fin) continue;
    let v = 0; for (let i = Math.max(0, Math.floor(t0 * 50)), b = Math.min(pk.length - 1, Math.ceil(t1 * 50)); i <= b; i++) if (pk[i] > v) v = pk[i];
    const bh = Math.max(1.5, v * (h - 10)); g.fillRect(x, (h - bh) / 2, 3, bh);
  }
  mus.prepend(k);
}
/** Pin amarillo del drop: arrastrarlo afina dónde cae; tocarlo lleva ahí; dos toques abren el Drop Editor. Sin drop marcado, un pin hueco invita a marcarlo. */
function pintarPinDrop(mus, px) {
  const m = R.musica, sc = inicioShowcase();
  if (m.drop == null) {
    const b = crear('button', { className: 'pin-drop fantasma', title: 'Marcar el drop de esta canción en el Drop Editor', innerHTML: '<b>＋ Drop</b>' });
    b.type = 'button'; b.dataset.pin = 'nuevo'; b.style.left = ((sc ?? 0) * px) + 'px'; mus.append(b); return;
  }
  const t = m.drop - desfaseMusica(); if (t < 0 || t > R.total) return;
  const b = crear('button', { className: 'pin-drop' + (P.music.ajusteDrop ? ' ajustado' : ''), title: 'Drop: arrástralo para afinar dónde cae · tócalo para ir · dos toques abren el Drop Editor', innerHTML: '<b>Drop</b>' });
  b.type = 'button'; b.dataset.pin = 'drop'; b.style.left = (t * px) + 'px'; mus.append(b);
}
const tlScroll = $('#tl-scroll'); let tlProg = -1, tlUsuario = false, tlTimer = 0, tlPend = false;
function sincronizarTimeline(forzar = false) {
  if (!R.px || (tlUsuario && !forzar)) return; const x = R.t * R.px;
  if (forzar || Math.abs(tlScroll.scrollLeft - x) > 0.5) { tlProg = x; tlScroll.scrollLeft = x; }
}
tlScroll.addEventListener('scroll', () => {
  if (Math.abs(tlScroll.scrollLeft - tlProg) < 1.5 || R.exporting || !P) return;
  tlProg = -1; tlUsuario = true; clearTimeout(tlTimer); tlTimer = setTimeout(() => { tlUsuario = false; }, 200);
  if (R.playing) pausar();
  R.tObj = clamp(tlScroll.scrollLeft / R.px, 0, Math.max(0, R.total - 0.01));
  if (!tlPend) { tlPend = true; requestAnimationFrame(async () => { tlPend = false; await irA(R.tObj); }); }
}, { passive: true });
$('#tl-cancion').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.pin-drop'); if (!b || !R.musica || !P) return;
  e.preventDefault(); e.stopPropagation(); pausar();
  if (b.dataset.pin === 'nuevo') return; // el clic abre el Drop Editor
  const x0 = e.clientX, sc = inicioShowcase(), conShowcase = sc != null, base = conShowcase ? (P.music.ajusteDrop || 0) : (P.music.start || 0), t0 = parseFloat(b.style.left) / R.px;
  let movio = false; b.setPointerCapture(e.pointerId); b.classList.add('arrastrando');
  const mover = (ev) => {
    const dx = ev.clientX - x0; if (!movio && Math.abs(dx) < 4) return; movio = true;
    const ds = dx / R.px;
    if (conShowcase) { let a = clamp(base + ds, -3, 3); if (Math.abs(a) < 0.06) a = 0; P.music.ajusteDrop = +a.toFixed(2); b.style.left = (clamp(sc + a, 0, R.total) * R.px) + 'px'; b.classList.toggle('ajustado', !!P.music.ajusteDrop); }
    else { const t = clamp(t0 + ds, 0, Math.min(R.total, R.musica.drop)); P.music.start = +(R.musica.drop - t).toFixed(2); b.style.left = (t * R.px) + 'px'; }
  };
  const soltar = () => {
    b.removeEventListener('pointermove', mover); b.removeEventListener('pointerup', soltar); b.removeEventListener('pointercancel', soltar); b.classList.remove('arrastrando');
    const irDrop = () => irA(clamp(R.musica.drop - desfaseMusica(), 0, Math.max(0, R.total - 0.01)));
    if (movio) { guardarProyecto(); dibujarEditor(); if (pestana === 'audio') dibujarAudio(); irDrop(); return; }
    const ah = Date.now(); if (ah - (R.pinUlt || 0) < 350) { R.pinUlt = 0; abrirEnDrop(R.musica.libId); return; }
    R.pinUlt = ah; irDrop();
  };
  b.addEventListener('pointermove', mover); b.addEventListener('pointerup', soltar); b.addEventListener('pointercancel', soltar);
}, true);
$('#tl-cancion').addEventListener('click', (e) => { const pin = e.target.closest('.pin-drop'); if (pin) { if (pin.dataset.pin === 'nuevo' && R.musica) abrirEnDrop(R.musica.libId); return; } if (!R.musica) { activarPestana('audio'); abrirHoja('Audio'); return; } seleccionar(SEL.tipo === 'musica' ? null : 'musica', 'musica'); });
$('#tl-contenido').addEventListener('click', (e) => { if (e.target.id === 'tl-contenido' || e.target.id === 'tl-regla' || e.target.closest('#tl-regla')) seleccionar(null); });
// zoom de la línea de tiempo: pellizcar con dos dedos, o Ctrl + rueda en la computadora
function zoomTimeline(f) { R.zoomTl = clamp((R.zoomTl || 1) * f, 0.2, 4); dibujarEditor(); }
$('#tl-zoom').addEventListener('click', (e) => { const b = e.target.closest('[data-zoom]'); if (b && P) zoomTimeline(+b.dataset.zoom > 0 ? 1.4 : 1 / 1.4); });
tlScroll.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomTimeline(e.deltaY < 0 ? 1.12 : 1 / 1.12); }, { passive: false });
let pinza = 0;
tlScroll.addEventListener('touchstart', (e) => { if (e.touches.length === 2) pinza = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); }, { passive: true });
tlScroll.addEventListener('touchmove', (e) => {
  if (e.touches.length !== 2 || !pinza) return;
  const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  if (Math.abs(d / pinza - 1) > 0.08) { zoomTimeline(d / pinza); pinza = d; }
}, { passive: true });
tlScroll.addEventListener('touchend', () => { pinza = 0; }, { passive: true });
// recortar arrastrando los bordes blancos del clip seleccionado
$('#tl-clips').addEventListener('pointerdown', (e) => {
  const asa = e.target.closest('.asa'); if (!asa) return;
  e.preventDefault(); e.stopPropagation(); pausar();
  const d = asa.closest('.tl-seg'), i = +d.dataset.i, s = P.segs[i], dur = R.clips.get(s.clipId)?.dur || s.fin;
  const x0 = e.clientX, ini0 = s.ini, fin0 = s.fin, lado = asa.dataset.asa; asa.setPointerCapture(e.pointerId); d.classList.add('recortando');
  const mover = (ev) => {
    const delta = (ev.clientX - x0) / R.px * s.vel;
    if (lado === 'izq') s.ini = +clamp(ini0 + delta, 0, s.fin - 0.2).toFixed(2); else s.fin = +clamp(fin0 + delta, s.ini + 0.2, dur).toFixed(2);
    d.style.width = Math.max(8, durSeg(s) * R.px) + 'px'; $('span', d).textContent = `${NOMBRE_PARTE[s.parte]} · ${fmt(durSeg(s))}s`;
  };
  const soltar = async () => {
    asa.removeEventListener('pointermove', mover); asa.removeEventListener('pointerup', soltar); asa.removeEventListener('pointercancel', soltar);
    calcular(); dibujarEditor(); guardarProyecto(); await irA(lado === 'izq' ? R.starts[i] + 0.01 : R.starts[i] + Math.max(0, durSeg(s) - 0.05));
  };
  asa.addEventListener('pointermove', mover); asa.addEventListener('pointerup', soltar); asa.addEventListener('pointercancel', soltar);
});
$('#tl-clips').addEventListener('click', async (e) => {
  if (e.target.closest('[data-a="add-clip"]')) { $('#btn-add-clip').click(); return; }
  if (e.target.closest('.asa')) return;
  const d = e.target.closest('.tl-seg'); if (!d) return;
  const i = +d.dataset.i; pausar();
  if (SEL.tipo === 'clip' && R.sel === i) { seleccionar(null); return; }
  R.sel = i; seleccionar('clip', P.segs[i].id);
  if (R.t < R.starts[i] || R.t >= R.starts[i] + durSeg(P.segs[i])) await irA(R.starts[i] + 0.01);
});
/* Pista de textos: cada texto en su tiempo, como en un editor multipista. Al tocarlo se abre su tarjeta. */
function dibujarPistaTextos() {
  const fila = $('#tl-textos'); if (!fila || !P) return; fila.innerHTML = '';
  const px = R.px || 64; fila.style.width = Math.max(1, (R.total || 0) * px) + 'px';
  fila.style.height = '';
  if (!P.texts.length) { fila.innerHTML = '<span class="tl-vacia">＋ Agregar texto</span>'; return; }
  const carriles = [];
  for (const L of [...P.texts].sort((a, b) => a.start - b.start)) {
    let k = carriles.findIndex((fin) => fin <= L.start + 0.01); if (k < 0) { k = carriles.length; carriles.push(0); } carriles[k] = L.end;
    const c = crear('button', { className: 'tl-capa' + (SEL.tipo === 'texto' && SEL.id === L.id ? ' sel' : ''), textContent: (textoDe(L) || L.text || '').split('||')[0] || 'Texto' }); c.type = 'button'; c.dataset.id = L.id;
    if (c.classList.contains('sel')) c.insertAdjacentHTML('beforeend', '<i class="asa izq" data-asa="izq"></i><i class="asa der" data-asa="der"></i>');
    c.style.left = (Math.min(L.start, R.total) * px) + 'px'; c.style.width = Math.max(24, (Math.min(L.end, R.total) - Math.min(L.start, R.total)) * px - 2) + 'px';
    c.style.top = (k * 32) + 'px';
    fila.append(c);
  }
  fila.style.height = (Math.max(1, carriles.length) * 32 - 2) + 'px';
}
$('#tl-textos').addEventListener('click', async (e) => {
  if (R.ignorarClic) return;
  const c = e.target.closest('.tl-capa');
  if (!c) { if (!P.texts.length) $('#btn-add-texto').click(); else seleccionar(null); return; }
  const L = P.texts.find((x) => x.id === c.dataset.id); if (!L) return;
  pausar();
  if (SEL.tipo === 'texto' && SEL.id === L.id) { abrirEditorTexto(L, false); return; }
  seleccionar('texto', L.id);
  if (R.t < L.start || R.t >= L.end) await irA(L.start + 0.05);
});
// un texto seleccionado se arrastra para moverlo en el tiempo, y sus bordes para alargarlo o acortarlo
$('#tl-textos').addEventListener('pointerdown', (e) => {
  const c = e.target.closest('.tl-capa.sel'); if (!c) return;
  const L = P.texts.find((x) => x.id === c.dataset.id); if (!L) return;
  const modo = e.target.closest('.asa')?.dataset.asa || 'mover', x0 = e.clientX, s0 = L.start, e0 = L.end; let movio = false;
  e.preventDefault(); pausar(); c.setPointerCapture(e.pointerId);
  const mover = (ev) => {
    if (Math.abs(ev.clientX - x0) > 4) movio = true; if (!movio) return;
    const d = (ev.clientX - x0) / R.px;
    if (modo === 'izq') L.start = +clamp(s0 + d, 0, L.end - 0.2).toFixed(2);
    else if (modo === 'der') L.end = +clamp(e0 + d, L.start + 0.2, R.total).toFixed(2);
    else { const dur = e0 - s0; L.start = +clamp(s0 + d, 0, Math.max(0, R.total - dur)).toFixed(2); L.end = +(L.start + dur).toFixed(2); }
    c.style.left = (L.start * R.px) + 'px'; c.style.width = Math.max(24, (L.end - L.start) * R.px - 2) + 'px';
  };
  const soltar = () => {
    c.removeEventListener('pointermove', mover); c.removeEventListener('pointerup', soltar); c.removeEventListener('pointercancel', soltar);
    if (!movio) return; R.ignorarClic = true; setTimeout(() => { R.ignorarClic = false; }, 60);
    dibujarPistaTextos(); guardarProyecto(); irA(modo === 'der' ? L.end - 0.05 : L.start + 0.05);
  };
  c.addEventListener('pointermove', mover); c.addEventListener('pointerup', soltar); c.addEventListener('pointercancel', soltar);
});
function irATarjetaTexto(id) {
  activarPestana('textos'); abrirHoja('Texto');
  const tj = $(`#lista-textos .tarjeta[data-id="${id}"]`); if (tj) { setTimeout(() => tj.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); tj.classList.add('resaltada'); setTimeout(() => tj.classList.remove('resaltada'), 1400); }
}
/* ---------- Editor de texto a pantalla completa, estilo video vertical ---------- */
const ORDEN_ESTILOS = [['contorno', 'Borde'], ['linea', 'Fondo'], ['caja', 'Caja'], ['semi', 'Translúcido'], ['sombra', 'Sombra'], ['neon', 'Neón'], ['fino', 'Borde fino'], ['plano', 'Simple']];
const ET = { L: null, copia: null, nuevo: false };
function pintarPreviaTexto() {
  const L = ET.L, ta = $('#et-texto'); if (!L) return;
  const fam = FUENTES[L.fuente || 'sans'], peso = PESO_FUENTE[L.fuente || 'sans'] ?? 800, e = L.estilo, borde = L.colorContorno || contraste(L.color);
  const fondo = L.colorCaja || (contraste(L.color) === '#000000' ? '#ffffff' : '#000000');
  Object.assign(ta.style, { fontFamily: fam, fontWeight: e === 'fino' ? Math.min(peso, 600) : peso, color: e === 'neon' ? '#ffffff' : L.color, textAlign: L.alinear || 'center', background: 'transparent', textShadow: 'none', borderRadius: '12px' });
  if (e === 'contorno' || e === 'fino') { const w = e === 'fino' ? 1.5 : 3; ta.style.textShadow = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]].map(([x, y]) => `${x * w}px ${y * w}px 0 ${borde}`).join(','); }
  if (e === 'caja' || e === 'linea') ta.style.background = fondo;
  if (e === 'semi') ta.style.background = fondo + '8c';
  if (e === 'sombra') ta.style.textShadow = '0 3px 10px rgba(0,0,0,.7)';
  if (e === 'neon') ta.style.textShadow = `0 0 6px ${L.color}, 0 0 16px ${L.color}, 0 0 32px ${L.color}`;
  $('#et-estilo').textContent = ORDEN_ESTILOS.find((x) => x[0] === e)?.[1] || 'Estilo';
  $('#et-alinear').textContent = { left: '⇤', right: '⇥' }[L.alinear] || '≡';
  for (const b of $$('#et-colores button')) b.classList.toggle('activa', b.dataset.color === L.color);
  for (const b of $$('#et-fuentes button')) b.classList.toggle('activa', b.dataset.fuente === (L.fuente || 'sans'));
  for (const b of $$('#et-anim button')) b.classList.toggle('activa', b.dataset.anim === (L.anim || ''));
}
function abrirEditorTexto(L, nuevo, foco) {
  ET.L = L; ET.copia = JSON.stringify(L); ET.nuevo = nuevo; pausar();
  if (!$('#et-fuentes').childElementCount) {
    $('#et-colores').innerHTML = PALETA.map((c) => `<button type="button" data-color="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join('');
    $('#et-fuentes').innerHTML = LISTA_FUENTES.map(([k, n, f, w]) => `<button type="button" data-fuente="${k}" style="font-family:${f.replace(/"/g, "'")};font-weight:${w}">${n.replace(/ \(.*\)/, '')}</button>`).join('');
    $('#et-emojis').innerHTML = EMOJIS.map((x) => `<button type="button" data-emoji="${x}" aria-label="${x}">${imgEmojiHtml(x)}</button>`).join('');
    $('#et-anim').innerHTML = '<span class="et-rotulo">Animación</span>' + ANIM_ENTRADA.map(([k, n]) => `<button type="button" data-anim="${k}">${n}</button>`).join('');
  }
  $('#et-texto').value = L.text; $('#editor-texto').hidden = false; document.body.classList.add('editando-texto'); pintarPreviaTexto();
  setTimeout(() => { if (foco) { $(foco)?.scrollIntoView({ inline: 'center', block: 'nearest' }); $(foco)?.classList.add('destello'); setTimeout(() => $(foco)?.classList.remove('destello'), 900); return; } const ta = $('#et-texto'); ta.focus(); if (nuevo) ta.select(); }, 60);
}
function cerrarEditorTexto(guardarCambios) {
  const L = ET.L; if (!L) return;
  if (!guardarCambios) { const i = P.texts.findIndex((x) => x.id === L.id); if (ET.nuevo) { if (i >= 0) P.texts.splice(i, 1); } else if (i >= 0) P.texts[i] = JSON.parse(ET.copia); }
  else if (!L.text.trim()) P.texts = P.texts.filter((x) => x.id !== L.id);
  const id = L.id; ET.L = null; $('#editor-texto').hidden = true; document.body.classList.remove('editando-texto');
  if (P.texts.some((x) => x.id === id)) seleccionar('texto', id); else if (SEL.id === id) seleccionar(null);
  dibujarListaTextos(); dibujarPistaTextos(); guardarProyecto();
}
$('#et-texto').addEventListener('input', (e) => { if (ET.L) { ET.L.text = e.target.value; guardarProyecto(); } });
$('#et-listo').onclick = () => cerrarEditorTexto(true);
$('#et-emojis').addEventListener('mousedown', (e) => e.preventDefault()); // el teclado no se cierra al tocar un emoji
$('#et-cancelar').onclick = () => cerrarEditorTexto(false);
$('#et-estilo').onclick = () => { const L = ET.L, i = ORDEN_ESTILOS.findIndex((x) => x[0] === L.estilo); L.estilo = ORDEN_ESTILOS[(i + 1) % ORDEN_ESTILOS.length][0]; pintarPreviaTexto(); guardarProyecto(); };
$('#et-alinear').onclick = () => { const L = ET.L, o = ['center', 'left', 'right']; L.alinear = o[(o.indexOf(L.alinear || 'center') + 1) % 3]; pintarPreviaTexto(); guardarProyecto(); };
$('#editor-texto').addEventListener('click', (e) => {
  const L = ET.L; if (!L) return; const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.color) L.color = b.dataset.color;
  else if (b.dataset.fuente) { ponerFuenteVideo(b.dataset.fuente); }
  else if (b.dataset.emoji) { const ta = $('#et-texto'), i = ta.selectionStart ?? ta.value.length, emo = b.dataset.emoji; ta.value = ta.value.slice(0, i) + emo + ta.value.slice(ta.selectionEnd ?? i); L.text = ta.value; ta.selectionStart = ta.selectionEnd = i + emo.length; }
  else if (b.dataset.anim != null) { L.anim = b.dataset.anim; irA(L.start + 0.01).then(() => { if (!R.playing) reproducir(); setTimeout(() => R.playing && pausar(), 1500); }); }
  else return;
  pintarPreviaTexto(); guardarProyecto();
});
$('#et-mas').onclick = () => { const id = ET.L?.id; cerrarEditorTexto(true); if (id) irATarjetaTexto(id); };
function dibujarSeg() {
  const s = P.segs[R.sel];
  $('#sin-clip').hidden = !!s; $('#caja-clip').hidden = !s; if (!s) return;
  const c = R.clips.get(s.clipId), dur = c?.dur || s.fin;
  $('#clip-nombre').textContent = c?.nombre || 'Clip'; $('#clip-parte').value = s.parte;
  for (const id of ['#clip-ini', '#clip-fin']) $(id).max = dur;
  $('#clip-ini').value = s.ini; $('#clip-fin').value = s.fin;
  $('#v-ini').textContent = fmt(s.ini); $('#v-fin').textContent = fmt(s.fin); $('#v-dur').textContent = fmt(durSeg(s));
  $('#clip-vel').value = String(s.vel); $('#clip-zoom').value = s.zoom; $('#v-zoom').textContent = Math.round(s.zoom * 100);
  $('#clip-vol').value = s.vol; $('#v-vol-clip').textContent = s.vol; $('#clip-pista').value = s.pista;
  $('#btn-musica-a-lib').hidden = !R.sep.has(s.clipId);
}
function cambiarSeg(fn, recalcular = true) {
  const s = P.segs[R.sel]; if (!s) return; fn(s);
  if (recalcular) { calcular(); dibujarEditor(); } else dibujarSeg();
  guardarProyecto();
}
$('#clip-parte').onchange = (e) => cambiarSeg((s) => { s.parte = e.target.value; });
$('#clip-ini').oninput = (e) => cambiarSeg((s) => { s.ini = clamp(+e.target.value, 0, s.fin - 0.3); });
$('#clip-fin').oninput = (e) => cambiarSeg((s) => { s.fin = clamp(+e.target.value, s.ini + 0.3, R.clips.get(s.clipId)?.dur || 999); });
for (const id of ['#clip-ini', '#clip-fin']) $(id).onchange = async () => { await irA(R.starts[R.sel] + (id === '#clip-fin' ? durSeg(P.segs[R.sel]) - 0.05 : 0.01)); };
$('#clip-vel').onchange = (e) => cambiarSeg((s) => { s.vel = +e.target.value; });
$('#clip-zoom').oninput = (e) => cambiarSeg((s) => { s.zoom = +e.target.value; }, false);
$('#clip-vol').oninput = (e) => cambiarSeg((s) => { s.vol = +e.target.value; }, false);
$('#clip-pista').onchange = (e) => {
  const s = P.segs[R.sel]; if (!s) return;
  if (e.target.value !== 'original' && !R.sep.has(s.clipId)) { e.target.value = 'original'; $('#estado-separar').textContent = 'Primero pulsa «Separar voz/música».'; return; }
  cambiarSeg((x) => { x.pista = e.target.value; }, false);
  if (s.pista !== 'original' && P.origVol === 0) { P.origVol = 100; dibujarAudio(); }
};
$('#encuadre').onchange = (e) => { P.fit = e.target.value; guardarProyecto(); };
/** «Cortar en el cabezal (C)»: parte en dos el trozo que está bajo el cabezal. */
function cortarEnCabezal() {
  const i = R.starts.findLastIndex((x) => x <= R.t + 1e-3); const s = P.segs[i]; if (!s) return false;
  const corte = s.ini + (R.t - R.starts[i]) * (s.vel || 1);
  if (corte - s.ini < 0.15 || s.fin - corte < 0.15) { alert('Mueve el cabezal más adentro del trozo para cortarlo.'); return false; }
  P.segs.splice(i + 1, 0, { ...s, id: nuevoId('g'), ini: +corte.toFixed(3) }); s.fin = +corte.toFixed(3); R.sel = i + 1; return true;
}
document.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'c' || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || $('#v-editor')?.hidden) return;
  $('#caja-clip .acciones [data-c="cortar"]')?.click();
});
$('#caja-clip .acciones').addEventListener('click', async (e) => {
  const a = e.target.dataset.c; if (!a || R.sel < 0) return;
  pausar(); const i = R.sel, s = P.segs[i];
  if (a === 'izq' && i > 0) { [P.segs[i - 1], P.segs[i]] = [P.segs[i], P.segs[i - 1]]; R.sel = i - 1; }
  if (a === 'der' && i < P.segs.length - 1) { [P.segs[i + 1], P.segs[i]] = [P.segs[i], P.segs[i + 1]]; R.sel = i + 1; }
  if (a === 'dup') { P.segs.splice(i + 1, 0, { ...s, id: nuevoId('g') }); R.sel = i + 1; }
  if (a === 'quitar') { P.segs.splice(i, 1); R.sel = Math.min(i, P.segs.length - 1); }
  if (a === 'cortar' && !cortarEnCabezal()) return;
  if (a === 'cambiar') {
    const r = await elegirClips({ titulo: `Cambiar el clip de ${s.parte}` }); if (!r) return;
    const c = await infoClip(r[0]), a = c.ini || 0, b = c.fin ?? (c.dur || 5); Object.assign(s, { clipId: c.id, ini: a, fin: Math.min(b, a + (s.fin - s.ini > 0 ? Math.max(s.fin - s.ini, 1) : b - a)), pista: 'original' });
    if (!P.pools[s.parte].includes(c.id)) P.pools[s.parte].push(c.id);
  }
  if (a === 'separar') { await separar(s.clipId); return; }
  for (const el of R.els) el.dataset.clip = ''; // obliga a recargar el orden de los videos
  await prepararSecuencia(); await irA(R.starts[Math.max(0, R.sel)] || 0); dibujarEditor(); dibujarMultiplicar(); guardarProyecto();
});
$('#btn-add-clip').onclick = async () => {
  const r = await elegirClips({ titulo: 'Añadir clips al video', multi: true }); if (!r || !r.length) return;
  pausar();
  for (const id of r) { const c = await infoClip(id); if (!c) continue; const parte = P.segs.some((s) => s.parte === 'showcase') ? 'cuerpo' : 'showcase'; const s = segDe(c, P.segs.length ? parte : 'gancho'); P.segs.push(s); if (!P.pools[s.parte].includes(id)) P.pools[s.parte].push(id); }
  R.sel = P.segs.length - 1; await prepararSecuencia(); dibujarEditor(); dibujarMultiplicar(); guardarProyecto();
};
$('#btn-play').onclick = () => { if (R.playing) pausar(); else reproducir().catch((err) => { $('#estado-exp').textContent = 'No se pudo reproducir: ' + err.message; }); };
$('#pos').oninput = async (e) => { pausar(); await irA(+e.target.value); };

/* ---------- textos ---------- */
function opcionesAvatar(sel) {
  const ops = [['', 'Inicial (sin foto)'], ['random', 'Foto al azar'], ['random-m', 'Al azar: mujer'], ['random-h', 'Al azar: hombre'],
    ...R.avatares.map((a, i) => [a.id, `Foto ${i + 1} (${a.sexo === 'm' ? 'mujer' : 'hombre'})`])];
  return ops.map(([v, t]) => `<option value="${v}"${v === sel ? ' selected' : ''}>${t}</option>`).join('');
}
const OPCIONES_ESTILO = [['contorno', 'Con contorno'], ['fino', 'Contorno fino'], ['caja', 'Con caja'], ['linea', 'Caja por renglón'], ['semi', 'Caja translúcida'], ['sombra', 'Sombra'], ['neon', 'Neón'], ['plano', 'Sin adorno']].map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
/* Colores de editor móvil */
const PALETA = ['#ffffff', '#000000', '#fe2c55', '#25f4ee', '#ffd400', '#ff8a00', '#2ecc71', '#2f7cf6', '#8b5cf6', '#ff5fa2', '#a0522d', '#9ca3af'];
/* Emojis comunes. En el selector y en el video se ven con las imágenes de Apple (estilo iOS) en cualquier equipo. */
const EMOJIS = [...'😀😂🤣😍🥰😘😎🤩🥳😭😱😳🤯🤔🙄😴🤤😋😏😇🙃😬🫠🫶👏🙌🙏💪👀👇👉👆✌️🤞👌🔥✨⭐🌟💥💯✅❌⚠️❗❓💡🎉🎁🛒💸💰🏷️📦🚚⏰📌📍❤️🧡💛💚💙💜🖤🤍💔💕💖🌈☀️🌙⚡❄️🌸🌹🍀🍕🍔🍟☕🍰🐶🐱🐻🦄🚀🏠🚗📱💻🎧🎵🎶📸🎬🏆👑💎👗👟💄🧴🧼🛏️🎂🎄🎃']
  .reduce((xs, ch) => { if (/\uFE0F/.test(ch) && xs.length) xs[xs.length - 1] += ch; else xs.push(ch); return xs; }, []);
function dibujarListaTextos() {
  const cont = $('#lista-textos'); cont.innerHTML = '';
  if (!P.texts.length) { cont.innerHTML = '<p class="nota">Aún no hay textos.</p>'; dibujarBiblioteca(); return; }
  for (const L of P.texts) {
    const d = document.createElement('div'); d.className = 'tarjeta'; d.dataset.id = L.id;
    d.innerHTML = `
      <div class="cab"><b>${L.kind === 'comentario' ? '💬 Comentario' : L.kind === 'caption' ? '💭 Caption' : '🔤 Texto'}</b></div>
      <textarea data-f="text" rows="2"></textarea>
      ${L.kind === 'comentario' ? `<div class="dos"><input data-f="usuario" type="text" placeholder="Nombre de usuario"><select data-f="avatar">${opcionesAvatar(L.avatar)}</select></div>` : ''}
      <div class="dos">
        <label class="campo">Aparece (s)<input data-f="start" type="number" min="0" step="0.1"></label>
        <label class="campo">Desaparece (s)<input data-f="end" type="number" min="0" step="0.1"></label>
        <label class="campo">Posición vertical<input data-f="y" type="range" min="5" max="95"></label>
        <label class="campo">Tamaño<input data-f="size" type="range" min="28" max="120"></label>
        <label class="campo">Color<input data-f="color" type="color"></label>
        <label class="campo">Estilo<select data-f="estilo">${OPCIONES_ESTILO}</select></label>
        <label class="campo">Fuente<select data-f="fuente">${opcionesFuente(L.fuente || 'sans')}</select></label>
        <label class="campo">Animación de entrada<select data-f="anim">${ANIM_ENTRADA.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
        <label class="campo">Salida<select data-f="animSalida">${ANIM_SALIDA.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
        ${L.kind === 'comentario' ? '' : '<label class="campo">Alineación<select data-f="alinear"><option value="center">Centro</option><option value="left">Izquierda</option><option value="right">Derecha</option></select></label>'}
        ${L.kind === 'comentario' ? '' : `<label class="campo">Ancho máximo<input data-f="ancho" type="range" min="30" max="95"></label>
        <label class="campo">Color de la caja<input data-f="colorCaja" type="color"></label>
        <label class="campo">Color del contorno<input data-f="colorContorno" type="color"></label>`}
      </div>
      <div class="muestras">${PALETA.map((c) => `<button type="button" data-color="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}</div>
      <details class="emojis"><summary>${imgEmojiHtml('😀')} Emojis</summary><div class="rejilla-emojis">${EMOJIS.map((x) => `<button type="button" data-emoji="${x}" aria-label="${x}">${imgEmojiHtml(x)}</button>`).join('')}</div></details>
      <div class="acciones"><button data-a="dup">Duplicar</button><button data-a="lib">Guardar texto</button><button data-a="estilo">Guardar estilo</button><button data-a="del" class="peligro">Quitar</button></div>`;
    for (const el of $$('[data-f]', d)) el.value = L[el.dataset.f] ?? (el.dataset.f === 'colorCaja' ? (contraste(L.color) === '#000000' ? '#ffffff' : '#000000') : el.dataset.f === 'colorContorno' ? contraste(L.color) : el.dataset.f === 'ancho' ? 84 : el.dataset.f === 'alinear' ? 'center' : ['anim', 'animSalida'].includes(el.dataset.f) ? '' : el.dataset.f === 'fuente' ? 'sans' : '');
    cont.appendChild(d);
  }
  dibujarBiblioteca(); dibujarEstilos();
}
$('#lista-textos').addEventListener('input', (e) => {
  const f = e.target.dataset.f; if (!f) return;
  const L = P.texts.find((x) => x.id === e.target.closest('.tarjeta').dataset.id); if (!L) return;
  L[f] = ['start', 'end', 'y', 'size', 'ancho'].includes(f) ? parseFloat(e.target.value) || 0 : e.target.value;
  if (f === 'fuente') { ponerFuenteVideo(L.fuente); dibujarListaTextos(); }
  guardarProyecto();
});
$('#lista-textos').addEventListener('click', (e) => {
  const tj = e.target.closest('.tarjeta'), col = e.target.dataset.color, emo = e.target.closest('[data-emoji]')?.dataset.emoji;
  if (tj && (col || emo)) {
    const L = P.texts.find((x) => x.id === tj.dataset.id); if (!L) return;
    if (col) { L.color = col; $('[data-f="color"]', tj).value = col; }
    else { const ta = $('[data-f="text"]', tj), i = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, i) + emo + ta.value.slice(ta.selectionEnd ?? i); L.text = ta.value; ta.focus(); ta.selectionStart = ta.selectionEnd = i + emo.length; }
    guardarProyecto(); return;
  }
  const a = e.target.dataset.a; if (!a) return;
  const i = P.texts.findIndex((x) => x.id === e.target.closest('.tarjeta').dataset.id); if (i < 0) return;
  if (a === 'del') P.texts.splice(i, 1);
  if (a === 'dup') P.texts.splice(i + 1, 0, { ...P.texts[i], id: nuevoId('l') });
  if (a === 'lib') guardarTexto(P.texts[i].text);
  if (a === 'estilo') { guardarEstilo(P.texts[i]); return; }
  dibujarListaTextos(); guardarProyecto();
});
/* Estilos guardados (presets): el aspecto de una capa (fuente, tamaño, colores, caja, posición…) con nombre, para reusarlo en cualquier proyecto. */
const leerEstilos = () => leer('ev_estilos', []);
function guardarEstilo(L) {
  const nombre = prompt('Nombre del estilo (para encontrarlo luego):', (textoDe(L) || 'Mi estilo').split('\n')[0].slice(0, 30)); if (!nombre?.trim()) return;
  const { id, start, end, ...capa } = structuredClone(L);
  guardar('ev_estilos', [{ id: nuevoId('e'), nombre: nombre.trim(), creado: ahora(), capa }, ...leerEstilos()].slice(0, 100)); dibujarEstilos();
}
function dibujarEstilos() {
  const sel = $('#sel-estilo'); if (!sel) return; const es = leerEstilos();
  sel.innerHTML = `<option value="">${es.length ? 'Añadir con un estilo guardado…' : 'Aún no hay estilos guardados'}</option>` + es.map((e) => `<option value="${e.id}"></option>`).join('');
  es.forEach((e, i) => { sel.options[i + 1].textContent = `${e.nombre} — ${(e.capa.text || '').split('||')[0].slice(0, 40)}`; });
  $('#btn-borrar-estilo').hidden = !es.length;
}
$('#sel-estilo').onchange = (e) => {
  const es = leerEstilos().find((x) => x.id === e.target.value); e.target.value = ''; if (!es) return;
  P.texts.push({ ...structuredClone(es.capa), id: nuevoId('l'), start: +R.t.toFixed(2), end: +Math.min(R.total, R.t + 3).toFixed(2) }); dibujarListaTextos(); guardarProyecto();
};
$('#btn-borrar-estilo').onclick = () => {
  const es = leerEstilos(); if (!es.length) return;
  const n = prompt('¿Qué estilo borro? Escribe su número:\n' + es.map((e, i) => `${i + 1}. ${e.nombre}`).join('\n')); const i = parseInt(n, 10) - 1;
  if (es[i] && confirm(`¿Borrar el estilo «${es[i].nombre}»?`)) { guardar('ev_estilos', es.filter((_, j) => j !== i)); dibujarEstilos(); }
};
$('#btn-add-caption').onclick = () => { P.texts.push(nuevaCapa('caption', { start: R.t, end: Math.min(R.total, R.t + 3) })); dibujarListaTextos(); guardarProyecto(); };
$('#btn-add-texto').onclick = () => { const L = nuevaCapa('texto', { start: Math.min(R.t, Math.max(0, R.total - 0.5)), end: Math.min(R.total, R.t + 3) }); P.texts.push(L); dibujarListaTextos(); guardarProyecto(); abrirEditorTexto(L, true); };
$('#btn-add-comentario').onclick = () => { P.texts.push(nuevaCapa('comentario', { start: R.t, end: Math.min(R.total, R.t + 3) })); dibujarListaTextos(); guardarProyecto(); };
function leerTextos() { return leer('ev_textos', []).map((t) => (typeof t === 'string' ? { id: 't:' + t, texto: t, actualizado: 1 } : t)); }
function guardarTexto(t) {
  t = (t || '').trim(); if (!t) return;
  const lib = leerTextos().filter((x) => x.texto !== t); lib.unshift({ id: 't:' + t, texto: t, actualizado: ahora() });
  guardar('ev_textos', lib.slice(0, 200)); dibujarBiblioteca(); sincronizarPronto();
}
function borrarTexto(t) { guardar('ev_textos', leerTextos().filter((x) => x.texto !== t)); marcarBorrado('t:' + t); dibujarBiblioteca(); sincronizarPronto(); }
function dibujarBiblioteca() {
  const c = $('#lib-textos'); c.innerHTML = '';
  for (const { texto: t } of leerTextos()) {
    const ch = document.createElement('span'); ch.className = 'chip';
    const s = document.createElement('span'); s.textContent = t; s.onclick = () => { P.texts.push(nuevaCapa('texto', { text: t, start: R.t, end: Math.min(R.total, R.t + 3) })); dibujarListaTextos(); guardarProyecto(); };
    const x = document.createElement('button'); x.textContent = '✕'; x.setAttribute('aria-label', 'Borrar'); x.onclick = () => borrarTexto(t);
    ch.append(s, x); c.appendChild(ch);
  }
}
function marcarBorrado(id) { const b = leer('ev_borrados', {}); b[id] = ahora(); guardar('ev_borrados', b); }

/* ---------- audio del proyecto ---------- */
async function ponerMusica(libId) {
  R.musica = null;
  if (libId) { try { R.musica = await bufferCancion(libId); } catch (e) { R.musica = null; } }
  if (P) P.music.libId = R.musica ? libId : null;
}
async function dibujarAudio() {
  $('#vol-orig').value = P.origVol; $('#v-vol-orig').textContent = P.origVol;
  $('#vol-mus').value = P.music.vol; $('#v-vol-mus').textContent = P.music.vol; $('#mus-ini').value = P.music.start || 0;
  $('#encuadre').value = P.fit;
  const sel = $('#sel-cancion'); sel.innerHTML = ''; sel.add(new Option('Sin canción', ''));
  for (const c of (await DB.todos('canciones')).sort((a, b) => b.fecha - a.fecha)) sel.add(new Option(`♪ ${c.nombre}`, c.id));
  sel.value = P.music.libId || '';
  const m = R.musica; $('#caja-musica').hidden = !m;
  if (!m) { $('#info-musica').textContent = 'Sin canción.'; return; }
  $('#info-musica').textContent = `${m.nombre} · ${fmt(m.buffer.duration)} s`;
  const sc = inicioDrop(), aj = P.music.ajusteDrop || 0;
  let nota = '';
  if (m.drop == null) nota = 'Esta canción no tiene drop marcado: suena desde el segundo que elijas. Márcalo en la sección Drop para sincronizarla.';
  else if (sc == null) nota = 'No hay clip de showcase: la canción suena desde el segundo que elijas.';
  else nota = aj ? `El drop (segundo ${fmt(m.drop)} de la canción) cae en el segundo ${fmt(sc)} del video: ${fmt(Math.abs(aj))} s ${aj > 0 ? 'después' : 'antes'} del showcase (ajustado con el pin amarillo).`
    : `El drop (segundo ${fmt(m.drop)} de la canción) cae justo al empezar el showcase, en el segundo ${fmt(sc)} del video.`;
  $('#nota-drop').textContent = nota; $('#caja-mus-ini').hidden = m.drop != null && sc != null;
}
$('#sel-cancion').onchange = async (e) => { pausar(); await ponerMusica(e.target.value || null); dibujarAudio(); dibujarEditor(); guardarProyecto(); };
$('#vol-orig').oninput = (e) => { P.origVol = +e.target.value; $('#v-vol-orig').textContent = P.origVol; if (R.gains[R.activo]) R.gains[R.activo].gain.value = ganancia(R.activo); guardarProyecto(); };
$('#vol-mus').oninput = (e) => { P.music.vol = +e.target.value; $('#v-vol-mus').textContent = P.music.vol; guardarProyecto(); };
$('#mus-ini').oninput = (e) => { P.music.start = Math.max(0, parseFloat(e.target.value) || 0); guardarProyecto(); };

/* ---------- tapar zonas ---------- */
function dibujarTapasLista() {
  const cont = $('#lista-tapas'); cont.innerHTML = '';
  if (!P.tapas.length) { cont.innerHTML = '<p class="nota">No hay zonas tapadas.</p>'; return; }
  P.tapas.forEach((z, i) => {
    const d = document.createElement('div'); d.className = 'tarjeta' + (i === R.tapaSel ? ' sel' : ''); d.dataset.i = i;
    d.innerHTML = `<div class="cab"><b>${z.modo === 'color' ? '■ Zona de color' : '▒ Zona difuminada'} ${i + 1}</b><span>${i === R.tapaSel ? 'seleccionada: arrástrala en la vista previa' : ''}</span></div>
      <div class="dos">${z.modo === 'color' ? '<label class="campo">Color<input data-f="color" type="color"></label>' : ''}
      <label class="campo">Desde (s)<input data-f="start" type="number" min="0" step="0.1"></label>
      <label class="campo">Hasta (s, vacío = todo)<input data-f="end" type="number" min="0" step="0.1"></label></div>
      <div class="acciones"><button data-a="sel">Mover</button><button data-a="del" class="peligro">Quitar</button></div>`;
    for (const el of $$('[data-f]', d)) el.value = z[el.dataset.f] ?? '';
    cont.appendChild(d);
  });
}
function nuevaTapa(modo) { P.tapas.push({ id: nuevoId('z'), modo, color: '#000000', x: 20, y: 8, w: 60, h: 8, start: 0, end: null }); R.tapaSel = P.tapas.length - 1; dibujarTapasLista(); guardarProyecto(); }
$('#btn-tapa-dif').onclick = () => nuevaTapa('dif');
$('#btn-tapa-col').onclick = () => nuevaTapa('color');
$('#lista-tapas').addEventListener('input', (e) => {
  const f = e.target.dataset.f; if (!f) return; const z = P.tapas[+e.target.closest('.tarjeta').dataset.i];
  z[f] = f === 'color' ? e.target.value : (e.target.value === '' ? (f === 'end' ? null : 0) : parseFloat(e.target.value)); guardarProyecto();
});
$('#lista-tapas').addEventListener('click', (e) => {
  const a = e.target.dataset.a; if (!a) return; const i = +e.target.closest('.tarjeta').dataset.i;
  if (a === 'sel') R.tapaSel = i;
  if (a === 'del') { P.tapas.splice(i, 1); R.tapaSel = -1; }
  dibujarTapasLista(); guardarProyecto();
});
(() => { // arrastrar zonas en la vista previa
  let arr = null;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 }; };
  cv.addEventListener('pointerdown', (e) => {
    if (pestana === 'extras' && P) {
      const p = pos(e);
      const dentro = (z) => { const o = R.sobre.get(z.id); if (!o || !activaEn(z, R.t)) return false; const r = rectSobre(z, o); const x = p.x / 100 * W, y = p.y / 100 * H; return x >= r.x - 10 && x <= r.x + r.w + 10 && y >= r.y - 10 && y <= r.y + r.h + 10; };
      let i = R.sobreSel; if (!P.sobre[i] || !dentro(P.sobre[i])) i = P.sobre.findIndex(dentro);
      if (i < 0) return;
      R.sobreSel = i; const z = P.sobre[i], r = rectSobre(z, R.sobre.get(z.id));
      const esquina = p.x / 100 * W > r.x + r.w - 50 && p.y / 100 * H > r.y + r.h - 50;
      arr = { sobre: true, i, esquina, p0: p, z0: { ...z } }; cv.setPointerCapture(e.pointerId); dibujarExtras(); return;
    }
    if (pestana !== 'tapar' || !P) return;
    const p = pos(e); let i = R.tapaSel;
    const dentro = (z) => p.x >= z.x - 3 && p.x <= z.x + z.w + 3 && p.y >= z.y - 2 && p.y <= z.y + z.h + 2;
    if (!P.tapas[i] || !dentro(P.tapas[i])) i = P.tapas.findIndex(dentro);
    if (i < 0) return;
    R.tapaSel = i; const z = P.tapas[i];
    const esquina = p.x > z.x + z.w - 6 && p.y > z.y + z.h - 4;
    arr = { i, esquina, p0: p, z0: { ...z } }; cv.setPointerCapture(e.pointerId); dibujarTapasLista();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!arr) return; const p = pos(e), z = (arr.sobre ? P.sobre : P.tapas)[arr.i], dx = p.x - arr.p0.x, dy = p.y - arr.p0.y;
    if (arr.sobre) { if (arr.esquina) z.w = clamp(arr.z0.w + dx, 8, 100); else { z.x = clamp(arr.z0.x + dx, -20, 95); z.y = clamp(arr.z0.y + dy, -10, 95); } return; }
    if (arr.esquina) { z.w = clamp(arr.z0.w + dx, 4, 100 - z.x); z.h = clamp(arr.z0.h + dy, 2, 100 - z.y); }
    else { z.x = clamp(arr.z0.x + dx, 0, 100 - z.w); z.y = clamp(arr.z0.y + dy, 0, 100 - z.h); }
  });
  cv.addEventListener('pointerup', () => { if (arr) { arr = null; guardarProyecto(); } });
})();

/* ---------- separar voz y música (IA en un worker) ---------- */
function remuestrear(buffer, sr = 44100) {
  const oac = new OfflineAudioContext(2, Math.ceil(buffer.duration * sr), sr);
  const s = oac.createBufferSource(); s.buffer = buffer; s.connect(oac.destination); s.start();
  return oac.startRendering();
}
async function separarBlob(blob, alProgresar = () => {}) {
  const mezcla = await remuestrear(await decodificar(await blob.arrayBuffer()));
  const L = mezcla.getChannelData(0).slice(), Rr = mezcla.getChannelData(1).slice();
  const voz = await new Promise((res, rej) => {
    const w = new Worker('separador.js');
    w.onmessage = ({ data: d }) => {
      if (d.tipo === 'progreso') alProgresar(d.valor, d.texto);
      if (d.tipo === 'fin') { w.terminate(); res(d); }
      if (d.tipo === 'error') { w.terminate(); rej(new Error(d.mensaje)); }
    };
    w.onerror = (e) => { w.terminate(); rej(new Error(e.message || 'fallo del proceso de separación')); };
    w.postMessage({ L, R: Rr, ortBase: CFG.ortBase, modeloUrl: CFG.modeloUrl }, [L.buffer, Rr.buffer]);
  });
  const crear = (a, b) => { const buf = actx.createBuffer(2, a.length, 44100); buf.copyToChannel(a, 0); buf.copyToChannel(b, 1); return buf; };
  const mL = mezcla.getChannelData(0), mR = mezcla.getChannelData(1), k = voz.compensa || 1;
  const iL = new Float32Array(mL.length), iR = new Float32Array(mR.length);
  for (let i = 0; i < mL.length; i++) { iL[i] = mL[i] - voz.L[i] * k; iR[i] = mR[i] - voz.R[i] * k; }
  return { voz: crear(voz.L, voz.R), musica: crear(iL, iR), segundos: voz.segundos };
}
async function separar(clipId) {
  const c = await infoClip(clipId); if (!c) return;
  const prog = $('#prog-separar'), est = (t) => { $('#estado-separar').textContent = t; };
  prog.hidden = false; prog.value = 0; est('Leyendo el audio del clip…');
  try {
    const r = await separarBlob(c.blob, (v, t) => { prog.value = v; est(t); });
    R.sep.set(clipId, r); est(`Listo en ${fmt(r.segundos)} s. Elige en «Suena»: solo la voz o solo la música.`);
    dibujarSeg();
  } catch (err) { est('No se pudo separar: ' + err.message); } finally { prog.hidden = true; }
}
function bufferAWav(buf) {
  const n = buf.length, ch = buf.numberOfChannels, sr = buf.sampleRate, dv = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const s = (o, t) => { for (let i = 0; i < t.length; i++) dv.setUint8(o + i, t.charCodeAt(i)); };
  s(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); s(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
  dv.setUint16(22, ch, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true);
  dv.setUint16(34, 16, true); s(36, 'data'); dv.setUint32(40, n * ch * 2, true);
  const datos = [...Array(ch).keys()].map((c) => buf.getChannelData(c));
  let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { dv.setInt16(o, clamp(datos[c][i], -1, 1) * 32767, true); o += 2; }
  return new Blob([dv], { type: 'audio/wav' });
}
$('#btn-musica-a-lib').onclick = async () => {
  const s = P.segs[R.sel], sep = s && R.sep.get(s.clipId); if (!sep) return;
  const nombre = `Música de ${(R.clips.get(s.clipId)?.nombre || 'clip').replace(/\.[^.]+$/, '')}.wav`;
  await guardarCancionEnLib(bufferAWav(sep.musica), nombre, sep.musica.duration, null);
  $('#estado-separar').textContent = `Guardada en Canciones como «${nombre}».`; dibujarAudio();
};

/* ---------- canciones ---------- */
async function guardarCancionEnLib(blob, nombre, dur, drop = null) {
  const c = { id: nuevoId('s'), nombre, dur, drop, fecha: ahora(), blob };
  await DB.poner('canciones', c); return c;
}
/* Respaldo de canciones (v5.22): compartir con la hoja nativa o guardar en el dispositivo.
   Todo sale del Blob guardado en IndexedDB, así que funciona sin conexión. */
const EXT_POR_MIME = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mpeg3': 'mp3', 'audio/x-mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/m4a': 'm4a',
  'audio/x-m4a': 'm4a', 'audio/aac': 'm4a', 'audio/webm': 'webm', 'video/webm': 'webm', 'audio/ogg': 'ogg', 'application/ogg': 'ogg', 'audio/opus': 'ogg',
  'audio/wav': 'wav', 'audio/wave': 'wav', 'audio/x-wav': 'wav', 'audio/vnd.wave': 'wav', 'audio/flac': 'flac', 'audio/x-flac': 'flac' };
const MIME_POR_EXT = { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', webm: 'audio/webm', ogg: 'audio/ogg', opus: 'audio/ogg', wav: 'audio/wav', flac: 'audio/flac', mp4: 'audio/mp4' };
function archivoDeCancion(c) {
  const blob = c.blob instanceof Blob ? c.blob : new Blob([c.blob || '']);
  const tipo = (blob.type || '').split(';')[0].trim().toLowerCase();
  let base = String(c.nombre || '').trim();
  const m = base.match(/\.([a-z0-9]{2,4})$/i), extNombre = m && MIME_POR_EXT[m[1].toLowerCase()] ? m[1].toLowerCase() : '';
  if (extNombre) base = base.slice(0, -m[0].length);
  const ext = EXT_POR_MIME[tipo] || extNombre || (tipo.split('/')[1] || '').replace(/^x-/, '').replace(/[^a-z0-9]/g, '').slice(0, 5) || 'bin';
  base = base.replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 120) || 'cancion';
  const nombre = `${base}.${ext}`;
  return { nombre, base, archivo: new File([blob], nombre, { type: tipo || MIME_POR_EXT[ext] || 'application/octet-stream', lastModified: c.fecha || Date.now() }) };
}
function descargarArchivo(file) {
  const url = URL.createObjectURL(file), a = document.createElement('a');
  a.href = url; a.download = file.name; a.rel = 'noopener'; a.style.display = 'none';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000); // se libera en cuanto el navegador tomó la descarga
}
async function compartirCancion(c) {
  const { archivo, base } = archivoDeCancion(c);
  if (navigator.share && navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo], title: base }); return 'compartida'; }
    catch (e) { if (e.name === 'AbortError') return 'cancelada'; }
  }
  descargarArchivo(archivo); return 'descargada';
}
const ICO_COMPARTIR = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
const ICO_DESCARGAR = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>';
const GENEROS = ['Pop', 'Hip hop', 'Electrónica', 'Reggaetón', 'Rock', 'Lo-fi', 'Cinemática', 'Otro'];
const SENTIMIENTOS = ['Energía', 'Calma', 'Épico', 'Triste', 'Divertido', 'Romántico', 'Misterio'];
const carpetasCanciones = () => leer('ev_carpetas_canciones', []);
const opciones = (xs, actual, vacio) => `<option value="">${vacio}</option>` + xs.map((x) => `<option${x === actual ? ' selected' : ''}>${x}</option>`).join('');
function dibujarFiltroCanciones(cs) {
  const sel = $('#filtro-canciones'), act = sel.value, cs2 = carpetasCanciones();
  const etiquetas = [...new Set(cs.flatMap((c) => [c.genero, c.sentimiento]).filter(Boolean))];
  sel.innerHTML = `<option value="">Todas (${cs.length})</option><option value="carpeta:">Sueltas</option>`
    + cs2.map((x) => `<option value="carpeta:${x}">📁 ${x} (${cs.filter((c) => c.carpeta === x).length})</option>`).join('')
    + etiquetas.map((x) => `<option value="etiqueta:${x}">🏷 ${x}</option>`).join('');
  sel.value = [...sel.options].some((o) => o.value === act) ? act : '';
}
async function dibujarCanciones() {
  const cont = $('#lista-canciones'); cont.innerHTML = '';
  const todas = (await DB.todos('canciones')).sort((a, b) => b.fecha - a.fecha);
  dibujarFiltroCanciones(todas);
  const f = $('#filtro-canciones').value;
  const cs = !f ? todas : f.startsWith('carpeta:') ? todas.filter((c) => (c.carpeta || '') === f.slice(8)) : todas.filter((c) => c.genero === f.slice(9) || c.sentimiento === f.slice(9));
  if (!cs.length) cont.innerHTML = `<p class="nota">${todas.length ? 'No hay canciones aquí.' : 'Sin canciones todavía.'}</p>`;
  for (const c of cs) {
    const d = document.createElement('div'); d.className = 'tarjeta'; d.dataset.id = c.id;
    d.innerHTML = `<div class="cab"><b></b><span>${fmt(c.dur)} s · ${c.drop == null ? 'sin drop' : 'drop ' + fmt(c.drop) + ' s'}${c.genero ? ' · ' + c.genero : ''}${c.sentimiento ? ' · ' + c.sentimiento : ''}</span></div>
      <div class="dos etiquetas-cancion"><select data-a="carpeta" aria-label="Carpeta">${opciones(carpetasCanciones(), c.carpeta, 'Sin carpeta')}</select><select data-a="genero" aria-label="Género">${opciones(GENEROS, c.genero, 'Género')}</select><select data-a="sentimiento" aria-label="Sentimiento">${opciones(SENTIMIENTOS, c.sentimiento, 'Sentimiento')}</select></div>
      <div class="acciones"><button data-a="oir">▶ Escuchar</button><button data-a="drop">Abrir en Drop Editor</button><button data-a="compartir" class="ico-accion" title="Compartir / exportar" aria-label="Compartir o exportar">${ICO_COMPARTIR}</button><button data-a="descargar" class="ico-accion" title="Guardar en el dispositivo" aria-label="Guardar en el dispositivo">${ICO_DESCARGAR}</button><button data-a="borrar" class="peligro">Borrar</button></div>`;
    $('b', d).textContent = c.nombre; cont.appendChild(d);
  }
}
$('#lista-canciones').addEventListener('change', async (e) => {
  const a = e.target.dataset.a; if (!['carpeta', 'genero', 'sentimiento'].includes(a)) return;
  const c = await DB.uno('canciones', e.target.closest('.tarjeta').dataset.id); if (!c) return;
  if (e.target.value) c[a] = e.target.value; else delete c[a];
  await DB.poner('canciones', c); cacheCanciones.delete(c.id); dibujarCanciones();
});
$('#filtro-canciones').onchange = () => dibujarCanciones();
$('#btn-carpeta-canciones').onclick = () => {
  const n = prompt('Nombre de la carpeta de canciones (por ejemplo, un producto o un ritmo):')?.trim(); if (!n) return;
  if (/[\\/:*?"<>|]/.test(n)) { alert('Ese nombre de carpeta no vale.'); return; }
  if (!carpetasCanciones().includes(n)) guardar('ev_carpetas_canciones', [...carpetasCanciones(), n].sort((x, y) => x.localeCompare(y, 'es', { numeric: true })));
  dibujarCanciones();
};
$('#lista-canciones').addEventListener('click', async (e) => {
  const bt = e.target.closest('[data-a]'), a = bt?.dataset.a; if (!a || !bt.closest('.tarjeta')) return;
  const id = bt.closest('.tarjeta').dataset.id; const c = await DB.uno('canciones', id); if (!c) return;
  if (a === 'compartir') { await compartirCancion(c); return; }
  if (a === 'descargar') { descargarArchivo(archivoDeCancion(c).archivo); return; }
  const aud = $('#aud-prev');
  if (a === 'oir') { if (!aud.paused && aud.dataset.id === id) { aud.pause(); return; } if (aud.src) URL.revokeObjectURL(aud.src); aud.src = URL.createObjectURL(c.blob); aud.dataset.id = id; aud.play(); }
  if (a === 'drop') { mostrar('drop'); $('#drop-cancion').value = id; abrirDrop(id); }
  if (a === 'borrar' && confirm(`¿Mandar «${c.nombre}» a la papelera? Podrás recuperarla durante 30 días.`)) { await aPapelera('canciones', id); cacheCanciones.delete(id); dibujarCanciones(); }
  if (a === 'carpeta' || a === 'genero' || a === 'sentimiento') return;
});
$('#f-canciones').onchange = async (e) => {
  const fs = [...e.target.files]; e.target.value = '';
  for (const f of fs) {
    try { const b = await decodificar(await f.arrayBuffer()); await guardarCancionEnLib(f, f.name, b.duration); }
    catch (err) { alert(`No se pudo abrir «${f.name}».`); }
  }
  dibujarCanciones();
};
const servidor = () => leer('ev_srv_canciones', '').replace(/\/$/, '');
/* Servidor de casa (laptop o Raspberry Pi con el internet de casa): YouTube no bloquea esas conexiones como las de la nube.
   Para enlaces de YouTube se prueba primero el de casa; para lo demás, primero el de la nube. */
const servidorCasa = () => leer('ev_srv_casa', '').replace(/\/$/, '');
const esEnlaceYT = (u) => /(^|\/\/|\.)(youtube\.com|youtu\.be)\//i.test(String(u));
function servidoresPara(url, youtube = esEnlaceYT(url)) {
  const c = servidorCasa(), s = servidor();
  return [...new Set((youtube ? [c, s] : [s, c]).filter(Boolean))];
}
/** Pide algo a los servidores en orden; devuelve la primera respuesta buena. */
async function pedirServidores(ruta, { url = '', youtube } = {}) {
  const lista = servidoresPara(url, youtube); if (!lista.length) throw new Error('Configura el servidor de canciones en Ajustes.');
  let ultimo;
  for (const srv of lista) {
    try { const r = await fetch(srv + ruta); if (r.ok) return r; ultimo = new Error((await r.text()).slice(0, 200) || 'respondió ' + r.status); }
    catch (e) { ultimo = new Error(srv === servidorCasa() ? 'el servidor de casa no responde (¿está encendido?)' : e.message); }
  }
  throw ultimo;
}
async function traerCancion(url) {
  const est = (t) => { $('#estado-url').textContent = t; }, srv = servidor() || servidorCasa();
  try {
    est('Descargando… (si el servidor estaba dormido, tarda ~1 minuto)');
    const r = srv ? await pedirServidores(`/descargar?url=${encodeURIComponent(url)}`, { url }) : await fetch(url);
    if (!r.ok) throw new Error((await r.text()).slice(0, 200) || `respuesta ${r.status}`);
    const blob = await r.blob();
    const nombre = decodeURIComponent((r.headers.get('content-disposition') || '').match(/filename\*?=(?:UTF-8'')?"?([^";]+)/i)?.[1] || url.split('/').pop().split('?')[0] || 'cancion');
    const b = await decodificar(await blob.arrayBuffer());
    await guardarCancionEnLib(blob, nombre, b.duration); dibujarCanciones();
    est(`Guardada: «${nombre}». Márcale el drop.`);
  } catch (err) {
    est(srv ? `No se pudo traer: ${err.message}` : 'Configura el servidor de canciones en Ajustes para enlaces de TikTok, Instagram o SoundCloud.');
  }
}
$('#btn-url-cancion').onclick = () => { const u = $('#url-cancion').value.trim(); if (u) traerCancion(u); };
$('#btn-buscar').onclick = async () => {
  const q = $('#buscar-q').value.trim(), cont = $('#resultados-busqueda'), srv = servidor() || servidorCasa(); if (!q) return;
  if (!srv) { cont.innerHTML = '<p class="nota">Para buscar, configura el servidor de canciones en Ajustes.</p>'; return; }
  cont.innerHTML = '<p class="nota">Buscando… (si el servidor estaba dormido, tarda ~1 minuto)</p>';
  try {
    const r = await fetch(`${srv}/buscar?q=${encodeURIComponent(q)}`); if (!r.ok) throw new Error(await r.text());
    const xs = await r.json(); cont.innerHTML = xs.length ? '' : '<p class="nota">Sin resultados.</p>';
    for (const x of xs) {
      const d = document.createElement('div'); d.className = 'resultado';
      d.innerHTML = '<span></span><button class="btn chico">Guardar</button>';
      $('span', d).textContent = `${x.titulo}${x.dur ? ` · ${Math.round(x.dur)} s` : ''} · ${x.fuente}`;
      $('button', d).onclick = () => traerCancion(x.url); cont.appendChild(d);
    }
  } catch (err) { cont.innerHTML = ''; cont.insertAdjacentHTML('beforeend', '<p class="nota"></p>'); cont.lastChild.textContent = 'No se pudo buscar: ' + err.message; }
};

/* ---------- drop editor ---------- */
let dropAct = null, dropSrc = null, dropPendiente = null;
/** Abre una canción en Drop Editor (forma de onda) en cuanto se guarda desde el buscador. */
function abrirEnDrop(id) { dropPendiente = id; mostrar('drop'); }
async function dibujarSelectDrop() {
  const sel = $('#drop-cancion'), act = dropPendiente || sel.value; dropPendiente = null; sel.innerHTML = '';
  const cs = (await DB.todos('canciones')).sort((a, b) => b.fecha - a.fecha);
  sel.add(new Option(cs.length ? 'Elige una canción' : 'Añade canciones en la sección Canciones', ''));
  for (const c of cs) sel.add(new Option(`${c.drop == null ? '○' : '●'} ${c.nombre}`, c.id));
  if ([...sel.options].some((o) => o.value === act && act)) sel.value = act;
  else if (cs.length) sel.value = (cs.find((c) => c.drop == null) || cs[0]).id;
  if (sel.value) abrirDrop(sel.value); else $('#drop-caja').hidden = true;
}
$('#drop-cancion').onchange = (e) => (e.target.value ? abrirDrop(e.target.value) : ($('#drop-caja').hidden = true));
async function abrirDrop(id) {
  const c = await DB.uno('canciones', id); if (!c) return;
  const v = await bufferCancion(id); dropAct = { id, c, buffer: v.buffer };
  const d = v.buffer.getChannelData(0), n = 1000, paso = Math.floor(d.length / n);
  dropAct.picos = Array.from({ length: n }, (_, i) => { let m = 0; for (let j = i * paso; j < (i + 1) * paso; j += 16) m = Math.max(m, Math.abs(d[j])); return m; });
  $('#drop-caja').hidden = false; pintarOnda();
}
function pintarOnda() {
  const o = $('#onda'), k = o.getContext('2d'), { picos, buffer, c } = dropAct, Wd = o.width, Hd = o.height;
  const css = getComputedStyle(document.documentElement);
  k.clearRect(0, 0, Wd, Hd); k.fillStyle = css.getPropertyValue('--suave').trim() || '#888';
  picos.forEach((p, i) => { const h = Math.max(2, p * Hd * 0.9); k.fillRect(i * Wd / picos.length, (Hd - h) / 2, Math.max(1, Wd / picos.length - 0.5), h); });
  if (c.drop != null) {
    const x = c.drop / buffer.duration * Wd; k.fillStyle = css.getPropertyValue('--acento').trim() || '#2f7cf6';
    k.fillRect(x - 2, 0, 4, Hd); k.font = 'bold 22px sans-serif'; k.fillText('Drop', Math.min(x + 6, Wd - 60), 26);
  }
  $('#drop-valor').textContent = c.drop == null ? 'Sin drop marcado.' : `Drop en el segundo ${fmt(c.drop)}.`;
}
$('#onda').addEventListener('click', async (e) => {
  if (!dropAct) return; const r = e.target.getBoundingClientRect();
  dropAct.c.drop = +((e.clientX - r.left) / r.width * dropAct.buffer.duration).toFixed(2);
  await DB.poner('canciones', dropAct.c); const cc = cacheCanciones.get(dropAct.id); if (cc) cc.drop = dropAct.c.drop;
  pintarOnda(); oirDrop();
});
function oirDrop() {
  if (!dropAct || dropAct.c.drop == null) return; asegurarAudio(); try { dropSrc?.stop(); } catch (e) { /* nada */ }
  dropSrc = actx.createBufferSource(); dropSrc.buffer = dropAct.buffer; dropSrc.connect(actx.destination);
  dropSrc.start(0, Math.max(0, dropAct.c.drop - 2), 6);
}
$('#btn-drop-oir').onclick = oirDrop;
$('#btn-drop-parar').onclick = () => { try { dropSrc?.stop(); } catch (e) { /* nada */ } };

/* ---------- fotos de perfil ---------- */
async function cargarAvatares() {
  R.avatares = (await DB.todos('avatares')).sort((a, b) => a.fecha - b.fecha).map((a) => { const img = new Image(); img.src = a.img; return { id: a.id, sexo: a.sexo, img, src: a.img }; });
}
function reducirFoto(f) {
  return new Promise((res) => {
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 160; const k = c.getContext('2d'); const s = Math.max(160 / img.width, 160 / img.height);
      k.drawImage(img, (160 - img.width * s) / 2, (160 - img.height * s) / 2, img.width * s, img.height * s); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.85)); };
    img.onerror = () => { URL.revokeObjectURL(url); res(null); }; img.src = url;
  });
}
async function subirFotos(files, sexo) {
  for (const f of files) { const img = await reducirFoto(f); if (img) await DB.poner('avatares', { id: nuevoId('a'), sexo, img, fecha: ahora() }); }
  await cargarAvatares(); dibujarFotos();
}
$('#f-fotos-m').onchange = (e) => { subirFotos([...e.target.files], 'm'); e.target.value = ''; };
$('#f-fotos-h').onchange = (e) => { subirFotos([...e.target.files], 'h'); e.target.value = ''; };
function dibujarFotos() {
  for (const sexo of ['m', 'h']) {
    const cont = $('#fotos-' + sexo); cont.innerHTML = '';
    const xs = R.avatares.filter((a) => a.sexo === sexo);
    if (!xs.length) cont.innerHTML = '<p class="nota">Ninguna todavía.</p>';
    for (const a of xs) {
      const d = document.createElement('div'); d.className = 'avatar'; d.innerHTML = `<img alt="" src="${a.src}"><button aria-label="Borrar">✕</button>`;
      $('button', d).onclick = async () => { await DB.quitar('avatares', a.id); await cargarAvatares(); dibujarFotos(); };
      cont.appendChild(d);
    }
  }
}

/* ---------- moldes ---------- */
const TEXTOS_FIRMO = ['Bañar a un bebé resbaloso era mi mayor miedo', 'Ahora tengo las dos manos libres para lavarlo', 'Más info en mi perfil'];
function moldeFirmo(nombre, dur, cortes) {
  return {
    id: 'firmo' + dur, name: nombre, dur, fit: 'cover', origVol: 0, music: { vol: 80, start: 0, delay: 0 }, actualizado: 1,
    texts: TEXTOS_FIRMO.map((t, i) => ({ kind: 'texto', text: t, start: cortes[i][0], end: cortes[i][1], y: i === 2 ? 70 : 32, size: 64, color: '#ffffff', estilo: 'contorno', fuente: 'sans', usuario: '' })),
  };
}
function leerMoldes() {
  let m = leer('ev_moldes', null);
  if (!m) { m = [moldeFirmo('Firmo · 15 s', 15, [[0, 5], [5, 13], [13, 15]]), moldeFirmo('Firmo · 10 s', 10, [[0, 3], [3, 8], [8, 10]])]; guardar('ev_moldes', m); }
  return m;
}
function moldeDeProyecto(id, nombre) {
  calcular();
  return {
    id, name: nombre, dur: +R.total.toFixed(2), fit: P.fit, origVol: P.origVol, actualizado: ahora(),
    music: { vol: P.music.vol, start: P.music.start || 0, delay: 0, libId: P.music.libId || null },
    texts: P.texts.map(({ id: _, ...r }) => r), tapas: P.tapas.map(({ id: _, ...r }) => r),
    estructura: P.segs.map((s) => ({ parte: s.parte, dur: +(s.fin - s.ini).toFixed(2), vel: s.vel, zoom: s.zoom, vol: s.vol })),
  };
}
$('#btn-guardar-molde').onclick = () => {
  if (!P || !P.segs.length) return;
  const nombre = prompt('Nombre del molde:', P.nombre); if (!nombre) return;
  guardar('ev_moldes', [...leerMoldes(), moldeDeProyecto(nuevoId('m'), nombre)]); sincronizarPronto();
  alert(`Molde «${nombre}» guardado. Úsalo desde Inicio → «Usar molde».`);
};
function dibujarMoldes() {
  const c = $('#lista-moldes'); c.innerHTML = '';
  const ms = leerMoldes(); if (!ms.length) c.innerHTML = '<p class="nota">No hay moldes guardados.</p>';
  for (const m of ms) {
    const e = estructuraDe(m), d = document.createElement('div'); d.className = 'tarjeta'; d.dataset.id = m.id;
    d.innerHTML = `<div class="cab"><b></b><span>${e.length} clip${e.length === 1 ? "" : "s"} · ${m.texts.length} texto${m.texts.length === 1 ? "" : "s"} · ${fmt(m.dur)} s</span></div>
      <div class="acciones"><button data-a="usar">Usar</button><button data-a="borrar" class="peligro">Borrar</button></div>`;
    $('b', d).textContent = m.name; c.appendChild(d);
  }
}
$('#lista-moldes').addEventListener('click', (e) => {
  const a = e.target.dataset.a; if (!a) return;
  const id = e.target.closest('.tarjeta').dataset.id, ms = leerMoldes(), m = ms.find((x) => x.id === id); if (!m) return;
  if (a === 'usar') empezarAsistente(m);
  if (a === 'borrar' && confirm(`¿Borrar el molde «${m.name}»?`)) { guardar('ev_moldes', ms.filter((x) => x.id !== id)); marcarBorrado(id); dibujarMoldes(); sincronizarPronto(); }
});
$('#btn-exp-moldes').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ moldes: leerMoldes(), textos: leerTextos() }, null, 2)], { type: 'application/json' }));
  Object.assign(document.createElement('a'), { href: url, download: 'moldes-editor.json' }).click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
};
$('#f-moldes').onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    const r = fusionar({ moldes: leerMoldes(), textos: leerTextos(), borrados: leer('ev_borrados', {}) }, { moldes: d.moldes || [], textos: (d.textos || []).map((t) => (typeof t === 'string' ? { id: 't:' + t, texto: t, actualizado: ahora() } : t)), borrados: {} });
    guardar('ev_moldes', r.moldes); guardar('ev_textos', r.textos); dibujarMoldes(); sincronizarPronto();
  } catch (err) { alert('Ese archivo no es una copia válida.'); }
  e.target.value = '';
};

/* ---------- sincronización con Claude (conector MCP en Cloudflare) ---------- */
function fusionar(a, b) {
  const borrados = { ...(a.borrados || {}) };
  for (const [k, v] of Object.entries(b.borrados || {})) borrados[k] = Math.max(borrados[k] || 0, v);
  const unir = (xs) => {
    const mapa = new Map();
    for (const x of xs) { const p = mapa.get(x.id); if (!p || (x.actualizado || 0) > (p.actualizado || 0)) mapa.set(x.id, x); }
    return [...mapa.values()].filter((x) => !(borrados[x.id] && borrados[x.id] >= (x.actualizado || 0)));
  };
  const col = (k) => unir([...(a[k] || []), ...(b[k] || [])]);
  return { moldes: col('moldes'), textos: col('textos'), publicaciones: col('publicaciones'), borrados };
}
let tSync = null;
function sincronizarPronto() { clearTimeout(tSync); tSync = setTimeout(() => sincronizar(true), 1500); }
async function sincronizar(silencioso = false) {
  const base = leer('ev_conexion', '').replace(/\/$/, '');
  if (!base) { if (!silencioso) $('#estado-sync').textContent = 'Pega primero la dirección de conexión.'; return; }
  try {
    if (!silencioso) $('#estado-sync').textContent = 'Sincronizando…';
    const r = await fetch(`${base}/api/datos`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ moldes: leerMoldes(), textos: leerTextos(), publicaciones: leer('ev_publicaciones', []), borrados: leer('ev_borrados', {}) }) });
    if (!r.ok) throw new Error(`respuesta ${r.status}`);
    const d = await r.json();
    guardar('ev_moldes', d.moldes); guardar('ev_textos', d.textos); guardar('ev_borrados', d.borrados);
    if (Array.isArray(d.publicaciones)) { guardar('ev_publicaciones', d.publicaciones); if (!$('#v-publicar').hidden && typeof dibujarPublicar === 'function') dibujarPublicar(); }
    dibujarMoldes(); if (P) dibujarBiblioteca();
    $('#estado-sync').textContent = `Sincronizado: ${d.moldes.length} moldes y ${d.textos.length} textos (${new Date().toLocaleTimeString()}).`;
  } catch (err) { $('#estado-sync').textContent = 'No se pudo sincronizar: ' + err.message; }
}
$('#btn-sincronizar').onclick = () => sincronizar(false);
$('#conexion-claude').value = leer('ev_conexion', '');
$('#conexion-claude').onchange = (e) => { guardar('ev_conexion', e.target.value.trim()); sincronizar(false); };
$('#servidor-canciones').value = leer('ev_srv_canciones', '');
$('#servidor-casa').value = leer('ev_srv_casa', '');
$('#servidor-casa').oninput = $('#servidor-casa').onchange = (e) => guardar('ev_srv_casa', e.target.value.trim());
$('#btn-probar-casa').onclick = async () => {
  const est = $('#estado-casa'), b = $('#btn-probar-casa'); guardar('ev_srv_casa', $('#servidor-casa').value.trim());
  const srv = servidorCasa(); if (!srv) { est.textContent = 'Pega la dirección que te dio el servidor de casa (termina en tu clave).'; return; }
  b.disabled = true; est.textContent = 'Probando…';
  try {
    const r = await fetch(`${srv}/estado`);
    if (r.status === 404) throw new Error('la clave no es correcta, o el servidor es de una versión antigua');
    if (!r.ok) throw new Error('respondió ' + r.status);
    const t = await r.text(), node = /node: \S+ (v\d+)/.exec(t)?.[1];
    est.textContent = node ? `✓ Funciona (Node ${node}). Las canciones y videos de YouTube se bajarán por aquí.` : '⚠ Responde, pero le falta Node: vuelve a correr el instalador.';
  } catch (e) { est.textContent = 'No funcionó: ' + (/fetch|Load failed/i.test(e.message) ? 'no hay respuesta (¿está encendido el servidor de casa?)' : e.message); }
  finally { b.disabled = false; }
};
$('#servidor-canciones').oninput = $('#servidor-canciones').onchange = (e) => guardar('ev_srv_canciones', e.target.value.trim());
$('#conexion-claude').oninput = (e) => guardar('ev_conexion', e.target.value.trim());
$('#btn-probar-srv').onclick = async () => {
  const est = $('#estado-srv'), b = $('#btn-probar-srv'); guardar('ev_srv_canciones', $('#servidor-canciones').value.trim());
  const srv = servidor(); if (!srv) { est.textContent = 'Pega primero la dirección del servidor.'; return; }
  if (!/^https:\/\/[^/]+\/.+/.test(srv)) { est.textContent = 'Falta la clave: la dirección debe terminar en onrender.com/ + tu clave.'; return; }
  b.disabled = true; est.textContent = 'Guardado. Probando… (si el servidor dormía, tarda hasta 1 minuto)';
  try {
    const r = await fetch(`${srv}/buscar?q=${encodeURIComponent('lofi')}`);
    if (r.status === 404 || r.status === 403) throw new Error('la clave no es correcta (revisa que esté completa)');
    if (!r.ok) throw new Error('respondió ' + r.status);
    const xs = await r.json(); est.textContent = `✓ Funciona: encontró ${xs.length} canciones de prueba. Ya puedes buscar en SoundCloud.`;
  } catch (e) { est.textContent = 'No funcionó: ' + (e.message === 'Failed to fetch' || e.message === 'Load failed' ? 'no hay respuesta (revisa la dirección o inténtalo en un minuto)' : e.message); }
  finally { b.disabled = false; }
};

/* ---------- exportación ---------- */
const TAMANOS = { 480: [480, 854, 2.5e6], 720: [720, 1280, 5e6], 1080: [1080, 1920, 10e6], 1440: [1440, 2560, 20e6], 2160: [2160, 3840, 35e6] };
function dibujarCalidad() { for (const b of $$('#calidad button')) b.classList.toggle('activa', +b.dataset.q === +P.calidad); }
$('#calidad').addEventListener('click', (e) => { const q = e.target.dataset.q; if (!q) return; P.calidad = +q; guardar('ev_calidad', +q); dibujarCalidad(); guardarProyecto(); });
function elegirMime() {
  const c = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return c.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
}
const claveCombinacion = (segs) => segs.map((s) => s.parte[0] + ':' + s.clipId).join('|');
/** Graba la secuencia actual y devuelve { blob, nombre } (o null si se canceló). */
async function grabarVideo(alProgresar = () => {}, base = 'video') {
  await asegurarFuentes(); await precargarEmojis();
  pausar(); asegurarAudio(); await actx.resume();
  R.exporting = true; R.cancel = false; R.terminado = false;
  const [w, h, bits] = TAMANOS[P.calidad] || TAMANOS[1080];
  cv.width = w; cv.height = h;
  const dest = actx.createMediaStreamDestination();
  bus.disconnect(); bus.connect(dest);
  try {
    const stream = cv.captureStream(30);
    dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    const mime = elegirMime();
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: bits, audioBitsPerSecond: 192000 } : undefined);
    const trozos = []; rec.ondataavailable = (e) => { if (e.data && e.data.size) trozos.push(e.data); };
    const parado = new Promise((res) => { rec.onstop = res; });
    R.t = 0; await irA(0); await esperarMs(120);
    rec.start(); await reproducir();
    await new Promise((res) => {
      const iv = setInterval(() => { alProgresar(R.t / R.total); if (R.cancel || R.terminado || !R.playing) { clearInterval(iv); res(); } }, 50);
    });
    pausar(); await esperarMs(250);
    rec.stop(); await parado;
    stream.getTracks().forEach((t) => { if (t.kind === 'video') t.stop(); });
    if (R.cancel) return null;
    const tipo = (rec.mimeType || mime || 'video/webm').split(';')[0], ext = tipo.includes('mp4') ? 'mp4' : 'webm';
    guardar('ev_n_videos', leer('ev_n_videos', 0) + 1);
    const limpio = base.replace(/[^\w\-áéíóúñÁÉÍÓÚÑ ]+/g, '').trim().replace(/\s+/g, '-') || 'video';
    return { blob: new Blob(trozos, { type: tipo }), nombre: `${limpio}_${fechaArchivo()}.${ext}` };
  } finally {
    try { bus.disconnect(); bus.connect(actx.destination); } catch (e) { /* nada */ }
    pausar(); R.exporting = false; cv.width = W; cv.height = H;
    try { await irA(0); } catch (e) { /* nada */ }
  }
}
async function despierto(fn) {
  let wake = null; try { wake = await navigator.wakeLock?.request('screen'); } catch (e) { /* sin wake lock */ }
  try { return await fn(); } finally { try { wake && wake.release(); } catch (e) { /* nada */ } }
}
$('#btn-exportar').onclick = async () => {
  if (!P?.segs.length || R.exporting) return;
  calentar();
  const prog = $('#progreso'), estado = (t) => { $('#estado-exp').textContent = t; };
  $('#btn-exportar').hidden = true; $('#btn-cancelar').hidden = false; $('#resultado').hidden = true; prog.hidden = false; prog.value = 0;
  estado('Grabando… no salgas de la app.');
  try {
    R.variante = 0;
    const r = await despierto(() => grabarVideo((v) => { prog.value = v; }, P.nombre));
    if (!r) { estado('Exportación cancelada.'); return; }
    R.ultimo = r; const url = URL.createObjectURL(r.blob);
    $('#vista-final').src = url; Object.assign($('#btn-descargar'), { href: url, download: r.nombre }); $('#resultado').hidden = false;
    const k = claveCombinacion(P.segs); if (!P.usados.includes(k)) { P.usados.push(k); guardarProyecto(); }
    registrarVideo(r).catch(() => {});
    estado(`Listo: ${r.nombre} (${(r.blob.size / 1048576).toFixed(1)} MB). Toca «Guardar / Compartir» y elige «Guardar video».`);
  } catch (err) { estado('No se pudo exportar: ' + (err?.message || err)); }
  finally { $('#btn-exportar').hidden = false; $('#btn-cancelar').hidden = true; prog.hidden = true; }
};
$('#btn-cancelar').onclick = () => { R.cancel = true; };
async function compartir(lista) {
  const files = lista.map((u) => new File([u.blob], u.nombre, { type: u.blob.type }));
  try { if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  for (const u of lista) Object.assign(document.createElement('a'), { href: URL.createObjectURL(u.blob), download: u.nombre }).click();
}
$('#btn-compartir').onclick = () => R.ultimo && compartir([R.ultimo]);

/* ---------- multiplicar ---------- */
const permutaciones = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r *= Math.max(0, n - i); return r; };
function cuentaPartes() { return Object.fromEntries(PARTES.map((p) => [p, P.segs.filter((s) => s.parte === p).length])); }
function dibujarMultiplicar() {
  if (!P) return;
  const selC = $('#mult-cancion'), actC = selC.value;
  for (const o of [...selC.options]) if (o.value.startsWith('__carpeta:')) o.remove();
  for (const k of carpetasCanciones()) selC.add(new Option(`Una distinta de la carpeta «${k}»`, `__carpeta:${k}`));
  if ([...selC.options].some((o) => o.value === actC)) selC.value = actC;
  const k = cuentaPartes(), cont = $('#mult-partes'); cont.innerHTML = '';
  let posibles = 1;
  for (const p of PARTES) {
    if (!k[p]) continue;
    const pool = [...new Set([...P.pools[p], ...P.segs.filter((s) => s.parte === p).map((s) => s.clipId)])]; P.pools[p] = pool;
    posibles *= permutaciones(pool.length, k[p]);
    const d = document.createElement('div'); d.className = 'cuantos';
    d.innerHTML = `<span><b>${NOMBRE_PARTE[p]}</b>: ${k[p]} por video, elegidos entre <b>${pool.length}</b> clips</span><button class="btn chico" data-p="${p}">Elegir clips</button>`;
    cont.appendChild(d);
  }
  const quedan = Math.max(0, posibles - P.usados.length);
  $('#mult-posibles').textContent = P.segs.length ? `Combinaciones posibles: ${posibles}. Ya usadas: ${P.usados.length}. Quedan ${quedan}.` : 'Primero añade clips al video.';
  $('#mult-n').max = Math.max(1, quedan);
}
$('#mult-partes').addEventListener('click', async (e) => {
  const p = e.target.dataset.p; if (!p) return;
  const r = await elegirClips({ titulo: `Clips de ${p} para multiplicar`, multi: true, previos: P.pools[p] }); if (!r) return;
  P.pools[p] = r; dibujarMultiplicar(); guardarProyecto();
});
/** Elige combinaciones nuevas (nunca usadas) para n videos. */
function combinaciones(n) {
  const k = cuentaPartes(), usadas = new Set(P.usados), out = [];
  usadas.add(claveCombinacion(P.segs));
  for (let intento = 0; out.length < n && intento < n * 400; intento++) {
    const elegidos = {};
    for (const p of PARTES) elegidos[p] = mezclar(P.pools[p]).slice(0, k[p]);
    if (PARTES.some((p) => elegidos[p].length < k[p])) break;
    const cont = { gancho: 0, cuerpo: 0, showcase: 0 };
    const segs = P.segs.map((s) => ({ ...s, clipId: elegidos[s.parte][cont[s.parte]++] }));
    const clave = claveCombinacion(segs); if (usadas.has(clave)) continue;
    usadas.add(clave); out.push({ segs, clave });
  }
  return out;
}
let resultadosMult = [];
$('#btn-mult').onclick = async () => {
  if (!P?.segs.length || R.exporting) return;
  calentar();
  const est = (t) => { $('#estado-mult').textContent = t; }, prog = $('#prog-mult');
  const n = clamp(parseInt($('#mult-n').value, 10) || 1, 1, 100);
  const combos = combinaciones(n);
  if (!combos.length) { est('No quedan combinaciones nuevas. Añade más clips a alguna parte con «Elegir clips».'); return; }
  let canciones = (await DB.todos('canciones')).sort((a, b) => a.fecha - b.fecha), modoC = $('#mult-cancion').value;
  if (modoC.startsWith('__carpeta:')) { const k = modoC.slice(10); canciones = canciones.filter((c) => (c.carpeta || '') === k); modoC = '__orden'; }
  if (['__azar', '__orden'].includes(modoC) && !canciones.length) { est('No hay canciones en la biblioteca.'); return; }
  const original = { segs: structuredClone(P.segs), texts: structuredClone(P.texts), musica: R.musica, libId: P.music.libId };
  const totalTpl = original.segs.reduce((a, s) => a + durSeg(s), 0);
  resultadosMult = []; $('#resultados-mult').innerHTML = ''; $('#btn-mult-compartir').hidden = true;
  $('#btn-mult').hidden = true; $('#btn-mult-cancelar').hidden = false; prog.hidden = false; R.cancelMult = false;
  const idTanda = nuevaTanda(`${P.nombre} · ${new Date().toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`, combos);
  let actual = -1;
  try {
    await despierto(async () => {
      for (let i = 0; i < combos.length && !R.cancelMult; i++) {
        est(`Video ${i + 1} de ${combos.length}…`); actual = i; cambiarTrabajo(idTanda, i, { estado: 'haciendo' });
        // mismos tiempos de la plantilla, ajustados a la duración de cada clip nuevo
        P.segs = await Promise.all(combos[i].segs.map(async (s, j) => {
          const c = await infoClip(s.clipId), tpl = original.segs[j], largo = tpl.fin - tpl.ini;
          const mismo = tpl.clipId === s.clipId;
          const a = c?.ini || 0, b = c?.fin ?? (c?.dur || largo);
          return { ...s, ini: mismo ? tpl.ini : a, fin: mismo ? tpl.fin : Math.min(b, a + largo), pista: R.sep.has(s.clipId) ? s.pista : 'original' };
        }));
        await prepararSecuencia();
        const f = totalTpl > 0 ? R.total / totalTpl : 1;
        P.texts = original.texts.map((t) => ({ ...t, start: +(t.start * f).toFixed(2), end: +Math.min(t.end * f, R.total).toFixed(2) }));
        R.variante = i + 1;
        if (modoC === '__azar') await ponerMusica(canciones[Math.floor(Math.random() * canciones.length)].id);
        else if (modoC === '__orden') await ponerMusica(canciones[i % canciones.length].id);
        else if (modoC === '__ninguna') R.musica = null;
        const r = await grabarVideo((v) => { prog.value = (i + v) / combos.length; }, `${P.nombre}-${i + 1}`);
        if (!r) break;
        resultadosMult.push(r); P.usados.push(combos[i].clave); guardarProyecto(); const videoId = await registrarVideo(r).catch(() => null);
        cambiarTrabajo(idTanda, i, { estado: 'hecho', videoId, cancionId: P.music?.libId || null,
          piezas: { clips: P.segs.map((s) => ({ hueco: NOMBRE_PARTE[s.parte], nombre: R.clips.get(s.clipId)?.nombre || 'clip' })), cancion: R.musica?.nombre || null, textos: P.texts.map((t) => t.text).filter(Boolean) } });
        const fila = document.createElement('div'); fila.className = 'resultado';
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(r.blob), download: r.nombre, textContent: 'Descargar' });
        const s = document.createElement('span'); s.textContent = `${r.nombre} · ${(r.blob.size / 1048576).toFixed(1)} MB`;
        fila.append(s, a); $('#resultados-mult').appendChild(fila);
      }
    });
    est(R.cancelMult ? `Detenido. Se generaron ${resultadosMult.length} videos.` : `Listo: ${resultadosMult.length} videos distintos. Toca «Guardar / Compartir todos».`);
  } catch (err) { est('Error al multiplicar: ' + err.message); if (actual >= 0) cambiarTrabajo(idTanda, actual, { estado: 'error', error: err.message }); }
  finally {
    cerrarTanda(idTanda);
    P.segs = original.segs; P.texts = original.texts; R.musica = original.musica; P.music.libId = original.libId; R.variante = 0;
    await prepararSecuencia(); await irA(0); dibujarEditor(); dibujarListaTextos(); dibujarMultiplicar(); guardarProyecto();
    $('#btn-mult').hidden = false; $('#btn-mult-cancelar').hidden = true; prog.hidden = true;
    $('#btn-mult-compartir').hidden = !resultadosMult.length;
  }
};
$('#btn-mult-cancelar').onclick = () => { R.cancelMult = true; R.cancel = true; };
$('#btn-mult-compartir').onclick = () => compartir(resultadosMult);

/* ---------- ajustes: tema ---------- */
function aplicarTema(t) {
  guardar('ev_tema', t);
  const real = t === 'sistema' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro') : t;
  document.documentElement.dataset.tema = real;
  $('meta[name="theme-color"]').content = real === 'oscuro' ? '#09090b' : '#f5f8ff';
  for (const b of $$('#tema button')) b.classList.toggle('activa', b.dataset.t === t);
}
$('#tema').addEventListener('click', (e) => { if (e.target.dataset.t) aplicarTema(e.target.dataset.t); });
/* Animaciones: tres niveles (Completas · Equilibradas · Máximo rendimiento) */
const NIVELES_ANIM = {
  completas: 'Toda la experiencia: las pantallas entran suaves, las tarjetas aparecen y los botones responden al tocarlos.',
  equilibradas: 'Más ligero: transiciones cortas, sin desenfoques ni efectos de entrada.',
  rendimiento: 'Sin animaciones ni desenfoques. Lo básico, para iPhones antiguos o videos largos.',
};
function aplicarAnimaciones(n) {
  if (!NIVELES_ANIM[n]) n = 'completas';
  guardar('ev_animaciones', n); document.documentElement.dataset.anim = n;
  for (const b of $$('#animaciones button')) b.classList.toggle('activa', b.dataset.a === n);
  $('#nota-animaciones').textContent = NIVELES_ANIM[n];
}
$('#animaciones').addEventListener('click', (e) => { if (e.target.dataset.a) aplicarAnimaciones(e.target.dataset.a); });
aplicarAnimaciones(leer('ev_animaciones', 'completas'));

/* ---------- inicio de la app ---------- */
const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const instalada = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
/* ---------- ¿se guardan los datos? ----------
   En iPhone se borra todo al salir si la app se abre en modo privado, desde un enlace dentro de otra app (Claude, WhatsApp…)
   o si Safari bloquea el guardado. Abierta desde su ícono de inicio, los datos se quedan. */
const guardaBien = (() => { try { localStorage.setItem('ev__prueba', '1'); const ok = localStorage.getItem('ev__prueba') === '1'; localStorage.removeItem('ev__prueba'); return ok; } catch (e) { return false; } })();
const NO_RESPALDAR = ['ev_act_ultima','ev_proyectos', 'ev_tandas', 'ev_publicaciones', 'ev_aviso', 'ev_borrados'];
function clavesRespaldo() { return Object.keys(localStorage).filter((k) => k.startsWith('ev_') && !NO_RESPALDAR.includes(k)); }
function crearRespaldo() {
  const datos = {}; for (const k of clavesRespaldo()) datos[k] = localStorage.getItem(k);
  const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(datos)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${location.origin}${location.pathname}#ajustes=${b64}`;
}
function aplicarRespaldo(txt) {
  const m = /#ajustes=([A-Za-z0-9_-]+)/.exec(txt); if (!m) return 0;
  const b = atob(m[1].replace(/-/g, '+').replace(/_/g, '/'));
  const datos = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0))));
  let n = 0; for (const [k, v] of Object.entries(datos)) if (k.startsWith('ev_') && typeof v === 'string') { try { localStorage.setItem(k, v); n++; } catch (e) { /* lleno */ } }
  return n;
}
function restaurarDesdeEnlace() {
  if (!location.hash.startsWith('#ajustes=')) return;
  let n = 0; try { n = aplicarRespaldo(location.hash); } catch (e) { /* enlace roto */ }
  history.replaceState(null, '', location.pathname); // la clave no queda a la vista
  if (n) location.reload();
}
restaurarDesdeEnlace();
window.addEventListener('hashchange', restaurarDesdeEnlace); // por si Safari ya tenía la app abierta
async function dibujarEstadoGuardado() {
  const persiste = await navigator.storage?.persisted?.().catch(() => false);
  const modo = instalada ? 'abierta desde su ícono' : esIOS ? 'abierta en Safari u otra app' : 'en el navegador';
  $('#estado-guardado').textContent = !guardaBien
    ? '⚠ Este navegador no deja guardar nada (modo privado o «Bloquear cookies»). Al salir se borra todo.'
    : esIOS && !instalada
      ? `⚠ La app está ${modo}: iPhone puede borrar tus datos al salir. Ábrela desde su ícono (Compartir → Añadir a pantalla de inicio).`
      : `✓ Tus datos se guardan en este equipo (${modo}${persiste ? ', guardado permanente' : ''}).`;
}
if (!guardaBien) {
  $('#aviso-texto').innerHTML = '⚠ <b>No se están guardando tus datos</b> (modo privado o Safari bloquea el guardado). Abre la app en Safari normal o desde su ícono.';
  $('#aviso-ios').hidden = false;
} else if (esIOS && !instalada) {
  // se muestra siempre: si se borran los datos, también se borraría el «ya lo vi»
  $('#aviso-texto').innerHTML = '⚠ Así <b>se borran tus datos al salir</b>. Instálala: <b>Compartir</b> → <b>Añadir a pantalla de inicio</b>, y ábrela siempre desde ese ícono (no desde enlaces de otras apps).';
  $('#aviso-ios').hidden = false;
}
$('#cerrar-aviso').onclick = () => { $('#aviso-ios').hidden = true; };
dibujarEstadoGuardado();
$('#btn-respaldo').onclick = async () => {
  const url = crearRespaldo();
  try { await navigator.clipboard.writeText(url); alert(`Enlace copiado (${clavesRespaldo().length} ajustes). Pégalo en Notas. Para recuperar todo: ábrelo, o usa «Pegar respaldo».`); }
  catch (e) { prompt('Copia este enlace y guárdalo en Notas:', url); }
};
$('#btn-pegar-respaldo').onclick = () => {
  const t = prompt('Pega aquí tu enlace de respaldo:'); if (!t) return;
  try { const n = aplicarRespaldo(t); if (!n) throw new Error(); alert(`Listo: ${n} ajustes recuperados.`); location.reload(); }
  catch (e) { alert('Ese texto no es un enlace de respaldo de la app.'); }
};
/* ---------- Espejo de los ajustes ----------
   Copia los ajustes (servidores, conexión, estilos, textos…) también en IndexedDB, un guardado distinto de localStorage.
   Si el iPhone borra uno y deja el otro, al abrir la app los recupera solos. No guarda proyectos ni videos. */
const espejoDB = () => new Promise((ok, mal) => { const q = indexedDB.open('ev_espejo', 1); q.onupgradeneeded = () => q.result.createObjectStore('a'); q.onsuccess = () => ok(q.result); q.onerror = () => mal(q.error); });
async function espejoGuardar() {
  try {
    const db = await espejoDB(), tx = db.transaction('a', 'readwrite'), st = tx.objectStore('a'); const datos = {};
    for (const k of clavesRespaldo()) datos[k] = localStorage.getItem(k);
    if (Object.keys(datos).length) st.put(datos, 'ajustes');
    await new Promise((ok) => { tx.oncomplete = tx.onerror = tx.onabort = ok; }); db.close();
  } catch (e) { /* sin IndexedDB */ }
}
let espejoT = 0; _espejo = () => { clearTimeout(espejoT); espejoT = setTimeout(espejoGuardar, 600); };
async function espejoRecuperar() {
  try {
    const db = await espejoDB(); const datos = await new Promise((ok) => { const r = db.transaction('a').objectStore('a').get('ajustes'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); db.close();
    if (!datos) return 0; let n = 0;
    for (const [k, v] of Object.entries(datos)) if (k.startsWith('ev_') && !NO_RESPALDAR.includes(k) && typeof v === 'string' && localStorage.getItem(k) === null) { try { localStorage.setItem(k, v); n++; } catch (e) { /* lleno */ } }
    return n;
  } catch (e) { return 0; }
}
window.addEventListener('pagehide', espejoGuardar);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') espejoGuardar(); });
setInterval(espejoGuardar, 60000);
espejoRecuperar().then((n) => {
  if (n && !sessionStorage.getItem('ev_espejo_ya')) { sessionStorage.setItem('ev_espejo_ya', '1'); location.reload(); } else espejoGuardar();
});
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
aplicarTema(leer('ev_tema', 'oscuro'));
cargarAvatares();
mostrar('inicio');
requestAnimationFrame(cuadro);
sincronizar(true);
/* ---------- Actualizaciones desde la app (como las de PDFPresenter): versión visible, novedades y botón ---------- */
const VERSION_APP = '5.22';
const cmpVersion = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
let RELEASE = null;
async function sha256(buf) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map((b) => b.toString(16).padStart(2, '0')).join(''); }
async function leerRelease() {
  const r = await fetch(`release.json?red=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('No hay release.json');
  return r.json();
}
function pintarVersion(estado) {
  $('#ver-actual').textContent = VERSION_APP;
  const nueva = RELEASE && cmpVersion(RELEASE.version, VERSION_APP) > 0;
  $('#ver-publicada').textContent = RELEASE ? RELEASE.version : 'sin comprobar';
  $('#ver-estado').textContent = estado || (!RELEASE ? '' : nueva ? `Hay una versión nueva: ${RELEASE.version}.` : '✔ Son la misma: no hay nada que actualizar.');
  const lista = $('#ver-novedades'); lista.innerHTML = '';
  if (nueva) for (const n of RELEASE.novedades || []) { const li = document.createElement('li'); li.textContent = n; lista.append(li); }
  $('#btn-instalar-act').hidden = !nueva; $('#btn-instalar-act').textContent = nueva ? `Actualizar a ${RELEASE.version}` : 'Actualizar';
  const av = $('#aviso-version');
  av.hidden = !nueva || sessionStorage.getItem('ev_act_luego') === RELEASE?.version;
  if (nueva) { $('#aviso-version-titulo').textContent = `Versión nueva: ${RELEASE.version}`; $('#aviso-version-notas').textContent = (RELEASE.novedades || []).slice(0, 3).join(' · '); }
}
async function buscarActualizacion(manual) {
  try { RELEASE = await leerRelease(); localStorage.setItem('ev_act_ultima', String(Date.now())); pintarVersion(); }
  catch { pintarVersion(manual ? 'No pude comprobarlo: revisa tu conexión e inténtalo otra vez.' : undefined); }
}
async function instalarActualizacion() {
  const btn = $('#btn-instalar-act'); btn.disabled = true;
  try {
    pintarVersion('Comprobando los archivos nuevos…');
    const fresco = await leerRelease();
    // Cada archivo publicado debe coincidir con su huella (si no, GitHub aún está publicando: se espera).
    for (const [nombre, d] of Object.entries(fresco.archivos || {})) {
      const r = await fetch(`${nombre}?red=${Date.now()}`, { cache: 'no-store' });
      if (!r.ok || (await sha256(await r.arrayBuffer())) !== d.sha256) { pintarVersion('Todavía se está publicando la versión nueva. Espera 1-2 minutos y vuelve a tocar «Actualizar».'); btn.disabled = false; return; }
    }
    pintarVersion('Instalando…');
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) {
      await reg.update();
      const sw = reg.installing || reg.waiting;
      if (sw && sw.state !== 'activated') await new Promise((ok) => { sw.addEventListener('statechange', () => sw.state === 'activated' && ok()); setTimeout(ok, 20000); });
    }
    location.reload();
  } catch { pintarVersion('No se pudo actualizar. Inténtalo otra vez con buena conexión.'); btn.disabled = false; }
}
$('#btn-buscar-act').onclick = async () => { pintarVersion('Buscando…'); await buscarActualizacion(true); };
$('#btn-instalar-act').onclick = instalarActualizacion;
$('#aviso-version-ir').onclick = async () => { await buscarActualizacion(true); mostrar('ajustes'); instalarActualizacion(); };
$('#aviso-version-luego').onclick = () => { sessionStorage.setItem('ev_act_luego', RELEASE?.version || ''); $('#aviso-version').hidden = true; };
pintarVersion(); buscarActualizacion(false);
setInterval(() => buscarActualizacion(false), 6 * 3600 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - +(localStorage.getItem('ev_act_ultima') || 0) > 3600 * 1000) buscarActualizacion(false); });

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // Al llegar una versión nueva, se recarga una vez para usarla (ya quedó guardada: no vuelve a gastar datos).
  const habia = !!navigator.serviceWorker.controller; let recargada = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && !recargada && !$('#v-inicio').hidden) { recargada = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}


/* ---------- editor multipista: barra de herramientas abajo y hoja de opciones ---------- */
const esEscritorio = () => matchMedia('(min-width: 1000px)').matches;
function abrirHoja(titulo) { if (titulo) $('#hoja-titulo').textContent = titulo; document.body.classList.add('hoja-abierta'); }
function cerrarHoja() { document.body.classList.remove('hoja-abierta'); }
$('#hoja-cerrar').onclick = cerrarHoja;
function abrirCajonHerr(si) {
  $('#herr-mas').hidden = !si; document.body.classList.toggle('cajon-abierto', si);
  $('.barra-herr [data-a="mas"]')?.setAttribute('aria-expanded', String(si));
}
function alTocarHerr(e) {
  const b = e.target.closest('.herr'); if (!b) return;
  if (b.dataset.a === 'mas') { abrirCajonHerr($('#herr-mas').hidden); return; }
  abrirCajonHerr(false);
  if (b.dataset.a === 'add-clip') { $('#btn-add-clip').click(); return; }
  if (b.dataset.tab === 'clip' && !b.dataset.foco && P?.segs.length) { const i = Math.max(0, R.starts.findLastIndex((x) => x <= R.t + 1e-3)); R.sel = i; seleccionar('clip', P.segs[i].id); return; }
  if (b.dataset.tab === 'textos' && !b.dataset.foco) { seleccionar('menu-texto', 'menu'); return; }
  activarPestana(b.dataset.tab); abrirHoja($('span', b).textContent);
  for (const x of $$('.barra-herr .herr, .cajon-herr .herr')) x.classList.toggle('activa', x === b);
  const f = b.dataset.foco && $(b.dataset.foco);
  if (f) setTimeout(() => f.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60); else $('#hoja').scrollTop = 0;
}
$('.barra-herr').addEventListener('click', alTocarHerr); $('#herr-mas').addEventListener('click', alTocarHerr);
document.addEventListener('pointerdown', (e) => { if (!$('#herr-mas').hidden && !e.target.closest('#herr-mas, [data-a="mas"]')) abrirCajonHerr(false); }, true);
const irAExportar = () => { abrirCajonHerr(false); activarPestana('exportar'); abrirHoja('Exportar'); for (const x of $$('.barra-herr .herr, .cajon-herr .herr')) x.classList.toggle('activa', x.dataset.tab === 'exportar'); };
$('#btn-ed-exportar').onclick = irAExportar; $('#ed-calidad').onclick = irAExportar;
const NOMBRE_CALIDAD = { 480: '480p', 720: '720p', 1080: '1080p', 1440: '2K', 2160: '4K' };
setInterval(() => { if (P && document.body.classList.contains('en-editor')) $('#ed-calidad').textContent = NOMBRE_CALIDAD[P.calidad] || (P.calidad + 'p'); }, 700);

/* ---------- deshacer y rehacer ---------- */
const HIST = { pila: [], i: -1, aplicando: false };
const fotoProyecto = () => JSON.stringify({ segs: P.segs, texts: P.texts, tapas: P.tapas, sobre: P.sobre, pistas: P.pistas, music: P.music, origVol: P.origVol, fit: P.fit });
function anotarHistoria() {
  if (!P || HIST.aplicando) return; const f = fotoProyecto();
  if (HIST.pila[HIST.i] === f) return;
  HIST.pila = HIST.pila.slice(0, HIST.i + 1); HIST.pila.push(f); if (HIST.pila.length > 60) HIST.pila.shift(); HIST.i = HIST.pila.length - 1; botonesHistoria();
}
function reiniciarHistoria() { if (SEL.tipo) seleccionar(null); HIST.pila = P ? [fotoProyecto()] : []; HIST.i = HIST.pila.length - 1; botonesHistoria(); }
function botonesHistoria() { $('#btn-deshacer').disabled = HIST.i <= 0; $('#btn-rehacer').disabled = HIST.i >= HIST.pila.length - 1; }
async function irAHistoria(d) {
  const j = HIST.i + d; if (!P || j < 0 || j >= HIST.pila.length) return;
  seleccionar(null);
  HIST.aplicando = true; pausar();
  try {
    Object.assign(P, JSON.parse(HIST.pila[j])); HIST.i = j;
    R.sel = Math.min(R.sel, P.segs.length - 1);
    await prepararSecuencia(); await ponerMusica(P.music.libId); await prepararSobre(); await prepararPistas();
    dibujarEditor(); dibujarListaTextos(); dibujarTapasLista(); if (pestana === 'extras') dibujarExtras();
    await irA(Math.min(R.t, R.total));
    P.actualizado = ahora(); guardar('ev_proyectos', [P, ...leerProyectos().filter((x) => x.id !== P.id)].slice(0, 60));
  } finally { HIST.aplicando = false; botonesHistoria(); }
}
$('#btn-deshacer').onclick = () => irAHistoria(-1); $('#btn-rehacer').onclick = () => irAHistoria(1);
document.addEventListener('keydown', (e) => {
  if (!document.body.classList.contains('en-editor') || !(e.ctrlKey || e.metaKey) || /input|textarea|select/i.test(document.activeElement?.tagName || '')) return;
  if (e.key.toLowerCase() === 'z') { e.preventDefault(); irAHistoria(e.shiftKey ? 1 : -1); } else if (e.key.toLowerCase() === 'y') { e.preventDefault(); irAHistoria(1); }
});
/* emojis libres (Noto) solo donde no hay emojis de Apple */
if (!/iphone|ipad|ipod|macintosh/i.test(navigator.userAgent)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=swap' }));
window.__ev = { archivoDeCancion, compartirCancion, R, get P() { return P; }, EMO, DB, crearProyecto, abrirProyecto, grabarVideo, combinaciones, leerMoldes, empezarAsistente, irA, reproducir, pausar, fusionar, sincronizar, separar, importarClips, guardarCancionEnLib, mostrar, activarPestana, abrirHoja, cerrarHoja, irAHistoria, HIST };


/* ---------- Seleccionar y editar como en un editor multipista ----------
   Tocar un clip, un texto (en la línea de tiempo o sobre el video) o la canción lo deja seleccionado
   y la barra de abajo cambia a sus acciones. «‹» o tocar fuera quita la selección. */
const IC = {
  dividir: '<path d="M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.1 7.9 20 20M8.1 16.1 20 4"/>',
  vel: '<path d="M12 14l4-4"/><path d="M3.3 17a9 9 0 1 1 17.4 0"/>',
  vol: '<path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  dup: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a2 2 0 0 1 2-2h11"/>',
  centrar: '<path d="M12 3v18M3 12h18"/><rect x="7" y="7" width="10" height="10" rx="2"/>',
  enderezar: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l2 2"/>',
  borrar: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/>',
  cambiar: '<path d="M17 2l4 4-4 4"/><path d="M3 12v-2a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 12v2a4 4 0 0 1-4 4H3"/>',
  parte: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
  zoom: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/>',
  sonido: '<path d="M2 12h2M6 8v8M10 4v16M14 7v10M18 10v4M22 12h0"/>',
  separar: '<path d="M12 3v18M6 8l-4 4 4 4M18 8l4 4-4 4"/>',
  izq: '<path d="M15 18l-6-6 6-6"/>', der: '<path d="M9 18l6-6-6-6"/>',
  editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  fuente: '<path d="M3 19l5.5-14L14 19M5 14h7"/><path d="M16.5 19v-5a2.5 2.5 0 0 1 5 0v5M16.5 16.5h5"/>',
  estilo: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 9h8M12 9v7"/>',
  anim: '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M19 3v4M17 5h4"/>',
  tamano: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  ajustes: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  inicio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  mas: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  nuevo: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/><path d="M19 15v6M16 18h6"/>',
  subt: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 15h4M13 15h4M7 11h10"/>',
  coment: '<path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6A8 8 0 1 1 21 12z"/>',
  caption: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  ideas: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
};
const ACCIONES = {
  clip: [['dividir', 'Dividir'], ['vel', 'Velocidad'], ['vol', 'Volumen'], ['parte', 'Parte'], ['cambiar', 'Reemplazar'], ['dup', 'Duplicar'], ['zoom', 'Zoom'], ['sonido', 'Sonido'], ['separar', 'Separar voz'], ['izq', 'Mover'], ['der', 'Mover'], ['mas', 'Más'], ['borrar', 'Borrar']],
  texto: [['editar', 'Editar'], ['fuente', 'Fuente'], ['estilo', 'Estilo'], ['anim', 'Animación'], ['tamano', 'Tamaño'], ['dividir', 'Dividir'], ['dup', 'Duplicar'], ['ajustes', 'Ajustes'], ['borrar', 'Borrar']],
  musica: [['vol', 'Volumen'], ['cambiar', 'Reemplazar'], ['inicio', 'Inicio'], ['borrar', 'Quitar']],
  sobre: [['ajustes', 'Ajustes'], ['centrar', 'Centrar'], ['enderezar', 'Enderezar'], ['borrar', 'Quitar']],
  'menu-texto': [['nuevo', 'Agregar texto'], ['subt', 'Subtítulos'], ['coment', 'Comentario'], ['caption', 'Caption'], ['ideas', 'Ideas y lista']],
};
const svgIc = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || ''}</svg>`;
const capaSel = () => (SEL.tipo === 'texto' ? P?.texts.find((x) => x.id === SEL.id) : null);
function seleccionar(tipo, id = null) {
  if (tipo && !P) return;
  SEL.tipo = tipo; SEL.id = tipo ? id : null; cerrarAjuste(); if (tipo) abrirCajonHerr(false);
  document.body.classList.toggle('con-sel', !!tipo); $('#barra-sel').hidden = !tipo;
  if (tipo) {
    $('#sel-acciones').innerHTML = ACCIONES[tipo].map(([k, n]) => `<button class="herr${k === 'borrar' ? ' peligro' : ''}" type="button" data-acc="${k}">${svgIc(k)}<span>${n}</span></button>`).join('');
    $('#sel-acciones').scrollLeft = 0;
    if (tipo === 'clip') dibujarSeg();
  }
  dibujarEditor();
}
$('#sel-volver').onclick = () => seleccionar(null);
function abrirAjuste(titulo, op) {
  $('#aj-titulo').textContent = titulo; const cu = $('#aj-cuerpo'), val = $('#aj-valor'); cu.innerHTML = ''; val.textContent = '';
  if (op.chips) {
    cu.className = 'aj-chips';
    for (const [v, n] of op.chips) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.classList.toggle('activa', String(v) === String(op.valor));
      b.onclick = () => { for (const x of cu.children) x.classList.toggle('activa', x === b); op.cambiar(v); }; cu.append(b);
    }
  } else {
    cu.className = 'aj-rango'; const r = document.createElement('input'); r.type = 'range';
    Object.assign(r, { min: op.min, max: op.max, step: op.step || 1 }); r.value = op.valor;
    const pinta = () => { val.textContent = op.fmt ? op.fmt(+r.value) : r.value; }; pinta();
    r.oninput = () => { op.cambiar(+r.value); pinta(); }; r.onchange = () => op.fin?.(+r.value); cu.append(r);
  }
  $('#ajuste').hidden = false; document.body.classList.add('ajustando');
}
function cerrarAjuste() { $('#ajuste').hidden = true; document.body.classList.remove('ajustando'); }
$('#aj-listo').onclick = cerrarAjuste;
/** Una fuente por video: cambiarla en un texto la cambia en todos (se ve más limpio y profesional). */
function ponerFuenteVideo(k) {
  if (!P) return; P.fuente = k; cargarFuente(k);
  for (const x of P.texts) if (x.kind !== 'comentario') x.fuente = k;
  if (ET.L) pintarPreviaTexto();
}
const clicEnAccionClip = (c) => $(`#caja-clip .acciones [data-c="${c}"]`)?.click();
$('#sel-acciones').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-acc]'); if (!b || !P) return; const a = b.dataset.acc; pausar();
  if (SEL.tipo === 'clip') {
    const s = P.segs[R.sel]; if (!s) { seleccionar(null); return; }
    if (a === 'dividir') { clicEnAccionClip('cortar'); setTimeout(() => P.segs[R.sel] && seleccionar('clip', P.segs[R.sel].id), 250); return; }
    if (a === 'dup' || a === 'izq' || a === 'der' || a === 'cambiar') { clicEnAccionClip(a === 'dup' ? 'dup' : a); setTimeout(() => P.segs[R.sel] && seleccionar('clip', P.segs[R.sel].id), 300); return; }
    if (a === 'separar') { clicEnAccionClip('separar'); activarPestana('clip'); abrirHoja('Editar'); return; }
    if (a === 'borrar') { clicEnAccionClip('quitar'); seleccionar(null); return; }
    if (a === 'vel') { abrirAjuste('Velocidad', { chips: [...$('#clip-vel').options].map((o) => [o.value, o.textContent]), valor: String(s.vel), cambiar: (v) => { $('#clip-vel').value = v; $('#clip-vel').dispatchEvent(new Event('change')); } }); return; }
    if (a === 'vol') { abrirAjuste('Volumen del clip', { min: 0, max: 100, valor: s.vol, cambiar: (v) => { $('#clip-vol').value = v; $('#clip-vol').dispatchEvent(new Event('input')); } }); return; }
    if (a === 'zoom') { abrirAjuste('Zoom', { min: 1, max: 2.5, step: 0.05, valor: s.zoom, fmt: (v) => Math.round(v * 100) + '%', cambiar: (v) => { $('#clip-zoom').value = v; $('#clip-zoom').dispatchEvent(new Event('input')); } }); return; }
    if (a === 'parte') { abrirAjuste('Esta parte del video es…', { chips: [['gancho', 'Gancho'], ['cuerpo', 'Cuerpo'], ['showcase', 'Showcase']], valor: s.parte, cambiar: (v) => { $('#clip-parte').value = v; $('#clip-parte').dispatchEvent(new Event('change')); } }); return; }
    if (a === 'sonido') { abrirAjuste('Qué suena de este clip', { chips: [['original', 'Audio original'], ['voz', 'Solo la voz'], ['musica', 'Solo la música']], valor: s.pista, cambiar: (v) => { $('#clip-pista').value = v; $('#clip-pista').dispatchEvent(new Event('change')); } }); return; }
    if (a === 'mas') { activarPestana('clip'); abrirHoja('Editar'); return; }
  }
  if (SEL.tipo === 'texto') {
    const L = capaSel(); if (!L) { seleccionar(null); return; }
    if (a === 'editar') abrirEditorTexto(L, false);
    if (a === 'fuente') abrirEditorTexto(L, false, '#et-fuentes');
    if (a === 'estilo') abrirEditorTexto(L, false, '#et-estilo');
    if (a === 'anim') abrirEditorTexto(L, false, '#et-anim');
    if (a === 'ajustes') irATarjetaTexto(L.id);
    if (a === 'tamano') abrirAjuste('Tamaño del texto', { min: 20, max: 200, valor: L.size, cambiar: (v) => { L.size = v; guardarProyecto(); } });
    if (a === 'dup') { const dur = L.end - L.start, n = { ...structuredClone(L), id: nuevoId('l') }; n.start = +Math.min(L.end, Math.max(0, R.total - dur)).toFixed(2); n.end = +Math.min(R.total, n.start + dur).toFixed(2); if (n.end - n.start < 0.2) { n.start = L.start; n.end = L.end; n.y = clamp(L.y + 8, 5, 95); } P.texts.push(n); dibujarListaTextos(); guardarProyecto(); seleccionar('texto', n.id); await irA(n.start + 0.05); }
    if (a === 'dividir') {
      if (R.t <= L.start + 0.1 || R.t >= L.end - 0.1) { abrirAjuste('Para dividir, pon el cabezal blanco dentro del texto', { chips: [], valor: '', cambiar() {} }); return; }
      const n = { ...structuredClone(L), id: nuevoId('l'), start: +R.t.toFixed(2) }; L.end = n.start; P.texts.push(n); dibujarListaTextos(); guardarProyecto(); seleccionar('texto', n.id);
    }
    if (a === 'borrar') { P.texts = P.texts.filter((x) => x.id !== L.id); dibujarListaTextos(); guardarProyecto(); seleccionar(null); }
    return;
  }
  if (SEL.tipo === 'musica') {
    if (a === 'vol') abrirAjuste('Volumen de la canción', { min: 0, max: 100, valor: P.music.vol, cambiar: (v) => { $('#vol-mus').value = v; $('#vol-mus').dispatchEvent(new Event('input')); } });
    if (a === 'cambiar' || a === 'inicio') { activarPestana('audio'); abrirHoja('Audio'); dibujarAudio(); if (a === 'inicio') setTimeout(() => $('#mus-ini')?.scrollIntoView({ block: 'center' }), 80); }
    if (a === 'borrar') { await ponerMusica(null); dibujarAudio(); guardarProyecto(); seleccionar(null); }
    return;
  }
  if (SEL.tipo === 'sobre') {
    const z = P.sobre?.[R.sobreSel]; if (!z) { seleccionar(null); return; }
    if (a === 'ajustes') { activarPestana('extras'); abrirHoja('Superponer'); dibujarExtras(); }
    if (a === 'centrar') { const o = R.sobre.get(z.id); if (o) { const r = rectSobre(z, o); z.x = +(50 - z.w / 2).toFixed(1); z.y = +(50 - r.h / H * 50).toFixed(1); } guardarProyecto(); }
    if (a === 'enderezar') { z.rot = 0; guardarProyecto(); }
    if (a === 'borrar') { P.sobre.splice(R.sobreSel, 1); R.sobreSel = -1; await prepararSobre(); guardarProyecto(); seleccionar(null); }
    return;
  }
  if (SEL.tipo === 'menu-texto') {
    seleccionar(null);
    if (a === 'nuevo') $('#btn-add-texto').click();
    if (a === 'coment' || a === 'caption') { $(a === 'coment' ? '#btn-add-comentario' : '#btn-add-caption').click(); const L = P.texts.at(-1); if (L) seleccionar('texto', L.id); }
    if (a === 'subt') { activarPestana('textos'); abrirHoja('Subtítulos'); setTimeout(() => $('#btn-subtitulos')?.scrollIntoView({ block: 'center' }), 60); }
    if (a === 'ideas') { activarPestana('textos'); abrirHoja('Texto'); }
  }
});
// Visor: tocar un texto o una capa encima del video la selecciona; arrastrarla la mueve (se imanta al centro vertical y horizontal),
// la esquina la escala, el asa de arriba la gira (se imanta a 0°, 90° y 180°) y con dos dedos se escala y gira a la vez.
// Con ratón: rueda = tamaño, Mayús + rueda = giro. Tocar otra vez (sin arrastrar) un texto seleccionado lo edita.
(() => {
  const ptrs = new Map(); let g = null;
  const IMAN = 2.2, IMAN_GIRO = 4, capt = (e) => { try { cv.setPointerCapture(e.pointerId); } catch {} };
  const punto = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  const aLocal = (p, c) => { if (!c.rot) return p; const sn = Math.sin(-c.rot), co = Math.cos(-c.rot), dx = p.x - c.px, dy = p.y - c.py; return { x: c.px + dx * co - dy * sn, y: c.py + dx * sn + dy * co }; };
  const dentro = (q, c, m) => q.x >= c.x - m && q.x <= c.x + c.w + m && q.y >= c.y - m && q.y <= c.y + c.h + m;
  const angulo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const normal = (d) => ((d + 180) % 360 + 360) % 360 - 180;
  const iman = (d) => { for (const k of [-180, -90, 0, 90, 180]) if (Math.abs(d - k) < IMAN_GIRO) return k === -180 ? 180 : k; return d; };
  function cajaSobre(i) {
    const z = P?.sobre?.[i], o = z && R.sobre.get(z.id); if (!o || z.forma === 'completo' || !activaEn(z, R.t)) return null;
    const r = rectSobre(z, o); return { ...r, rot: (z.rot || 0) * Math.PI / 180, px: r.x + r.w / 2, py: r.y + r.h / 2 };
  }
  function objeto() {
    if (SEL.tipo === 'texto') { const L = capaSel(), c = L && R.cajas?.get(L.id); return c ? { tipo: 'texto', L, c } : null; }
    if (SEL.tipo === 'sobre') { const c = cajaSobre(R.sobreSel); return c ? { tipo: 'sobre', z: P.sobre[R.sobreSel], c } : null; }
    return null;
  }
  const rotDe = (o) => (o.tipo === 'texto' ? o.L.rot : o.z.rot) || 0;
  const ponerRot = (o, d) => { const v = +normal(d).toFixed(1); if (o.tipo === 'texto') o.L.rot = v; else o.z.rot = v; R.angulo = v; };
  const tamDe = (o) => (o.tipo === 'texto' ? o.L.size : o.z.w);
  function ponerTam(o, v) {
    if (o.tipo === 'texto') { o.L.size = Math.round(clamp(v, 16, 220)); return; }
    const z = o.z, c = o.c, w = +clamp(v, 8, 100).toFixed(1), hP = w * (c.h / c.w) * W / H; // la capa crece desde su centro
    z.w = w; z.x = +(c.px / W * 100 - w / 2).toFixed(1); z.y = +(c.py / H * 100 - hP / 2).toFixed(1);
  }
  function terminar() {
    const d = g; g = null; R.guiaV = R.guiaH = false; R.angulo = null; if (!d) return;
    if (d.modo !== 'mover' || d.movio) { guardarProyecto(); if (d.obj.tipo === 'texto') dibujarListaTextos(); else if (pestana === 'extras') dibujarExtras(); return; }
    if (d.obj.tipo === 'texto' && d.yaSel) abrirEditorTexto(d.obj.L, false);
  }
  cv.addEventListener('pointerdown', (e) => {
    if (!P || R.exporting || !R.cajas) return;
    const abierta = document.body.classList.contains('hoja-abierta');
    if (abierta && pestana === 'tapar') return;
    const p = punto(e); ptrs.set(e.pointerId, p);
    if (ptrs.size === 2 && g?.obj) { // segundo dedo: escalar y girar a la vez
      e.stopImmediatePropagation(); capt(e);
      const [a, b] = [...ptrs.values()], o = g.obj;
      g = { modo: 'gesto', obj: o, d0: Math.max(10, Math.hypot(b.x - a.x, b.y - a.y)), a0: angulo(a, b), tam0: tamDe(o), rot0: rotDe(o) }; return;
    }
    if (ptrs.size > 2) return;
    const o = objeto();
    if (o) {
      const c = o.c, q = aLocal(p, c);
      if (Math.hypot(q.x - (c.x + c.w + 10), q.y - (c.y + c.h + 10)) < 44) {
        e.stopImmediatePropagation(); pausar(); capt(e);
        g = { modo: 'escala', obj: o, tam0: tamDe(o), d0: Math.max(20, Math.hypot(p.x - c.px, p.y - c.py)) }; return;
      }
      if (Math.hypot(q.x - (c.x + c.w / 2), q.y - (c.y - 10 - ASA_GIRO)) < 40) {
        e.stopImmediatePropagation(); pausar(); capt(e);
        g = { modo: 'rotar', obj: o, a0: angulo({ x: c.px, y: c.py }, p), rot0: rotDe(o) }; R.angulo = rotDe(o); return;
      }
    }
    // ¿qué hay bajo el dedo? Primero los textos (van encima), luego las capas superpuestas
    let hit = null;
    for (const [id, c] of [...R.cajas].reverse()) if (dentro(aLocal(p, c), c, 14)) { hit = { tipo: 'texto', id }; break; }
    if (!hit) for (let i = (P.sobre?.length || 0) - 1; i >= 0; i--) { const c = cajaSobre(i); if (c && dentro(aLocal(p, c), c, 8)) { hit = { tipo: 'sobre', i }; break; } }
    if (!hit) { ptrs.delete(e.pointerId); if (SEL.tipo && !abierta) seleccionar(null); return; }
    e.stopImmediatePropagation(); pausar(); capt(e);
    if (hit.tipo === 'texto') {
      const L = P.texts.find((x) => x.id === hit.id), yaSel = SEL.tipo === 'texto' && SEL.id === hit.id; // tocarlo ya seleccionado (sin arrastrar) lo edita
      if (!yaSel) seleccionar('texto', hit.id);
      g = { modo: 'mover', obj: { tipo: 'texto', L, c: R.cajas.get(hit.id) }, p0: p, x0: L.x ?? 50, y0: L.y, movio: false, yaSel };
    } else {
      const z = P.sobre[hit.i], c = cajaSobre(hit.i), yaSel = SEL.tipo === 'sobre' && R.sobreSel === hit.i;
      R.sobreSel = hit.i; if (!yaSel) seleccionar('sobre', z.id);
      if (pestana === 'extras' && abierta) dibujarExtras();
      g = { modo: 'mover', obj: { tipo: 'sobre', z, c }, p0: p, x0: z.x, y0: z.y, movio: false };
    }
  }, true);
  cv.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) return; const p = punto(e); ptrs.set(e.pointerId, p); if (!g) return;
    const o = g.obj, c = o.c;
    if (g.modo === 'gesto') {
      if (ptrs.size < 2) return; const [a, b] = [...ptrs.values()];
      ponerTam(o, g.tam0 * Math.hypot(b.x - a.x, b.y - a.y) / g.d0);
      ponerRot(o, iman(normal(g.rot0 + (angulo(a, b) - g.a0) * 180 / Math.PI))); return;
    }
    if (g.modo === 'escala') { ponerTam(o, g.tam0 * Math.hypot(p.x - c.px, p.y - c.py) / g.d0); return; }
    if (g.modo === 'rotar') { ponerRot(o, iman(normal(g.rot0 + (angulo({ x: c.px, y: c.py }, p) - g.a0) * 180 / Math.PI))); return; }
    const dx = (p.x - g.p0.x) / W * 100, dy = (p.y - g.p0.y) / H * 100;
    if (!g.movio && Math.hypot(dx, dy) < 1.2) return; g.movio = true;
    if (o.tipo === 'texto') {
      let x = clamp(g.x0 + dx, 8, 92), y = clamp(g.y0 + dy, 4, 96);
      R.guiaV = Math.abs(x - 50) < IMAN; if (R.guiaV) x = 50;
      R.guiaH = Math.abs(y - 50) < IMAN; if (R.guiaH) y = 50;
      o.L.x = +x.toFixed(1); o.L.y = +y.toFixed(1);
    } else {
      const z = o.z, wP = z.w, hP = c ? c.h / H * 100 : 0; let x = clamp(g.x0 + dx, -20, 95), y = clamp(g.y0 + dy, -10, 95);
      R.guiaV = Math.abs(x + wP / 2 - 50) < IMAN; if (R.guiaV) x = 50 - wP / 2;
      R.guiaH = Math.abs(y + hP / 2 - 50) < IMAN; if (R.guiaH) y = 50 - hP / 2;
      z.x = +x.toFixed(1); z.y = +y.toFixed(1);
    }
  });
  const soltar = (e) => {
    ptrs.delete(e.pointerId);
    if (g?.modo === 'gesto' && ptrs.size) { R.angulo = null; guardarProyecto(); g = null; return; } // al levantar un dedo termina el gesto
    terminar();
  };
  cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
  let ruedaT = 0;
  cv.addEventListener('wheel', (e) => {
    const o = P && !R.exporting && objeto(); if (!o) return; e.preventDefault();
    if (e.shiftKey || e.altKey) ponerRot(o, iman(normal(rotDe(o) + (e.deltaY > 0 ? 3 : -3))));
    else ponerTam(o, tamDe(o) * (e.deltaY < 0 ? 1.05 : 1 / 1.05));
    clearTimeout(ruedaT); ruedaT = setTimeout(() => { R.angulo = null; guardarProyecto(); if (o.tipo === 'texto') dibujarListaTextos(); }, 350);
  }, { passive: false });
})();
// tocar el fondo de la vista previa (fuera del video) también quita la selección
$('#escenario').addEventListener('click', (e) => { if (e.target.id === 'escenario' && SEL.tipo) seleccionar(null); });
document.addEventListener('keydown', (e) => {
  if (!document.body.classList.contains('en-editor') || /input|textarea|select/i.test(document.activeElement?.tagName || '') || !$('#editor-texto').hidden) return;
  if (e.key === 'Escape' && SEL.tipo) { seleccionar(null); return; }
  if ((e.key === 'Delete' || e.key === 'Backspace') && SEL.tipo && SEL.tipo !== 'menu-texto') { e.preventDefault(); $('#sel-acciones [data-acc="borrar"]')?.click(); }
});
Object.assign(window.__ev || {}, { seleccionar, SEL, abrirAjuste, cerrarAjuste, abrirEditorTexto, cerrarEditorTexto, ponerFuenteVideo });

'use strict';
/* Editor de videos verticales — PWA. Todo se procesa en el teléfono (canvas + Web Audio + MediaRecorder + IndexedDB). */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const W = 720, H = 1280;
const cv = $('#cv'), cx = cv.getContext('2d');
const vid = $('#vid');

/* ---------- utilidades ---------- */
const fmt = (n) => (Number.isFinite(n) ? n : 0).toFixed(1);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* lleno o bloqueado */ } };
const leer = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? def; } catch (e) { return def; } };
const nuevoId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ahora = () => Date.now();

const CFG = Object.assign({
  ortBase: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/',
  modeloUrl: 'https://huggingface.co/aaatmy/uvr-mdx-net-onnx/resolve/main/Kim_Vocal_2.onnx',
}, leer('ev_cfg', {}));

const FUENTES = {
  sans: '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  impact: 'Impact, "Arial Narrow Bold", "Arial Black", sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
};

const state = {
  videoUrl: null, videoBlob: null, nombre: '', clipId: null,
  duration: 0, trimStart: 0, trimEnd: 0,
  fit: 'cover',
  origVol: 0,
  pista: 'original', sep: null, // sep = { voz: AudioBuffer, musica: AudioBuffer }
  music: { buffer: null, name: '', url: null, libId: null, vol: 80, start: 0, delay: 0, drop: null, dropEn: 3 },
  texts: [], nextId: 1, variante: 0,
  exporting: false, cancel: false,
  ultimo: null, // { blob, nombre }
};

function esperar(el, ok, fallo = 'error') {
  return new Promise((res, rej) => {
    const a = () => { limpiar(); res(); };
    const b = () => { limpiar(); rej(new Error('No se pudo leer el archivo')); };
    const limpiar = () => { el.removeEventListener(ok, a); el.removeEventListener(fallo, b); };
    el.addEventListener(ok, a); el.addEventListener(fallo, b);
  });
}
async function ir(t) {
  if (Math.abs(vid.currentTime - t) < 0.005) return;
  const p = esperar(vid, 'seeked');
  vid.currentTime = t;
  await p;
}

/* ---------- base de datos local (clips y canciones) ---------- */
const DB = (() => {
  let p = null;
  const abrir = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('editor-videos', 1);
    r.onupgradeneeded = () => { const db = r.result; db.createObjectStore('clips', { keyPath: 'id' }); db.createObjectStore('canciones', { keyPath: 'id' }); };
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
  };
})();

/* ---------- audio ---------- */
let actx = null, vSrc = null, vGain = null, musicSrc = null, pistaSrc = null;
function asegurarAudio() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    actx = new AC();
    vSrc = actx.createMediaElementSource(vid);
    vGain = actx.createGain();
    vSrc.connect(vGain); vGain.connect(actx.destination);
  }
  vGain.gain.value = volVideo();
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
const volVideo = () => (state.pista === 'original' || !state.sep ? state.origVol / 100 : 0);
function decodificar(buf) {
  asegurarAudio();
  return new Promise((res, rej) => actx.decodeAudioData(buf, res, rej));
}
function parar(src) {
  if (!src) return;
  try { src.stop(); } catch (e) { /* ya parada */ }
  try { src.disconnect(); } catch (e) { /* nada */ }
}
function pararAudio() { parar(musicSrc); parar(pistaSrc); musicSrc = pistaSrc = null; }
function iniciarAudio(destino, salidaT) {
  pararAudio();
  const total = state.trimEnd - state.trimStart, resta = total - salidaT, t0 = actx.currentTime;
  const m = state.music;
  if (m.buffer) {
    const local = salidaT - m.delay, offset = m.start + Math.max(0, local);
    if (offset < m.buffer.duration) {
      const src = actx.createBufferSource(); src.buffer = m.buffer;
      const g = actx.createGain(); g.gain.value = m.vol / 100;
      src.connect(g); g.connect(destino);
      if (resta > 0.6) { g.gain.setValueAtTime(m.vol / 100, t0 + resta - 0.4); g.gain.linearRampToValueAtTime(0, t0 + resta); }
      src.start(local < 0 ? t0 - local : t0, offset); src.stop(t0 + resta + 0.05);
      musicSrc = src;
    }
  }
  if (state.sep && state.pista !== 'original') {
    const buf = state.sep[state.pista], off = state.trimStart + salidaT;
    if (buf && off < buf.duration) {
      const src = actx.createBufferSource(); src.buffer = buf;
      const g = actx.createGain(); g.gain.value = state.origVol / 100;
      src.connect(g); g.connect(destino); src.start(t0, off); src.stop(t0 + resta + 0.05);
      pistaSrc = src;
    }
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
      if (cx.measureText(t).width > maxW && linea) { out.push(linea); linea = w; } else linea = t;
    }
    out.push(linea);
  }
  return out;
}
/** Un texto puede traer variantes separadas por «||»: cada video del lote usa una. */
function textoDe(L) {
  const ops = String(L.text || '').split('||').map((s) => s.trim()).filter(Boolean);
  return ops.length ? ops[state.variante % ops.length] : '';
}
function dibujarVideo() {
  const vw = vid.videoWidth, vh = vid.videoHeight;
  if (!vw || !vh) return;
  const s = state.fit === 'cover' ? Math.max(W / vw, H / vh) : Math.min(W / vw, H / vh);
  const dw = vw * s, dh = vh * s;
  cx.drawImage(vid, (W - dw) / 2, (H - dh) / 2, dw, dh);
}
function capaSimple(L, fam, texto) {
  const size = L.size;
  cx.font = `800 ${size}px ${fam}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  const lineas = partir(texto, W * 0.84), lh = size * 1.2, bh = lineas.length * lh;
  const yc = clamp(H * L.y / 100, bh / 2 + 20, H - bh / 2 - 20), top = yc - bh / 2;
  if (L.estilo === 'caja') {
    const bw = Math.max(...lineas.map((l) => cx.measureText(l).width)) + size * 0.9;
    rr(W / 2 - bw / 2, top - size * 0.3, bw, bh + size * 0.6, size * 0.35);
    cx.fillStyle = contraste(L.color) === '#000000' ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.72)';
    cx.fill();
  }
  lineas.forEach((l, i) => {
    const y = top + lh * (i + 0.5);
    if (L.estilo === 'contorno') { cx.lineJoin = 'round'; cx.lineWidth = size * 0.2; cx.strokeStyle = contraste(L.color); cx.strokeText(l, W / 2, y); }
    cx.fillStyle = L.color; cx.fillText(l, W / 2, y);
  });
}
function capaComentario(L, fam, texto) {
  const size = L.size * 0.8, pad = size * 0.7, avD = size * 1.5, nameS = size * 0.7, lh = size * 1.3;
  cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
  cx.font = `500 ${size}px ${fam}`;
  const lineas = partir(texto, W * 0.86 - pad * 3.8 - avD);
  const usuario = L.usuario || 'usuario';
  cx.font = `700 ${nameS}px ${fam}`; const nameW = cx.measureText(usuario).width;
  cx.font = `500 ${size}px ${fam}`;
  const textW = Math.max(nameW, ...lineas.map((l) => cx.measureText(l).width));
  const bw = pad + avD + pad * 0.8 + textW + pad, bh = pad + nameS * 1.3 + lineas.length * lh + pad * 0.7;
  const x = (W - bw) / 2, y = clamp(H * L.y / 100 - bh / 2, 20, H - bh - 20);
  cx.save(); cx.globalAlpha *= 0.97; rr(x, y, bw, bh, pad); cx.fillStyle = '#ffffff'; cx.fill(); cx.restore();
  let h = 0; for (const c of usuario) h = (h * 31 + c.charCodeAt(0)) % 360;
  cx.beginPath(); cx.arc(x + pad + avD / 2, y + pad + avD / 2, avD / 2, 0, Math.PI * 2); cx.fillStyle = `hsl(${h} 55% 52%)`; cx.fill();
  cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.font = `700 ${avD * 0.5}px ${fam}`;
  cx.fillText(usuario[0].toUpperCase(), x + pad + avD / 2, y + pad + avD / 2 + avD * 0.18);
  cx.textAlign = 'left';
  const tx = x + pad + avD + pad * 0.8;
  cx.fillStyle = '#6b7280'; cx.font = `700 ${nameS}px ${fam}`; cx.fillText(usuario, tx, y + pad + nameS * 0.95);
  cx.fillStyle = '#111827'; cx.font = `500 ${size}px ${fam}`;
  lineas.forEach((l, i) => cx.fillText(l, tx, y + pad + nameS * 1.3 + lh * (i + 0.8)));
}
function dibujarCapas(t) {
  for (const L of state.texts) {
    const texto = textoDe(L);
    if (t < L.start || t >= L.end || !texto) continue;
    cx.save(); cx.globalAlpha = clamp(Math.min((t - L.start) / 0.15, (L.end - t) / 0.1), 0, 1);
    const fam = FUENTES[L.fuente] || FUENTES.sans;
    if (L.kind === 'comentario') capaComentario(L, fam, texto); else capaSimple(L, fam, texto);
    cx.restore();
  }
}
function salidaT() { return clamp(vid.currentTime - state.trimStart, 0, state.trimEnd - state.trimStart); }
function cuadro() {
  cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
  if (state.videoUrl) { dibujarVideo(); dibujarCapas(salidaT()); }
  if (!state.exporting && state.videoUrl && !vid.paused && vid.currentTime >= state.trimEnd - 0.02) pausar();
  const total = state.trimEnd - state.trimStart, t = salidaT();
  $('#tiempo').textContent = `${fmt(t)} / ${fmt(total)}`;
  if (document.activeElement !== $('#pos')) $('#pos').value = t;
  $('#btn-play').textContent = vid.paused ? '▶' : '⏸';
  requestAnimationFrame(cuadro);
}

/* ---------- reproducción ---------- */
async function reproducir() {
  if (!state.videoUrl || state.exporting) return;
  asegurarAudio(); await actx.resume();
  if (vid.currentTime >= state.trimEnd - 0.05 || vid.currentTime < state.trimStart) await ir(state.trimStart);
  await vid.play();
  iniciarAudio(actx.destination, salidaT());
}
function pausar() { vid.pause(); pararAudio(); }

/* ---------- carga de video ---------- */
async function cargarVideo(blob, nombre, clipId = null) {
  pausar();
  if (state.videoUrl) URL.revokeObjectURL(state.videoUrl);
  state.videoUrl = URL.createObjectURL(blob); state.videoBlob = blob; state.nombre = nombre; state.clipId = clipId;
  state.sep = null; state.pista = 'original'; $('#pista').value = 'original'; $('#opciones-pista').hidden = true; $('#estado-separar').textContent = '';
  vid.src = state.videoUrl; vid.load();
  try { await esperar(vid, 'loadedmetadata'); } catch (e) {
    $('#info-video').textContent = 'Este formato no se puede abrir en este navegador.'; state.videoUrl = null; return false;
  }
  state.duration = vid.duration; state.trimStart = 0; state.trimEnd = vid.duration;
  await ir(0);
  $('#vacio').classList.add('oculto');
  $('#info-video').textContent = `${nombre} · ${vid.videoWidth}×${vid.videoHeight} · ${fmt(vid.duration)} s`;
  for (const id of ['#trim-ini', '#trim-fin']) { const e = $(id); e.max = state.duration; e.disabled = false; }
  $('#trim-ini').value = 0; $('#trim-fin').value = state.duration;
  for (const id of ['#pos', '#btn-play', '#btn-exportar', '#btn-separar', '#btn-guardar-clip']) $(id).disabled = false;
  ajustarRecorte(); asegurarAudio();
  return true;
}
function ajustarRecorte() {
  let ini = parseFloat($('#trim-ini').value), fin = parseFloat($('#trim-fin').value);
  ini = clamp(ini, 0, Math.max(0, fin - 0.5));
  fin = clamp(fin, ini + 0.5, state.duration);
  state.trimStart = ini; state.trimEnd = fin;
  $('#trim-ini').value = ini; $('#trim-fin').value = fin;
  $('#v-ini').textContent = fmt(ini); $('#v-fin').textContent = fmt(fin); $('#v-dur').textContent = fmt(fin - ini);
  $('#pos').max = fin - ini;
}

/* ---------- textos ---------- */
function nuevaCapa(kind = 'texto', extra = {}) {
  const total = state.trimEnd - state.trimStart || 5;
  return {
    id: state.nextId++, kind, text: kind === 'comentario' ? 'Esto es genial 😍' : 'Tu texto aquí',
    start: 0, end: Math.min(total, 3), y: kind === 'comentario' ? 62 : 35, size: 64, color: '#ffffff',
    estilo: 'contorno', fuente: 'sans', usuario: 'maria_82', ...extra,
  };
}
function dibujarListaTextos() {
  const cont = $('#lista-textos');
  cont.innerHTML = '';
  if (!state.texts.length) { cont.innerHTML = '<p class="nota">Aún no hay textos.</p>'; return; }
  for (const L of state.texts) {
    const d = document.createElement('div'); d.className = 'tarjeta'; d.dataset.id = L.id;
    d.innerHTML = `
      <div class="cab"><span>${L.kind === 'comentario' ? '💬 Comentario' : '🔤 Texto'}</span></div>
      <textarea data-f="text" rows="2"></textarea>
      ${L.kind === 'comentario' ? '<input data-f="usuario" type="text" placeholder="Nombre de usuario">' : ''}
      <div class="dos">
        <label class="campo">Aparece (s)<input data-f="start" type="number" min="0" step="0.1"></label>
        <label class="campo">Desaparece (s)<input data-f="end" type="number" min="0" step="0.1"></label>
        <label class="campo">Altura<input data-f="y" type="range" min="5" max="95"></label>
        <label class="campo">Tamaño<input data-f="size" type="range" min="28" max="120"></label>
        <label class="campo">Color<input data-f="color" type="color"></label>
        <label class="campo">Estilo<select data-f="estilo">
          <option value="contorno">Con contorno</option><option value="caja">Con caja</option><option value="plano">Sin adorno</option></select></label>
        <label class="campo">Fuente<select data-f="fuente">
          <option value="sans">Moderna</option><option value="impact">Gruesa</option><option value="serif">Clásica</option></select></label>
      </div>
      <div class="acciones">
        <button data-a="dup">Duplicar</button><button data-a="lib">Guardar texto</button><button data-a="del" class="peligro">Quitar</button>
      </div>`;
    for (const el of $$('[data-f]', d)) el.value = L[el.dataset.f] ?? '';
    cont.appendChild(d);
  }
}
$('#lista-textos').addEventListener('input', (e) => {
  const f = e.target.dataset.f; if (!f) return;
  const L = state.texts.find((x) => x.id == e.target.closest('.tarjeta').dataset.id); if (!L) return;
  L[f] = ['start', 'end', 'y', 'size'].includes(f) ? parseFloat(e.target.value) || 0 : e.target.value;
});
$('#lista-textos').addEventListener('click', (e) => {
  const a = e.target.dataset.a; if (!a) return;
  const id = e.target.closest('.tarjeta').dataset.id; const i = state.texts.findIndex((x) => x.id == id); if (i < 0) return;
  if (a === 'del') state.texts.splice(i, 1);
  if (a === 'dup') state.texts.splice(i + 1, 0, { ...state.texts[i], id: state.nextId++ });
  if (a === 'lib') guardarTexto(state.texts[i].text);
  dibujarListaTextos();
});
$('#btn-add-texto').onclick = () => { state.texts.push(nuevaCapa('texto')); dibujarListaTextos(); };
$('#btn-add-comentario').onclick = () => { state.texts.push(nuevaCapa('comentario')); dibujarListaTextos(); };

/* biblioteca de textos: [{ id:'t:<texto>', texto, actualizado }] */
function leerTextos() {
  const v = leer('ev_textos', []);
  return v.map((t) => (typeof t === 'string' ? { id: 't:' + t, texto: t, actualizado: 1 } : t));
}
function guardarTexto(t) {
  t = (t || '').trim(); if (!t) return;
  const lib = leerTextos().filter((x) => x.texto !== t);
  lib.unshift({ id: 't:' + t, texto: t, actualizado: ahora() });
  guardar('ev_textos', lib.slice(0, 200)); dibujarBiblioteca(); sincronizarPronto();
}
function borrarTexto(t) {
  guardar('ev_textos', leerTextos().filter((x) => x.texto !== t)); marcarBorrado('t:' + t); dibujarBiblioteca(); sincronizarPronto();
}
function dibujarBiblioteca() {
  const c = $('#lib-textos'); c.innerHTML = '';
  for (const { texto: t } of leerTextos()) {
    const ch = document.createElement('span'); ch.className = 'chip';
    const s = document.createElement('span'); s.textContent = t; s.onclick = () => { state.texts.push(nuevaCapa('texto', { text: t })); dibujarListaTextos(); };
    const x = document.createElement('button'); x.textContent = '✕'; x.setAttribute('aria-label', 'Borrar'); x.onclick = () => borrarTexto(t);
    ch.append(s, x); c.appendChild(ch);
  }
}
function marcarBorrado(id) { const b = leer('ev_borrados', {}); b[id] = ahora(); guardar('ev_borrados', b); }

/* ---------- audio: controles ---------- */
$('#vol-orig').oninput = (e) => { state.origVol = +e.target.value; $('#v-vol-orig').textContent = e.target.value; if (vGain) vGain.gain.value = volVideo(); };
$('#vol-mus').oninput = (e) => { state.music.vol = +e.target.value; $('#v-vol-mus').textContent = e.target.value; };
$('#mus-ini').oninput = (e) => { state.music.start = Math.max(0, parseFloat(e.target.value) || 0); state.music.delay = 0; notaRetardo(); };
$('#drop-en').oninput = (e) => { state.music.dropEn = Math.max(0, parseFloat(e.target.value) || 0); };
function notaRetardo() {
  $('#nota-retardo').textContent = state.music.delay > 0 ? `La canción entra en el segundo ${fmt(state.music.delay)} del video.` : '';
}
function colocarDrop(m) {
  if (m.drop == null) return false;
  if (m.drop >= m.dropEn) { m.start = m.drop - m.dropEn; m.delay = 0; } else { m.start = 0; m.delay = m.dropEn - m.drop; }
  return true;
}
/** Pone una canción (AudioBuffer) en el editor. */
function ponerCancion(buffer, nombre, blob, { libId = null, drop = null, dropEn = state.music.dropEn } = {}) {
  const m = state.music;
  if (m.url) URL.revokeObjectURL(m.url);
  Object.assign(m, { buffer, name: nombre, url: blob ? URL.createObjectURL(blob) : null, libId, start: 0, delay: 0, drop, dropEn, blob });
  colocarDrop(m);
  $('#aud').hidden = !m.url; if (m.url) $('#aud').src = m.url;
  $('#caja-musica').hidden = false; $('#btn-cancion-lib').disabled = !blob || !!libId;
  $('#mus-ini').value = fmt(m.start); $('#drop-en').value = m.dropEn;
  $('#v-drop').textContent = m.drop == null ? '—' : `${fmt(m.drop)} s de la canción`; notaRetardo();
  $('#info-musica').textContent = `${nombre} · ${fmt(buffer.duration)} s`;
}
function quitarCancion() {
  const m = state.music; if (m.url) URL.revokeObjectURL(m.url);
  Object.assign(m, { buffer: null, name: '', url: null, libId: null, blob: null, start: 0, delay: 0, drop: null });
  $('#aud').hidden = true; $('#caja-musica').hidden = true; $('#info-musica').textContent = 'Sin canción.'; $('#btn-cancion-lib').disabled = true;
}
async function cancionDeArchivo(blob, nombre, opts) {
  $('#info-musica').textContent = 'Leyendo la canción…';
  try { ponerCancion(await decodificar(await blob.arrayBuffer()), nombre, blob, opts); return true; }
  catch (err) { $('#info-musica').textContent = 'No se pudo abrir esa canción. Prueba con MP3, M4A o un video.'; return false; }
}
$('#f-musica').onchange = async (e) => { const f = e.target.files[0]; if (f) await cancionDeArchivo(f, f.name); e.target.value = ''; };
$('#btn-quitar-musica').onclick = quitarCancion;
$('#btn-drop').onclick = async () => {
  const m = state.music; m.drop = $('#aud').currentTime; $('#v-drop').textContent = `${fmt(m.drop)} s de la canción`;
  if (m.libId) { const c = await DB.uno('canciones', m.libId); if (c) { c.drop = m.drop; c.dropEn = m.dropEn; await DB.poner('canciones', c); dibujarCanciones(); } }
};
$('#btn-aplicar-drop').onclick = async () => {
  const m = state.music;
  if (!colocarDrop(m)) { $('#nota-retardo').textContent = 'Primero marca el drop.'; return; }
  $('#mus-ini').value = fmt(m.start); notaRetardo();
  if (m.delay === 0) $('#nota-retardo').textContent = `Listo: la canción empieza en su segundo ${fmt(m.start)} y el drop cae en el segundo ${fmt(m.dropEn)} del video.`;
  if (m.libId) { const c = await DB.uno('canciones', m.libId); if (c) { c.dropEn = m.dropEn; await DB.poner('canciones', c); } }
};
$('#btn-cancion-lib').onclick = async () => {
  const m = state.music; if (!m.blob) return;
  const c = await guardarCancionEnLib(m.blob, m.name, m.buffer.duration, m.drop, m.dropEn);
  m.libId = c.id; $('#btn-cancion-lib').disabled = true; $('#info-musica').textContent += ' · guardada en la biblioteca';
};

/* canción desde enlace */
$('#btn-url-cancion').onclick = async () => {
  const url = $('#url-cancion').value.trim(); if (!url) return;
  const est = (t) => { $('#estado-url').textContent = t; };
  const srv = leer('ev_srv_canciones', '').replace(/\/$/, '');
  try {
    est('Descargando…');
    const r = await fetch(srv ? `${srv}/descargar?url=${encodeURIComponent(url)}` : url);
    if (!r.ok) throw new Error(`el servidor respondió ${r.status}`);
    const blob = await r.blob();
    const nombre = decodeURIComponent((r.headers.get('content-disposition') || '').match(/filename\*?=(?:UTF-8'')?"?([^";]+)/i)?.[1] || url.split('/').pop().split('?')[0] || 'cancion');
    if (await cancionDeArchivo(blob, nombre)) est('Lista. Puedes guardarla en la biblioteca.'); else est('Lo descargado no es audio que se pueda abrir.');
  } catch (err) {
    est(srv ? `No se pudo traer la canción (${err.message}).`
      : 'No se pudo descargar. Si es un enlace de TikTok, Instagram o YouTube, configura el servidor de canciones o guarda el video en Fotos y elígelo con «Elegir canción».');
  }
};

/* ---------- separar voz y música (IA en un worker) ---------- */
function remuestrear(buffer, sr = 44100) {
  const oac = new OfflineAudioContext(2, Math.ceil(buffer.duration * sr), sr);
  const s = oac.createBufferSource(); s.buffer = buffer; s.connect(oac.destination); s.start();
  return oac.startRendering();
}
async function separar() {
  if (!state.videoBlob) return;
  const btn = $('#btn-separar'), prog = $('#prog-separar'), est = (t) => { $('#estado-separar').textContent = t; };
  btn.disabled = true; prog.hidden = false; prog.value = 0;
  try {
    est('Leyendo el audio del video…');
    const mezcla = await remuestrear(await decodificar(await state.videoBlob.arrayBuffer()));
    const L = mezcla.getChannelData(0).slice(), R = mezcla.getChannelData(1).slice();
    const voz = await new Promise((res, rej) => {
      const w = new Worker('separador.js');
      w.onmessage = ({ data: d }) => {
        if (d.tipo === 'progreso') { prog.value = d.valor; est(d.texto); }
        if (d.tipo === 'fin') { w.terminate(); res(d); }
        if (d.tipo === 'error') { w.terminate(); rej(new Error(d.mensaje)); }
      };
      w.onerror = (e) => { w.terminate(); rej(new Error(e.message || 'fallo del proceso de separación')); };
      w.postMessage({ L, R, ortBase: CFG.ortBase, modeloUrl: CFG.modeloUrl }, [L.buffer, R.buffer]);
    });
    const crear = (a, b) => { const buf = actx.createBuffer(2, a.length, 44100); buf.copyToChannel(a, 0); buf.copyToChannel(b, 1); return buf; };
    const mL = mezcla.getChannelData(0), mR = mezcla.getChannelData(1);
    const iL = new Float32Array(mL.length), iR = new Float32Array(mR.length);
    const k = voz.compensa || 1;
    for (let i = 0; i < mL.length; i++) { iL[i] = mL[i] - voz.L[i] * k; iR[i] = mR[i] - voz.R[i] * k; }
    state.sep = { voz: crear(voz.L, voz.R), musica: crear(iL, iR) };
    $('#opciones-pista').hidden = false; prog.value = 1;
    est(`Listo en ${fmt(voz.segundos)} s. Elige qué suena del video.`);
  } catch (err) {
    est('No se pudo separar: ' + err.message);
  } finally { btn.disabled = !state.videoBlob; prog.hidden = true; }
}
$('#btn-separar').onclick = separar;
$('#pista').onchange = (e) => {
  pausar(); state.pista = e.target.value;
  if (state.pista !== 'original' && state.origVol === 0) { state.origVol = 100; $('#vol-orig').value = 100; $('#v-vol-orig').textContent = '100'; }
  if (vGain) vGain.gain.value = volVideo();
};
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
  if (!state.sep) return;
  const nombre = `Música de ${state.nombre.replace(/\.[^.]+$/, '')}.wav`;
  await guardarCancionEnLib(bufferAWav(state.sep.musica), nombre, state.sep.musica.duration, null, 3);
  $('#estado-separar').textContent = `Guardada en la biblioteca como «${nombre}».`;
};

/* ---------- biblioteca de clips y canciones ---------- */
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
const carpetaActual = () => $('#carpeta').value || 'General';
async function importarClips(files, carpeta) {
  for (const f of files) {
    const { mini, dur } = await miniatura(f);
    await DB.poner('clips', { id: nuevoId('c'), nombre: f.name, carpeta, tipo: f.type, tam: f.size, dur, mini, fecha: ahora(), blob: f });
  }
  await dibujarClips();
}
function carpetas() { return leer('ev_carpetas', ['General']); }
function dibujarCarpetas() {
  const sel = $('#carpeta'), act = sel.value || 'General';
  sel.innerHTML = ''; for (const c of carpetas()) sel.add(new Option(`📁 ${c}`, c));
  sel.value = carpetas().includes(act) ? act : 'General';
}
const marcados = new Set();
async function dibujarClips() {
  const grid = $('#grid-clips'); grid.innerHTML = '';
  const clips = (await DB.todos('clips')).filter((c) => c.carpeta === carpetaActual()).sort((a, b) => b.fecha - a.fecha);
  if (!clips.length) grid.innerHTML = '<p class="nota">No hay clips en esta carpeta.</p>';
  for (const c of clips) {
    const d = document.createElement('div'); d.className = 'clip' + (marcados.has(c.id) ? ' marcado' : ''); d.dataset.id = c.id;
    d.innerHTML = `${c.mini ? `<img alt="" src="${c.mini}">` : ''}<span class="tick">✓</span>
      <div class="pie"><div></div><div>${fmt(c.dur)} s</div><div class="botones"><button data-a="editar">Editar</button><button data-a="borrar">🗑</button></div></div>`;
    $('.pie div', d).textContent = c.nombre;
    grid.appendChild(d);
  }
  await dibujarEspacio(); await opcionesLote();
}
$('#grid-clips').addEventListener('click', async (e) => {
  const card = e.target.closest('.clip'); if (!card) return;
  const id = card.dataset.id, a = e.target.dataset.a;
  if (a === 'editar') { const c = await DB.uno('clips', id); if (c && await cargarVideo(c.blob, c.nombre, c.id)) activarPestana('video'); return; }
  if (a === 'borrar') { if (confirm('¿Borrar este clip de la biblioteca?')) { await DB.quitar('clips', id); marcados.delete(id); await dibujarClips(); } return; }
  if (marcados.has(id)) marcados.delete(id); else marcados.add(id);
  card.classList.toggle('marcado'); await opcionesLote();
});
$('#f-clips').onchange = async (e) => {
  const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return;
  $('#espacio').textContent = `Importando ${fs.length} clip(s)…`; await importarClips(fs, carpetaActual());
};
$('#carpeta').onchange = dibujarClips;
$('#btn-nueva-carpeta').onclick = () => {
  const n = (prompt('Nombre de la carpeta:') || '').trim(); if (!n) return;
  if (!carpetas().includes(n)) guardar('ev_carpetas', [...carpetas(), n]);
  dibujarCarpetas(); $('#carpeta').value = n; dibujarClips();
};
$('#btn-guardar-clip').onclick = async () => {
  if (!state.videoBlob || state.clipId) { $('#info-video').textContent += ' · ya está en la biblioteca'; return; }
  const { mini, dur } = await miniatura(state.videoBlob);
  const id = nuevoId('c');
  await DB.poner('clips', { id, nombre: state.nombre, carpeta: carpetaActual(), tipo: state.videoBlob.type, tam: state.videoBlob.size, dur, mini, fecha: ahora(), blob: state.videoBlob });
  state.clipId = id; $('#info-video').textContent += ' · guardado en la biblioteca'; dibujarClips();
};

async function guardarCancionEnLib(blob, nombre, dur, drop, dropEn) {
  const c = { id: nuevoId('s'), nombre, dur, drop, dropEn, fecha: ahora(), blob };
  await DB.poner('canciones', c); await dibujarCanciones(); return c;
}
async function dibujarCanciones() {
  const cont = $('#lista-canciones'); cont.innerHTML = '';
  const cs = (await DB.todos('canciones')).sort((a, b) => b.fecha - a.fecha);
  if (!cs.length) cont.innerHTML = '<p class="nota">No hay canciones guardadas.</p>';
  for (const c of cs) {
    const d = document.createElement('div'); d.className = 'tarjeta'; d.dataset.id = c.id;
    d.innerHTML = `<div class="cab"><b></b><span>${fmt(c.dur)} s · drop ${c.drop == null ? '—' : fmt(c.drop) + ' s'}</span></div>
      <div class="acciones"><button data-a="usar">Usar</button><button data-a="borrar" class="peligro">Borrar</button></div>`;
    $('b', d).textContent = c.nombre; cont.appendChild(d);
  }
  await opcionesLote();
}
$('#lista-canciones').addEventListener('click', async (e) => {
  const a = e.target.dataset.a; if (!a) return;
  const id = e.target.closest('.tarjeta').dataset.id; const c = await DB.uno('canciones', id); if (!c) return;
  if (a === 'usar' && await cancionDeArchivo(c.blob, c.nombre, { libId: c.id, drop: c.drop, dropEn: c.dropEn ?? 3 })) activarPestana('audio');
  if (a === 'borrar' && confirm(`¿Borrar «${c.nombre}»?`)) { await DB.quitar('canciones', id); await dibujarCanciones(); }
});
$('#f-canciones').onchange = async (e) => {
  const fs = [...e.target.files]; e.target.value = '';
  for (const f of fs) {
    try { const b = await decodificar(await f.arrayBuffer()); await guardarCancionEnLib(f, f.name, b.duration, null, 3); }
    catch (err) { alert(`No se pudo abrir «${f.name}».`); }
  }
};
async function dibujarEspacio() {
  try {
    const e = await navigator.storage.estimate();
    $('#espacio').textContent = `Espacio usado: ${(e.usage / 1048576).toFixed(0)} MB de ${(e.quota / 1048576).toFixed(0)} MB disponibles en este teléfono.`;
  } catch (err) { $('#espacio').textContent = ''; }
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
function moldeActual(id, nombre) {
  return {
    id, name: nombre, dur: +(state.trimEnd - state.trimStart).toFixed(2), fit: state.fit, origVol: state.origVol, actualizado: ahora(),
    music: { vol: state.music.vol, start: state.music.start, delay: state.music.delay },
    texts: state.texts.map(({ id: _, ...r }) => r),
  };
}
function dibujarMoldes() {
  const c = $('#lista-moldes'); c.innerHTML = '';
  const moldes = leerMoldes();
  if (!moldes.length) c.innerHTML = '<p class="nota">No hay moldes guardados.</p>';
  for (const m of moldes) {
    const d = document.createElement('div'); d.className = 'tarjeta'; d.dataset.id = m.id;
    d.innerHTML = `<div class="cab"><b></b><span>${m.texts.length} textos · ${fmt(m.dur)} s</span></div>
      <div class="acciones"><button data-a="aplicar">Aplicar</button><button data-a="sobrescribir">Guardar aquí lo actual</button><button data-a="borrar" class="peligro">Borrar</button></div>`;
    $('b', d).textContent = m.name; c.appendChild(d);
  }
  opcionesLote();
}
function aplicarMolde(m, ajustar = $('#ajustar-tiempos').checked) {
  const total = state.trimEnd - state.trimStart;
  let k = 1;
  if (ajustar && total > 0 && m.dur > 0) { k = total / m.dur; if (Math.abs(k - 1) < 0.03) k = 1; }
  state.texts = (m.texts || []).map((t) => ({ ...nuevaCapa(t.kind || 'texto'), ...t, id: state.nextId++, start: +(t.start * k).toFixed(2), end: +Math.min(t.end * k, total || t.end * k).toFixed(2) }));
  state.fit = m.fit || 'cover'; $('#encuadre').value = state.fit;
  state.origVol = m.origVol ?? 0; $('#vol-orig').value = state.origVol; $('#v-vol-orig').textContent = state.origVol;
  if (vGain) vGain.gain.value = volVideo();
  if (m.music) {
    state.music.vol = m.music.vol ?? 80; $('#vol-mus').value = state.music.vol; $('#v-vol-mus').textContent = state.music.vol;
    if (state.music.drop == null) { state.music.start = m.music.start || 0; state.music.delay = m.music.delay || 0; $('#mus-ini').value = state.music.start; notaRetardo(); }
  }
  dibujarListaTextos();
}
$('#lista-moldes').addEventListener('click', (e) => {
  const a = e.target.dataset.a; if (!a) return;
  const id = e.target.closest('.tarjeta').dataset.id; const moldes = leerMoldes(); const m = moldes.find((x) => x.id === id); if (!m) return;
  if (a === 'aplicar') { aplicarMolde(m); activarPestana('textos'); }
  if (a === 'sobrescribir' && confirm(`¿Reemplazar «${m.name}» con los textos y ajustes actuales?`)) {
    guardar('ev_moldes', moldes.map((x) => (x.id === id ? moldeActual(id, m.name) : x))); dibujarMoldes(); sincronizarPronto();
  }
  if (a === 'borrar' && confirm(`¿Borrar el molde «${m.name}»?`)) { guardar('ev_moldes', moldes.filter((x) => x.id !== id)); marcarBorrado(id); dibujarMoldes(); sincronizarPronto(); }
});
$('#btn-guardar-molde').onclick = () => {
  const nombre = prompt('Nombre del molde:', 'Mi molde'); if (!nombre) return;
  guardar('ev_moldes', [...leerMoldes(), moldeActual(nuevoId('m'), nombre)]); dibujarMoldes(); sincronizarPronto();
};
$('#btn-exp-moldes').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ moldes: leerMoldes(), textos: leerTextos() }, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'moldes-editor.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
};
$('#f-moldes').onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    const r = fusionar({ moldes: leerMoldes(), textos: leerTextos(), borrados: leer('ev_borrados', {}) }, { moldes: d.moldes || [], textos: (d.textos || []).map((t) => (typeof t === 'string' ? { id: 't:' + t, texto: t, actualizado: ahora() } : t)), borrados: {} });
    guardar('ev_moldes', r.moldes); guardar('ev_textos', r.textos);
    dibujarMoldes(); dibujarBiblioteca(); sincronizarPronto();
  } catch (err) { alert('Ese archivo no es una copia válida.'); }
  e.target.value = '';
};

/* ---------- sincronización con Claude (conector MCP en Cloudflare) ---------- */
/** Une dos copias: gana la versión más reciente de cada molde/texto; lo borrado no vuelve salvo que se cree de nuevo después. */
function fusionar(a, b) {
  const borrados = { ...(a.borrados || {}) };
  for (const [k, v] of Object.entries(b.borrados || {})) borrados[k] = Math.max(borrados[k] || 0, v);
  const unir = (xs) => {
    const mapa = new Map();
    for (const x of xs) { const p = mapa.get(x.id); if (!p || (x.actualizado || 0) > (p.actualizado || 0)) mapa.set(x.id, x); }
    return [...mapa.values()].filter((x) => !(borrados[x.id] && borrados[x.id] >= (x.actualizado || 0)));
  };
  return { moldes: unir([...(a.moldes || []), ...(b.moldes || [])]), textos: unir([...(a.textos || []), ...(b.textos || [])]), borrados };
}
let tSync = null;
function sincronizarPronto() { clearTimeout(tSync); tSync = setTimeout(() => sincronizar(true), 1500); }
async function sincronizar(silencioso = false) {
  const base = leer('ev_conexion', '').replace(/\/$/, '');
  if (!base) { if (!silencioso) $('#estado-sync').textContent = 'Pega primero la dirección de conexión.'; return; }
  try {
    if (!silencioso) $('#estado-sync').textContent = 'Sincronizando…';
    const r = await fetch(`${base}/api/datos`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ moldes: leerMoldes(), textos: leerTextos(), borrados: leer('ev_borrados', {}) }) });
    if (!r.ok) throw new Error(`respuesta ${r.status}`);
    const d = await r.json();
    guardar('ev_moldes', d.moldes); guardar('ev_textos', d.textos); guardar('ev_borrados', d.borrados);
    dibujarMoldes(); dibujarBiblioteca();
    $('#estado-sync').textContent = `Sincronizado: ${d.moldes.length} moldes y ${d.textos.length} textos (${new Date().toLocaleTimeString()}).`;
  } catch (err) { $('#estado-sync').textContent = 'No se pudo sincronizar: ' + err.message; }
}
$('#btn-sincronizar').onclick = () => sincronizar(false);
$('#conexion-claude').value = leer('ev_conexion', '');
$('#conexion-claude').onchange = (e) => { guardar('ev_conexion', e.target.value.trim()); sincronizar(false); };
$('#servidor-canciones').value = leer('ev_srv_canciones', '');
$('#servidor-canciones').onchange = (e) => guardar('ev_srv_canciones', e.target.value.trim());

/* ---------- exportación ---------- */
function elegirMime() {
  const c = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return c.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
}
/** Graba el video tal como está en el editor y devuelve { blob, nombre }. Devuelve null si se canceló. */
async function grabarVideo(alProgresar = () => {}, base = 'video-editado') {
  pausar(); asegurarAudio(); await actx.resume();
  state.exporting = true; state.cancel = false;
  const total = state.trimEnd - state.trimStart;
  const dest = actx.createMediaStreamDestination();
  vGain.disconnect(); vGain.connect(dest); vGain.gain.value = volVideo();
  try {
    const stream = cv.captureStream(30);
    dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    const mime = elegirMime();
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 6e6, audioBitsPerSecond: 192000 } : undefined);
    const trozos = []; rec.ondataavailable = (e) => { if (e.data && e.data.size) trozos.push(e.data); };
    const parado = new Promise((res) => { rec.onstop = res; });
    await ir(state.trimStart);
    rec.start();
    await vid.play();
    iniciarAudio(dest, 0);
    await new Promise((res) => {
      const iv = setInterval(() => {
        alProgresar(salidaT() / total);
        if (state.cancel || vid.ended || vid.currentTime >= state.trimEnd - 0.02) { clearInterval(iv); res(); }
      }, 50);
    });
    vid.pause(); pararAudio();
    await new Promise((r) => setTimeout(r, 300));
    rec.stop(); await parado;
    stream.getTracks().forEach((t) => { if (t.kind === 'video') t.stop(); });
    if (state.cancel) return null;
    const tipo = (rec.mimeType || mime || 'video/webm').split(';')[0];
    const ext = tipo.includes('mp4') ? 'mp4' : 'webm';
    return { blob: new Blob(trozos, { type: tipo }), nombre: `${base}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.${ext}` };
  } finally {
    try { vGain.disconnect(); vGain.connect(actx.destination); vGain.gain.value = volVideo(); } catch (e) { /* nada */ }
    pararAudio(); vid.pause(); state.exporting = false;
    try { await ir(state.trimStart); } catch (e) { /* nada */ }
  }
}
async function despierto(fn) {
  let wake = null; try { wake = await navigator.wakeLock?.request('screen'); } catch (e) { /* sin wake lock */ }
  try { return await fn(); } finally { try { wake && wake.release(); } catch (e) { /* nada */ } }
}
async function exportar() {
  if (!state.videoUrl || state.exporting) return;
  const prog = $('#progreso'), estado = (t) => { $('#estado-exp').textContent = t; };
  $('#btn-exportar').hidden = true; $('#btn-cancelar').hidden = false; $('#resultado').hidden = true; prog.hidden = false; prog.value = 0;
  estado('Grabando… no salgas de la app.');
  try {
    const r = await despierto(() => grabarVideo((v) => { prog.value = v; }));
    if (!r) { estado('Exportación cancelada.'); return; }
    state.ultimo = r;
    const url = URL.createObjectURL(r.blob);
    $('#vista-final').src = url; Object.assign($('#btn-descargar'), { href: url, download: r.nombre });
    $('#resultado').hidden = false;
    estado(`Listo: ${r.nombre} (${(r.blob.size / 1048576).toFixed(1)} MB). Toca «Guardar / Compartir» y elige «Guardar video».`);
  } catch (err) { estado('No se pudo exportar: ' + (err && err.message ? err.message : err)); }
  finally { $('#btn-exportar').hidden = false; $('#btn-cancelar').hidden = true; prog.hidden = true; }
}
$('#btn-exportar').onclick = exportar;
$('#btn-cancelar').onclick = () => { state.cancel = true; };
async function compartir(lista) {
  const files = lista.map((u) => new File([u.blob], u.nombre, { type: u.blob.type }));
  try {
    if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  for (const u of lista) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(u.blob), download: u.nombre }); a.click(); }
}
$('#btn-compartir').onclick = () => state.ultimo && compartir([state.ultimo]);

/* ---------- lote ---------- */
async function opcionesLote() {
  const sm = $('#lote-molde'), sc = $('#lote-clips'), ss = $('#lote-cancion');
  const pm = sm.value, pc = sc.value, ps = ss.value;
  sm.innerHTML = ''; for (const m of leerMoldes()) sm.add(new Option(m.name, m.id)); sm.add(new Option('Los textos actuales del editor', '__actual'));
  sc.innerHTML = '';
  sc.add(new Option(`Los marcados en la Biblioteca (${marcados.size})`, '__marcados'));
  const clips = await DB.todos('clips');
  for (const c of carpetas()) sc.add(new Option(`Toda la carpeta «${c}» (${clips.filter((x) => x.carpeta === c).length})`, 'carpeta:' + c));
  ss.innerHTML = '';
  ss.add(new Option('La canción actual del editor', '__actual')); ss.add(new Option('Una al azar de la biblioteca', '__azar')); ss.add(new Option('En orden, una distinta por video', '__orden')); ss.add(new Option('Sin canción', '__ninguna'));
  for (const c of (await DB.todos('canciones'))) ss.add(new Option(`🎵 ${c.nombre}`, c.id));
  if ([...sm.options].some((o) => o.value === pm)) sm.value = pm;
  if ([...sc.options].some((o) => o.value === pc)) sc.value = pc;
  if ([...ss.options].some((o) => o.value === ps)) ss.value = ps;
}
let resultadosLote = [];
async function generarLote() {
  const est = (t) => { $('#estado-lote').textContent = t; }, prog = $('#prog-lote');
  const selClips = $('#lote-clips').value, selCancion = $('#lote-cancion').value, selMolde = $('#lote-molde').value;
  const maxDur = Math.max(0, parseFloat($('#lote-max').value) || 0);
  let clips = await DB.todos('clips');
  clips = selClips === '__marcados' ? clips.filter((c) => marcados.has(c.id)) : clips.filter((c) => 'carpeta:' + c.carpeta === selClips);
  clips.sort((a, b) => a.fecha - b.fecha);
  if (!clips.length) { est('No hay clips para generar. Marca clips en la Biblioteca o elige una carpeta con clips.'); return; }
  const molde = selMolde === '__actual' ? moldeActual('__actual', 'actual') : leerMoldes().find((m) => m.id === selMolde);
  const canciones = await DB.todos('canciones');
  if (['__azar', '__orden'].includes(selCancion) && !canciones.length) { est('No hay canciones en la biblioteca.'); return; }
  const antes = { music: { ...state.music }, texts: state.texts };
  resultadosLote = []; $('#resultados-lote').innerHTML = ''; $('#btn-lote-compartir').hidden = true;
  $('#btn-lote').hidden = true; $('#btn-lote-cancelar').hidden = false; prog.hidden = false; state.cancelLote = false;
  const cache = new Map();
  try {
    await despierto(async () => {
      for (let i = 0; i < clips.length && !state.cancelLote; i++) {
        const c = clips[i];
        est(`Video ${i + 1} de ${clips.length}: ${c.nombre}`);
        if (!(await cargarVideo(c.blob, c.nombre, c.id))) { est(`Se saltó «${c.nombre}»: no se pudo abrir.`); continue; }
        if (maxDur > 0 && state.duration > maxDur) { $('#trim-fin').value = maxDur; ajustarRecorte(); }
        aplicarMolde(molde, true);
        state.variante = i;
        let cancion = null;
        if (selCancion === '__azar') cancion = canciones[Math.floor(Math.random() * canciones.length)];
        else if (selCancion === '__orden') cancion = canciones[i % canciones.length];
        else if (!selCancion.startsWith('__')) cancion = canciones.find((x) => x.id === selCancion);
        if (cancion) {
          if (!cache.has(cancion.id)) cache.set(cancion.id, await decodificar(await cancion.blob.arrayBuffer()));
          const m = state.music; Object.assign(m, { buffer: cache.get(cancion.id), name: cancion.nombre, libId: cancion.id, start: 0, delay: 0, drop: cancion.drop, dropEn: cancion.dropEn ?? 3, vol: molde.music?.vol ?? m.vol });
          colocarDrop(m);
        } else if (selCancion === '__ninguna') state.music.buffer = null;
        else if (selCancion === '__actual') Object.assign(state.music, { buffer: antes.music.buffer, start: antes.music.start, delay: antes.music.delay });
        const r = await grabarVideo((v) => { prog.value = (i + v) / clips.length; }, c.nombre.replace(/\.[^.]+$/, '') + `-${i + 1}`);
        if (!r) break;
        resultadosLote.push(r);
        const fila = document.createElement('div'); fila.className = 'resultado';
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(r.blob), download: r.nombre, textContent: 'Descargar' });
        const s = document.createElement('span'); s.textContent = `${r.nombre} · ${(r.blob.size / 1048576).toFixed(1)} MB`;
        fila.append(s, a); $('#resultados-lote').appendChild(fila);
      }
    });
    est(state.cancelLote ? `Cancelado. Se generaron ${resultadosLote.length} videos.` : `Listo: ${resultadosLote.length} videos. Toca «Guardar / Compartir todos».`);
  } catch (err) { est('Error en el lote: ' + err.message); }
  finally {
    state.variante = 0; Object.assign(state.music, antes.music); state.texts = antes.texts; dibujarListaTextos();
    $('#btn-lote').hidden = false; $('#btn-lote-cancelar').hidden = true; prog.hidden = true;
    $('#btn-lote-compartir').hidden = !resultadosLote.length;
  }
}
$('#btn-lote').onclick = generarLote;
$('#btn-lote-cancelar').onclick = () => { state.cancelLote = true; state.cancel = true; };
$('#btn-lote-compartir').onclick = () => compartir(resultadosLote);

/* ---------- interfaz ---------- */
function activarPestana(n) {
  $$('#pestanas button').forEach((b) => b.classList.toggle('activa', b.dataset.tab === n));
  $$('.panel').forEach((p) => { p.hidden = p.dataset.panel !== n; });
  if (n === 'lote') opcionesLote();
  if (n === 'biblioteca') dibujarEspacio();
}
$('#pestanas').addEventListener('click', (e) => { if (e.target.dataset.tab) activarPestana(e.target.dataset.tab); });
$('#f-video').onchange = (e) => { const f = e.target.files[0]; if (f) cargarVideo(f, f.name); e.target.value = ''; };
$('#btn-play').onclick = () => (vid.paused ? reproducir() : pausar());
$('#pos').oninput = async (e) => { if (state.exporting) return; pausar(); await ir(state.trimStart + parseFloat(e.target.value)); };
$('#trim-ini').oninput = async () => { ajustarRecorte(); if (!state.exporting) { pausar(); await ir(state.trimStart); } };
$('#trim-fin').oninput = async () => { ajustarRecorte(); if (!state.exporting) { pausar(); await ir(Math.max(state.trimStart, state.trimEnd - 0.1)); } };
$('#encuadre').onchange = (e) => { state.fit = e.target.value; };
$('#btn-ayuda').onclick = () => $('#dlg-ayuda').showModal();
$('#vacio').addEventListener('click', () => $('#f-video').click());

const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const instalada = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (esIOS && !instalada && !localStorage.getItem('ev_aviso')) $('#aviso-ios').hidden = false;
$('#cerrar-aviso').onclick = () => { $('#aviso-ios').hidden = true; localStorage.setItem('ev_aviso', '1'); };

try { navigator.storage?.persist?.(); } catch (e) { /* nada */ }
dibujarListaTextos(); dibujarBiblioteca(); dibujarMoldes(); dibujarCarpetas(); dibujarClips(); dibujarCanciones();
sincronizar(true);
requestAnimationFrame(cuadro);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__ev = { state, exportar, cargarVideo, aplicarMolde, leerMoldes, generarLote, separar, sincronizar, fusionar, DB, marcados, opcionesLote };

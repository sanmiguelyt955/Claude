'use strict';
/* Editor de videos verticales — PWA. Todo se procesa en el teléfono (canvas + Web Audio + MediaRecorder). */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const W = 720, H = 1280;
const cv = $('#cv'), cx = cv.getContext('2d');
const vid = $('#vid');

const FUENTES = {
  sans: '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  impact: 'Impact, "Arial Narrow Bold", "Arial Black", sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
};

const state = {
  videoUrl: null, nombre: '',
  duration: 0, trimStart: 0, trimEnd: 0,
  fit: 'cover',
  origVol: 0,
  music: { buffer: null, name: '', url: null, vol: 80, start: 0, delay: 0, drop: null, dropEn: 3 },
  texts: [], nextId: 1,
  exporting: false, cancel: false,
  ultimo: null, // { blob, nombre }
};

/* ---------- utilidades ---------- */
const fmt = (n) => (Number.isFinite(n) ? n : 0).toFixed(1);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* lleno o bloqueado */ } };
const leer = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? def; } catch (e) { return def; } };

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

/* ---------- audio ---------- */
let actx = null, vSrc = null, vGain = null, musicSrc = null;
function asegurarAudio() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    actx = new AC();
    vSrc = actx.createMediaElementSource(vid);
    vGain = actx.createGain();
    vSrc.connect(vGain); vGain.connect(actx.destination);
  }
  vGain.gain.value = state.origVol / 100;
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
function pararMusica() {
  if (musicSrc) { try { musicSrc.stop(); } catch (e) { /* ya parada */ } try { musicSrc.disconnect(); } catch (e) { /* nada */ } musicSrc = null; }
}
function iniciarMusica(destino, salidaT) {
  pararMusica();
  const m = state.music;
  if (!m.buffer) return;
  const total = state.trimEnd - state.trimStart;
  const ahora = actx.currentTime;
  const local = salidaT - m.delay;
  const offset = m.start + Math.max(0, local);
  if (offset >= m.buffer.duration) return;
  const cuando = local < 0 ? ahora - local : ahora;
  const src = actx.createBufferSource(); src.buffer = m.buffer;
  const g = actx.createGain(); g.gain.value = m.vol / 100;
  src.connect(g); g.connect(destino);
  const resta = total - salidaT;
  if (resta > 0.6) {
    g.gain.setValueAtTime(m.vol / 100, ahora + resta - 0.4);
    g.gain.linearRampToValueAtTime(0, ahora + resta);
  }
  src.start(cuando, offset);
  src.stop(ahora + resta + 0.05);
  musicSrc = src;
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
function dibujarVideo() {
  const vw = vid.videoWidth, vh = vid.videoHeight;
  if (!vw || !vh) return;
  const s = state.fit === 'cover' ? Math.max(W / vw, H / vh) : Math.min(W / vw, H / vh);
  const dw = vw * s, dh = vh * s;
  cx.drawImage(vid, (W - dw) / 2, (H - dh) / 2, dw, dh);
}
function capaSimple(L, fam) {
  const size = L.size;
  cx.font = `800 ${size}px ${fam}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  const lineas = partir(L.text, W * 0.84), lh = size * 1.2, bh = lineas.length * lh;
  let yc = H * L.y / 100; yc = clamp(yc, bh / 2 + 20, H - bh / 2 - 20);
  const top = yc - bh / 2;
  if (L.estilo === 'caja') {
    const bw = Math.max(...lineas.map((l) => cx.measureText(l).width)) + size * 0.9;
    rr(W / 2 - bw / 2, top - size * 0.3, bw, bh + size * 0.6, size * 0.35);
    cx.fillStyle = contraste(L.color) === '#000000' ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.72)';
    cx.fill();
  }
  lineas.forEach((l, i) => {
    const y = top + lh * (i + 0.5);
    if (L.estilo === 'contorno') {
      cx.lineJoin = 'round'; cx.lineWidth = size * 0.2; cx.strokeStyle = contraste(L.color); cx.strokeText(l, W / 2, y);
    }
    cx.fillStyle = L.color; cx.fillText(l, W / 2, y);
  });
}
function capaComentario(L, fam) {
  const size = L.size * 0.8, pad = size * 0.7, avD = size * 1.5, nameS = size * 0.7, lh = size * 1.3;
  cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
  cx.font = `500 ${size}px ${fam}`;
  const lineas = partir(L.text, W * 0.86 - pad * 3.8 - avD);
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
    if (t < L.start || t >= L.end || !L.text) continue;
    const a = clamp(Math.min((t - L.start) / 0.15, (L.end - t) / 0.1), 0, 1);
    cx.save(); cx.globalAlpha = a;
    const fam = FUENTES[L.fuente] || FUENTES.sans;
    if (L.kind === 'comentario') capaComentario(L, fam); else capaSimple(L, fam);
    cx.restore();
  }
}
function salidaT() {
  const total = state.trimEnd - state.trimStart;
  return clamp(vid.currentTime - state.trimStart, 0, total);
}
function cuadro() {
  cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
  if (state.videoUrl) { dibujarVideo(); dibujarCapas(salidaT()); }
  if (!state.exporting && state.videoUrl && !vid.paused && vid.currentTime >= state.trimEnd - 0.02) pausar();
  actualizarTransporte();
  requestAnimationFrame(cuadro);
}
function actualizarTransporte() {
  const total = state.trimEnd - state.trimStart, t = salidaT();
  $('#tiempo').textContent = `${fmt(t)} / ${fmt(total)}`;
  if (document.activeElement !== $('#pos')) $('#pos').value = t;
  $('#btn-play').textContent = vid.paused ? '▶' : '⏸';
}

/* ---------- reproducción ---------- */
async function reproducir() {
  if (!state.videoUrl || state.exporting) return;
  asegurarAudio(); await actx.resume();
  if (vid.currentTime >= state.trimEnd - 0.05 || vid.currentTime < state.trimStart) await ir(state.trimStart);
  await vid.play();
  iniciarMusica(actx.destination, salidaT());
}
function pausar() { vid.pause(); pararMusica(); }

/* ---------- carga de video ---------- */
async function cargarVideo(file) {
  pausar();
  if (state.videoUrl) URL.revokeObjectURL(state.videoUrl);
  state.videoUrl = URL.createObjectURL(file); state.nombre = file.name;
  vid.src = state.videoUrl; vid.load();
  try { await esperar(vid, 'loadedmetadata'); }
  catch (e) { $('#info-video').textContent = 'Este formato no se puede abrir en este navegador.'; state.videoUrl = null; return; }
  state.duration = vid.duration; state.trimStart = 0; state.trimEnd = vid.duration;
  await ir(0);
  $('#vacio').classList.add('oculto');
  $('#info-video').textContent = `${file.name} · ${vid.videoWidth}×${vid.videoHeight} · ${fmt(vid.duration)} s`;
  for (const id of ['#trim-ini', '#trim-fin']) { const e = $(id); e.max = state.duration; e.disabled = false; }
  $('#trim-ini').value = 0; $('#trim-fin').value = state.duration;
  $('#pos').disabled = false; $('#btn-play').disabled = false; $('#btn-exportar').disabled = false;
  ajustarRecorte(); asegurarAudio();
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
  const v = e.target.value;
  L[f] = ['start', 'end', 'y', 'size'].includes(f) ? parseFloat(v) || 0 : v;
});
$('#lista-textos').addEventListener('click', (e) => {
  const a = e.target.dataset.a; if (!a) return;
  const id = e.target.closest('.tarjeta').dataset.id; const i = state.texts.findIndex((x) => x.id == id); if (i < 0) return;
  if (a === 'del') state.texts.splice(i, 1);
  if (a === 'dup') state.texts.splice(i + 1, 0, { ...state.texts[i], id: state.nextId++ });
  if (a === 'lib') { guardarTexto(state.texts[i].text); }
  dibujarListaTextos();
});
$('#btn-add-texto').onclick = () => { state.texts.push(nuevaCapa('texto')); dibujarListaTextos(); };
$('#btn-add-comentario').onclick = () => { state.texts.push(nuevaCapa('comentario')); dibujarListaTextos(); };

/* biblioteca de textos */
function guardarTexto(t) {
  t = (t || '').trim(); if (!t) return;
  const lib = leer('ev_textos', []); if (!lib.includes(t)) lib.unshift(t);
  guardar('ev_textos', lib.slice(0, 80)); dibujarBiblioteca();
}
function dibujarBiblioteca() {
  const c = $('#lib-textos'); c.innerHTML = '';
  for (const t of leer('ev_textos', [])) {
    const ch = document.createElement('span'); ch.className = 'chip';
    const s = document.createElement('span'); s.textContent = t; s.onclick = () => { state.texts.push(nuevaCapa('texto', { text: t })); dibujarListaTextos(); };
    const x = document.createElement('button'); x.textContent = '✕'; x.setAttribute('aria-label', 'Borrar');
    x.onclick = () => { guardar('ev_textos', leer('ev_textos', []).filter((y) => y !== t)); dibujarBiblioteca(); };
    ch.append(s, x); c.appendChild(ch);
  }
}

/* ---------- audio: controles ---------- */
$('#vol-orig').oninput = (e) => { state.origVol = +e.target.value; $('#v-vol-orig').textContent = e.target.value; if (vGain) vGain.gain.value = state.origVol / 100; };
$('#vol-mus').oninput = (e) => { state.music.vol = +e.target.value; $('#v-vol-mus').textContent = e.target.value; };
$('#mus-ini').oninput = (e) => { state.music.start = Math.max(0, parseFloat(e.target.value) || 0); state.music.delay = 0; notaRetardo(); };
$('#drop-en').oninput = (e) => { state.music.dropEn = Math.max(0, parseFloat(e.target.value) || 0); };
function notaRetardo() {
  $('#nota-retardo').textContent = state.music.delay > 0 ? `La canción entra en el segundo ${fmt(state.music.delay)} del video.` : '';
}
$('#f-musica').onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  $('#info-musica').textContent = 'Leyendo la canción…';
  try {
    asegurarAudio();
    const buf = await f.arrayBuffer();
    const audio = await new Promise((res, rej) => actx.decodeAudioData(buf, res, rej));
    if (state.music.url) URL.revokeObjectURL(state.music.url);
    Object.assign(state.music, { buffer: audio, name: f.name, url: URL.createObjectURL(f), start: 0, delay: 0, drop: null });
    $('#aud').src = state.music.url; $('#aud').hidden = false; $('#caja-musica').hidden = false;
    $('#mus-ini').value = 0; $('#v-drop').textContent = '—'; notaRetardo();
    $('#info-musica').textContent = `${f.name} · ${fmt(audio.duration)} s`;
  } catch (err) { $('#info-musica').textContent = 'No se pudo abrir esa canción. Prueba con MP3 o M4A.'; }
};
$('#btn-drop').onclick = () => {
  state.music.drop = $('#aud').currentTime; $('#v-drop').textContent = `${fmt(state.music.drop)} s de la canción`;
};
$('#btn-aplicar-drop').onclick = () => {
  const m = state.music;
  if (m.drop == null) { $('#nota-retardo').textContent = 'Primero marca el drop.'; return; }
  if (m.drop >= m.dropEn) { m.start = m.drop - m.dropEn; m.delay = 0; } else { m.start = 0; m.delay = m.dropEn - m.drop; }
  $('#mus-ini').value = fmt(m.start); notaRetardo();
  if (m.delay === 0) $('#nota-retardo').textContent = `Listo: la canción empieza en su segundo ${fmt(m.start)} y el drop cae en el segundo ${fmt(m.dropEn)} del video.`;
};

/* ---------- moldes ---------- */
const TEXTOS_FIRMO = ['Bañar a un bebé resbaloso era mi mayor miedo', 'Ahora tengo las dos manos libres para lavarlo', 'Más info en mi perfil'];
function moldeFirmo(nombre, dur, cortes) {
  return {
    id: 'firmo' + dur, name: nombre, dur, fit: 'cover', origVol: 0, music: { vol: 80, start: 0, delay: 0 },
    texts: TEXTOS_FIRMO.map((t, i) => ({ kind: 'texto', text: t, start: cortes[i][0], end: cortes[i][1], y: i === 2 ? 70 : 32, size: 64, color: '#ffffff', estilo: 'contorno', fuente: 'sans', usuario: '' })),
  };
}
function leerMoldes() {
  let m = leer('ev_moldes', null);
  if (!m) { m = [moldeFirmo('Firmo · 15 s', 15, [[0, 5], [5, 13], [13, 15]]), moldeFirmo('Firmo · 10 s', 10, [[0, 3], [3, 8], [8, 10]])]; guardar('ev_moldes', m); }
  return m;
}
function dibujarMoldes() {
  const c = $('#lista-moldes'); c.innerHTML = '';
  const moldes = leerMoldes();
  if (!moldes.length) c.innerHTML = '<p class="nota">No hay moldes guardados.</p>';
  for (const m of moldes) {
    const d = document.createElement('div'); d.className = 'tarjeta'; d.dataset.id = m.id;
    d.innerHTML = `<div class="cab"><b></b><span>${m.texts.length} textos · ${fmt(m.dur)} s</span></div>
      <div class="acciones"><button data-a="aplicar">Aplicar</button><button data-a="borrar" class="peligro">Borrar</button></div>`;
    $('b', d).textContent = m.name; c.appendChild(d);
  }
}
function aplicarMolde(m) {
  const total = state.trimEnd - state.trimStart;
  let k = 1;
  if ($('#ajustar-tiempos').checked && total > 0 && m.dur > 0) { k = total / m.dur; if (Math.abs(k - 1) < 0.03) k = 1; }
  state.texts = m.texts.map((t) => ({ ...t, id: state.nextId++, start: +(t.start * k).toFixed(2), end: +(Math.min(t.end * k, total || t.end * k)).toFixed(2) }));
  state.fit = m.fit || 'cover'; $('#encuadre').value = state.fit;
  state.origVol = m.origVol ?? 0; $('#vol-orig').value = state.origVol; $('#v-vol-orig').textContent = state.origVol;
  if (vGain) vGain.gain.value = state.origVol / 100;
  if (m.music) { state.music.vol = m.music.vol; $('#vol-mus').value = m.music.vol; $('#v-vol-mus').textContent = m.music.vol; state.music.start = m.music.start; state.music.delay = m.music.delay; $('#mus-ini').value = m.music.start; notaRetardo(); }
  dibujarListaTextos();
}
$('#lista-moldes').addEventListener('click', (e) => {
  const a = e.target.dataset.a; if (!a) return;
  const id = e.target.closest('.tarjeta').dataset.id; const moldes = leerMoldes(); const m = moldes.find((x) => x.id === id); if (!m) return;
  if (a === 'aplicar') { aplicarMolde(m); activarPestana('textos'); }
  if (a === 'borrar' && confirm(`¿Borrar el molde «${m.name}»?`)) { guardar('ev_moldes', moldes.filter((x) => x.id !== id)); dibujarMoldes(); }
});
$('#btn-guardar-molde').onclick = () => {
  const nombre = prompt('Nombre del molde:', 'Mi molde'); if (!nombre) return;
  const molde = {
    id: 'm' + Date.now(), name: nombre, dur: state.trimEnd - state.trimStart, fit: state.fit, origVol: state.origVol,
    music: { vol: state.music.vol, start: state.music.start, delay: state.music.delay },
    texts: state.texts.map(({ id, ...r }) => r),
  };
  guardar('ev_moldes', [...leerMoldes(), molde]); dibujarMoldes();
};
$('#btn-exp-moldes').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ moldes: leerMoldes(), textos: leer('ev_textos', []) }, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'moldes-editor.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
};
$('#f-moldes').onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (Array.isArray(d.moldes)) { const ya = new Set(leerMoldes().map((m) => m.id)); guardar('ev_moldes', [...leerMoldes(), ...d.moldes.filter((m) => !ya.has(m.id))]); }
    if (Array.isArray(d.textos)) guardar('ev_textos', [...new Set([...leer('ev_textos', []), ...d.textos])]);
    dibujarMoldes(); dibujarBiblioteca();
  } catch (err) { alert('Ese archivo no es una copia válida.'); }
  e.target.value = '';
};

/* ---------- exportación ---------- */
function elegirMime() {
  const c = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return c.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
}
async function exportar() {
  if (!state.videoUrl || state.exporting) return;
  pausar(); asegurarAudio(); await actx.resume();
  state.exporting = true; state.cancel = false;
  $('#btn-exportar').hidden = true; $('#btn-cancelar').hidden = false; $('#resultado').hidden = true;
  const prog = $('#progreso'); prog.hidden = false; prog.value = 0;
  const estado = (t) => { $('#estado-exp').textContent = t; };
  let wake = null; try { wake = await navigator.wakeLock?.request('screen'); } catch (e) { /* sin wake lock */ }
  const total = state.trimEnd - state.trimStart;
  const dest = actx.createMediaStreamDestination();
  vGain.disconnect(); vGain.connect(dest);
  try {
    const stream = cv.captureStream(30);
    dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    const mime = elegirMime();
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 6e6, audioBitsPerSecond: 192000 } : undefined);
    const trozos = []; rec.ondataavailable = (e) => { if (e.data && e.data.size) trozos.push(e.data); };
    const parado = new Promise((res) => { rec.onstop = res; });
    await ir(state.trimStart);
    estado('Grabando… no salgas de la app.');
    rec.start();
    await vid.play();
    iniciarMusica(dest, 0);
    await new Promise((res) => {
      const iv = setInterval(() => {
        const t = salidaT(); prog.value = t / total;
        if (state.cancel || vid.ended || vid.currentTime >= state.trimEnd - 0.02) { clearInterval(iv); res(); }
      }, 50);
    });
    vid.pause(); pararMusica();
    await new Promise((r) => setTimeout(r, 300));
    rec.stop(); await parado;
    if (state.cancel) { estado('Exportación cancelada.'); return; }
    const tipo = (rec.mimeType || mime || 'video/webm').split(';')[0];
    const ext = tipo.includes('mp4') ? 'mp4' : 'webm';
    const blob = new Blob(trozos, { type: tipo });
    const nombre = `video-editado-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.${ext}`;
    state.ultimo = { blob, nombre };
    const url = URL.createObjectURL(blob);
    $('#vista-final').src = url; Object.assign($('#btn-descargar'), { href: url, download: nombre });
    $('#resultado').hidden = false; prog.value = 1;
    estado(`Listo: ${nombre} (${(blob.size / 1048576).toFixed(1)} MB). Toca «Guardar / Compartir» y elige «Guardar video».`);
  } catch (err) {
    estado('No se pudo exportar: ' + (err && err.message ? err.message : err));
  } finally {
    try { vGain.disconnect(); vGain.connect(actx.destination); vGain.gain.value = state.origVol / 100; } catch (e) { /* nada */ }
    pararMusica(); vid.pause(); state.exporting = false;
    $('#btn-exportar').hidden = false; $('#btn-cancelar').hidden = true; prog.hidden = true;
    try { wake && wake.release(); } catch (e) { /* nada */ }
    try { await ir(state.trimStart); } catch (e) { /* nada */ }
  }
}
$('#btn-exportar').onclick = exportar;
$('#btn-cancelar').onclick = () => { state.cancel = true; };
$('#btn-compartir').onclick = async () => {
  const u = state.ultimo; if (!u) return;
  const file = new File([u.blob], u.nombre, { type: u.blob.type });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
    else $('#btn-descargar').click();
  } catch (e) { /* el usuario cerró el menú */ }
};

/* ---------- interfaz ---------- */
function activarPestana(n) {
  $$('#pestanas button').forEach((b) => b.classList.toggle('activa', b.dataset.tab === n));
  $$('.panel').forEach((p) => { p.hidden = p.dataset.panel !== n; });
}
$('#pestanas').addEventListener('click', (e) => { if (e.target.dataset.tab) activarPestana(e.target.dataset.tab); });
$('#f-video').onchange = (e) => { const f = e.target.files[0]; if (f) cargarVideo(f); };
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

dibujarListaTextos(); dibujarBiblioteca(); dibujarMoldes();
requestAnimationFrame(cuadro);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__ev = { state, exportar, cargarVideo, aplicarMolde, leerMoldes };

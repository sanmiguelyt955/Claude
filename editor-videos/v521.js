/* Editor de videos · v5.21
 * 1. Barra inferior contextual de 3 estados (Base · Clip · Texto/Capa) y paneles deslizables con confirmación ✓.
 * 2. Golpes (BPM) detectados en el AudioBuffer de la canción y «Ajustar clips al ritmo» a partir del Drop.
 * 3. Transiciones en cada corte: Flash blanco, Zoom rápido, Desenfoque y Disolución.
 * 4. Fotogramas clave (◆) de posición, escala y giro en textos y capas, y guías de zona segura 9:16 en el visor.
 * 5. Exportación rápida cuadro a cuadro con WebCodecs + muxer MP4, con respaldo automático al exportador en tiempo real.
 * Ideas de arquitectura tomadas como referencia de OmniClip y Motionity (código propio, nada copiado).
 * Se carga después de app.js y extras.js y comparte sus variables globales (P, R, SEL, cx, W, H…). */
'use strict';

/* ======================= utilidades ======================= */
const V521 = { version: '5.21' };
const suave = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2); // easeInOutQuad
const icono = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
Object.assign(IC, {
  trans: '<path d="M4 5h6v14H4zM14 5h6v14h-6z"/><path d="M10 12h4"/>',
  ritmo: '<path d="M3 12h3l2-6 4 12 3-9 2 3h4"/>',
  kf: '<path d="M12 3l6 9-6 9-6-9z"/>',
});

/* ======================= 1. barra contextual de 3 estados ======================= */
// Orden de las acciones como en los editores móviles: lo más usado primero y grupos separados por «|».
ACCIONES.clip = [['dividir', 'Dividir'], ['vel', 'Velocidad'], ['vol', 'Volumen'], ['trans', 'Transición'], ['ritmo', 'Ritmo'], ['|'],
  ['zoom', 'Zoom'], ['sonido', 'Sonido'], ['separar', 'Separar voz'], ['parte', 'Parte'], ['|'],
  ['cambiar', 'Reemplazar'], ['dup', 'Duplicar'], ['izq', 'Mover'], ['der', 'Mover'], ['mas', 'Más'], ['borrar', 'Borrar']];
ACCIONES.texto = [['editar', 'Editar'], ['fuente', 'Fuente'], ['estilo', 'Estilo'], ['anim', 'Animación'], ['|'],
  ['kf', 'Fotograma'], ['tamano', 'Tamaño'], ['dividir', 'Dividir'], ['dup', 'Duplicar'], ['ajustes', 'Ajustes'], ['borrar', 'Borrar']];
ACCIONES.musica = [['vol', 'Volumen'], ['ritmo', 'Ritmo'], ['|'], ['cambiar', 'Reemplazar'], ['inicio', 'Inicio'], ['borrar', 'Quitar']];
ACCIONES.sobre = [['ajustes', 'Ajustes'], ['kf', 'Fotograma'], ['|'], ['centrar', 'Centrar'], ['enderezar', 'Enderezar'], ['borrar', 'Quitar']];

function estadoBarra() {
  const t = SEL.tipo;
  document.body.dataset.barra = !t ? 'base' : t === 'clip' ? 'clip' : 'capa';
  for (const b of $$('#sel-acciones [data-acc="|"]')) b.replaceWith(crear('i', { className: 'sep' }));
  pintarBotonKf();
}
const _seleccionar = seleccionar;
seleccionar = function (tipo, id = null) { _seleccionar(tipo, id); estadoBarra(); };

/** Panel deslizable propio (reutiliza #ajuste): título centrado abajo y ✓ a la derecha, como «Relación ✓». */
function abrirPanel(titulo, construir) {
  abrirAjuste(titulo, { chips: [], valor: '', cambiar() {} });
  const cu = $('#aj-cuerpo'); cu.className = 'aj-panel'; cu.innerHTML = ''; construir(cu);
}
function filaChips(cu, opciones, valor, alCambiar, clase = '') {
  const f = crear('div', { className: 'aj-chips ' + clase });
  for (const [v, n, ic] of opciones) {
    const b = crear('button', { innerHTML: (ic ? `<i class="chip-ic">${ic}</i>` : '') + `<span>${n}</span>` }); b.type = 'button'; b.dataset.v = v;
    b.classList.toggle('activa', String(v) === String(valor));
    b.onclick = () => { for (const x of f.children) x.classList.toggle('activa', x === b); alCambiar(v); };
    f.append(b);
  }
  cu.append(f); return f;
}
function filaRango(cu, { etiqueta, min, max, step, valor, fmt: formato, cambiar }) {
  const l = crear('label', { className: 'aj-fila' }); const s = crear('span', { textContent: etiqueta }), v = crear('b');
  const r = crear('input'); Object.assign(r, { type: 'range', min, max, step, value: valor });
  const pinta = () => { v.textContent = formato ? formato(+r.value) : r.value; }; pinta();
  r.oninput = () => { cambiar(+r.value); pinta(); };
  l.append(s, r, v); cu.append(l); return r;
}

/* ======================= 2. golpes (BPM) y ajustar al ritmo ======================= */
/** Detecta el pulso de una canción: energía con más peso en los graves → envolvente de ataques → autocorrelación (70–180 BPM). */
function detectarGolpes(buffer, drop = null) {
  const sr = buffer.sampleRate, n = buffer.length, canales = Math.min(2, buffer.numberOfChannels);
  const hop = Math.round(sr / 100), cuadros = Math.floor(n / hop); // 100 cuadros por segundo
  if (cuadros < 300) return null; // menos de 3 s: no hay pulso fiable
  const datos = []; for (let c = 0; c < canales; c++) datos.push(buffer.getChannelData(c));
  const en = new Float32Array(cuadros); let lp = 0; const a = Math.exp(-2 * Math.PI * 180 / sr); // paso bajo de 1 polo (~180 Hz)
  for (let f = 0; f < cuadros; f++) {
    let eB = 0, eT = 0;
    for (let k = f * hop, fin = k + hop; k < fin; k++) {
      let m = 0; for (let c = 0; c < canales; c++) m += datos[c][k]; m /= canales;
      lp = (1 - a) * m + a * lp; eB += lp * lp; eT += m * m;
    }
    en[f] = Math.log(1e-6 + 3 * eB + eT);
  }
  const ons = new Float32Array(cuadros);
  for (let f = 1; f < cuadros; f++) ons[f] = Math.max(0, en[f] - en[f - 1]);
  let media = 0; for (const v of ons) media += v; media /= cuadros; for (let f = 0; f < cuadros; f++) ons[f] = Math.max(0, ons[f] - media);
  // autocorrelación: el retraso con más parecido es el periodo del pulso (prefiere suavemente ~120 BPM)
  const lagMin = Math.floor(6000 / 180), lagMax = Math.ceil(6000 / 70), ac = new Float32Array(lagMax + 2);
  for (let L = lagMin - 1; L <= lagMax + 1; L++) { let s = 0; for (let f = L; f < cuadros; f++) s += ons[f] * ons[f - L]; ac[L] = s; }
  let mejor = lagMin, mv = -1;
  for (let L = lagMin; L <= lagMax; L++) { const bpm = 6000 / L, peso = Math.exp(-0.5 * (Math.log2(bpm / 120) / 0.9) ** 2), v = ac[L] * peso; if (v > mv) { mv = v; mejor = L; } }
  const y0 = ac[mejor - 1], y1 = ac[mejor], y2 = ac[mejor + 1], den = y0 - 2 * y1 + y2;
  const periodoF = mejor + (den ? clamp(0.5 * (y0 - y2) / den, -0.5, 0.5) : 0), periodo = periodoF / 100;
  // fase: el desfase cuyos golpes caen sobre más ataques
  let fase = 0, fv = -1;
  for (let o = 0; o < periodoF; o++) { let s = 0; for (let x = o; x < cuadros; x += periodoF) s += ons[Math.round(x)] || 0; if (s > fv) { fv = s; fase = o; } }
  let t0 = fase / 100;
  if (drop != null) { // el drop marcado a mano manda: si cae cerca de un golpe, se alinea la rejilla a él
    const k = Math.round((drop - t0) / periodo), dif = drop - (t0 + k * periodo); if (Math.abs(dif) < periodo * 0.35) t0 += dif;
  }
  const golpes = []; for (let t = t0 - Math.floor(t0 / periodo) * periodo; t < n / sr; t += periodo) golpes.push(+t.toFixed(4));
  return { bpm: +(60 / periodo).toFixed(1), periodo, golpes };
}
V521.golpes = new Map();
function golpesCancion() {
  const m = R.musica; if (!m?.buffer) return null;
  const clave = `${m.libId}|${m.drop ?? ''}`;
  if (!V521.golpes.has(clave)) V521.golpes.set(clave, detectarGolpes(m.buffer, m.drop));
  return V521.golpes.get(clave);
}
/** Golpes en tiempo de video (lo que se ve en la línea de tiempo). */
const golpesVideo = () => { const g = golpesCancion(); if (!g) return []; const d = desfaseMusica(); return g.golpes.map((b) => b - d).filter((t) => t >= -0.001 && t <= R.total + 0.001); };

/** Cambia el final de cada clip desde el showcase (o desde el inicio si no hay) para que cada corte caiga en un golpe. */
function ajustarAlRitmo(cada = 0) {
  const g = golpesCancion(); if (!g || !P?.segs.length) return { ok: false, motivo: 'Pon una canción para detectar sus golpes.' };
  calcular();
  const bv = golpesVideo(), k0 = Math.max(0, P.segs.findIndex((s) => s.parte === 'showcase'));
  let t = R.starts[k0], cambiados = 0;
  for (let i = k0; i < P.segs.length; i++) {
    const s = P.segs[i], durClip = R.clips.get(s.clipId)?.dur || s.fin, maxDur = (durClip - s.ini) / s.vel;
    const posibles = bv.filter((b) => b > t + Math.max(0.25, g.periodo * 0.6) && b - t <= maxDur + 1e-3);
    let fin;
    if (!posibles.length) { t += durSeg(s); continue; } // el clip es más corto que un golpe: se deja igual
    if (cada > 0) { const j = posibles.findIndex((b) => b >= t + cada * g.periodo - g.periodo * 0.3); fin = j < 0 ? posibles.at(-1) : posibles[j]; }
    else { const quiere = t + durSeg(s); fin = posibles.reduce((m, b) => (Math.abs(b - quiere) < Math.abs(m - quiere) ? b : m), posibles[0]); }
    const nuevoFin = +clamp(s.ini + (fin - t) * s.vel, s.ini + 0.2, durClip).toFixed(3);
    if (Math.abs(nuevoFin - s.fin) > 0.005) { s.fin = nuevoFin; cambiados++; }
    t += durSeg(s);
  }
  calcular(); dibujarEditor(); guardarProyecto();
  return { ok: true, cambiados, bpm: g.bpm, desde: k0 };
}
V521.detectarGolpes = detectarGolpes; V521.ajustarAlRitmo = ajustarAlRitmo; V521.golpesVideo = golpesVideo;

function panelRitmo() {
  const g = golpesCancion();
  abrirPanel('Ritmo', (cu) => {
    if (!g) { cu.append(crear('p', { className: 'aj-nota', textContent: R.musica ? 'No se encontró un pulso claro en esta canción.' : 'Primero agrega una canción: sus golpes salen como puntos en la pista de música.' })); return; }
    const sc = P.segs.some((s) => s.parte === 'showcase');
    cu.append(crear('p', { className: 'aj-nota', innerHTML: `<b>${Math.round(g.bpm)} BPM</b> · ${golpesVideo().length} golpes en el video. Los cortes ${sc ? 'desde el <b>Showcase (Drop)</b>' : 'de todo el video'} caerán justo en un golpe.` }));
    let cada = 0;
    filaChips(cu, [[0, 'Golpe más cercano'], [1, '1 golpe'], [2, '2 golpes'], [4, '4 golpes']], 0, (v) => { cada = +v; });
    const b = crear('button', { className: 'aj-accion', textContent: 'Ajustar clips al ritmo' }); b.type = 'button';
    b.onclick = () => { const r = ajustarAlRitmo(cada); b.textContent = r.ok ? `Listo: ${r.cambiados} corte${r.cambiados === 1 ? '' : 's'} al ritmo ✓` : r.motivo; };
    cu.append(b);
  });
}

/* ======================= 3. transiciones entre clips ======================= */
const TRANS = [['', 'Ninguna', '⨯'], ['flash', 'Flash blanco', '✦'], ['zoom', 'Zoom rápido', '⤢'], ['desenfoque', 'Desenfoque', '◌'], ['disolver', 'Disolución', '◐']];
function panelTransicion(i) {
  const s = P.segs[i]; if (!s || i < 1) { abrirPanel('Transición', (cu) => cu.append(crear('p', { className: 'aj-nota', textContent: 'El primer clip no tiene corte antes: elige otro clip o toca el botón ⧉ entre dos clips.' }))); return; }
  const tr = s.trans || { tipo: '', dur: 0.4 };
  abrirPanel('Transición', (cu) => {
    cu.append(crear('p', { className: 'aj-nota', textContent: `Corte ${i} → ${i + 1}: entre «${NOMBRE_PARTE[P.segs[i - 1].parte]}» y «${NOMBRE_PARTE[s.parte]}».` }));
    filaChips(cu, TRANS, tr.tipo, (v) => { s.trans = v ? { tipo: v, dur: s.trans?.dur || tr.dur || 0.4 } : undefined; if (!v) delete s.trans; guardarProyecto(); dibujarEditor(); vistaPrevia(i); }, 'chips-trans');
    filaRango(cu, { etiqueta: 'Duración', min: 0.2, max: 1.2, step: 0.1, valor: tr.dur || 0.4, fmt: (v) => v.toFixed(1) + ' s', cambiar: (v) => { if (s.trans) { s.trans.dur = v; guardarProyecto(); } } });
    const todo = crear('button', { className: 'aj-accion secundaria', textContent: 'Aplicar a todos los cortes' }); todo.type = 'button';
    todo.onclick = () => { for (let k = 1; k < P.segs.length; k++) { if (s.trans) P.segs[k].trans = { ...s.trans }; else delete P.segs[k].trans; } guardarProyecto(); dibujarEditor(); todo.textContent = 'Aplicada a todos ✓'; };
    cu.append(todo);
  });
}
async function vistaPrevia(i) { const s = P.segs[i]; if (!s?.trans) return; await irA(Math.max(0, R.starts[i] - s.trans.dur * 0.6)); reproducir().catch(() => {}); setTimeout(pausar, s.trans.dur * 1200 + 250); }
/** Botones ⧉ en cada corte de la línea de tiempo. */
function pintarCortes() {
  const fila = $('#tl-clips'); if (!fila || !P) return;
  for (let i = 1; i < P.segs.length; i++) {
    const d = fila.querySelector(`.tl-seg[data-i="${i}"]`); if (!d) continue;
    const tr = P.segs[i].trans, b = crear('button', { className: 'tl-corte' + (tr ? ' con' : ''), title: tr ? `Transición: ${TRANS.find((x) => x[0] === tr.tipo)?.[1]}` : 'Agregar transición', innerHTML: tr ? icono(IC.trans) : '<b>＋</b>' });
    b.type = 'button'; b.dataset.corte = i; b.style.left = (d.offsetLeft - 1) + 'px'; fila.append(b);
  }
}
document.addEventListener('pointerdown', (e) => { if (e.target.closest?.('.tl-corte')) e.stopPropagation(); }, true);
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('.tl-corte'); if (!b) return; e.stopPropagation(); e.preventDefault(); pausar();
  const i = +b.dataset.corte; R.sel = i; _seleccionar('clip', P.segs[i].id); estadoBarra(); panelTransicion(i);
}, true);

// dibujo: la mitad de la transición antes del corte y la otra mitad después (la disolución usa el último cuadro del clip que sale)
const lienzoT = document.createElement('canvas'), cxT = lienzoT.getContext('2d'); let fotoSalida = -1;
const lienzoB = document.createElement('canvas'), cxB = lienzoB.getContext('2d');
function desenfocar(cant) {
  if (cant <= 0.02) return;
  const f = 1 + cant * 22, sw = Math.max(2, Math.round(cv.width / f)), sh = Math.max(2, Math.round(cv.height / f));
  lienzoB.width = sw; lienzoB.height = sh; cxB.imageSmoothingEnabled = true; cxB.drawImage(cv, 0, 0, sw, sh);
  cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = true; cx.drawImage(lienzoB, 0, 0, sw, sh, 0, 0, cv.width, cv.height); cx.restore();
}
const _dibujarVideo = dibujarVideo;
dibujarVideo = function (el, s) {
  const i = P.segs.indexOf(s), t = R.t, cand = [];
  if (i > 0 && s.trans) cand.push({ tr: s.trans, tc: R.starts[i], lado: 'entra' });
  if (P.segs[i + 1]?.trans) cand.push({ tr: P.segs[i + 1].trans, tc: R.starts[i + 1], lado: 'sale' });
  const c = cand.sort((a, b) => Math.abs(t - a.tc) - Math.abs(t - b.tc))[0];
  const d = c?.tr.dur || 0.4, dist = c ? Math.abs(t - c.tc) : 9;
  if (!c || dist > (c.tr.tipo === 'disolver' ? d : d / 2)) { _dibujarVideo(el, s); return; }
  const fuerza = suave(clamp(1 - dist / (d / 2), 0, 1));
  if (c.tr.tipo === 'zoom') {
    const e = 1 + 0.35 * fuerza; cx.save(); cx.translate(W / 2, H / 2); cx.scale(e, e); cx.translate(-W / 2, -H / 2); _dibujarVideo(el, s); cx.restore(); return;
  }
  _dibujarVideo(el, s);
  if (c.tr.tipo === 'flash') { cx.save(); cx.globalAlpha = 0.95 * fuerza; cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, W, H); cx.restore(); }
  else if (c.tr.tipo === 'desenfoque') desenfocar(fuerza);
  else if (c.tr.tipo === 'disolver') {
    if (c.lado === 'sale') { lienzoT.width = cv.width; lienzoT.height = cv.height; cxT.drawImage(cv, 0, 0); fotoSalida = i + 1; } // guarda el cuadro que sale
    else if (fotoSalida === i) { cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = clamp(1 - (t - c.tc) / d, 0, 1); cx.drawImage(lienzoT, 0, 0); cx.restore(); }
  }
};

/* ======================= 4. fotogramas clave y zona segura ======================= */
const CAMPOS_KF = { texto: ['x', 'y', 'size', 'rot'], sobre: ['x', 'y', 'w', 'rot'] };
const ultimo = new WeakMap(); // últimos valores interpolados: si el usuario los cambia, se guarda un fotograma en el cabezal
const valores = (o, campos) => Object.fromEntries(campos.map((c) => [c, +(o[c] ?? (c === 'x' ? 50 : 0))]));
function kfEn(kf, t) {
  if (!kf?.length) return null; const xs = [...kf].sort((a, b) => a.t - b.t);
  if (t <= xs[0].t) return xs[0]; if (t >= xs.at(-1).t) return xs.at(-1);
  const j = xs.findIndex((k) => k.t > t), a = xs[j - 1], b = xs[j], u = suave((t - a.t) / Math.max(1e-6, b.t - a.t)), r = { t };
  for (const c of Object.keys(a)) if (c !== 't') r[c] = a[c] + ((b[c] ?? a[c]) - a[c]) * u;
  return r;
}
function ponerKf(o, campos, t) {
  o.kf = (o.kf || []).filter((k) => Math.abs(k.t - t) > 0.04);
  o.kf.push({ t: +t.toFixed(3), ...valores(o, campos) }); o.kf.sort((a, b) => a.t - b.t);
}
function aplicarKf(o, campos, t) {
  if (!o.kf?.length) return;
  const u = ultimo.get(o);
  if (u && !R.exporting && campos.some((c) => Math.abs((+o[c] || 0) - u[c]) > 1e-3)) ponerKf(o, campos, R.t); // lo movió el usuario
  const v = kfEn(o.kf, t); for (const c of campos) { if (c === 'size') o[c] = Math.round(v[c]); else o[c] = +v[c].toFixed(2); }
  ultimo.set(o, valores(o, campos));
}
const objSel = () => (SEL.tipo === 'texto' ? { o: capaSel(), campos: CAMPOS_KF.texto } : SEL.tipo === 'sobre' ? { o: P?.sobre?.[R.sobreSel], campos: CAMPOS_KF.sobre } : null);
function alternarKf() {
  const s = objSel(); if (!s?.o) return false; const o = s.o, t = +R.t.toFixed(3);
  const hay = o.kf?.find((k) => Math.abs(k.t - t) < 0.06);
  if (hay) { o.kf = o.kf.filter((k) => k !== hay); if (!o.kf.length) delete o.kf; } else ponerKf(o, s.campos, t);
  ultimo.delete(o); guardarProyecto(); dibujarPistaTextos(); pintarBotonKf(); return !hay;
}
V521.alternarKf = alternarKf; V521.kfEn = kfEn;
function pintarBotonKf() {
  const b = $('#btn-kf'); if (!b) return; const s = objSel();
  b.disabled = !s?.o; b.classList.toggle('activa', !!s?.o?.kf?.some((k) => Math.abs(k.t - R.t) < 0.06));
  b.classList.toggle('tiene', !!s?.o?.kf?.length);
}
setInterval(pintarBotonKf, 250);

const _dibujarCapas = dibujarCapas;
dibujarCapas = function (t) {
  if (P) for (const L of P.texts) aplicarKf(L, CAMPOS_KF.texto, t);
  _dibujarCapas(t);
  if (!R.exporting && (V521.zona || R.tocandoVisor)) dibujarZonaSegura();
};
const _dibujarSobre = dibujarSobre;
dibujarSobre = function (t) { if (P) for (const z of P.sobre || []) aplicarKf(z, CAMPOS_KF.sobre, t); _dibujarSobre(t); };

/** Zona segura 9:16: lo que tapan el título, la descripción y los botones de TikTok/Reels/Shorts (márgenes aproximados). */
V521.MARGENES = { arriba: 0.08, abajo: 0.22, izq: 0.04, der: 0.14 };
function dibujarZonaSegura() {
  const m = V521.MARGENES, x = W * m.izq, y = H * m.arriba, w = W * (1 - m.izq - m.der), h = H * (1 - m.arriba - m.abajo);
  cx.save(); cx.fillStyle = 'rgba(0,0,0,.38)';
  cx.fillRect(0, 0, W, y); cx.fillRect(0, y + h, W, H - y - h); cx.fillRect(0, y, x, h); cx.fillRect(x + w, y, W - x - w, h);
  cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = 3; cx.setLineDash([16, 10]); cx.strokeRect(x, y, w, h); cx.setLineDash([]);
  cx.font = '600 26px -apple-system,system-ui,sans-serif'; cx.fillStyle = 'rgba(255,255,255,.9)'; cx.textBaseline = 'top'; cx.fillText('Zona segura', x + 12, y + 10);
  cx.restore();
}
addEventListener('pointerdown', (e) => { if (e.target === cv) R.tocandoVisor = true; }, true);
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { R.tocandoVisor = false; }, true);

// diamantes ◆ sobre la barra del texto en la línea de tiempo
const _dibujarPistaTextos = dibujarPistaTextos;
dibujarPistaTextos = function () {
  _dibujarPistaTextos();
  for (const c of $$('#tl-textos .tl-capa')) {
    const L = P.texts.find((x) => x.id === c.dataset.id); if (!L?.kf?.length) continue;
    for (const k of L.kf) { if (k.t < L.start - 0.01 || k.t > L.end + 0.01) continue; const i = crear('i', { className: 'kf-diamante' }); i.style.left = ((k.t - L.start) * R.px - 5) + 'px'; c.append(i); }
  }
};

/* ======================= barra: botones nuevos en el reproductor ======================= */
(() => {
  const hist = $('#transporte .historia'); if (!hist) return;
  const z = crear('button', { id: 'btn-zona', className: 'icono', title: 'Zona segura 9:16 (lo que tapan los botones de la app)', innerHTML: icono('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><rect x="8" y="6" width="7" height="10" rx="1" stroke-dasharray="2 2"/>') });
  const k = crear('button', { id: 'btn-kf', className: 'icono', title: 'Fotograma clave (◆) en el cabezal', innerHTML: icono(IC.kf) });
  z.type = k.type = 'button'; z.setAttribute('aria-label', 'Zona segura'); k.setAttribute('aria-label', 'Fotograma clave'); k.disabled = true;
  V521.zona = leer('ev_zona_segura', false); z.classList.toggle('activa', V521.zona);
  z.onclick = () => { V521.zona = !V521.zona; guardar('ev_zona_segura', V521.zona); z.classList.toggle('activa', V521.zona); };
  k.onclick = () => { pausar(); alternarKf(); };
  hist.prepend(z, k);
})();

// acciones nuevas de la barra de selección (se atienden antes que las de app.js)
$('#sel-acciones').addEventListener('click', (e) => {
  const b = e.target.closest('[data-acc]'); if (!b || !P) return; const a = b.dataset.acc;
  if (!['trans', 'ritmo', 'kf'].includes(a)) return;
  e.stopImmediatePropagation(); pausar();
  if (a === 'trans') panelTransicion(R.sel);
  if (a === 'ritmo') panelRitmo();
  if (a === 'kf') { const puesto = alternarKf(); b.classList.toggle('activa', puesto); }
}, true);

// la línea de tiempo se redibuja con los golpes y los botones de corte
const _dibujarEditor = dibujarEditor;
dibujarEditor = function () {
  _dibujarEditor(); if (!P) return;
  pintarCortes();
  const mus = $('#tl-cancion'); if (!mus || !R.musica?.buffer || !R.px) return;
  const bv = golpesVideo(); if (!bv.length) return;
  const capa = crear('div', { className: 'golpes' }); capa.style.width = mus.style.width;
  const g = golpesCancion(), fuerte = (b) => Math.round((b + desfaseMusica() - g.golpes[0]) / g.periodo) % 4 === 0;
  for (const b of bv) { const i = crear('i'); if (fuerte(b)) i.className = 'fuerte'; i.style.left = (b * R.px) + 'px'; capa.append(i); }
  mus.append(capa);
};

/* ======================= 5. exportación rápida (WebCodecs + MP4) ======================= */
V521.rapida = leer('ev_exp_rapida', true);
const cargarScript = (src) => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => mal(new Error('No se pudo cargar ' + src)); document.head.append(s); });
const hayWebCodecs = () => typeof VideoEncoder === 'function' && typeof AudioEncoder === 'function' && typeof VideoFrame === 'function' && typeof AudioData === 'function' && typeof OfflineAudioContext === 'function';

async function configVideo(w, h, bits) {
  const avc = w * h <= 1080 * 1920 ? ['avc1.640028', 'avc1.4d0028', 'avc1.42e028'] : ['avc1.640033', 'avc1.4d0033', 'avc1.640034'];
  for (const codec of avc) {
    const c = { codec, width: w, height: h, bitrate: bits, framerate: 30, avc: { format: 'avc' } };
    try { if ((await VideoEncoder.isConfigSupported(c)).supported) return { c, mux: 'avc' }; } catch (e) { /* siguiente */ }
  }
  const vp9 = { codec: 'vp09.00.40.08', width: w, height: h, bitrate: bits, framerate: 30 };
  try { if ((await VideoEncoder.isConfigSupported(vp9)).supported) return { c: vp9, mux: 'vp9' }; } catch (e) { /* nada */ }
  return null;
}
async function configAudio() {
  for (const [codec, mux] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) {
    const c = { codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 };
    try { if ((await AudioEncoder.isConfigSupported(c)).supported) return { c, mux }; } catch (e) { /* siguiente */ }
  }
  return null;
}
const audioDeClip = new Map();
async function decodificarClip(id) {
  if (audioDeClip.has(id)) return audioDeClip.get(id);
  const c = await infoClip(id); if (!c?.blob) throw new Error('Clip sin archivo');
  const ac = new OfflineAudioContext(2, 1, 48000), buf = await ac.decodeAudioData(await c.blob.arrayBuffer());
  audioDeClip.set(id, buf); return buf;
}
/** Mezcla todo el sonido sin tiempo real, con la misma lógica que iniciarAudio(0). */
async function mezclarAudio() {
  const sr = 48000, total = R.total, oac = new OfflineAudioContext(2, Math.max(1, Math.ceil(total * sr)), sr), salida = oac.destination;
  const m = R.musica;
  if (m?.buffer && P.music) {
    const sc = inicioDrop(); let start = P.music.start || 0, delay = 0;
    if (m.drop != null && sc != null) { if (m.drop >= sc) start = m.drop - sc; else { start = 0; delay = sc - m.drop; } }
    if (start < m.buffer.duration) {
      const src = oac.createBufferSource(); src.buffer = m.buffer; const g = oac.createGain(), v = P.music.vol / 100; g.gain.value = v;
      if (total > 0.6) { g.gain.setValueAtTime(v, total - 0.4); g.gain.linearRampToValueAtTime(0, total); }
      src.connect(g); g.connect(salida); src.start(delay, start); src.stop(total + 0.05);
    }
  }
  for (const [i, s] of P.segs.entries()) {
    const ini = R.starts[i], dur = durSeg(s), sep = R.sep.get(s.clipId);
    if (sep && s.pista !== 'original') { // voz o música separadas
      const src = oac.createBufferSource(); src.buffer = sep[s.pista]; src.playbackRate.value = s.vel;
      const g = oac.createGain(); g.gain.value = (P.origVol / 100) * (s.vol / 100); src.connect(g); g.connect(salida); src.start(ini, s.ini); src.stop(ini + dur); continue;
    }
    const gan = ganancia(i); if (gan <= 0) continue;
    const buf = await decodificarClip(s.clipId);
    const src = oac.createBufferSource(); src.buffer = buf; src.playbackRate.value = s.vel;
    const g = oac.createGain(); g.gain.value = gan; src.connect(g); g.connect(salida);
    g.gain.setValueAtTime(0, ini); g.gain.linearRampToValueAtTime(gan, ini + 0.006); // sin chasquido en el corte
    g.gain.setValueAtTime(gan, Math.max(ini + 0.006, ini + dur - 0.006)); g.gain.linearRampToValueAtTime(0, ini + dur);
    src.start(ini, s.ini); src.stop(ini + dur);
  }
  for (const pz of P.pistas || []) {
    const buf = R.pistasBuf.get(pz.id); if (!buf || pz.start >= total) continue;
    const src = oac.createBufferSource(); src.buffer = buf; const g = oac.createGain(); g.gain.value = (pz.vol ?? 100) / 100;
    src.connect(g); g.connect(salida); src.start(pz.start, pz.desde || 0); src.stop(total + 0.05);
  }
  for (const z of P.sobre || []) {
    if (z.tipo !== 'clip' || !(z.vol > 0)) continue;
    const buf = await decodificarClip(z.ref), fin = Math.min(total, z.end ?? total); if (fin <= z.start) continue;
    const src = oac.createBufferSource(); src.buffer = buf; src.loop = true; const g = oac.createGain(); g.gain.value = z.vol / 100;
    src.connect(g); g.connect(salida); src.start(z.start, (z.desde || 0) % Math.max(0.1, buf.duration)); src.stop(fin);
  }
  return oac.startRendering();
}
function motivoSinRapida() {
  if (!V521.rapida) return 'desactivada';
  if (!hayWebCodecs()) return 'este navegador no tiene WebCodecs';
  if (P.segs.some((s, i) => s.vel !== 1 && s.pista === 'original' && ganancia(i) > 0)) return 'hay clips con velocidad distinta de 1× y sonido (el tono cambiaría)';
  return '';
}
/** Devuelve { blob, nombre }, null si se canceló, o lanza un error (y se usa el exportador en tiempo real). */
async function exportarRapido(alProgresar, base) {
  if (!window.Mp4Muxer) await cargarScript('lib/mp4-muxer.js');
  await asegurarFuentes(); await precargarEmojis(); pausar();
  const [w, h, bits] = TAMANOS[P.calidad] || TAMANOS[1080];
  const cv0 = await configVideo(w, h, bits), ca = await configAudio();
  if (!cv0 || !ca) throw new Error('el navegador no puede codificar H.264/VP9 + AAC/Opus');
  const pcm = await mezclarAudio(); // primero el audio: si falla, todavía no se ha gastado tiempo en el video
  if (R.cancel) return null;
  const { Muxer, ArrayBufferTarget } = window.Mp4Muxer, target = new ArrayBufferTarget();
  const muxer = new Muxer({ target, fastStart: 'in-memory', firstTimestampBehavior: 'offset',
    video: { codec: cv0.mux, width: w, height: h, frameRate: 30 }, audio: { codec: ca.mux, numberOfChannels: 2, sampleRate: 48000 } });
  let fallo = null;
  const ve = new VideoEncoder({ output: (ch, meta) => muxer.addVideoChunk(ch, meta), error: (e) => { fallo = e; } });
  const ae = new AudioEncoder({ output: (ch, meta) => muxer.addAudioChunk(ch, meta), error: (e) => { fallo = e; } });
  ve.configure(cv0.c); ae.configure(ca.c);
  // audio en trozos de 1024 muestras
  const L = pcm.getChannelData(0), Rr = pcm.numberOfChannels > 1 ? pcm.getChannelData(1) : L, N = pcm.length;
  for (let k = 0; k < N; k += 1024) {
    const n = Math.min(1024, N - k), d = new Float32Array(n * 2); d.set(L.subarray(k, k + n), 0); d.set(Rr.subarray(k, k + n), n);
    const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(k / 48000 * 1e6), data: d });
    ae.encode(ad); ad.close();
  }
  await ae.flush(); if (fallo) throw fallo;
  // video cuadro a cuadro: cada cuadro se busca, se pinta con el mismo código de la vista previa y se codifica
  R.exporting = true; R.rapido = true; cv.width = w; cv.height = h; fotoSalida = -1;
  const fps = 30, n = Math.max(1, Math.round(R.total * fps)), t0 = performance.now();
  try {
    for (let f = 0; f < n; f++) {
      if (R.cancel) { ve.close(); ae.close(); return null; }
      if (fallo) throw fallo;
      const t = Math.min(R.total - 0.001, f / fps); await irA(t); R.t = t;
      pintarCuadro();
      const fr = new VideoFrame(cv, { timestamp: Math.round(f * 1e6 / fps), duration: Math.round(1e6 / fps) });
      ve.encode(fr, { keyFrame: f % 60 === 0 }); fr.close();
      while (ve.encodeQueueSize > 6) await esperarMs(2);
      alProgresar((f + 1) / n);
      if (f === 60) { // si buscar cuadro a cuadro va mucho más lento que el tiempo real, mejor grabar en tiempo real
        const seg = (performance.now() - t0) / 1000, previsto = seg / 61 * n;
        if (previsto > R.total * 2.5 + 8) throw new Error(`este equipo tardaría ${Math.round(previsto)} s cuadro a cuadro`);
      }
    }
    await ve.flush(); if (fallo) throw fallo;
    muxer.finalize();
  } finally { try { if (ve.state !== 'closed') ve.close(); } catch (e) { /* nada */ } try { if (ae.state !== 'closed') ae.close(); } catch (e) { /* nada */ } }
  guardar('ev_n_videos', leer('ev_n_videos', 0) + 1);
  const limpio = base.replace(/[^\w\-áéíóúñÁÉÍÓÚÑ ]+/g, '').trim().replace(/\s+/g, '-') || 'video';
  V521.ultimoMetodo = 'rapida'; V521.ultimaVelocidad = +(R.total / ((performance.now() - t0) / 1000)).toFixed(2);
  return { blob: new Blob([target.buffer], { type: 'video/mp4' }), nombre: `${limpio}_${fechaArchivo()}.mp4`, metodo: 'rapida' };
}
const _grabarVideo = grabarVideo;
grabarVideo = async function (alProgresar = () => {}, base = 'video') {
  const no = motivoSinRapida(), estado = $('#estado-exp');
  if (!no) {
    R.cancel = false; R.terminado = false;
    if (estado) estado.textContent = 'Exportación rápida cuadro a cuadro…';
    try {
      const r = await exportarRapido(alProgresar, base);
      return r;
    } catch (err) {
      console.warn('Exportación rápida no disponible:', err);
      V521.ultimoError = String(err?.message || err);
      if (estado) estado.textContent = `Exportación rápida no disponible (${V521.ultimoError}). Grabando en tiempo real… no salgas de la app.`;
    } finally {
      R.rapido = false; R.exporting = false; cv.width = W; cv.height = H; try { await irA(0); } catch (e) { /* nada */ }
    }
    if (R.cancel) return null;
  } else if (estado && V521.rapida) estado.textContent = `Grabando en tiempo real (${no})… no salgas de la app.`;
  V521.ultimoMetodo = 'tiempo-real';
  return _grabarVideo(alProgresar, base);
};
V521.exportarRapido = exportarRapido; V521.mezclarAudio = mezclarAudio; V521.motivoSinRapida = motivoSinRapida;

// interruptor en el panel de exportar
(() => {
  const nota = $('[data-panel="exportar"] .nota'); if (!nota) return;
  const l = crear('label', { className: 'interruptor-rapida', innerHTML: '<input type="checkbox" id="exp-rapida"><span><b>Exportación rápida</b> · cuadro a cuadro, sin saltos ni esperar en tiempo real (si el navegador no puede, se graba en tiempo real solo)</span>' });
  nota.before(l); const c = $('#exp-rapida'); c.checked = V521.rapida;
  c.onchange = () => { V521.rapida = c.checked; guardar('ev_exp_rapida', c.checked); };
})();

window.__ev && Object.assign(window.__ev, { V521, seleccionar: (...a) => seleccionar(...a), pintarCuadro: () => pintarCuadro(), calcular: () => calcular(), prepararSecuencia: () => prepararSecuencia(), dibujarEditor: () => dibujarEditor(), guardarProyecto: () => guardarProyecto() });
estadoBarra();

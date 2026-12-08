/* Editor de videos · extras.js
 * Pestaña Extras (capas encima y pistas de audio), Rayos X, detectar canción, música libre (Audius, Openverse),
 * Programador y Estadísticas. Usa las funciones y el estado de app.js (se carga después).
 */
'use strict';

const conexion = () => leer('ev_conexion', '').replace(/\/$/, '');
const aBase64 = (blob) => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(',')[1] || ''); f.onerror = () => rej(f.error); f.readAsDataURL(blob); });
const crear = (tag, props = {}, hijos = []) => { const e = Object.assign(document.createElement(tag), props); for (const h of hijos) e.append(h); return e; };
const botonA = (texto, a, clase = '') => { const b = crear('button', { textContent: texto, className: clase }); b.dataset.a = a; return b; };
const boton = (texto, fn, clase = 'btn chico') => { const b = crear('button', { className: clase, textContent: texto, type: 'button' }); b.onclick = fn; return b; };

/** Diálogo sencillo para elegir de una lista. Devuelve el valor elegido o null. */
function elegirDeLista(titulo, items) {
  return new Promise((res) => {
    const dlg = crear('dialog'); const f = crear('form', { method: 'dialog' });
    f.append(crear('h2', { textContent: titulo }));
    const lista = crear('div', { className: 'lista' });
    if (!items.length) lista.append(crear('p', { className: 'nota', textContent: 'No hay nada para elegir todavía.' }));
    for (const it of items) lista.append(boton(it.texto, () => { dlg.close(); res(it.valor); }, 'btn'));
    f.append(lista, crear('div', { className: 'fila' }, [crear('button', { className: 'btn', value: 'cancel', textContent: 'Cancelar' })]));
    dlg.append(f); document.body.append(dlg);
    dlg.onclose = () => { dlg.remove(); res(null); };
    dlg.showModal();
  });
}

/* =====================================================================
 * Pestaña Extras: capas encima del video y pistas de audio
 * ===================================================================== */
function dibujarExtras() {
  if (!P) return;
  const cs = $('#lista-sobre'); cs.innerHTML = '';
  if (!P.sobre.length) cs.innerHTML = '<p class="nota">Nada encima del video.</p>';
  P.sobre.forEach((z, i) => {
    const d = crear('div', { className: 'tarjeta' + (i === R.sobreSel ? ' sel' : '') }); d.dataset.i = i;
    d.innerHTML = `<div class="cab"><b></b><span>${i === R.sobreSel ? 'seleccionada: arrástrala en la vista previa' : ''}</span></div>
      <div class="dos">
        <label class="campo">Desde (s)<input data-f="start" type="number" min="0" step="0.1"></label>
        <label class="campo">Hasta (s, vacío = todo)<input data-f="end" type="number" min="0" step="0.1"></label>
        <label class="campo">Tamaño<input data-f="w" type="range" min="8" max="100"></label>
        <label class="campo">Forma<select data-f="forma"><option value="redondeado">Redondeada</option><option value="recto">Recta</option><option value="circulo">Círculo</option><option value="completo">B-roll (pantalla completa)</option></select></label>
        ${z.tipo === 'clip' ? '<label class="campo">Volumen<input data-f="vol" type="range" min="0" max="100"></label>' : ''}
        <label class="campo">Borde blanco<select data-f="borde"><option value="">No</option><option value="1">Sí</option></select></label>
      </div>
      <div class="acciones"><button data-a="sel">Mover</button><button data-a="del" class="peligro">Quitar</button></div>`;
    $('b', d).textContent = z.tipo === 'clip' ? `🎬 ${R.clips.get(z.ref)?.nombre || 'Clip'}` : '🖼 Imagen';
    for (const el of $$('[data-f]', d)) el.value = el.dataset.f === 'borde' ? (z.borde ? '1' : '') : (z[el.dataset.f] ?? '');
    cs.append(d);
  });
  const cp = $('#lista-pistas'); cp.innerHTML = '';
  if (!P.pistas.length) cp.innerHTML = '<p class="nota">Sin pistas extra.</p>';
  P.pistas.forEach((pz, i) => {
    const d = crear('div', { className: 'tarjeta' }); d.dataset.i = i;
    d.innerHTML = `<div class="cab"><b></b><span>${pz.tipo === 'sfx' ? 'efecto' : 'audio'}</span></div>
      <div class="dos">
        <label class="campo">Empieza en el video (s)<input data-f="start" type="number" min="0" step="0.05"></label>
        ${pz.tipo === 'sfx' ? '' : '<label class="campo">Desde su segundo<input data-f="desde" type="number" min="0" step="0.1"></label>'}
        <label class="campo">Volumen<input data-f="vol" type="range" min="0" max="150"></label>
      </div>
      <div class="acciones"><button data-a="aqui">Poner aquí (${fmt(R.t)} s)</button><button data-a="oir">▶</button><button data-a="del" class="peligro">Quitar</button></div>`;
    $('b', d).textContent = (pz.tipo === 'sfx' ? '✦ ' : '♪ ') + pz.nombre;
    for (const el of $$('[data-f]', d)) el.value = pz[el.dataset.f] ?? '';
    cp.append(d);
  });
}
$('#lista-sobre').addEventListener('input', async (e) => {
  const f = e.target.dataset.f; if (!f) return; const z = P.sobre[+e.target.closest('.tarjeta').dataset.i]; if (!z) return;
  const v = e.target.value;
  if (f === 'borde') z.borde = v === '1'; else if (f === 'forma') z.forma = v; else if (f === 'end') z.end = v === '' ? null : parseFloat(v); else z[f] = parseFloat(v) || 0;
  guardarProyecto(); if (!R.playing) await irA(R.t);
});
$('#lista-sobre').addEventListener('click', async (e) => {
  const a = e.target.dataset.a; if (!a) return; const i = +e.target.closest('.tarjeta').dataset.i;
  if (a === 'sel') R.sobreSel = i;
  if (a === 'del') { P.sobre.splice(i, 1); R.sobreSel = -1; await prepararSobre(); }
  dibujarExtras(); guardarProyecto();
});
async function anadirSobre(z) {
  P.sobre.push({ id: nuevoId('o'), x: 55, y: 8, w: 38, start: +R.t.toFixed(2), end: null, vol: 0, forma: 'redondeado', borde: true, desde: 0, ...z });
  R.sobreSel = P.sobre.length - 1; await prepararSobre(); await irA(R.t); dibujarExtras(); guardarProyecto();
}
$('#btn-sobre-clip').onclick = async () => {
  const r = await elegirClips({ titulo: 'Clip para poner encima' }); if (!r) return;
  pausar(); await anadirSobre({ tipo: 'clip', ref: r[0] });
};
$('#f-sobre-img').onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const id = nuevoId('m'); await DB.poner('medios', { id, nombre: f.name, blob: f, fecha: ahora() });
  pausar(); await anadirSobre({ tipo: 'img', ref: id, w: 30 });
};
$('#lista-pistas').addEventListener('input', (e) => {
  const f = e.target.dataset.f; if (!f) return; const pz = P.pistas[+e.target.closest('.tarjeta').dataset.i]; if (!pz) return;
  pz[f] = Math.max(0, parseFloat(e.target.value) || 0); guardarProyecto();
});
let fuentePrueba = null;
$('#lista-pistas').addEventListener('click', async (e) => {
  const a = e.target.dataset.a; if (!a) return; const i = +e.target.closest('.tarjeta').dataset.i, pz = P.pistas[i];
  if (a === 'del') { P.pistas.splice(i, 1); R.pistasBuf.delete(pz.id); }
  if (a === 'aqui') pz.start = +R.t.toFixed(2);
  if (a === 'oir') {
    try { fuentePrueba?.stop(); } catch (er) { /* nada */ }
    const buf = R.pistasBuf.get(pz.id); if (!buf) return; asegurarAudio();
    fuentePrueba = actx.createBufferSource(); fuentePrueba.buffer = buf; const g = actx.createGain(); g.gain.value = (pz.vol ?? 100) / 100;
    fuentePrueba.connect(g); g.connect(actx.destination); fuentePrueba.start(0, pz.desde || 0, 6); return;
  }
  dibujarExtras(); guardarProyecto();
});
async function anadirPista(pz) {
  P.pistas.push({ id: nuevoId('a'), start: +R.t.toFixed(2), desde: 0, vol: 90, ...pz });
  await prepararPistas(); dibujarExtras(); guardarProyecto();
}
$('#btn-add-sfx').onclick = () => { const t = $('#sfx-tipo').value; anadirPista({ tipo: 'sfx', ref: t, nombre: SFX[t] }); };
$('#btn-sfx-cortes').onclick = async () => {
  if (!P?.segs.length) return; calcular();
  const t = $('#sfx-tipo').value, ante = t === 'whoosh' ? 0.35 : t === 'subida' ? 2.0 : 0;
  for (let i = 1; i < P.segs.length; i++) P.pistas.push({ id: nuevoId('a'), tipo: 'sfx', ref: t, nombre: SFX[t], start: +Math.max(0, R.starts[i] - ante).toFixed(2), desde: 0, vol: 80 });
  await prepararPistas(); dibujarExtras(); guardarProyecto();
};
$('#btn-add-pista').onclick = async () => {
  const cs = (await DB.todos('canciones')).sort((a, b) => b.fecha - a.fecha);
  const id = await elegirDeLista('Canción o audio de la biblioteca', cs.map((c) => ({ texto: `♪ ${c.nombre}`, valor: c.id }))); if (!id) return;
  anadirPista({ tipo: 'cancion', ref: id, nombre: cs.find((c) => c.id === id)?.nombre || 'Audio' });
};
let grabadora = null;
$('#btn-grabar-voz').onclick = async () => {
  const est = (t) => { $('#estado-voz').textContent = t; }, b = $('#btn-grabar-voz');
  if (grabadora) { grabadora.stop(); return; }
  if (!P?.segs.length) { est('Primero añade clips al video.'); return; }
  let micro;
  try { micro = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { est('Sin permiso para el micrófono.'); return; }
  const inicio = R.t; const trozos = [];
  grabadora = new MediaRecorder(micro); grabadora.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); };
  grabadora.onstop = async () => {
    micro.getTracks().forEach((t) => t.stop()); pausar(); bus.gain.value = 1; grabadora = null; b.textContent = '● Grabar voz';
    const blob = new Blob(trozos, { type: trozos[0]?.type || 'audio/mp4' });
    try {
      const dur = (await decodificar(await blob.arrayBuffer())).duration;
      const c = await guardarCancionEnLib(blob, `Voz ${new Date().toLocaleString()}`, dur, null);
      await anadirPista({ tipo: 'cancion', ref: c.id, nombre: c.nombre, start: +inicio.toFixed(2), vol: 110 });
      est(`Voz grabada (${fmt(dur)} s). También quedó en Canciones.`);
    } catch (e) { est('No se pudo leer la grabación: ' + e.message); }
  };
  asegurarAudio(); bus.gain.value = 0; // el video se ve, pero en silencio, para que el micrófono no lo capte
  grabadora.start(); b.textContent = '■ Parar'; est('Grabando… habla mientras ves el video.');
  reproducir().catch(() => {});
};

/* =====================================================================
 * Música: Audius, SoundCloud (servidor) y Openverse (licencias libres)
 * ===================================================================== */
let fuenteBusqueda = leer('ev_fuente2', 'catalogo');
function pintarFuente() {
  for (const b of $$('#fuente-busqueda button')) b.classList.toggle('activa', b.dataset.f === fuenteBusqueda);
  const enlace = fuenteBusqueda === 'enlace', q = $('#buscar-q');
  q.type = enlace ? 'url' : 'search'; q.placeholder = enlace ? 'https://… (TikTok, Instagram, SoundCloud o YouTube)' : 'Canción, artista o «sped up»…';
  $('#btn-buscar').textContent = enlace ? 'Abrir' : 'Buscar';
}
$('#fuente-busqueda').addEventListener('click', (e) => { if (!e.target.dataset.f) return; fuenteBusqueda = e.target.dataset.f; guardar('ev_fuente2', fuenteBusqueda); pintarFuente(); $('#resultados-busqueda').innerHTML = ''; });
pintarFuente();
const AUDIUS = 'https://api.audius.co/v1', APP = 'app_name=editor-videos';
const idYouTube = (u) => /(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/.exec(String(u || ''))?.[1] || '';
/** Catálogo: metadatos del conector (YouTube Data API → Deezer → iTunes). Si el conector no responde, YouTube por el servidor y luego Audius. */
async function buscarCatalogo(q) {
  const base = conexion();
  if (base) {
    try {
      const r = await fetch(`${base}/api/buscar?n=15&q=${encodeURIComponent(q)}`);
      if (r.ok) {
        const d = await r.json();
        if (d.resultados?.length) return d.resultados.map((x) => ({ titulo: x.titulo, artista: x.canal || '', dur: x.dur, miniatura: x.miniatura, fuente: x.fuente, oir: x.oir || null, url: x.url || null, yt: x.fuente === 'YouTube' && !!x.url, meta: !x.url }));
        if (d.avisos?.length) console.warn('Catálogo:', d.avisos.join(' · '));
      } // 404 = el conector todavía no tiene el buscador: se sigue con las otras fuentes
    } catch (e) { console.warn('Catálogo del conector:', e.message); }
  }
  if (servidor() || servidorCasa()) { try { const xs = await buscarMusica(q, 'youtube'); if (xs.length) return xs; } catch (e) { console.warn('YouTube por el servidor:', e.message); } }
  return buscarMusica(q, 'audius');
}
async function buscarMusica(q, fuente) {
  if (fuente === 'catalogo') return buscarCatalogo(q);
  if (fuente === 'audius') {
    const r = await fetch(`${AUDIUS}/tracks/search?query=${encodeURIComponent(q)}&${APP}`); if (!r.ok) throw new Error('Audius respondió ' + r.status);
    return ((await r.json()).data || []).filter((x) => x.is_streamable !== false).slice(0, 12).map((x) => {
      const u = `${AUDIUS}/tracks/${x.id}/stream?${APP}`;
      return { titulo: x.title, artista: x.user?.name || '', dur: x.duration, fuente: 'Audius', oir: u, miniatura: x.artwork?.['150x150'] || null, bajar: () => fetch(u).then((y) => { if (!y.ok) throw new Error('no se pudo bajar'); return y.blob(); }) };
    });
  }
  if (fuente === 'openverse') {
    const r = await fetch(`https://api.openverse.org/v1/audio/?q=${encodeURIComponent(q)}&page_size=12`); if (!r.ok) throw new Error('Openverse respondió ' + r.status + (r.status === 429 ? ' (demasiadas búsquedas, espera un minuto)' : ''));
    return ((await r.json()).results || []).filter((x) => x.url).map((x) => ({
      titulo: x.title, artista: x.creator || '', dur: x.duration ? x.duration / 1000 : null, fuente: 'Openverse',
      licencia: `CC ${String(x.license || '').toUpperCase()} ${x.license_version || ''}`.trim(), oir: x.url,
      bajar: async () => {
        try { const y = await fetch(x.url); if (y.ok) return y.blob(); } catch (e) { /* sin CORS: se intenta por el servidor */ }
        const srv = servidor(); if (!srv) throw new Error('Este archivo necesita el servidor de canciones (Ajustes).');
        const y = await fetch(`${srv}/descargar?url=${encodeURIComponent(x.url)}`); if (!y.ok) throw new Error(await y.text()); return y.blob();
      },
    }));
  }
  if (!servidor() && !servidorCasa()) throw new Error(`Para ${fuente === 'youtube' ? 'YouTube' : 'SoundCloud'}, configura el servidor de canciones en Ajustes.`);
  const r = await pedirServidores(`/buscar?fuente=${fuente === 'youtube' ? 'youtube' : 'soundcloud'}&q=${encodeURIComponent(q)}`, { youtube: fuente === 'youtube' });
  return (await r.json()).map((x) => { const yt = (x.fuente || '') === 'YouTube', id = yt && idYouTube(x.url); return { titulo: x.titulo, artista: x.autor || '', dur: x.dur, fuente: x.fuente || 'SoundCloud', oir: null, url: x.url, yt, miniatura: id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : null }; });
}
async function duracionDe(blob) { try { return (await decodificar(await blob.arrayBuffer())).duration; } catch (e) { return 0; } }
const mmss = (d) => (d ? `${Math.floor(d / 60)}:${String(Math.round(d % 60)).padStart(2, '0')}` : '');
/** Baja un enlace por el servidor mostrando el avance (barra de avance). */
async function bajarConAvance(url, alAvanzar) {
  const r = await pedirServidores(`/descargar?url=${encodeURIComponent(url)}`, { url });
  const total = +r.headers.get('content-length') || 0, lector = r.body.getReader(), trozos = []; let n = 0;
  for (;;) { const { done, value } = await lector.read(); if (done) break; trozos.push(value); n += value.length; if (total) alAvanzar(n / total); }
  const nombre = decodeURIComponent((r.headers.get('content-disposition') || '').match(/filename\*?=(?:UTF-8'')?"?([^";]+)/i)?.[1] || 'cancion.m4a');
  return { blob: new Blob(trozos, { type: r.headers.get('content-type') || 'audio/mp4' }), nombre };
}
const palabrasDe = (t) => normalizar(t).split(' ').filter((w) => w.length > 1 && !['the', 'feat', 'ft', 'official', 'video', 'audio', 'lyrics', 'letra'].includes(w));
const VERSIONES = /\b(cover|remix|sped|slowed|8d|karaoke|instrumental|nightcore|reverb|acapella|live|en vivo|mashup)\b/i;
/** Busca en SoundCloud y Audius (y en YouTube si se pide) la misma canción que un resultado: para cuando YouTube no deja bajarla
 *  o cuando el resultado del catálogo solo trae los datos (Deezer, iTunes). */
async function buscarEquivalente(x, conYouTube = false) {
  const base = limpiarTitulo(x.titulo), autor = String(x.artista || '').replace(/\s*-\s*Topic$|VEVO$/i, '').trim();
  // «Artista – Canción» ya trae el artista: el canal suele ser de letras o de fans, no se añade
  const q = !autor || /\s[-–—]\s/.test(base) || normalizar(base).includes(normalizar(autor)) ? base : `${autor} ${base}`;
  const quiere = palabrasDe(q), versionOriginal = VERSIONES.test(x.titulo);
  const hayServidor = !!(servidor() || servidorCasa());
  const fuentes = await Promise.allSettled([hayServidor ? buscarMusica(q, 'soundcloud') : Promise.resolve([]), buscarMusica(q, 'audius'), conYouTube && hayServidor ? buscarMusica(q, 'youtube') : Promise.resolve([])]);
  const cands = fuentes.flatMap((f) => f.value || []).map((c) => {
    const tiene = new Set(palabrasDe(`${c.titulo} ${c.artista}`));
    let p = quiere.length ? quiere.filter((w) => tiene.has(w)).length / quiere.length : 0;
    if (x.dur && c.dur) { const dd = Math.abs(x.dur - c.dur); p -= dd > 30 ? 0.35 : dd > 12 ? 0.15 : 0; }
    if (!versionOriginal && VERSIONES.test(c.titulo)) p -= 0.4;
    if (c.fuente === 'SoundCloud') p += 0.03; // suele tener el original
    return { ...c, puntos: p };
  }).sort((a, b) => b.puntos - a.puntos);
  return { q, cands };
}
async function bajarUno(x, avance) {
  if (x.url) return bajarConAvance(x.url, avance);
  const blob = await x.bajar(); const ext = (blob.type.split('/')[1] || 'mp3').replace('mpeg', 'mp3').split(';')[0];
  return { blob, nombre: `${x.titulo}${x.artista ? ' – ' + x.artista : ''}${x.licencia ? ' (' + x.licencia + ')' : ''}.${ext}` };
}
async function guardarResultado(x, b, barra) {
  const avance = (v) => { barra.hidden = false; barra.value = v; };
  let res, aviso = '';
  if (x.yt) { // primero directo de YouTube (el servidor usa yt-dlp con motor de JavaScript)
    b.textContent = 'Descargando…';
    try { res = await bajarConAvance(x.url, avance); } catch (err) { console.warn('YouTube directo:', err.message); }
  }
  if (x.yt && !res) { // si YouTube no deja, la misma canción desde SoundCloud o Audius
    b.textContent = 'Buscando…';
    const { q, cands } = await buscarEquivalente(x);
    const buenos = cands.filter((c) => c.puntos >= 0.6).slice(0, 5); const fallos = [];
    b.textContent = 'Descargando…';
    for (const c of buenos) {
      try { res = await bajarUno(c, avance); aviso = ` YouTube no la dejó bajar ahora: es la misma canción desde ${c.fuente} («${c.titulo}${c.artista ? ' – ' + c.artista : ''}»).`; break; }
      catch (e) { fallos.push(e.message); }
    }
    if (!res) {
      const e = new Error(`YouTube no la dejó bajar ahora, y no pude bajar «${q}» igual de SoundCloud ni Audius${fallos.some((f) => /DRM/i.test(f)) ? ' (la copia de SoundCloud está protegida)' : ''}. Abajo tienes lo más parecido.`);
      e.cands = cands.slice(0, 6); throw e;
    }
  } else if (x.meta && !res) { // del catálogo solo vienen los datos: se busca el audio completo donde se pueda bajar
    b.textContent = 'Buscando el audio…';
    const { q, cands } = await buscarEquivalente(x, true);
    const buenos = cands.filter((c) => c.puntos >= 0.6).slice(0, 5); const fallos = [];
    b.textContent = 'Descargando…';
    for (const c of buenos) {
      try { res = await bajarUno(c, avance); aviso = ` Audio desde ${c.fuente} («${c.titulo}${c.artista ? ' – ' + c.artista : ''}»).`; break; }
      catch (e) { fallos.push(e.message); }
    }
    if (!res) {
      const e = new Error(`no encontré «${q}» completa para bajar${buenos.length ? '' : ' (ningún resultado se parece lo suficiente)'}${(servidor() || servidorCasa()) ? '' : '. Con el servidor de canciones (Ajustes) también se busca en YouTube y SoundCloud'}. Abajo tienes lo más parecido.`);
      e.cands = cands.slice(0, 6); throw e;
    }
  } else if (!res) { b.textContent = 'Descargando…'; res = await bajarUno(x, avance); }
  avance(1);
  const c = await guardarCancionEnLib(res.blob, res.nombre, await duracionDe(res.blob), null); dibujarCanciones();
  abrirEnDrop(c.id); // lista para marcarle el drop en la forma de onda
  return 'Canción guardada y abierta en Drop Editor.' + aviso;
}
function pintarResultados(cont, xs, conFuente = true) {
  for (const x of xs) {
    const fila = crear('div', { className: 'resultado' });
    if (x.miniatura) fila.append(crear('img', { className: 'res-mini', src: x.miniatura, alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' }));
    const info = crear('div', { className: 'res-texto' });
    info.append(crear('b', { textContent: x.titulo }), crear('small', { textContent: [x.artista, mmss(x.dur), x.licencia, conFuente ? x.fuente : ''].filter(Boolean).join(' · ') }));
    const barra = crear('progress', { max: 1, value: 0, hidden: true });
    const nota = crear('p', { className: 'nota', hidden: true });
    info.append(barra, nota);
    const acciones = crear('div', { className: 'fila' });
    if (x.oir) acciones.append(boton('▶', () => { const a = $('#aud-prev'); if (a.src === x.oir && !a.paused) { a.pause(); return; } a.src = x.oir; a.play().catch(() => {}); }));
    else if (x.yt) acciones.append(boton('▶', () => window.open(x.url, '_blank', 'noopener')));
    acciones.append(boton('Guardar', async (e) => {
      const b = e.target; b.disabled = true; nota.hidden = true;
      try { const t = await guardarResultado(x, b, barra); b.textContent = 'Guardada ✓'; nota.textContent = t; nota.hidden = false; }
      catch (err) {
        b.disabled = false; b.textContent = 'Reintentar'; barra.hidden = true; nota.textContent = 'No se pudo: ' + err.message; nota.hidden = false;
        if (err.cands?.length) { const sub = crear('div', { className: 'lista sub-resultados' }); pintarResultados(sub, err.cands); info.append(sub); }
      }
    }, 'btn chico primario'));
    fila.append(info, acciones); cont.append(fila);
  }
}

/* ---------- YouTube: no se baja su audio (lo bloquea); se lee el título y se busca la misma canción en otro sitio ---------- */
const esYouTube = (u) => /^(https?:\/\/)?((www|m|music)\.)?(youtube\.com|youtu\.be)\//i.test(u.trim());
function limpiarTitulo(t) {
  return String(t || '')
    .replace(/[\(\[][^\)\]]*(official|oficial|video|v[ií]deo|lyric|letra|audio|remaster|4k|hd|visuali[sz]er|en vivo|live|mv|clip)[^\)\]]*[\)\]]/gi, ' ')
    .replace(/\b(official (music )?video|video oficial|lyrics?|letra|audio oficial|official audio|hd|4k)\b/gi, ' ')
    .replace(/[|•]+.*$/, ' ').replace(/#\S+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}
async function buscarDesdeYouTube(u) {
  const cont = $('#resultados-busqueda'), aviso = (t) => { cont.innerHTML = ''; cont.append(crear('p', { className: 'nota', textContent: t })); };
  aviso('Leyendo el título del video de YouTube…');
  let titulo, autor;
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(u.trim())}`);
    if (!r.ok) throw new Error(r.status === 404 || r.status === 401 ? 'el video es privado o no existe' : 'YouTube respondió ' + r.status);
    const d = await r.json(); titulo = limpiarTitulo(d.title); autor = String(d.author_name || '').replace(/\s*-\s*Topic$/i, '').replace(/VEVO$/i, '').trim();
  } catch (err) { aviso('No pude leer el video: ' + err.message); return; }
  const q = titulo.toLowerCase().includes(autor.toLowerCase()) || !autor ? titulo : `${autor} ${titulo}`;
  $('#buscar-q').value = q; mostrar('canciones'); cont.innerHTML = '';
  cont.append(crear('p', { className: 'nota', textContent: servidor() || servidorCasa() ? 'Toca «Guardar» para bajarla de YouTube. Si YouTube no deja en ese momento, la app busca la misma canción en SoundCloud o Audius.' : 'Para bajar canciones de YouTube, configura el servidor de canciones en Ajustes.' }));
  pintarResultados(cont, [{ titulo, artista: autor, url: u.trim(), fuente: 'YouTube', yt: true }], true);
}
$('#btn-url-cancion').onclick = () => {
  const u = $('#url-cancion').value.trim(); if (!u) return;
  if (esYouTube(u)) buscarDesdeYouTube(u); else traerCancion(u);
};

$('#btn-buscar').onclick = async () => {
  const q = $('#buscar-q').value.trim(), cont = $('#resultados-busqueda'); if (!q) return;
  if (fuenteBusqueda === 'enlace' || /^https?:\/\//i.test(q)) {
    if (!/^https?:\/\//i.test(q)) { cont.innerHTML = '<p class="nota">Pega un enlace que empiece por http.</p>'; return; }
    if (esYouTube(q)) { buscarDesdeYouTube(q); return; }
    cont.innerHTML = ''; traerCancion(q); return;
  }
  const nombreF = { catalogo: 'el catálogo', youtube: 'YouTube', audius: 'Audius', soundcloud: 'SoundCloud', openverse: 'música libre' }[fuenteBusqueda] || 'YouTube';
  cont.innerHTML = `<p class="nota">Buscando en ${nombreF}…${['youtube', 'soundcloud'].includes(fuenteBusqueda) ? ' (si el servidor dormía, tarda ~1 min)' : ''}</p>`;
  try {
    const xs = await buscarMusica(q, fuenteBusqueda); cont.innerHTML = xs.length ? '' : '<p class="nota">Sin resultados.</p>';
    if (fuenteBusqueda === 'youtube' && xs.length) cont.append(crear('p', { className: 'nota', textContent: 'Al tocar Guardar, la app baja la canción de YouTube. Si YouTube no deja en ese momento, busca la misma canción en SoundCloud o Audius.' }));
    pintarResultados(cont, xs, false);
  } catch (err) { cont.innerHTML = ''; cont.append(crear('p', { className: 'nota', textContent: 'No se pudo buscar: ' + err.message })); }
};
$('#buscar-q').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#btn-buscar').click(); });

/* =====================================================================
 * Detectar canción (letra con Whisper + verificación en lrclib, en el conector)
 * ===================================================================== */
async function audioParaDetectar(blob, posicion = 0.3, largo = 18) {
  const buf = await decodificar(await blob.arrayBuffer());
  const l = Math.min(largo, buf.duration), desde = Math.max(0, Math.min(buf.duration - l, buf.duration * posicion));
  const sr = 16000, oac = new OfflineAudioContext(1, Math.ceil(l * sr), sr);
  const s = oac.createBufferSource(); s.buffer = buf; s.connect(oac.destination); s.start(0, desde, l);
  return aBase64(bufferAWav(await oac.startRendering()));
}
async function detectarCancionDe(blob, alAvisar = () => {}) {
  const base = conexion(); if (!base) throw new Error('Pega la «Conexión con Claude» en Ajustes: la detección usa la IA del conector.');
  let ultimo = null;
  for (const pos of [0.35, 0.65, 0.05]) {
    alAvisar(`Escuchando un pedazo (${Math.round(pos * 100)} %)…`);
    const r = await fetch(`${base}/api/detectar`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ audio: await audioParaDetectar(blob, pos) }) });
    const d = await r.json().catch(() => ({ error: 'respuesta rara' })); if (!r.ok) throw new Error(d.error || r.status);
    ultimo = d; if (d.candidatos?.some((c) => c.verificada)) return d;
  }
  return ultimo;
}
function pintarCandidatos(cont, d) {
  cont.innerHTML = '';
  if (d.letra) cont.append(crear('p', { className: 'nota', textContent: `Se oye: «${d.letra.slice(0, 160)}${d.letra.length > 160 ? '…' : ''}»` }));
  if (!d.candidatos?.length) { cont.append(crear('p', { className: 'nota', textContent: d.aviso || 'No la reconocí. Si es instrumental, prueba buscarla por su nombre o pega el enlace del sonido.' })); return; }
  for (const c of d.candidatos) {
    const fila = crear('div', { className: 'resultado' });
    const artista = [...new Set(String(c.artista || '').split(/\s*,\s*/).filter(Boolean))].join(', ');
    fila.append(crear('span', { textContent: `${c.verificada ? '✔' : '¿?'} ${c.titulo}${artista ? ' – ' + artista : ''}${c.coincidencia ? ` · letra ${c.coincidencia} %` : ''}${c.fuente ? ' · ' + c.fuente : ''}` }));
    fila.append(boton('Buscar', () => { $('#buscar-q').value = `${c.titulo} ${artista}`.trim(); mostrar('canciones'); $('#btn-buscar').click(); }));
    cont.append(fila);
  }
}
$('#f-detectar').onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const cont = $('#detectar-res'); const aviso = (t) => { cont.innerHTML = ''; cont.append(crear('p', { className: 'nota', textContent: t })); };
  try { pintarCandidatos(cont, await detectarCancionDe(f, aviso)); } catch (err) { aviso('No se pudo detectar: ' + err.message); }
};

/* =====================================================================
 * Rayos X: cortes (en el teléfono), textos (IA de visión) y canción
 * ===================================================================== */
const RX = { blob: null, nombre: '', clipId: null, dur: 0, partes: [], textos: [], cancion: null, url: null };
function dibujarRayos() {
  if (!conexion()) $('#rx-estado').textContent = 'Los cortes se detectan en el teléfono. Para leer textos y reconocer la canción, pega la «Conexión con Claude» en Ajustes.';
}
async function cuadroComo(v, t, w, h, calidad = 0.75) {
  await buscarEl(v, t);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d');
  const s = Math.max(w / v.videoWidth, h / v.videoHeight), dw = v.videoWidth * s, dh = v.videoHeight * s;
  k.fillStyle = '#000'; k.fillRect(0, 0, w, h); k.drawImage(v, (w - dw) / 2, (h - dh) / 2, dw, dh);
  return c.toDataURL('image/jpeg', calidad);
}
/** Busca los cortes comparando cuadros pequeños (brillo y colores). Devuelve los segundos donde cambia la escena. */
async function detectarCortes(v, dur, sens, alProgresar) {
  const paso = dur <= 60 ? 0.2 : dur <= 180 ? 0.4 : dur / 450;
  const c = document.createElement('canvas'); c.width = 36; c.height = 64; const k = c.getContext('2d', { willReadFrequently: true });
  const N = 36 * 64, difs = [], tiempos = []; let prevL = null, prevH = null;
  for (let t = 0; t < dur - 0.05; t += paso) {
    await buscarEl(v, t); k.drawImage(v, 0, 0, 36, 64);
    const d = k.getImageData(0, 0, 36, 64).data, L = new Float32Array(N), Hh = new Float32Array(48);
    for (let i = 0; i < N; i++) {
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; L[i] = 0.299 * r + 0.587 * g + 0.114 * b;
      Hh[r >> 4]++; Hh[16 + (g >> 4)]++; Hh[32 + (b >> 4)]++;
    }
    if (prevL) {
      let mad = 0; for (let i = 0; i < N; i++) mad += Math.abs(L[i] - prevL[i]); mad /= N;
      let hd = 0; for (let i = 0; i < 48; i++) hd += Math.abs(Hh[i] - prevH[i]); hd = hd / (6 * N) * 100;
      difs.push(0.6 * mad + 0.4 * hd); tiempos.push(t);
    }
    prevL = L; prevH = Hh; alProgresar(t / dur);
  }
  const ord = [...difs].sort((a, b) => a - b), med = ord[Math.floor(ord.length / 2)] || 0;
  const umbral = Math.max(6 + (10 - sens) * 2.2, med * (2 + (10 - sens) * 0.5));
  const cortes = []; let ultimo = 0;
  for (let i = 0; i < difs.length; i++) {
    const pico = difs[i] >= (difs[i - 1] ?? 0) && difs[i] >= (difs[i + 1] ?? 0);
    const t = tiempos[i] - paso / 2;
    if (difs[i] > umbral && pico && t - ultimo >= 0.5 && dur - t >= 0.4) { cortes.push(tiempos[i]); ultimo = t; }
  }
  // afinar cada corte: búsqueda binaria entre el cuadro anterior y el siguiente (hasta ~1 cuadro)
  const firma = async (t) => { await buscarEl(v, t); k.drawImage(v, 0, 0, 36, 64); return k.getImageData(0, 0, 36, 64).data; };
  const dist = (x, y) => { let s = 0; for (let i = 0; i < x.length; i += 4) s += Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]); return s; };
  const finos = [];
  for (const t of cortes) {
    let a = Math.max(0, t - paso), bb = t; const fa = await firma(a), fb = await firma(bb);
    while (bb - a > 0.04) { const m = (a + bb) / 2, fm = await firma(m); if (dist(fm, fa) < dist(fm, fb)) a = m; else bb = m; }
    finos.push(+bb.toFixed(2));
  }
  return finos;
}
function adivinarParte(i, n, a, dur) {
  if (n === 1) return 'cuerpo';
  if (i === 0) return 'gancho';
  if (i === n - 1 || (n >= 4 && a >= dur * 0.65)) return 'showcase';
  return 'cuerpo';
}
const normalizar = (t) => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
async function analizarRayos(blob, nombre, clipId = null) {
  const est = (t) => { $('#rx-estado').textContent = t; }, prog = $('#rx-prog');
  if (blob !== RX.blob) RX.id = null; // otro video: entrada nueva en el historial
  Object.assign(RX, { blob, nombre, clipId, partes: [], textos: [], cancion: null });
  if (RX.url) URL.revokeObjectURL(RX.url); RX.url = URL.createObjectURL(blob);
  $('#rx-res').hidden = true; prog.hidden = false; prog.value = 0;
  const v = $('#vid-tmp'); v.muted = true; v.src = RX.url; v.load(); await esperarEvento(v, 'loadedmetadata', 10000);
  const dur = RX.dur = v.duration; if (!dur || !Number.isFinite(dur)) { est('No se pudo leer el video.'); prog.hidden = true; return; }
  try {
    est('1/3 Buscando los cortes…');
    const cortes = await detectarCortes(v, dur, +$('#rx-sens').value, (x) => { prog.value = x * 0.6; });
    const bordes = [0, ...cortes, dur];
    for (let i = 0; i < bordes.length - 1; i++) RX.partes.push({ a: bordes[i], b: bordes[i + 1], parte: adivinarParte(i, bordes.length - 1, bordes[i], dur) });
    for (const p of RX.partes) p.mini = await cuadroComo(v, (p.a + p.b) / 2, 90, 160, 0.6);
    const base = conexion();
    if (base) {
      est('2/3 Leyendo los textos…');
      // un cuadro por parte (hasta 12); si hay más partes, 12 cuadros repartidos en el video
      const muestras = RX.partes.length <= 12 ? RX.partes.map((p) => ({ t: (p.a + p.b) / 2, a: p.a, b: p.b }))
        : [...Array(12).keys()].map((i) => ({ t: dur * (i + 0.5) / 12, a: dur * i / 12, b: dur * (i + 1) / 12 }));
      const imagenes = []; for (const m of muestras) imagenes.push(await cuadroComo(v, m.t, 360, 640));
      prog.value = 0.7;
      try {
        const r = await fetch(`${base}/api/ocr`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ imagenes }) });
        const d = await r.json(); if (!r.ok) throw new Error(d.error || r.status);
        const abiertos = new Map();
        muestras.forEach((m, i) => {
          const vistos = new Set();
          for (const x of Array.isArray(d.cuadros?.[i]) ? d.cuadros[i] : []) {
            const k = normalizar(x.texto); if (!k || vistos.has(k)) continue; vistos.add(k);
            const ab = abiertos.get(k);
            if (ab && Math.abs(ab.end - m.a) < 0.05) ab.end = +m.b.toFixed(2);
            else { const capa = { kind: x.tipo === 'comentario' ? 'comentario' : 'texto', text: x.texto, start: +m.a.toFixed(2), end: +m.b.toFixed(2), y: Math.round(x.y) }; RX.textos.push(capa); abiertos.set(k, capa); }
          }
        });
      } catch (err) { est('No se pudieron leer los textos: ' + err.message); }
      est('3/3 Escuchando la canción…'); prog.value = 0.85;
      try { RX.cancion = await detectarCancionDe(blob, (t) => est('3/3 ' + t)); } catch (err) { RX.cancion = { candidatos: [], aviso: 'No se pudo: ' + err.message }; }
    }
    prog.value = 1;
    $('#rx-video').src = RX.url; pintarRayos(); $('#rx-res').hidden = false;
    guardarAnalisis().catch(() => {});
    est(`Listo: ${RX.partes.length} ${RX.partes.length === 1 ? "parte" : "partes"}, ${RX.textos.length} ${RX.textos.length === 1 ? "texto" : "textos"}${RX.cancion?.candidatos?.length ? ', canción encontrada' : ''}. Revisa y corrige lo que haga falta.`);
  } catch (err) { est('Falló el análisis: ' + err.message); } finally { prog.hidden = true; v.removeAttribute('src'); v.load(); }
}
/* Historial de análisis (listar y borrar): los últimos 10, con su video, para volver a ellos sin bajarlos otra vez. */
const MAX_ANALISIS = 10;
async function guardarAnalisis() {
  const id = RX.id || nuevoId('x'); RX.id = id;
  await DB.poner('rayos', { id, nombre: RX.nombre, fecha: ahora(), dur: RX.dur, clipId: RX.clipId, partes: RX.partes, textos: RX.textos, cancion: RX.cancion, mini: RX.partes[0]?.mini || null, blob: RX.blob });
  const xs = (await DB.todos('rayos')).sort((a, b) => b.fecha - a.fecha);
  for (const x of xs.slice(MAX_ANALISIS)) await DB.quitar('rayos', x.id);
  dibujarHistorialRayos();
}
async function dibujarHistorialRayos() {
  const cont = $('#rx-historial'); if (!cont) return;
  const xs = (await DB.todos('rayos')).sort((a, b) => b.fecha - a.fecha);
  $('#rx-historial-caja').hidden = !xs.length; cont.innerHTML = '';
  for (const x of xs) {
    const d = crear('div', { className: 'tarjeta fila-analisis' }); d.dataset.id = x.id;
    if (x.mini) d.append(crear('img', { src: x.mini, alt: '' }));
    const tx = crear('div', { className: 'res-texto' });
    tx.append(crear('b', { textContent: x.nombre }), crear('small', { textContent: `${new Date(x.fecha).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' })} · ${x.partes.length} partes · ${x.textos.length} textos` }));
    const ac = crear('div', { className: 'acciones' }); ac.append(botonA('Abrir', 'abrir'), botonA('Borrar', 'borrar', 'peligro'));
    d.append(tx, ac); cont.append(d);
  }
}
$('#rx-historial').addEventListener('click', async (e) => {
  const a = e.target.dataset.a; if (!a) return; const id = e.target.closest('.tarjeta').dataset.id;
  if (a === 'borrar') { if (confirm('¿Borrar este análisis del historial?')) { await DB.quitar('rayos', id); dibujarHistorialRayos(); } return; }
  const x = await DB.uno('rayos', id); if (!x) return;
  if (RX.url) URL.revokeObjectURL(RX.url);
  Object.assign(RX, { id: x.id, blob: x.blob, nombre: x.nombre, clipId: x.clipId, dur: x.dur, partes: x.partes, textos: x.textos, cancion: x.cancion, url: URL.createObjectURL(x.blob) });
  $('#rx-video').src = RX.url; pintarRayos(); $('#rx-res').hidden = false;
  $('#rx-estado').textContent = `Análisis guardado de «${x.nombre}».`; $('#rx-res').scrollIntoView({ behavior: 'smooth' });
});
dibujarHistorialRayos();
function pintarRayos() {
  const cp = $('#rx-partes'); cp.innerHTML = '';
  RX.partes.forEach((p, i) => {
    const d = crear('div', { className: 'tarjeta fila-rx' }); d.dataset.i = i;
    d.innerHTML = `<img alt="" src="${p.mini}"><div><b>Parte ${i + 1}</b> · ${fmt(p.a)}–${fmt(p.b)} s (${fmt(p.b - p.a)} s)
      <select data-f="parte"><option value="gancho">Gancho</option><option value="cuerpo">Cuerpo</option><option value="showcase">Showcase</option></select>
      <div class="acciones"><button data-a="ver">Ver</button><button data-a="lib">A la biblioteca…</button>${i > 0 ? '<button data-a="unir">Unir con la anterior</button>' : ''}</div></div>`;
    $('select', d).value = p.parte; d.classList.add(p.parte); cp.append(d);
  });
  const ct = $('#rx-textos'); ct.innerHTML = '';
  if (!RX.textos.length) ct.innerHTML = `<p class="nota">${conexion() ? 'No se encontraron textos.' : 'Para leer los textos, pega la «Conexión con Claude» en Ajustes.'}</p>`;
  RX.textos.forEach((L, i) => {
    const d = crear('div', { className: 'tarjeta' }); d.dataset.i = i;
    d.innerHTML = `<div class="cab"><b>${L.kind === 'comentario' ? '💬 Comentario' : '🔤 Texto'}</b><button data-a="del" class="peligro chico">Quitar</button></div>
      <textarea data-f="text" rows="2"></textarea>
      <div class="dos"><label class="campo">Aparece (s)<input data-f="start" type="number" step="0.1"></label><label class="campo">Desaparece (s)<input data-f="end" type="number" step="0.1"></label></div>`;
    for (const el of $$('[data-f]', d)) el.value = L[el.dataset.f]; ct.append(d);
  });
  const cc = $('#rx-cancion');
  if (RX.cancion) pintarCandidatos(cc, RX.cancion); else { cc.innerHTML = ''; cc.append(crear('p', { className: 'nota', textContent: conexion() ? 'Sin datos de la canción.' : 'Para reconocer la canción, pega la «Conexión con Claude» en Ajustes.' })); }
}
$('#rx-partes').addEventListener('change', (e) => { const i = +e.target.closest('.tarjeta').dataset.i; RX.partes[i].parte = e.target.value; pintarRayos(); });
$('#rx-partes').addEventListener('click', (e) => {
  const a = e.target.dataset.a; if (!a) return; const i = +e.target.closest('.tarjeta').dataset.i;
  if (a === 'ver') { const v = $('#rx-video'); v.currentTime = RX.partes[i].a; v.play().catch(() => {}); return; }
  if (a === 'unir') { RX.partes[i - 1].b = RX.partes[i].b; RX.partes.splice(i, 1); pintarRayos(); }
  if (a === 'lib') corteABiblioteca(i, e.target);
});
$('#rx-textos').addEventListener('input', (e) => {
  const f = e.target.dataset.f; if (!f) return; const L = RX.textos[+e.target.closest('.tarjeta').dataset.i];
  L[f] = f === 'text' ? e.target.value : parseFloat(e.target.value) || 0;
});
$('#rx-textos').addEventListener('click', (e) => { if (e.target.dataset.a === 'del') { RX.textos.splice(+e.target.closest('.tarjeta').dataset.i, 1); pintarRayos(); } });
/** «A la biblioteca…»: guarda un corte como clip suelto. Es el mismo video con su inicio y su fin, sin recomprimir. */
async function corteABiblioteca(i, b) {
  const p = RX.partes[i]; if (!p) return;
  const lista = carpetas(), carpeta = prompt(`¿En qué carpeta lo guardo?\n(${lista.join(', ')})`, lista.includes('Rayos X') ? 'Rayos X' : 'Rayos X'); if (!carpeta) return;
  if (!lista.includes(carpeta.trim())) guardar('ev_carpetas', [...lista, carpeta.trim()]);
  const base = (RX.nombre || 'video').replace(/\.[^.]+$/, '');
  await DB.poner('clips', { id: nuevoId('c'), nombre: `${base} · corte ${i + 1} (${NOMBRE_PARTE[p.parte] || p.parte}).mp4`, carpeta: carpeta.trim(), tipo: RX.blob.type || 'video/mp4', tam: RX.blob.size,
    dur: +(p.b - p.a).toFixed(2), durFuente: RX.dur, ini: +p.a.toFixed(2), fin: +p.b.toFixed(2), mini: p.mini, fecha: ahora(), blob: RX.blob });
  b.textContent = 'En la biblioteca ✓'; b.disabled = true;
}
const NOTAS_CORTES = { 3: 'Solo cambios de plano claros.', 5: 'Lo habitual en un video de producto.', 8: 'También transiciones suaves y zooms.' };
$('#rx-cortes').addEventListener('click', (e) => {
  const v = e.target.dataset.s; if (!v) return; $('#rx-sens').value = v;
  for (const x of $$('#rx-cortes button')) x.classList.toggle('activa', x === e.target);
  $('#rx-cortes-nota').textContent = NOTAS_CORTES[v] + (RX.blob ? ' Toca «Volver a analizar» para aplicarlo (el video no se baja otra vez).' : '');
});
$('#btn-rx-otra').onclick = () => { if (RX.blob) analizarRayos(RX.blob, RX.nombre, RX.clipId); };
/** Analizar por enlace (TikTok, Instagram…): el servidor baja el video. */
$('#btn-rx-enlace').onclick = async () => {
  const u = $('#rx-enlace').value.trim(), est = (t) => { $('#rx-estado').textContent = t; }, pr = $('#rx-prog');
  if (!/^https?:\/\//i.test(u)) { est('Pega un enlace que empiece por http.'); return; }
  if (!servidor() && !servidorCasa()) { est('Para analizar por enlace, configura el servidor de canciones en Ajustes. También puedes elegir el video del teléfono.'); return; }
  const b = $('#btn-rx-enlace'); b.disabled = true; pr.hidden = false; pr.value = 0; $('#rx-res').hidden = true;
  est('Descargando el video… (si el servidor dormía, tarda ~1 minuto; casi todo el análisis es descargar)');
  try {
    const r = await pedirServidores(`/descargar?tipo=video&url=${encodeURIComponent(u)}`, { url: u });
    const total = +r.headers.get('content-length') || 0, lector = r.body.getReader(), trozos = []; let n = 0;
    for (;;) { const { done, value } = await lector.read(); if (done) break; trozos.push(value); n += value.length; if (total) pr.value = n / total; }
    const nombre = decodeURIComponent((r.headers.get('content-disposition') || '').match(/filename\*?=(?:UTF-8'')?"?([^";]+)/i)?.[1] || 'viral.mp4');
    await analizarRayos(new Blob(trozos, { type: 'video/mp4' }), nombre);
  } catch (err) { est(esYouTube(u) && /bot|sign in|player response/i.test(err.message) ? `YouTube no dejó bajar este video ahora (y no se salta ese bloqueo). ${servidorCasa() ? '' : 'Con un «servidor de casa» (Ajustes) sí se puede. '}También puedes guardarlo en tu teléfono y elegirlo con «Elegir video del teléfono».` : 'No se pudo bajar el video: ' + err.message); pr.hidden = true; }
  finally { b.disabled = false; }
};
$('#rx-enlace').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#btn-rx-enlace').click(); });
$('#f-rayos').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) analizarRayos(f, f.name); };
$('#btn-rayos-clip').onclick = async () => {
  const r = await elegirClips({ titulo: 'Video para Rayos X' }); if (!r) return;
  const c = await DB.uno('clips', r[0]); if (c) analizarRayos(c.blob, c.nombre, c.id);
};
const capasRayos = () => RX.textos.filter((L) => L.text.trim()).map((L) => ({ ...nuevaCapa(L.kind), text: L.text.trim(), start: L.start, end: L.end, y: clamp(L.y, 8, 92), size: L.kind === 'comentario' ? 44 : 58 }));
$('#btn-rx-molde').onclick = () => {
  if (!RX.partes.length) return;
  const nombre = prompt('Nombre del molde:', 'Rayos X · ' + RX.nombre.replace(/\.[^.]+$/, '')); if (!nombre) return;
  const m = {
    id: nuevoId('m'), name: nombre, dur: +RX.dur.toFixed(2), fit: 'cover', origVol: 0, actualizado: ahora(),
    music: { vol: 80, start: 0, delay: 0, libId: null },
    texts: capasRayos().map(({ id: _, ...r }) => r), tapas: [],
    estructura: RX.partes.map((p) => ({ parte: p.parte, dur: +(p.b - p.a).toFixed(2), vel: 1, zoom: 1, vol: 100 })),
  };
  guardar('ev_moldes', [...leerMoldes(), m]); sincronizarPronto();
  $('#rx-estado').textContent = `Molde «${nombre}» guardado. Úsalo con «Usar molde» en Inicio para hacer videos con tus clips.`;
};
$('#btn-rx-proyecto').onclick = async () => {
  if (!RX.partes.length) return;
  let id = RX.clipId;
  if (!id) {
    if (!carpetas().includes('Rayos X')) guardar('ev_carpetas', [...carpetas(), 'Rayos X']);
    [id] = await importarClips([new File([RX.blob], RX.nombre || 'video.mp4', { type: RX.blob.type || 'video/mp4' })], 'Rayos X'); RX.clipId = id;
  }
  const pools = { gancho: [], cuerpo: [], showcase: [] };
  const segs = RX.partes.map((p) => ({ id: nuevoId('g'), clipId: id, parte: p.parte, ini: +p.a.toFixed(2), fin: +p.b.toFixed(2), vel: 1, zoom: 1, vol: 100, pista: 'original' }));
  for (const s of segs) if (!pools[s.parte].includes(id)) pools[s.parte].push(id);
  const nuevo = {
    id: nuevoId('p'), nombre: 'Rayos X · ' + RX.nombre.replace(/\.[^.]+$/, ''), creado: ahora(), actualizado: ahora(), segs, pools,
    texts: capasRayos(), tapas: [], sobre: [], pistas: [], music: { libId: null, vol: 80, start: 0 }, origVol: 100, fit: 'cover', calidad: leer('ev_calidad', 1080), usados: [], moldeId: null,
  };
  await abrirProyecto(nuevo); guardarProyecto();
};

/* =====================================================================
 * Programador y Estadísticas
 * ===================================================================== */
const leerPubs = () => leer('ev_publicaciones', []);
function guardarPubs(xs) { guardar('ev_publicaciones', xs); sincronizarPronto(); marcarPendientes(); }
function actualizarPub(id, cambios) { guardarPubs(leerPubs().map((p) => (p.id === id ? { ...p, ...cambios, actualizado: ahora() } : p))); }
/** Guarda cada video exportado: aparece en Publicar con su combinación de clips. */
async function registrarVideo(r) {
  const combo = {};
  for (const p of PARTES) combo[p] = P.segs.filter((s) => s.parte === p).map((s) => R.clips.get(s.clipId)?.nombre || s.clipId);
  combo.cancion = R.musica?.nombre || null;
  const id = nuevoId('v');
  const pub = { id, actualizado: ahora(), creado: ahora(), nombre: r.nombre, proyecto: P.nombre, fecha: null, red: 'tiktok', caption: '', estado: 'plan', url: '', vistas: null, likes: null, comentarios: null, compartidos: null, combo };
  guardarPubs([pub, ...leerPubs()].slice(0, 300));
  await DB.poner('videos', { id, nombre: r.nombre, blob: r.blob, fecha: ahora() });
  const claves = (await DB.claves('videos')).sort(); // los ids empiezan con la hora: los primeros son los más viejos
  for (const k of claves.slice(0, Math.max(0, claves.length - 40))) await DB.quitar('videos', k);
  return id;
}

/* =====================================================================
 * Tandas: historial de cada «Multiplicar» (hechas a nuestra manera)
 * Una tanda = { id, nombre, proyectoId, creado, trabajos: [{ nombre, estado, videoId, piezas, segs, cancionId }] }
 * estado: pendiente · haciendo · hecho · error · cancelado. Borrar una tanda no borra los videos de Publicar.
 * ===================================================================== */
const leerTandas = () => leer('ev_tandas', []);
const guardarTandas = (xs) => guardar('ev_tandas', xs.slice(0, 50));
const ESTADO_TRABAJO = { pendiente: 'En cola', haciendo: 'Haciéndose…', hecho: 'Listo', error: 'Error', cancelado: 'Cancelado' };
function nuevaTanda(nombre, combos, base = P.nombre) {
  const nombreDe = (id) => R.clips.get(id)?.nombre || 'clip';
  const t = { id: nuevoId('t'), nombre, proyectoId: P.id, creado: ahora(),
    trabajos: combos.map((c, i) => ({ nombre: `${base}-${i + 1}`, estado: 'pendiente', videoId: null, segs: structuredClone(c.segs),
      piezas: { clips: c.segs.map((s) => ({ hueco: NOMBRE_PARTE[s.parte] || s.parte, nombre: nombreDe(s.clipId) })), cancion: null, textos: [] } })) };
  guardarTandas([t, ...leerTandas()]); return t.id;
}
function cambiarTrabajo(idTanda, i, cambios) {
  guardarTandas(leerTandas().map((t) => (t.id !== idTanda ? t : { ...t, trabajos: t.trabajos.map((x, j) => (j === i ? { ...x, ...cambios } : x)) })));
  if (pubTab === 'tandas' && !$('#v-publicar').hidden) dibujarTandas();
}
function cerrarTanda(idTanda) { // lo que quedó en cola o a medias, cancelado
  guardarTandas(leerTandas().map((t) => (t.id !== idTanda ? t : { ...t, trabajos: t.trabajos.map((x) => (['pendiente', 'haciendo'].includes(x.estado) ? { ...x, estado: 'cancelado' } : x)) })));
}
let turnoTandas = 0;
async function dibujarTandas() {
  const turno = ++turnoTandas, cont = $('#lista-tandas'), ts = leerTandas();
  const abiertas = new Set($$('#lista-tandas details[open]').map((d) => d.dataset.id));
  const guardados = new Set(await DB.claves('videos'));
  if (turno !== turnoTandas) return; // llegó un dibujo más nuevo
  cont.innerHTML = '';
  if (!ts.length) { cont.innerHTML = '<p class="nota">Todavía no hay tandas. En el editor, pestaña «Multiplicar», genera varios videos de una vez y aparecerán aquí.</p>'; return; }
  for (const t of ts) {
    const hechos = t.trabajos.filter((x) => x.estado === 'hecho').length;
    const d = crear('details', { className: 'tarjeta tanda', open: abiertas.has(t.id) }); d.dataset.id = t.id;
    const s = crear('summary'); s.append(crear('b', { textContent: t.nombre }), crear('span', { className: 'suave', textContent: ` · ${hechos}/${t.trabajos.length} listos` }));
    d.append(s);
    t.trabajos.forEach((x, i) => {
      const f = crear('div', { className: 'trabajo' }); f.dataset.i = i;
      const hay = x.videoId && guardados.has(x.videoId);
      f.append(crear('div', { className: 'res-texto' }));
      const tx = $('.res-texto', f);
      tx.append(crear('b', { textContent: `${x.nombre} · ${ESTADO_TRABAJO[x.estado] || x.estado}` }),
        crear('small', { textContent: x.piezas.clips.map((c) => `${c.hueco}: ${c.nombre}`).join(' · ') + (x.piezas.cancion ? ` · ♪ ${x.piezas.cancion}` : '') }));
      const ac = crear('div', { className: 'acciones' });
      if (hay) ac.append(botonA('Ver', 'ver'), botonA('Guardar en el teléfono', 'bajar'));
      else if (x.estado === 'hecho') ac.append(crear('span', { className: 'nota', textContent: 'Ya no está guardado (se guardan los 40 más recientes).' }));
      if (x.segs?.length) ac.append(botonA('Abrir en el editor', 'editar'));
      f.append(ac); d.append(f);
    });
    const pie = crear('div', { className: 'acciones' });
    if (hechos) pie.append(botonA(`Guardar los ${hechos} en el teléfono`, 'todos', 'primario'));
    pie.append(botonA('Quitar la tanda', 'quitar', 'peligro'));
    d.append(pie); cont.append(d);
  }
}
$('#lista-tandas').addEventListener('click', async (e) => {
  const a = e.target.dataset.a; if (!a) return;
  const t = leerTandas().find((x) => x.id === e.target.closest('.tanda').dataset.id); if (!t) return;
  const x = t.trabajos[+e.target.closest('.trabajo')?.dataset.i];
  if (a === 'quitar') { if (confirm(`¿Quitar la tanda «${t.nombre}»? Los videos siguen en Publicar.`)) { guardarTandas(leerTandas().filter((y) => y.id !== t.id)); dibujarTandas(); } return; }
  if (a === 'todos') { const vs = (await Promise.all(t.trabajos.filter((y) => y.videoId).map((y) => DB.uno('videos', y.videoId)))).filter(Boolean); if (vs.length) compartir(vs); return; }
  if (!x) return;
  if (a === 'ver' || a === 'bajar') {
    const v = await DB.uno('videos', x.videoId); if (!v) { alert('Este video ya no está guardado en el teléfono.'); return; }
    if (a === 'bajar') { compartir([v]); return; }
    const vid = crear('video', { src: URL.createObjectURL(v.blob), controls: true, autoplay: true, playsInline: true, className: 'vista-previa' });
    const f = e.target.closest('.trabajo'); $('video', f)?.remove(); f.append(vid);
  }
  if (a === 'editar') {
    const p = leerProyectos().find((y) => y.id === t.proyectoId); if (!p) { alert('El proyecto de esta tanda ya no existe.'); return; }
    const nuevo = { ...structuredClone(p), id: nuevoId('p'), nombre: `${x.nombre} (retoque)`, segs: structuredClone(x.segs), usados: [], actualizado: ahora() };
    if (x.cancionId) nuevo.music = { ...(nuevo.music || {}), libId: x.cancionId };
    await abrirProyecto(nuevo); guardarProyecto();
  }
});
const vencida = (p) => p.estado === 'plan' && p.fecha && Date.parse(p.fecha) <= Date.now();
function marcarPendientes() {
  const n = leerPubs().filter(vencida).length, b = $('#menu [data-ir="publicar"]');
  if (b) { b.classList.toggle('con-aviso', n > 0); b.title = n ? `${n} video(s) por publicar` : ''; }
}
const aLocal = (iso) => { if (!iso) return ''; const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
const REDES = { tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube Shorts', facebook: 'Facebook' };
let pubTab = 'plan';
$('#pub-tabs').addEventListener('click', (e) => { if (e.target.dataset.t) { pubTab = e.target.dataset.t; dibujarPublicar(); } });
function dibujarPublicar() {
  for (const b of $$('#pub-tabs button')) b.classList.toggle('activa', b.dataset.t === pubTab);
  $('#pub-plan').hidden = pubTab !== 'plan'; $('#pub-stats').hidden = pubTab !== 'stats'; $('#pub-tandas').hidden = pubTab !== 'tandas';
  if (pubTab === 'plan') dibujarPlan(); else if (pubTab === 'tandas') dibujarTandas(); else dibujarStats();
  marcarPendientes();
}
const textoCombo = (c = {}) => ['gancho', 'cuerpo', 'showcase'].filter((p) => c[p]?.length).map((p) => `${NOMBRE_PARTE[p]}: ${c[p].join(', ')}`).concat(c.cancion ? [`♪ ${c.cancion}`] : []).join(' · ');
function dibujarPlan() {
  const cont = $('#lista-pub'); cont.innerHTML = '';
  const xs = leerPubs().sort((a, b) => (a.estado === 'plan' ? 0 : 1) - (b.estado === 'plan' ? 0 : 1) || (a.estado === 'plan'
    ? (Date.parse(a.fecha) || 9e15) - (Date.parse(b.fecha) || 9e15) : (Date.parse(b.fecha) || b.creado) - (Date.parse(a.fecha) || a.creado)));
  if (!xs.length) { cont.innerHTML = '<p class="nota">Aún no hay videos. Cada video que exportes o multipliques aparece aquí.</p>'; return; }
  for (const p of xs) {
    const d = crear('div', { className: 'tarjeta pub' + (vencida(p) ? ' vencida' : '') + (p.estado === 'publicado' ? ' hecha' : '') }); d.dataset.id = p.id;
    d.innerHTML = `<div class="cab"><b></b><span class="estado"></span></div>
      <p class="nota combo"></p>
      <div class="dos"><label class="campo">Fecha y hora<input data-f="fecha" type="datetime-local"></label>
      <label class="campo">Red<select data-f="red">${Object.entries(REDES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label></div>
      <textarea data-f="caption" rows="2" placeholder="Texto de la publicación y #hashtags"></textarea>
      <div class="acciones"><button data-a="compartir" class="primario">Compartir ahora</button><button data-a="ics">📅 Recordatorio</button>
      <button data-a="hecho">${p.estado === 'publicado' ? 'Volver a pendiente' : 'Marcar publicado'}</button><button data-a="borrar" class="peligro">🗑</button></div>`;
    $('b', d).textContent = p.nombre;
    $('.estado', d).textContent = p.estado === 'publicado' ? '✓ publicado' : vencida(p) ? '⏰ ¡ya toca!' : p.fecha ? 'programado' : 'sin fecha';
    $('.combo', d).textContent = textoCombo(p.combo);
    $('[data-f="fecha"]', d).value = aLocal(p.fecha); $('[data-f="red"]', d).value = p.red || 'tiktok'; $('[data-f="caption"]', d).value = p.caption || '';
    cont.append(d);
  }
}
$('#lista-pub').addEventListener('change', (e) => {
  const f = e.target.dataset.f; if (!f) return; const id = e.target.closest('.tarjeta').dataset.id;
  const v = e.target.value; actualizarPub(id, { [f]: f === 'fecha' ? (v ? new Date(v).toISOString() : null) : v });
  if (f === 'fecha') dibujarPlan();
});
function archivoIcs(p) {
  const t = new Date(p.fecha), z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (s) => String(s || '').replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const red = REDES[p.red] || 'redes';
  return new Blob([[
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//editor-videos//ES', 'BEGIN:VEVENT', `UID:${p.id}@editor-videos`, `DTSTAMP:${z(new Date())}`,
    `DTSTART:${z(t)}`, 'DURATION:PT15M', `SUMMARY:${esc(`Publicar en ${red}: ${p.nombre}`)}`,
    `DESCRIPTION:${esc(`Abre el Editor → Publicar → Compartir ahora.\n\n${p.caption || ''}`)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc('Toca publicar ' + p.nombre)}`, 'TRIGGER:-PT0M', 'END:VALARM',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:En 10 minutos toca publicar', 'TRIGGER:-PT10M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')], { type: 'text/calendar' });
}
$('#lista-pub').addEventListener('click', async (e) => {
  const a = e.target.dataset.a; if (!a) return; const id = e.target.closest('.tarjeta').dataset.id, p = leerPubs().find((x) => x.id === id); if (!p) return;
  if (a === 'borrar') { if (!confirm('¿Quitar este video de Publicar?')) return; guardarPubs(leerPubs().filter((x) => x.id !== id)); marcarBorrado(id); await DB.quitar('videos', id); dibujarPlan(); return; }
  if (a === 'hecho') { actualizarPub(id, { estado: p.estado === 'publicado' ? 'plan' : 'publicado', fecha: p.fecha || new Date().toISOString() }); dibujarPlan(); return; }
  if (a === 'ics') {
    if (!p.fecha) { alert('Primero ponle fecha y hora.'); return; }
    Object.assign(document.createElement('a'), { href: URL.createObjectURL(archivoIcs(p)), download: `publicar-${p.nombre.replace(/\.[^.]+$/, '')}.ics` }).click(); return;
  }
  if (a === 'compartir') {
    const v = await DB.uno('videos', id); if (!v) { alert('Este video ya no está guardado en el teléfono (se guardan los 40 más recientes).'); return; }
    if (p.caption) { try { await navigator.clipboard.writeText(p.caption); } catch (er) { /* sin portapapeles */ } }
    const file = new File([v.blob], v.nombre, { type: v.blob.type });
    try {
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: p.caption || undefined }); }
      else Object.assign(document.createElement('a'), { href: URL.createObjectURL(v.blob), download: v.nombre }).click();
      if (confirm(`${p.caption ? 'El texto quedó copiado: pégalo en la publicación.\n\n' : ''}¿Ya lo publicaste? Toca Aceptar para marcarlo.`)) { actualizarPub(id, { estado: 'publicado', fecha: new Date().toISOString() }); dibujarPlan(); }
    } catch (er) { if (er.name !== 'AbortError') alert('No se pudo compartir: ' + er.message); }
  }
});
function ranking(xs, clave) {
  const m = new Map();
  for (const p of xs) for (const n of (clave === 'cancion' ? [p.combo?.cancion].filter(Boolean) : p.combo?.[clave] || [])) {
    const r = m.get(n) || { n: 0, vistas: 0 }; r.n++; r.vistas += p.vistas; m.set(n, r);
  }
  return [...m.entries()].map(([nombre, r]) => ({ nombre, n: r.n, prom: r.vistas / r.n })).sort((a, b) => b.prom - a.prom);
}
const miles = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + ' M' : n >= 1e3 ? (n / 1e3).toFixed(1) + ' k' : String(Math.round(n)));
function dibujarStats() {
  const cont = $('#stats-res'); cont.innerHTML = '';
  const todas = leerPubs(), con = todas.filter((p) => Number.isFinite(p.vistas) && p.vistas !== null);
  const resumen = crear('div', { className: 'tres' });
  const suma = con.reduce((a, p) => a + p.vistas, 0);
  resumen.innerHTML = `<div class="caja"><small>Videos con datos</small><div class="numeros"><b>${con.length}</b><b class="azul">${todas.length}</b></div><small>con vistas · en total</small></div>
    <div class="caja"><small>Vistas</small><div class="numeros"><b>${miles(suma)}</b><b class="azul">${miles(con.length ? suma / con.length : 0)}</b></div><small>en total · promedio por video</small></div>`;
  cont.append(resumen);
  if (con.length) {
    for (const [clave, titulo] of [['gancho', 'Mejores ganchos'], ['cuerpo', 'Mejores cuerpos'], ['showcase', 'Mejores showcase'], ['cancion', 'Mejores canciones']]) {
      const xs = ranking(con, clave); if (!xs.length) continue;
      const caja = crear('div', { className: 'panel' }); caja.append(crear('h3', { textContent: titulo }));
      const max = xs[0].prom || 1;
      for (const x of xs.slice(0, 8)) {
        const f = crear('div', { className: 'barra-stat' });
        f.append(crear('span', { className: 'nombre', textContent: x.nombre }), crear('span', { className: 'barra' }, [crear('i', { style: `width:${Math.max(3, x.prom / max * 100)}%` })]), crear('span', { className: 'valor', textContent: `${miles(x.prom)} · ${x.n} video${x.n === 1 ? '' : 's'}` }));
        caja.append(f);
      }
      cont.append(caja);
    }
    // Mejores horas para subir (lección «Descargar, guardar y ordenar»): vistas promedio por franja de 2 horas, con la hora de cada publicación.
    const conHora = con.filter((p) => p.fecha && !Number.isNaN(new Date(p.fecha).getTime()));
    if (conHora.length) {
      const por = new Map();
      for (const p of conHora) { const k = Math.floor(new Date(p.fecha).getHours() / 2) * 2, g = por.get(k) || { n: 0, s: 0 }; g.n++; g.s += p.vistas; por.set(k, g); }
      const hh = (n) => String(n % 24).padStart(2, '0') + ':00';
      const xs = [...por].map(([k, g]) => ({ nombre: `${hh(k)}–${hh(k + 2)}`, prom: g.s / g.n, n: g.n })).sort((x, y) => y.prom - x.prom);
      const caja = crear('div', { className: 'panel' }); caja.append(crear('h3', { textContent: 'Mejores horas para subir' }));
      const max = xs[0].prom || 1;
      for (const x of xs.slice(0, 8)) {
        const f = crear('div', { className: 'barra-stat' });
        f.append(crear('span', { className: 'nombre', textContent: x.nombre }), crear('span', { className: 'barra' }, [crear('i', { style: `width:${Math.max(3, x.prom / max * 100)}%` })]), crear('span', { className: 'valor', textContent: `${miles(x.prom)} · ${x.n} video${x.n === 1 ? '' : 's'}` }));
        caja.append(f);
      }
      caja.append(crear('p', { className: 'nota', textContent: conHora.length < 6 ? `Con ${conHora.length} video${conHora.length === 1 ? '' : 's'} todavía es poco para decidir: sigue anotando la hora y las vistas de cada publicación.` : 'Sube más videos en las primeras franjas y compara: una hora buena de verdad se repite.' }));
      cont.append(caja);
    } else cont.append(crear('p', { className: 'nota', textContent: 'Para ver tus mejores horas, pon la fecha y la hora de cada publicación en la pestaña Plan.' }));
  }
  cont.append(crear('p', { className: 'nota', textContent: 'Truco: en Claude di «trae las vistas de mis últimos videos de TikTok y guárdalas en mis publicaciones». Claude las busca (con tu herramienta de analítica) y las guarda con el conector.' }));
  const lista = crear('div', { className: 'lista' }); cont.append(crear('h2', { textContent: 'Anotar números' }), lista);
  for (const p of todas) {
    const d = crear('div', { className: 'tarjeta' }); d.dataset.id = p.id;
    d.innerHTML = `<div class="cab"><b></b><span>${REDES[p.red] || ''}</span></div><p class="nota combo"></p>
      <div class="dos"><label class="campo">Vistas<input data-f="vistas" type="number" min="0"></label><label class="campo">Likes<input data-f="likes" type="number" min="0"></label>
      <label class="campo">Comentarios<input data-f="comentarios" type="number" min="0"></label><label class="campo">Compartidos<input data-f="compartidos" type="number" min="0"></label></div>
      <label class="campo">Enlace<input data-f="url" type="url" placeholder="https://www.tiktok.com/@…"></label>`;
    $('b', d).textContent = p.nombre; $('.combo', d).textContent = textoCombo(p.combo);
    for (const el of $$('[data-f]', d)) el.value = p[el.dataset.f] ?? '';
    lista.append(d);
  }
}
$('#stats-res').addEventListener('change', (e) => {
  const f = e.target.dataset.f; if (!f) return; const id = e.target.closest('.tarjeta').dataset.id, v = e.target.value;
  actualizarPub(id, { [f]: f === 'url' ? v.trim() : (v === '' ? null : Math.max(0, +v)) }); dibujarStats();
});
marcarPendientes();

/* ---------- Descargar el modelo de separar voz/música desde Ajustes (con Wi-Fi) ---------- */
const SHA_MODELO = 'ce74ef3b6a6024ce44211a07be9cf8bc6d87728cc852a68ab34eb8e58cde9c8b';
async function estadoModelo() {
  try { if (await (await caches.open('ev-modelos-v1')).match(CFG.modeloUrl)) { $('#estado-modelo').textContent = '✓ El modelo ya está guardado en el teléfono. No gasta datos.'; $('#btn-bajar-modelo').hidden = true; return true; } } catch (e) { /* sin Cache API */ }
  return false;
}
$('#btn-bajar-modelo').onclick = async () => {
  const b = $('#btn-bajar-modelo'), pr = $('#prog-modelo'), est = (t) => { $('#estado-modelo').textContent = t; };
  if (await estadoModelo()) return;
  b.disabled = true; pr.hidden = false; pr.value = 0;
  try {
    const r = await fetch(CFG.modeloUrl); if (!r.ok) throw new Error('respuesta ' + r.status);
    const total = +r.headers.get('content-length') || 66759214, lector = r.body.getReader(); const trozos = []; let n = 0;
    for (;;) { const { done, value } = await lector.read(); if (done) break; trozos.push(value); n += value.length; pr.value = n / total; est(`Descargando… ${(n / 1048576).toFixed(0)} de ${(total / 1048576).toFixed(0)} MB (no cierres la app)`); }
    est('Verificando…'); const blob = new Blob(trozos); const buf = await blob.arrayBuffer();
    const huella = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map((x) => x.toString(16).padStart(2, '0')).join('');
    if (huella !== SHA_MODELO) throw new Error('el archivo no coincide con su huella; no se guarda');
    await (await caches.open('ev-modelos-v1')).put(CFG.modeloUrl, new Response(buf));
    pr.hidden = true; await estadoModelo();
  } catch (err) { est('No se pudo: ' + err.message + '. Inténtalo otra vez con Wi-Fi.'); b.disabled = false; pr.hidden = true; }
};
estadoModelo();

window.__ev = Object.assign(window.__ev || {}, { leerTandas, dibujarTandas, analizarRayos, RX, registrarVideo, leerPubs, dibujarPublicar, bufferSfx, buscarMusica, detectarCancionDe, prepararSobre, prepararPistas });

/* =====================================================================
 * Subtítulos automáticos: la IA del conector (Whisper) escucha la voz de cada clip
 * y la app crea un texto por frase, en su segundo exacto, con la fuente del video.
 * ===================================================================== */
const ESTILOS_SUB = { clasico: { estilo: 'contorno', color: '#ffffff' }, linea: { estilo: 'linea', color: '#000000' }, amarillo: { estilo: 'contorno', color: '#ffd400' } };
$('#btn-subtitulos').onclick = async () => {
  const est = (t) => { $('#estado-sub').textContent = t; }, btn = $('#btn-subtitulos');
  const base = conexion(); if (!base) { est('Para los subtítulos pega la «Conexión con Claude» en Ajustes: usa la IA gratis del conector.'); return; }
  if (!P?.segs.length) { est('Primero añade clips.'); return; }
  pausar(); calcular(); btn.disabled = true; const nuevos = [];
  try {
    for (let i = 0; i < P.segs.length; i++) {
      const s = P.segs[i]; if ((s.vol ?? 100) === 0 || s.pista === 'musica') continue;
      est(`Escuchando el clip ${i + 1} de ${P.segs.length}…`);
      const c = await infoClip(s.clipId); if (!c?.blob) continue;
      let buf = R.sep.get(s.clipId)?.voz || null; // si ya separaste la voz, se entiende mejor
      if (!buf) { try { buf = await decodificar(await c.blob.arrayBuffer()); } catch { continue; } } // clip sin audio
      for (let a = s.ini; a < s.fin - 0.3; a += 28) {
        const l = Math.min(28, s.fin - a), sr = 16000, oac = new OfflineAudioContext(1, Math.ceil(l * sr), sr);
        const src = oac.createBufferSource(); src.buffer = buf; src.connect(oac.destination); src.start(0, a, l);
        const pcm = await oac.startRendering(), d = pcm.getChannelData(0);
        let pico = 0; for (let k = 0; k < d.length; k += 40) pico = Math.max(pico, Math.abs(d[k])); if (pico < 0.01) continue; // silencio
        const r = await fetch(`${base}/api/subtitulos`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ audio: await aBase64(bufferAWav(pcm)) }) });
        const j = await r.json().catch(() => ({ error: 'respuesta rara del conector' })); if (!r.ok) throw new Error(j.error || r.status);
        for (const g of j.segmentos || []) {
          const t0 = R.starts[i] + (a - s.ini + g.inicio) / s.vel, t1 = Math.min(R.starts[i] + (a - s.ini + (g.fin || g.inicio + 1.5)) / s.vel, R.starts[i] + durSeg(s));
          if (t1 - t0 >= 0.15 && g.texto) nuevos.push({ t0, t1, texto: g.texto });
        }
      }
    }
  } catch (e) { est('No se pudo: ' + e.message + (/404|No encontrado/.test(e.message) ? ' (actualiza el conector)' : '')); btn.disabled = false; return; }
  btn.disabled = false;
  if (!nuevos.length) { est('No se oyó voz en los clips.'); return; }
  P.texts = P.texts.filter((L) => !L.subtitulo); // reemplaza los subtítulos anteriores
  for (const n of nuevos) P.texts.push(nuevaCapa('texto', { text: n.texto, start: +n.t0.toFixed(2), end: +n.t1.toFixed(2), y: 70, size: 52, ancho: 82, subtitulo: true, ...ESTILOS_SUB[$('#sub-estilo').value] }));
  dibujarListaTextos(); guardarProyecto(); dibujarEditor();
  est(`Listo: ${nuevos.length} subtítulos. Toca uno en la línea de tiempo para corregirlo.`);
};

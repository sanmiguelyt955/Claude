// v5.21: barra inferior de 3 estados con paneles ✓, golpes (BPM) y «Ajustar clips al ritmo» desde el Drop,
// transiciones en cada corte, fotogramas clave ◆ y zona segura 9:16, exportación rápida WebCodecs + MP4 (y su respaldo).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
// pista de clics a 120 BPM (12 s): golpe cada 0,5 s, acento cada 4
function wavClics() {
  const sr = 22050, n = sr * 12, d = Buffer.alloc(44 + n * 2);
  d.write('RIFF', 0); d.writeUInt32LE(36 + n * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22);
  d.writeUInt32LE(sr, 24); d.writeUInt32LE(sr * 2, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const t = i / sr, k = Math.floor(t / 0.5), u = t - k * 0.5, amp = k % 4 === 0 ? 0.9 : 0.6;
    const v = u < 0.08 ? amp * Math.exp(-u * 45) * (Math.sin(2 * Math.PI * 70 * u) + 0.3 * (Math.random() * 2 - 1)) : 0.01 * (Math.random() * 2 - 1);
    d.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * 32767))), 44 + i * 2);
  }
  return d;
}
const CLICS = wavClics();
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.wav': 'audio/wav', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  if (u === '/datos/clics.wav') { r.writeHead(200, { 'content-type': 'audio/wav' }); r.end(CLICS); return; }
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8824);
const fallos = [];
const exigir = (cond, que) => { if (!cond) fallos.push(que); };
async function sesion(b, vista, nombre, exportar) {
  const ctx = await b.newContext(vista); await ctx.route(/workers\.dev|onrender|googleapis|jsdelivr/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => { err.push(e.message); console.log('ERR', e.message); });
  await p.goto('http://localhost:8824/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const ev = (f, a) => p.evaluate(f, a), r = {};
  const ids = await ev(async () => {
    const files = await Promise.all([1, 2, 3].map(async (i) => new File([await (await fetch(`/datos/clip${i}.webm`)).blob()], `clip${i}.webm`, { type: 'video/webm' })));
    const ids = await window.__ev.importarClips(files, 'General');
    const wav = await (await fetch('/datos/clics.wav')).blob();
    await window.__ev.guardarCancionEnLib(wav, 'Clics 120', 12, 2);
    return ids;
  });
  await p.click('#btn-nuevo'); await p.waitForTimeout(500);
  for (const i of [0, 1, 2]) { await p.click(`#as-grid .clip[data-id="${ids[i]}"]`); await p.click('#as-sig'); await p.waitForTimeout(300); }
  await p.click('.grupo-textos[data-g="gancho"] [data-a="mas-grupo"]'); await p.fill('.grupo-textos[data-g="gancho"] .tarjeta >> nth=0 >> textarea', 'Mira esto 🔥');
  await p.click('#as-sig'); await p.waitForTimeout(300); await p.click('#as-sig');
  await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0, null, { timeout: 15000 }); await p.waitForTimeout(600);
  await ev(async () => { const c = (await window.__ev.DB.todos('canciones'))[0]; const s = document.querySelector('#sel-cancion'); s.innerHTML = `<option value="${c.id}">x</option>`; s.value = c.id; s.dispatchEvent(new Event('change')); });
  await p.waitForFunction(() => window.__ev.R.musica?.buffer, null, { timeout: 8000 }); await p.waitForTimeout(500);

  // 1) barra de 3 estados
  r.barraBase = await ev(() => document.body.dataset.barra);
  await p.click('#tl-clips .tl-seg[data-i="0"]'); await p.waitForTimeout(250);
  r.barraClip = await ev(() => document.body.dataset.barra);
  r.accionesClip = await p.$$eval('#sel-acciones .herr span', (xs) => xs.map((x) => x.textContent).join(', '));
  const fila = await ev(() => { const s = document.querySelector('#sel-acciones'); const ys = new Set([...s.querySelectorAll('.herr')].map((b) => Math.round(b.getBoundingClientRect().top))); return { filas: ys.size, seps: s.querySelectorAll('.sep').length, desliza: s.scrollWidth > s.clientWidth + 1 }; });
  r.filaClip = fila;
  exigir(r.barraBase === 'base' && r.barraClip === 'clip', `${nombre}: estados de barra ${r.barraBase}/${r.barraClip}`);
  exigir(/Transición/.test(r.accionesClip) && /Ritmo/.test(r.accionesClip), `${nombre}: acciones del clip ${r.accionesClip}`);
  exigir(fila.filas === 1 && fila.seps >= 2, `${nombre}: barra en una fila con separadores ${JSON.stringify(fila)}`);
  await p.screenshot({ path: DAT + `v521_${nombre}_1barra_clip.png` });

  // 2) golpes: BPM de la pista de clics y puntos en la pista de música
  r.golpes = await ev(() => { const g = window.__ev.V521.golpesVideo(); return { n: g.length, puntos: document.querySelectorAll('#tl-cancion .golpes i').length }; });
  await p.click('#sel-acciones [data-acc="ritmo"]'); await p.waitForTimeout(250);
  r.panelRitmo = await ev(() => [document.querySelector('#aj-titulo').textContent, document.querySelector('#aj-cuerpo .aj-nota')?.textContent].join(' · '));
  exigir(/12\d BPM|119 BPM/.test(r.panelRitmo) && r.golpes.puntos > 5, `${nombre}: golpes ${r.panelRitmo} ${JSON.stringify(r.golpes)}`);
  await p.screenshot({ path: DAT + `v521_${nombre}_2ritmo.png` });
  await p.click('#aj-listo'); await p.waitForTimeout(150);
  // dos clips más en el showcase, con duraciones fuera de ritmo
  await ev(async () => { const { P } = window.__ev, s = P.segs.find((x) => x.parte === 'showcase'); for (const f of [1.37, 2.11]) P.segs.push({ ...structuredClone(s), id: 'g' + f, ini: 0, fin: f }); s.fin = 1.83; await window.__ev.prepararSecuencia(); window.__ev.dibujarEditor(); });
  await ev(() => window.__ev.abrirProyecto ? null : null);
  await p.click('#tl-clips .tl-seg[data-i="2"]'); await p.waitForTimeout(200);
  await p.click('#sel-acciones [data-acc="ritmo"]'); await p.waitForTimeout(200);
  await p.click('#aj-cuerpo .aj-accion'); await p.waitForTimeout(300);
  r.ritmo = await ev(() => {
    const { R, P, V521 } = window.__ev, bv = V521.golpesVideo(), k0 = P.segs.findIndex((s) => s.parte === 'showcase');
    const cortes = [...R.starts.slice(k0 + 1), R.total], dist = cortes.map((c) => Math.min(...bv.map((b) => Math.abs(b - c))));
    return { cortes: cortes.map((c) => +c.toFixed(3)), maxDist: +Math.max(...dist).toFixed(4), antes: +R.starts[k0].toFixed(3), boton: document.querySelector('#aj-cuerpo .aj-accion').textContent };
  });
  exigir(r.ritmo.maxDist < 0.03, `${nombre}: cortes al ritmo ${JSON.stringify(r.ritmo)}`);
  await p.click('#aj-listo');

  // 3) transiciones: botón en cada corte, panel y dibujo
  r.cortes = await ev(() => [document.querySelectorAll('#tl-clips .tl-corte').length, window.__ev.P.segs.length - 1].join('/'));
  exigir(r.cortes.split('/')[0] === r.cortes.split('/')[1], `${nombre}: botones de corte ${r.cortes}`);
  await p.click('#tl-clips .tl-corte[data-corte="1"]'); await p.waitForTimeout(250);
  r.panelTrans = await ev(() => [document.querySelector('#aj-titulo').textContent, [...document.querySelectorAll('#aj-cuerpo .chips-trans button')].map((b) => b.textContent).join('|')].join(' · '));
  await p.click('#aj-cuerpo .chips-trans [data-v="flash"]'); await p.waitForTimeout(400);
  await ev(() => window.__ev.pausar());
  await p.screenshot({ path: DAT + `v521_${nombre}_3transicion.png` });
  await p.click('#aj-listo');
  r.brillo = await ev(async () => {
    const { R, P, irA, pintarCuadro } = window.__ev, cv = document.querySelector('#cv'), g = cv.getContext('2d');
    const luz = () => { const d = g.getImageData(0, 0, cv.width, cv.height).data; let s = 0; for (let i = 0; i < d.length; i += 400) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 400) / 3; };
    await irA(R.starts[1] + 0.005); pintarCuadro(); const enCorte = luz();
    await irA(R.starts[1] + 0.6); pintarCuadro(); const despues = luz();
    const res = { tipo: P.segs[1].trans?.tipo, enCorte: Math.round(enCorte), despues: Math.round(despues) };
    for (const t of ['zoom', 'desenfoque', 'disolver']) { P.segs[1].trans.tipo = t; for (const d of [-0.3, -0.1, 0.01, 0.2]) { await irA(R.starts[1] + d); pintarCuadro(); } }
    P.segs[1].trans.tipo = 'flash'; return res;
  });
  exigir(r.brillo.tipo === 'flash' && r.brillo.enCorte > r.brillo.despues + 60, `${nombre}: flash ${JSON.stringify(r.brillo)}`);

  // 4) fotogramas clave ◆ y zona segura
  const L = await ev(() => { const { P } = window.__ev, L = P.texts[0]; return { id: L.id, start: L.start, end: L.end, x: L.x ?? 50 }; });
  await ev(async (L) => { window.__ev.seleccionar('texto', L.id); await window.__ev.irA(L.start + 0.1); }, L); await p.waitForTimeout(250);
  r.barraCapa = await ev(() => document.body.dataset.barra);
  exigir(r.barraCapa === 'capa', `${nombre}: barra de capa ${r.barraCapa}`);
  await p.click('#btn-kf'); await p.waitForTimeout(150);
  await ev(async (L) => { const { P, irA, pintarCuadro } = window.__ev, T = P.texts.find((x) => x.id === L.id); await irA(L.end - 0.1); pintarCuadro(); T.x = 20; pintarCuadro(); }, L); // moverlo en otro tiempo crea el 2.º ◆
  r.kf = await ev(async (L) => {
    const { P, irA, pintarCuadro, dibujarEditor } = window.__ev, T = P.texts.find((x) => x.id === L.id);
    await irA((L.start + 0.1 + L.end - 0.1) / 2); pintarCuadro(); const medio = T.x; dibujarEditor();
    return { n: T.kf?.length, medio, diamantes: document.querySelectorAll('#tl-textos .kf-diamante').length };
  }, L);
  exigir(r.kf.n === 2 && r.kf.medio > 22 && r.kf.medio < 48 && r.kf.diamantes === 2, `${nombre}: fotogramas clave ${JSON.stringify(r.kf)}`);
  await p.click('#btn-zona'); await p.waitForTimeout(200);
  r.zona = await ev(() => { const { pintarCuadro, V521 } = window.__ev, cv = document.querySelector('#cv'), g = cv.getContext('2d'); pintarCuadro();
    const k = cv.width / 720, d = g.getImageData(Math.round(700 * k), Math.round(640 * k), 1, 1).data; return { activa: V521.zona, pixelDerecha: d[0] + d[1] + d[2] }; });
  await p.screenshot({ path: DAT + `v521_${nombre}_4zona_kf.png` });
  await p.click('#btn-zona');
  exigir(r.zona.activa === true, `${nombre}: zona segura`);

  // 5) exportación rápida (y respaldo)
  if (exportar) {
    await ev(() => { window.__ev.seleccionar(null); window.__ev.P.calidad = 480; });
    r.motivo = await ev(() => window.__ev.V521.motivoSinRapida() || 'ninguno');
    await ev(() => { window.__ev.activarPestana('exportar'); });
    const t0 = Date.now();
    await ev(() => document.querySelector('#btn-exportar').click());
    await p.waitForFunction(() => !document.querySelector('#resultado').hidden || /No se pudo/.test(document.querySelector('#estado-exp').textContent), null, { timeout: 120000 });
    r.tiempoExport = ((Date.now() - t0) / 1000).toFixed(1) + ' s';
    r.export = await ev(async () => { const { R, V521 } = window.__ev; const u = R.ultimo; return { metodo: V521.ultimoMetodo, error: V521.ultimoError || '', nombre: u?.nombre, tipo: u?.blob.type, mb: u ? +(u.blob.size / 1048576).toFixed(2) : 0, total: +R.total.toFixed(2), estado: document.querySelector('#estado-exp').textContent }; });
    const b64 = await ev(async () => { const u = window.__ev.R.ultimo; const a = new Uint8Array(await u.blob.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); });
    const f = '/tmp/claude-0/s/158292683066/scratchpad/v521_export.mp4'; fs.writeFileSync(f, Buffer.from(b64, 'base64'));
    try {
      r.ffprobe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height,nb_frames:format=duration', '-of', 'compact', f]).toString().trim().replace(/\n/g, ' | ');
      r.cuadrosNegros = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', 'blackdetect=d=0.2:pix_th=0.05', '-an', '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim() || 'ninguno';
    } catch (e) { r.ffprobe = 'ERROR ' + e.message; }
    exigir(r.export.metodo === 'rapida' && r.export.tipo === 'video/mp4' && r.export.mb > 0.02, `${nombre}: exportación rápida ${JSON.stringify(r.export)}`);
    const dur = +(r.ffprobe.match(/duration=([\d.]+)/) || [])[1];
    exigir(Math.abs(dur - r.export.total) < 0.2 && /audio|opus|aac/.test(r.ffprobe), `${nombre}: MP4 ${r.ffprobe}`);
    // respaldo: sin WebCodecs se usa la grabación en tiempo real
    await ev(() => { window.__VE = window.VideoEncoder; window.VideoEncoder = undefined; window.__ev.R.ultimo = null; document.querySelector('#resultado').hidden = true; });
    r.motivoSin = await ev(() => window.__ev.V521.motivoSinRapida());
    await ev(() => document.querySelector('#btn-exportar').click());
    await p.waitForFunction(() => !document.querySelector('#resultado').hidden || /No se pudo/.test(document.querySelector('#estado-exp').textContent), null, { timeout: 120000 });
    r.respaldo = await ev(() => ({ metodo: window.__ev.V521.ultimoMetodo, tipo: window.__ev.R.ultimo?.blob.type, mb: +((window.__ev.R.ultimo?.blob.size || 0) / 1048576).toFixed(2) }));
    await ev(() => { window.VideoEncoder = window.__VE; });
    exigir(r.respaldo.metodo === 'tiempo-real' && r.respaldo.mb > 0.02, `${nombre}: respaldo ${JSON.stringify(r.respaldo)}`);
    await p.screenshot({ path: DAT + `v521_${nombre}_5exportar.png` });
  }
  r.ancho = await ev(() => document.documentElement.scrollWidth);
  exigir(r.ancho <= (vista.viewport.width + 1), `${nombre}: ancho ${r.ancho}`);
  exigir(!err.length, `${nombre}: errores ${err.join(' | ')}`);
  await ctx.close(); return { ...r, err };
}
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const out = {};
  out.iphone = await sesion(b, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }, 'iphone', false);
  out.compu = await sesion(b, { viewport: { width: 1440, height: 900 } }, 'compu', true);
  console.log(JSON.stringify(out, null, 1));
  console.log(fallos.length ? 'FALLOS:\n- ' + fallos.join('\n- ') : 'TODO BIEN');
  await b.close(); srv.close(); process.exit(fallos.length ? 1 : 0);
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
const CLAVE = fs.readFileSync(DAT + '../cf/clave_nueva', 'utf8').trim();
const CON = `https://editor-videos.sanmiguelyt955.workers.dev/${CLAVE}`;
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.wav': 'audio/wav', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  let u = q.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(8797);
const paso = (t) => console.error('· ' + t);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'], proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost' } });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, ignoreHTTPSErrors: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', isMobile: true, hasTouch: true });
  // la prueba usa la IA del conector, pero NO sincroniza (no ensucia los datos reales)
  await ctx.route(/workers\.dev/, (rt) => (/\/api\/(ocr|detectar)$/.test(rt.request().url()) ? rt.continue() : rt.abort()));
  const p = await ctx.newPage();
  const errores = []; p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) errores.push(m.text()); });
  await p.goto('http://localhost:8797/'); await p.evaluate((c) => localStorage.setItem('ev_conexion', JSON.stringify(c)), CON); await p.reload(); await p.waitForTimeout(500); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const ids = await p.evaluate(async () => {
    const files = await Promise.all([1, 2, 3].map(async (i) => new File([await (await fetch(`/datos/clip${i}.webm`)).blob()], `clip${i}.webm`, { type: 'video/webm' })));
    const ids = await window.__ev.importarClips(files, 'General');
    const c = await window.__ev.guardarCancionEnLib(await (await fetch('/datos/musica.wav')).blob(), 'musica.wav', 10, 6);
    return { clips: ids, cancion: c.id };
  });
  paso('asistente');
  await p.click('#btn-nuevo'); await p.waitForTimeout(700);
  for (const i of [0, 1, 2]) { await p.click(`#as-grid .clip[data-id="${ids.clips[i]}"]`); await p.click('#as-sig'); await p.waitForTimeout(400); }
  await p.click('#as-sig'); await p.waitForTimeout(300); await p.click('#as-canciones label:nth-child(2) input'); await p.click('#as-sig');
  await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0, null, { timeout: 15000 });
  paso('extras');
  await p.click('[data-tab="extras"]'); await p.click('#btn-sobre-clip'); await p.waitForTimeout(400);
  await p.click(`#dlg-grid .clip[data-id="${ids.clips[2]}"]`); await p.waitForTimeout(600);
  await p.selectOption('#sfx-tipo', 'whoosh'); await p.click('#btn-sfx-cortes');
  await p.evaluate(() => window.__ev.irA(0.5)); await p.click('#btn-add-sfx'); await p.waitForTimeout(500);
  const extras = await p.evaluate(() => ({ sobre: window.__ev.P.sobre.map((z) => z.tipo + ':' + z.forma), pistas: window.__ev.P.pistas.map((z) => z.ref + '@' + z.start), bufs: window.__ev.R.pistasBuf.size }));
  await p.evaluate(() => window.__ev.irA(1)); await p.waitForTimeout(400);
  await p.screenshot({ path: DAT + 'extras.png', fullPage: true });
  paso('exportar 2K');
  await p.click('.barra-herr [data-a="mas"]'); await p.click('#herr-mas [data-tab="exportar"]'); await p.click('#calidad [data-q="1440"]'); await p.click('#btn-exportar');
  await p.waitForFunction(() => !document.querySelector('#resultado').hidden || /No se pudo/.test(document.querySelector('#estado-exp').textContent), null, { timeout: 90000 });
  const exp = await p.textContent('#estado-exp');
  const v = await p.evaluate(async () => { const r = window.__ev.R.ultimo; if (!r) return null; const u = new Uint8Array(await r.blob.arrayBuffer()); let s = ''; for (const c of u) s += String.fromCharCode(c); return { n: r.nombre, d: btoa(s) }; });
  if (v) fs.writeFileSync(DAT + 'export2k.' + v.n.split('.').pop(), Buffer.from(v.d, 'base64'));
  paso('publicar');
  await p.click('#menu [data-ir="publicar"]'); await p.waitForTimeout(500);
  await p.fill('#lista-pub [data-f="caption"]', 'Prueba #fyp'); await p.dispatchEvent('#lista-pub [data-f="caption"]', 'change');
  await p.fill('#lista-pub [data-f="fecha"]', '2026-01-01T10:00'); await p.dispatchEvent('#lista-pub [data-f="fecha"]', 'change'); await p.waitForTimeout(300);
  await p.screenshot({ path: DAT + 'publicar.png', fullPage: true });
  const aviso = await p.evaluate(() => document.querySelector('#menu [data-ir="publicar"]').classList.contains('con-aviso'));
  await p.click('#pub-tabs [data-t="stats"]'); await p.fill('#stats-res [data-f="vistas"]', '12500'); await p.dispatchEvent('#stats-res [data-f="vistas"]', 'change'); await p.waitForTimeout(300);
  await p.screenshot({ path: DAT + 'stats.png', fullPage: true });
  const pubs = await p.evaluate(() => window.__ev.leerPubs().map((x) => ({ n: x.nombre, combo: x.combo, vistas: x.vistas, fecha: x.fecha, caption: x.caption })));
  const videosGuardados = await p.evaluate(async () => (await window.__ev.DB.todos('videos')).length);
  paso('rayos x');
  await p.evaluate(() => window.__ev.mostrar('rayos')); await p.waitForTimeout(300);
  await p.setInputFiles('#f-rayos', DAT + 'rx.webm');
  await p.waitForFunction(() => /Listo|Falló/.test(document.querySelector('#rx-estado').textContent), null, { timeout: 180000 });
  const rx = await p.evaluate(() => ({ estado: document.querySelector('#rx-estado').textContent, partes: window.__ev.RX.partes.map((x) => `${x.parte} ${x.a.toFixed(2)}-${x.b.toFixed(2)}`), textos: window.__ev.RX.textos.map((x) => `${x.kind} «${x.text}» ${x.start}-${x.end} y${x.y}`), cancion: window.__ev.RX.cancion }));
  await p.screenshot({ path: DAT + 'rayos.png', fullPage: true });
  await p.click('#btn-rx-proyecto'); await p.waitForFunction(() => window.__ev.P && /Rayos X/.test(window.__ev.P.nombre) && window.__ev.R.total > 0, null, { timeout: 15000 });
  const proyRx = await p.evaluate(() => ({ segs: window.__ev.P.segs.map((s) => `${s.parte} ${s.ini}-${s.fin}`), textos: window.__ev.P.texts.map((t) => t.text) }));
  paso('audius');
  await p.evaluate(() => window.__ev.mostrar('canciones')); await p.fill('#buscar-q', 'lofi chill'); await p.press('#buscar-q', 'Enter');
  await p.waitForFunction(() => document.querySelectorAll('#resultados-busqueda .resultado').length || /No se pudo|Sin resultados/.test(document.querySelector('#resultados-busqueda').textContent), null, { timeout: 30000 });
  const audius = await p.evaluate(() => [...document.querySelectorAll('#resultados-busqueda .resultado span')].slice(0, 3).map((s) => s.textContent).concat(document.querySelector('#resultados-busqueda > p')?.textContent || []));
  let guardada = null;
  if (await p.$('#resultados-busqueda .resultado .primario')) {
    await p.click('#resultados-busqueda .resultado .primario');
    await p.waitForFunction(() => /Guardada|Reintentar/.test(document.querySelector('#resultados-busqueda .resultado .primario').textContent), null, { timeout: 60000 });
    guardada = await p.textContent('#resultados-busqueda .resultado .primario');
  }
  await p.screenshot({ path: DAT + 'canciones.png' });
  console.log(JSON.stringify({ extras, exp, pubs, aviso, videosGuardados, rx, proyRx, audius, guardada, errores }, null, 1));
  await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e); process.exit(1); });

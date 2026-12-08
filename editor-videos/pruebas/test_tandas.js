const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.wav': 'audio/wav', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let u = q.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8803);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/workers\.dev|onrender/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://localhost:8803/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const ids = await p.evaluate(async () => {
    const files = await Promise.all([1, 2, 3].map(async (i) => new File([await (await fetch(`/datos/clip${i}.webm`)).blob()], `clip${i}.webm`, { type: 'video/webm' })));
    const ids = await window.__ev.importarClips(files, 'General');
    const c = await window.__ev.guardarCancionEnLib(await (await fetch('/datos/musica.wav')).blob(), 'musica.wav', 10, 6);
    return { clips: ids, cancion: c.id };
  });
  await p.click('#btn-nuevo'); await p.waitForTimeout(700);
  for (const i of [0, 1, 2]) { await p.click(`#as-grid .clip[data-id="${ids.clips[i]}"]`); await p.click('#as-sig'); await p.waitForTimeout(400); }
  await p.click('#as-sig'); await p.waitForTimeout(300); await p.click('#as-canciones label:nth-child(2) input'); await p.click('#as-sig');
  await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0, null, { timeout: 15000 });
  // más clips en el gancho para que haya combinaciones
  await p.evaluate((cl) => { const P = window.__ev.P; for (const k of ['gancho', 'cuerpo', 'showcase']) P.pools[k] = [...new Set([...P.pools[k], ...cl])]; }, ids.clips);
  await p.click('.barra-herr [data-a="mas"]'); await p.click('#herr-mas [data-tab="multiplicar"]'); await p.fill('#mult-n', '2'); await p.click('#btn-mult');
  await p.waitForFunction(() => document.querySelector('#btn-mult').hidden, null, { timeout: 10000 });
  await p.waitForFunction(() => !document.querySelector('#btn-mult').hidden, null, { timeout: 120000 });
  const est = await p.evaluate(() => document.querySelector('#mult-estado')?.textContent || '');
  const tandas = await p.evaluate(() => window.__ev.leerTandas().map((t) => ({ n: t.nombre, tr: t.trabajos.map((x) => `${x.nombre} ${x.estado} vid:${!!x.videoId} ${x.piezas.clips.map((c) => c.hueco + '=' + c.nombre).join(',')} ♪${x.piezas.cancion}`) })));
  await p.evaluate(() => window.__ev.mostrar('publicar')); await p.click('#pub-tabs [data-t="tandas"]'); await p.waitForTimeout(300);
  await p.click('#lista-tandas summary'); await p.click('#lista-tandas details[open] [data-a="ver"] >> nth=0'); await p.waitForTimeout(800);
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
  await p.screenshot({ path: DAT + 'tandas.png', fullPage: true });
  await p.click('#lista-tandas [data-a="editar"]'); await p.waitForTimeout(1500);
  const editor = await p.evaluate(() => ({ nombre: window.__ev.P.nombre, segs: window.__ev.P.segs.length, visible: !document.querySelector('#v-editor').hidden }));
  console.log(JSON.stringify({ est, tandas, ancho, editor, err }, null, 1)); await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

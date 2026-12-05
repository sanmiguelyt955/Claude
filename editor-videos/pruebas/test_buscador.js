const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/';
const SRV = 'https://servidor-canciones-editor.onrender.com/' + fs.readFileSync(__dirname + '/../cf/clave_canciones', 'utf8').trim();
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => {
  let u = q.url.split('?')[0]; if (u === '/') u = '/index.html';
  fs.readFile(path.join(APP, u), (e, d) => {
    if (e) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'content-type': tipos[path.extname(u)] || 'application/octet-stream' }); r.end(d);
  });
}).listen(8801);
(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost' } });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ignoreHTTPSErrors: true });
  await ctx.route(/workers\.dev/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.goto('http://localhost:8801/');
  await p.evaluate((s) => localStorage.setItem('ev_srv_canciones', JSON.stringify(s)), SRV); await p.reload();
  if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  await p.evaluate(() => window.__ev.mostrar('canciones'));
  await p.fill('#buscar-q', 'bad bunny monaco'); await p.click('#btn-buscar');
  await p.waitForFunction(() => document.querySelectorAll('#resultados-busqueda .resultado').length || /No se pudo/.test(document.querySelector('#resultados-busqueda').textContent), null, { timeout: 120000 });
  const lista = await p.evaluate(() => [...document.querySelectorAll('#resultados-busqueda .resultado .res-texto')].slice(0, 3).map((d) => d.innerText.replace(/\n/g, ' / ')));
  await p.screenshot({ path: __dirname + '/buscador.png' });
  const btn = (await p.$$('#resultados-busqueda .resultado .primario'))[1]; await btn.click();
  await p.waitForFunction(() => [...document.querySelectorAll('#resultados-busqueda .resultado .primario')].some((x) => /Guardada|Reintentar/.test(x.textContent)), null, { timeout: 200000 });
  const nota = await p.evaluate(() => [...document.querySelectorAll('#resultados-busqueda .res-texto .nota')].filter((n) => !n.hidden).map((n) => n.textContent));
  const lib = await p.evaluate(async () => (await window.__ev.DB.todos('canciones')).map((c) => `${c.nombre} (${Math.round(c.dur)} s)`));
  await p.screenshot({ path: __dirname + '/buscador2.png' });
  console.log(JSON.stringify({ lista, nota, lib, err }, null, 1));
  await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

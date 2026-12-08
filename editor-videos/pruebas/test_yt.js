const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/';
let pedidos = [];
const srv = http.createServer((q, r) => {
  let u = q.url.split('?')[0]; if (u === '/') u = '/index.html'; pedidos.push(u);
  fs.readFile(path.join(APP, u), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(u)] || 'application/octet-stream' }); r.end(d); });
}).listen(8798);
(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost' } });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, ignoreHTTPSErrors: true });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.goto('http://localhost:8798/');
  await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  await p.waitForTimeout(1500);
  // YouTube
  await p.evaluate(() => window.__ev.mostrar('canciones'));
  await p.fill('#url-cancion', 'https://youtu.be/dQw4w9WgXcQ'); await p.click('#btn-url-cancion');
  await p.waitForFunction(() => /Del video|No encontré|No pude/.test(document.querySelector('#resultados-busqueda').textContent), null, { timeout: 30000 });
  const yt = await p.evaluate(() => ({ q: document.querySelector('#buscar-q').value, nota: document.querySelector('#resultados-busqueda > p').textContent, res: [...document.querySelectorAll('#resultados-busqueda .resultado span')].slice(0, 4).map((s) => s.textContent) }));
  // segunda apertura: ¿pide archivos a la red?
  pedidos = []; await p.reload(); await p.waitForTimeout(800); const segunda = [...pedidos];
  // sin conexión
  await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(800);
  const offline = await p.evaluate(() => !!document.querySelector('#menu') && typeof window.__ev === 'object');
  console.log(JSON.stringify({ yt, segunda, offline, cajas: await p.evaluate(() => caches.keys()), err }, null, 1));
  await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

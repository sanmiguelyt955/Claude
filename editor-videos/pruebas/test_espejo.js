const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let u = q.url.split('?')[0]; if (u === '/') u = '/index.html'; fs.readFile(path.join(APP, u), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); }).listen(8817);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route(/workers\.dev|onrender/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.goto('http://localhost:8817/'); await p.waitForTimeout(500);
  await p.evaluate(() => { localStorage.setItem('ev_srv_canciones', JSON.stringify('https://x.onrender.com/CLAVE-DE-PRUEBA')); localStorage.setItem('ev_conexion', JSON.stringify('https://c.workers.dev/CLAVE-DE-PRUEBA')); });
  await p.reload(); await p.waitForTimeout(800); // guarda el espejo al abrir
  await p.evaluate(() => { localStorage.removeItem('ev_srv_canciones'); localStorage.removeItem('ev_conexion'); sessionStorage.clear(); }); // el iPhone «borra» localStorage
  await p.reload(); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({ srv: localStorage.getItem('ev_srv_canciones'), con: localStorage.getItem('ev_conexion') }));
  console.log(JSON.stringify({ ...r, err })); await b.close(); srv.close();
})();

const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/';
const srv = http.createServer((q, r) => { let u = q.url.split('?')[0]; if (u === '/') u = '/index.html'; fs.readFile(path.join(APP, u), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); }).listen(8799);
(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost' } });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, ignoreHTTPSErrors: true }); const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.goto('http://localhost:8799/'); await p.evaluate(() => window.__ev.mostrar('ajustes'));
  const antes = await p.textContent('#estado-modelo');
  await p.click('#btn-bajar-modelo');
  await p.waitForFunction(() => /✓|No se pudo/.test(document.querySelector('#estado-modelo').textContent), null, { timeout: 280000 });
  console.log(JSON.stringify({ antes, despues: await p.textContent('#estado-modelo'), oculto: await p.evaluate(() => document.querySelector('#btn-bajar-modelo').hidden), err }));
  await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

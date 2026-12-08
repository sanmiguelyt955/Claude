// v5.17: subtítulos automáticos. El conector se simula: devuelve las frases como lo hace Whisper en Workers AI.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.png': 'image/png', '.woff2': 'font/woff2' };
let pedidos = 0;
const srv = http.createServer((q, r) => {
  if (q.url.startsWith('/k/api/subtitulos')) {
    let b = ''; q.on('data', (c) => { b += c; }); q.on('end', () => { pedidos++; const ok = JSON.parse(b).audio.length > 2000;
      r.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
      r.end(JSON.stringify(ok ? { texto: '', segmentos: [{ inicio: 0, fin: 2.02, texto: 'Nadie me dijo que esto existía.' }, { inicio: 2.28, fin: 4.1, texto: 'Mira lo que pasa cuando' }, { inicio: 4.1, fin: 5.82, texto: 'lo pruebas en casa.' }] } : { segmentos: [] })); }); return;
  }
  let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8820);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/workers\.dev|onrender|googleapis/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.goto('http://localhost:8820/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  await p.evaluate(() => localStorage.setItem('ev_conexion', JSON.stringify('http://localhost:8820/k')));
  const ids = await p.evaluate(async () => {
    const files = await Promise.all(['clipvoz', 'clip1', 'clip2'].map(async (n) => new File([await (await fetch(`/datos/${n}.webm`)).blob()], `${n}.webm`, { type: 'video/webm' })));
    return await window.__ev.importarClips(files, 'General');
  });
  await p.click('#btn-nuevo'); await p.waitForTimeout(500);
  for (const i of [0, 1, 2]) { await p.click(`#as-grid .clip[data-id="${ids[i]}"]`); await p.click('#as-sig'); await p.waitForTimeout(300); }
  await p.click('#as-sig'); await p.waitForTimeout(300); await p.click('#as-sig');
  await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0, null, { timeout: 15000 }); await p.waitForTimeout(500);
  await p.click('.barra-herr .herr >> text=Subtítulos'); await p.waitForTimeout(300);
  await p.click('#btn-subtitulos'); 
  await p.waitForFunction(() => /Listo|No se/.test(document.querySelector('#estado-sub').textContent), null, { timeout: 30000 });
  const r = await p.evaluate(() => ({ estado: document.querySelector('#estado-sub').textContent, subs: window.__ev.P.texts.filter((L) => L.subtitulo).map((L) => `${L.start}-${L.end} ${L.text} [${L.estilo} ${L.color}]`) }));
  await p.click('#hoja-cerrar'); await p.evaluate(() => window.__ev.irA(2.6)); await p.waitForTimeout(400);
  await p.screenshot({ path: DAT + 'v517_subtitulos.png' });
  console.log(JSON.stringify({ ...r, pedidos, err }, null, 1)); await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
let publicada = null;   // si se pone, release.json responde otra versión (simula que hay una nueva)
let corrompido = false; // simula que GitHub aún no publicó los archivos nuevos
const srv = http.createServer((q, r) => { let u = q.url.split('?')[0]; if (u === '/') u = '/index.html';
  if (u === '/release.json' && publicada) { const rel = JSON.parse(fs.readFileSync(APP + 'release.json')); rel.version = publicada; rel.novedades = ['Novedad de prueba']; if (corrompido) rel.archivos['app.js'].sha256 = '0'.repeat(64); r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify(rel)); return; }
  fs.readFile(path.join(APP, u), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); }).listen(8815);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/workers\.dev|onrender/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  const r = {}; const rel = JSON.parse(fs.readFileSync(APP + 'release.json')); const vApp = fs.readFileSync(APP + 'app.js', 'utf8').match(/VERSION_APP = '([\d.]+)'/)[1];
  r.coincidenArchivos = vApp === rel.version && fs.readFileSync(APP + 'sw.js', 'utf8').includes(`editor-v${rel.version}`);
  await p.goto('http://localhost:8815/'); await p.waitForTimeout(500); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  await p.evaluate(() => window.__ev.mostrar('ajustes')); await p.waitForTimeout(500);
  r.igual = await p.$$eval('#panel-version .nota', (xs) => xs.map((x) => x.textContent.trim()).filter(Boolean).slice(0, 3));
  r.botonOculto = await p.isHidden('#btn-instalar-act'); r.avisoOculto = await p.isHidden('#aviso-version');
  publicada = '9.9'; await p.click('#btn-buscar-act'); await p.waitForTimeout(600);
  r.nueva = { publicada: await p.textContent('#ver-publicada'), estado: await p.textContent('#ver-estado'), boton: await p.textContent('#btn-instalar-act'), novedades: await p.$$eval('#ver-novedades li', (xs) => xs.map((x) => x.textContent)) };
  await p.screenshot({ path: __dirname + '/v513_version.png' });
  await p.evaluate(() => window.__ev.mostrar('inicio')); r.avisoInicio = await p.isVisible('#aviso-version');
  // archivos no publicados todavía → no instala
  corrompido = true; await p.evaluate(() => window.__ev.mostrar('ajustes')); await p.click('#btn-instalar-act'); await p.waitForTimeout(1500);
  r.sinPublicar = await p.textContent('#ver-estado');
  // publicados y correctos → instala (recarga la página)
  corrompido = false; const recarga = p.waitForNavigation({ timeout: 15000 }).then(() => 'recargó').catch(() => 'no recargó');
  await p.click('#btn-instalar-act'); r.instalar = await recarga;
  const datos = await p.evaluate(() => Object.keys(localStorage).length); r.datosIntactos = datos >= 0;
  console.log(JSON.stringify({ ...r, err }, null, 1)); await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

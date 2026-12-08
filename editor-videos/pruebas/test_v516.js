// v5.16: editor estilo CapCut/Edits (barra horizontal, hoja, pista de textos, deshacer/rehacer, fuentes y emojis) en celular y computadora
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8818);
async function sesion(b, vista, nombre) {
  const ctx = await b.newContext(vista); await ctx.route(/workers\.dev|onrender|googleapis/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.goto('http://localhost:8818/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const ids = await p.evaluate(async () => {
    const files = await Promise.all([1, 2, 3].map(async (i) => new File([await (await fetch(`/datos/clip${i}.webm`)).blob()], `clip${i}.webm`, { type: 'video/webm' })));
    return await window.__ev.importarClips(files, 'General');
  });
  await p.click('#btn-nuevo'); await p.waitForTimeout(500);
  for (const i of [0, 1, 2]) { await p.click(`#as-grid .clip[data-id="${ids[i]}"]`); await p.click('#as-sig'); await p.waitForTimeout(300); }
  await p.click('.grupo-textos[data-g="gancho"] [data-a="mas-grupo"]'); await p.fill('.grupo-textos[data-g="gancho"] .tarjeta >> nth=0 >> textarea', 'Nadie me dijo esto 😱');
  await p.click('#as-sig'); await p.waitForTimeout(300); await p.click('#as-sig');
  await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0, null, { timeout: 15000 }); await p.waitForTimeout(600);
  const r = {};
  r.menuOculto = !(await p.isVisible('#menu'));
  r.herramientas = await p.$$eval('.barra-herr .herr span', (xs) => xs.map((x) => x.textContent));
  r.barraHorizontal = await p.$eval('.barra-herr', (e) => getComputedStyle(e).flexWrap + ' ' + getComputedStyle(e).overflowX);
  r.pistaTextos = await p.$$eval('#tl-textos .tl-capa', (xs) => xs.map((x) => x.textContent));
  await p.screenshot({ path: DAT + `v516_${nombre}_editor.png` });
  // Texto: abre la hoja, cambia fuente, estilo, color y añade un emoji
  await p.click('.barra-herr .herr >> text=Texto'); await p.waitForTimeout(200); await p.click('#sel-acciones [data-acc="ideas"]'); await p.waitForTimeout(300);
  r.hojaVisible = await p.isVisible('#hoja'); r.titulo = await p.textContent('#hoja-titulo');
  await p.selectOption('#lista-textos .tarjeta >> nth=0 >> [data-f="fuente"]', 'tiktok-negra');
  await p.selectOption('#lista-textos .tarjeta >> nth=0 >> [data-f="estilo"]', 'linea');
  await p.click('#lista-textos .tarjeta >> nth=0 >> [data-color="#fe2c55"]');
  await p.click('#lista-textos .tarjeta >> nth=0 >> .emojis summary'); await p.click('#lista-textos .tarjeta >> nth=0 >> [data-emoji="🔥"]');
  await p.waitForTimeout(700);
  r.capa = await p.evaluate(() => { const L = window.__ev.P.texts[0]; return `${L.fuente} ${L.estilo} ${L.color} «${L.text}»`; });
  r.fuenteCargada = await p.evaluate(() => document.fonts.check('900 40px "TikTok Sans"'));
  await p.evaluate(() => window.__ev.irA(0.5)); await p.waitForTimeout(400);
  await p.screenshot({ path: DAT + `v516_${nombre}_texto.png` });
  // deshacer / rehacer
  r.antes = await p.evaluate(() => window.__ev.P.texts[0].estilo);
  await p.click('#btn-deshacer'); await p.waitForTimeout(900); r.trasDeshacer = await p.evaluate(() => `${window.__ev.P.texts[0].estilo} «${window.__ev.P.texts[0].text}»`);
  await p.click('#btn-rehacer'); await p.waitForTimeout(900); r.trasRehacer = await p.evaluate(() => `${window.__ev.P.texts[0].estilo} «${window.__ev.P.texts[0].text}»`);
  // Voz: abre extras y enfoca grabar
  if (nombre === 'iphone') await p.click('#hoja-cerrar');
  await p.click('.barra-herr .herr >> text=Voz'); await p.waitForTimeout(500); r.vozVisible = await p.isVisible('#btn-grabar-voz');
  // Exportar desde la cabecera
  await p.click('#btn-ed-exportar'); await p.waitForTimeout(300); r.exportar = await p.isVisible('#btn-exportar');
  if (nombre === 'iphone') { await p.click('#hoja-cerrar'); await p.waitForTimeout(200); r.hojaCerrada = !(await p.isVisible('#hoja')); }
  r.ancho = await p.evaluate(() => document.documentElement.scrollWidth);
  await p.screenshot({ path: DAT + `v516_${nombre}_final.png` });
  await ctx.close(); return { ...r, err };
}
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const out = {};
  out.iphone = await sesion(b, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }, 'iphone');
  out.compu = await sesion(b, { viewport: { width: 1440, height: 900 } }, 'compu');
  console.log(JSON.stringify(out, null, 1)); await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

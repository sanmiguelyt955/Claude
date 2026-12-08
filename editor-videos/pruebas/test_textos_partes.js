const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let u = q.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8816);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/workers\.dev|onrender/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.goto('http://localhost:8816/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const ids = await p.evaluate(async () => {
    const files = await Promise.all([1, 2, 3].map(async (i) => new File([await (await fetch(`/datos/clip${i}.webm`)).blob()], `clip${i}.webm`, { type: 'video/webm' })));
    return await window.__ev.importarClips(files, 'General');
  });
  const r = {};
  await p.click('#btn-nuevo'); await p.waitForTimeout(600);
  for (const i of [0, 1, 2]) { await p.click(`#as-grid .clip[data-id="${ids[i]}"]`); await p.click('#as-sig'); await p.waitForTimeout(400); }
  r.grupos = await p.$$eval('.grupo-textos', (xs) => xs.map((x) => x.dataset.g));
  r.ganchoVisual = await p.textContent('.grupo-textos[data-g="gancho"]');
  // cuerpo: dos ideas en cadena; showcase: una con variantes; gancho: sin texto
  await p.click('.grupo-textos[data-g="cuerpo"] [data-a="mas-grupo"]'); await p.fill('.grupo-textos[data-g="cuerpo"] .tarjeta >> nth=0 >> textarea', 'Si estás harta de que se te caiga todo, mira esto');
  await p.click('.grupo-textos[data-g="cuerpo"] [data-a="mas-grupo"]'); await p.fill('.grupo-textos[data-g="cuerpo"] .tarjeta >> nth=1 >> textarea', 'Se pega en 2 segundos');
  await p.click('.grupo-textos[data-g="showcase"] [data-a="mas-grupo"]'); await p.fill('.grupo-textos[data-g="showcase"] .tarjeta >> nth=0 >> textarea', 'Te lo dejo en mi perfil || Búscalo en mi perfil');
  r.aviso = await p.textContent('#as-grupo-activo');
  await p.screenshot({ path: DAT + 'partes_textos.png', fullPage: true });
  r.ancho = await p.evaluate(() => document.documentElement.scrollWidth);
  await p.click('#as-sig'); await p.waitForTimeout(300); await p.click('#as-sig');
  await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0 && window.__ev.P.texts.length > 0, null, { timeout: 15000 });
  r.tramos = await p.evaluate(() => { const v = window.__ev; const seg = (pa) => { const is = v.P.segs.map((s, i) => s.parte === pa ? i : -1).filter((i) => i >= 0); return [v.R.starts[is[0]], v.R.starts[is.at(-1)] + (v.P.segs[is.at(-1)].fin - v.P.segs[is.at(-1)].ini) / v.P.segs[is.at(-1)].vel].map((x) => +x.toFixed(2)); }; return { gancho: seg('gancho'), cuerpo: seg('cuerpo'), showcase: seg('showcase'), total: +v.R.total.toFixed(2) }; });
  r.capas = await p.evaluate(() => window.__ev.P.texts.map((t) => `«${t.text}» ${t.start}-${t.end}`));
  console.log(JSON.stringify({ ...r, err }, null, 1)); await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.wav': 'audio/wav', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  let u = q.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(8798);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route(/workers\.dev|onrender/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  p.on('dialog', (d) => d.accept(d.type() === 'prompt' ? 'Rayos X' : undefined));
  await p.goto('http://localhost:8798/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  // Rayos X
  await p.evaluate(() => window.__ev.mostrar('rayos'));
  await p.setInputFiles('#f-rayos', DAT + 'rx.webm');
  await p.waitForFunction(() => window.__ev.RX.partes?.length, null, { timeout: 60000 });
  const normal = await p.evaluate(() => window.__ev.RX.partes.length);
  await p.click('#rx-cortes [data-s="8"]'); const nota = await p.textContent('#rx-cortes-nota');
  await p.click('#btn-rx-otra'); await p.waitForTimeout(300);
  await p.waitForFunction(() => /parte|corte|listo|Listo|✓/i.test(document.querySelector('#rx-estado').textContent) && window.__ev.RX.partes?.length, null, { timeout: 60000 });
  const muchos = await p.evaluate(() => window.__ev.RX.partes.length);
  await p.click('#rx-partes [data-a="lib"]'); await p.waitForTimeout(500);
  const lib = await p.evaluate(async () => (await window.__ev.DB.todos('clips')).map((c) => `${c.nombre} [${c.carpeta}] ${c.ini}-${c.fin} dur ${c.dur}`));
  const btnLib = await p.textContent('#rx-partes [data-a="lib"]');
  // enlace YouTube → explica el bloqueo
  await p.fill('#rx-enlace', 'https://youtu.be/dQw4w9WgXcQ'); await p.click('#btn-rx-enlace'); const yt = await p.textContent('#rx-estado');
  await p.screenshot({ path: DAT + 'lote_a_rayos.png', fullPage: true });
  // Proyecto desde Rayos X y cortar en el cabezal
  await p.click('#btn-rx-proyecto'); await p.waitForFunction(() => window.__ev.P && /Rayos X/.test(window.__ev.P.nombre) && window.__ev.R.total > 0, null, { timeout: 15000 }); await p.waitForTimeout(800);
  const antes = await p.evaluate(() => window.__ev.P.segs.map((s) => `${s.ini}-${s.fin}`));
  await p.evaluate(() => window.__ev.irA(1.0)); await p.waitForTimeout(300);
  await p.evaluate(() => (window.__ev.activarPestana('clip'), window.__ev.abrirHoja('clip')));
  const dbg = await p.evaluate(() => ({ t: window.__ev.R.t, sel: window.__ev.R.sel, starts: window.__ev.R.starts, edHidden: document.querySelector('#v-editor').hidden, act: document.activeElement?.tagName + '#' + document.activeElement?.id, btn: !!document.querySelector('#caja-clip .acciones [data-c="cortar"]') }));
  console.error(JSON.stringify(dbg));
  await p.keyboard.press('c'); await p.waitForTimeout(600);
  const despues = await p.evaluate(() => window.__ev.P.segs.map((s) => `${s.ini}-${s.fin}`));
  const total = await p.evaluate(() => window.__ev.R.total);
  // B-roll
  await p.evaluate(() => (window.__ev.activarPestana('extras'), window.__ev.abrirHoja('extras')));
  await p.setInputFiles('#f-sobre-img', DAT + 'rojo.png'); await p.waitForTimeout(800);
  const opB = await p.$$eval('select[data-f="forma"] option', (os) => os.map((o) => o.value)).catch(() => []);
  await p.selectOption('select[data-f="forma"]', 'completo'); await p.waitForTimeout(600);
  const pix = await p.evaluate(() => { const c = document.querySelector('canvas'); const x = c.getContext('2d'); return [[5, 5], [c.width / 2, c.height / 2], [c.width - 5, c.height - 5]].map(([a, b]) => [...x.getImageData(a, b, 1, 1).data].slice(0, 3).join(',')); });
  console.error('pix', JSON.stringify(pix));
  await p.screenshot({ path: DAT + 'lote_a_editor.png' });
  console.log(JSON.stringify({ normal, muchos, nota, lib, btnLib, yt, antes, despues, total, opB, err }, null, 1));
  await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = '/tmp/claude-0/s/158292683066/scratchpad/v4/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.wav': 'audio/wav', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  let u = q.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(8796);

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errores = []; p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  await p.goto('http://localhost:8796/');
  await p.waitForTimeout(500);
  await p.screenshot({ path: DAT + 'inicio.png' });

  // biblioteca: 6 clips y una canción con drop en 6 s
  const ids = await p.evaluate(async () => {
    const files = await Promise.all([1, 2, 3, 4, 5, 6].map(async (i) => new File([await (await fetch(`/datos/clip${i}.webm`)).blob()], `clip${i}.webm`, { type: 'video/webm' })));
    const ids = await window.__ev.importarClips(files, 'General');
    const blob = await (await fetch('/datos/musica.wav')).blob();
    const c = await window.__ev.guardarCancionEnLib(blob, 'musica.wav', 10, 6);
    return { clips: ids, cancion: c.id };
  });

  // asistente visual
  await p.click('#btn-nuevo'); await p.waitForTimeout(800);
  await p.click(`#as-grid .clip[data-id="${ids.clips[0]}"]`); await p.click(`#as-grid .clip[data-id="${ids.clips[1]}"]`);
  await p.waitForTimeout(300); await p.screenshot({ path: DAT + 'asistente.png' });
  await p.click('#as-sig'); await p.waitForTimeout(400);
  await p.click(`#as-grid .clip[data-id="${ids.clips[2]}"]`); await p.click(`#as-grid .clip[data-id="${ids.clips[3]}"]`); await p.click('#as-sig'); await p.waitForTimeout(400);
  await p.click(`#as-grid .clip[data-id="${ids.clips[4]}"]`); await p.click(`#as-grid .clip[data-id="${ids.clips[5]}"]`); await p.click('#as-sig'); await p.waitForTimeout(400);
  await p.click('#as-sig'); await p.waitForTimeout(300); await p.click('#as-canciones label:nth-child(2) input'); await p.click('#as-sig');
  await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0, null, { timeout: 15000 });
  const proy = await p.evaluate(() => ({ segs: window.__ev.P.segs.map((s) => s.parte + ':' + s.clipId), total: window.__ev.R.total, cancion: window.__ev.P.music.libId }));

  // texto, comentario y zona tapada
  await p.click('[data-tab="textos"]'); await p.click('#btn-add-texto'); await p.click('#btn-add-comentario');
  await p.evaluate(() => { const P = window.__ev.P; P.texts[0].text = 'Gancho A||Gancho B||Gancho C'; P.texts[0].end = 9; P.texts[1].start = 3; P.texts[1].end = 6; });
  await p.click('.barra-herr [data-a="mas"]'); await p.click('#herr-mas [data-tab="tapar"]'); await p.click('#btn-tapa-dif');
  await p.click('[data-tab="audio"]'); await p.evaluate(() => { document.querySelector('#vol-orig').value = 50; document.querySelector('#vol-orig').dispatchEvent(new Event('input')); });
  await p.evaluate(() => window.__ev.irA(4)); await p.waitForTimeout(300);
  await p.screenshot({ path: DAT + 'editor.png', fullPage: true });
  const notaDrop = await p.textContent('#nota-drop');

  // exportar 720p
  await p.click('.barra-herr [data-a="mas"]'); await p.click('#herr-mas [data-tab="exportar"]'); await p.click('#calidad [data-q="720"]');
  await p.click('#btn-exportar');
  await p.waitForFunction(() => !document.querySelector('#resultado').hidden || /No se pudo/.test(document.querySelector('#estado-exp').textContent), null, { timeout: 60000 });
  const exp = await p.textContent('#estado-exp');
  const b64 = await p.evaluate(async () => { const r = window.__ev.R.ultimo; if (!r) return null; const u = new Uint8Array(await r.blob.arrayBuffer()); let s = ''; for (const c of u) s += String.fromCharCode(c); return { n: r.nombre, d: btoa(s) }; });
  if (b64) fs.writeFileSync(DAT + 'export.' + b64.n.split('.').pop(), Buffer.from(b64.d, 'base64'));

  // multiplicar 3 videos
  await p.click('.barra-herr [data-a="mas"]'); await p.click('#herr-mas [data-tab="multiplicar"]'); await p.waitForTimeout(300);
  const posibles = await p.textContent('#mult-posibles');
  await p.fill('#mult-n', '3'); await p.selectOption('#mult-cancion', '__actual');
  await p.click('#btn-mult');
  await p.waitForFunction(() => /Listo|Error|No quedan/.test(document.querySelector('#estado-mult').textContent), null, { timeout: 120000 });
  const mult = await p.textContent('#estado-mult');
  const usados = await p.evaluate(() => window.__ev.P.usados);
  const multB = await p.evaluate(async () => Promise.all([...document.querySelectorAll('#resultados-mult a')].map(async (a) => { const u = new Uint8Array(await (await fetch(a.href)).arrayBuffer()); let s = ''; for (const c of u) s += String.fromCharCode(c); return { n: a.download, d: btoa(s) }; })));
  multB.forEach((x, i) => fs.writeFileSync(DAT + `mult${i + 1}.` + x.n.split('.').pop(), Buffer.from(x.d, 'base64')));
  await p.screenshot({ path: DAT + 'multiplicar.png', fullPage: true });
  const despues = await p.evaluate(() => window.__ev.P.segs.map((s) => s.parte + ':' + s.clipId));

  // vistas
  for (const v of ['canciones', 'drop', 'fotos', 'ajustes']) { await p.evaluate((x) => window.__ev.mostrar(x), v); await p.waitForTimeout(500); await p.screenshot({ path: DAT + v + '.png' }); }
  console.log(JSON.stringify({ ids, proy, notaDrop, exp, posibles, mult, usados, restaurado: JSON.stringify(despues) === JSON.stringify(proy.segs), errores }, null, 1));
  await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e); process.exit(1); });

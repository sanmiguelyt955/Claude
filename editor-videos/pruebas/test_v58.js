const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.wav': 'audio/wav', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let u = q.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8804);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/workers\.dev|onrender/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  let respuesta = 'Mi estilo';
  p.on('dialog', (d) => d.accept(d.type() === 'prompt' ? respuesta : undefined));
  await p.goto('http://localhost:8804/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const ids = await p.evaluate(async () => {
    const files = await Promise.all([1, 2, 3].map(async (i) => new File([await (await fetch(`/datos/clip${i}.webm`)).blob()], `clip${i}.webm`, { type: 'video/webm' })));
    const ids = await window.__ev.importarClips(files, 'General');
    const c = await window.__ev.guardarCancionEnLib(await (await fetch('/datos/musica.wav')).blob(), 'musica.wav', 10, 6);
    return { clips: ids, cancion: c.id };
  });
  const r = {};
  // --- Canciones: carpeta + etiquetas + filtro
  await p.evaluate(() => window.__ev.mostrar('canciones')); await p.waitForTimeout(300);
  respuesta = 'Productos fitness'; await p.click('#btn-carpeta-canciones'); await p.waitForTimeout(300);
  await p.selectOption('#lista-canciones [data-a="carpeta"]', 'Productos fitness'); await p.waitForTimeout(300);
  await p.selectOption('#lista-canciones [data-a="genero"]', 'Reggaetón'); await p.waitForTimeout(300);
  await p.selectOption('#lista-canciones [data-a="sentimiento"]', 'Energía'); await p.waitForTimeout(300);
  r.cancion = await p.evaluate(async () => { const c = (await window.__ev.DB.todos('canciones'))[0]; return `${c.carpeta} | ${c.genero} | ${c.sentimiento}`; });
  r.filtro = await p.$$eval('#filtro-canciones option', (os) => os.map((o) => o.textContent));
  await p.selectOption('#filtro-canciones', 'etiqueta:Energía'); await p.waitForTimeout(300);
  r.filtradas = await p.$$eval('#lista-canciones .tarjeta', (xs) => xs.length);
  r.anchoCanciones = await p.evaluate(() => document.documentElement.scrollWidth);
  await p.screenshot({ path: DAT + 'v58_canciones.png', fullPage: true });
  // --- Papelera: borrar clip, ver, restaurar
  await p.evaluate(() => window.__ev.mostrar('clips')); await p.waitForTimeout(400);
  await p.click('#grid-clips [data-a="borrar"] >> nth=0'); await p.waitForTimeout(500);
  r.clipsTrasBorrar = await p.evaluate(async () => (await window.__ev.DB.todos('clips')).length);
  r.papelera = await p.evaluate(async () => (await window.__ev.DB.todos('papelera')).map((x) => `${x.tipo}:${x.item.nombre}`));
  await p.click('.papelera summary'); await p.click('#lista-papelera [data-a="restaurar"]'); await p.waitForTimeout(500);
  r.clipsTrasRestaurar = await p.evaluate(async () => (await window.__ev.DB.todos('clips')).length);
  // --- Editor: caption, colores, estilos guardados
  await p.evaluate(() => window.__ev.mostrar('inicio')); await p.click('#btn-nuevo'); await p.waitForTimeout(700);
  for (const i of [0, 1, 2]) { await p.click(`#as-grid .clip[data-id="${ids.clips[i]}"]`); await p.click('#as-sig'); await p.waitForTimeout(400); }
  await p.click('#as-sig'); await p.waitForTimeout(300); await p.click('#as-canciones label:nth-child(2) input'); await p.click('#as-sig');
  await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0, null, { timeout: 15000 });
  await p.evaluate(() => (window.__ev.activarPestana('textos'), window.__ev.abrirHoja('textos')));
  await p.evaluate(() => { (window.__ev.activarPestana('textos'), window.__ev.abrirHoja('textos')); window.__ev.abrirHoja('Texto'); }); await p.click('#btn-add-caption'); await p.waitForTimeout(300);
  const card = '#lista-textos .tarjeta:last-child';
  await p.fill(`${card} [data-f="text"]`, 'Caption de prueba');
  await p.$eval(`${card} [data-f="colorCaja"]`, (el) => { el.value = '#ff0066'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.$eval(`${card} [data-f="ancho"]`, (el) => { el.value = '50'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  respuesta = 'Caption rosa'; await p.click(`${card} [data-a="estilo"]`); await p.waitForTimeout(300);
  r.estilos = await p.evaluate(() => JSON.parse(localStorage.getItem('ev_estilos')).map((e) => `${e.nombre}: ${e.capa.kind} ${e.capa.colorCaja} ancho ${e.capa.ancho}`));
  const n0 = await p.evaluate(() => window.__ev.P.texts.length);
  const val = await p.$eval('#sel-estilo option:nth-child(2)', (o) => o.value);
  await p.selectOption('#sel-estilo', val); await p.waitForTimeout(300);
  r.textos = await p.evaluate(() => window.__ev.P.texts.map((t) => `${t.kind} «${t.text}» ${t.colorCaja || ''} ${t.ancho}`));
  r.textosAnadidos = (await p.evaluate(() => window.__ev.P.texts.length)) - n0;
  await p.evaluate(() => window.__ev.irA(0.5)); await p.waitForTimeout(400);
  r.pixelCaja = await p.evaluate(() => { const c = document.querySelector('canvas'), x = c.getContext('2d'); const y = Math.round(c.height * 0.8); for (let i = 0; i < c.width; i += 4) { const d = x.getImageData(i, y, 1, 1).data; if (d[0] > 200 && d[1] < 60 && d[2] > 60) return `rosa en x=${i}`; } return 'sin rosa'; });
  // --- Multiplicar: opción por carpeta
  await p.evaluate(() => (window.__ev.activarPestana('multiplicar'), window.__ev.abrirHoja('multiplicar')));
  r.opcionesCancion = await p.$$eval('#mult-cancion option', (os) => os.map((o) => o.textContent));
  // --- Rayos X: historial
  await p.evaluate(() => window.__ev.mostrar('rayos'));
  await p.setInputFiles('#f-rayos', DAT + 'rx.webm');
  await p.waitForFunction(() => !document.querySelector('#rx-res').hidden, null, { timeout: 60000 }); await p.waitForTimeout(800);
  r.historial = await p.$$eval('#rx-historial .tarjeta b', (xs) => xs.map((x) => x.textContent));
  await p.click('#rx-historial [data-a="abrir"]'); await p.waitForTimeout(400);
  r.abierto = await p.textContent('#rx-estado');
  // --- Animaciones
  await p.evaluate(() => window.__ev.mostrar('ajustes')); await p.click('#animaciones [data-a="rendimiento"]');
  r.anim = await p.evaluate(() => [document.documentElement.dataset.anim, localStorage.getItem('ev_animaciones'), document.querySelector('#nota-animaciones').textContent]);
  await p.reload(); r.animTrasRecargar = await p.evaluate(() => document.documentElement.dataset.anim);
  if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  await p.evaluate(() => window.__ev.mostrar('ajustes')); r.anchoAjustes = await p.evaluate(() => document.documentElement.scrollWidth);
  await p.screenshot({ path: DAT + 'v58_ajustes.png', fullPage: true });
  console.log(JSON.stringify({ ...r, err }, null, 1)); await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

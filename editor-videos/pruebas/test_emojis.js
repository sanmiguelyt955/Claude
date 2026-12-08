// v5.18: emojis estilo iOS (emoji-datasource-apple por CDN) en el selector del panel de texto y dibujados en el canvas.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8821);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ serviceWorkers: 'allow', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/workers\.dev|onrender|googleapis/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.goto('http://localhost:8821/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const ids = await p.evaluate(async () => {
    const files = await Promise.all([1, 2, 3].map(async (i) => new File([await (await fetch(`/datos/clip${i}.webm`)).blob()], `clip${i}.webm`, { type: 'video/webm' })));
    return await window.__ev.importarClips(files, 'General');
  });
  await p.click('#btn-nuevo'); await p.waitForTimeout(500);
  for (const i of [0, 1, 2]) { await p.click(`#as-grid .clip[data-id="${ids[i]}"]`); await p.click('#as-sig'); await p.waitForTimeout(300); }
  await p.click('#as-sig'); await p.waitForTimeout(300); await p.click('#as-sig');
  await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0, null, { timeout: 15000 }); await p.waitForTimeout(500);
  const r = {};
  // 1a) Editor de texto a pantalla completa: fila de emojis con las imágenes de Apple
  await p.click('.barra-herr .herr >> text=Texto'); await p.waitForTimeout(300);
  if (!(await p.isVisible('#editor-texto'))) await p.evaluate(() => document.querySelector('#btn-add-texto').click());
  await p.waitForSelector('#editor-texto:not([hidden])'); await p.fill('#et-texto', 'Mira esto ');
  await p.waitForFunction(() => [...document.querySelectorAll('#et-emojis img.emo')].slice(0, 8).every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 20000 });
  r.editorPantalla = await p.$$eval('#et-emojis button', (bs) => ({ botones: bs.length, conImagen: bs.filter((x) => x.querySelector('img.emo')).length }));
  await p.click('#et-emojis [data-emoji="🔥"]'); await p.click('#et-listo'); await p.waitForTimeout(300);
  // 1b) Lista de textos (hoja «Texto»): el selector desplegable
  await p.evaluate(() => { window.__ev.activarPestana('textos'); window.__ev.abrirHoja('Texto'); }); await p.waitForTimeout(300);
  await p.click('#lista-textos .tarjeta >> nth=0 >> .emojis summary');
  await p.waitForFunction(() => [...document.querySelectorAll('#lista-textos .rejilla-emojis img.emo')].slice(0, 20).every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 20000 });
  r.selector = await p.$$eval('#lista-textos .tarjeta >> nth=0 >> .rejilla-emojis button', (bs) => {
    const imgs = bs.map((x) => x.querySelector('img.emo'));
    return { botones: bs.length, conImagen: imgs.filter(Boolean).length, tamano: imgs[0]?.naturalWidth, src: imgs[0]?.src };
  });
  await p.click('#lista-textos .tarjeta >> nth=0 >> [data-emoji="❤️"]');
  r.texto = await p.evaluate(() => window.__ev.P.texts[0].text);
  // 2) Canvas: los emojis se dibujan con las imágenes (píxeles de color dentro de la caja del texto blanco)
  await p.click('#hoja-cerrar').catch(() => {});
  await p.evaluate(() => { const L = window.__ev.P.texts[0]; L.size = 90; L.estilo = 'contorno'; L.color = '#ffffff'; window.__ev.irA(Math.min(L.start + 0.2, window.__ev.R.total - 0.1)); });
  await p.waitForFunction(() => { const E = window.__ev.EMO; return E.size >= 2 && [...E.values()].every((e) => e.listo || e.fallo); }, null, { timeout: 20000 });
  await p.waitForTimeout(400);
  r.emojisCargados = await p.evaluate(() => [...window.__ev.EMO.entries()].map(([k, e]) => `${k}:${e.listo ? 'imagen' : e.fallo ? 'FALLÓ' : 'cargando'}`));
  r.canvas = await p.evaluate(() => {
    const cv = document.querySelector('#cv'), k = cv.width / 720, L = window.__ev.P.texts[0], c = window.__ev.R.cajas.get(L.id);
    const d = cv.getContext('2d').getImageData(c.x * k, c.y * k, c.w * k, c.h * k).data; let color = 0;
    for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); if (mx > 150 && mx - mn > 90) color++; }
    let limpio = true; try { cv.toDataURL(); } catch { limpio = false; }
    return { pixelesDeColor: color, sinContaminar: limpio };
  });
  await p.screenshot({ path: DAT + 'v518_emojis.png' });
  // 3) Sin conexión: tras recargar (con el service worker activo) los emojis quedan guardados
  // (la app solo registra el service worker con https; aquí se registra a mano en localhost)
  await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  await p.reload(); await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
  await p.evaluate(async () => { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@16.0.0/img/apple/64/1f525.png'; await im.decode().catch(() => {}); });
  await p.waitForTimeout(500);
  r.guardadosOffline = await p.evaluate(async () => (await (await caches.open('ev-emojis')).keys()).length);
  r.ok = r.selector.conImagen === r.selector.botones && r.editorPantalla.conImagen === r.editorPantalla.botones && r.texto.includes('🔥') && r.texto.includes('❤️') && r.canvas.pixelesDeColor > 200 && r.canvas.sinContaminar && !r.emojisCargados.some((x) => !x.endsWith('imagen')) && r.guardadosOffline > 0 && !err.length;
  console.log(JSON.stringify({ ...r, err }, null, 1)); await b.close(); srv.close(); process.exit(r.ok ? 0 : 1);
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

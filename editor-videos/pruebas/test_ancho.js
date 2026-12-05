const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
const srv = http.createServer((q, r) => { let u = q.url.split('?')[0]; if (u === '/') u = '/index.html'; const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8800);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.goto('http://localhost:8800/'); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const nombre = '9998203542008175-bd46a9f9-b7b8-4e20-bd86-b6bff72684b4-video_1ab96c94-ac19-4d0a-b27a-04c4325e0f90_1796457991701517047.mp4';
  await p.evaluate(async (n) => { const f = new File([await (await fetch('/datos/clip2.webm')).blob()], n, { type: 'video/webm' }); const [id] = await window.__ev.importarClips([f], 'General');
    await window.__ev.crearProyecto({ nombre: 'Proyecto 1', sel: { gancho: [], cuerpo: [id], showcase: [] }, k: { gancho: 0, cuerpo: 1, showcase: 0 } }); }, nombre);
  await p.waitForTimeout(800); await p.click('.tl-seg'); await p.waitForTimeout(300);
  const anchos = {};
  anchos.editor = await p.evaluate(() => document.documentElement.scrollWidth);
  await p.screenshot({ path: DAT + 'ancho_editor.png', fullPage: true });
  for (const t of ['textos', 'audio', 'tapar', 'extras', 'multiplicar', 'exportar']) { await p.click(`[data-tab="${t}"]`); await p.waitForTimeout(150); anchos[t] = await p.evaluate(() => [...document.querySelectorAll('#v-editor *')].filter((e) => e.getBoundingClientRect().right > 392 && e.offsetParent).map((e) => (e.id || e.className || e.tagName) + '<' + (e.parentElement.id || e.parentElement.className)).slice(0, 4)); }
  for (const v of ['inicio', 'clips', 'canciones', 'drop', 'rayos', 'publicar', 'fotos', 'ajustes']) { await p.evaluate((x) => window.__ev.mostrar(x), v); await p.waitForTimeout(250); anchos[v] = await p.evaluate((x) => Math.max(...[...document.querySelectorAll(`#v-${x} *`)].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect().right)), v); }
  await p.evaluate((x) => window.__ev.mostrar(x), 'clips'); await p.screenshot({ path: DAT + 'ancho_clips.png' });
  console.log(JSON.stringify({ anchos, err }));
  await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

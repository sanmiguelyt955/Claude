// v5.19: buscador «Catálogo» (metadatos del conector con miniatura, título, canal y duración) → Guardar → abre la pista en Drop Editor.
// El conector y el servidor de canciones se simulan en este mismo servidor local (sin red).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = path.join(__dirname, '..') + '/', DAT = __dirname + '/', PUERTO = 8822;
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.png': 'image/png', '.woff2': 'font/woff2', '.wav': 'audio/wav' };
const L = `http://localhost:${PUERTO}`;
let conectorActivo = true; const pedidos = [];
const META = [
  { id: 'dz:1', titulo: 'Canción de prueba', canal: 'Artista Uno', dur: 30, miniatura: `${L}/icon-192.png`, fuente: 'Deezer', url: null, oir: `${L}/datos/musica.wav` },
  { id: 'yt:AAAAAAAAAAA', titulo: 'Otra canción (Video oficial)', canal: 'Artista Dos', dur: 30, miniatura: `${L}/icon-512.png`, fuente: 'YouTube', url: 'https://www.youtube.com/watch?v=AAAAAAAAAAA', oir: null },
];
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, L); pedidos.push(u.pathname + (u.searchParams.get('fuente') ? '?fuente=' + u.searchParams.get('fuente') : ''));
  const j = (d, s = 200) => { r.writeHead(s, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); r.end(JSON.stringify(d)); };
  if (u.pathname === '/k/api/buscar') return conectorActivo ? j({ origen: 'Deezer', resultados: META, avisos: [] }) : (r.writeHead(404, { 'access-control-allow-origin': '*' }), r.end('No encontrado'));
  if (u.pathname === '/s/buscar') { // servidor de canciones (yt-dlp): SoundCloud y YouTube
    const yt = u.searchParams.get('fuente') === 'youtube';
    return j([{ titulo: yt ? 'Canción de prueba (audio)' : 'Canción de prueba', url: yt ? 'https://www.youtube.com/watch?v=BBBBBBBBBBB' : 'https://soundcloud.com/artista-uno/cancion', autor: 'Artista Uno', dur: 30, fuente: yt ? 'YouTube' : 'SoundCloud' }]);
  }
  if (u.pathname === '/s/descargar') {
    const d = fs.readFileSync(DAT + 'musica.wav');
    r.writeHead(200, { 'content-type': 'audio/wav', 'content-length': d.length, 'content-disposition': "attachment; filename*=UTF-8''Cancion%20de%20prueba.wav", 'access-control-allow-origin': '*', 'access-control-expose-headers': 'Content-Disposition' }); return r.end(d);
  }
  let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html';
  const f = p.startsWith('/datos/') ? path.join(DAT, p.slice(7)) : path.join(APP, p);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream', 'access-control-allow-origin': '*' }); r.end(d); });
}).listen(PUERTO);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route(/workers\.dev|onrender|googleapis|audius|openverse/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.goto(L + '/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  await p.evaluate((l) => { localStorage.setItem('ev_conexion', JSON.stringify(l + '/k')); localStorage.setItem('ev_srv_canciones', JSON.stringify(l + '/s')); }, L);
  await p.reload(); await p.waitForTimeout(300); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const r = {};
  // 1) Catálogo: miniatura, título, canal y duración
  await p.evaluate(() => window.__ev.mostrar('canciones'));
  r.fuentePorDefecto = await p.$eval('#fuente-busqueda .activa', (e) => e.dataset.f);
  await p.fill('#buscar-q', 'cancion de prueba'); await p.click('#btn-buscar');
  await p.waitForSelector('#resultados-busqueda .resultado img.res-mini');
  await p.waitForFunction(() => [...document.querySelectorAll('#resultados-busqueda img.res-mini')].every((i) => i.complete && i.naturalWidth > 0));
  r.resultados = await p.$$eval('#resultados-busqueda > .resultado', (xs) => xs.map((x) => ({ mini: !!x.querySelector('img.res-mini')?.naturalWidth, texto: x.querySelector('.res-texto').innerText.replace(/\n/g, ' / ') })));
  await p.screenshot({ path: DAT + 'v519_catalogo.png' });
  // 2) Guardar un resultado que solo trae datos (Deezer): busca el audio completo, lo baja y lo abre en Drop Editor
  await p.click('#resultados-busqueda > .resultado >> nth=0 >> button:has-text("Guardar")');
  await p.waitForFunction(() => !document.querySelector('#v-drop').hidden && !document.querySelector('#drop-caja').hidden, null, { timeout: 20000 });
  await p.waitForTimeout(400);
  r.drop = await p.evaluate(() => {
    const sel = document.querySelector('#drop-cancion'), o = document.querySelector('#onda'), d = o.getContext('2d').getImageData(0, 0, o.width, o.height).data;
    let pintados = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) pintados++;
    return { vista: 'drop', cancion: sel.options[sel.selectedIndex]?.text, pixelesOnda: pintados };
  });
  r.nota = await p.evaluate(() => document.querySelector('#resultados-busqueda .res-texto .nota')?.textContent);
  await p.screenshot({ path: DAT + 'v519_drop.png' });
  // 3) Conector sin el buscador (todavía no desplegado): la app usa YouTube por el servidor de canciones, con miniatura
  conectorActivo = false;
  await p.evaluate(() => window.__ev.mostrar('canciones')); await p.fill('#buscar-q', 'otra busqueda'); await p.click('#btn-buscar');
  await p.waitForSelector('#resultados-busqueda .resultado');
  r.respaldo = await p.$$eval('#resultados-busqueda > .resultado', (xs) => xs.map((x) => ({ mini: x.querySelector('img.res-mini')?.getAttribute('src'), texto: x.querySelector('.res-texto').innerText.replace(/\n/g, ' / ') })));
  r.pedidos = pedidos.filter((x) => /^\/(k|s)\//.test(x));
  r.ok = r.fuentePorDefecto === 'catalogo' && r.resultados.length === 2 && r.resultados.every((x) => x.mini) && /Artista Uno · 0:30/.test(r.resultados[0].texto)
    && r.drop.pixelesOnda > 1000 && /Cancion de prueba/.test(r.drop.cancion || '') && /i\.ytimg\.com\/vi\/BBBBBBBBBBB/.test(r.respaldo[0]?.mini || '') && !err.length;
  console.log(JSON.stringify({ ...r, err }, null, 1)); await b.close(); srv.close(); process.exit(r.ok ? 0 : 1);
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

// v5.22: respaldo de la biblioteca de canciones. Cada canción guardada tiene «Compartir / exportar»
// (navigator.share con archivos, si el navegador lo permite) y «Guardar en el dispositivo» (descarga directa).
// Comprueba nombre limpio + extensión original, tipo MIME, bytes idénticos al Blob de IndexedDB,
// el plan B (sin share → descarga), que cancelar la hoja no descargue nada y que funcione sin conexión.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  const f = path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8824);
const fallos = [];
const exigir = (cond, que) => { if (!cond) fallos.push(que); console.log(cond ? 'OK  ' : 'FALLA', que); };

// Canciones de prueba: [nombre guardado, tipo del Blob, nombre esperado del archivo, tipo esperado]
const CASOS = [
  ['Mi canción favorita.mp3', 'audio/mpeg', 'Mi canción favorita.mp3', 'audio/mpeg'],
  ['Nota de voz', 'audio/x-m4a', 'Nota de voz.m4a', 'audio/x-m4a'],
  ['Grabación: toma 1/2', 'audio/webm;codecs=opus', 'Grabación toma 1 2.webm', 'audio/webm'],
  ['Ambiente.ogg', '', 'Ambiente.ogg', 'audio/ogg'],
  ['Música separada', 'audio/wav', 'Música separada.wav', 'audio/wav'],
];

async function sesion(b, conShare) {
  const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 390, height: 844 } });
  await ctx.route(/workers\.dev|onrender|googleapis|jsdelivr/, (rt) => rt.abort());
  await ctx.addInitScript((modo) => {
    window.__compartidos = [];
    if (modo === 'si' || modo === 'cancelar') {
      navigator.canShare = (d) => !!(d && d.files && d.files.length);
      navigator.share = async (d) => { if (modo === 'cancelar') throw new DOMException('cancelado', 'AbortError');
        const f = d.files[0]; window.__compartidos.push({ name: f.name, type: f.type, size: f.size, title: d.title, bytes: Array.from(new Uint8Array(await f.arrayBuffer())) }); };
    } else { navigator.canShare = () => false; delete navigator.share; }
  }, conShare);
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => { err.push(e.message); console.log('ERR', e.message); });
  await p.goto('http://localhost:8824/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const ids = await p.evaluate(async (casos) => {
    const ids = [];
    for (let i = 0; i < casos.length; i++) {
      const [nombre, tipo] = casos[i];
      const bytes = new Uint8Array(2048 + i * 100).map((_, k) => (k * 7 + i) & 255);
      const c = await window.__ev.guardarCancionEnLib(new Blob([bytes], { type: tipo }), nombre, 5 + i, null);
      ids.push(c.id);
    }
    window.__ev.mostrar('canciones'); return ids;
  }, CASOS);
  await p.waitForTimeout(500);
  return { ctx, p, ids, err };
}
const bytesDe = (p, id) => p.evaluate(async (id) => Array.from(new Uint8Array(await (await window.__ev.DB.uno('canciones', id)).blob.arrayBuffer())), id);
const tarjeta = (id) => `#lista-canciones .tarjeta[data-id="${id}"]`;

(async () => {
  // Locale UTF-8: sin él, Chromium del contenedor cambia los nombres con acentos por «download» (en el iPhone no pasa).
  const b = await chromium.launch({ env: { ...process.env, LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8' } });

  // 1) Descarga directa: nombre limpio, extensión original, mismos bytes
  {
    const { ctx, p, ids, err } = await sesion(b, 'no');
    exigir(await p.locator('#lista-canciones .tarjeta [data-a="compartir"] svg').count() === CASOS.length, 'cada canción tiene el icono de compartir');
    exigir(await p.locator('#lista-canciones .tarjeta [data-a="descargar"] svg').count() === CASOS.length, 'cada canción tiene el icono de descargar');
    exigir(await p.locator('#lista-canciones .tarjeta [data-a="oir"]').count() === CASOS.length && await p.locator('#lista-canciones .tarjeta [data-a="drop"]').count() === CASOS.length, 'Escuchar y Drop Editor siguen en cada canción');
    const revocados = await p.evaluate(() => { const orig = URL.revokeObjectURL; window.__rev = 0; URL.revokeObjectURL = (u) => { window.__rev++; return orig.call(URL, u); }; return true; });
    for (let i = 0; i < CASOS.length; i++) {
      const id = ids[CASOS.length - 1 - i]; // la lista va de la más nueva a la más vieja
      const caso = CASOS[CASOS.length - 1 - i];
      const [dl] = await Promise.all([p.waitForEvent('download'), p.locator(`${tarjeta(id)} [data-a="descargar"]`).click()]);
      const ruta = await dl.path(); const bajados = fs.readFileSync(ruta); const orig = await bytesDe(p, id);
      exigir(dl.suggestedFilename() === caso[2], `descarga «${caso[0]}» → ${dl.suggestedFilename()} (esperado ${caso[2]})`);
      exigir(bajados.length === orig.length && bajados.every((v, k) => v === orig[k]), `descarga «${caso[0]}»: mismos ${orig.length} bytes que en IndexedDB`);
    }
    await p.waitForTimeout(4300);
    exigir(revocados && await p.evaluate(() => window.__rev) >= CASOS.length, 'cada enlace temporal se libera con URL.revokeObjectURL');
    // Sin hoja de compartir, «Compartir» también descarga (plan B)
    const [dl2] = await Promise.all([p.waitForEvent('download'), p.locator(`${tarjeta(ids[0])} [data-a="compartir"]`).click()]);
    exigir(dl2.suggestedFilename() === CASOS[0][2], `sin navigator.share, Compartir descarga ${dl2.suggestedFilename()}`);
    // Sin conexión: todo sale de IndexedDB
    await ctx.setOffline(true);
    const [dl3] = await Promise.all([p.waitForEvent('download'), p.locator(`${tarjeta(ids[1])} [data-a="descargar"]`).click()]);
    exigir(dl3.suggestedFilename() === CASOS[1][2], 'sin conexión la descarga funciona');
    await p.screenshot({ path: __dirname + '/canciones_respaldo.png' });
    exigir(!err.length, 'sin errores de página (descarga)');
    await ctx.close();
  }

  // 2) Hoja nativa de compartir (como Safari en iOS)
  {
    const { ctx, p, ids, err } = await sesion(b, 'si');
    let descargas = 0; p.on('download', () => descargas++);
    for (const [i, caso] of CASOS.entries()) await p.locator(`${tarjeta(ids[i])} [data-a="compartir"]`).click();
    await p.waitForTimeout(300);
    const comp = await p.evaluate(() => window.__compartidos);
    exigir(comp.length === CASOS.length, `navigator.share recibió ${comp.length} archivos`);
    for (const [i, caso] of CASOS.entries()) {
      const c = comp[i] || {}; const orig = await bytesDe(p, ids[i]);
      exigir(c.name === caso[2] && c.type === caso[3], `compartir «${caso[0]}» → ${c.name} · ${c.type}`);
      exigir(c.size === orig.length && c.bytes.every((v, k) => v === orig[k]), `compartir «${caso[0]}»: mismos bytes`);
    }
    exigir(comp[0]?.title === 'Mi canción favorita', 'el título de la hoja es el nombre sin extensión');
    exigir(descargas === 0, 'con hoja de compartir no se descarga nada extra');
    await ctx.setOffline(true);
    await p.locator(`${tarjeta(ids[2])} [data-a="compartir"]`).click(); await p.waitForTimeout(200);
    exigir((await p.evaluate(() => window.__compartidos.length)) === CASOS.length + 1, 'sin conexión la hoja de compartir funciona');
    exigir(!err.length, 'sin errores de página (compartir)');
    await ctx.close();
  }

  // 3) Cancelar la hoja (AbortError) no descarga nada ni da error
  {
    const { ctx, p, ids, err } = await sesion(b, 'cancelar');
    let descargas = 0; p.on('download', () => descargas++);
    await p.locator(`${tarjeta(ids[0])} [data-a="compartir"]`).click(); await p.waitForTimeout(500);
    exigir(descargas === 0 && !err.length, 'cancelar la hoja de compartir no descarga ni da error');
    // Escuchar sigue funcionando igual
    await p.locator(`${tarjeta(ids[0])} [data-a="oir"]`).click(); await p.waitForTimeout(200);
    exigir(await p.evaluate((id) => document.querySelector('#aud-prev').dataset.id === id, ids[0]), 'Escuchar sigue funcionando');
    await ctx.close();
  }

  // 4) La app sin conexión: sw.js guarda app.js y style.css en su caché
  const sw = fs.readFileSync(APP + 'sw.js', 'utf8');
  exigir(/app\.js/.test(sw) && /style\.css/.test(sw), 'sw.js precarga app.js y style.css (la app abre sin conexión)');

  await b.close(); srv.close();
  console.log(fallos.length ? `\nFALLAN ${fallos.length}:\n- ${fallos.join('\n- ')}` : '\nTODO BIEN');
  process.exit(fallos.length ? 1 : 0);
})();

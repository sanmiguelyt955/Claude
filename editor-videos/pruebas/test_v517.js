// v5.17: seleccionar como en CapCut/Edits (clip, texto, canción), barra de acciones, ajustes rápidos,
// mover/agrandar el texto sobre el video, editor de texto a pantalla completa y una fuente por video.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8819);
async function sesion(b, vista, nombre) {
  const ctx = await b.newContext(vista); await ctx.route(/workers\.dev|onrender|googleapis/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => { err.push(e.message); console.log('ERR', e.message); });
  await p.goto('http://localhost:8819/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const ids = await p.evaluate(async () => {
    const files = await Promise.all([1, 2, 3].map(async (i) => new File([await (await fetch(`/datos/clip${i}.webm`)).blob()], `clip${i}.webm`, { type: 'video/webm' })));
    return await window.__ev.importarClips(files, 'General');
  });
  await p.click('#btn-nuevo'); await p.waitForTimeout(500);
  for (const i of [0, 1, 2]) { await p.click(`#as-grid .clip[data-id="${ids[i]}"]`); await p.click('#as-sig'); await p.waitForTimeout(300); }
  await p.click('.grupo-textos[data-g="gancho"] [data-a="mas-grupo"]'); await p.fill('.grupo-textos[data-g="gancho"] .tarjeta >> nth=0 >> textarea', 'Nadie me dijo esto 😱');
  await p.click('#as-sig'); await p.waitForTimeout(300); await p.click('#as-sig');
  await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0, null, { timeout: 15000 }); await p.waitForTimeout(700);
  const ev = (f) => p.evaluate(f), r = {};
  await p.screenshot({ path: DAT + `v517_${nombre}_1editor.png` });
  // 1) tocar un clip: queda seleccionado y la barra cambia a sus acciones
  const nSegs = await ev(() => window.__ev.P.segs.length);
  await p.click('#tl-clips .tl-seg >> nth=1'); await p.waitForTimeout(300);
  r.clipSel = await ev(() => window.__ev.SEL.tipo); r.hojaCerradaTrasClip = !(await p.isVisible('#hoja'));
  r.accionesClip = await p.$$eval('#sel-acciones .herr span', (xs) => xs.map((x) => x.textContent).join(', '));
  r.asas = await p.$$eval('#tl-clips .tl-seg.sel .asa', (xs) => xs.length);
  await p.screenshot({ path: DAT + `v517_${nombre}_2clip.png` });
  await p.click('#sel-acciones [data-acc="vel"]'); await p.waitForTimeout(200); r.ajusteVel = await p.isVisible('#ajuste');
  await p.click('#aj-cuerpo button >> text=1.5×'); await p.waitForTimeout(300); r.vel = await ev(() => window.__ev.P.segs[window.__ev.R.sel].vel);
  await p.screenshot({ path: DAT + `v517_${nombre}_3velocidad.png` });
  await p.click('#aj-listo');
  await ev(async () => { const R = window.__ev.R; await window.__ev.irA(R.starts[R.sel] + 0.4); }); await p.waitForTimeout(200);
  await p.click('#sel-acciones [data-acc="dividir"]'); await p.waitForTimeout(900); r.dividido = (await ev(() => window.__ev.P.segs.length)) === nSegs + 1;
  // 2) tocar el texto en la línea de tiempo
  await p.$eval('#tl-textos .tl-capa', (c) => c.click()); await p.waitForTimeout(500);
  r.textoSel = await ev(() => window.__ev.SEL.tipo);
  r.accionesTexto = await p.$$eval('#sel-acciones .herr span', (xs) => xs.map((x) => x.textContent).join(', '));
  r.caja = await ev(() => { const { R, SEL } = window.__ev; return !!R.cajas?.get(SEL.id); });
  await p.screenshot({ path: DAT + `v517_${nombre}_4texto.png` });
  // 3) arrastrar el texto sobre el video
  const ant = await ev(() => { const L = window.__ev.P.texts[0]; return { x: L.x ?? 50, y: L.y }; });
  const box = await p.$eval('#cv', (c) => { const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
  const k = await ev(() => { const { R, SEL } = window.__ev; const c = R.cajas.get(SEL.id); return { x: (c.x + c.w / 2) / 720, y: (c.y + c.h / 2) / 1280 }; });
  const sx = box.x + k.x * box.w, sy = box.y + k.y * box.h;
  await p.mouse.move(sx, sy); await p.mouse.down(); await p.mouse.move(sx + 30, sy + 60, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(500);
  r.movido = await ev(() => { const L = window.__ev.P.texts[0]; return { x: L.x, y: L.y }; }); r.antes = ant;
  // 4) tamaño rápido
  await p.click('#sel-acciones [data-acc="tamano"]'); await p.$eval('#aj-cuerpo input', (i) => { i.value = 110; i.dispatchEvent(new Event('input')); });
  r.tamano = await ev(() => window.__ev.P.texts[0].size); await p.click('#aj-listo');
  // 5) Fuente: abre el editor a pantalla completa; una fuente por video
  await p.click('#sel-acciones [data-acc="dup"]'); await p.waitForTimeout(300);
  await p.click('#sel-acciones [data-acc="fuente"]'); await p.waitForTimeout(300); r.editorTexto = await p.isVisible('#editor-texto');
  await p.click('#et-fuentes [data-fuente="tiktok-negra"]'); await p.click('#et-colores [data-color="#ffd400"]'); await p.waitForTimeout(200);
  await p.screenshot({ path: DAT + `v517_${nombre}_5editor_texto.png` });
  await p.click('#et-listo'); await p.waitForTimeout(400);
  r.fuentes = await ev(() => [...new Set(window.__ev.P.texts.filter((x) => x.kind !== 'comentario').map((x) => x.fuente))].join(','));
  // 6) Texto en la barra principal: submenú y nuevo texto con el editor
  await p.click('#sel-volver'); await p.waitForTimeout(200); r.barraNormal = await p.isVisible('.barra-herr');
  await p.click('.barra-herr .herr >> text=Texto'); await p.waitForTimeout(200);
  r.menuTexto = await p.$$eval('#sel-acciones .herr span', (xs) => xs.map((x) => x.textContent).join(', '));
  await p.click('#sel-acciones [data-acc="nuevo"]'); await p.waitForTimeout(300);
  await p.fill('#et-texto', 'Esto cambió todo'); await p.click('#et-listo'); await p.waitForTimeout(400);
  r.nuevo = await ev(() => { const L = window.__ev.P.texts.at(-1); return `${L.text} · ${L.fuente} · ${L.estilo} · ${L.color} · sel=${window.__ev.SEL.id === L.id}`; });
  // 7) mover el texto en el tiempo arrastrando su chip
  const st0 = await ev(() => window.__ev.P.texts.at(-1).start);
  const chip = await p.$eval('#tl-textos .tl-capa.sel', (c) => { const b = c.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  await p.mouse.move(chip.x, chip.y); await p.mouse.down(); await p.mouse.move(chip.x + 40, chip.y, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(500);
  r.moverTiempo = `${st0} → ${await ev(() => window.__ev.P.texts.at(-1).start)}`;
  await p.screenshot({ path: DAT + `v517_${nombre}_6final.png` });
  await p.keyboard.press('Escape'); r.escape = await ev(() => window.__ev.SEL.tipo);
  r.ancho = await ev(() => document.documentElement.scrollWidth);
  await ctx.close(); return { ...r, err };
}
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const out = {};
  out.iphone = await sesion(b, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }, 'iphone');
  out.compu = await sesion(b, { viewport: { width: 1440, height: 900 } }, 'compu');
  console.log(JSON.stringify(out, null, 1)); await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

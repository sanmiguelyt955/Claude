// v5.20: app a pantalla completa (100dvh, sin desplazar la página), editor en 3 zonas (visor ~55%, línea de tiempo ~30%,
// barra ~15%), cajones deslizables, tira de fotogramas, onda de la canción con pin del drop arrastrable,
// y gestos en el visor: mover con guías magnéticas, escalar, girar (asa y dos dedos) textos y capas superpuestas.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = '/home/user/Claude/editor-videos/', DAT = __dirname + '/';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.wav': 'audio/wav', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8823);
const fallos = [];
const exigir = (cond, que) => { if (!cond) fallos.push(que); };
async function sesion(b, vista, nombre) {
  const ctx = await b.newContext(vista); await ctx.route(/workers\.dev|onrender|googleapis|jsdelivr/, (rt) => rt.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => { err.push(e.message); console.log('ERR', e.message); });
  await p.goto('http://localhost:8823/'); await p.waitForTimeout(400); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
  const ev = (f, a) => p.evaluate(f, a), r = {};
  r.tema = await ev(() => document.documentElement.dataset.tema);
  r.inicioSinScrollPagina = await ev(() => [getComputedStyle(document.body).overflow, document.documentElement.scrollHeight <= innerHeight + 1].join(' '));
  const ids = await ev(async () => {
    const files = await Promise.all([1, 2, 3].map(async (i) => new File([await (await fetch(`/datos/clip${i}.webm`)).blob()], `clip${i}.webm`, { type: 'video/webm' })));
    const ids = await window.__ev.importarClips(files, 'General');
    const wav = await (await fetch('/datos/musica.wav')).blob();
    await window.__ev.guardarCancionEnLib(wav, 'Canción de prueba', 8, 2);
    return ids;
  });
  await p.click('#btn-nuevo'); await p.waitForTimeout(500);
  for (const i of [0, 1, 2]) { await p.click(`#as-grid .clip[data-id="${ids[i]}"]`); await p.click('#as-sig'); await p.waitForTimeout(300); }
  await p.click('.grupo-textos[data-g="gancho"] [data-a="mas-grupo"]'); await p.fill('.grupo-textos[data-g="gancho"] .tarjeta >> nth=0 >> textarea', 'Esto cambia todo 🔥');
  await p.click('#as-sig'); await p.waitForTimeout(300); await p.click('#as-sig');
  await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0, null, { timeout: 15000 }); await p.waitForTimeout(600);
  // canción con drop en el segundo 2
  await ev(async () => { const c = (await window.__ev.DB.todos('canciones'))[0]; document.querySelector('#sel-cancion').innerHTML = `<option value="${c.id}">x</option>`; document.querySelector('#sel-cancion').value = c.id; document.querySelector('#sel-cancion').dispatchEvent(new Event('change')); });
  await p.waitForTimeout(800);

  // 1) pantalla completa y 3 zonas
  const z = await ev(() => {
    const h = (s) => document.querySelector(s).getBoundingClientRect().height;
    const total = h('#escenario') + h('#timeline') + h('.barra-herr');
    return { ver: h('#escenario') / total, tl: h('#timeline') / total, barra: h('.barra-herr') / total, alto: document.querySelector('#v-editor').getBoundingClientRect().height, vh: innerHeight,
      paginaQuieta: document.documentElement.scrollHeight <= innerHeight + 1, barraSinScroll: document.querySelector('.barra-herr').scrollWidth <= document.querySelector('.barra-herr').clientWidth + 1 };
  });
  r.zonas = `visor ${(z.ver * 100).toFixed(0)}% · línea ${(z.tl * 100).toFixed(0)}% · barra ${(z.barra * 100).toFixed(0)}%`;
  exigir(Math.abs(z.ver - 0.55) < 0.06 && Math.abs(z.tl - 0.30) < 0.06 && Math.abs(z.barra - 0.15) < 0.05, `${nombre}: zonas ${r.zonas}`);
  exigir(Math.abs(z.alto - z.vh) < 2 && z.paginaQuieta, `${nombre}: el editor no ocupa justo la pantalla`);
  exigir(z.barraSinScroll, `${nombre}: la barra se desplaza`);
  r.herramientas = await p.$$eval('.barra-herr .herr span', (xs) => xs.map((x) => x.textContent).join(', '));
  await p.screenshot({ path: DAT + `v520_${nombre}_1editor.png` });

  // 2) tira de fotogramas, onda de la canción y pin del drop
  await p.waitForFunction(() => document.querySelectorAll('#tl-clips .tl-seg canvas.tl-fotos').length >= 3, null, { timeout: 20000 }).catch(() => {});
  r.tiras = await ev(() => document.querySelectorAll('#tl-clips .tl-seg canvas.tl-fotos').length);
  r.onda = await ev(() => !!document.querySelector('#tl-cancion canvas.onda'));
  r.pin = await ev(() => { const b = document.querySelector('#tl-cancion .pin-drop'); return b ? `${b.dataset.pin} @${(parseFloat(b.style.left) / window.__ev.R.px).toFixed(2)}s` : 'no'; });
  exigir(r.tiras >= 3, `${nombre}: tira de fotogramas (${r.tiras})`); exigir(r.onda, `${nombre}: onda`); exigir(r.pin.startsWith('drop'), `${nombre}: pin ${r.pin}`);
  r.showcase = await ev(() => { const P = window.__ev.P, R = window.__ev.R, i = P.segs.findIndex((s) => s.parte === 'showcase'); return +R.starts[i].toFixed(2); });
  await ev((t) => window.__ev.irA(t), r.showcase); await p.waitForTimeout(400);
  const pin = await p.$eval('#tl-cancion .pin-drop', (e) => { const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  const px = await ev(() => window.__ev.R.px);
  await p.mouse.move(pin.x, pin.y); await p.mouse.down(); await p.mouse.move(pin.x + px * 0.25, pin.y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(400);
  r.ajusteDrop = await ev(() => window.__ev.P.music.ajusteDrop);
  exigir(Math.abs((r.ajusteDrop || 0) - 0.25) < 0.08, `${nombre}: ajuste del drop ${r.ajusteDrop}`);
  r.notaDrop = await ev(() => { window.__ev.activarPestana('audio'); return document.querySelector('#nota-drop').textContent; });

  // 3) zoom con botones
  const px0 = await ev(() => window.__ev.R.px); await p.click('#tl-zoom [data-zoom="1"]'); await p.waitForTimeout(200);
  r.zoom = `${px0} → ${await ev(() => window.__ev.R.px)}`;
  exigir((await ev(() => window.__ev.R.px)) > px0, `${nombre}: zoom`);

  // 4) cajón «Más»: se abre, muestra herramientas y abre la hoja deslizable
  await p.click('.barra-herr [data-a="mas"]'); await p.waitForTimeout(250);
  r.cajonMas = await p.$$eval('#herr-mas .herr span', (xs) => xs.map((x) => x.textContent).join(', '));
  exigir(await p.isVisible('#herr-mas'), `${nombre}: cajón Más`);
  await p.click('#herr-mas [data-tab="tapar"]'); await p.waitForTimeout(300);
  r.hojaTapar = (await p.isVisible('#hoja')) && !(await p.isVisible('#herr-mas'));
  exigir(r.hojaTapar, `${nombre}: Tapar abre la hoja`);
  if (nombre === 'iphone') {
    const hoja = await p.$eval('#hoja', (e) => { const b = e.getBoundingClientRect(), t = document.querySelector('#transporte').getBoundingClientRect(); return { top: b.top, trans: t.bottom }; });
    r.hojaDebajoDelReproductor = hoja.top >= hoja.trans - 1; exigir(r.hojaDebajoDelReproductor, `${nombre}: la hoja tapa el reproductor`);
  }
  await p.screenshot({ path: DAT + `v520_${nombre}_2hoja.png` });
  await p.click('#hoja-cerrar'); await p.waitForTimeout(250); r.hojaCerrada = !(await p.isVisible('#hoja'));
  exigir(r.hojaCerrada, `${nombre}: cerrar hoja`);

  // 5) texto: seleccionar, arrastrar al centro (guías), girar con el asa, dos dedos
  await ev(() => window.__ev.irA(0.6)); await p.waitForTimeout(400);
  const box = await p.$eval('#cv', (c) => { const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
  const caja = await ev(() => { const R = window.__ev.R, [id, c] = [...R.cajas][0]; return { id, ...c }; });
  const aPant = (x, y) => ({ x: box.x + x / 720 * box.w, y: box.y + y / 1280 * box.h });
  const cen = aPant(caja.x + caja.w / 2, caja.y + caja.h / 2);
  await p.mouse.click(cen.x, cen.y); await p.waitForTimeout(250);
  r.textoSel = await ev(() => window.__ev.SEL.tipo);
  const L0 = await ev(() => { const L = window.__ev.P.texts[0]; return { x: L.x ?? 50, y: L.y }; });
  const destino = aPant(360 + 4, 640 + 6); // casi el centro: debe imantarse
  await p.mouse.move(cen.x, cen.y); await p.mouse.down(); await p.mouse.move((cen.x + destino.x) / 2, (cen.y + destino.y) / 2, { steps: 4 }); await p.mouse.move(destino.x, destino.y, { steps: 6 });
  r.guias = await ev(() => `${window.__ev.R.guiaV} ${window.__ev.R.guiaH}`);
  await p.screenshot({ path: DAT + `v520_${nombre}_3guias.png` });
  await p.mouse.up(); await p.waitForTimeout(250);
  r.textoMovido = await ev(() => { const L = window.__ev.P.texts[0]; return `${L.x} ${L.y}`; });
  exigir(r.guias === 'true true' && r.textoMovido === '50 50', `${nombre}: guías ${r.guias} / posición ${r.textoMovido} (antes ${L0.x} ${L0.y})`);
  await p.waitForTimeout(150);
  const c2 = await ev(() => { const R = window.__ev.R, c = R.cajas.get(window.__ev.SEL.id); return c; });
  const asa = aPant(c2.x + c2.w / 2, c2.y - 10 - 60), piv = aPant(c2.px, c2.py);
  await p.mouse.move(asa.x, asa.y); await p.mouse.down();
  const rad = Math.hypot(asa.x - piv.x, asa.y - piv.y), a = -Math.PI / 2 + 30 * Math.PI / 180;
  await p.mouse.move(piv.x + rad * Math.cos(a), piv.y + rad * Math.sin(a), { steps: 8 });
  r.anguloVisible = await ev(() => window.__ev.R.angulo);
  await p.mouse.up(); await p.waitForTimeout(250);
  r.giroTexto = await ev(() => window.__ev.P.texts[0].rot);
  exigir(Math.abs((r.giroTexto || 0) - 30) < 3, `${nombre}: giro con asa ${r.giroTexto}`);
  r.cajaGirada = await ev(() => +(window.__ev.R.cajas.get(window.__ev.SEL.id).rot * 180 / Math.PI).toFixed(1));
  await p.screenshot({ path: DAT + `v520_${nombre}_4giro.png` });
  // dos dedos (eventos de puntero táctiles): separar al doble y girar 60° más
  const L1 = await ev(() => ({ size: window.__ev.P.texts[0].size, rot: window.__ev.P.texts[0].rot }));
  const c3 = await ev(() => window.__ev.R.cajas.get(window.__ev.SEL.id));
  const k = box.w / 720, ccx = box.x + c3.px * k, ccy = box.y + c3.py * k;
  await ev(({ ccx, ccy }) => {
    const cv = document.querySelector('#cv'), pe = (t, id, x, y) => cv.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: id === 11 }));
    pe('pointerdown', 11, ccx - 20, ccy); pe('pointerdown', 12, ccx + 20, ccy);
    for (let i = 1; i <= 8; i++) { const a = (60 * i / 8) * Math.PI / 180, d = 20 + 20 * i / 8; pe('pointermove', 11, ccx - d * Math.cos(a), ccy - d * Math.sin(a)); pe('pointermove', 12, ccx + d * Math.cos(a), ccy + d * Math.sin(a)); }
    pe('pointerup', 12, ccx, ccy); pe('pointerup', 11, ccx, ccy);
  }, { ccx, ccy });
  await p.waitForTimeout(200);
  const L2 = await ev(() => ({ size: window.__ev.P.texts[0].size, rot: window.__ev.P.texts[0].rot }));
  r.dosDedos = `tamaño ${L1.size}→${L2.size}, giro ${L1.rot}→${L2.rot}`;
  exigir(L2.size > L1.size * 1.6 && Math.abs(L2.rot - (L1.rot + 60)) < 4, `${nombre}: dos dedos ${r.dosDedos}`);

  // 6) capa superpuesta: añadirla, seleccionarla en el visor, moverla al centro y girarla
  await p.click('#sel-volver'); await p.waitForTimeout(150);
  await p.click('.barra-herr [data-a="mas"]'); await p.click('#herr-mas [data-foco="#btn-sobre-clip"]'); await p.waitForTimeout(300);
  await p.click('#btn-sobre-clip'); await p.waitForTimeout(500);
  await p.click(`#dlg-grid .clip[data-id="${ids[2]}"]`); await p.waitForTimeout(800);
  r.capas = await ev(() => (window.__ev.P.sobre || []).length);
  if (r.capas) {
    await p.click('#hoja-cerrar').catch(() => {}); await p.waitForTimeout(200);
    await ev(async () => { const P = window.__ev.P; await window.__ev.irA(Math.max(P.sobre[0].start || 0, 0) + 0.3); });
    await p.waitForTimeout(400);
    const rs = await ev(() => { const P = window.__ev.P, z = P.sobre[0]; return { x: z.x, y: z.y, w: z.w }; });
    const pc = aPant((rs.x + rs.w / 2) / 100 * 720, (rs.y + 5) / 100 * 1280);
    await p.mouse.move(pc.x, pc.y); await p.mouse.down(); await p.mouse.move(pc.x - 40, pc.y + 60, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(250);
    r.capaSel = await ev(() => window.__ev.SEL.tipo);
    r.accionesCapa = await p.$$eval('#sel-acciones .herr span', (xs) => xs.map((x) => x.textContent).join(', '));
    r.capaMovida = await ev(() => { const z = window.__ev.P.sobre[0]; return `${z.x},${z.y}`; });
    exigir(r.capaSel === 'sobre' && r.capaMovida !== `${rs.x},${rs.y}`, `${nombre}: capa ${r.capaSel} ${r.capaMovida}`);
    await p.click('#sel-acciones [data-acc="centrar"]'); await p.waitForTimeout(150);
    r.capaCentrada = await ev(() => { const z = window.__ev.P.sobre[0]; return +(z.x + z.w / 2).toFixed(1); });
    exigir(r.capaCentrada === 50, `${nombre}: centrar capa ${r.capaCentrada}`);
    await ev(() => { window.__ev.P.sobre[0].rot = 15; });
    await p.waitForTimeout(150); await p.screenshot({ path: DAT + `v520_${nombre}_5capa.png` });
    await p.click('#sel-acciones [data-acc="enderezar"]'); r.capaEnderezada = await ev(() => window.__ev.P.sobre[0].rot);
  }
  r.ancho = await ev(() => document.documentElement.scrollWidth);
  exigir(r.ancho <= (vista.viewport.width + 1), `${nombre}: ancho ${r.ancho}`);
  exigir(!err.length, `${nombre}: errores ${err.join(' | ')}`);
  await ctx.close(); return { ...r, err };
}
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const out = {};
  out.iphone = await sesion(b, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }, 'iphone');
  out.compu = await sesion(b, { viewport: { width: 1440, height: 900 } }, 'compu');
  console.log(JSON.stringify(out, null, 1));
  console.log(fallos.length ? 'FALLOS:\n- ' + fallos.join('\n- ') : 'TODO BIEN');
  await b.close(); srv.close(); process.exit(fallos.length ? 1 : 0);
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });

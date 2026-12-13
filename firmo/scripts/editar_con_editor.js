// Edita los 3 videos de Firmo con el Editor de videos (v5.21) manejado por Playwright, como lo haría Sanmi en el iPhone:
// proyecto Gancho → Cuerpo → Showcase, canción del buscador (SoundCloud) con su Drop en el showcase, cortes al ritmo,
// Flash blanco en el Drop, textos con psicología de compra, zona segura y exportación rápida a 1080p.
// Uso: node firmo/scripts/editar_con_editor.js <carpeta con v1.webm v2.webm v3.webm cancion.wav> <carpeta de salida>
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const APP = path.join(__dirname, '../../editor-videos/');
const [DAT, SAL] = process.argv.slice(2);
// Canciones: primero famosas (tendencia TikTok, vidIQ 24-nov→7-dic) y solo si encajan con la emoción (miedo → alivio → alegría).
// drop = segundo donde entra el estribillo; la app lo pone al empezar el showcase.
const CANCIONES = {
  // Regla de Sanmi (9-dic): famosa + la emoción de compra + ambientada al mundo bebé (mood tierno). Drop = golpe del estribillo
  // medido con Whisper (palabra a palabra) + rejilla de golpes de librosa. Reparto aprobado por Sanmi.
  fire: { archivo: 'fire.wav', nombre: 'Everything On Fire – Maia Toakley', dur: 227.8, drop: 61.8 },   // tendencia n.º 1 en montajes de bebés (vidIQ)
  countonme: { archivo: 'countonme.wav', nombre: 'Count On Me – Bruno Mars', dur: 199.69, drop: 38.06 }, // 89 BPM; «count on me» cae en el producto (pista que exportó Sanmi)
  sunrise: { archivo: 'sunrise.wav', nombre: 'Here Comes the Sun – The Beatles (cover)', dur: 176.43, drop: 14.35 }, // 136 BPM; «Here comes the sun» = dolor → alivio
  goldenhour: { archivo: 'goldenhour.wav', nombre: 'Golden Hour – JVKE', dur: 230.23, drop: 35.6 },   // ~89 BPM; estribillo «She's got glitter for skin» (pista que subió Sanmi)
  cantfall: { archivo: 'cantfall.wav', nombre: "Can't Help Falling in Love – Elvis", dur: 179.19, drop: 21.0 }, // ~103 BPM; «I can't help falling in love with you» (pista que subió Sanmi)
  imyours: { archivo: 'imyours.wav', nombre: "I'm Yours – Jason Mraz", dur: 243.02, drop: 39.36 },        // 152 BPM; «I won't hesitate no more» en el producto
};

const CTA = 'Más info en mi perfil 🔗';
// Cortes (segundos del clip original) elegidos tras ver los clips cuadro por cuadro. Showcase en dos tomas: lavado y sonrisa.
const VIDEOS = [
  // 4 públicos de Sanmi (9-dic-2026), en su orden. Texto en 2.ª persona (tú/tu/te) y en BENEFICIOS para quien ve el video:
  // gancho directo o indirecto según el caso; el giro siempre habla directo de lo que él va a ganar.
  // Sin promesas médicas ni «100 % seguro». Todos cierran con CTA al perfil. clip = qué clip de Drive usa (el 1 se usa dos veces).
  // cortes = 5 segundos del clip original (inicio, 3 cortes y final): cada texto dura lo que su toma, y cada toma se ajusta
  // (velocidad 0,55–1×) para que el texto dure SIEMPRE lo que se tarda en leer (0,4 s + palabras/3,2 por segundo, +0,1 s de margen).
  { n: 1, pub: 'espalda', clip: 1, cancion: 'sunrise',
    textos: ['Si te duele la espalda cada vez que bañas a tu bebé, mira esto 😩', 'Deja de cargar todo su peso con un brazo mientras lo lavas', 'Tú solo lo lavas 🫧'], cta: 'Cuida tu espalda: más info en mi perfil 🔗' },
  { n: 2, pub: 'sola', clip: 2, cancion: 'countonme',
    textos: ['Si bañas a tu bebé tú sola, esto te va a salvar el baño 🙌', 'Ya no lo sostienes con un brazo: tus dos manos quedan libres', 'Tú lo lavas tranquila y él lo disfruta 🥰'], cta: 'Consigue tus dos manos libres: más info en mi perfil 🔗' },
  // El clip 3 dura solo 10 s: para que se alcance a leer, el texto de este video es más corto (mismo mensaje).
  { n: 3, pub: 'primerizo', clip: 3, cancion: 'fire',
    textos: ['Nadie avisa a las mamás primerizas del miedo al baño 😮‍💨', 'Aquí él queda firme y tú por fin respiras', 'Disfruta el baño 🥰'], cta: 'Menos miedo: más info en mi perfil 🔗' },
  // El 4 repite el clip 1: SOLO PRUEBA, no se sube (el algoritmo detecta videos repetidos).
  { n: 4, pub: 'se-para_PRUEBA-no-subir', clip: 1, cancion: 'imyours',
    textos: ['Tu bebé ya se para… y bañarlo ya es una pelea 😅', 'Báñalo de pie, firme, y tú con las manos libres', 'Él disfruta de pie y tú ya no peleas por lavarlo 🥰'], cta: 'Tu bebé ya creció: más info en mi perfil 🔗' },
  // TANDA 2 (12-dic-2026, Fase 1 de Marc: 3 videos distintos al día). Ningún archivo repetido: cada uno cambia clip + texto.
  // 5 = el público que faltaba (bebé que ya se para), ahora con su propio clip. 6 y 7 = versión 2 de los ganadores (Primerizo, Sola)
  // con la palabra clave al inicio del gancho («Mamá primeriza», «¿bañas sola?»), que es la corrección de Marc para 80–250 vistas.
  // subida = [segundo de la canción donde más sube la energía (medido), segundo del video donde cambia la emoción]:
  // el gancho (dolor) va sobre la parte suave y la subida cae en el alivio (regla de Sanmi 13-dic: música = emoción de cada momento).
  // REGLA DE SANMI (13-dic): cada video subido lleva una CANCIÓN distinta de todos los ya subidos.
  // REGLA DE SANMI (12-dic): cada video nuevo lleva TEXTO NUEVO (gancho, giro, beneficio y CTA), distinto de todos los ya subidos.
  // TANDA 2 (13-dic): clips hechos por Sanmi en Wan (asiento rosa, sin textos). clip 4 = sola, 5 = espalda, 6 = se para.
  // c1 = segundo fijo del primer cambio de texto, donde el propio clip cambia de escena (antes → ahora, mamá se sienta).
  { n: 5, pub: 'se-para', clip: 6, cancion: 'imyours', subida: [13.10, 3.15],
    textos: ['¿Terminas más mojada que tu bebé en cada baño? 😩', 'Él firme en su asiento, tú lo lavas sin empaparte 🙌', 'Puro baño feliz 😍'], cta: 'Bañarlo vuelve a ser fácil: info en mi perfil 🔗' },
  { n: 6, pub: 'sola', clip: 4, cancion: 'goldenhour', c1: 2.93, subida: [29.77, 2.93],
    textos: ['Así bañabas a tu bebé tú sola… 😮‍💨', 'Y así lo bañas ahora 😍', 'Él parado y feliz, tú con las manos libres 🙌'], cta: 'Bañarlo sola ya es fácil: info en mi perfil 🔗' },
  { n: 7, pub: 'espalda', clip: 5, cancion: 'cantfall', c1: 4.63, subida: [4.13, 4.13],
    textos: ['¿Te truena la espalda después de bañar a tu bebé? 😣', 'Él de pie y tú, sentada y tranquila 😌', 'Tu espalda descansa y él se ríe 😍'], cta: 'Tu espalda lo agradece: info en mi perfil 🔗' },
];
// REGLA DE SANMI (9-dic): el video SIEMPRE dura lo mismo que el clip original (velocidad 1×, sin recortar ni alargar).
// Lo que se ajusta es cuánto dura cada texto: se reparte la duración original entre los 4 textos según lo que cuesta leerlos
// (VEL_LECTURA palabras por segundo + reacción) y el sobrante lo recibe el cierre (hasta CIERRE_EXTRA s) y, si aún sobra, los demás.
// Los cortes caen donde cambia el texto; las tomas son continuas (no se salta ni se repite imagen).
const DUR_CLIP = { 1: 15.031, 2: 15.031, 3: 10.039, 4: 15.0, 5: 13.0, 6: 11.0 };
// Ritmo: los textos entran y salen EN EL PULSO de la canción (la música no se toca). La rejilla de pulsos se ancla al Drop (= corte al showcase)
// y usa el BPM medido en el audio de cada video exportado. Un texto que cae en el pulso se siente "parte de la música".
const BPM = { 1: 136, 2: 89.1, 3: 99.4, 4: 152, 5: 152, 6: 89, 7: 103 }; // BPM de la canción de cada video
const pulso = (n, ancla) => { const per = 60 / BPM[n]; return { per, cerca: (t) => ancla + Math.round((t - ancla) / per) * per, arriba: (t) => ancla + Math.ceil((t - ancla) / per - 1e-6) * per }; };
const VEL_VISTA = 4.2; // palabras/s con que se calcula cuánto se QUEDA visible cada texto (el hueco hasta el siguiente queda sin texto)
const VEL_LECTURA = 3.4, REACCION = 0.3, MIN_TEXTO = 1.8, CIERRE_EXTRA = 1.8;
const palabras = (t) => t.trim().split(/\s+/).length;
const minimo = (t) => Math.max(MIN_TEXTO, REACCION + palabras(t) / VEL_LECTURA);
for (const V of VIDEOS) {
  const D = DUR_CLIP[V.clip], ts = [...V.textos, V.cta || CTA], min = ts.map(minimo), suma = min.reduce((x, y) => x + y, 0);
  let dur = min.slice(), sobra = D - suma;
  if (sobra >= 0) {
    const extra = Math.min(sobra, CIERRE_EXTRA); dur[3] += extra; sobra -= extra;
    if (sobra > 0) { const t = dur.reduce((x, y) => x + y, 0); dur = dur.map((d) => d + sobra * d / t); }
  } else dur = dur.map((d) => d * D / suma); // no cabe: se comprime parejo (se avisa abajo)
  V.dur = dur; V.min = min; V.D = D;
  V.cortes = [0]; for (const d of dur) V.cortes.push(+(V.cortes.at(-1) + d).toFixed(3)); V.cortes[4] = D;
  { const g = pulso(V.n, V.cortes[2]); // el corte 2 (Drop) NO se mueve: ya cae en un pulso
    const lee = (i) => REACCION + palabras(ts[i]) / VEL_VISTA;
    V.cortes[1] = +Math.max(g.cerca(V.cortes[1]), g.arriba(lee(0))).toFixed(3);
    if (V.c1) V.cortes[1] = V.c1; // el clip cambia de escena aquí: el texto cambia con la imagen
    if (V.c1 && V.cortes[2] < V.c1 + lee(1)) V.cortes[2] = +g.arriba(V.c1 + lee(1)).toFixed(3); // que el 2.º texto alcance a leerse
    V.cortes[3] = +Math.max(g.cerca(V.cortes[3]), g.arriba(V.cortes[2] + lee(2))).toFixed(3); }
  V.segs = ['gancho', 'cuerpo', 'showcase', 'showcase'].map((parte, k) => [parte, V.cortes[k], V.cortes[k + 1], 1]);
  V.need = min; // para el aviso de lectura
  V.palabrasPorSeg = ts.map((t, i) => +(palabras(t) / (V.cortes[i + 1] - V.cortes[i])).toFixed(2));
  if (sobra < 0) console.log(`AVISO: video ${V.n}: no caben los textos a ${VEL_LECTURA} palabras/s (faltan ${(-sobra).toFixed(1)} s)`);
}

const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webm': 'video/webm', '.wav': 'audio/wav', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  const f = u.startsWith('/datos/') ? path.join(DAT, u.slice(7)) : path.join(APP, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8831);

(async () => {
  const b = await chromium.launch();
  for (const V of VIDEOS.filter((v) => !process.env.SOLO || process.env.SOLO.split(',').includes(String(v.n)))) {
    const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 1 });
    await ctx.route(/workers\.dev|onrender|googleapis|jsdelivr/, (rt) => rt.abort());
    const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto('http://localhost:8831/'); await p.waitForTimeout(500); if (await p.isVisible('#cerrar-aviso')) await p.click('#cerrar-aviso');
    const ev = (f, a) => p.evaluate(f, a);
    // 1) importar el clip y guardar la canción en la biblioteca con su Drop
    const id = await ev(async ({ n, c, cl }) => {
      const f = new File([await (await fetch(`/datos/v${cl}.webm`)).blob()], `Firmo video ${n}.webm`, { type: 'video/webm' });
      const [id] = await window.__ev.importarClips([f], 'Firmo');
      const wav = await (await fetch('/datos/' + c.archivo)).blob();
      await window.__ev.guardarCancionEnLib(wav, c.nombre, c.dur, c.drop);
      return id;
    }, { n: V.n, c: V.subida ? { ...CANCIONES[V.cancion], drop: +(V.subida[0] + V.cortes[2] - V.subida[1]).toFixed(3) } : CANCIONES[V.cancion], cl: V.clip || V.n });
    // 2) proyecto y estructura Gancho → Cuerpo → Showcase
    await ev(async ({ id, n }) => window.__ev.crearProyecto({ nombre: `Firmo ${n}`, sel: { gancho: [id], cuerpo: [id], showcase: [id] }, k: { gancho: 1, cuerpo: 1, showcase: 1 } }), { id, n: V.n });
    await p.waitForFunction(() => window.__ev.P && window.__ev.R.total > 0, null, { timeout: 20000 });
    await ev(async (segs) => {
      const { P } = window.__ev, base = P.segs[0];
      P.segs = segs.map(([parte, ini, fin, vel], i) => ({ ...structuredClone(base), id: 'g' + i, parte, ini, fin, vel, zoom: 1, vol: 100 }));
      P.origVol = 0; P.calidad = 1080; P.music.vol = 90;
      await window.__ev.prepararSecuencia(); window.__ev.calcular(); window.__ev.dibujarEditor();
    }, V.segs);
    // 3) canción: el Drop cae solo al empezar el showcase
    await ev(async () => { const c = (await window.__ev.DB.todos('canciones'))[0]; const s = document.querySelector('#sel-cancion'); s.innerHTML = `<option value="${c.id}">x</option>`; s.value = c.id; s.dispatchEvent(new Event('change')); });
    await p.waitForFunction(() => window.__ev.R.musica?.buffer, null, { timeout: 15000 }); await p.waitForTimeout(400);
    // 4) sin ajuste al ritmo (rompería la continuidad); sin Flash ni transiciones
    const ritmo = 'sin ajuste: tomas continuas y duración original';
    // las tomas son continuas y a 1×: la duración total es la del clip original (no se alarga nada)
    const info = await ev((need) => {
      const { P, R } = window.__ev; window.__ev.calcular();
      for (const g of P.segs) delete g.trans; // sin transiciones ni efectos de luz (pedido de Sanmi)
      window.__ev.calcular();
      return { starts: R.starts.map((x) => +x.toFixed(2)), total: +R.total.toFixed(2), k0: P.segs.findIndex((s) => s.parte === 'showcase') };
    }, V.need);
    // 5) textos: dolor → alivio → beneficio en el Drop → un solo siguiente paso. Cada texto dura exactamente su toma.
    const T = info.total, st = [...info.starts, T];
    const gp = pulso(V.n, st[2]);
    const ini = (i) => st[i];
    const fin = (i) => (i === 3 ? st[4] : Math.min(st[i + 1], gp.arriba(st[i] + Math.max(1.5, REACCION + palabras([...V.textos, V.cta || CTA][i]) / VEL_VISTA))));
    const estilo = (text, i, size) => ({ text, start: ini(i), end: fin(i), y: 20, size, estilo: 'contorno', color: '#ffffff', colorContorno: '#000000', anim: '' });
    const capas = [estilo(V.textos[0], 0, 50), estilo(V.textos[1], 1, 46), estilo(V.textos[2], 2, 54), estilo(V.cta || CTA, 3, 46)];
    const sc = st[2];
    capas.forEach((c, i) => { const dur = c.end - c.start; if (dur < V.need[i] - 0.05) console.log(`AVISO: texto ${i + 1} dura ${dur.toFixed(2)} s y necesita ${V.need[i]} s`); });
    await ev(async (capas) => {
      const { P } = window.__ev;
      P.texts = capas.map((c, i) => ({ id: 'lf' + i, kind: 'texto', fuente: 'sans' /* Sistema */, usuario: '', x: 50, ancho: 78, alinear: 'center', ...c, start: +c.start.toFixed(2), end: +c.end.toFixed(2) }));
      // MISMA altura y SIN moverse: un solo tamaño para todos, máximo 3 líneas (tamaño 42-44 pedido por Sanmi; con 2 se veía apretado y pegado a los bordes), y la ORILLA SUPERIOR de cada texto en el mismo punto (zona segura).
      const { R } = window.__ev, cv = document.querySelector('canvas'), H = cv.height, ARRIBA = 12; // % desde arriba: pasa el 8 % de la zona segura
      const lineas = async (t) => { await window.__ev.irA((t.start + t.end) / 2); window.__ev.pintarCuadro(); return Math.round((R.caja.h - t.size * 0.24) / (t.size * 1.2)); };
      for (const t of P.texts) { t.ancho = 76; t.y = ARRIBA; }
      let elegido = 34;
      for (let sz = 44; sz >= 34; sz -= 2) {
        P.texts.forEach((t) => { t.size = sz; });
        let ok = true; for (const t of P.texts) { if ((await lineas(t)) > 3) { ok = false; break; } }
        if (ok) { elegido = sz; break; }
      }
      P.texts.forEach((t) => { t.size = elegido; });
      for (const t of P.texts) { const n = await lineas(t); t.lineas = n; t.y = +(ARRIBA + (n * t.size * 1.2 / 2 + t.size * 0.12) / H * 100).toFixed(2); }
      window.__ev.guardarProyecto(); window.__ev.dibujarEditor();
      return { size: elegido, lineas: P.texts.map((t) => t.lineas), y: P.texts.map((t) => t.y) };
    }, capas).then((r) => console.log('TEXTO', JSON.stringify(r)));
    // captura con la zona segura para revisar que nada quede tapado
    await p.click('#btn-zona'); await ev(async (t) => { await window.__ev.irA(t); window.__ev.pintarCuadro(); }, sc + 0.6); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(SAL, `firmo${V.n}_editor_zona.png`) }); await p.click('#btn-zona');
    // 6) exportar 1080p (rápida con WebCodecs; si no, tiempo real)
    await ev(() => { window.__ev.seleccionar(null); window.__ev.activarPestana('exportar'); document.querySelector('#btn-exportar').click(); });
    await p.waitForFunction(() => !document.querySelector('#resultado').hidden || /No se pudo/.test(document.querySelector('#estado-exp').textContent), null, { timeout: 600000 });
    const res = await ev(() => ({ metodo: window.__ev.V521.ultimoMetodo, motivo: window.__ev.V521.ultimoError || '', estado: document.querySelector('#estado-exp').textContent }));
    const b64 = await ev(async () => { const u = window.__ev.R.ultimo; const a = new Uint8Array(await u.blob.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); });
    const out = path.join(SAL, `Firmo_${V.n}_${V.pub}.mp4`); fs.writeFileSync(out, Buffer.from(b64, 'base64'));
    console.log(JSON.stringify({ video: V.n, ritmo, ...info, metodo: res.metodo, motivo: res.motivo, cancion: V.cancion, archivo: out, textos: capas.map((c) => `${c.start.toFixed(2)}-${c.end.toFixed(2)} ${c.text}`) }));
    await ctx.close();
  }
  await b.close(); srv.close();
})();

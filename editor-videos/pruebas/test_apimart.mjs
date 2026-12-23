// Prueba del conector: herramientas de APIMART (editar video con Wan 2.7). Sin red ni gasto: fetch simulado.
import assert from 'node:assert/strict';
import worker, { armarPedidoEdicion, precioEdicion } from '../conector/worker.js';

const llamadas = [];
globalThis.fetch = async (url, init = {}) => {
  llamadas.push({ url: String(url), metodo: init.method, auth: init.headers?.authorization, cuerpo: init.body ? JSON.parse(init.body) : null });
  if (String(url).endsWith('/v1/videos/generations')) return new Response(JSON.stringify({ code: 200, data: [{ status: 'submitted', task_id: 'task_abc123' }] }), { status: 200 });
  if (String(url).endsWith('/v1/tasks/task_listo')) return new Response(JSON.stringify({ data: { status: 'completed', result: { videos: [{ url: ['https://cdn.apimart.ai/v.mp4'] }] } } }));
  if (String(url).endsWith('/v1/tasks/task_corre')) return new Response(JSON.stringify({ data: { status: 'processing', progress: 40 } }));
  if (String(url).endsWith('/v1/tasks/task_mal')) return new Response(JSON.stringify({ data: { status: 'failed', error: { message: 'contenido rechazado' } } }));
  return new Response('{"error":{"message":"clave inválida"}}', { status: 401 });
};
const KV = { store: {}, async get(k) { return this.store[k] ?? null; }, async put(k, v) { this.store[k] = v; }, async delete(k) { delete this.store[k]; } };
const env = { CLAVE: 'k', DATOS: KV, APIMART_API_KEY: 'sk-prueba' };
const mcp = async (name, args, e = env) => {
  const r = await worker.fetch(new Request('https://x/k/mcp', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) }), e, { waitUntil() {} });
  const j = await r.json(); const t = j.result?.content?.[0]?.text ?? '';
  return { j, texto: t, dato: (() => { try { return JSON.parse(t); } catch { return null; } })(), error: j.result?.isError };
};
const base = { video_url: 'https://pub.r2.dev/ref.mp4', prompt: 'Cambia el asiento gris por el producto de la imagen uno', imagenes: ['https://pub.r2.dev/asiento.png'] };

// 1) las herramientas aparecen
const lista = await (await worker.fetch(new Request('https://x/k/mcp', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) }), env, { waitUntil() {} })).json();
const nombres = lista.result.tools.map((t) => t.name);
assert(nombres.includes('apimart_editar_video') && nombres.includes('apimart_ver_tarea'));

// 2) el cuerpo cumple lo que pide APIMART
const c = armarPedidoEdicion({ ...base, audio: 'original', formato: '9:16' });
assert.equal(c.model, 'wan2.7-videoedit'); assert.deepEqual(c.video_urls, [base.video_url]); assert.deepEqual(c.image_urls, base.imagenes);
assert.equal(c.resolution, '720P'); assert.equal(c.duration, 0); assert.equal(c.watermark, false); assert.equal(c.size, '9:16'); assert.equal(c.metadata.audio_setting, 'origin');
assert.equal(precioEdicion(c), 0.66); assert.equal(precioEdicion({ ...c, resolution: '1080P', duration: 5 }), 0.55);

// 3) validaciones
for (const mal of [{ ...base, video_url: 'http://x/a.mp4' }, { ...base, imagenes: ['a', 'b', 'c', 'd', 'e'].map((x) => 'https://x/' + x) }, { ...base, imagenes: ['ftp://x/a.png'] }, { ...base, resolucion: '4K' }, { ...base, duracion: 15 }])
  assert.throws(() => armarPedidoEdicion(mal));

// 4) SIN confirmar el gasto no se llama a APIMART
let r = await mcp('apimart_editar_video', base);
assert.equal(r.dato.generado, false); assert.equal(r.dato.precio_estimado_usd, 0.66); assert.equal(llamadas.length, 0);

// 5) con confirmación sí: POST con la llave del Worker y el cuerpo correcto
r = await mcp('apimart_editar_video', { ...base, confirmo_gasto: true });
assert.equal(r.dato.generado, true); assert.equal(r.dato.task_id, 'task_abc123');
assert.equal(llamadas.length, 1); assert.equal(llamadas[0].metodo, 'POST'); assert.equal(llamadas[0].auth, 'Bearer sk-prueba'); assert.equal(llamadas[0].cuerpo.model, 'wan2.7-videoedit');
assert(!r.texto.includes('sk-prueba'), 'la llave no debe salir en la respuesta');

// 6) consultar: listo, en proceso, fallo
assert.deepEqual((await mcp('apimart_ver_tarea', { task_id: 'task_listo' })).dato.url, 'https://cdn.apimart.ai/v.mp4');
assert.equal((await mcp('apimart_ver_tarea', { task_id: 'task_corre' })).dato.estado, 'en_proceso');
const mal = (await mcp('apimart_ver_tarea', { task_id: 'task_mal' })).dato; assert.equal(mal.estado, 'fallo'); assert.match(mal.error, /rechazado/);
assert((await mcp('apimart_ver_tarea', { task_id: '../etc' })).error);

// 7) sin la llave, avisa claro y no llama
llamadas.length = 0;
r = await mcp('apimart_editar_video', { ...base, confirmo_gasto: true }, { CLAVE: 'k', DATOS: KV });
assert(r.error && /APIMART_API_KEY/.test(r.texto)); assert.equal(llamadas.length, 0);

// 8) error de APIMART con mensaje
r = await mcp('apimart_ver_tarea', { task_id: 'task_otra' }); assert(r.error && /401/.test(r.texto));
console.log('TODO BIEN: test_apimart');

// ---------- Muse Video 2 con imágenes de referencia ----------
const { armarPedidoMuse } = await import('../conector/worker.js');
const fotosM = ['https://pub.r2.dev/asiento-frente.png', 'https://pub.r2.dev/asiento-lado.png'];
// 9) aparece la herramienta
const lista2 = await (await worker.fetch(new Request('https://x/k/mcp', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) }), env, { waitUntil() {} })).json();
assert(lista2.result.tools.some((t) => t.name === 'apimart_video_referencias'));
// 10) cuerpo: con imágenes va en modo reference y 9:16 por defecto
let m = armarPedidoMuse({ prompt: 'Mamá baña a su bebé', imagenes: fotosM });
assert.equal(m.model, 'muse-video-2-ext'); assert.equal(m.generation_type, 'reference'); assert.equal(m.aspect_ratio, '9:16');
assert.equal(m.duration, 10); assert.equal(m.resolution, '720p'); assert.deepEqual(m.image_urls, fotosM);
assert.equal(armarPedidoMuse({ prompt: 'x', imagenes: [fotosM[0]], modo: 'primer_cuadro' }).generation_type, 'first_frame');
assert.equal(armarPedidoMuse({ prompt: 'x', imagenes: fotosM, modo: 'mixto' }).generation_type, undefined);
m = armarPedidoMuse({ prompt: 'solo texto', duracion: 12 }); assert.equal(m.image_urls, undefined); assert.equal(m.generation_type, undefined);
assert.equal(armarPedidoMuse({ prompt: 'x', imagenes: ['data:image/png;base64,AAAA'] }).image_urls.length, 1);
// 11) validaciones
for (const mal of [{ imagenes: fotosM }, { prompt: 'x', imagenes: Array(21).fill(fotosM[0]) }, { prompt: 'x', imagenes: ['http://x/a.png'] },
  { prompt: 'x', imagenes: fotosM, modo: 'primer_cuadro' }, { prompt: 'x', modo: 'referencia' }, { prompt: 'x', duracion: 3 }, { prompt: 'x', duracion: 31 },
  { prompt: 'x', formato: '5:4' }, { prompt: 'x', imagenes: ['data:image/png;base64,' + 'A'.repeat(43000000)] }])
  assert.throws(() => armarPedidoMuse(mal));
// 12) sin confirmar no llama; confirmando manda POST con llave e idempotency-key
llamadas.length = 0;
r = await mcp('apimart_video_referencias', { prompt: 'Mamá baña a su bebé', imagenes: fotosM });
assert.equal(r.dato.generado, false); assert.equal(r.dato.imagenes, 2); assert.equal(llamadas.length, 0);
const llam0 = [];
const fetchViejo = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => { llam0.push(init.headers || {}); return fetchViejo(url, init); };
r = await mcp('apimart_video_referencias', { prompt: 'Mamá baña a su bebé', imagenes: fotosM, confirmo_gasto: true });
assert.equal(r.dato.generado, true); assert.equal(r.dato.task_id, 'task_abc123');
assert.equal(llamadas.at(-1).cuerpo.model, 'muse-video-2-ext'); assert.equal(llamadas.at(-1).cuerpo.generation_type, 'reference');
assert.match(llam0[0]['idempotency-key'], /^[0-9a-f-]{36}$/); assert(!r.texto.includes('sk-prueba'));
globalThis.fetch = fetchViejo;
console.log('TODO BIEN: Muse Video 2 con referencias');

// ---------- Muse: videos de guía, editar, extender y demás (23 dic 2026) ----------
const vid = ['https://pub.r2.dev/viral.mp4'];
// 13) con video de guía va en video_to_video y conserva las fotos del producto
m = armarPedidoMuse({ prompt: 'Follow @Video1', videos: vid, imagenes: fotosM, duracion: 12 });
assert.equal(m.generation_type, 'video_to_video'); assert.deepEqual(m.video_urls, vid); assert.deepEqual(m.image_urls, fotosM); assert.equal(m.duration, 12);
assert.equal(armarPedidoMuse({ prompt: 'x', videos: vid, modo: 'editar' }).generation_type, 'edit');
assert.equal(armarPedidoMuse({ prompt: 'x', videos: vid, modo: 'referencia' }).generation_type, 'reference');
m = armarPedidoMuse({ prompt: 'x', continuar_tarea: 'task_abc', duracion: 'auto' });
assert.equal(m.generation_type, 'extend'); assert.equal(m.extend_from_task_id, 'task_abc'); assert.equal(m.duration, 'auto'); assert.equal(m.video_urls, undefined);
assert.equal(armarPedidoMuse({ prompt: 'x', imagenes: fotosM, modo: 'primer_ultimo' }).generation_type, 'first_last');
m = armarPedidoMuse({ prompt: 'x', audios: ['https://x/a.mp3'], sin_sonido: true, negativo: 'texto' });
assert.equal(m.generation_type, 'reference'); assert.equal(m.generate_audio, false); assert.equal(m.negative_prompt, 'texto'); assert.equal(m.audio_urls.length, 1);
assert.equal(armarPedidoMuse({ prompt: 'x' }).generate_audio, undefined);
for (const mal of [{ videos: Array(6).fill(vid[0]) }, { videos: ['http://x/v.mp4'] }, { videos: ['data:video/mp4;base64,AAAA'] }, { modo: 'editar' }, { modo: 'video_guia', imagenes: fotosM },
  { videos: vid, continuar_tarea: 'task_a' }, { continuar_tarea: '../x' }, { continuar_tarea: 'task_a', modo: 'referencia' }, { videos: vid, imagenes: fotosM, modo: 'mixto' },
  { imagenes: [fotosM[0]], modo: 'primer_ultimo' }, { audios: Array(6).fill('https://x/a.mp3') }, { modo: 'constructor', imagenes: fotosM }, { duracion: 'mucho' }])
  assert.throws(() => armarPedidoMuse({ prompt: 'x', ...mal }), undefined, JSON.stringify(mal));
// 14) con video tampoco se llama a APIMART sin confirmar
llamadas.length = 0;
r = await mcp('apimart_video_referencias', { prompt: 'x', videos: vid });
assert.equal(r.dato.generado, false); assert.equal(r.dato.videos, 1); assert.equal(r.dato.modo, 'video_guia'); assert.equal(llamadas.length, 0);
// 15) subida: boleto de un solo uso, solo tipos permitidos, sin enseñar claves
r = await mcp('apimart_preparar_subida', {});
assert.match(r.dato.enlace, /^https:\/\/x\/subir\/[0-9a-f-]{36}$/); assert(!r.texto.includes('sk-prueba')); assert(!r.dato.enlace.includes('/k/'));
const subidas = [];
globalThis.fetch = async (url, init) => { subidas.push({ url: String(url), auth: init.headers.authorization, archivo: init.body.get('file') }); return new Response(JSON.stringify({ url: 'https://cdn.apimart.ai/ref.mp4', bytes: 5, expires_at: 1794182400 })); };
const subir = (enlace, tipo, cuerpo = 'hola!') => worker.fetch(new Request(enlace, { method: 'PUT', body: cuerpo, headers: { 'content-type': tipo } }), env, { waitUntil() {} });
assert.equal((await subir(r.dato.enlace, 'text/html')).status, 415); assert.equal(subidas.length, 0);
let s = await subir(r.dato.enlace, 'video/mp4'); assert.equal(s.status, 200); assert.equal((await s.json()).url, 'https://cdn.apimart.ai/ref.mp4');
assert.equal(subidas[0].url, 'https://api.apimart.ai/v1/uploads/videos?retention_days=3'); assert.equal(subidas[0].auth, 'Bearer sk-prueba'); assert.equal(subidas[0].archivo.size, 5);
assert.equal((await subir(r.dato.enlace, 'video/mp4')).status, 404); // ya usado
assert.equal((await subir('https://x/subir/' + crypto.randomUUID(), 'video/mp4')).status, 404); // inventado
assert.equal((await worker.fetch(new Request(r.dato.enlace), env, { waitUntil() {} })).status, 404); // GET no sirve
globalThis.fetch = fetchViejo;
console.log('TODO BIEN: Muse con video de guía, modos nuevos y subida');

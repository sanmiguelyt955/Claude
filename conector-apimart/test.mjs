// Pruebas del conector APIMART. Sin red ni gasto: fetch simulado. Correr: node conector-apimart/test.mjs
import assert from 'node:assert/strict';
import worker, { armarPedidoMuse, crearBoleto, boletoValido } from './worker.js';
const env = { APIMART_API_KEY: 'sk-prueba', UPLOAD_PASSWORD: 'pw' };
const red = []; let responder = () => ({ code: 200, data: [{ status: 'submitted', task_id: 'task_1' }] });
globalThis.fetch = async (url, init = {}) => { red.push({ url: String(url), init }); return new Response(JSON.stringify(responder(String(url)))); };
const rpc = async (method, params) => (await worker.fetch(new Request('https://x/', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 7, method, params }) }), env, {})).json();
const usar = async (name, args) => { const j = await rpc('tools/call', { name, arguments: args }); const c = j.result?.content?.[0]; let d = null; try { d = JSON.parse(c.text); } catch { /* texto */ } return { j, d, texto: c?.text ?? '' }; };
const foto = ['https://x/a.png', 'https://x/b.png'], vid = ['https://x/v.mp4'];

const nombres = (await rpc('tools/list')).result.tools.map((t) => t.name);
assert.deepEqual(nombres, ['crear_imagen', 'crear_video', 'preparar_subida', 'consultar_generacion', 'ver_resultado', 'guardar_archivo', 'listar_archivos']);

let m = armarPedidoMuse({ prompt: 'p', video_urls: vid, image_urls: foto, duration: 12 });
assert.deepEqual([m.model, m.generation_type, m.duration, m.aspect_ratio, m.resolution], ['muse-video-2-ext', 'video_to_video', 12, '9:16', '720p']); assert.deepEqual(m.video_urls, vid); assert.deepEqual(m.image_urls, foto);
assert.equal(armarPedidoMuse({ prompt: 'p', image_url: foto[0] }).image_urls[0], foto[0]);
assert.equal(armarPedidoMuse({ prompt: 'p', video_urls: vid, modo: 'editar' }).generation_type, 'edit');
assert.equal(armarPedidoMuse({ prompt: 'p', extend_from_task_id: 'task_a', duration: 'auto' }).generation_type, 'extend');
assert.equal(armarPedidoMuse({ prompt: 'p', image_urls: foto, modo: 'primer_ultimo' }).generation_type, 'first_last');
assert.equal(armarPedidoMuse({ prompt: 'p', sin_sonido: true }).generate_audio, false);
for (const mal of [{ prompt: '' }, { video_urls: ['http://x/v.mp4'] }, { video_urls: Array(6).fill(vid[0]) }, { image_urls: Array(21).fill(foto[0]) }, { modo: 'video_guia' }, { modo: 'constructor', image_urls: foto }, { video_urls: vid, extend_from_task_id: 'task_a' }, { video_urls: vid, image_urls: foto, modo: 'mixto' }, { duration: 3 }, { duration: 31 }, { size: '5:4' }])
  assert.throws(() => armarPedidoMuse({ prompt: 'p', ...mal }), undefined, JSON.stringify(mal));

// Muse es el modelo por defecto y sin confirmar no gasta
let r = await usar('crear_video', { prompt: 'p', video_urls: vid }); assert.equal(r.d.generado, false); assert.equal(red.length, 0);
r = await usar('crear_video', { prompt: 'p', modo: 'editar' }); assert.equal(r.j.id, 7); assert(r.j.result.isError && /necesita un video/.test(r.texto)); assert.equal(red.length, 0);
r = await usar('crear_video', { prompt: 'p', video_urls: vid, confirmo_gasto: true }); assert.equal(r.d.data[0].task_id, 'task_1');
assert.equal(red.length, 1); assert.match(red[0].init.headers['Idempotency-Key'], /^[0-9a-f-]{36}$/); assert.equal(JSON.parse(red[0].init.body).generation_type, 'video_to_video'); assert(!r.texto.includes('sk-prueba'));
// los demás modelos y las imágenes siguen igual que antes
await usar('crear_video', { prompt: 'p', model: 'kling', image_url: foto[0] }); assert.deepEqual(JSON.parse(red[1].init.body), { prompt: 'p', model: 'kling', duration: 5, image_url: foto[0] });
await usar('crear_imagen', { prompt: 'p', version: 'sunburst', size: '9:16' }); assert.deepEqual(JSON.parse(red[2].init.body), { prompt: 'p', model: 'gpt-image-2.6-ext', version: 'sunburst', resolution: '1K', size: '9:16' });

// subida temporal: firmada, vence y solo deja pasar tipos permitidos
r = await usar('preparar_subida', {}); assert.match(r.d.enlace, /^https:\/\/x\/subir-temporal\/\d{10}\.[0-9a-f]{64}$/);
const boleto = r.d.enlace.split('/').pop(), t0 = Date.now();
assert(await boletoValido(env, boleto)); assert(!(await boletoValido(env, boleto, t0 + 901000 + 1000)));
assert(!(await boletoValido(env, boleto.replace(/^\d{10}/, String(Math.floor(t0 / 1000) + 99999))))); assert(!(await boletoValido({ APIMART_API_KEY: 'otra' }, boleto)));
assert.notEqual(await crearBoleto(env, 0), boleto);
const subir = (enlace, tipo) => worker.fetch(new Request(enlace, { method: 'PUT', body: 'hola!', headers: { 'content-type': tipo } }), env, {});
red.length = 0; responder = () => ({ url: 'https://cdn/ref.mp4', bytes: 5, expires_at: 1794182400 });
assert.equal((await subir(r.d.enlace, 'text/html')).status, 415); assert.equal((await subir('https://x/subir-temporal/falso', 'video/mp4')).status, 404); assert.equal(red.length, 0);
const s = await subir(r.d.enlace, 'video/mp4'); assert.equal((await s.json()).url, 'https://cdn/ref.mp4'); assert.equal(red[0].url, 'https://api.apimart.ai/v1/uploads/videos?retention_days=3');
console.log('TODO BIEN: conector APIMART');

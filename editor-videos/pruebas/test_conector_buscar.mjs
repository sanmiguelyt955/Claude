// Conector: /api/buscar con respaldo YouTube Data API v3 → Deezer → iTunes. Las APIs se simulan (sin red).
// Con «--real» además prueba Deezer e iTunes de verdad (sin clave de YouTube).
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const src = readFileSync(new URL('../conector/worker.js', import.meta.url), 'utf8');
const tmp = mkdtempSync(join(tmpdir(), 'conector-')); writeFileSync(join(tmp, 'worker.mjs'), src);
const W = await import(join(tmp, 'worker.mjs'));
const real = process.argv.includes('--real');
const fetchReal = globalThis.fetch;

let caidas = new Set(), pedidos = [];
const resp = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (u) => {
  const url = new URL(String(u)); pedidos.push(url.hostname + url.pathname);
  if (caidas.has(url.hostname)) return resp({ error: { message: 'caída' } }, url.hostname === 'www.googleapis.com' ? 403 : 503);
  if (url.pathname === '/youtube/v3/search') {
    assert.equal(url.searchParams.get('key'), 'CLAVE_YT'); assert.equal(url.searchParams.get('type'), 'video');
    return resp({ items: [
      { id: { videoId: 'AAAAAAAAAAA' }, snippet: { title: 'Bad Bunny - MONACO (Visualizer) &amp; m&aacute;s &#39;x&#39;', channelTitle: 'Bad Bunny', thumbnails: { high: { url: 'https://i.ytimg.com/vi/AAAAAAAAAAA/hqdefault.jpg' } } } },
      { id: { videoId: 'BBBBBBBBBBB' }, snippet: { title: 'MONACO sped up', channelTitle: 'Fan', thumbnails: {} } },
      { id: { kind: 'youtube#channel' }, snippet: { title: 'canal (se descarta)' } },
    ] });
  }
  if (url.pathname === '/youtube/v3/videos') return resp({ items: [{ id: 'AAAAAAAAAAA', contentDetails: { duration: 'PT4M27S' } }, { id: 'BBBBBBBBBBB', contentDetails: { duration: 'PT1H0M5S' } }] });
  if (url.hostname === 'api.deezer.com') return resp({ data: [{ id: 1, readable: true, title: 'MONACO', duration: 267, preview: 'https://cdn/prev.mp3', artist: { name: 'Bad Bunny' }, album: { cover_medium: 'https://cdn/cover.jpg' } }, { id: 2, readable: false, title: 'no se puede oír' }] });
  if (url.hostname === 'itunes.apple.com') return resp({ results: [{ trackId: 9, trackName: 'MONACO', artistName: 'Bad Bunny', trackTimeMillis: 267400, artworkUrl100: 'https://x/a/100x100bb.jpg', previewUrl: 'https://x/p.m4a' }] });
  return resp({}, 404);
};

const env = { CLAVE: 'clave-de-prueba-123', YT_API_KEY: 'CLAVE_YT' };
const pedir = async (ruta, e = env) => { const r = await W.default.fetch(new Request('https://x.workers.dev' + ruta), e, { waitUntil() {} }); return { r, d: r.headers.get('content-type')?.includes('json') ? await r.json() : await r.text() }; };
const salida = {};

// utilidades
assert.equal(W.isoASegundos('PT4M27S'), 267); assert.equal(W.isoASegundos('PT1H0M5S'), 3605); assert.equal(W.isoASegundos('P0D'), null); assert.equal(W.isoASegundos(''), null);
assert.equal(W.deHtml('a &amp; b &#39;c&#39; &quot;d&quot; &#x41;'), `a & b 'c' "d" A`);

// 1) Con clave de YouTube
{ const { r, d } = await pedir('/clave-de-prueba-123/api/buscar?q=bad%20bunny%20monaco');
  assert.equal(r.status, 200); assert.equal(r.headers.get('access-control-allow-origin'), '*');
  assert.equal(d.origen, 'YouTube'); assert.equal(d.resultados.length, 2);
  const [a, b] = d.resultados;
  assert.deepEqual(a, { id: 'yt:AAAAAAAAAAA', titulo: "Bad Bunny - MONACO (Visualizer) & m&aacute;s 'x'", canal: 'Bad Bunny', dur: 267, miniatura: 'https://i.ytimg.com/vi/AAAAAAAAAAA/hqdefault.jpg', fuente: 'YouTube', url: 'https://www.youtube.com/watch?v=AAAAAAAAAAA', oir: null });
  assert.equal(b.dur, 3605); assert.equal(b.miniatura, 'https://i.ytimg.com/vi/BBBBBBBBBBB/hqdefault.jpg');
  salida.youtube = d; }

// 2) YouTube sin cuota (403) → Deezer, con aviso
caidas = new Set(['www.googleapis.com']);
{ const { d } = await pedir('/clave-de-prueba-123/api/buscar?q=monaco');
  assert.equal(d.origen, 'Deezer'); assert.equal(d.resultados.length, 1);
  assert.deepEqual(d.resultados[0], { id: 'dz:1', titulo: 'MONACO', canal: 'Bad Bunny', dur: 267, miniatura: 'https://cdn/cover.jpg', fuente: 'Deezer', url: null, oir: 'https://cdn/prev.mp3' });
  assert.match(d.avisos[0], /YouTube: cuota diaria agotada/); salida.sinCuota = d; }

// 3) Sin clave de YouTube y Deezer caído → iTunes
caidas = new Set(['api.deezer.com']); pedidos = [];
{ const { d } = await pedir('/clave-de-prueba-123/api/buscar?q=monaco&n=5', { CLAVE: env.CLAVE });
  assert.ok(!pedidos.some((p) => p.includes('googleapis')), 'sin clave no se llama a YouTube');
  assert.equal(d.origen, 'iTunes'); assert.equal(d.resultados[0].dur, 267); assert.equal(d.resultados[0].miniatura, 'https://x/a/300x300bb.jpg');
  assert.match(d.avisos[0], /Deezer: respondió 503/); salida.itunes = d; }

// 4) Todo caído → lista vacía con avisos (nunca un error 500)
caidas = new Set(['www.googleapis.com', 'api.deezer.com', 'itunes.apple.com']);
{ const { r, d } = await pedir('/clave-de-prueba-123/api/buscar?q=monaco');
  assert.equal(r.status, 200); assert.deepEqual(d.resultados, []); assert.equal(d.avisos.length, 3); salida.todoCaido = d.avisos; }

// 5) Seguridad y validación
{ assert.equal((await pedir('/otra-clave/api/buscar?q=x')).r.status, 404);
  assert.equal((await pedir('/clave-de-prueba-123/api/buscar?q=')).r.status, 400);
  assert.equal((await pedir('/clave-de-prueba-123/api/buscar?q=' + 'a'.repeat(121))).r.status, 400); }

// 6) Opcional: Deezer e iTunes reales
if (real) {
  globalThis.fetch = fetchReal;
  const d = await W.buscarAudio({}, 'bad bunny monaco', 5);
  assert.ok(d.resultados.length, 'las APIs públicas deberían responder: ' + d.avisos.join(' · '));
  for (const x of d.resultados) assert.ok(x.titulo && x.canal && x.miniatura && x.dur > 0, 'faltan datos en ' + JSON.stringify(x));
  salida.real = { origen: d.origen, primeros: d.resultados.slice(0, 3).map((x) => `${x.titulo} · ${x.canal} · ${x.dur}s`) };
}
console.log(JSON.stringify({ ok: true, ...salida }, null, 1));

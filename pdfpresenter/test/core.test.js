import test from 'node:test';
import assert from 'node:assert/strict';
import { liveReducer, defaultLive, pdfToPresentation, pdfDaysLeft, expiredPdfs, pdfSrc, pdfKey, PDF_KEEP_DAYS, defaultDb, renderOpts, RENDER, qualityOf, setQuality } from '../public/shared/model.js';
import { timerColor, mmss } from '../public/shared/timer.js';
import { fitRect, zoomTransform } from '../public/js/overlay.js';

const pdf = { id: 'abc123def456', name: 'Charla', pages: 3, addedAt: Date.now(), lastOpened: Date.now(), pattern: '/pdf/abc123def456/{k}.jpg' };

test('claves y rutas de las páginas', () => {
  assert.equal(pdfKey('p', 7), 'p0007');
  assert.equal(pdfSrc(pdf, 't', 12), '/pdf/abc123def456/t0012.jpg');
});
test('un PDF se convierte en una diapositiva por página', () => {
  const pres = pdfToPresentation(pdf);
  assert.equal(pres.slides.length, 3);
  assert.equal(pres.slides[2].media.src, '/pdf/abc123def456/p0003.jpg');
});
test('navegación: siguiente, anterior, ir a y límites', () => {
  let l = liveReducer(defaultLive(), { type: 'show', pres: pdfToPresentation(pdf), index: 0 });
  l = liveReducer(l, { type: 'next' }); assert.equal(l.index, 1);
  l = liveReducer(l, { type: 'next' }); l = liveReducer(l, { type: 'next' }); assert.equal(l.index, 2);
  l = liveReducer(l, { type: 'goto', index: 0 }); assert.equal(l.index, 0);
  l = liveReducer(l, { type: 'prev' }); assert.equal(l.index, 0);
});
test('pantalla en negro y cerrar', () => {
  let l = liveReducer(defaultLive(), { type: 'show', pres: pdfToPresentation(pdf), index: 0 });
  l = liveReducer(l, { type: 'black' }); assert.equal(l.black, true);
  l = liveReducer(l, { type: 'goto', index: 1 }); assert.equal(l.black, false);
  l = liveReducer(l, { type: 'close' }); assert.equal(l.pres, null);
});
test('al cambiar de página se limpian trazos y lupa', () => {
  let l = liveReducer(defaultLive(), { type: 'show', pres: pdfToPresentation(pdf), index: 0 });
  l = liveReducer(l, { type: 'overlay', patch: { strokes: [{ c: '#f00', a: 1, w: 0.005, p: [[0, 0], [1, 1]] }], zoom: { x: 0, y: 0, w: .5, h: .5 } } });
  assert.equal(l.ov.strokes.length, 1);
  l = liveReducer(l, { type: 'next' }); assert.equal(l.ov.strokes.length, 0); assert.equal(l.ov.zoom, null);
});
test('el historial caduca a los 14 días sin abrirse', () => {
  const old = { ...pdf, lastOpened: Date.now() - (PDF_KEEP_DAYS + 1) * 86400e3 };
  assert.deepEqual(expiredPdfs({ pdfs: [pdf, old] }), [old]);
  assert.equal(pdfDaysLeft(pdf), PDF_KEEP_DAYS);
  assert.equal(pdfDaysLeft(old), 0);
});
test('el modo rendimiento viene activado y usa páginas más pequeñas', () => {
  assert.equal(defaultDb().settings.perf, true);
  assert.equal(renderOpts(defaultDb().settings), RENDER.perf);
  assert.deepEqual([RENDER.perf.h, RENDER.hd.h, RENDER.qhd.h], [720, 1080, 1440]);
  assert.equal(qualityOf({ perf: false }), 'hd'); // ajustes de la versión 1.0.0
  assert.equal(qualityOf({}), 'perf');
});
test('calidad 1080p y 2K', () => {
  const s = setQuality({}, 'qhd');
  assert.equal(s.perf, false); assert.equal(renderOpts(s).w, 2560);
  setQuality(s, 'hd'); assert.equal(renderOpts(s).w, 1920);
  setQuality(s, 'nada'); assert.equal(s.quality, 'perf'); assert.equal(s.perf, true);
});
test('cronómetro: formato y colores', () => {
  assert.equal(mmss(75), '01:15'); assert.equal(mmss(3725), '1:02:05');
  assert.equal(timerColor(600), 'rgb(234,238,246)'); assert.equal(timerColor(-600), 'rgb(255,77,94)');
});
test('geometría de la página y la lupa', () => {
  const r = fitRect(4 / 3, 1920, 1080); assert.equal(Math.round(r.width), 1440); assert.equal(Math.round(r.left), 240);
  assert.match(zoomTransform({ x: .25, y: .25, w: .5, h: .5 }, 16 / 9, 1920, 1080), /scale\(2/);
  assert.equal(zoomTransform(null, 1, 1, 1), '');
});

test('actualizaciones: comparar versiones', async () => {
  const { compareVersions } = await import('../lib/update.js');
  assert.ok(compareVersions('1.10.0', '1.9.9') > 0); assert.equal(compareVersions('1.2.0', '1.2.0'), 0); assert.ok(compareVersions('1.1.9', '1.2.0') < 0);
});
test('release.json coincide con los archivos publicados (si no, las instalaciones se actualizarían mal)', async () => {
  const fs = await import('node:fs'); const path = await import('node:path'); const { fileURLToPath } = await import('node:url');
  const { listFiles } = await import('../lib/update.js'); const { VERSION } = await import('../public/shared/model.js');
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const rel = JSON.parse(fs.readFileSync(path.join(root, 'release.json'), 'utf8'));
  assert.equal(rel.version, VERSION, 'Ejecuta: node tools/make-release.mjs <versión> "novedades"');
  assert.deepEqual(rel.files, await listFiles(root), 'Archivos cambiados sin regenerar release.json: ejecuta tools/make-release.mjs');
});

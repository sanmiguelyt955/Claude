#!/usr/bin/env node
// Proclama — servidor local sin dependencias (solo Node 22+).
// Sirve la app, guarda la biblioteca en data/, sincroniza todas las pantallas por SSE
// y expone una API de control remoto (estilo Holyrics) para Stream Deck / Companion / scripts.
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { autoStep, messageTokens, fillMessage, logoFromSettings, expiredPdfs, APP_NAME, VERSION, defaultDb, defaultLive, liveReducer, songToPresentation, textToPresentation, mediaToPresentation, norm, uid } from './public/shared/model.js';
import { parseReference, bibleToPresentation } from './public/shared/bible.js';
import { importEasyWorship } from './lib/easyworship.js';
import { checkUpdate, applyUpdate } from './lib/update.js';
import { spawn } from 'node:child_process';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const DATA = path.resolve(process.env.PROCLAMA_DATA || path.join(ROOT, 'data'));
const MEDIA = path.join(DATA, 'media');
const PDFS = path.join(DATA, 'pdfs'); // páginas de los PDF abiertos: pdfs/<id>/p0001.jpg y t0001.jpg
const BIBLES = path.join(DATA, 'bibles');
const DB_FILE = path.join(DATA, 'db.json');
const PORT = Number(process.env.PORT || process.argv[2] || 7700);
const TOKEN = process.env.PROCLAMA_TOKEN || '';
// De dónde se descargan las actualizaciones (carpeta con release.json). PROCLAMA_UPDATE_URL=none las desactiva.
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const UPDATE_URL = (() => {
  const u = process.env.PROCLAMA_UPDATE_URL ?? PKG.proclama?.updateUrl ?? '';
  return !u || u === 'none' ? '' : u.endsWith('/') ? u : u + '/';
})();
let updateInfo = null, updateAt = 0, updating = false;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime',
  '.m4v': 'video/mp4', '.ogv': 'video/ogg', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.wav': 'audio/wav',
  '.ogg': 'audio/ogg', '.oga': 'audio/ogg', '.opus': 'audio/ogg', '.flac': 'audio/flac', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
};
const MEDIA_KINDS = { image: ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.svg'], video: ['.mp4', '.webm', '.mov', '.m4v', '.ogv'],
  audio: ['.mp3', '.m4a', '.aac', '.wav', '.ogg', '.oga', '.opus', '.flac'] };
const PAGES = { '/': 'index.html', '/output': 'output.html', '/stage': 'stage.html', '/remote': 'remote.html' };

fs.mkdirSync(MEDIA, { recursive: true });
fs.mkdirSync(PDFS, { recursive: true });
fs.mkdirSync(BIBLES, { recursive: true });

let db = defaultDb();
try {
  db = { ...db, ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) };
  db.settings = { ...defaultDb().settings, ...db.settings };
} catch { /* primera ejecución */ }
let live = defaultLive();

let saveTimer = null;
function saveDb() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const tmp = DB_FILE + '.tmp';
    await fsp.writeFile(tmp, JSON.stringify(db));
    await fsp.rename(tmp, DB_FILE);
  }, 200);
}

// ---------- SSE ----------
const clients = new Set();
function broadcast(type, data, origin = 'server', extra = {}) {
  const msg = `data: ${JSON.stringify({ type, data, origin, ...extra })}\n\n`;
  for (const res of clients) res.write(msg);
}
const clientCounts = () => { const c = {}; for (const r of clients) c[r.role] = (c[r.role] ?? 0) + 1; return c; };
setInterval(() => { for (const res of clients) res.write(': ping\n\n'); }, 25000).unref();

// ---------- utilidades ----------
const send = (res, code, body, headers = {}) => {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(code, { 'Content-Type': isObj ? MIME['.json'] : 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(isObj ? JSON.stringify(body) : body);
};

function readBody(req, limit = 1024 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('Demasiado grande')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const isLocal = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);

function lanUrls() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list ?? []) if (a.family === 'IPv4' && !a.internal) out.push(`http://${a.address}:${PORT}`);
  }
  return out;
}

const bibles = new Map();
async function loadBible(id) {
  const safe = String(id || db.settings.bibleVersion).replace(/[^a-z0-9_-]/gi, '');
  if (!bibles.has(safe)) {
    const own = path.join(BIBLES, safe + '.json');
    bibles.set(safe, JSON.parse(await fsp.readFile(fs.existsSync(own) ? own : path.join(PUBLIC, 'bibles', safe + '.json'), 'utf8')));
  }
  return bibles.get(safe);
}

/** Biblias incluidas + las que añadió el usuario (data/bibles/). */
async function bibleIndex() {
  const base = JSON.parse(await fsp.readFile(path.join(PUBLIC, 'bibles', 'index.json'), 'utf8'));
  const own = [];
  for (const f of await fsp.readdir(BIBLES)) {
    if (!f.endsWith('.json')) continue;
    try {
      const head = (await fsp.readFile(path.join(BIBLES, f), 'utf8')).slice(0, 400);
      own.push({ id: f.slice(0, -5), name: /"name":"([^"]*)"/.exec(head)?.[1] ?? f.slice(0, -5), lang: /"lang":"([^"]*)"/.exec(head)?.[1] ?? 'es', custom: true });
    } catch { /* archivo ilegible */ }
  }
  return [...base.filter(b => !own.some(o => o.id === b.id)), ...own];
}

async function serveFile(req, res, file) {
  let stat;
  try { stat = await fsp.stat(file); } catch { return send(res, 404, 'No encontrado'); }
  if (!stat.isFile()) return send(res, 404, 'No encontrado');
  const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': file.startsWith(MEDIA) || file.startsWith(PDFS) || file.includes(`${path.sep}bibles${path.sep}`) ? 'max-age=3600' : 'no-cache' };
  const modified = new Date(Math.floor(stat.mtimeMs / 1000) * 1000).toUTCString();
  headers['Last-Modified'] = modified;
  if (!req.headers.range && req.headers['if-modified-since'] === modified) { res.writeHead(304, headers); return res.end(); }
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && (range[1] || range[2])) { // necesario para adelantar/retroceder videos
    let start = range[1] ? Number(range[1]) : Math.max(0, stat.size - Number(range[2]));
    let end = range[1] && range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1;
    if (start > end || start >= stat.size) return send(res, 416, 'Rango inválido', { 'Content-Range': `bytes */${stat.size}` });
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Content-Length': end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...headers, 'Content-Length': stat.size });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).pipe(res);
}

// Si la presentación no cambió (solo el índice, negro, alerta…) se envía el estado sin las diapositivas:
// cada pantalla conserva las que ya tiene. Así un avance pesa unos cientos de bytes y no decenas de KB.
function setLive(next, origin) {
  const same = !!next.pres && next.pres === live.pres;
  live = next;
  if (same) broadcast('live', { ...live, pres: null }, origin, { keepPres: live.pres.id });
  else broadcast('live', live, origin);
}

// Avance automático de diapositivas (anuncios en bucle): lo lleva el servidor para que no dependa de una ventana.
setInterval(() => {
  const step = autoStep(live);
  if (step === 'next') setLive(liveReducer(live, { type: 'next' }), 'server');
  else if (step === 'first') setLive(liveReducer(live, { type: 'goto', index: 0 }), 'server');
  else if (step === 'stop') setLive(liveReducer(live, { type: 'auto', sec: 0 }), 'server');
}, 250).unref();

// ---------- API de acciones (control remoto / automatización) ----------
async function runAction(name, p) {
  const bool = (v) => (v === undefined || v === '' ? undefined : !['0', 'false', 'off', 'no'].includes(String(v).toLowerCase()));
  switch (name) {
    case 'next': case 'prev': case 'close':
      setLive(liveReducer(live, { type: name }), 'api'); break;
    case 'goto': setLive(liveReducer(live, { type: 'goto', index: Number(p.index) || 0 }), 'api'); break;
    case 'black': case 'clear': setLive(liveReducer(live, { type: name, value: bool(p.value) }), 'api'); break;
    case 'logo':
      setLive(liveReducer(live, { type: 'logo', value: bool(p.value), ...logoFromSettings(db) }), 'api'); break;
    case 'alert': setLive(liveReducer(live, { type: 'alert', text: p.text, value: p.text ? true : bool(p.value) ?? false }), 'api'); break;
    case 'countdown':
      setLive(liveReducer(live, { type: 'countdown', seconds: Number(p.seconds) || Number(p.minutes) * 60 || 0, label: p.label }), 'api'); break;
    case 'stage': setLive(liveReducer(live, { type: 'stage', text: p.text ?? '' }), 'api'); break;
    case 'show-song': {
      const q = norm(p.title ?? '');
      const song = db.songs.find(s => s.id === p.id) ?? (q && (db.songs.find(s => norm(s.title) === q) ?? db.songs.find(s => norm(s.title).includes(q))));
      if (!song) throw new Error('Canción no encontrada');
      setLive(liveReducer(live, { type: 'show', pres: songToPresentation(song, db), index: Number(p.index) || 0 }), 'api'); break;
    }
    case 'show-verse': {
      const bible = await loadBible(p.version);
      const ref = parseReference(p.ref, bible);
      if (!ref) throw new Error('Referencia no válida: ' + p.ref);
      setLive(liveReducer(live, { type: 'show', pres: bibleToPresentation(bible, ref, db), index: 0 }), 'api'); break;
    }
    case 'show-text':
      setLive(liveReducer(live, { type: 'show', pres: textToPresentation(p.title, p.text, db), index: 0 }), 'api'); break;
    case 'show-media': {
      const m = db.media.find(x => x.id === p.id || x.name === p.name);
      if (!m) throw new Error('Medio no encontrado');
      setLive(liveReducer(live, { type: 'show', pres: mediaToPresentation(m, db), index: 0 }), 'api'); break;
    }
    // Limpiar por capas (como F1–F6 de ProPresenter), props, mensajes, fondo y avance automático
    case 'clear-all': setLive(liveReducer(live, { type: 'clearAll' }), 'api'); break;
    case 'clear-media': setLive(liveReducer(live, { type: 'clearMedia' }), 'api'); break;
    case 'clear-props': setLive(liveReducer(live, { type: 'clearProps' }), 'api'); break;
    case 'clear-audio': setLive(liveReducer(live, { type: 'audio' }), 'api'); break;
    case 'clear-message': setLive(liveReducer(live, { type: 'alert', value: false }), 'api'); break;
    case 'prop': {
      const prop = (db.props ?? []).find(x => x.id === p.id || x.name === p.name);
      if (!prop) throw new Error('Prop no encontrado');
      setLive(liveReducer(live, { type: 'prop', prop, value: bool(p.value) }), 'api'); break;
    }
    case 'message': {
      const m = (db.messages ?? []).find(x => x.id === p.id || x.name === p.name);
      if (!m) throw new Error('Mensaje no encontrado');
      const values = Object.fromEntries(messageTokens(m.text).map(k => [k, p[k] ?? '']));
      setLive(liveReducer(live, { type: 'alert', text: fillMessage(m.text, values), value: true }), 'api'); break;
    }
    case 'background': {
      if (bool(p.value) === false) { setLive(liveReducer(live, { type: 'bg', media: null }), 'api'); break; }
      const m = db.media.find(x => (x.id === p.id || x.name === p.name) && x.kind !== 'audio');
      if (!m) throw new Error('Medio no encontrado');
      setLive(liveReducer(live, { type: 'bg', media: m }), 'api'); break;
    }
    case 'auto': setLive(liveReducer(live, { type: 'auto', sec: Number(p.seconds) || 0, loop: bool(p.loop) ?? false }), 'api'); break;
    case 'status': break;
    default: throw new Error('Acción desconocida: ' + name);
  }
  return {
    ok: true, title: live.pres?.title ?? null, index: live.index, total: live.pres?.slides.length ?? 0,
    text: live.pres?.slides[live.index]?.text ?? '', black: live.black, clear: live.clear, logo: live.logo.on,
  };
}

async function api(req, res, url) {
  const p = url.pathname;
  if (TOKEN && !isLocal(req) && url.searchParams.get('token') !== TOKEN && req.headers['x-proclama-token'] !== TOKEN) {
    return send(res, 401, { error: 'Token requerido' });
  }
  if (p === '/api/ping') return send(res, 200, { ok: true, name: APP_NAME, version: VERSION });
  if (p === '/api/info') return send(res, 200, { name: APP_NAME, version: VERSION, port: PORT, urls: lanUrls(), token: !!TOKEN });
  if (p === '/api/state') return send(res, 200, { db, live });

  if (p === '/api/quit' && req.method === 'POST') { // lo usa el instalador para cerrar la app antes de reemplazarla
    if (!isLocal(req)) return send(res, 403, { error: 'Solo desde esta computadora' });
    send(res, 200, { ok: true });
    return setTimeout(quit, 200);
  }

  if (p === '/api/update' && req.method === 'GET') {
    if (!updateInfo || url.searchParams.has('force') || Date.now() - updateAt > 10 * 60e3) {
      updateInfo = await checkUpdate({ url: UPDATE_URL, current: VERSION }); updateAt = Date.now();
    }
    return send(res, 200, { ...updateInfo, canInstall: isLocal(req) });
  }

  if (p === '/api/update/apply' && req.method === 'POST') {
    // Instalar cambia el programa: solo se permite desde la misma computadora donde corre.
    if (!isLocal(req)) return send(res, 403, { error: 'La actualización se instala desde la computadora donde corre Proclama' });
    if (updating) return send(res, 409, { error: 'Ya hay una actualización en curso' });
    updating = true;
    try {
      const r = await applyUpdate({ root: ROOT, url: UPDATE_URL, dataDir: DATA, current: VERSION,
        onProgress: (done, total) => broadcast('update-progress', { done, total }) });
      updateInfo = null;
      send(res, 200, { ok: true, version: r.version, files: r.changed.length, restarting: r.restart });
      broadcast('reload', { version: r.version, restarting: r.restart });
      if (r.restart) setTimeout(restart, 600);
    } catch (e) { send(res, 500, { error: e.message }); }
    finally { updating = false; }
    return;
  }

  if (p === '/api/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.role = String(url.searchParams.get('role') || 'operator').replace(/[^a-z]/g, '').slice(0, 12);
    clients.add(res);
    res.write(`data: ${JSON.stringify({ type: 'hello', data: { db, live, clients: clientCounts(), version: VERSION }, origin: 'server' })}\n\n`);
    broadcast('clients', clientCounts());
    req.on('close', () => { clients.delete(res); broadcast('clients', clientCounts()); });
    return;
  }

  if (p === '/api/live' && req.method === 'PUT') {
    const body = JSON.parse(await readBody(req, 50e6));
    if (body.keepPres) {
      if (live.pres?.id !== body.keepPres) return send(res, 409, { error: 'Presentación distinta' });
      setLive({ ...defaultLive(), ...body.live, pres: live.pres }, body.origin);
    } else setLive({ ...defaultLive(), ...body.live }, body.origin);
    return send(res, 200, { ok: true });
  }

  if (p === '/api/db' && req.method === 'PUT') {
    const body = JSON.parse(await readBody(req, 200e6));
    if (!body.db || !Array.isArray(body.db.songs) || !Array.isArray(body.db.themes)) return send(res, 400, { error: 'Datos inválidos' });
    db = body.db;
    saveDb();
    broadcast('db', db, body.origin);
    return send(res, 200, { ok: true });
  }

  // Una página de un PDF ya convertida a imagen por el navegador: /api/pdf/<id>/<p0001|t0001>
  const pdfPage = /^\/api\/pdf\/([a-z0-9]{6,24})\/([pt]\d{4})$/.exec(p);
  if (pdfPage && req.method === 'POST') {
    const body = await readBody(req, 40e6);
    if (body.length < 100 || body[0] !== 0xff || body[1] !== 0xd8) return send(res, 400, { error: 'La página debe ser una imagen JPEG' });
    await fsp.mkdir(path.join(PDFS, pdfPage[1]), { recursive: true });
    await fsp.writeFile(path.join(PDFS, pdfPage[1], pdfPage[2] + '.jpg'), body);
    return send(res, 200, { ok: true });
  }
  const pdfDel = /^\/api\/pdf\/([a-z0-9]{6,24})$/.exec(p);
  if (pdfDel && req.method === 'DELETE') {
    await fsp.rm(path.join(PDFS, pdfDel[1]), { recursive: true, force: true });
    return send(res, 200, { ok: true });
  }

  if (p === '/api/media' && req.method === 'POST') {
    const original = path.basename(url.searchParams.get('name') || 'archivo');
    const ext = path.extname(original).toLowerCase();
    const kind = Object.keys(MEDIA_KINDS).find(k => MEDIA_KINDS[k].includes(ext));
    if (!kind) return send(res, 415, { error: 'Tipo de archivo no admitido: ' + ext });
    const id = uid();
    const file = id + ext;
    await fsp.writeFile(path.join(MEDIA, file), await readBody(req));
    const item = { id, name: original.replace(/\.[^.]+$/, ''), kind, src: '/media/' + file };
    db.media = [...db.media, item];
    saveDb();
    // A quien subió el archivo no se le reenvía la base de datos: ya la tiene y podría pisar cambios que está haciendo.
    broadcast('db', db, url.searchParams.get('origin') || 'server');
    return send(res, 200, item);
  }

  if (p.startsWith('/api/media/') && req.method === 'DELETE') {
    const id = decodeURIComponent(p.slice('/api/media/'.length));
    const item = db.media.find(m => m.id === id);
    if (!item) return send(res, 404, { error: 'No existe' });
    await fsp.rm(path.join(MEDIA, path.basename(item.src)), { force: true });
    db.media = db.media.filter(m => m.id !== id);
    saveDb();
    broadcast('db', db);
    return send(res, 200, { ok: true });
  }

  if (p === '/api/bibles' && req.method === 'POST') {
    const b = JSON.parse(await readBody(req, 100e6));
    const id = String(b.id || '').replace(/[^a-z0-9_-]/gi, '');
    if (!id || !b.name || !Array.isArray(b.books) || b.books.length !== 66) return send(res, 400, { error: 'Biblia inválida' });
    await fsp.writeFile(path.join(BIBLES, id + '.json'), JSON.stringify({ id, name: String(b.name), lang: b.lang || 'es', custom: true, books: b.books }));
    bibles.delete(id);
    broadcast('bibles', null);
    return send(res, 200, { ok: true, id });
  }

  if (p.startsWith('/api/bibles/') && req.method === 'DELETE') {
    const id = decodeURIComponent(p.slice('/api/bibles/'.length)).replace(/[^a-z0-9_-]/gi, '');
    await fsp.rm(path.join(BIBLES, id + '.json'), { force: true });
    bibles.delete(id);
    if (db.settings.bibleVersion === id) { db.settings.bibleVersion = 'rv1909'; saveDb(); broadcast('db', db); }
    broadcast('bibles', null);
    return send(res, 200, { ok: true });
  }

  if (p === '/api/import/easyworship' && req.method === 'POST') {
    const body = JSON.parse(await readBody(req, 600e6));
    const songs = await importEasyWorship(Buffer.from(body.songs, 'base64'), Buffer.from(body.words, 'base64'));
    return send(res, 200, { songs });
  }

  if (p.startsWith('/api/action/')) {
    const params = Object.fromEntries(url.searchParams);
    if (req.method === 'POST') {
      const raw = (await readBody(req, 5e6)).toString('utf8');
      if (raw.trim()) Object.assign(params, JSON.parse(raw));
    }
    try { return send(res, 200, await runAction(p.slice('/api/action/'.length), params)); }
    catch (e) { return send(res, 400, { ok: false, error: e.message }); }
  }

  return send(res, 404, { error: 'No encontrado' });
}

function quit() {
  if (saveTimer) { clearTimeout(saveTimer); try { fs.writeFileSync(DB_FILE, JSON.stringify(db)); } catch { /* se conserva el archivo anterior */ } }
  process.exit(0);
}

// Como app de escritorio no hay consola que cerrar: el servidor termina solo cuando lleva un rato sin ninguna
// pantalla conectada (operador, proyector, escenario o control remoto).
if (process.env.PROCLAMA_AUTO_EXIT === '1') {
  let emptySince = Date.now(), everConnected = false;
  setInterval(() => {
    if (clients.size) { everConnected = true; emptySince = Date.now(); return; }
    if (updating) { emptySince = Date.now(); return; }
    if (Date.now() - emptySince > (everConnected ? 40e3 : 180e3)) quit();
  }, 5000).unref();
}

/**
 * Historial de PDF: lo que lleva más de PDF_KEEP_DAYS sin abrirse se quita de la lista y se borran sus páginas.
 * También limpia carpetas sueltas (subidas que no llegaron a registrarse) de más de un día.
 */
async function prunePdfs() {
  try {
    const old = expiredPdfs(db);
    if (old.length) {
      db.pdfs = db.pdfs.filter(x => !old.includes(x));
      for (const x of old) await fsp.rm(path.join(PDFS, x.id), { recursive: true, force: true });
      saveDb(); broadcast('db', db);
    }
    const known = new Set((db.pdfs ?? []).map(x => x.id));
    for (const d of await fsp.readdir(PDFS, { withFileTypes: true })) {
      if (!d.isDirectory() || known.has(d.name)) continue;
      const st = await fsp.stat(path.join(PDFS, d.name));
      if (Date.now() - st.mtimeMs > 86400e3) await fsp.rm(path.join(PDFS, d.name), { recursive: true, force: true });
    }
  } catch (e) { console.error('No se pudo limpiar el historial de PDF:', e.message); }
}
setTimeout(prunePdfs, 3000).unref();
setInterval(prunePdfs, 6 * 3600e3).unref();

/** Vuelve a arrancar el servidor con el código nuevo (mismo puerto y opciones). */
function restart() {
  if (saveTimer) { clearTimeout(saveTimer); try { fs.writeFileSync(DB_FILE, JSON.stringify(db)); } catch { /* se conserva el archivo anterior */ } }
  for (const res of clients) res.end();
  server.close(() => {
    spawn(process.execPath, process.argv.slice(1), { cwd: process.cwd(), env: { ...process.env, PROCLAMA_RESTARTED: '1' }, detached: true, stdio: 'ignore' }).unref();
    process.exit(0);
  });
  server.closeAllConnections?.();
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Proclama-Token');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      if (req.method === 'OPTIONS') return send(res, 204, '');
      return await api(req, res, url);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Método no permitido');
    let rel = decodeURIComponent(url.pathname);
    if (PAGES[rel]) rel = '/' + PAGES[rel];
    if (rel === '/bibles/index.json') return send(res, 200, await bibleIndex());
    if (rel.startsWith('/bibles/')) {
      const own = path.join(BIBLES, path.basename(rel));
      if (fs.existsSync(own)) return await serveFile(req, res, own);
    }
    const area = rel.startsWith('/media/') ? ['/media/', MEDIA] : rel.startsWith('/pdf/') ? ['/pdf/', PDFS] : null;
    const base = area ? area[1] : PUBLIC;
    const file = path.join(base, area ? rel.slice(area[0].length) : rel);
    if (file !== base && !file.startsWith(base + path.sep)) return send(res, 403, 'Prohibido');
    return await serveFile(req, res, file);
  } catch (e) {
    if (!res.headersSent) send(res, 500, { error: e.message });
    else res.end();
  }
});

server.listen(PORT, '0.0.0.0', () => {
  const local = `http://localhost:${PORT}`;
  console.log(`\n  ${APP_NAME} ${VERSION}\n`);
  console.log(`  Panel del operador:   ${local}/`);
  console.log(`  Proyector:            ${local}/output`);
  console.log(`  Pantalla de escenario:${local}/stage`);
  console.log(`  Control remoto:       ${(lanUrls()[0] ?? local)}/remote${TOKEN ? '?token=…' : ''}`);
  console.log(`\n  Datos en: ${DATA}\n`);
});

export { server };

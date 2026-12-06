#!/usr/bin/env node
// PDFPresenter — servidor local sin dependencias (solo Node 22+).
// Sirve la app, guarda las páginas de los PDF en data/pdfs/ y sincroniza la consola con el proyector por SSE.
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { checkUpdate, applyUpdate } from './lib/update.js';
import { APP_NAME, VERSION, defaultDb, defaultLive, expiredPdfs } from './public/shared/model.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const DATA = path.resolve(process.env.PDFPRESENTER_DATA || path.join(ROOT, 'data'));
const PDFS = path.join(DATA, 'pdfs'); // pdfs/<id>/p0001.jpg (página) y t0001.jpg (miniatura)
const DB_FILE = path.join(DATA, 'db.json');
const PORT = Number(process.env.PORT || process.argv[2] || 7800);
// De dónde se descargan las actualizaciones (carpeta con release.json). PDFPRESENTER_UPDATE_URL=none las desactiva.
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const UPDATE_URL = (() => {
  const u = process.env.PDFPRESENTER_UPDATE_URL ?? PKG.pdfpresenter?.updateUrl ?? '';
  return !u || u === 'none' ? '' : u.endsWith('/') ? u : u + '/';
})();
let updateInfo = null, updateAt = 0, updating = false;
const HOST = process.env.PDFPRESENTER_HOST || '127.0.0.1'; // solo este equipo; usa 0.0.0.0 para abrir el proyector desde otro equipo

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon' };

fs.mkdirSync(PDFS, { recursive: true });
let db = defaultDb();
try { db = { ...db, ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) }; db.settings = { ...defaultDb().settings, ...db.settings }; } catch { /* primera ejecución */ }
let live = defaultLive();

let saveTimer = null;
function saveDb() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => { const tmp = DB_FILE + '.tmp'; await fsp.writeFile(tmp, JSON.stringify(db)); await fsp.rename(tmp, DB_FILE); }, 200);
}

// ---------- SSE ----------
const clients = new Set();
function broadcast(type, data, origin = 'server', extra = {}) {
  const msg = `data: ${JSON.stringify({ type, data, origin, ...extra })}\n\n`;
  for (const res of clients) res.write(msg);
}
const clientCounts = () => { const c = {}; for (const r of clients) c[r.role] = (c[r.role] ?? 0) + 1; return c; };
setInterval(() => { for (const res of clients) res.write(': ping\n\n'); }, 25000).unref();

const send = (res, code, body, headers = {}) => {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(code, { 'Content-Type': isObj ? MIME['.json'] : 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(isObj ? JSON.stringify(body) : body);
};
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('Demasiado grande')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const isLocal = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);

function setLive(next, origin, extra = {}) {
  live = next;
  broadcast('live', live, origin, extra);
}

async function serveFile(req, res, file, cache) {
  let stat;
  try { stat = await fsp.stat(file); } catch { return send(res, 404, 'No encontrado'); }
  if (!stat.isFile()) return send(res, 404, 'No encontrado');
  const headers = { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': cache ? 'max-age=3600' : 'no-cache' };
  const modified = new Date(Math.floor(stat.mtimeMs / 1000) * 1000).toUTCString();
  headers['Last-Modified'] = modified;
  if (req.headers['if-modified-since'] === modified) { res.writeHead(304, headers); return res.end(); }
  res.writeHead(200, { ...headers, 'Content-Length': stat.size });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).pipe(res);
}

async function api(req, res, url) {
  const p = url.pathname;
  if (p === '/api/ping') return send(res, 200, { name: APP_NAME, version: VERSION });
  if (p === '/api/state') return send(res, 200, { db, live });
  // ---------- Actualizaciones (como en una tienda de apps) ----------
  if (p === '/api/update' && req.method === 'GET') {
    if (!updateInfo || url.searchParams.has('force') || Date.now() - updateAt > 10 * 60e3) {
      updateInfo = await checkUpdate({ url: UPDATE_URL, current: VERSION }); updateAt = Date.now();
    }
    return send(res, 200, updateInfo);
  }
  if (p === '/api/update/apply' && req.method === 'POST') {
    if (!isLocal(req)) return send(res, 403, { error: 'La actualización se instala desde la computadora donde corre PDFPresenter' });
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
  // El instalador pide cerrar una copia en marcha (guarda antes) para poder reemplazar sus archivos. Solo desde este equipo.
  if (p === '/api/quit' && req.method === 'POST') {
    if (!isLocal(req)) return send(res, 403, { error: 'Solo desde este equipo' });
    send(res, 200, { ok: true }); for (const c of clients) c.end(); setTimeout(quit, 200); return;
  }
  if (p === '/api/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.role = String(url.searchParams.get('role') || 'presenter').replace(/[^a-z]/g, '').slice(0, 12);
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
      setLive({ ...defaultLive(), ...body.live, pres: live.pres }, body.origin, { keepPres: body.keepPres });
    } else setLive({ ...defaultLive(), ...body.live }, body.origin);
    return send(res, 200, { ok: true });
  }
  if (p === '/api/db' && req.method === 'PUT') {
    const body = JSON.parse(await readBody(req, 20e6));
    if (!body.db || !Array.isArray(body.db.pdfs)) return send(res, 400, { error: 'Datos inválidos' });
    db = body.db; saveDb(); broadcast('db', db, body.origin);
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
  return send(res, 404, { error: 'No existe' });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Método no permitido');
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/') rel = '/index.html'; else if (rel === '/output') rel = '/output.html';
    const pdf = rel.startsWith('/pdf/');
    const base = pdf ? PDFS : PUBLIC;
    const file = path.join(base, pdf ? rel.slice(5) : rel);
    if (file !== base && !file.startsWith(base + path.sep)) return send(res, 403, 'Prohibido');
    return await serveFile(req, res, file, pdf);
  } catch (e) {
    if (!res.headersSent) send(res, 500, { error: e.message }); else res.end();
  }
});

/** Historial: lo que lleva más de PDF_KEEP_DAYS sin abrirse se quita junto con sus páginas; también las carpetas sueltas de más de un día. */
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
      if (Date.now() - (await fsp.stat(path.join(PDFS, d.name))).mtimeMs > 86400e3) await fsp.rm(path.join(PDFS, d.name), { recursive: true, force: true });
    }
  } catch (e) { console.error('No se pudo limpiar el historial:', e.message); }
}
setTimeout(prunePdfs, 3000).unref();
setInterval(prunePdfs, 6 * 3600e3).unref();

function quit() {
  if (saveTimer) { clearTimeout(saveTimer); try { fs.writeFileSync(DB_FILE, JSON.stringify(db)); } catch { /* se conserva el archivo anterior */ } }
  process.exit(0);
}
/** Vuelve a arrancar con el código nuevo (mismo puerto y opciones); las ventanas abiertas se recargan solas. */
function restart() {
  if (saveTimer) { clearTimeout(saveTimer); try { fs.writeFileSync(DB_FILE, JSON.stringify(db)); } catch { /* se conserva el archivo anterior */ } }
  for (const res of clients) res.end();
  server.close(() => {
    spawn(process.execPath, process.argv.slice(1), { cwd: process.cwd(), env: { ...process.env, PDFPRESENTER_RESTARTED: '1' }, detached: true, stdio: 'ignore' }).unref();
    process.exit(0);
  });
  server.closeAllConnections?.();
}
process.on('SIGINT', quit); process.on('SIGTERM', quit);
// Como app de escritorio no hay consola que cerrar: termina solo cuando lleva un rato sin ninguna ventana abierta.
if (process.env.PDFPRESENTER_AUTO_EXIT === '1') {
  let emptySince = Date.now(), everConnected = false;
  setInterval(() => {
    if (clients.size) { everConnected = true; emptySince = Date.now(); return; }
    if (updating) { emptySince = Date.now(); return; }
    if (Date.now() - emptySince > (everConnected ? 40e3 : 180e3)) quit();
  }, 5000).unref();
}

server.listen(PORT, HOST, () => {
  console.log(`\n  ${APP_NAME} ${VERSION}\n\n  Abre:  http://localhost:${PORT}/\n  Datos en: ${DATA}\n`);
});
export { server };

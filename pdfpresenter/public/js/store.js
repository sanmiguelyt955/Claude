// Almacén sincronizado entre la consola del presentador y el proyector. Dos modos:
//  - "servidor": con server.js (SSE + REST). Las páginas se guardan en la carpeta de datos.
//  - "local": sin servidor (abriendo los archivos desde un hosting). localStorage + BroadcastChannel + IndexedDB.
import { defaultDb, defaultLive, liveReducer, uid, expiredPdfs, pdfKey, APP_NAME } from '../shared/model.js';

// ---------- IndexedDB mínimo (páginas en modo local) ----------
function idb() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open('pdfpresenter', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function idbOp(mode, fn) {
  const d = await idb();
  return new Promise((resolve, reject) => {
    const tx = d.transaction('files', mode);
    const req = fn(tx.objectStore('files'));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
  });
}
const blobUrls = new Map();
/** Convierte un src guardado ("/pdf/x/p0001.jpg" o "idb:clave") en una URL utilizable. */
export async function resolveSrc(src) {
  if (!src) return '';
  if (!src.startsWith('idb:')) return src;
  if (!blobUrls.has(src)) {
    if (blobUrls.size > 80) { const [k, u] = blobUrls.entries().next().value; URL.revokeObjectURL(u); blobUrls.delete(k); } // poca memoria
    const blob = await idbOp('readonly', s => s.get(src.slice(4))).catch(() => null);
    blobUrls.set(src, blob ? URL.createObjectURL(blob) : '');
  }
  return blobUrls.get(src);
}

/** @param {string} role  presenter | output: sirve para saber si el proyector está abierto */
export async function createStore(role = 'presenter') {
  const me = uid();
  const listeners = new Set();
  const store = {
    mode: 'local', db: defaultDb(), live: defaultLive(), online: true, clients: {},
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
  const emit = (what) => { for (const fn of listeners) fn(what, store); };

  let server = false;
  try {
    const r = await fetch('/api/ping', { cache: 'no-store' });
    server = r.ok && (await r.json()).name === APP_NAME;
  } catch { /* sin servidor */ }

  if (server) {
    store.mode = 'server';
    const st = await (await fetch('/api/state')).json();
    store.db = st.db; store.live = st.live;
    let sentPres = store.live.pres;
    const es = new EventSource('/api/events?role=' + encodeURIComponent(role));
    es.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === 'hello') {
        store.db = msg.data.db; store.live = msg.data.live; store.clients = msg.data.clients ?? {}; sentPres = store.live.pres;
        if (store.version && msg.data.version && msg.data.version !== store.version) { emit('reload'); return; } // el servidor se actualizó
        store.version = msg.data.version ?? store.version;
        emit('db'); emit('live'); emit('clients');
      } else if (msg.type === 'live' && msg.keepPres) {
        if (msg.origin === me) return;
        if (store.live.pres?.id === msg.keepPres) { store.live = { ...msg.data, pres: store.live.pres }; emit('live'); }
        else fetch('/api/state').then(r => r.json()).then(st => { store.live = st.live; sentPres = st.live.pres; emit('live'); }).catch(() => {});
      } else if (msg.origin !== me) {
        store[msg.type] = msg.data; if (msg.type === 'live') sentPres = msg.data.pres; emit(msg.type);
      }
    };
    es.onopen = () => { store.online = true; emit('online'); };
    es.onerror = () => { store.online = false; emit('online'); };
    const put = (path, body) => fetch(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, origin: me }) })
      .catch(() => { store.online = false; emit('online'); });
    // La lista de páginas solo viaja cuando cambia el PDF; al avanzar va un mensaje pequeño.
    store.setLive = (live) => {
      store.live = live; emit('live');
      const keep = !!live.pres && live.pres === sentPres;
      sentPres = live.pres;
      if (!keep) return put('/api/live', { live });
      put('/api/live', { live: { ...live, pres: null }, keepPres: live.pres.id })
        .then(r => { if (r?.status === 409) put('/api/live', { live: store.live }); });
    };
    let dbTimer = null;
    store.saveDb = () => { emit('db'); clearTimeout(dbTimer); dbTimer = setTimeout(() => put('/api/db', { db: store.db }), 150); };
    store.savePdfPage = async (id, key, blob) => {
      const r = await fetch(`/api/pdf/${id}/${key}`, { method: 'POST', body: blob });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'No se pudo guardar la página');
    };
    store.deletePdfFiles = async (pdf) => { await fetch('/api/pdf/' + pdf.id, { method: 'DELETE' }).catch(() => {}); };
  } else {
    try {
      const saved = JSON.parse(localStorage.getItem('pdfpresenter.db'));
      if (saved?.pdfs) store.db = { ...store.db, ...saved, settings: { ...store.db.settings, ...saved.settings } };
      const l = JSON.parse(localStorage.getItem('pdfpresenter.live'));
      if (l) store.live = { ...store.live, ...l };
    } catch { /* almacenamiento vacío o bloqueado */ }
    const ch = 'BroadcastChannel' in window ? new BroadcastChannel('pdfpresenter') : null;
    // Presencia: el proyector avisa cada 2 s; así la consola sabe si está abierto.
    const seen = new Map();
    const recount = () => {
      const c = {}; const now = Date.now();
      for (const [id, v] of seen) { if (now - v.t > 5000) seen.delete(id); else c[v.role] = (c[v.role] ?? 0) + 1; }
      if (JSON.stringify(c) !== JSON.stringify(store.clients)) { store.clients = c; emit('clients'); }
    };
    if (ch) ch.onmessage = (ev) => {
      if (ev.data.type === 'presence') { seen.set(ev.data.id, { role: ev.data.role, t: ev.data.bye ? 0 : Date.now() }); recount(); return; }
      store[ev.data.type] = ev.data.data; emit(ev.data.type);
    };
    if (ch && role !== 'presenter') {
      const ping = (bye) => ch.postMessage({ type: 'presence', id: me, role, bye });
      ping(); setInterval(ping, 2000); addEventListener('pagehide', () => ping(true));
    } else if (ch) setInterval(recount, 2500);
    const persist = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('No se pudo guardar', e); } };
    let liveTimer = null;
    store.setLive = (live) => {
      store.live = live; emit('live'); ch?.postMessage({ type: 'live', data: live });
      clearTimeout(liveTimer); liveTimer = setTimeout(() => persist('pdfpresenter.live', store.live), 400);
    };
    store.saveDb = () => { emit('db'); ch?.postMessage({ type: 'db', data: store.db }); persist('pdfpresenter.db', store.db); };
    store.savePdfPage = (id, key, blob) => idbOp('readwrite', s => s.put(blob, `pdf:${id}:${key}`));
    store.deletePdfFiles = async (pdf) => {
      for (let n = 1; n <= pdf.pages; n++) for (const k of ['p', 't']) await idbOp('readwrite', s => s.delete(`pdf:${pdf.id}:${pdfKey(k, n)}`)).catch(() => {});
    };
  }

  /** PDF con más de dos semanas sin abrirse: se quitan (en modo servidor lo hace el servidor). */
  store.pruneLocalPdfs = async () => {
    if (store.mode === 'server') return;
    const old = expiredPdfs(store.db);
    if (!old.length) return;
    store.db.pdfs = store.db.pdfs.filter(p => !old.includes(p));
    for (const p of old) await store.deletePdfFiles(p);
    store.saveDb();
  };

  store.dispatch = (action) => {
    const next = liveReducer(store.live, action);
    if (next !== store.live) store.setLive(next);
  };
  return store;
}

/* Service worker: deja la app disponible sin conexión (solo guarda los archivos de la app, nunca tus videos).
 * Ahorro de datos: la app se abre siempre desde lo guardado en el teléfono (0 datos).
 * Solo cuando se publica una versión nueva (cambia VERSION) se bajan los archivos otra vez, una sola vez (~200 KB).
 */
const VERSION = 'editor-v5.15';
const ARCHIVOS = ['./', './index.html', './style.css', './app.js', './extras.js', './separador.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  // cache: 'reload' para no reutilizar copias viejas del navegador
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // borra solo versiones viejas de la app; nunca el modelo de IA guardado (ev-modelos-*)
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('editor-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // release.json y las comprobaciones (?red=) siempre van a la red: así se sabe de verdad qué hay publicado.
  if (url.searchParams.has('red') || url.pathname.endsWith('/release.json')) return;
  // Primero lo guardado (sin gastar datos); si falta algo, la red.
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((g) => g || fetch(e.request).then((r) => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match('./index.html')))
  );
});

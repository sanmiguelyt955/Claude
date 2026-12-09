/* Service worker: deja la app disponible sin conexión (solo guarda los archivos de la app, nunca tus videos).
 * Ahorro de datos: la app se abre siempre desde lo guardado en el teléfono (0 datos).
 * Solo cuando se publica una versión nueva (cambia VERSION) se bajan los archivos otra vez, una sola vez (~200 KB).
 */
const VERSION = 'editor-v5.21.1';
const ARCHIVOS = ['./', './index.html', './style.css', './app.js', './extras.js', './separador.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './fuentes.css', './v521.js', './lib/mp4-muxer.js', ...['tiktok-sans-400', 'tiktok-sans-700', 'tiktok-sans-900', 'montserrat-600', 'montserrat-800', 'poppins-600', 'poppins-800', 'anton-400', 'bebas-neue-400', 'oswald-600', 'bungee-400', 'righteous-400', 'instrument-serif-400', 'dm-serif-display-400', 'playfair-display-700', 'abril-fatface-400', 'pacifico-400', 'dancing-script-700', 'caveat-700', 'lobster-400', 'permanent-marker-400', 'luckiest-guy-400', 'press-start-2p-400', 'courier-prime-700'].map((f) => `./fuentes/${f}.woff2`)];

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
  // Emojis estilo iOS (CDN): se guardan aparte (ev-emojis) la primera vez y luego funcionan sin conexión.
  if (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('/emoji-datasource-apple@')) {
    e.respondWith(caches.open('ev-emojis').then((c) => c.match(e.request).then((g) => g || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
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

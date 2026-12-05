/* Service worker: deja la app disponible sin conexión (solo guarda los archivos de la app, nunca tus videos). */
const VERSION = 'editor-v5.1';
const ARCHIVOS = ['./', './index.html', './style.css', './app.js', './extras.js', './separador.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // Primero la red (para recibir actualizaciones); si no hay conexión, lo guardado.
  e.respondWith(
    fetch(e.request).then((r) => {
      const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); return r;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});

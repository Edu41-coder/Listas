// Service worker: guarda la app en caché para que funcione sin conexión.
// Cambia CACHE al modificar archivos para que los teléfonos descarguen la nueva versión.
const CACHE = 'listas-v1';
const FILES = [
  './', 'index.html', 'css/styles.css', 'js/app.js', 'js/store.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});

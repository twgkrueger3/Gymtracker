// Offline-Cache. Bei einem Update der App VERSION erhöhen.
const VERSION = 'gymtracker-web-5';
const FILES = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './js/app.js', './js/ui.js', './js/store.js', './js/device.js', './js/views-workout.js', './js/views-main.js',
  './js/muscles.js', './js/muscle-data.js', './js/muskelmodell.js', './vendor/three.module.min.js', './icons/icon.svg',
  ...['barlow-latin-400', 'barlow-latin-500', 'barlow-latin-600', 'barlow-latin-700', 'barlow-condensed-latin-600', 'barlow-condensed-latin-700'].map(f => `./fonts/${f}-normal.woff2`)
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Erst Netz (damit Updates ankommen), bei fehlendem Netz der Cache
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});

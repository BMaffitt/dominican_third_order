const VERSION = 'top-v7';
const FILES = [
  "./",
  "app.js",
  "data/cal/2026.json",
  "data/cal/2027.json",
  "data/cal/2028.json",
  "data/cal/2029.json",
  "data/cal/2030.json",
  "data/cal/2031.json",
  "data/cal/2032.json",
  "data/cal/2033.json",
  "data/cal/2034.json",
  "data/cal/2035.json",
  "data/cal/2036.json",
  "data/cal/2037.json",
  "data/cal/2038.json",
  "data/cal/2039.json",
  "data/cal/2040.json",
  "data/little-office.json",
  "data/rule.json",
  "data/meditations.json",
  "data/penitential.json",
  "data/observances.json",
  "data/devotions.json",
  "data/exercises.json",
  "data/prayers.json",
  "fonts/eb-garamond-latin-400-italic.woff2",
  "fonts/eb-garamond-latin-400-normal.woff2",
  "fonts/eb-garamond-latin-600-italic.woff2",
  "fonts/eb-garamond-latin-600-normal.woff2",
  "fonts/eb-garamond-latin-ext-400-italic.woff2",
  "fonts/eb-garamond-latin-ext-400-normal.woff2",
  "fonts/eb-garamond-latin-ext-600-italic.woff2",
  "fonts/eb-garamond-latin-ext-600-normal.woff2",
  "img/favicon.png",
  "img/icon-180.png",
  "img/icon-192.png",
  "img/icon-512-maskable.png",
  "img/icon-512.png",
  "img/shield-sm.png",
  "img/shield.png",
  "index.html",
  "manifest.json",
  "style.css",
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, {cache: 'no-cache'}).then(r => {
      if (r.ok && new URL(e.request.url).origin === location.origin) {
        const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./')))
  );
});

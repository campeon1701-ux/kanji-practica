/* Service worker de Kanji a mano. Sube VERSION al cambiar archivos para forzar la actualización. */
const VERSION = 'kanji-a-mano-v5';
const CORE = ['./', 'index.html', 'kanji.json', 'strokes.json', 'counters.json',
  'grammar.json', 'reading.json', 'listening.json', 'vocab-es.json',
  'hanzi-writer.min.js',
  'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Responde desde la caché al instante y actualiza en segundo plano. */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      const net = fetch(req)
        .then((res) => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; })
        .catch(() => hit);
      return hit || net;
    })
  );
});

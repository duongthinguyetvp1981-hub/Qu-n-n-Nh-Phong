const CACHE_NAME = 'nhaphong-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.webmanifest',
  './js/px.js',
  './js/shader.js',
  './js/art.js',
  './js/audio.js',
  './js/intro.js',
  './js/data.js',
  './js/maps.js',
  './js/game.js',
  './js/chess.js',
  './js/ui.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/shrine/binhdao.png',
  './assets/shrine/chanhtu.png',
  './assets/shrine/nhidong.png',
  './assets/shrine/thuongngan.png',
  './assets/shrine/trantrieu.png',
  './assets/shrine/tuphu.png',
  './assets/shrine/tp_thuongthien.png',
  './assets/shrine/tp_diatien.png',
  './assets/shrine/tp_mauthoai.png',
  './assets/shrine/tp_thuongngan.png',
  './assets/shrine/tp_nguho.png',
  './assets/shrine/tp_congdong.png',
  './audio/dientho.mp3'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(resp => {
        if (resp && resp.ok && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => {});
        }
        return resp;
      }).catch(() => cached || caches.match('./index.html'));
    })
  );
});

const CACHE_NAME = 'arcadey-shell-v4';
const APP_SHELL = [
  './',
  './index.html',
  './arcadey_gpt.html',
  './styles.css',
  './src/main.js',
  './src/app.js',
  './src/core/index.js',
  './src/core/math.js',
  './src/core/game-loop.js',
  './src/core/input-manager.js',
  './src/core/save-manager.js',
  './src/core/audio-manager.js',
  './src/core/animation-system.js',
  './src/core/particle-system.js',
  './src/core/camera-2d.js',
  './src/core/collision.js',
  './src/core/game-engine.js',
  './src/games/tower-stack/game.js',
  './src/games/doodle-hop/game.js',
  './src/games/gem-pop/game.js',
  './src/games/gem-pop/logic.js',
  './manifest.webmanifest',
  './assets/arcadey-icon.svg',
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      return response;
    }).catch(async () => (await caches.match(request)) || (await caches.match('./index.html'))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy)); }
    return response;
  })));
});

const CACHE_NAME = 'arcadey-shell-v12';
const APP_SHELL = [
  './',
  './index.html',
  './arcadey_gpt.html',
  './styles.css',
  './src/main.js',
  './src/release.js',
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
  './src/games/shared/canvas-kit.js',
  './src/games/snake/game.js',
  './src/games/pong/game.js',
  './src/games/breakout/game.js',
  './src/games/flappy/game.js',
  './src/games/invaders/game.js',
  './src/games/asteroids/game.js',
  './src/games/frogger/game.js',
  './src/games/pacmaze/game.js',
  './src/games/galaga/game.js',
  './src/games/2048/game.js',
  './src/games/mines/game.js',
  './src/games/tictactoe/game.js',
  './src/games/connect4/game.js',
  './src/games/memory/game.js',
  './src/games/simon/game.js',
  './src/games/gomoku/game.js',
  './src/games/reversi/game.js',
  './src/games/sudoku/game.js',
  './src/games/wordguess/game.js',
  './src/games/tetris/game.js',
  './src/games/whack/game.js',
  './src/games/missilecommand/game.js',
  './src/games/lunarlander/game.js',
  './src/games/centipede/game.js',
  './src/games/bombergrid/game.js',
  './src/games/qbert/game.js',
  './src/games/bubbleshooter/game.js',
  './src/games/marblerun/game.js',
  './src/games/pinball/game.js',
  './src/games/knifehit/game.js',
  './src/games/fruitslice/game.js',
  './src/games/jetpackdash/game.js',
  './src/games/colorswitch/game.js',
  './src/games/helixdrop/game.js',
  './src/games/trafficdash/game.js',
  './src/games/lanerunner/game.js',
  './src/games/platformquest/game.js',
  './src/games/minigolf/game.js',
  './src/games/poolbreak/game.js',
  './src/games/snakearena/game.js',
  './src/games/asteroiddodge/game.js',
  './src/games/rhythmtap/game.js',
  './src/games/blockudoku/game.js',
  './src/games/colorlines/game.js',
  './src/games/checkers/game.js',
  './src/games/solitaire/game.js',
  './src/games/mahjongpairs/game.js',
  './src/games/threes/game.js',
  './src/games/lightsout/game.js',
  './src/games/pegsolitaire/game.js',
  './src/games/watersort/game.js',
  './src/games/parkingjam/game.js',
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

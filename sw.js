/* Service worker: network-first (sentiasa versi terbaru bila online), cache sebagai sandaran offline. */
const CACHE = 'neon-heroes-v4';
const CORE = ['./','index.html','manifest.json','icons/icon-192.png','icons/icon-512.png',
  'css/style.css','css/animations.css','css/enhance.css',
  'js/database.js','js/utils.js','js/state.js','js/heroes.js','js/gacha.js','js/sprites.js','js/audio.js','js/effects.js',
  'js/battle.js','js/tower.js','js/worldboss.js','js/spin.js','js/event.js','js/art.js','js/ui.js','js/polish.js','js/synergy.js','js/pets.js','js/tutorial.js','js/main.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if(res && res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});

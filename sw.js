// Always ask the internet first so updates show up at once. The saved copy is only for playing offline.
const CACHE = 'fart-game-5';
const FILES = ['./', 'style.css', 'manifest.webmanifest', 'js/main.js', 'js/art.js', 'js/data.js', 'js/levels.js', 'js/boss.js', 'js/bossart.js', 'js/net.js', 'js/vara.js', 'js/sound.js', 'vendor/qrcode.js', 'vendor/peerjs.min.js',
  'fonts/permanent-marker-latin-400-normal.woff2', 'fonts/patrick-hand-latin-400-normal.woff2', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fart-game-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope) || e.request.headers.has('range')) return; // videos ask for pieces, let the browser do that
  // If the page has moved, the browser must get the redirect itself. A followed one would only show an error page.
  e.respondWith(fetch(e.request.url, {cache: 'no-cache', redirect: e.request.mode === 'navigate' ? 'manual' : 'follow'}).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(url.pathname, copy))); }
    return r;
  }).catch(async () => (await caches.match(url.pathname, {ignoreSearch: true})) || Response.error()));
});

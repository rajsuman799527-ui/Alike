// Offline shell: cache app files, never cache API/WebSocket traffic.
const V = 'alike-v33', SHELL = ['/splash/c.webp', '/splash/a1.webp', '/splash/a2.webp', '/splash/a3.webp', '/splash/a4.webp', '/splash/a5.webp', '/splash/b1.webp', '/splash/b2.webp', '/splash/b3.webp', '/splash/b4.webp', '/splash/b5.webp', '/splash/b6.webp', '/splash/b7.webp', '/splash/b8.webp', '/splash/b9.webp', '/splash/b10.webp', '/', '/index.html', '/styles.css', '/app.js', '/config.js', '/icon.svg', '/art.js', '/feed.js', '/people.js', '/globe.js', '/globe/globe.webp', '/globe/map.webp', '/globe/shade.webp', '/places.js', '/ui.js', '/qmeta.js', '/onboarding.js', '/emoji3d.js', '/social.js', '/report.js', '/comments.js', '/notes.js', '/wada.js', '/extras.js', '/i18n2.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(V).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('/index.html'))));
});

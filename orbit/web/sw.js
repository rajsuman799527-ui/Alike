// Offline shell: cache app files, never cache API/WebSocket traffic.
const V = 'avenly-v13', SHELL = ['/', '/index.html', '/styles.css', '/app.js', '/config.js', '/icon.svg', '/art.js', '/converge.js', '/intro.js', '/places.js', '/ui.js', '/qmeta.js', '/onboarding.js', '/emoji3d.js', '/social.js', '/report.js', '/i18n2.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(V).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('/index.html'))));
});

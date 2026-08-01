/* JamboCampus service worker — app-shell cache, offline support.
   Bump CACHE when you change cached files to force an update. */
const CACHE = 'jambo-v3';
const ASSETS = [
  '/', '/index.html', '/trips.html', '/trip.html', '/membership.html', '/refer.html',
  '/dashboard.html', '/documents.html', '/legal.html',
  '/assets/jambo.js', '/assets/ui.js', '/assets/shell.js', '/assets/signup.js',
  '/assets/app.css', '/assets/icon-192.png', '/assets/icon-512.png', '/manifest.webmanifest'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(ASSETS.map((a) => c.add(a))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Only handle same-origin GETs. Supabase RPC/reads (cross-origin, POST) always hit the network.
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  e.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached || caches.match('/index.html'));
      // stale-while-revalidate: serve cache immediately, refresh in background
      return cached || network;
    })
  );
});

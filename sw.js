/* JamboCampus service worker.
   IMPORTANT: navigations are NOT intercepted — the browser handles all page
   loads directly. This avoids the "redirected response to a navigation"
   error (ERR_FAILED) that Cloudflare's .html→clean-URL redirects trigger.
   Only static same-origin assets are cached. Bump CACHE when assets change. */
const CACHE = 'jambo-v5';
const ASSETS = [
  '/assets/jambo.js', '/assets/ui.js', '/assets/shell.js', '/assets/signup.js',
  '/assets/trip-art.js', '/assets/app.css', '/assets/icon-192.png', '/assets/icon-512.png', '/manifest.webmanifest'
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
  if (req.method !== 'GET') return;
  // Never intercept page navigations / documents — let the network handle them.
  if (req.mode === 'navigate' || req.destination === 'document') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Cache-first for static assets only.
  e.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      if (res && res.status === 200) {
        const cp = res.clone();
        caches.open(CACHE).then((c) => c.put(req, cp));
      }
      return res;
    }))
  );
});

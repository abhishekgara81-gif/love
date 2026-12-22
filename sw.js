// Service Worker for LIFE App V3.2 (Abhishek & Muskan)
// Security-first caching: NEVER caches /api/* responses or sensitive /admin pages.
const CACHE_NAME = 'abhi-muskan-life-app-v32';

const PUBLIC_APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css?v=10.0',
  './css/creative-studio.css?v=10.0',
  './js/quiz-data.js?v=10.0',
  './js/app-content-defaults.js?v=10.0',
  './js/scratch-cards.js?v=10.0',
  './js/shared-letter.js?v=10.0',
  './js/studio-storage.js?v=10.0',
  './js/studio-header.js?v=10.0',
  './js/studio-face-tracking.js?v=10.0',
  './js/collage-templates.js?v=10.0',
  './js/creative-studio.js?v=10.0',
  './js/app.js?v=10.0',
  './icon-192.png',
  './icon-512.png',
  './abhishek_signature.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        PUBLIC_APP_SHELL.map((url) =>
          fetch(url, { cache: 'no-cache' })
            .then((res) => {
              if (res && res.ok) {
                return cache.put(url, res);
              }
            })
            .catch(() => {})
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 1. NEVER cache API endpoints or admin pages; NEVER return fake 200 OK on failure
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/admin')
  ) {
    event.respondWith(
      fetch(req, { cache: 'no-store' }).catch(
        () =>
          new Response(
            JSON.stringify({ error: 'You are currently offline. Please check your internet connection.', offline: true }),
            {
              status: 503,
              headers: { 'Content-Type': 'application/json; charset=utf-8' }
            }
          )
      )
    );
    return;
  }

  // 2. Navigation requests (public shell): Network-first with offline fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return res;
        })
        .catch(() =>
          caches.match('./index.html').then((cached) => cached || caches.match('./'))
        )
    );
    return;
  }

  // 3. Static shell CSS/JS/icons: Cache-first with background refresh
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok && !url.pathname.endsWith('.mp3') && !url.pathname.endsWith('.mp4')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});

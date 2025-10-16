const SW_VERSION = 'v1.0.0';
const OFFLINE_URL = '/offline';
const STATIC_CACHE = `static-${SW_VERSION}`;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(STATIC_CACHE).then(c => c.addAll([OFFLINE_URL]))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(k => k !== STATIC_CACHE).map(k => caches.delete(k))
    );
    self.clients.claim();
  })());
});

// Helper: is navigation request?
function isNav(req) {
  return req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);

  // 1) HTML navigation: network-first → fallback
  if (isNav(request)) {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        return fresh;
      } catch {
        const cache = await caches.open(STATIC_CACHE);
        const offline = await cache.match(OFFLINE_URL);
        return offline || new Response('Offline', { status: 503 });
      }
    })());
    return;
  }

  // 2) Static assets: stale-while-revalidate
  if (
    url.pathname.startsWith('/_next/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/images/')
  ) {
    e.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = await cache.match(request);
      const net = fetch(request)
        .then(res => {
          cache.put(request, res.clone());
          return res;
        })
        .catch(() => null);
      return cached || net || fetch(request);
    })());
  }
});

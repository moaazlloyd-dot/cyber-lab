const CACHE_NAME = 'cyber-lab-shell-v4';
const PRECACHE_URLS = /* __PRECACHE_MANIFEST__ */ [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

function fetchWithTimeout(req, ms = 1800) {
  return Promise.race([
    fetch(req),
    new Promise((_, reject) => setTimeout(() => reject(new Error('NETWORK_TIMEOUT')), ms))
  ]);
}

async function precacheAppShell() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.allSettled(
    PRECACHE_URLS.map((url) =>
      cache.add(new Request(url, { cache: 'reload' })).catch(() => cache.add(url).catch(() => {}))
    )
  );
  const keys = await cache.keys();
  return keys.length;
}

async function notifyOfflineReady(count) {
  const list = await self.clients.matchAll({ type: 'window' });
  list.forEach((client) => client.postMessage({ type: 'OFFLINE_READY', count }));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheAppShell());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(async () => {
        const cache = await caches.open(CACHE_NAME);
        const keys = await cache.keys();
        await notifyOfflineReady(keys.length);
      })
  );
});

self.addEventListener('message', (event) => {
  const type = event.data?.type;
  if (type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (type === 'CACHE_NOW') {
    event.waitUntil(precacheAppShell().then((count) => notifyOfflineReady(count)));
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Cache-first for Google Fonts with clean offline fallback
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        if (self.navigator && self.navigator.onLine === false) {
          return url.origin === 'https://fonts.googleapis.com'
            ? new Response('', { status: 200, headers: { 'Content-Type': 'text/css' } })
            : new Response('', { status: 204 });
        }
        return fetchWithTimeout(req, 2000)
          .then((res) => {
            if (res && (res.status === 200 || res.type === 'opaque')) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() =>
            url.origin === 'https://fonts.googleapis.com'
              ? new Response('', { status: 200, headers: { 'Content-Type': 'text/css' } })
              : new Response('', { status: 204 })
          );
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (
    url.pathname === '/sw.js' ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/@') ||
    url.pathname.includes('hot-update')
  ) {
    return;
  }

  const acceptHeader = req.headers.get('accept') || '';
  if (req.mode === 'navigate' || acceptHeader.includes('text/html')) {
    event.respondWith(
      (async () => {
        const cachedShell =
          (await caches.match('/index.html', { ignoreSearch: true })) ||
          (await caches.match('/', { ignoreSearch: true }));

        // Instant open when device is offline (0ms delay)
        if (self.navigator && self.navigator.onLine === false && cachedShell) {
          return cachedShell;
        }

        try {
          const res = await fetchWithTimeout(req, 1800);
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put('/index.html', copy)).catch(() => {});
          }
          return res;
        } catch {
          return cachedShell || Response.error();
        }
      })()
    );
    return;
  }

  // Immutable hashed assets: cache-first
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // Icons, manifest, and static files: instant when offline, network-updated when online
  event.respondWith(
    (async () => {
      const cached = await caches.match(req, { ignoreSearch: true });
      if (self.navigator && self.navigator.onLine === false && cached) {
        return cached;
      }
      try {
        const res = await fetchWithTimeout(req, 1800);
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      } catch {
        return cached || Response.error();
      }
    })()
  );
});
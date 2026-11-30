const CACHE = 'ultimate-charades-v7';
const CORE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(CORE.map((url) => cache.add(url).catch(() => {})));

      try {
        const fontCssUrl =
          'https://api.fontshare.com/v2/css?f[]=switzer@400,500,600,700&display=swap';
        const fontCss = await fetch(fontCssUrl);
        if (fontCss.ok) {
          await cache.put(fontCssUrl, fontCss.clone());
          const css = await fontCss.text();
          const fontUrls = [...css.matchAll(/url\(([^)]+)\)/g)]
            .map((match) => match[1].replace(/["']/g, '').trim())
            .map((url) => (url.startsWith('//') ? `https:${url}` : url))
            .filter((url) => url.startsWith('http'));
          await Promise.all(fontUrls.map((url) => cache.add(url).catch(() => {})));
        }
      } catch {}

      try {
        const response = await fetch('/');
        const html = await response.text();
        const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(
          (match) => match[1],
        );
        await Promise.all(assets.map((url) => cache.add(url).catch(() => {})));
      } catch {}

      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));

      const cache = await caches.open(CACHE);
      try {
        // Drop the previous build's hashed assets so the cache cannot grow forever.
        const response = await fetch('/index.html', { cache: 'no-store' });
        if (response.ok) {
          const html = await response.text();
          const live = new Set(
            [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1]),
          );
          const requests = await cache.keys();
          await Promise.all(
            requests.map((request) => {
              const url = new URL(request.url);
              if (
                url.origin === self.location.origin &&
                url.pathname.startsWith('/assets/') &&
                !live.has(url.pathname)
              ) {
                return cache.delete(request);
              }
              return undefined;
            }),
          );
        }
      } catch {}

      await self.clients.claim();
    })(),
  );
});

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) {
    fetch(request)
      .then((response) => {
        if (response && (response.ok || response.type === 'opaque')) {
          cache.put(request, response.clone()).catch(() => {});
        }
      })
      .catch(() => {});
    return cached;
  }

  try {
    const response = await fetch(request);
    if (response && (response.ok || response.type === 'opaque')) {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    return Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          const cache = await caches.open(CACHE);
          cache.put('/index.html', response.clone()).catch(() => {});
          return response;
        } catch {
          return (
            (await caches.match('/index.html')) ||
            (await caches.match('/')) ||
            Response.error()
          );
        }
      })(),
    );
    return;
  }

  const isFont =
    url.hostname === 'api.fontshare.com' || url.hostname === 'cdn.fontshare.com';
  if (url.origin !== self.location.origin && !isFont) return;

  event.respondWith(cacheFirst(request));
});

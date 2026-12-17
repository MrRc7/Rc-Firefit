
const V = 'firefit-v1';

const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(V)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== V)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const sameOrigin =
    new URL(request.url).origin === self.location.origin;

  event.respondWith(
    caches.match(request, { ignoreSearch: true })
      .then(cached => {
        if (cached && !sameOrigin) return cached;

        const network = fetch(request)
          .then(response => {
            if (response && (response.ok || response.type === 'opaque')) {
              caches.open(V).then(cache =>
                cache.put(request, response.clone())
              );
            }
            return response;
          })
          .catch(() =>
            cached || caches.match('./index.html')
          );

        return cached || network;
      })
  );
});


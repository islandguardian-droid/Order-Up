const APP_VERSION = 'v2.2.2';
const CACHE_NAME = 'order-up-v2.2.2';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './sfx.js',
  './kitchen_grid.js',
  './market.js',
  './chores.js',
  './stacker.js',
  './engine.js',
  './cuisines/american.js',
  './cuisines/mexican.js',
  './cuisines/italian.js',
  './cuisines/pizza.js',
  './cuisines/japanese.js',
  './cuisines/icecream.js',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function isCoreRequest(url) {
  const path = url.pathname;
  return (
    path.endsWith('/') ||
    path.endsWith('/index.html') ||
    path.endsWith('/styles.css') ||
    path.endsWith('/sfx.js') ||
    path.endsWith('/kitchen_grid.js') ||
    path.endsWith('/market.js') ||
    path.endsWith('/chores.js') ||
    path.endsWith('/stacker.js') ||
    path.endsWith('/engine.js') ||
    path.includes('/cuisines/') ||
    path.endsWith('/manifest.json') ||
    path.endsWith('/icon.svg')
  );
}

function isLazyAssetRequest(url) {
  const path = url.pathname;
  return (
    path.includes('/assets/dishes/') ||
    path.includes('/assets/ingredients/') ||
    path.includes('/assets/backdrops/')
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for core app shell & modular cuisine files so updates arrive promptly while working offline
  if (request.mode === 'navigate' || isCoreRequest(url)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Lazy cache-on-fetch for custom art under ./assets/dishes/*, ./assets/ingredients/*, and ./assets/backdrops/*
  if (isLazyAssetRequest(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
    return;
  }

  // Default: network falling back to cache for any other same-origin static files
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});

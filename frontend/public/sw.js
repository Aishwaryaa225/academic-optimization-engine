const CACHE_NAME = 'academic-engine-v1';
const urlsToCache = [
  '/',
  '/courses',
  '/attendance',
  '/faculty',
  '/rooms',
  '/schedule',
  '/notifications',
  '/static/js/bundle.js',
  '/static/css/main.css'
];

const installEvent = () => {
  self.skipWaiting();
  self.clients.claim();
};

const activateEvent = (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
};

const fetchEvent = (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      if (response) {
        return response;
      }
      return fetch(event.request).then((fetchResponse) => {
        if (fetchResponse.status === 200) {
          const responseClone = fetchResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return fetchResponse;
      });
    })
  );
};

self.addEventListener('install', installEvent);
self.addEventListener('activate', activateEvent);
self.addEventListener('fetch', fetchEvent);

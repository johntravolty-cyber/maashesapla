self.addEventListener('install', (event) => {
  console.log('[Service Worker] Kuruldu');
});

self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});

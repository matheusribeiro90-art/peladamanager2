// O Chrome exige um evento "fetch" para reconhecer o app como instalável e seguro
self.addEventListener('fetch', function(event) {
  // Apenas deixa a internet funcionar normalmente
  event.respondWith(fetch(event.request));
});

self.addEventListener('install', function(e) {
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  return self.clients.claim();
});
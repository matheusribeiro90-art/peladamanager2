// Instalação rápida
self.addEventListener('install', (e) => {
    self.skipWaiting();
  });
  
  // Ativação imediata
  self.addEventListener('activate', (e) => {
    return self.clients.claim();
  });
  
  // Interceptador de rede (exigência do Android)
  self.addEventListener('fetch', (e) => {
    // Não bloqueia nada, deixa a app funcionar online normalmente
  });
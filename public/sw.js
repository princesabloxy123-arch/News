// Emergency Kill-Switch & Cache Cleaner for Portal News AP
// Immediately unregisters any active service worker and purges all old caches
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(cacheNames.map((name) => caches.delete(name)));
      })
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then((clients) => {
        clients.forEach((client) => {
          if (client.navigate) {
            client.navigate(client.url);
          }
        });
      })
  );
});

// Pass-through all fetch requests cleanly to the network
self.addEventListener('fetch', (event) => {
  // Do not intercept - allow the browser to fetch everything natively
});

// La web ya no usa service worker (antes: avisos push y caché). Los navegadores que tenían
// instalado el anterior descargan este, que borra la caché y se desinstala solo.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((nombres) => Promise.all(nombres.map((n) => caches.delete(n))))
      .then(() => self.registration.unregister())
  );
});

/* ===========================================================
 * sw.js — Legacy Cache Cleanup & Self-Unregister Worker
 * Purges old 2024 Hux/BY caches for returning visitors and
 * unregisters cleanly so GitHub Pages CDN caching runs natively.
 * =========================================================== */

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) { return caches.delete(key); }));
      })
      .then(function () {
        return self.registration.unregister();
      })
  );
});

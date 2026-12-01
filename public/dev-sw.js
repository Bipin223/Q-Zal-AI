/*
 * Stale service-worker cleanup for this origin.
 *
 * Q-Zal AI does not use a service worker. An older project previously running
 * at localhost:5173 registered /dev-sw.js?dev-sw, and that worker can still
 * serve its cached pages even after this project starts. This file replaces
 * that worker, unregisters it, clears this origin's Cache Storage, and reloads
 * any open windows so they fetch Q-Zal AI from the dev server instead.
 */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      await self.registration.unregister();
    } catch {
      // The registration may already be gone; continue with cache cleanup.
    }

    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    } catch {
      // Cache Storage may be unavailable; the reload below still helps.
    }

    try {
      const windows = await self.clients.matchAll({ type: 'window' });
      await Promise.all(windows.map((client) => client.navigate(client.url).catch(() => {})));
    } catch {
      // No controlled windows to reload.
    }
  })());
});

/* FE Volt service worker: app files are fetched fresh when online and served from cache when offline.
   Bump VERSION on every release so old caches are cleared. */
const VERSION = 'fevolt-2026-12-21f';
const APP = ['./', 'index.html', 'config.js', 'core.js', 'units1.js', 'units2.js', 'units3.js', 'units4.js', 'roasts.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'vendor/supabase.js', 'vendor/591.supabase.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) { // network first, cache fallback
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return r; }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
  } else if (/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(url.host)) { // libraries and fonts: cache first
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => { const copy = n.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return n; })));
  } // everything else (the sync API) goes straight to the network
});
// Study reminders sent by .github/remind.js (iOS shows them only for the Home Screen app).
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const badge = self.navigator && self.navigator.setAppBadge ? self.navigator.setAppBadge(1).catch(() => {}) : null;
  e.waitUntil(Promise.all([self.registration.showNotification(d.title || 'FE Volt', { body: d.body || 'Time for a lesson.', icon: 'icons/icon-192.png', tag: d.tag || 'fevolt-reminder', data: { url: d.url || './' } }), badge]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if ('focus' in c) return c.focus(); return self.clients.openWindow((e.notification.data && e.notification.data.url) || './'); }));
});

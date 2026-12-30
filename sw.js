// Offline-Betrieb: sofort aus dem Speicher antworten, im Hintergrund auffrischen.
// Eine neue Fassung der App erscheint dadurch beim nächsten Öffnen.
const CACHE = 'flip7-v1';
const DATEIEN = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN.map(d => new Request(d, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('flip7-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const ziel = r.mode === 'navigate' ? self.registration.scope : r.url;
  const netz = fetch(ziel, {cache: 'no-cache'}).then(async a => {
    if (a.ok && !a.redirected) await (await caches.open(CACHE)).put(ziel, a.clone());
    return a;
  });
  e.waitUntil(netz.catch(() => {}));
  e.respondWith(caches.match(ziel).then(t => t || netz));
});

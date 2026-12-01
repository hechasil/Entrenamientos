// Mis Entrenos: funciona sin internet. Sube el número de versión cuando cambies archivos.
const CACHE = 'misentrenos-v2';
const IMG_CACHE = 'misentrenos-img';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  // Solo borra cachés viejos de esta app (Finanzas vive en el mismo dominio)
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('misentrenos-') && k !== CACHE && k !== IMG_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // Fotos de ejercicios: se guardan la primera vez que las ves y luego funcionan sin internet
  if (u.hostname === 'raw.githubusercontent.com' && u.pathname.startsWith('/yuhonas/free-exercise-db/')) {
    e.respondWith(caches.open(IMG_CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});

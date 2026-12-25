/* Mi Auto — funcionamiento sin conexión.
   Con señal siempre trae la versión nueva; sin señal usa la copia guardada.
   Las llamadas a Google Sheets no se tocan. */
const PREFIJO = 'miauto-';
const CACHE = PREFIJO + 'v1';
const ARCHIVOS = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Borra solo las cachés antiguas de esta app: las demás apps comparten el mismo dominio
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIJO) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  const clave = req.mode === 'navigate' ? self.registration.scope : req;
  e.respondWith(caches.open(CACHE).then(c => fetch(req).then(res => {
    if (res.ok) e.waitUntil(c.put(clave, res.clone()));
    return res;
  }).catch(() => c.match(clave, { ignoreSearch: true }).then(r => r || Response.error()))));
});

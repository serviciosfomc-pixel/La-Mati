/* POS La Mati · service worker
   Objetivo: que el POS ABRA aunque no haya internet. Los datos y pedidos NO pasan por aquí
   (viajan por la API de Supabase, que nunca se guarda en caché). */
const VERSION = 'pos-v1';
const SHELL = ['/pos/', '/pos/manifest.webmanifest', '/pos/icon-192.png', '/pos/icon-512.png', '/pos/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/pos')) return;   // todo lo demás (Supabase, la web) va directo a internet
  // Primero la red (así siempre carga la versión nueva); si no hay internet, la copia guardada.
  e.respondWith(fetch(r).then(res => { if (res.ok) { const copia = res.clone(); caches.open(VERSION).then(c => c.put(r, copia)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || caches.match('/pos/'))));
});

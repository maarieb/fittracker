// Permet d'ouvrir FitTracker sans réseau.
// Avec du réseau, on prend toujours la version en ligne ; sinon, la dernière copie reçue.
// Ce fichier ne touche jamais aux saisies, qui sont dans le localStorage.
const CACHE = 'fittracker-pages';
const FICHIERS = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(rep => {
      if (rep.ok) {
        const copie = rep.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copie)));
      }
      return rep;
    }).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(rep => rep || Response.error()))
  );
});

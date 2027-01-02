/* Survivor Game — service worker (PWA).
   Indispensable pour que Chrome propose « Installer l'application » /
   « Créer un raccourci » : manifest valide + service worker avec un
   gestionnaire fetch + icônes 192/512, le tout en HTTPS (GitHub Pages).

   Stratégie v5 : le CODE (html, js, css, manifest) est toujours chargé
   depuis le réseau d'abord — sinon, après une mise à jour du site, le
   service worker resservait l'ancien jeu depuis son cache (bug constaté
   après la fusion de la PR #3 : les nouveaux héros restaient invisibles
   pour les joueurs ayant déjà visité le site). Les images, polices et
   sons restent en cache d'abord, revalidés en arrière-plan (hors ligne).
   v5 : portraits envoyés (dossier portraits/), re-precache après la PR #5. */
const CACHE = 'survivor-v5';

const CORE = [
  './',
  'index.html',
  'game.js',
  'style.css',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isCode = /\.(?:js|css|json)$/.test(url.pathname);

  // Navigations et code : réseau d'abord, repli sur le cache (hors ligne).
  // Une mise à jour du site est donc visible dès le premier chargement.
  if (request.mode === 'navigate' || isCode) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            const key = request.mode === 'navigate' ? 'index.html' : request;
            caches.open(CACHE).then((cache) => cache.put(key, copy));
          }
          return response;
        })
        .catch(() => caches.match(request, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html'))),
    );
    return;
  }

  // Assets (polices, sprites, sons) : cache d'abord,
  // revalidation en arrière-plan pour les mises à jour suivantes.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});

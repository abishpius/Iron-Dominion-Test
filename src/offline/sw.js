// The build fills in the version and the list of files.
const PREFIX = 'iron-dominion-';
const CACHE = PREFIX + '__VERSION__';
const FILES = ['__FILES__'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll([new Request('./', { cache: 'reload' }), ...FILES]))
  );
});

// Runs once no page uses the previous version, so nobody loses files in the middle of a game.
// Other games on the same address have caches of their own, which are left alone.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key)))
    )
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  if (request.mode === 'navigate') {
    // The newest version when online, the saved one when offline or on a very slow connection
    event.respondWith(
      fetch(request.url, { cache: 'no-cache', signal: AbortSignal.timeout(4000) }).catch(async () => {
        const saved = await (await caches.open(CACHE)).match('./');
        return saved || Response.error();
      })
    );
    return;
  }
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((saved) => saved || fetch(request)));
});

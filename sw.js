// При обновлении файлов приложения увеличьте номер версии кеша.
const prefix = '1c-practicum:' + self.registration.scope + ':';
const cacheName = prefix + '3';
const files = [
  './', './index.html', './style.css', './app.js', './curriculum.js',
  './sources.js', './manifest.webmanifest', './icon.svg',
  './apple-touch-icon.png', './icon-192.png', './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(files.map(path => new Request(path, { cache: 'reload' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const url = new URL(request.url);
    const root = new URL(self.registration.scope);
    const isHome = request.mode === 'navigate' &&
      (url.pathname === root.pathname || url.pathname === root.pathname + 'index.html');
    const cached = await cache.match(isHome ? './index.html' : request);
    return cached || fetch(request);
  })());
});

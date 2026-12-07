const cacheName = 'terangkas-shell-v2';
const shell = ['/', '/app.js', '/app.css', '/cash.js', '/logo.png', '/icon.png', '/icon-large.png', '/manifest.webmanifest'];
self.addEventListener('install', event => event.waitUntil(
  caches.open(cacheName).then(cache => cache.addAll(shell)).then(() => self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('terangkas-shell-') && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('/')));
  } else if (shell.includes(url.pathname)) {
    event.respondWith(caches.match(event.request).then(match => match || fetch(event.request)));
  }
});

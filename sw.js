// Opens the workshop from the copy that offline.js saved on the device: the newest complete one.
// It does no saving itself. The browser starts a changed worker only in a quiet moment, and the workshop draws all the time.
// The first online version (28 December 2026) finds its update by reading the next line. Keep it: VERSION = 'files'
const OURS = 'loader-workshop-', HOME = new URL('./', self.location).href;

async function saved(file) {
  for (const name of (await caches.keys()).filter(n => n.startsWith(OURS)).reverse()) {
    const cache = await caches.open(name); if (await cache.match('complete')) return cache.match(file);
  }
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0]; if (e.request.method !== 'GET' || !url.startsWith(HOME) || e.request.headers.has('x-save')) return;
  e.respondWith(saved(url.slice(HOME.length) || 'index.html').then(file => file || fetch(e.request)));
});

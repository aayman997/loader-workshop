// Keeps the whole workshop on the device. tools/web.mjs fills in the list and the version.
const VERSION = '05d14cfdbab8', FILES = ["assets/index-CDqC83M0.js","assets/index-DxdkjLB9.css","icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest","offline.js","vendor/GLTFLoader.js","vendor/SkeletonUtils.js","vendor/three.r128.min.js"];
// Other sites of the same GitHub account share this address, so touch only our own caches.
const OURS = 'loader-workshop-', CACHE = OURS + VERSION, HOME = new URL('./', self.location).href;

// All files or nothing: when one fails, this version is dropped and the saved one stays in use.
// 'no-cache' asks the server whether a file changed, so files the page has just loaded are not downloaded twice.
self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), saved = async () => (await cache.keys()).length;
  if (await saved() < FILES.length) try { await cache.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))); }
  catch (error) { if (!await saved()) await caches.delete(CACHE); throw error; }
  await self.skipWaiting(); // an open page has already loaded all it needs
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith(OURS) && name !== CACHE) await caches.delete(name);
})()));

self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0]; if (e.request.method !== 'GET' || !url.startsWith(HOME)) return;
  const file = url.slice(HOME.length) || 'index.html'; if (!FILES.includes(file)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(file)).then(saved => saved || fetch(e.request)));
});

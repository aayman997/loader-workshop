// Saves the whole workshop on the device, once it is open, and looks for a new version on every visit. Needs https.
// Not on localhost: a build on this PC must never show the version before it.
const OURS = 'loader-workshop-'; // other sites of the same GitHub account share this address: touch only our own caches

const say = text => {
  const box = document.createElement('div'); box.id = 'saved'; box.setAttribute('role', 'status'); box.textContent = text;
  box.style.cssText = 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:900;max-width:88vw;padding:10px 16px;border-radius:10px;background:#171b20;color:#e8ebee;font:600 14px system-ui,Tahoma,sans-serif;text-align:center;direction:rtl;box-shadow:0 4px 16px #0008;pointer-events:none';
  document.body.append(box); setTimeout(() => box.remove(), 7000);
};
const sum = async data => [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].map(b => b.toString(16).padStart(2, '0')).join('');

/** Saves the version that is online, unless it is here already. All files or nothing: until 'complete' is there, the worker keeps using the copy before it. */
async function save() {
  const { version, files } = await (await fetch('./files.json', { cache: 'no-store' })).json();
  const name = OURS + version, cache = await caches.open(name), others = (await caches.keys()).filter(n => n.startsWith(OURS) && n !== name);
  const fresh = !await cache.match('complete');
  if (fresh) try {
    for (const [file, expected] of Object.entries(files)) {
      // 'no-cache' asks only whether the file changed, so what the page has just loaded is not downloaded twice. 'x-save' gets past our own worker.
      const answer = await fetch(file, { cache: 'no-cache', headers: { 'x-save': '1' } }), copy = answer.clone();
      if (!answer.ok || await sum(await answer.arrayBuffer()) !== expected) throw new Error(file + ' does not belong to version ' + version);
      await cache.put(file, copy);
    }
    await cache.put('complete', new Response(version));
  } catch (error) { await caches.delete(name); throw error; }
  for (const n of others) await caches.delete(n);
  return fresh && others.length > 0;
}
async function start() {
  const first = !await navigator.serviceWorker.getRegistration();
  const update = await (navigator.locks ? navigator.locks.request(OURS, save) : save()); // two open tabs take turns
  if (first) { await navigator.serviceWorker.register('./sw.js'); await navigator.serviceWorker.ready; say('الورشة اتحفظت على جهازك، وتقدر تفتحها من غير إنترنت'); }
  else if (update) say('نزلت نسخة جديدة من الورشة، وهتظهر المرة الجاية');
}
if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
  const timer = setInterval(() => { if (!document.getElementById('boot')) { clearInterval(timer); start().catch(e => console.info('No new version was saved. Without internet that is normal.', e)); } }, 500);
}

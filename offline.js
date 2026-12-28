// Starts the worker that saves the workshop on the device, once the workshop is open. Needs https.
// Not on localhost: a build on this PC must never show the version before it.
if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
  const say = text => {
    const box = document.createElement('div'); box.id = 'saved'; box.setAttribute('role', 'status'); box.textContent = text;
    box.style.cssText = 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:900;max-width:88vw;padding:10px 16px;border-radius:10px;background:#171b20;color:#e8ebee;font:600 14px system-ui,Tahoma,sans-serif;text-align:center;direction:rtl;box-shadow:0 4px 16px #0008;pointer-events:none';
    document.body.append(box); setTimeout(() => box.remove(), 7000);
  };
  const start = async () => {
    const before = !!navigator.serviceWorker.controller;
    // Reads the version that is online and registers it under its own address. The browser's own check for a new worker,
    // and update(), wait for a quiet moment that never comes: the workshop draws all the time.
    const online = /VERSION = '(\w+)'/.exec(await (await fetch('./sw.js', { cache: 'no-store' })).text());
    const reg = await navigator.serviceWorker.register('./sw.js?v=' + online[1]);
    const watch = worker => worker && worker.addEventListener('statechange', () => {
      if (worker.state === 'activated') say(before ? 'نزلت نسخة جديدة من الورشة، وهتظهر المرة الجاية' : 'الورشة اتحفظت على جهازك، وتقدر تفتحها من غير إنترنت');
    });
    watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing));
  };
  const timer = setInterval(() => { if (!document.getElementById('boot')) { clearInterval(timer); start().catch(e => console.info('No new version was saved. Without internet that is normal.', e)); } }, 500);
}

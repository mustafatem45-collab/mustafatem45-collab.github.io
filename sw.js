// Uygulama internetsiz de açılsın diye dosyaları telefonda saklar. İnternet varsa önce yenisine bakar.
const AD = 'egitim-84af196ac6', DOSYA = ["./", "icerik.js", "hangisi.js", "alan.js", "alansoru.js", "oyun.js", "cizim.js", "uygulama.js", "site.webmanifest", "simge-180.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(DOSYA.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('egitim-') && x !== AD && x !== 'egitim-yazi').map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    return e.respondWith(caches.open('egitim-yazi').then(async c => await c.match(r) || fetch(r).then(y => { if (y.ok || y.type === 'opaque') c.put(r, y.clone()); return y; })));
  if (u.origin !== location.origin) return;
  const sakli = () => caches.open(AD).then(c => c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true }));
  e.respondWith((async () => {
    const ag = fetch(r.mode === 'navigate' ? r.url : r, { cache: 'no-cache' });
    const bekle = new Promise(t => setTimeout(t, 4000));
    try { const y = await Promise.race([ag, bekle]); if (y && y.ok) return y; } catch (x) {}
    return await sakli() || ag;
  })());
});

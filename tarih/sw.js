// Eski Sosyal kartlar uygulamasının sakladığı dosyaları temizler ve kendini kaldırır.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tarih-')).map(x => caches.delete(x)))).then(() => self.registration.unregister())));

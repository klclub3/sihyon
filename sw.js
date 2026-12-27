// 인터넷이 있으면 새 파일을, 없으면 저장해 둔 파일을 보여 줍니다.
const C = 'todayegg-v11';
const FILES = ['./', 'css/style.css', 'js/pics.js', 'js/say.js', 'js/questions.js', 'js/quest.js', 'js/art.js', 'js/clean.js', 'js/sound.js', 'js/app.js', ...[1, 2, 3, 4, 5, 6].map(g => `js/bank/g${g}.js`), 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

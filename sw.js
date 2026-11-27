// 離線快取：更新網站內容時，把 VERSION 的數字加 1，學生打開後就會自動換成新版
const VERSION = 'eggyolk-v4';
const FILES = ['./', 'index.html', 'manifest.webmanifest',
  'chiron400.woff2', 'chiron700.woff2', 'chiron900.woff2', 'noto500.woff2',
  'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const isPage = e.request.mode === 'navigate';
  e.respondWith(
    isPage
      ? fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return r; })
          .catch(() => caches.match('index.html'))
      : caches.match(e.request).then(hit => hit || fetch(e.request))
  );
});

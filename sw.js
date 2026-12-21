const CACHE_NAME = 'gastos-casal-v2';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const guardar = (res) => { const copia = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copia)); return res; };
  if (url.origin === location.origin) {
    // arquivos do app: tenta a rede primeiro, cai no cache se estiver offline
    e.respondWith(fetch(req).then(guardar).catch(() => caches.match(req)));
  } else if (url.hostname === 'www.gstatic.com') {
    // bibliotecas do Firebase: cache primeiro, para abrir offline
    e.respondWith(caches.match(req).then((c) => c || fetch(req).then(guardar)));
  }
});

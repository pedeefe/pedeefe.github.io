// Pedeefe: guarda la página en el celular para que abra rápido y funcione sin internet.
// Los PDF nunca pasan por aquí: solo se guardan los archivos de la propia página.
const CACHE = 'pedeefe-v17';
const PAGES = ['./', 'index.html', 'juntar.html', 'organizar.html', 'separar.html', 'editar.html',
  'foto-a-pdf.html', 'pdf-a-jpg.html', 'numerar.html', 'contrasena.html', 'formulario.html', 'texto.html', 'word-a-pdf.html', 'pdf-a-word.html', 'pdf-a-excel.html', 'pdf-a-pdfa.html',
  'en/', 'style.css?v=7', 'vidrio.css?v=6', 'common.js?v=3', 'app.js?v=6', 'portada.css?v=3', 'portada.js?v=2', 'favicon.svg?v=3', 'icons/icon-192.png', 'manifest.webmanifest'];
const CDN = /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PAGES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  if (!same && !CDN.test(req.url)) return; // contador de visitas y demás: directo a internet
  if (same) {
    // Primero internet (para tener siempre lo más nuevo); si no hay señal, la copia guardada.
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(r => r || caches.match('index.html'))));
  } else {
    // Librerías con versión fija: la copia guardada sirve siempre.
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    })));
  }
});

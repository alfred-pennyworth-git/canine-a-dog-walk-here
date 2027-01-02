// Keeps the app, its rules and the Bass Coast map usable with no signal. Every file is served from this site.
const CACHE = 'dogwalk-0.16.19';
const APP = ['./', 'index.html', 'style.css', 'rules.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'data/places.json', 'data/tides.json', 'data/mangroves.json',
  'vendor/leaflet.js', 'vendor/leaflet.css', 'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css',
  'vendor/leaflet-maplibre-gl.js', 'vendor/nunito-latin-wght-normal.woff2', 'vendor/pmtiles.js', 'vendor/basemaps.js',
  'vendor/sprites/light.json', 'vendor/sprites/light.png', 'vendor/sprites/light@2x.json', 'vendor/sprites/light@2x.png',
  'vendor/sprites/dark.json', 'vendor/sprites/dark.png', 'vendor/sprites/dark@2x.json', 'vendor/sprites/dark@2x.png',
  'vendor/fonts/Noto Sans Regular/0-255.pbf', 'vendor/fonts/Noto Sans Regular/256-511.pbf', 'vendor/fonts/Noto Sans Regular/8192-8447.pbf',
  'vendor/fonts/Noto Sans Medium/0-255.pbf', 'vendor/fonts/Noto Sans Medium/256-511.pbf', 'vendor/fonts/Noto Sans Medium/8192-8447.pbf',
  'vendor/fonts/Noto Sans Italic/0-255.pbf', 'vendor/fonts/Noto Sans Italic/256-511.pbf', 'vendor/fonts/Noto Sans Italic/8192-8447.pbf'];
// The map file (about 10 MB) lives in its own cache, filled by the page, so app updates never download it again.
const MAPCACHE = 'dogwalk-map';
let mapBlob = null, mapKey = null;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== MAPCACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin === location.origin && url.pathname.endsWith('.pmtiles')) { e.respondWith(mapFile(e.request, url)); return; }
  if (url.origin === location.origin && !url.pathname.includes('/api/')) {
    // Newest version when online, so rule changes arrive; the saved copy when offline or slow.
    e.respondWith((async () => {
      const key = url.origin + url.pathname;
      const saved = async () => {
        const hit = await caches.match(key) || await caches.match(e.request, { ignoreSearch: true });
        if (!hit) return null;
        const headers = new Headers(hit.headers);
        headers.set('x-dogwalk-offline', '1');
        return new Response(hit.body, { status: hit.status, statusText: hit.statusText, headers });
      };
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000); // only the wait for the server to answer
      try {
        const res = await fetch(url.href, { cache: 'no-cache', signal: ctrl.signal });
        clearTimeout(timer);
        if (res.ok && fits(url.pathname, res.headers.get('content-type') || '')) {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)));
          return res;
        }
        return (await saved()) || res;
      } catch (err) {
        clearTimeout(timer);
        return (await saved()) || Response.error();
      }
    })());
  }
});

// A Wi-Fi login page answering 200 for app.js must not replace the real file.
function fits(path, type) {
  const ext = (path.match(/\.([a-z]+)$/) || [, 'html'])[1];
  const want = { html: 'html', js: 'javascript', css: 'css', json: 'json', svg: 'svg', png: 'png', webmanifest: 'manifest', woff2: 'font' }[ext];
  return !want || type.includes(want);
}

// The map library asks for small byte ranges of the map file. Answer them from the saved copy when there is one.
async function mapFile(req, url) {
  const key = url.origin + url.pathname;
  if (mapKey !== key) {
    const hit = await (await caches.open(MAPCACHE)).match(key);
    if (!hit) return fetch(req);
    mapBlob = await hit.blob(); mapKey = key;
  }
  const size = mapBlob.size, m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m) return new Response(mapBlob, { headers: { 'content-type': 'application/octet-stream', 'content-length': String(size), 'accept-ranges': 'bytes' } });
  const start = +m[1], end = Math.min(m[2] ? +m[2] : size - 1, size - 1);
  if (start >= size || end < start) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
  return new Response(mapBlob.slice(start, end + 1), { status: 206, headers: {
    'content-type': 'application/octet-stream', 'content-length': String(end - start + 1),
    'content-range': `bytes ${start}-${end}/${size}`, 'accept-ranges': 'bytes' } });
}

// Alerts for saved places (sent by the server; see worker.js). Tapping one opens that place.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch {}
  e.waitUntil(self.registration.showNotification(d.title || 'Canine a Dog Walk Here?', {
    body: d.body || '', icon: 'icon-192.png', tag: d.tag || 'dogwalk', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil((async () => {
    for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) {
      if (new URL(c.url).origin === location.origin) { await c.focus(); return c.navigate(url).catch(() => {}); }
    }
    return self.clients.openWindow(url);
  })());
});

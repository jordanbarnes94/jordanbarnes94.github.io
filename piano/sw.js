/* Piano — offline app shell.
   Scoped to /piano/ only (sits in that directory), so it never
   touches the rest of the site. The shell is the HTML page, its icons and
   the piano samples. Bump CACHE to push
   a new version to devices that have the old one cached. */
const CACHE = 'piano-v3';
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png',
  './samples/CREDITS.txt',
  // piano recordings, one every 3 semitones; must match the files in samples/ exactly
  './samples/A0.mp3', './samples/A1.mp3', './samples/A2.mp3', './samples/A3.mp3',
  './samples/A4.mp3', './samples/A5.mp3', './samples/A6.mp3', './samples/A7.mp3',
  './samples/C1.mp3', './samples/C2.mp3', './samples/C3.mp3', './samples/C4.mp3',
  './samples/C5.mp3', './samples/C6.mp3', './samples/C7.mp3', './samples/C8.mp3',
  './samples/Ds1.mp3', './samples/Ds2.mp3', './samples/Ds3.mp3', './samples/Ds4.mp3',
  './samples/Ds5.mp3', './samples/Ds6.mp3', './samples/Ds7.mp3', './samples/Fs1.mp3',
  './samples/Fs2.mp3', './samples/Fs3.mp3', './samples/Fs4.mp3', './samples/Fs5.mp3',
  './samples/Fs6.mp3', './samples/Fs7.mp3'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Stale-while-revalidate: answer instantly from cache (works offline),
   refresh the cached copy in the background when a connection exists. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(req, { ignoreSearch: true }).then(cached => {
        const network = fetch(req)
          .then(res => { if (res && res.ok) cache.put(req, res.clone()); return res; })
          .catch(() => null);
        // Navigations fall back to the cached shell when both miss (offline).
        return cached
          || network.then(res => res || (req.mode === 'navigate' ? cache.match('./index.html') : undefined));
      })
    )
  );
});

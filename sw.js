// sw.js: the service worker that makes Språkvind an installable, offline-capable app (see docs/pwa.md).
// tools/build-dist.js stamps VER (the v/<version>/ folder of this deploy) and PRECACHE (that version's js, css
// and language list) into the copy it writes to dist/. The repo copy (VER 'dev') is never registered:
// js/boot.js only registers it on the built web copy.
const VER = 'dev';
const PRECACHE = [];
const SHELL = 'sprakvind-shell', // the page itself (index.html), refreshed from the network whenever online
  STATIC = 'sprakvind-static-' + VER, // the app icons (per deploy, so a new logo shows)
  VCACHE = 'sprakvind-v-' + VER, // this deploy's versioned files (never change at their address)
  ROOT = new URL('./', self.registration ? self.registration.scope : self.location).href; // where index.html is

self.addEventListener('install', e => {
  e.waitUntil(
    (async () => {
      const v = await caches.open(VCACHE);
      await v.addAll(PRECACHE.map(f => ROOT + f));
      const sh = await caches.open(SHELL);
      const r = await fetch(ROOT, { cache: 'reload' });
      if (r.ok) await sh.put(ROOT, r);
      await self.skipWaiting();
    })()
  );
});

// a new deploy: drop the older versions' files
self.addEventListener('activate', e => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (
          (k.startsWith('sprakvind-v-') && k !== VCACHE) ||
          (k.startsWith('sprakvind-static') && k !== STATIC)
        )
          await caches.delete(k);
      await self.clients.claim();
    })()
  );
});

// the page asks for extra files to keep (the language it is using)
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type === 'cache' && Array.isArray(d.urls))
    e.waitUntil(
      caches
        .open(VCACHE)
        .then(c =>
          Promise.all(
            d.urls
              .filter(u => new URL(u, self.location).origin === self.location.origin)
              .map(u => c.match(u).then(hit => hit || c.add(u).catch(() => {})))
          )
        )
    );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // analytics, GTM, fonts: straight to the network, never cached
  // pages (/, /run, /study-hall …): network first, the saved page when offline
  if (req.mode === 'navigate') {
    e.respondWith(
      (async () => {
        try {
          const r = await fetch(req);
          if (r.ok && r.headers.get('content-type')?.includes('text/html'))
            (await caches.open(SHELL)).put(ROOT, r.clone());
          return r;
        } catch (err) {
          return (await caches.match(ROOT, { cacheName: SHELL })) || Response.error();
        }
      })()
    );
    return;
  }
  // the voiced files: js/boot.js keeps them itself, across deploys (docs/pwa.md)
  if (/\/languages\/\w+\/(voiced|sense)\//.test(url.pathname)) return;
  // versioned files and icons: from the cache when there, else the network (and keep it)
  const versioned = url.href.startsWith(ROOT + 'v/' + VER + '/');
  const fixed = url.href.startsWith(ROOT + 'icons/');
  if (!versioned && !fixed) return;
  e.respondWith(
    (async () => {
      const c = await caches.open(versioned ? VCACHE : STATIC);
      const hit = await c.match(req);
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok) c.put(req, r.clone());
      return r;
    })()
  );
});

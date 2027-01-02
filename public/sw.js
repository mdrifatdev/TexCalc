// TexCalc offline service worker (static copy shipped via public/).
//
// Why this file exists alongside scripts/generate-sw.mjs: on Vercel the
// project's build command runs `next build` directly, so the post-build
// generation step never runs there and a generated out/sw.js would not
// ship. Files in public/ are copied by `next build` itself, so this
// version always deploys. It discovers what to precache by crawling the
// exported pages at install time instead of using a build-time list.
// Local static builds overwrite out/sw.js with the precise generated
// list (scripts/generate-sw.mjs) — same registration path, same scope.
//
// Bump CACHE_NAME whenever this file's logic changes.

const CACHE_NAME = 'texcalc-offline-public-v1';
const CHUNK_SIZE = 12;

// Known category route ids (for deriving RSC payload URLs during crawl).
const CATEGORIES = new Set([
  'spinning', 'weaving', 'knitting', 'dyeing', 'garments', 'ttqc',
  'converter', 'finishing', 'printing', 'spinning-prep', 'weaving-prep', 'ie',
]);
// Static single-segment routes are named after their folder, not a param.
const STATIC_ROUTES = new Set(['knowledge', 'intro', 'smv-ops', 'cost-sheet']);

function rscCandidates(route) {
  // route: normalized path with trailing slash, e.g. /calc/sp-count/
  const segs = route.split('/').filter(Boolean);
  const urls = [`${route}index.txt`, `${route}__next._tree.txt`];
  const push = (dot, nested) => {
    urls.push(`${route}${dot}`, `${route}${nested}`);
  };
  if (segs.length === 0) {
    push('__next.__PAGE__.txt', '__next.__PAGE__.txt');
  } else if (segs[0] === 'calc' && segs.length === 2) {
    push('__next.calc.$d$id.__PAGE__.txt', '__next.calc/$d$id/__PAGE__.txt');
  } else if (segs[0] === 'category' && segs.length === 2) {
    push('__next.category.$d$id.__PAGE__.txt', '__next.category/$d$id/__PAGE__.txt');
  } else if (segs.length === 1 && STATIC_ROUTES.has(segs[0])) {
    push(`__next.${segs[0]}.__PAGE__.txt`, `__next.${segs[0]}/__PAGE__.txt`);
  } else if (segs.length === 1 && CATEGORIES.has(segs[0])) {
    push('__next.$d$category.__PAGE__.txt', '__next.$d$category/__PAGE__.txt');
  } else if (segs.length === 2) {
    push('__next.$d$category.$d$tab.__PAGE__.txt', '__next.$d$category/$d$tab/__PAGE__.txt');
  }
  return urls;
}

async function fetchAndCache(cache, url) {
  try {
    const res = await fetch(new Request(url, { cache: 'reload' }));
    if (res && res.ok) await cache.put(url, res);
    return res;
  } catch {
    return null;
  }
}

async function batched(items, fn) {
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    await Promise.all(items.slice(i, i + CHUNK_SIZE).map(fn));
  }
}

async function precacheAll(cache) {
  const origin = self.location.origin;
  const seenRoutes = new Set();
  const queue = ['/'];
  const assets = new Set(['/favicon.svg']);

  while (queue.length) {
    const batch = queue.splice(0, CHUNK_SIZE);
    const fresh = [];
    for (const route of batch) {
      if (seenRoutes.has(route)) continue;
      seenRoutes.add(route);
      fresh.push(route);
    }
    if (!fresh.length) continue;

    const results = await Promise.all(
      fresh.map(async (route) => {
        const res = await fetchAndCache(cache, origin + route);
        let html = '';
        if (res && res.ok) {
          try { html = await res.clone().text(); } catch { html = ''; }
        }
        return { route, html };
      }),
    );

    for (const { html } of results) {
      if (!html) continue;
      const re = /(?:href|src)="([^"]+)"/g;
      let m;
      while ((m = re.exec(html)) !== null) {
        const raw = m[1];
        if (!raw.startsWith('/')) continue;
        let url;
        try { url = new URL(raw, origin); } catch { continue; }
        if (url.origin !== origin) continue;
        const path = url.pathname;
        if (path.startsWith('/_next/')) {
          assets.add(path);
        } else if (!path.split('/').pop().includes('.')) {
          const route = path.endsWith('/') ? path : `${path}/`;
          if (!seenRoutes.has(route)) queue.push(route);
        }
      }
    }
  }

  // JS/CSS chunks discovered in the HTML, plus each page's RSC payloads.
  await batched(Array.from(assets), (a) => fetchAndCache(cache, origin + a));
  const rscUrls = Array.from(seenRoutes).flatMap(rscCandidates);
  await batched(rscUrls, (u) => fetchAndCache(cache, origin + u));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await precacheAll(cache);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith('texcalc-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

function navigationKey(request) {
  const url = new URL(request.url);
  let path = url.pathname;
  if (!path.endsWith('/') && !path.split('/').pop().includes('.')) path += '/';
  return path;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isNavigation = request.mode === 'navigate';
  const isImmutableAsset = url.pathname.startsWith('/_next/static/');

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      // Hashed build assets never change at a given URL: cache-first.
      if (isImmutableAsset) {
        const hit = await cache.match(request);
        if (hit) return hit;
      } else {
        // Pages & RSC payloads change per deploy: network-first, then cache.
        try {
          const response = await fetch(request);
          if (response && response.ok && response.type === 'basic') {
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        } catch {
          const lookup = isNavigation ? navigationKey(request) : request;
          const hit = await cache.match(lookup, { ignoreSearch: true });
          if (hit) return hit;
          if (isNavigation) {
            const shell = await cache.match('/');
            if (shell) return shell;
          }
          return new Response('Offline', {
            status: 503,
            statusText: 'Offline',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        }
      }

      try {
        const response = await fetch(request);
        if (response && response.ok && response.type === 'basic') {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch {
        return new Response('Offline', {
          status: 503,
          statusText: 'Offline',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
    })(),
  );
});

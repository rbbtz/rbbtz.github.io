/* Keeps the portfolio working without internet. It covers the home page and every project under it. */
const STORE = 'portfolio';
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

const saved = async (request) => {
  const store = await caches.open(STORE);
  const hit = (await store.match(request, { ignoreVary: true })) || (await store.match(request, { ignoreSearch: true, ignoreVary: true }));
  if (hit || request.mode !== 'navigate') return hit;
  // A folder and its index.html are the same page.
  const url = new URL(request.url);
  url.search = '';
  url.pathname = url.pathname.endsWith('/index.html') ? url.pathname.slice(0, -10) : `${url.pathname.replace(/\/$/, '')}/`;
  return store.match(url.href, { ignoreVary: true });
};

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || request.headers.has('range')) return;
  if (url.origin !== location.origin && !FONTS.includes(url.hostname)) return;
  // The network always goes first, so a visitor online never sees an old copy.
  // The saved copy steps in when there is no connection, or after six seconds of a bad one.
  e.respondWith((async () => {
    const online = fetch(request);
    const copy = async () => (await saved(request)) || online;
    const wait = new Promise((r) => setTimeout(r, 6000));
    try {
      const first = await Promise.race([online, wait.then(copy)]);
      return first;
    } catch {
      return (await saved(request)) || Response.error();
    }
  })());
});

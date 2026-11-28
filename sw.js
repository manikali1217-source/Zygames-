/* Images badlein (same naam se) to V badha dein */
const V = 'ws-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('admin.html')) return;
  const image = /\.(png|jpe?g|webp|gif|svg)$/i.test(u.pathname);
  const appFile = r.mode === 'navigate' || /(wallet\.js|games\.js)$/.test(u.pathname);
  if (!image && !appFile) return;               /* game ki baaki files ko chhodo */
  e.respondWith(caches.open(V).then(async c => {
    const save = res => { if (res.ok) c.put(r, res.clone()); return res; };
    if (image) return (await c.match(r)) || fetch(r).then(save);
    try { return save(await fetch(r)); }         /* app file: pehle network, na mile to cache */
    catch (err) { const hit = await c.match(r); if (hit) return hit; throw err; }
  }));
});
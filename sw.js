// Guarda la app en el celular para que abra sin internet.
// Abre siempre la copia guardada y baja la nueva por detrás: los cambios se ven la próxima vez que se abre.
const CACHE = 'casa-kinor';
const ARCHIVOS = ['./', 'manifest.json', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
const LETRAS = 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&family=Yeseva+One&display=swap';

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })));
  try {   // si fallan las letras, la app anda igual
    await c.add(LETRAS);
    const css = await (await c.match(LETRAS)).text();
    await c.addAll([...new Set(css.match(/https:[^)]+/g))]);
  } catch {}
  self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil(clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const abrir = e.request.mode === 'navigate';
  const pedido = abrir ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const copia = await c.match(pedido);
    const propio = new URL(e.request.url).origin === location.origin;
    if (copia && !propio) return copia;
    const red = fetch(pedido, propio ? { cache: 'no-cache' } : {}).then(async r => {
      if (r.ok) await c.put(pedido, r.clone());
      return r;
    });
    if (!copia) return red;
    e.waitUntil(red.catch(() => {}));
    return copia;
  })());
});

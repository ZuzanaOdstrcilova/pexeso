// Hraní bez internetu. S připojením se vždy bere nová verze ze sítě, uložená kopie slouží jen jako záloha.
importScripts("words.js");   // TOPICS: ke každému tématu patří obrázek img/<id>.webp
const CACHE = "pexeso";
const key = url => { const u = new URL(url, location); return u.origin + u.pathname; };   // bez ?v=

async function save(url) {
  const response = await fetch(url, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  await (await caches.open(CACHE)).put(key(url), response);
}

self.addEventListener("install", e => e.waitUntil((async () => {
  const html = await (await fetch("./", { cache: "no-cache" })).text();
  const files = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]);
  await Promise.all(["./", ...files, ...TOPICS.map(({ id }) => `img/${id}.webp`)].map(save));
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const response = await fetch(e.request);
      if (response.ok) {
        const copy = response.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(key(e.request.url), copy)));
      }
      return response;
    } catch (error) {
      const saved = await caches.match(key(e.request.url));
      if (saved) return saved;
      throw error;
    }
  })());
});

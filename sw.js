const VERSION = "2.4.1";
const CACHE = "catlink-guard-v23";
const ASSETS = ["./", "./index.html", "./app.js?v=23", "./qr-decoder.js", "./manifest.webmanifest",
  "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/maskable-512.png", "./icons/apple-touch-icon.png"];

async function precache() {
  const cache = await caches.open(CACHE);
  await Promise.allSettled(ASSETS.map(async (asset) => {
    const response = await fetch(asset, { cache: "reload" });
    if (response.ok) await cache.put(asset, response);
  }));
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener("message", (event) => {
  if (!event.data) return;
  if (event.data.type === "SKIP_WAITING") self.skipWaiting();
  if (event.data.type === "GET_VERSION" && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ type: "VERSION", version: VERSION });
  }
});

async function cacheSuccessful(request, response) {
  if (!response.ok) return;
  const cache = await caches.open(CACHE);
  await cache.put(request, response.clone());
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(async (response) => {
      await cacheSuccessful("./index.html", response);
      return response;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  const fresh = /\.(?:js|html|webmanifest)$/.test(new URL(request.url).pathname);
  if (fresh) {
    event.respondWith(fetch(request).then(async (response) => {
      await cacheSuccessful(request, response);
      return response;
    }).catch(() => caches.match(request, { ignoreSearch: true })));
    return;
  }
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request).then(async (response) => {
    await cacheSuccessful(request, response);
    return response;
  })));
});

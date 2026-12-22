// CatLink Guard service worker — offline app shell for Android, iPhone, Windows, macOS and Linux.
const VERSION = "2.5.0"; // keep in sync with APP_VERSION in app.js
const CACHE = "catlink-guard-v23"; // bump on every release so old caches are dropped
const ASSETS = ["./", "./index.html", "./app.js", "./qr-decoder.js", "./manifest.webmanifest",
  "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/maskable-512.png", "./icons/apple-touch-icon.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== CACHE).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener("message", event => {
  if (!event.data) return;
  if (event.data.type === "SKIP_WAITING") self.skipWaiting();
  if (event.data.type === "GET_VERSION" && event.ports && event.ports[0])
    event.ports[0].postMessage({ type: "VERSION", version: VERSION });
});
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    // Fresh page when online, cached app when offline.
    event.respondWith(fetch(req, { cache: "no-store" }).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put("./index.html", copy));
      return res;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  // Code/manifest: network-first so a new release is never mixed with
  // stale cached JS (that mismatch once showed raw text keys).
  // Icons etc.: cache-first, they rarely change.
  const fresh = /\.(?:js|html|webmanifest)$/.test(new URL(req.url).pathname);
  if (fresh) {
    event.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, {ignoreSearch:true})));
    return;
  }
  event.respondWith(caches.match(req, {ignoreSearch:true}).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});

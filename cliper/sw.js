// Offline brick for ClipER: keeps this folder's own files so the app opens with no Wi-Fi.
// Network first, so a new version shows up the next time the phone is online.
const C = "bm-cliper-9";
const FILES = ["./", "index.html", "app.js", "cards-screen.js", "brand-screen.js", "logo.png", "manifest.json", "icon-180.png", "icon-192.png",
  "bricks/touch.js", "bricks/brand.js", "bricks/cards.js", "bricks/templates.js", "bricks/store.js", "bricks/media.js", "bricks/audio.js",
  "bricks/engine.js", "bricks/export.js", "bricks/splicer.js", "bricks/save.js", "bricks/keep.js"];
const ROOT = new URL("./", self.location).href;
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("bm-cliper-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = e.request.url;
  if (e.request.method !== "GET" || !u.startsWith(ROOT)) return; // only this folder; fonts and everything else go straight to the network
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match("index.html"))));
});

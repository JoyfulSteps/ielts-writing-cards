// Offline support. eb2c0eb5e4 is filled in by build_site.py, so each build refreshes the cached files.
const BUILD = "eb2c0eb5e4";
const APP_CACHE = "wcards-app-" + BUILD;
const APP_FILES = ["./", "index.html", "app.css", "app.js", "search.js", "data.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (ev) => {
  // cache: "reload" so a new build never stores an old file from the browser's HTTP cache
  ev.waitUntil(caches.open(APP_CACHE).then((c) => c.addAll(APP_FILES.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (ev) => {
  ev.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n.startsWith("wcards-app-") && n !== APP_CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (ev) => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== "GET" || url.origin !== location.origin) return;
  // Only this site's own cache: other pages on joyfulsteps.github.io keep their own (sometimes older) copies of shared files.
  ev.respondWith(caches.open(APP_CACHE).then((c) => c.match(ev.request, { ignoreSearch: true })).then((hit) => hit || fetch(ev.request)));
});

const cacheName = "meloqis-listen-v1";
const appScope = self.registration.scope;
const shell = ["./", "app.css", "app.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "../assets/icon.png"]
  .map(path => new URL(path, appScope).href);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith("meloqis-listen-") && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const navigation = request.mode === "navigate" && request.url.startsWith(appScope);
  if (!navigation && !shell.includes(request.url)) return;
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(navigation ? appScope : request)) || Response.error();
  }));
});

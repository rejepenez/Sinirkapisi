/* Her GitHub güncellemesinde sürümü artır: ksk-shell-v2, v3 … */
const CACHE = "ksk-shell-v1";
const SHELL = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("ksk-shell-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url), scope = new URL("./", self.location);
  if (req.method !== "GET" || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const file = url.pathname.slice(scope.pathname.length);
  if (!SHELL.includes("./" + file)) return;
  const page = file === "" || file === "index.html";
  const key = page ? "./index.html" : "./" + file;
  const fresh = fetch(req.url, { cache: "no-cache" }).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  const cached = () => caches.open(CACHE).then((c) => c.match(key));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(page
    ? fresh.then(async (res) => res.ok ? res : (await cached()) || res).catch(cached)
    : cached().then((hit) => hit || fresh));
});

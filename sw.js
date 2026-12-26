// Bump this together with the asset versions in index.html for each release.
const version = "1.9.10";
const scope = self.registration.scope;
const prefix = `color-game:${scope}:`;
const cacheName = prefix + version;
const home = new URL("index.html", scope).href;
const pageFiles = [
  `theme.js?v=${version}`,
  `styles.css?v=${version}`,
  `color-games.js?v=${version}`,
  `script.js?v=${version}`,
];
const files = [...pageFiles, "assets/jua-heading.woff2"];
const assets = new Set(files.map(file => new URL(file, scope).href));

async function installGame() {
  const cache = await caches.open(cacheName);
  // The page is written last. Never overwrite a complete copy of this release.
  if (await cache.match(home)) return self.skipWaiting();
  try {
    const page = await fetch(home, { cache: "no-store" });
    if (!page.ok) throw new Error("Game page unavailable");
    const html = await page.clone().text();
    if (!pageFiles.every(file => html.includes(`"${file}"`))) {
      throw new Error("Game release is not fully published");
    }
    await cache.addAll([...assets].map(url => new Request(url, { cache: "reload" })));
    await cache.put(home, page);
  } catch (error) {
    await caches.delete(cacheName);
    throw error;
  }
  // Existing games keep running. The next navigation gets the completed release.
  await self.skipWaiting();
}

self.addEventListener("install", event => event.waitUntil(installGame()));

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = "";
  url.hash = "";
  const isHome = request.mode === "navigate" && (url.href === scope || url.href === home);
  if (!isHome && !assets.has(request.url)) return;
  const key = isHome ? home : request.url;
  event.respondWith(caches.match(key, { cacheName }).then(hit => hit || fetch(request)));
});

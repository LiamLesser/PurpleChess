const CACHE_NAME = "purplechess-pwa-v3";
const APP_SHELL = [
  "./index.html",
  "./manifest.webmanifest",
  "./apple-touch-icon.png",
  "./PurpleChessLogo.png",
  "./PurpleChessWordmark.png",
  "./pwa-icons/icon-192.png",
  "./pwa-icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith("purplechess-pwa-") && cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      let response;
      try {
        response = await fetch(request);
      } catch {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) return cachedResponse;
        if (request.mode === "navigate") {
          return caches.match("./index.html").then((response) => response || Response.error());
        }
        return Response.error();
      }

      if (response.ok) {
        try {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        } catch (error) {
          console.error("Could not cache a PurpleChess resource:", error);
        }
      }
      return response;
    })()
  );
});

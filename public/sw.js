// TryLume Voice — Auto-Updating Service Worker (Zero Stale Cache Policy for iOS Safari & Mobile)
const SW_VERSION = "trylume-sw-v2";

self.addEventListener("install", () => {
  // Immediately activate the new Service Worker without waiting for old tabs to close
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Purge any legacy or outdated caches so stale HTML/JS is never served
      if (typeof caches !== "undefined") {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => key !== SW_VERSION)
            .map((key) => caches.delete(key))
        );
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (!event.data) return;
  if (event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  } else if (event.data.type === "PURGE_CACHES" && typeof caches !== "undefined") {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
    );
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never cache HTML navigation requests or the service worker script itself — always fetch fresh from network
  if (
    request.mode === "navigate" ||
    url.pathname === "/sw.js" ||
    (request.headers.get("accept") || "").includes("text/html")
  ) {
    event.respondWith(
      fetch(request, { cache: "no-store" }).catch(() => fetch(request))
    );
  }
});

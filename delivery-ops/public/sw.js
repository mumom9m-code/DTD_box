/**
 * Minimal service worker: makes the app installable and shows the last
 * loaded route shell when offline. Delivery data itself is always fetched
 * live — stale stop lists are worse than a loading spinner.
 * FCM push handling gets added here when notifications land.
 */
const SHELL = "wassel-shell-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.location.origin)) return;
  // Network-first for pages; fall back to last cached copy when offline.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req))
    );
  }
});

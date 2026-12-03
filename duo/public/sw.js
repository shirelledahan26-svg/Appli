// Minimal service worker: makes Duo installable. It caches nothing private:
// conversations and photos never go through it.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

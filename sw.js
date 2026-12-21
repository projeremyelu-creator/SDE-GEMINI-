/* Service worker : l'application s'ouvre même hors connexion (les données viennent de la copie enregistrée). */
const CACHE = "sde-gestion-v6";
const FICHIERS = ["./", "index.html", "styles.css?v=6", "app.js?v=6", "lib/supabase.js", "lib/qrcode.js", "manifest.webmanifest", "logo-sde.png", "icone-192.png", "icone-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("sde-gestion-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord (pour recevoir les mises à jour), cache en secours. Les appels à la base ne passent pas par le cache.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then((r) => { if (r.ok && r.type !== "opaque") { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copie)).catch(() => {})); } return r; })
      .catch(() => caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: req.mode === "navigate" }).then((r) => r || (req.mode === "navigate" ? c.match("index.html") : Response.error()))))
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((cs) => (cs[0] ? cs[0].focus() : self.clients.openWindow("./#anniversaires"))));
});

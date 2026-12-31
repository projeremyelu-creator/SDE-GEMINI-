/* Service worker : seuls les fichiers publics de l’interface sont disponibles hors connexion. */
const CACHE = "sde-gestion-v16.1";
const FICHIERS = ["./", "index.html", "installer.html", "styles.css?v=16.1", "app.js?v=16.1", "bible.js?v=16.1", "lib/supabase.js", "lib/qrcode.js", "manifest.webmanifest", "logo-sde.png", "alpha-12-logo-2027.png", "icone-192.png", "icone-512.png",
  "images/vallee.webp", "images/lampe.webp", "images/assemblee.webp", "images/nations.webp", "images/marche.webp", "images/sentinelle.webp", "images/sceau.webp", "images/vitamine.webp", "images/pole-ish.webp", "images/je-declare.webp"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("sde-gestion-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord (pour recevoir les mises à jour), cache en secours. Les appels à la base ne passent pas par le cache.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const publics = FICHIERS.some(f => new URL(f, self.registration.scope).href === url.href);
  const pagePublique = req.mode === "navigate" && ["./", "index.html", "installer.html"]
    .some(f => new URL(f, self.registration.scope).pathname === url.pathname);
  if (!publics && !pagePublique) return;
  e.respondWith(
    fetch(req).then((r) => { if (publics && r.ok && r.type !== "opaque") { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copie)).catch(() => {})); } return r; })
      .catch(() => caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: req.mode === "navigate" }).then((r) => r || (pagePublique ? c.match(url.pathname.endsWith("installer.html") ? "installer.html" : "index.html") : Response.error()))))
  );
});
// Notification envoyée par le serveur, application ouverte ou fermée.
self.addEventListener("push", (e) => {
  let n = {}; try { n = e.data.json(); } catch (_) { /* contenu illisible */ }
  e.waitUntil(self.registration.showNotification(n.titre || "SDE Gestion", { body: n.corps || "", icon: "icone-192.png", badge: "icone-192.png", tag: n.tag || "sde", data: { vue: /^[a-z]+$/.test(n.vue || "") ? n.vue : "accueil" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const vue = e.notification.data?.vue || "accueil";
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((cs) => (cs[0] ? cs[0].focus() : self.clients.openWindow("./#" + vue))));
});

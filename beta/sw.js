// Service worker : "réseau d'abord" pour l'app (toujours la dernière version), copie gardée pour marcher sans réseau.
// 08/11 (revue F4) : seulement les fichiers de l'appli (sous son dossier, pas les autres sites du même compte GitHub),
// seulement les réponses correctes (pas les erreurs) ; plus de cache pour des sites extérieurs (les librairies sont dans l'appli).
// 22/12 : outils/build.py le copie dans beta/ (à app.bpierrard.fr, seul beta/ est publié). Cloudflare Pages redirige /index.html vers / :
// une réponse passée par une redirection est refusée par le navigateur à l'ouverture d'une page, elle n'est donc jamais gardée.
const SHELL_CACHE = "tickets-shell-v5";
const SHELL = ["./", "./manifest.webmanifest", "./icon.svg"];

// Sans réseau : la copie de cette adresse ; pour une page …/index.html (ou avec ?…), la copie de son dossier, et l'inverse.
function fromCache(req){
  return caches.match(req).then(r => {
    if (r || req.mode !== "navigate") return r;
    const u = new URL(req.url);
    const dir = u.origin + u.pathname.replace(/index\.html$/, "");
    return caches.match(dir).then(d => d || (dir.endsWith("/") ? caches.match(dir + "index.html") : undefined));
  });
}

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL_CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== SHELL_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;   // ni les autres sites, ni les autres dépôts
  // App : RÉSEAU D'ABORD, copie seulement en secours hors ligne.
  e.respondWith(
    fetch(e.request, { cache: "no-store" })
      .then(resp => {
        if (resp && resp.ok && resp.type === "basic" && !resp.redirected) {
          const copy = resp.clone();
          caches.open(SHELL_CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() => fromCache(e.request).then(r => r || Response.error()))
  );
});

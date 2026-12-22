# Déménagement 1/6 : préparer le dossier publié

Spec : `SPEC-demenagement.md`. État, catégorie et priorité : `docs/backlog.md`.

- Taille : M · Domaine : assemblage, appli Perso sans réseau · Risque : élevé (compilation des APK, ce que l'utilisateur voit)
- Profil : Claude Code, puis agents `testeur` et `relecteur` ; modèle Opus, effort élevé
- Dépend de : « tu peux intégrer » de Benoît

## Priorité du ticket
L'APK Perso doit se rouvrir sans réseau à la nouvelle adresse, malgré la redirection de `index.html` par Cloudflare. La version navigateur (service worker) est secondaire : aucun navigateur n'est utilisé.

## À faire
1. `outils/build.py` copie `sw.js` dans `beta/sw.js` ; `--check` signale une copie différente. À la racine du nouveau site, `../sw.js` mène bien à `/sw.js` : l'enregistrement ne change pas.
2. `beta/_headers` : HTTPS obligatoire (HSTS sur `app` seulement, sans `includeSubDomains`), pas d'affichage dans le cadre d'un autre site (`frame-ancestors 'none'`), pas d'indexation (`X-Robots-Tag: noindex`).
3. `beta/404.html`, courte et sans script.
4. **Appli Perso** : relire `TkOfflineClient.java` (`isAppPage`, `fetch`, `save`, `reopenFromCopy`) avec l'adresse `https://app.bpierrard.fr/` et les réponses de Cloudflare (redirection de `/index.html`, `404.html`) ; corriger ce qui empêcherait d'enregistrer ou de rouvrir la copie. Vérifier aussi que la vérification de version (`index.html?v=…`) marche à travers la redirection.
   Secondaire, navigateur : `start_url`, liste `SHELL` et repli sans réseau de `sw.js`.
5. `apk-beta.yml` : les trois fichiers `_headers`, `404.html` **et** `sw.js` retirés du dossier `www` de l'APK Store ; `tests/t90.py` fait de même pour son imitation de l'APK.
6. `tests/t90.py` : même parcours à l'ancienne adresse (`/Tickets-/beta/`) et à la racine d'un site imité qui redirige `index.html` et applique `404.html`.
7. **Fins de ligne des librairies**, en une seule étape et dans cet ordre :
   1. créer `.gitattributes` : `beta/lib/** -text` et `beta/pdfjs/** -text` ;
   2. ressortir aussitôt de `main`, sans conversion, les 8 fichiers en CRLF sur le PC : les 4 `beta/lib/tesseract/core/*.wasm.js`, `tesseract.min.js` et `worker.min.js` (`beta/lib/tesseract/`), `pdf.min.mjs` et `pdf.worker.min.mjs` (`beta/pdfjs/`) ;
   3. vérifier sur le PC les 14 empreintes de `beta/lib/VERSIONS.txt`, et que `git status` ne montre aucun fichier de `beta/lib` ni de `beta/pdfjs` ;
   4. seulement ensuite, commiter.

   Pourquoi cet ordre : avec `-text`, git ne convertit plus les fins de ligne. Les fichiers encore en CRLF sur le PC seraient vus comme modifiés et pourraient partir dans le commit, avec des empreintes fausses (la compilation des APK les vérifie et s'arrêterait).
   `beta/lib/VERSIONS.txt` est lui aussi en CRLF sur le PC et couvert par `beta/lib/**` : le ressortir en même temps, sinon le point 3 le montrerait modifié.

## Critères d'acceptation
- [x] Sur le PC, les 14 empreintes de `beta/lib/VERSIONS.txt` sont conformes, et le commit qui ajoute `.gitattributes` ne contient aucun fichier de `beta/lib` ni de `beta/pdfjs`.
- [x] `python3 outils/build.py --check` réussit, et échoue si `beta/sw.js` diffère de `sw.js`.
- [x] **Perso, code Android** : pour `/`, `/index.html`, une redirection, une 404 et une coupure de réseau, le compte rendu du ticket dit ce que fait `TkOfflineClient` (copie enregistrée, copie servie ou rien), ligne de code à l'appui ; aucun cas n'enregistre une page qui n'est pas l'appli ni ne perd la copie existante.
- [x] **Perso, t90** (identifiant `TkOff/1`, site imité à la racine) : l'appli s'ouvre par `/`, n'enregistre aucun service worker, lit l'étiquette `build` à travers la redirection et ne recharge pas en boucle.
- [ ] Preuve finale sur le téléphone, impossible au banc (code Android) : mode avion, au ticket 5, avant la restauration.
- [x] Secondaire, navigateur (t90) : aux deux adresses, l'appli s'ouvre et se rouvre sans réseau, y compris par la `start_url` du manifeste.
- [x] L'APK Store compilé ne contient ni `_headers`, ni `404.html`, ni `sw.js` (liste du dossier `www` dans le journal de compilation).
- [x] Banc complet sans échec ; ancienne adresse vérifiée en ligne après l'envoi.

## Hors périmètre
Adresse de l'APK Perso (ticket 4), création du site (ticket 3), nom « Tickets β » du manifeste, contenu de la CSP de la page.

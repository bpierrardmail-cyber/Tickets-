# Spec : déménagement vers app.bpierrard.fr, puis dépôt privé

Ticket parent du backlog : « Déménagement vers app.bpierrard.fr, puis dépôt privé » (très urgent). Écrite le 22/12/2026 par `/planifier`.
Marche à suivre détaillée, écran par écran : plan du 27/11, `N:\10_PROJETS\Tickets\Tickets — Déménagement vers app.bpierrard.fr.md`. Cette spec ne la recopie pas : elle découpe, ajoute ce que le plan n'avait pas vu et fixe les critères.

## But
L'appli Perso charge sa page depuis Cloudflare Pages, à `https://app.bpierrard.fr` (dossier `beta/` seulement). Ensuite GitHub Pages est fermé et le dépôt passe en privé.

## Appareils (dit par Benoît le 22/12, 07:28)
Un seul à déménager : le téléphone de Benoît (APK Perso). Sylvette a l'appli Store : rien à faire. Aucun navigateur n'est utilisé ; la version navigateur continue d'exister à la nouvelle adresse, mais elle est secondaire.

## Ne change pas
L'appli Store (tout est dans l'APK), le relais et son adresse, les identifiants des applis, le nom de l'appli, le contenu des sauvegardes.

## Contraintes
- Les données du téléphone sont liées à l'adresse : elles passent par une sauvegarde complète (ZIP), puis une restauration. Une seule, sans chiffrement, refaite juste avant d'installer le nouvel APK et copiée sur le PC par câble ; la chiffrée est facultative (décision du 22/12, 10:40 ; détail : ticket 5).
- Rien n'est coupé avant que la nouvelle adresse soit vérifiée ; tout est réversible jusqu'au ticket 6.
- Seul `beta/` est publié.

## Ordre

| N° | Ticket | Qui | Taille | Dépend de |
|---|---|---|---|---|
| 1 | Préparer le dossier publié | Claude Code | M | « tu peux intégrer » |
| 2 | Répétition à blanc : sauvegarde puis restauration entre deux adresses | Claude Code | S | 1 |
| 3 | Site Cloudflare Pages et app.bpierrard.fr | Benoît | S | 1 |
| 4 | APK Perso vers app.bpierrard.fr | Claude Code | S | 2 et 3 |
| 5 | Déménager les données | Benoît | S | 4 |
| 6 | Fermer l'ancienne adresse, dépôt privé | Benoît, puis Claude Code | M | 5, et quelques jours sans souci |

2 et 3 peuvent se faire en même temps.

## Site en ligne (22/12)
- Projet Pages `tickets-app`, adresse provisoire `tickets-app-5se.pages.dev` et non `tickets-app.pages.dev` : ce nom était déjà pris, **le plan du 27/11 est faux sur ce point**. Chez IONOS, le CNAME `app` pointe vers `tickets-app-5se.pages.dev`.
- Réponses relevées par `curl` sur `https://app.bpierrard.fr`, imitées par t90 :
  - `/` et `/?v=1` : 200, page identique à `beta/index.html` de `main` ;
  - `/index.html` : 308 vers `/` ; `/index.html?v=1` : 308 vers `/?v=1` (paramètre gardé) ;
  - fichier absent, `/_headers` et fichiers hors de `beta/` : 404 avec la page `404.html`, `Cache-Control: no-store` ; `/404.html` : 308 vers `/404`, qui répond 200 (sans conséquence) ;
  - les trois en-têtes de `_headers` sur toutes les réponses ; Cloudflare ajoute `Access-Control-Allow-Origin: *`, `Referrer-Policy` et, hors redirections, `X-Content-Type-Options: nosniff`.

## Ce que le plan du 27/11 n'avait pas vu (relevé le 22/12 dans le code et la documentation de Cloudflare)
1. **Pages redirige les adresses en `.html`** vers la même adresse sans extension ([Serving Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/) ; le cas de `/index.html` à la racine n'y est pas nommé ; mesuré le 22/12 : 308 vers `/`, voir « Site en ligne »). Or l'appli utilise `index.html` à trois endroits : `start_url` de `beta/manifest.webmanifest`, la liste `SHELL` de `sw.js`, la vérification de version (`index.html?v=…`, `src/js/60-sauvegarde-sur-google-drive.js`). Dans un navigateur, une page gardée après une redirection peut être refusée sans réseau (secondaire). **Pour l'APK Perso**, le point à garantir est la réouverture sans réseau par `TkOfflineClient.java` : voir ci-dessous. → ticket 1.
2. **Un fichier absent renvoie la page d'accueil avec un code 200**, sauf si le dossier contient un `404.html` (même page). L'appli croirait alors avoir reçu le fichier demandé. → ticket 1. Les fichiers ajoutés à `beta/` pour le site (`_headers`, `404.html`, `sw.js`) sont tous les trois retirés de l'APK Store.
3. **Le nouvel APK s'ouvre vide, mais la partie Android garde ses réglages** (widgets, rappels déjà programmés, Drive). Lu dans le code : sans le code de secours, l'appli vide ne peut pas envoyer de sauvegarde Drive (`drvPrep`). Confirmé au ticket 2 par le test t162 (Android imité).
4. **Dès le commit du ticket 4, l'APK Perso de la release s'ouvre vide** : la sauvegarde se fait avant de l'installer. → tickets 4 et 5.
5. Un projet Pages relié à GitHub ne peut plus passer en envoi direct ensuite ([Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/)). Sans effet ici : le dépôt reste sur GitHub, et les dépôts privés sont acceptés.
6. Le domaine doit être ajouté dans Cloudflare avant ou avec la ligne CNAME : la ligne seule donne une erreur 522 ([Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)).

## Appli Perso sans réseau : ce que dit le code (lu le 22/12, pas encore essayé)
- C'est `TkOfflineClient` qui garde la page, pas le service worker : avec `TkOff/1` dans son identifiant, l'appli retire tout service worker au démarrage (`60-sauvegarde-sur-google-drive.js`).
- L'appli s'ouvre par `server.url`, donc par `/` : la redirection de `/index.html` ne devrait pas intervenir, à condition que l'adresse finisse par `/`. `isAppPage` accepte `/` et `/index.html`.
- La copie n'est enregistrée que si la réponse finale est un code 200 avec l'étiquette `build`. Si Android ne suit pas la redirection de `/index.html`, `fetch` rend « rien » : la copie déjà gardée sert, sans être mise à jour.
- La copie de l'ancienne adresse (`tk-offline-page.html`) reste dans le téléphone après l'installation du nouvel APK : avec le même nom de fichier, l'ouverture sans réseau pourrait sembler réussie avec l'ancienne page, et l'étiquette de version ne les distingue pas (même page aux deux adresses). → ticket 4 : nom de la copie tiré de l'adresse, l'ancienne copie n'est jamais servie à la nouvelle adresse ; elle est gardée pour le retour en arrière, puis effacée au ticket 6. L'essai du ticket 5 : ouvrir avec internet, puis en mode avion ; si l'appli se rouvre, c'est la nouvelle copie.

Limites de l'offre gratuite ([Limits](https://developers.cloudflare.com/pages/platform/limits/)) : 25 Mio par fichier, 20 000 fichiers, 500 publications par mois. `beta/` au 22/12 : 29 fichiers, 36 Mo, aucun fichier de plus de 5 Mo.

## Décision structurante
`docs/decisions/ADR-0001-hebergement-et-depot.md`, acceptée par Benoît le 22/12.

## Retour en arrière
Jusqu'au ticket 5 : remettre l'ancienne adresse dans `capacitor.config.json` et compiler un nouvel APK (le numéro de version suit celui de la compilation : un ancien APK ne s'installe pas par-dessus un plus récent). Remettre aussi `TkOfflineClient.java` d'avant le ticket 4 : l'appli retrouve ainsi l'ancienne copie hors ligne `tk-offline-page.html`. Les données d'avant sont restées dans le téléphone tant que l'appli n'est pas désinstallée.

Après la restauration (ticket 5), les tickets saisis à la nouvelle adresse ne sont pas à l'ancienne : avant de revenir en arrière, faire une sauvegarde complète à la nouvelle adresse, puis la restaurer à l'ancienne.

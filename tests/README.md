# Tests de Tickets

Ce sont des scripts Playwright en Python. Ils ouvrent `beta/index.html` dans Chromium sans interface, sur un écran de 412×900, injectent des données **fictives** dans localStorage, puis vérifient l'affichage et les calculs.

**Aucune vraie donnée ici.** Le dépôt est public : n'y mettez jamais de relevé bancaire, de ticket, de facture ou de lecture de ticket réels.

## Lancer

```
sh tests/run.sh            # les tests rapides, puis tous les tests d'écran
sh tests/run.sh unit       # seulement les tests rapides (quelques secondes)
sh tests/run.sh t94 t95    # seulement ceux-là
sh tests/run.sh -j 4       # 4 tests d'écran à la fois (par défaut : le nombre de processeurs)
python3 tests/t95.py       # un seul test, avec le détail OK / FAIL
python3 tests/unit/run.py lecture   # un seul fichier de tests rapides
python3 tests/perf.py      # fluidité : temps de chaque écran avec un grand foyer inventé (--profil : où part le temps)
```

`run.sh` refuse de démarrer si `beta/index.html` n'est pas l'assemblage de `src/` (lancer `python3 outils/build.py`). Les tests qui utilisent le relais local (foyer) passent l'un après l'autre, à la fin.

## Bilan pour SUIVI.pdf

À la fin, `run.sh` écrit un bilan (`tests/bilan.py`, format : § 3 de `N:\00_SYSTEME\SPEC-SUIVI.md`) dans `tests/resultats/`, ignoré par git, même si des tests échouent :

- `sh tests/run.sh` (suite complète, environ 45 min) → `resultats/bilan.json`, que `/cloture` copie dans `docs/banc.json` ;
- `sh tests/run.sh unit` (rapide) → `resultats/bilan-rapide.json`, jamais copié ;
- une sélection (`sh tests/run.sh t94 t95`) n'écrit pas de bilan.

Une suite par fichier de tests rapides (`unit/calculs`…) et par test d'écran (`t70`…) : `OK` ou `ÉCHEC`, réussis / total (lignes `OK` et `FAIL`), raison de l'échec (délai dépassé, erreur Python, premiers `FAIL`). Le commit testé est suivi de `+modifs` si un fichier couvert n'est pas commité. Fichiers couverts (`FICHIERS` dans `bilan.py`, pour l'alerte « banc non relancé ») : `src/`, `relais/`, `outils/build.py`, `beta/lib/`, `wrangler.jsonc`.

## Deux niveaux

- **Tests rapides** (`tests/unit/`, 20/11) : les fonctions de l'appli appelées directement, sans l'écran. `run.py` fabrique une copie de test (`outils/build.py --test beta/_unit.html`, jamais servie ni versionnée) qui expose `window.__tkEval` ; chaque fichier `NOM.js` est exécuté **dans** l'appli (il voit `parseTicket`, `provBalance`, `fraisCommuns`…), page neuve à chaque fichier, avec les données de `NOM.json` s'il existe. On écrit `T("ce qui est vérifié", function(){ return eq(obtenu, attendu); })` (`near` pour un montant). Fichiers : `lecture` (montants tapés, ML Kit, les tickets inventés, factures), `calculs` (comptes, commun, espèces, provisions), `donnees` (forme des sauvegardes, migrations). À compléter à chaque nouvelle règle de calcul ou de lecture.
- **Tests d'écran** (`tNN.py`) : le parcours dans l'appli, comme un utilisateur.

Chaque test affiche `OK` ou `FAIL` pour chaque vérification, puis le nombre d'échecs.

Les captures d'écran sont écrites dans `tests/` et ne sont pas versionnées. Pour les écrire ailleurs, donner ce dossier en argument : `python3 tests/t95.py /tmp/sortie`.

## Il faut

- **Python 3** avec les paquets de `tests/requirements.txt` (versions figées) : `pip install -r tests/requirements.txt`, puis `playwright install chromium` :
  - `playwright` et son Chromium ;
  - `numpy` et `opencv-python-headless`, pour relire les QR codes du foyer (t93) ;
  - `pillow`, pour fabriquer des images de test.
- **Node 22.13 ou plus** (24 conseillé), pour `node:sqlite` sans option : le relais local en a besoin.
- **La police Roboto** (celle d'Android ; Ubuntu : `fonts-roboto`) : sans elle, Chromium prend une police plus large (DejaVu Sans) et t76 et t141 voient des textes tronqués (05/12).
- **pdf.js**, pour t90 seulement (il lit `donnees/facture_edf_fictive.pdf`) : le test cherche `pdf.min.mjs` et `pdf.worker.min.mjs` dans `/opt/npm-tools/node_modules/pdfjs-dist/legacy/build/`. Sinon, indiquer le dossier par `PDFJS_DIR=…` ; celui de l'appli convient : `PDFJS_DIR=beta/pdfjs` (chemin complet).

## Sur le PC de Benoît : le banc dans WSL (05/12/2026)

Le banc ne tourne pas sous Windows (rien n'y est installé, décision de Benoît) : il tourne dans WSL (Ubuntu 24.04), **dans un clone à part, `~/tickets`**, pas sur `/mnt/d`. Sur `D:`, Git pour Windows met les fichiers en CRLF (`core.autocrlf`) : sous Linux, `run.sh` planterait sur les `` et `git status` y verrait des centaines de fichiers modifiés (bilan marqué `+modifs`). Le clone a les fichiers tels qu'ils sont commités, et le disque de WSL est bien plus rapide.

**Règle** : `~/tickets` ne sert qu'au banc. Jamais de modification ni de commit dedans ; on y teste ce qui est **commité** sur `D:` (`git pull` avant chaque passage).

Installation (une fois) :

```
wsl --install -d Ubuntu-24.04                       # PowerShell : crée l'utilisateur Linux et son mot de passe
sudo apt update && sudo apt install -y python3-venv git curl libatomic1 fonts-roboto
git clone /mnt/d/atelier/dev/tickets ~/tickets
python3 -m venv ~/.venvs/tickets
~/.venvs/tickets/bin/pip install -r ~/tickets/tests/requirements.txt
sudo ~/.venvs/tickets/bin/playwright install-deps chromium
~/.venvs/tickets/bin/playwright install chromium
```

Node 24 : archive officielle de nodejs.org (`latest-v24.x`, `linux-x64.tar.xz`, empreinte vérifiée avec `SHASUMS256.txt`) décompressée dans `~/.local/node` ; `~/.bashrc` met `~/.local/node/bin` et `~/.venvs/tickets/bin` en tête du `PATH`.

Un passage (depuis PowerShell ; le passage complet dure environ 45 min, journal dans `~/banc.log`) :

```
wsl -d Ubuntu-24.04 -- bash -lic 'cd ~/tickets && git pull -q && git update-index -q --refresh; if ! git diff --quiet HEAD || [ -n "$(git ls-files --others --exclude-standard)" ]; then echo "clone pas propre"; git diff --stat HEAD | tail -3; exit 1; fi; PDFJS_DIR=$HOME/tickets/beta/pdfjs sh tests/run.sh 2>&1 | tee ~/banc.log'
```

Le contrôle compare le **contenu** des fichiers au commit (`git diff --quiet HEAD`) après `git update-index --refresh` : le 05/12, juste après l'installation, `git status --porcelain` a marqué tout le clone « modifié » deux fois alors que le contenu était identique (index à rafraîchir ; pas reproduit ensuite). Lancé par Claude Code, la commande tourne en arrière-plan (outil Bash, `run_in_background`) : elle n'a pas de limite de durée et garde WSL ouvert jusqu'à la fin.

Puis recopier le bilan dans le dépôt de travail, où `/cloture` le reprend dans `docs/banc.json` :

```
wsl -d Ubuntu-24.04 -- bash -c 'mkdir -p /mnt/d/atelier/dev/tickets/tests/resultats && cp ~/tickets/tests/resultats/bilan.json /mnt/d/atelier/dev/tickets/tests/resultats/'
```

Le bilan porte le commit testé : celui de `D:` au moment du `git pull`.

Pendant les tests, aucune requête ne sort : tout ce qui n'est pas `file:` ou le relais local est bloqué.

## Dans le cloud (Claude Code au téléphone, 22/12/2026)

Dans l'environnement cloud (claude.ai/code, sélecteur d'environnement, « New environment ») :
- **Network access** : « Limited », « Allow package managers » coché, et dans « Allowed domains », un par ligne : `cdn.playwright.dev`, `playwright.download.prss.microsoft.com` ;
- **Environment variables** : `TZ=Europe/Paris` ;
- **Setup script** : le contenu de `outils/cloud-installation.sh` (versions à tenir égales à `requirements.txt`).

Puis `sh outils/banc-cloud.sh` (complet, en arrière-plan), `sh outils/banc-cloud.sh unit` ou `sh outils/banc-cloud.sh t94 t95` : il vérifie l'installation et passe par `run.sh`. Mesuré dans le vrai cloud le 22/12 (4 processeurs, 15 Go) : installation 43 s ; tests rapides 5 s, 0 échec ; banc complet 24 min 13 s, 85 suites, 1 en échec (t154, réussi deux fois sur deux relancé seul, 33 s). Aucune variable à régler devant la commande : `banc-cloud.sh` prend toujours les navigateurs de `/opt/tickets-navigateurs`, même si le cloud règle `PLAYWRIGHT_BROWSERS_PATH` sur son propre dossier (`/opt/pw-browsers`) ; pour un essai ailleurs, donner le dossier par `TK_NAVIGATEURS=…`.

## Le rattrapage du PC (`outils/essai_rattrapage.mjs`)

Pas dans le banc : à lancer depuis PowerShell (jamais Git Bash) quand `outils/rattrapage.mjs` change. Tout se passe dans des dépôts temporaires, jamais sur GitHub, `N:` ni la vraie copie de secours :

```
node outils/essai_rattrapage.mjs                  # tout, l'un après l'autre
node outils/essai_rattrapage.mjs --part=1/4       # une partie sur quatre : lancer 1/4 à 4/4 en même temps
```

- **Rattrapage** (partie 1) : 21 séances et 121 commits de retard, les arrêts (travail non commité, commit absent de GitHub, autre branche), PDF, NAS absent ou qui refuse, copie de secours.
- **Fusion**, un petit monde par cas : O, N, réponse vide, pas de clavier ; fiche (banc en échec, pas lancé, code modifié après) ; séance pas close, autre outil, autre nom de branche ; chaîne de trois séances, chaîne dont la dernière n'est pas close, deux séances sur la même branche, branches séparées ; conflit, envoi refusé, `main` ou branche qui bouge pendant la question ou l'envoi, suppression refusée, déjà fusionnée sur GitHub.
- **Départ d'une conversation du cloud** : les commandes de `CLAUDE.md`, « Suite des conversations ».

Les réponses y sont données par `--reponses=<module>`, refusé par `rattrapage.mjs` si GitHub n'est pas un dossier de ce PC. Pas couvert : la vraie frappe au clavier et le vrai GitHub.

## Le relais local (`relais-local/`)

`server.mjs` fait tourner le vrai code du relais (`relais/cours-worker.js` et `relais/foyer.js`) sur `http://localhost:8787`, avec SQLite en mémoire. Les tests du foyer y envoient l'appli par la clé `foyerApi`.

`run.sh` le démarre s'il ne répond pas déjà. Pour le lancer à la main :

```
node tests/relais-local/server.mjs relais
```

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| t70 | Import de relevé : Money multi-comptes, OFX SGML, CSV aux colonnes inconnues, CSV Crédit Agricole, gros fichier de 3 ans, petit écran. Utilise `imp_base.py` et `donnees/releves/`. |
| t72 | Menu court : il tient sans défiler, chaque ligne ouvre la bonne chose, Réglages, âge de la sauvegarde. |
| t75 | Bouton « Liquide » décoché : le liquide n'est compté nulle part, mais reste affiché dans le détail. |
| t76 | Compte › Opérations : la liste du mois, les filtres, la recherche, « fait », les jours, les graphiques. |
| t79 | Une opération déjà passée peut être remise dans « À venir ». |
| t80 | Le bouton « Liquide » dans la carte du haut du compte. |
| t81 | La Bourse : une ligne automatique de l'épargne, comptée une fois. |
| t83 | Ticket : articles comparés au montant, question à l'enregistrement, photo en vignette. |
| t84 | Produit d'un article : vide = orange ; sinon rempli avec le dernier produit de la personne, chacun le sien. |
| t85 | Appui long sur un ticket : Ouvrir / Supprimer, avec « Annuler ». |
| t90 | Hors ligne : l'appli Store servie en `https://localhost` sans aucune requête ailleurs ; l'appli Perso sans service worker. Déménagement : fichiers du site retirés de l'APK, `--check` sur `beta/sw.js` ; sur deux serveurs locaux (ancienne adresse `/Tickets-/beta/`, racine imitant Cloudflare Pages) : version de l'appli Perso lue à travers la redirection sans boucle, en-têtes et page 404, réouverture sans réseau par le service worker. |
| t92 | Onglet À venir : 12 mois · Frais fixes · Provisions · Factures, et Store sans Plus. Utilise `donnees/edf_fictif.json`. |
| t93 | Foyer : droits sur l'onglet À venir, selon Commun ou À venir. Utilise `foyer_base.py` (relais local, verrou, invitation par QR code). |
| t94 | Compte : 3 sous-onglets (Opérations · Épargne · Graphiques), « ＋ Ajouter » (virement reçu ou envoyé, frais fixe, ticket), roue du compte, graphiques touchables. |
| t95 | Onglet Dépenses (Tickets · Produits · Budgets · Analyse), menu allégé, projection dans À venir, Plus visible. |
| t98 | Factures d'un fournisseur : « 3 factures » sur sa carte ; toucher une facture la modifie (le « à payer » suit) ; appui long → Modifier / Supprimer ; suppression annulable ; renommer toutes ses factures ou seulement celle-ci ; supprimer tout un fournisseur (carte ou détail), provision gardée, « Annuler ». |
| t99 | Facture gardée sans ses effets : « Pas dans tes comptes · Ajouter » dans le détail du fournisseur et dans sa fiche ; l'ajout la met dans « À venir » du compte, à la place du frais fixe qui l'estimait ; les factures passées ne sont pas proposées. |
| t100 | Facture payée par une provision : depuis la provision (« + Prélèvement » propose les factures récentes), le détail du fournisseur (« Lier ») ou la fiche de la facture, toujours par la même feuille (compte + provision) ; supprimer la facture retire le prélèvement. |
| t101 | Provisions reliées : la mise de côté devient un frais fixe « Provision · nom » (un ancien frais « Eau 20 € » est relié, pas doublé) ; l'argent qui reste sur le compte courant n'en sort pas ; facture payée par la provision en un seul geste (compte + provision, virement du livret en option), hors parts du Commun ; « Sauter ce mois », montant, « Remplie par », « Ne plus la compter », suppression de la provision ; import : le virement de 2 provisions d'un coup est reconnu. |
| t102 | Provisions : graphique « De côté » / « Avec les factures prévues » (un mois futur ne repart plus de 0) ; factures prévues (montant prévu, factures estimées du fournisseur suivi, même mois l'an dernier, « montant non indiqué ») ; ce qui manquera et « Passer à … / mois » ; les 12 mois d'À venir en jaune ; carte du fournisseur « prête pour … · il restera … ». |
| t103 | Reprendre des virements du mois d'avant : cochés d'office s'ils étaient déjà là le mois d'avant, « déjà en … » ; mois suivant, une période (virement vers un livret), chaque mois (série : un virement par mois 12 mois à l'avance, modifier à partir d'un mois, retirer un mois sans qu'il revienne, arrêter) ; « Reprendre ce virement » ; import : le virement déjà là devient fait, annulable. |
| t104 | Frais fixe : « Prélevé sur » sans « Automatique », le compte par défaut déjà choisi et qui suit « Pour qui » ; un compte choisi à la main est gardé. |
| t105 | Passer un virement envoyé en frais fixe : pas pour un virement reçu ni vers l'épargne ; fenêtre remplie ; « Sans fin » retire les mêmes virements des mois suivants ; déjà fait → frais fait le même jour, solde inchangé ; clé d'import gardée ; « Annuler » ; « Plusieurs mois » en frais commun. |
| t106 | Provisions : le total s'appelle « Total provisions » dans À venir › Provisions et Compte › Graphiques. |
| t107 | Factures de mobile au format Free (PDF fictifs `facture_mobile_fictive_09/10.pdf`, faits par `donnees/facture_mobile_fictive.py`) : accents détachés, montants « 15.99 e », date en lettres, prélèvement sur la carte. |
| t108 | Factures : corpus de factures inventées (`donnees/factures_fictives.json`) passé dans `parseBill` ; fournisseur au format inconnu (`facture_inconnue_09/10/11.pdf`) : corriger la plus récente remplit la plus ancienne, « Appliquer » retient la lecture, la suivante est lue toute seule. |
| t109 | Abonnement dont le prix change (9,99 € puis 15,99 €, sans consommation) : prochaine facture et « par mois » au prix actuel, rythme tiré des factures, estimation déjà dans À venir déplacée et mise à jour. |
| t110 | Factures : PDF Factur-X fictif (`facture_facturx_fictive.pdf`), facture retrouvée sur le relevé (égal / différent, « Prendre le relevé »), contrôles (montant inhabituel, HT + TVA), prélevé sans facture, lecture apprise par voisinage. |
| t111 | Tickets et relevé : « Compléter ce paiement » (ticket « relevé » complété, sans doublon), « Retrouvé sur ton relevé » / « Prendre le relevé », date dans le futur, import qui corrige le total d'un ticket (et son annulation). |
| t112 | Scan des tickets : jeu d'essai `donnees/tickets_fictifs.json` (ML Kit imité, taux de bonne lecture), total recoupé (articles, carte, TVA) et « Prendre … », total appris par enseigne, scanner de documents (`scanDoc` imité) et son repli. |
| t113 | Stockage : mémoire locale pleine (imitée) → les tickets passent dans IndexedDB, retrouvés après redémarrage, puis reviennent dans localStorage quand la place se libère. |
| t114 | Photos d'origine (2 pages scannées, photo ajoutée) gardées telles quelles, visionneuse, galerie par mois et ⋯ (annulable), Menu › Stockage (années, mois, « Garder 2 ans »), sauvegarde complète ZIP (CRC, photos identiques) et données seules, restauration du ZIP et d'une ancienne sauvegarde JSON |
| t115 | Accueil : 4 cartes illustrées (captures de beta/vitrine) au premier démarrage ; Menu › Aide : guide du propriétaire (9 parties, déplier, recherche) et du membre puis « Je commence / Rejoindre un foyer », une fois sur un téléphone déjà utilisé (Passer), Menu › Aide › « Revoir l'accueil », 2 diapos du membre après le code. Dans les autres tests, l'accueil ne s'ouvre pas tout seul (`horloge.py`) |
| t116 | Commun › Qui doit combien à qui : couple (« Marie te doit 470,00 € »), Remboursé avec virements puis Annuler, sans virement (400 €), historique et suppression, report sur le mois suivant, famille de 4 (3 remboursements au plus), Store sans Plus (présentation, bouton ✦) |
| t117 | Ticket « Partagé avec » : choisir les personnes (Tom et Lou décochés, 33,33 % chacun), total ≠ 100 % refusé, articles en « Dépense commune », dessert décoché, enregistré avec share ; Commun : seules Marie et Léa doivent leur part, « · avec Toi, … » ; retour à « Tout le foyer » ; « Tout le ticket en commun » (article Divers) |
| t118 | Version Store : « ✦ Découvrir Tickets Plus » sur les 4 cartes de l'accueil, carrousel Plus (6 cartes, captures chargées), « Plus tard » ramène à la carte de l'accueil, « Prendre » (bientôt), menu « ✦ Tickets Plus », boutons ✦ de Commun et Factures, avec Plus : plus de lien ni de ligne |
| t119 | Foyer : retirer un membre pas à jour depuis 3 jours → « n'est pas à jour depuis le … : … sera perdu », nouveau QR code proposé ; à jour → pas d'avertissement |
| t120 | Foyer : espace perso d'un membre (« Mes comptes ») : ses données d'avant le foyer, pastille, ticket perso non envoyé, retour au foyer tel quel, données perso gardées et retrouvées ; « Envoyer aussi au foyer » (copie payée par le membre, décocher la retire, part au retour) |
| t121 | Export CSV : « Cette année » → ZIP de 3 CSV (BOM, « ; », virgule décimale, jj/mm/aaaa, guillemets si « ; »), un seul contenu → un CSV, rien de coché refusé, Exporter › PDF toujours là |
| t162 | Déménagement, répétition à blanc : un téléphone (appli Perso), deux adresses servies sans réseau ; sauvegarde complète chiffrée à l'ancienne, restauration à la nouvelle, vide. Mêmes tickets, photos d'origine (octet pour octet), soldes, épargne et Bourse ; aucun envoi Drive avant la restauration ; foyer revenu avec le code de secours, Marie sans nouveau QR code, tickets dans les deux sens. Secours : sauvegarde complète sans chiffrement, avec un code de Drive différent de celui du foyer. Les clés perdues doivent être exactement la liste `PERDUES` du test : une clé ajoutée à la sauvegarde en sort. |
| t96 | Plusieurs factures d'un coup : 3 factures d'eau en photos (recto et verso, avec les erreurs de lecture du téléphone, aussi dans le désordre) et 3 PDF dont un sans texte. Écran de contrôle « 6 photos · 6 lues », la plus récente, fiche d'une ancienne (Précédente / Suivante), décocher, photo illisible puis « Reprendre », rien d'enregistré avant « Appliquer ». La partie PDF a besoin de pdf.js (voir t90). |

**À savoir**
- **Date des tests** : les données inventées sont en octobre 2026. `horloge.py` (une ligne `import horloge` dans chaque test) fait croire au navigateur qu'on est le 30/10/2026 à 10 h ; l'heure avance normalement à partir de là. t76 se place au 27/10 ; les tests du foyer (t93) gardent la vraie heure, que le relais local compare. Pour essayer un autre jour : `TICKETS_NOW=2026-10-31T09:00:00 python3 tests/t95.py`.
- t93 attend parfois le relais : en cas d'échec isolé, relancer le test une fois avant de chercher un bug.

**Non inclus**, parce qu'ils utilisent de vraies données :
- import des relevés BoursoBank ;
- import de factures EDF et d'eau ;
- vrais tickets lus par ML Kit.

Pour un nouveau cas, écrire des données inventées qui reproduisent le problème.

## Écrire un test

- Partir d'un test proche, par exemple t95 : fonctions `check`, `ctx`, `tabs`…
- Données : un dictionnaire de clés localStorage (voir « Données » dans `CLAUDE.md`), injecté puis `reload()`.
- Version Store : ouvrir `beta/index.html?edition=store`, et ajouter `{"plusUnlocked": true}` pour avoir Plus.
- Les montants affichés contiennent des espaces fines insécables (U+202F). Il faut les normaliser avant de comparer du texte.

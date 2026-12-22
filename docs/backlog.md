# Backlog

Tickets ouverts, du plus urgent au moins urgent, puis les améliorations. Un ticket fait passe dans le journal (ligne « Ticket fermé : <titre> ») puis sort de cette liste.
Chaque ticket porte « État : » (prêt, en cours, en attente de Benoît, ou Amélioration, …), « Catégorie : » et « Priorité : » (règles : `N:\00_SYSTEME\PROCEDURE-PROJETS.md`, « Suivi d'un projet »), reprises dans `N:\10_PROJETS\Tickets\SUIVI.pdf`. « (proposée) » tant que Benoît n'a pas validé.
Convention du projet (05/12) : la sortie sur le Play Store compte comme la « prochaine version » (normal) ; « urgent » = avant le prochain APK, ou risque réel.
**Dépôt public** : tant qu'il n'est pas privé, un ticket Sécurité tient en une ligne neutre, sans détail exploitable ; le détail est sur `N:` (avis du 09/11 : `N:\10_PROJETS\Tickets\A-FAIRE-avis-09-11.md` et `ACTIONS-TECHNIQUES.md`).
Origine des tickets (05/12) : `PLAN.md` (archivé dans `docs/historique/`), l'avis du 09/11 (codes C, S, A, G, P, F, L), « En cours » de l'ancien `JOURNAL.md`, NOTES-COWORK du 04/12. Correspondance complète : `docs/journal/2026-12-05.md`.

## Déménagement vers app.bpierrard.fr, puis dépôt privé
- État : en attente de Benoît
- Catégorie : Technique
- Priorité : très urgent
- Ouvert le 05/12/2026 (NOTES-COWORK du 04/12 17:30 ; décisions de Benoît du 03/12). Plan du 27/11 : `N:\10_PROJETS\Tickets\Tickets — Déménagement vers app.bpierrard.fr.md`.
- L'appli quitte GitHub Pages pour Cloudflare Pages (app.bpierrard.fr) ; seule l'appli Perso et la version navigateur sont touchées ; données déménagées par sauvegarde complète puis restauration. Ensuite le dépôt passe en privé (il reste sur GitHub pour compiler et signer les APK). Couvre aussi l'avis du 09/11, S4.
- Étapes 1 et 4 (Claude, après « tu peux intégrer ») : `build.py` copie le service worker dans `beta/`, `beta/_headers`, nouvel APK Perso ; étapes 2, 3, 5, 6 : Benoît (Cloudflare Pages, ligne `app` chez IONOS, données, fermeture de l'ancienne adresse).
- Découpé le 22/12 en six tickets (1/6 à 6/6, ci-dessous). « Qui utilise quoi » : seul le téléphone de Benoît (APK Perso) est à déménager ; Sylvette a l'appli Store, aucun navigateur n'est utilisé.
- Après le passage en privé : `docs/REPRISE.md` et `CLAUDE.md` à revoir (accès au dépôt, téléchargement des APK).

## Déménagement 6/6 : fermer l'ancienne adresse, dépôt privé
- État : prêt
- Catégorie : Technique
- Priorité : très urgent
- Ouvert le 22/12/2026 (`/planifier`). Détail : `docs/tickets/DEM-6-fermeture-depot-prive.md` ; spec : `docs/tickets/SPEC-demenagement.md`.
- **Pas avant le 29/12/2026**, sauf décision contraire de Benoît (22/12, 13:18).
- Benoît puis Claude Code, taille M. Après 5/6 (fermé le 22/12) et quelques jours sans souci.

## Sécurité : comptes du projet
- État : en attente de Benoît
- Catégorie : Sécurité
- Priorité : urgent
- Source : avis du 09/11, S2 ; détail sur N:. Action de Benoît.

## Travail au téléphone et reprise sur le PC
- État : en attente de Benoît
- Catégorie : Technique
- Priorité : très urgent
- Ouvert le 22/12/2026 (NOTES-COWORK du 22/12 05:11). Décision de Benoît (22/12, 13:18) : à faire maintenant, sans attendre le dépôt privé ni la tâche DSM.
- Fait le 22/12 : clôture allégée `/cloture-cloud` (`.claude/skills/`), règles du cloud dans `CLAUDE.md`, script d'installation du banc (`outils/cloud-installation.sh`, lancement `outils/banc-cloud.sh`), rattrapage du PC (`outils/rattrapage.mjs`), essayé sur une copie : 21 séances et 121 commits de retard repris en quelques secondes (cible : 5 minutes au plus).
- Reste, Benoît : créer l'environnement cloud (`tests/README.md`, « Dans le cloud »), puis une première séance courte au téléphone : banc complet, `/cloture-cloud`, fusion, et rattrapage sur le PC.
- Essayé dans le vrai cloud le 22/12 : installation 43 s, tests rapides sans échec, envoi de la branche ; banc complet 24 min 13 s, 85 suites, 1 en échec (t154, réussi relancé seul). `outils/banc-cloud.sh` gardait le `PLAYWRIGHT_BROWSERS_PATH` du cloud et s'arrêtait : corrigé le 22/12 (20:28), tests rapides sans échec sans régler la variable. Échec de t154 non expliqué ; depuis le 22/12 (20:31), le test affiche l'erreur du faux membre, et le banc complet passe (85 suites, 0 en échec). `/cloture-cloud` lancée le 22/12. Pas encore essayés : fusion, rattrapage sur le PC.
- Fait le 22/12 (suite) : fusion sur GitHub et rattrapage réussis sur le vrai PC (16:07, 17 s) ; `outils/rattrapage.mjs` propose maintenant lui-même les séances closes (O ou N) et `CLAUDE.md` fait repartir chaque conversation du cloud de la fin de la précédente. Essayé sur des dépôts temporaires seulement ; les deux conversations de suite au téléphone sont faites (20:28 et 20:31, la seconde est bien repartie de la première) ; reste, Benoît : le raccourci « Rattrapage Tickets ».
- `CLAUDE.md`, « Fin de séance » : retirer `git push nas` seulement quand la tâche DSM est essayée ; d'ici là, le PC pousse origin et nas.

## Domaine définitif du relais, foyers en Europe
- État : en attente de Benoît
- Catégorie : Technique
- Priorité : normal
- Source : avis du 09/11, A1 ; « En cours » (reportés à la sortie Store).
- L'adresse du relais est écrite dans l'appli : la changer avant la 1re version Store, sinon il faudra une mise à jour forcée. À faire une seule fois, vers les adresses définitives ; dépend du nom (ticket Copek).

## Filet de sécurité du code : contrôle et tests avant commit
- État : en attente de Benoît
- Catégorie : Technique
- Priorité : normal
- Source : avis du 09/11, C1 et C2.
- C1 : contrôle automatique du code (une fonction supprimée par erreur signalée tout de suite). C2 : tests courts à chaque envoi, suite complète (environ 45 min) la nuit ou à la demande.
- Décision du 20/11 : pas de tests sur GitHub pour l'instant. À revoir avec Benoît : contrôle local (crochet avant commit) plutôt que sur GitHub.

## Journal d'erreurs sur le téléphone
- État : prêt
- Catégorie : Technique
- Priorité : normal
- Source : avis du 09/11, C3. Les erreurs ne doivent plus disparaître en silence (108 endroits relevés le 09/11) : petit journal gardé sur le téléphone, à copier depuis Aide › À propos.

## Montants : un seul arrondi au centime
- État : prêt
- Catégorie : Technique
- Priorité : normal
- Source : avis du 09/11, C5. Un seul arrondi partout, et des tests rapides sur les cas piégeux (partage en trois, 0,10 + 0,20).

## Identifiants des fiches : un seul générateur
- État : prêt
- Catégorie : Technique
- Priorité : normal
- Source : avis du 09/11, C6. Un seul générateur d'identifiants, sans risque de doublon entre deux téléphones du foyer.

## Lectures de nombres hors de num()
- État : prêt
- Catégorie : Bug
- Priorité : normal
- Source : avis du 09/11, C8. Vérifier les 11 lectures de nombres qui ne passent pas par `num()` (relevé du 09/11, avant le découpage de `src/`).

## Sécurité : liste des connexions de la version Store
- État : prêt
- Catégorie : Sécurité
- Priorité : normal
- Source : avis du 09/11, S5 ; détail sur N:.

## Sécurité : revue indépendante avant la sortie Store
- État : prêt
- Catégorie : Sécurité
- Priorité : normal
- Source : avis du 09/11, S6 ; détail sur N:. Par une autre session, qui n'a pas écrit le code.

## Sécurité : fichiers reçus d'autres applis
- État : prêt
- Catégorie : Sécurité
- Priorité : normal
- Source : avis du 09/11, S8 ; détail sur N:.

## Propriétaire, point unique du foyer : changements en attente, téléphone perdu
- État : prêt
- Catégorie : Fonction
- Priorité : normal
- Source : avis du 09/11, A2 et S7 (détail sur N:).
- Prévenir quand des changements de membres attendent depuis longtemps chez le propriétaire ; essayer le scénario complet « le propriétaire perd son téléphone » (nouveau téléphone, Drive, code de secours) et vérifier que l'appli insiste assez pour qu'on note le code. Fait le 21/11 : partie du guide « Téléphone perdu ou volé » (t161).

## Achat de Tickets Plus
- État : prêt
- Catégorie : Fonction
- Priorité : normal
- Source : avis du 09/11, P6 ; « En cours » (21/11 : vérification de l'achat par le relais à la sortie Store).
- Brancher Google Play Billing et faire vérifier l'achat par le relais (Play Integrity). Dépend du prix (ticket « Prix et contenu de Plus »).

## Lecture des tickets à 100 % avant la sortie Store
- État : en attente de Benoît
- Catégorie : Fonction
- Priorité : normal
- Source : « En cours » (22/11, 28/10).
- Benoît envoie ses tickets mal lus un par un (photo + « Copier la lecture » ou « Signaler une lecture ») ; corriger `parseTicket`, ajouter un ticket inventé équivalent au banc (`tests/donnees/tickets_fictifs.json`, t112). Pas de sauvegarde avec photos chez Benoît : le banc de lecture ne sert pas pour l'historique.

## Lisibilité : taille des textes et contraste
- État : prêt
- Catégorie : Graphisme
- Priorité : normal
- Source : avis du 09/11, G1 et G2. Accueil : 13 textes sur 36 sous 12 px (taille minimale à fixer) ; gris secondaire trop pâle sur les cartes (contraste 4,3 pour 4,5). Maquette d'abord.

## Thème clair
- État : prêt
- Catégorie : Graphisme
- Priorité : normal
- Source : avis du 09/11, G3. Sombre / Clair / Comme le téléphone (lisible en magasin en plein jour). Maquette d'abord.

## Premier quart d'heure d'un nouveau venu
- État : prêt
- Catégorie : Graphisme
- Priorité : normal
- Source : avis du 09/11, G5. Arriver à un premier résultat utile en 2 minutes. Maquette d'abord.

## Présentation gratuit / Plus : fiche Play Store et accueil
- État : prêt
- Catégorie : Graphisme
- Priorité : normal
- Source : `PLAN.md` (Ensuite) ; avis du 09/11, F2 ; « En cours » (04/11).
- Fiche du Play Store (texte, captures) et diapos du premier démarrage avec les nouveautés (groupes, corbeille, rappels, sauvegarde Drive, un achat pour tout le foyer) ; mettre en avant l'import du relevé en un geste (la réponse à « pas de synchro bancaire »). Maquette d'abord.

## Guides de l'Aide à revoir
- État : en attente de Benoît
- Catégorie : Documentation
- Priorité : normal
- Source : `PLAN.md` (Ensuite) ; « En cours » (Guide, 02/11).
- Ses corrections dans les documents « Guide de Tickets » (propriétaire, membre) → `guide/*.md` → `python3 guide/maj.py`.

## Essais à faire par Benoît sur son téléphone
- État : en attente de Benoît
- Catégorie : Test
- Priorité : normal
- Source : « En cours » et `REPRISE.md` (01/12).
- Widgets Épargne et Bourse (28-29/11) ; articles simplifiés (18/11) ; ticket payé en espèces, partagé avec Sylvette (18/11) ; rappels appli fermée et en mode avion (03/11) ; sans réseau en mode avion, Perso et Store (31/10) ; import de relevé depuis BoursoBank, en un geste et avec les 3 exports OFX / QIF / CSV (25/10, 05/11) ; avec Sylvette : sauvegarde Drive de ses « Mes comptes » (05/11) et le Plus du propriétaire dans la version Store (05/11).

## Testeurs hors du foyer, gel des fonctions
- État : en attente de Benoît
- Catégorie : Test
- Priorité : normal
- Source : avis du 09/11, P1 et P2. Geler les nouvelles fonctions jusqu'à la sortie (sauf corrections) ; 5 à 12 testeurs hors du foyer, les regarder faire sans les aider. Lié au test fermé de Google Play (ticket « Compte Google Play »).

## Nom de l'appli : Copek
- État : en attente de Benoît
- Catégorie : Juridique
- Priorité : normal
- Source : `PLAN.md` (Ensuite) ; « En cours » ; décision du 04/11.
- Vérifier la marque (data.inpi.fr, classes 9 et 36, aussi « Copeck » et « Kopek ») et les domaines (copek.fr, copek.app). Identifiant Store déjà fixé : `fr.bpierrard.budget`. Ne rien renommer dans l'appli avant la confirmation ; le changement touche textes, icône, présentation, guides.

## Textes légaux et site de l'appli
- État : en attente de Benoît
- Catégorie : Juridique
- Priorité : normal
- Source : `PLAN.md` (site bpierrard.fr, points ouverts) ; « En cours » (04/11).
- Benoît relit `legal/` (confidentialité, conditions, mentions légales) ; publication sur le site de l'appli (Cloudflare Pages ; adresse à revoir après le déménagement, piste `copek.bpierrard.fr`) ; adresse de contact sur le domaine. Nécessaire avant de passer l'écran de consentement Google « En production ».

## Compte Google Play et statut pour vendre
- État : en attente de Benoît
- Catégorie : Juridique
- Priorité : normal
- Source : avis du 09/11, L1 et L2 ; CLAUDE.md (« Encore à décider »).
- Type de compte Google Play (un compte personnel récent doit faire un test fermé avec une douzaine de testeurs pendant 14 jours, à vérifier chez Google) ; statut pour vendre (micro-entreprise) et coordonnées affichées sur la fiche.

## Prix et contenu de Tickets Plus
- État : en attente de Benoît
- Catégorie : Fonction
- Priorité : normal
- Source : avis du 09/11, P3, P4, P5 ; `PLAN.md` (points ouverts) ; « En cours ».
- Prix (pistes : 4,99 €/an ou 9,99 € à vie, ou achat unique de 15 à 20 € selon l'avis du 09/11) ; essai gratuit de 30 jours ; revoir ce qui est dans Plus (« Qui doit combien à qui » et les groupes sont gratuits ailleurs) ; import de relevé gratuit ou Plus.

## Sortie Store : paquet et fiches
- État : prêt
- Catégorie : Technique
- Priorité : normal
- Source : avis du 09/11, L3 ; `PLAN.md` (Google Cloud) ; « En cours » (reportés à la sortie Store, clé de signature) ; décisions du 02/11.
- Paquet AAB signé (signature gérée par Google Play), envoyé à la main puis depuis GitHub ; écran Licences et « Source : INSEE » ; suppression du foyer ; fiche « Sécurité des données » (statistiques ML Kit) ; QR code lisible par l'appareil photo (lien Play Store + install referrer) ; Google Cloud : empreinte de la clé Google Play, nom définitif, écran de consentement « En production ».

## Restauration : la corbeille et des réglages ne reviennent pas
- État : prêt
- Catégorie : Bug
- Priorité : normal
- **À corriger avant la sortie Store**, d'abord la corbeille ; les choix d'affichage sont secondaires (Benoît, 22/12 09:25).
- Ouvert le 22/12/2026 (ticket « Déménagement 2/6 », test t162). Rien n'est corrigé, à la demande de Benoît.
- La sauvegarde (fichier, ZIP ou Drive : même liste, `backupDump`) ne contient pas : la **corbeille** (tickets supprimés depuis moins de 30 jours, perdus pour de bon) ; « Annuler le dernier import » et « Annuler la restauration » Drive ; le code de Drive s'il diffère de celui du foyer (rare) ; les choix d'affichage (filtre par personne, dernier graphique ouvert, périodes de l'Analyse avancée et du Foyer, sections dépliées du Foyer). Le plan du 27/11 ne le dit pas.
- Déjà prévus par le plan, à refaire à la main : code et empreinte, Écran privé, Rappels, Affichage, Google Drive.
- Pour le ticket 5/6, il suffit, avant la sauvegarde, de reprendre dans la corbeille les tickets à garder et de faire les annulations voulues (étape ajoutée au ticket). Une correction changerait aussi `PERDUES` dans `tests/t162.py`.

## Banc : un relais local planté doit donner un échec
- État : prêt
- Catégorie : Test
- Priorité : normal
- Ouvert le 22/12/2026, validé par Benoît ; à ne pas corriger maintenant.
- Constat (22/12, 12:21) : quand le relais local plante au démarrage, le banc compte quand même t120 et t132 « OK ».
- Cause du plantage : deux relais lancés ensemble réécrivent les mêmes fichiers `w_*.js` (`tests/relais-local/server.mjs`).
- Attendu : un relais planté, ou qui ne répond pas, donne un échec dans la sortie et dans le bilan ; deux relais lancés ensemble n'écrivent plus les mêmes fichiers.
- D'ici là, lancer le banc par `tests/run.sh` (un seul relais), jamais de front avec un relais par test.

## Ménage des documents claude.ai
- État : en attente de Benoît
- Catégorie : Documentation
- Priorité : non urgent
- Source : avis du 09/11, C9 (le reste de C9 est fait : voir le journal du 05/12). Documents du projet claude.ai datés du 01/11 au 04/11 : les retirer ou les marquer périmés (Benoît, côté claude.ai).

## Alléger Budget et le graphique des 12 mois
- État : prêt
- Catégorie : Graphisme
- Priorité : non urgent
- Source : avis du 09/11, G4 (montants sur les barres, légende plus courte). À revoir d'abord : À venir › 12 mois a été refait le 19/11.

## Sécurité : données sur le téléphone
- État : en attente de Benoît
- Catégorie : Sécurité
- Priorité : non urgent
- Source : avis du 09/11, S1 ; « En cours » (21/11, « plus tard ») ; détail sur N:.

## Relais gratuit : combien de foyers
- État : prêt
- Catégorie : Technique
- Priorité : non urgent
- Source : avis du 09/11, A3 ; « En cours » (Workers Paid, décision du 07/11 : seulement quand Plus rapportera). Calculer combien de foyers l'offre gratuite de Cloudflare supporte avant de devoir passer à l'offre payante.

## Étiquette de version : une heure de moins sous Windows
- État : prêt
- Catégorie : Bug
- Priorité : non urgent
- Ouvert le 22/12/2026, validé par Benoît ; à ne pas corriger maintenant.
- Lancé avec le Python de Windows, `build.py --stamp` met l'heure UTC (une heure de moins l'hiver) : il passe par la commande `date` avec `TZ=Europe/Paris`, fuseau que celle de Git Bash ne connaît pas. En attendant : lancer `--stamp` depuis WSL.

## « Lire avec mon IA »
- État : Amélioration, évolution possible
- Catégorie : Fonction
- Source : avis du 09/11, F1 ; « En cours » (Améliorations prévues, 28/10) ; décisions du 28/10 et du 01/11.
- Sur un ticket (puis une facture) : la photo et une consigne toute prête partent par le partage Android vers l'IA déjà sur le téléphone ; la réponse (format fixe) est collée dans Tickets. Détail dans l'archive du journal (« Améliorations prévues »). La lecture par une IA en ligne payée par nous reste mise de côté (28/10) ; si on la reprend : option Plus, avec accord.

## Widget Bourse en économie d'énergie
- État : Amélioration, évolution possible
- Catégorie : Fonction
- Source : avis du 09/11, F3 ; « En cours » (08/11). Afficher « Économie d'énergie : mise à jour en pause » (`PowerManager.isPowerSaveMode()`) au lieu d'une vieille heure.

## Aide à la déclaration d'impôts
- État : Amélioration, évolution possible
- Catégorie : Fonction
- Source : `PLAN.md` (nouvelles fonctions, 1). Dépenses marquées (dons, garde d'enfants, emploi à domicile…), total de l'année par case avec les justificatifs. Gratuit ou Plus à décider.

## Garanties
- État : Amélioration, évolution possible
- Catégorie : Fonction
- Source : `PLAN.md` (nouvelles fonctions, 2). Durée de garantie sur un ticket ou un article, liste « Sous garantie » avec la photo, rappel avant la fin.

## Bilan de l'année en PDF
- État : Amélioration, évolution possible
- Catégorie : Fonction
- Source : `PLAN.md` (nouvelles fonctions, 3). Dépenses par catégorie, épargne, évolution, comparaison avec l'année d'avant.

## Pointage du relevé
- État : Amélioration, évolution possible
- Catégorie : Fonction
- Source : `PLAN.md` (nouvelles fonctions, 4). « Vu sur la banque » sur chaque opération, écart avec le solde de la banque.

## Import de relevé : Grisbi, remboursement rapproché d'un achat
- État : Amélioration, évolution possible
- Catégorie : Fonction
- Source : « En cours » (import d'un relevé, pistes). Lire les fichiers `.gsb` de Grisbi (XML) ; rapprocher un remboursement d'un achat du même montant.

## Lien avec la banque
- État : Amélioration, évolution possible
- Catégorie : Fonction
- Source : décision du 22/10 ; CLAUDE.md (« Encore à décider »). Pistes dans l'ordre : bouton « Ouvrir ma banque » ; synchro DSP2 par un agrégateur payant, seulement dans Plus, à décider. (L'import de relevé est fait.)

## Retirer « Ajouter au foyer » s'il ne sert pas
- État : Amélioration, évolution possible
- Catégorie : Fonction
- Source : « En cours » (à surveiller). Option qui verse ses anciennes données en rejoignant un foyer.

## iPhone et autres langues
- État : Amélioration, évolution possible
- Catégorie : Autre
- Source : avis du 09/11, A4. Android seulement et français seulement : un couple avec un iPhone ne peut pas utiliser le foyer. Rien à faire avant la sortie.

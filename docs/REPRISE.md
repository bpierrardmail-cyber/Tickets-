# REPRISE : Tickets
Mis à jour : 2026-12-22 (clôture du cloud, séance de 20:28) · d'après le journal du 22/12/2026 · branche : claude/tender-tesla-x0scp2

## Objectif en cours
Déménagement vers app.bpierrard.fr puis dépôt privé (très urgent, `docs/tickets/SPEC-demenagement.md`) : 1/6 à 5/6 faits. Travail au téléphone (très urgent) : une séance faite dans le vrai cloud, fusionnée et rattrapée le 22/12 ; reste le vrai essai de deux conversations à la suite.

## Où on en est
- **Appli** : le téléphone de Benoît est à `https://app.bpierrard.fr` (APK Perso beta-159). Deux APK (Perso, Store) dans la release `apk-beta`.
- **Cloud** : `/cloture-cloud`, règles dans `CLAUDE.md` (« Dans le cloud »), `outils/cloud-installation.sh` et `outils/banc-cloud.sh`. Conversations à la suite, puis une seule fusion : raccourci « Rattrapage Tickets » du PC (`outils/rattrapage.mjs`, fiche puis O ou N ; essayé sur des dépôts temporaires, `tests/README.md`).
- **Banc** : e4a00a4 (cloud), 85 suites, 1 en échec (t154, réussi deux fois relancé seul ; `docs/banc.json`). Dans le cloud : `sh outils/banc-cloud.sh`, sans variable à régler (corrigé le 22/12, tests rapides sans échec). Sur le PC : WSL, clone `~/tickets` (`tests/README.md`).
- **Suivi** : `docs/backlog.md`, `docs/journal/`, `docs/seances/`, `docs/decisions/`. Détail : `CLAUDE.md`.
- **Sauvegardes** à chaque clôture du PC : push origin, nas `--all` et `--tags`, bundle OneDrive vérifié.

## Prochaine action
1. Benoît : fusionner la branche `claude/tender-tesla-x0scp2` (raccourci « Rattrapage Tickets » du PC). Elle est close et peut servir de première conversation à l'essai des deux à la suite : dans ce cas, faire d'abord le point 2.
2. Benoît, au téléphone : une seconde conversation courte, finie par `/cloture-cloud` ; elle doit dire qu'elle repart de `claude/tender-tesla-x0scp2`.
3. Benoît, sur le PC, sans travail en cours dessus : double-clic sur « Rattrapage Tickets », lire la fiche (une seule question), répondre O, puis coller le résumé à Claude Code (ticket « Travail au téléphone et reprise sur le PC »).
4. Si Benoît le demande : faire garder à t154 l'erreur du faux membre.
- Ticket 6/6 : pas avant le 29/12/2026, sauf décision contraire de Benoît.
- Fichier sans chiffrement du déménagement : Benoît le supprime du téléphone et du PC. Si l'échange de tickets avec Sylvette ne marche pas : ouvrir un ticket Bug.
- Séance `claude-commun` à voir : étendre à tous les projets « demander avant d'enregistrer un fichier venant d'Internet ».

## À décider par Benoît
- **Factures d'eau en photos** (31/10) : réimportées ? Détail : `docs/journal/archive-2026-JOURNAL.md`, « En cours ».
- **Provisions reliées** (01/11) : vérifiées sur tes données, sans doublon ? Même endroit.

## Reprendre ailleurs
- Claude Code : `CLAUDE.md` renvoie ici. Autre conversation Claude : lui joindre `docs/REPRISE.md` et `CLAUDE.md`.

## Pièges connus
- On modifie `src/`, jamais `beta/index.html` ; `python3 outils/build.py --stamp` avant chaque commit qui touche l'appli.
- Banc : dans le clone `~/tickets` de WSL (jamais modifié, `git pull` avant chaque passage), pas sur `/mnt/d` (CRLF). Contrôle du clone par contenu (`git diff --quiet HEAD`).
- Ne jamais commiter `D:\atelier\dev\tickets` depuis WSL : son git y voit les fins de ligne Windows comme des modifications (22/12) et les enregistrerait.
- Tests du foyer : ils suivent la vraie heure ; les données inventées sont datées d'octobre 2026.
- Code Android vérifié seulement par la compilation GitHub (`apk-beta.yml`) : suivre `gh run list`.
- Dépôt public : jamais de vraies données, ni la clé de signature, ni d'adresse mail personnelle ; tickets Sécurité en une ligne neutre.
- `build.py --stamp` : le lancer depuis WSL (sous Windows, une heure de moins).
- Ne pas lancer deux relais de test dans le même clone (fichiers `w_*.js` partagés) ; lancer le banc par `tests/run.sh`.
- `node outils/rattrapage.mjs` : depuis PowerShell seulement ; Benoît seul répond O ou N. Le lancer avant de travailler sur le PC : si `main` avance pendant qu'une branche du téléphone attend, la conversation suivante du cloud s'arrête pour demander.
- `git push nas` refusé : le signaler, jamais `--force`.

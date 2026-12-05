# REPRISE : Tickets
Mis à jour : 2026-12-05 (clôture) · d'après le journal du 05/12/2026 · branche : main

## Objectif en cours
Faire tourner le banc de tests dans WSL (Ubuntu) sur ce PC, pour obtenir le premier bilan réel du banc dans SUIVI.pdf. L'appli n'a pas changé depuis le 29/11.

## Où on en est
- **Deux APK Android** compilés à chaque changement (release `apk-beta`) : Perso (avec la Bourse, charge l'appli en ligne et en garde une copie) et Store (tout dans l'APK, fonctions ✦ Plus, achat pas encore branché). Derniers travaux de l'appli : widgets Épargne et Bourse (28-29/11).
- **Suivi** : `docs/backlog.md` (41 tickets : 2 urgents, 25 normaux, 4 non urgents, 10 améliorations ; priorités proposées, à valider par Benoît sur SUIVI.pdf), `docs/journal/AAAA-MM-JJ.md` (l'ancien `JOURNAL.md` est archivé entier dans `docs/journal/archive-2026-JOURNAL.md`), `docs/decisions/DECISIONS-2026.md`. Le détail du code et des règles est dans `CLAUDE.md`.
- **Banc** : `sh tests/run.sh` (tests rapides `tests/unit`, puis tests d'écran Playwright, environ 45 min) ; `sh tests/run.sh unit` pour les rapides seuls. Depuis le 05/12, `run.sh` écrit `tests/resultats/bilan.json` (suite complète, copié par `/cloture` dans `docs/banc.json`) ou `bilan-rapide.json` (`unit`, jamais copié) : `tests/bilan.py`. **Le banc ne tourne pas sous Windows** (pas de `python3` ni de Playwright) : pas encore de `docs/banc.json`.
- **Sauvegardes du dépôt** à chaque clôture : `git push origin main`, `git push nas --all` et `--tags`, bundle OneDrive vérifié (voir `CLAUDE.md`, « Fin de séance »).

## Prochaine action
1. **Banc dans WSL** (ticket « Banc : faire tourner tests/run.sh dans WSL (Ubuntu) sur ce PC ») : écrire la liste des commandes d'installation (WSL Ubuntu, Python 3, `playwright` + Chromium, `numpy`, `opencv-python`, Node 22.5 ou plus, pdf.js pour t90) et **la montrer à Benoît avant de lancer quoi que ce soit** ; puis, avec son accord, installer et lancer `sh tests/run.sh` (environ 45 min) dans WSL, depuis le dépôt.
2. Ensuite, au choix de Benoît : le déménagement vers app.bpierrard.fr (il lance `/planifier`), ou les tickets techniques prêts.
Détail de chaque ticket : `docs/backlog.md`.

## Questions pour Benoît
- Priorités proposées du backlog : à valider sur SUIVI.pdf.
- **Factures d'eau en photos** (31/10) : réimportées ? Détail : `docs/journal/archive-2026-JOURNAL.md`, « En cours ».
- **Provisions reliées** (01/11) : vérifiées sur tes données, sans doublon ? Détail : `docs/journal/archive-2026-JOURNAL.md`, « En cours ».
- Déménagement : le téléphone de Sylvette a-t-il l'appli Perso ou Store ?

## Reprendre ailleurs
- Claude Code ouvert sur le dépôt : `CLAUDE.md` est lu tout seul et renvoie ici.
- Autre conversation Claude : lui joindre `docs/REPRISE.md` et `CLAUDE.md` (le dépôt devient privé : voir le ticket « Déménagement vers app.bpierrard.fr, puis dépôt privé »).

## Pièges connus
- On modifie `src/`, jamais `beta/index.html` ; `python3 outils/build.py --stamp` avant chaque commit qui touche l'appli (une empreinte CSP fausse empêche l'appli de démarrer).
- Le code Android n'est vérifié que par la compilation GitHub (`apk-beta.yml`) : suivre `gh run list`.
- Dépôt public : jamais de vraies données, ni la clé de signature, ni d'adresse mail personnelle ; tickets Sécurité en une ligne neutre.
- Banc : dans WSL, clone `~/tickets` (jamais modifié, `git pull` avant chaque passage), pas sur `/mnt/d` (fichiers en CRLF : `run.sh` plante, bilan « +modifs ») ; marche à suivre dans `tests/README.md`.
- `git push nas` refusé : le signaler, jamais `--force`.

# REPRISE : Tickets
Mis à jour : 2026-12-05 · d'après le journal du 05/12/2026 · branche : main

## Objectif en cours
Passer le suivi au format `docs/` commun aux projets (fait le 05/12), puis faire écrire par `tests/run.sh` un bilan du banc pour SUIVI.pdf. Aucune modification de l'appli.

## Où on en est
- **Deux APK Android** compilés à chaque changement (release `apk-beta`) : Perso (avec la Bourse, charge l'appli en ligne et en garde une copie) et Store (tout dans l'APK, fonctions ✦ Plus, achat pas encore branché). Derniers travaux de l'appli : widgets Épargne et Bourse (28-29/11).
- **Suivi** : `docs/backlog.md` (42 tickets, priorités proposées, à valider par Benoît sur SUIVI.pdf), `docs/journal/AAAA-MM-JJ.md` (l'ancien `JOURNAL.md` est archivé entier dans `docs/journal/archive-2026-JOURNAL.md`), `docs/decisions/DECISIONS-2026.md`. Le détail du code et des règles est dans `CLAUDE.md`.
- **Banc** : `sh tests/run.sh` (tests rapides `tests/unit`, puis tests d'écran Playwright, environ 45 min) ; `sh tests/run.sh unit` pour les rapides seuls. Pas encore de bilan `docs/banc.json`.
- **Sauvegardes du dépôt** à chaque clôture : `git push origin main`, `git push nas --all` et `--tags`, bundle OneDrive vérifié (voir `CLAUDE.md`, « Fin de séance »).

## Prochaine action
1. **Bilan du banc** (ticket « Banc : tests/run.sh écrit le bilan… ») : proposer à Benoît le contenu du bilan (suite rapide ou complète, suites, fichiers couverts, format § 3 de `N:\00_SYSTEME\SPEC-SUIVI.md`), le lui montrer, puis l'écrire avec son accord.
2. Ensuite, au choix de Benoît : le déménagement vers app.bpierrard.fr (il lance `/planifier`), ou les tickets techniques prêts.
Détail de chaque ticket : `docs/backlog.md`.

## Questions pour Benoît
- Priorités proposées du backlog : à valider sur SUIVI.pdf.
- **Factures d'eau en photos** (31/10) : les a-t-il réimportées (ses 6 photos d'un coup), après avoir supprimé la mauvaise facture « Région » à 304,06 € si elle avait été enregistrée ?
- **Provisions reliées** (01/11) : sur ses données, « Eau » et « Amazon » sont-ils devenus « Provision · Eau » / « Provision · Amazon » sans doublon, les autres provisions ont-elles leur frais depuis novembre, et la facture Région Minière du 02/11 est-elle dans le compte et retirée de « Eau » ?
- Déménagement : le téléphone de Sylvette a-t-il l'appli Perso ou Store ?

## Reprendre ailleurs
- Claude Code ouvert sur le dépôt : `CLAUDE.md` est lu tout seul et renvoie ici.
- Autre conversation Claude : lui joindre `docs/REPRISE.md` et `CLAUDE.md` (le dépôt devient privé : voir le ticket « Déménagement vers app.bpierrard.fr, puis dépôt privé »).

## Pièges connus
- On modifie `src/`, jamais `beta/index.html` ; `python3 outils/build.py --stamp` avant chaque commit qui touche l'appli (une empreinte CSP fausse empêche l'appli de démarrer).
- Le code Android n'est vérifié que par la compilation GitHub (`apk-beta.yml`) : suivre `gh run list`.
- Dépôt public : jamais de vraies données, ni la clé de signature, ni d'adresse mail personnelle ; tickets Sécurité en une ligne neutre.
- `git push nas` refusé : le signaler, jamais `--force`.

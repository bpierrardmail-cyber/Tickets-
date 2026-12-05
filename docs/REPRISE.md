# REPRISE : Tickets
Mis à jour : 2026-12-05 (clôture, 3e séance) · d'après le journal du 05/12/2026 · branche : main

## Objectif en cours
Remettre le banc de tests au vert (reste t154, seul test en échec sur 84), puis le déménagement vers app.bpierrard.fr (très urgent). L'appli n'a pas changé depuis le 29/11.

## Où on en est
- **Deux APK Android** compilés à chaque changement (release `apk-beta`) : Perso (avec la Bourse, charge l'appli en ligne et en garde une copie) et Store (tout dans l'APK, fonctions ✦ Plus, achat pas encore branché).
- **Suivi** : `docs/backlog.md` (41 tickets, priorités validées par Benoît le 05/12 sauf le ticket t154 ouvert ensuite), `docs/journal/`, `docs/decisions/DECISIONS-2026.md`. Détail du code et des règles : `CLAUDE.md`.
- **Banc** : tourne dans WSL (Ubuntu 24.04), dans le clone `~/tickets`, réservé au banc. Marche à suivre complète (installation, lancement, recopie du bilan) : `tests/README.md`, « Sur le PC de Benoît ». Il faut la police Roboto (`fonts-roboto`), sinon t76 et t141 échouent. Dernier bilan le 05/12 : `docs/banc.json` (commit d42968f), 83 suites sur 84 OK, 19 min ; échec : t154 (le test n'ouvre plus la fiche du ticket de test).
- **Sauvegardes du dépôt** à chaque clôture : push origin, nas `--all` et `--tags`, bundle OneDrive vérifié (`CLAUDE.md`, « Fin de séance »).

## Prochaine action
1. Ticket « Banc : t154 n'ouvre plus la fiche du ticket de test » : lire `tests/t154.py` (lignes 76 à 83), relancer seul (`wsl -d Ubuntu-24.04 -- bash -lic 'cd ~/tickets && git pull -q && sh tests/run.sh -j 1 t154'`) et corriger le chemin de navigation du test, pas l'appli ; montrer la correction à Benoît avant de l'écrire.
2. Puis un passage complet (commande de `tests/README.md`, en arrière-plan), et `/cloture` copie le nouveau bilan.
3. Ensuite : le déménagement vers app.bpierrard.fr (très urgent ; Benoît lance `/planifier`).

## Questions pour Benoît
- Priorité du ticket t154 : urgent (proposée).
- **Factures d'eau en photos** (31/10) : réimportées ? Détail : `docs/journal/archive-2026-JOURNAL.md`, « En cours ».
- **Provisions reliées** (01/11) : vérifiées sur tes données, sans doublon ? Même endroit.
- Déménagement : le téléphone de Sylvette a-t-il l'appli Perso ou Store ?

## Reprendre ailleurs
- Claude Code ouvert sur le dépôt : `CLAUDE.md` est lu tout seul et renvoie ici.
- Autre conversation Claude : lui joindre `docs/REPRISE.md` et `CLAUDE.md`.

## Pièges connus
- On modifie `src/`, jamais `beta/index.html` ; `python3 outils/build.py --stamp` avant chaque commit qui touche l'appli.
- Banc : dans le clone `~/tickets` de WSL (jamais modifié, `git pull` avant chaque passage), pas sur `/mnt/d` (fichiers en CRLF : `run.sh` plante, bilan « +modifs »). Contrôle du clone par contenu (`git diff --quiet HEAD`), pas par `git status`.
- Code Android vérifié seulement par la compilation GitHub (`apk-beta.yml`) : suivre `gh run list`.
- Dépôt public : jamais de vraies données, ni la clé de signature, ni d'adresse mail personnelle ; tickets Sécurité en une ligne neutre.
- `git push nas` refusé : le signaler, jamais `--force`.

# REPRISE : Tickets
Mis à jour : 2026-12-22 (clôture) · d'après le journal du 22/12/2026 · branche : main

## Objectif en cours
Le déménagement vers app.bpierrard.fr, puis le dépôt privé (très urgent), découpé le 22/12 en six tickets (`docs/tickets/SPEC-demenagement.md`, ADR-0001). Le code de l'appli (`src/`) n'a pas changé depuis le 29/11 ; le 22/12 : service worker, manifeste, fichiers du site et copie hors ligne Android. La répétition à blanc (2/6, test t162) est faite : sauvegarde puis restauration d'une adresse à l'autre sans perte dans les comptes, photos et foyer. Le site (3/6) est en ligne et contrôlé : `https://app.bpierrard.fr`, vide ; le téléphone de Benoît utilise encore l'ancienne adresse.

## Où on en est
- **Deux APK Android** compilés à chaque changement (release `apk-beta`) : Perso (avec la Bourse, charge l'appli en ligne et en garde une copie) et Store (tout dans l'APK, fonctions ✦ Plus, achat pas encore branché).
- **Suivi** : `docs/backlog.md`, `docs/journal/`, `docs/seances/`, `docs/decisions/DECISIONS-2026.md`. Détail du code et des règles : `CLAUDE.md`.
- **Banc** : dans WSL (Ubuntu 24.04), clone `~/tickets` réservé au banc ; marche à suivre : `tests/README.md`, « Sur le PC de Benoît ». Dernier bilan : `docs/banc.json` (e727c06, 22/12) ; 18 min avec `run.sh`, moins de 5 min le 22/12 avec les tests du foyer en parallèle (script non gardé dans le dépôt). t162 ajouté et t90 corrigé après ce bilan : passés seuls (22/12).
- **GitHub dépôt principal, NAS en sauvegarde** : décidé, mais en vigueur seulement après les essais ; d'ici là, fin de séance inchangée.
- **Sauvegardes du dépôt** à chaque clôture : push origin, nas `--all` et `--tags`, bundle OneDrive vérifié (`CLAUDE.md`, « Fin de séance »).

## Prochaine action
1. Claude Code, quand Benoît dit « tu peux intégrer » : ticket « Déménagement 4/6 » (`docs/tickets/DEM-4-apk-perso.md`), APK Perso vers `app.bpierrard.fr`. Benoît n'installe pas cet APK avant ses sauvegardes (5/6).
2. Puis Benoît : ticket 5/6, les données.
- Faits : 1/6, 2/6 et 3/6. Le 5/6 (`docs/tickets/DEM-5-donnees.md`) a ses listes avant et après : corbeille, code du foyer, une seule sauvegarde complète (ZIP) sans chiffrement, refaite juste avant d'installer le nouvel APK et copiée sur le PC par câble (chiffrée : facultative).
- Bug « Restauration : la corbeille et des réglages ne reviennent pas » : normal, à corriger avant la sortie Store.
- Séance `claude-commun` à voir : étendre à tous les projets « demander avant d'enregistrer un fichier venant d'Internet ».

## À décider par Benoît
- Priorité du ticket « Travail au téléphone et reprise sur le PC » : urgent (proposée).
- **Factures d'eau en photos** (31/10) : réimportées ? Détail : `docs/journal/archive-2026-JOURNAL.md`, « En cours ».
- **Provisions reliées** (01/11) : vérifiées sur tes données, sans doublon ? Même endroit.

## Reprendre ailleurs
- Claude Code ouvert sur le dépôt : `CLAUDE.md` est lu tout seul et renvoie ici.
- Autre conversation Claude : lui joindre `docs/REPRISE.md` et `CLAUDE.md`.

## Pièges connus
- On modifie `src/`, jamais `beta/index.html` ; `python3 outils/build.py --stamp` avant chaque commit qui touche l'appli.
- Banc : dans le clone `~/tickets` de WSL (jamais modifié, `git pull` avant chaque passage), pas sur `/mnt/d` (CRLF). Contrôle du clone par contenu (`git diff --quiet HEAD`).
- Ne jamais commiter `D:\atelier\dev\tickets` depuis WSL : son git y voit les fins de ligne Windows comme des modifications (22/12) et les enregistrerait.
- Tests du foyer : ils suivent la vraie heure ; les données inventées sont datées d'octobre 2026.
- Code Android vérifié seulement par la compilation GitHub (`apk-beta.yml`) : suivre `gh run list`.
- Dépôt public : jamais de vraies données, ni la clé de signature, ni d'adresse mail personnelle ; tickets Sécurité en une ligne neutre.
- `git push nas` refusé : le signaler, jamais `--force`.

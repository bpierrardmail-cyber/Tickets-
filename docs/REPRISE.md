# REPRISE : Tickets
Mis à jour : 2026-12-22 (clôture de la séance de 12:09) · d'après le journal du 22/12/2026 · branche : main

## Objectif en cours
Le déménagement vers app.bpierrard.fr, puis le dépôt privé (très urgent), découpé le 22/12 en six tickets (`docs/tickets/SPEC-demenagement.md`, ADR-0001). Le 22/12 : service worker, manifeste, fichiers du site, copie hors ligne Android et, dans `src/`, la correction de « Articles partagés » à la restauration. La répétition à blanc (2/6, test t162) est faite : sauvegarde puis restauration d'une adresse à l'autre sans perte dans les comptes, photos et foyer. Le téléphone de Benoît est passé à `https://app.bpierrard.fr` (5/6, APK Perso beta-159) : données conformes, Drive réactivé ; le ticket reste ouvert.

## Où on en est
- **Deux APK Android** compilés à chaque changement (release `apk-beta`) : Perso (avec la Bourse, charge l'appli en ligne et en garde une copie) et Store (tout dans l'APK, fonctions ✦ Plus, achat pas encore branché).
- **Suivi** : `docs/backlog.md`, `docs/journal/`, `docs/seances/`, `docs/decisions/DECISIONS-2026.md`. Détail du code et des règles : `CLAUDE.md`.
- **Banc** : dans WSL (Ubuntu 24.04), clone `~/tickets` réservé au banc ; marche à suivre : `tests/README.md`, « Sur le PC de Benoît ». Dernier bilan : 959fc5b (`docs/banc.json`, 22/12, 85 suites, 0 échec, 4 min en lançant les tests de front) ; environ 20 min avec `run.sh`.
- **GitHub dépôt principal, NAS en sauvegarde** : décidé, mais en vigueur seulement après les essais ; d'ici là, fin de séance inchangée.
- **Sauvegardes du dépôt** à chaque clôture : push origin, nas `--all` et `--tags`, bundle OneDrive vérifié (`CLAUDE.md`, « Fin de séance »).

## Prochaine action
1. Benoît, le soir du 22/12 : ticket « Déménagement 5/6 » (`docs/tickets/DEM-5-donnees.md`) : échange de tickets avec Sylvette (dans les deux sens), Écran privé, vérifier que les rappels arrivent, puis supprimer partout le fichier sans chiffrement. Le dire à Claude Code, qui ferme le ticket.
2. Puis, après quelques jours sans souci : ticket 6/6.
- Faits : 1/6 à 4/6. Mode avion avant la restauration : pas essayé (ne peut plus l'être tel quel) ; à Benoît de dire si ce critère est abandonné.
- Bugs ouverts le 22/12 : « Restauration : la corbeille et des réglages ne reviennent pas » (normal, avant la sortie Store) ; « Étiquette de version : une heure de moins sous Windows » (non urgent).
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
- `build.py --stamp` : le lancer depuis WSL (sous Windows, une heure de moins).
- Ne pas lancer deux relais de test en même temps : ils réécrivent les mêmes fichiers `tests/relais-local/w_*.js`.
- `git push nas` refusé : le signaler, jamais `--force`.

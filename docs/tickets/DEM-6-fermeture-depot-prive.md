# Déménagement 6/6 : fermer l'ancienne adresse, dépôt privé

Spec : `SPEC-demenagement.md`. État, catégorie et priorité : `docs/backlog.md`.

- Taille : M · Domaine : dépôt, livraison · Risque : élevé (l'ancienne adresse ferme ; publication, relais et APK dépendent du dépôt)
- Profil : Benoît (réglages GitHub), puis Claude Code avec l'agent `relecteur` ; modèle Opus, effort moyen
- Dépend de : ticket 5 (fermé le 22/12), puis quelques jours sans souci
- **Pas avant le 29/12/2026**, sauf décision contraire de Benoît (22/12, 13:18)

## À faire
1. Benoît : étape 6 du plan du 27/11 (GitHub Pages désactivé, dépôt en privé, budget Actions à 0 €). Le compte GitHub est gardé.
2. Claude Code : retirer `index.html`, `manifest.webmanifest` et `icon.svg` de la racine s'ils ne servent plus ; ranger la source du service worker dans `src/` et adapter `build.py` et t90 (une seule adresse).
3. Claude Code : `CLAUDE.md`, `docs/REPRISE.md`, `tests/README.md` et en-tête du backlog (règles « tant que le dépôt est public », accès au dépôt, téléchargement des APK).
4. Claude Code : `TkOfflineClient` efface l'ancienne copie hors ligne `tk-offline-page.html`, gardée jusque-là pour le retour en arrière (nouvel APK Perso à installer).

## Critères d'acceptation
- [ ] L'ancienne adresse ne sert plus l'appli ; le dépôt n'est plus visible sans connexion.
- [ ] Un envoi sur `main` qui touche `beta/` republie `app.bpierrard.fr` (étiquette `build` à jour en ligne).
- [ ] Le relais se déploie encore ; les deux APK se compilent, se signent et se téléchargent une fois connecté à GitHub.
- [ ] Clone WSL du banc et `git push origin main` fonctionnent encore depuis le PC ; banc complet sans échec.
- [ ] Minutes GitHub Actions relevées par Benoît une semaine après : consommation compatible avec le quota gratuit.
- [ ] L'ancienne copie `tk-offline-page.html` est effacée, jamais celle de la nouvelle adresse (ligne de code à l'appui) ; l'appli Perso se rouvre en mode avion.

## Hors périmètre
Tâche DSM et clé de déploiement (Benoît avec Cowork), « Travail au téléphone et reprise sur le PC » (ticket à part, fait sans attendre celui-ci : décision du 22/12, 13:18), données réelles ou secrets à ajouter au dépôt : toujours interdits, même en privé.

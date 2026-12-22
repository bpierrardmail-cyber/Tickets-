# Déménagement 4/6 : APK Perso vers app.bpierrard.fr

Spec : `SPEC-demenagement.md`. État, catégorie et priorité : `docs/backlog.md`.

- Taille : S · Domaine : appli Android · Risque : élevé (compilation ; l'appli s'ouvrira vide)
- Profil : Claude Code, puis agent `relecteur` ; modèle Opus, effort moyen
- Dépend de : tickets 2 et 3 validés, « tu peux intégrer » de Benoît

## À faire
1. `app-android/capacitor.config.json` : `server.url` = `https://app.bpierrard.fr/` (avec la barre finale : l'appli s'ouvre ainsi sans passer par une redirection), `allowNavigation` = `app.bpierrard.fr`.
2. `app-android/www/index.html` : bouton « Réessayer » vers la nouvelle adresse.
3. `CLAUDE.md` (adresse servie, tableau du dépôt) et commentaire de `wrangler.jsonc`.
4. `TkOfflineClient.java` : nom de la copie hors ligne tiré de l'adresse de l'appli, utilisé partout (`hasCopy`, `load`, `save` et fichier temporaire). L'ancienne copie `tk-offline-page.html` n'est pas effacée : elle sert en cas de retour en arrière (effacement : ticket 6).
5. Avant l'envoi, prévenir Benoît : ne pas installer cet APK avant sa sauvegarde (ticket 5).

## Critères d'acceptation
- [ ] Plus aucune mention de `github.io` dans `app-android/`.
- [ ] Compilation GitHub réussie pour les deux APK ; empreinte SHA-1 de signature identique à celle de la compilation précédente.
- [ ] Configuration affichée par la compilation Store sans adresse en ligne (`server` = `androidScheme` seul).
- [ ] `TkOfflineClient` : la page `/` et `/index.html` sont reconnues à la racine (relecture de `isAppPage`), comme établi au ticket 1 ; l'essai en mode avion se fait au ticket 5, avant la restauration.
- [ ] À la nouvelle adresse, l'ancienne copie `tk-offline-page.html` n'est jamais servie ni effacée, ligne de code à l'appui.

## Hors périmètre
Installation et données (ticket 5), effacement de l'ancienne copie hors ligne (ticket 6), nom et icône de l'appli.

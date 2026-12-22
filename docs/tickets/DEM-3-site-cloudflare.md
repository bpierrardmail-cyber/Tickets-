# Déménagement 3/6 : site Cloudflare Pages et app.bpierrard.fr

Spec : `SPEC-demenagement.md`. État, catégorie et priorité : `docs/backlog.md`.

- Taille : S · Domaine : hébergement, DNS · Risque : élevé (DNS du domaine, qui sert aussi aux e-mails et au site)
- Profil : Benoît (Cloudflare, puis IONOS) ; Claude Code vérifie en lecture seule, modèle Sonnet, effort faible
- Dépend de : ticket 1 envoyé sur `main`

## À faire
Étapes 2 et 3 du plan du 27/11, dans cet ordre : projet Pages (dossier publié `beta`, aucune commande d'assemblage), première publication réussie, domaine ajouté dans Cloudflare, puis une seule ligne chez IONOS (CNAME `app`). Ne pas activer les options de Cloudflare qui modifient la page ou y ajoutent un script (statistiques, par exemple) : l'empreinte CSP bloquerait ce script.

## Critères d'acceptation
Benoît :
- [ ] `https://app.bpierrard.fr` ouvre l'appli, vide, avec le cadenas ; rien n'y est créé.
- [ ] Le site `www.bpierrard.fr` s'affiche comme avant ; un e-mail envoyé à une adresse du domaine arrive.
- [ ] Publication limitée à `beta/*`, aperçus des autres branches coupés.

Claude Code (`curl`) :
- [ ] La page servie a le même SHA-256 que `beta/index.html` de `main`.
- [ ] Les en-têtes de `_headers` sont présents ; un fichier inventé renvoie 404.
- [ ] Réponse de `/index.html` et `/index.html?v=1` notée dans le journal (code, adresse d'arrivée) et conforme à ce que t90 imite ; sinon t90 est corrigé avant le ticket 4.
- [ ] `/CLAUDE.md`, `/docs/REPRISE.md` et `/relais/foyer.js` renvoient 404.

## Hors périmètre
Domaine du relais (ticket « Domaine définitif du relais, foyers en Europe »), site des textes légaux, ménage des autres lignes IONOS.

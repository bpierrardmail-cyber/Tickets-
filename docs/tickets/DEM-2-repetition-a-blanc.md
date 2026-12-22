# Déménagement 2/6 : répétition à blanc, sauvegarde puis restauration entre deux adresses

Spec : `SPEC-demenagement.md`. État, catégorie et priorité : `docs/backlog.md`.

- Taille : S · Domaine : sauvegarde, foyer · Risque : élevé (dernier contrôle avant les données réelles ; le test n'utilise que des données inventées)
- Profil : agent `testeur`, puis `relecteur` ; modèle Opus, effort moyen
- Dépend de : ticket 1

## À faire
Un test Playwright (nouveau `tNN.py`, bâti sur `foyer_base.py` comme t150) : un propriétaire avec foyer, photos, plusieurs comptes et Bourse à l'ancienne adresse ; sauvegarde complète chiffrée ; restauration à la nouvelle adresse, vide.

## Critères d'acceptation
- [ ] Mêmes nombres de tickets et de photos, mêmes soldes de chaque compte, même valeur de la Bourse aux deux adresses.
- [ ] Le foyer revient avec le code de secours ; un membre garde son accès sans nouveau QR code et reçoit un ticket ajouté ensuite.
- [ ] L'appli vide, avant la restauration, n'envoie aucune sauvegarde Drive (faux `TicketsNative`, aucun appel `driveStage`).
- [ ] Le test compare les clés enregistrées avant et après ; toute clé perdue figure dans une liste écrite, et cette liste est comparée aux « réglages à refaire » du plan (étape 5, point 8). Un écart est signalé à Benoît avant le ticket 5.
- [ ] Test ajouté au banc et à `tests/README.md`.

## Hors périmètre
Corriger le contenu de la sauvegarde (un manque trouvé devient un ticket Bug) ; essai avec de vraies données.

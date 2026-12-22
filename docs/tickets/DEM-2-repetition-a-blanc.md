# Déménagement 2/6 : répétition à blanc, sauvegarde puis restauration entre deux adresses

Spec : `SPEC-demenagement.md`. État, catégorie et priorité : `docs/backlog.md`.

- Taille : S · Domaine : sauvegarde, foyer · Risque : élevé (dernier contrôle avant les données réelles ; le test n'utilise que des données inventées)
- Profil : agent `testeur`, puis `relecteur` ; modèle Opus, effort moyen
- Dépend de : ticket 1

## À faire
Un test Playwright (nouveau `tNN.py`, bâti sur `foyer_base.py` comme t150) : un propriétaire avec foyer, photos, plusieurs comptes et Bourse à l'ancienne adresse ; sauvegarde complète chiffrée ; restauration à la nouvelle adresse, vide.

## Critères d'acceptation
- [x] Mêmes nombres de tickets et de photos, mêmes soldes de chaque compte, même valeur de la Bourse aux deux adresses.
- [x] Le foyer revient avec le code de secours ; un membre garde son accès sans nouveau QR code et reçoit un ticket ajouté ensuite.
- [x] L'appli vide, avant la restauration, n'envoie aucune sauvegarde Drive (faux `TicketsNative`, aucun appel `driveStage`).
- [x] Le test compare les clés enregistrées avant et après ; toute clé perdue figure dans une liste écrite, et cette liste est comparée aux « réglages à refaire » du plan (étape 5, point 8). Un écart est signalé à Benoît avant le ticket 5.
- [x] Test ajouté au banc et à `tests/README.md`.

## Hors périmètre
Corriger le contenu de la sauvegarde (un manque trouvé devient un ticket Bug) ; essai avec de vraies données.

## Résultat (22/12, `tests/t162.py`)
Rien de perdu dans les comptes : tickets, photos d'origine (octet pour octet ; les petites photos sont refaites, donc recompressées pour un ancien ticket sans photo d'origine), soldes, épargne, Bourse et foyer identiques. Drive n'envoie rien tant que l'appli est vide, et ne repart pas non plus après la restauration : à réactiver.

| Ne revient pas | Dans le plan (étape 5, point 8) ? |
|---|---|
| Code et empreinte, Écran privé, Rappels, Affichage, Google Drive | Oui |
| **Corbeille** (tickets supprimés depuis moins de 30 jours) | **Non** |
| « Annuler la restauration » Drive (copie d'avant, 30 jours) et « Annuler le dernier import » | **Non** |
| Code de Drive, s'il diffère de celui du foyer (rare) | **Non** ; sinon il revient avec le foyer |
| Filtre par personne, derniers graphiques ouverts, périodes de l'Analyse avancée et du Foyer, sections dépliées, dernier sous-onglet du menu | **Non** (se refont en touchant l'écran) |
| Dates de la dernière sauvegarde, alertes de budget déjà envoyées, accueil déjà vu | Non, sans effet durable (une alerte de budget peut revenir une fois) |

Écart signalé à Benoît ; ticket Bug « Restauration : la corbeille et des réglages ne reviennent pas ».
Pas vu par ce test (faux Android) : widgets, rappels déjà programmés et vrai Drive, à vérifier sur le téléphone au ticket 5.

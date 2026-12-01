# Reprendre Tickets dans une nouvelle conversation

État au 01/12/2026. Ce fichier est un point d'entrée court ; **`CLAUDE.md`** (le code, les règles) et **`JOURNAL.md`** (l'état, les décisions, l'historique) font foi.

## Texte à donner à Claude

> Bonjour Claude. On reprend mon appli Tickets (dépôt GitHub bpierrardmail-cyber/Tickets-). Lis REPRISE.md, puis CLAUDE.md et JOURNAL.md (État actuel, En cours, Décisions, puis le haut de l'Historique), et dis-moi en quelques lignes où on en est avant de toucher à quoi que ce soit.

Sans accès à GitHub, donner les liens directs (ou joindre les fichiers si le dépôt devient privé) :
- https://raw.githubusercontent.com/bpierrardmail-cyber/Tickets-/main/REPRISE.md
- https://raw.githubusercontent.com/bpierrardmail-cyber/Tickets-/main/CLAUDE.md
- https://raw.githubusercontent.com/bpierrardmail-cyber/Tickets-/main/JOURNAL.md

## Règles de travail (rappel, détail dans CLAUDE.md)

- Réponses en français, courtes et concrètes.
- Montrer une maquette ou une proposition avant de modifier ; Benoît dit « tu peux intégrer » quand il veut qu'on le fasse.
- On modifie `src/`, jamais `beta/index.html` ; `python3 outils/build.py --stamp` avant chaque commit.
- Commits en français, préfixe « β » s'ils touchent l'appli, poussés sur `main` ; `JOURNAL.md` mis à jour dans le même commit.
- Jamais de vraies données dans le dépôt (il est public), ni la clé de signature, ni d'adresse mail personnelle.
- Le code Android (Java) n'est vérifié que par la compilation GitHub (`apk-beta.yml`) : suivre le résultat avec `gh run list` / `gh run watch`.

## Où en est le projet

- **Deux applis Android** compilées à chaque modification (release `apk-beta`) :
  - Perso (avec la Bourse) : https://github.com/bpierrardmail-cyber/Tickets-/releases/download/apk-beta/Tickets-perso.apk
  - Store (sans la Bourse, fonctions ✦ Plus, achat pas encore branché) : https://github.com/bpierrardmail-cyber/Tickets-/releases/download/apk-beta/Tickets-store.apk
- **Onglets** : Accueil (Résumé) · Opérations (Opérations, Tickets, Épargne, Évolution) · Budget (Budgets, Analyse, Articles) · À venir (12 mois, Frais fixes, Provisions, Factures) · Foyer · Bourse (Perso). Menu à 4 sous-onglets (Gérer, Sauvegarde, Réglages, Aide).
- **Autour** : scan des tickets par ML Kit sans réseau, foyer partagé chiffré par QR code, sauvegarde Google Drive, import de relevé OFX / QIF / CSV, rappels, export PDF / tableur, mode démo, widgets masqués par défaut (Scan, Solde, Commun, Mois, Foyer, Épargne, Bourse).
- **Derniers travaux** (28-29/11) : widget Épargne (total, Ce mois, 6 mois, courbe, livrets ; provisions retirables du total et de « Ce mois » ; ligne Bourse qui suit les cours relevés par le widget Bourse) ; widget Bourse avec période au choix et somme au lieu du pourcentage.

## À essayer par Benoît

- Widgets Épargne et Bourse avec la dernière version.
- Articles simplifiés, ticket payé en espèces, rappels appli fermée, import de relevé depuis BoursoBank, sauvegarde Drive de Sylvette.
- Tickets mal lus : photo + « Copier la lecture », pour viser 100 % avant le Store.

## Avant la sortie Store

- **À décider par Benoît** : nom (Copek à confirmer : INPI, domaines), prix et répartition gratuit / Plus, type de compte Google Play, import de relevé gratuit ou Plus.
- **À faire** : achat de Plus vérifié par le relais, paquet AAB signé par Google Play, domaine propre et foyers en Europe, QR code lisible par l'appareil photo, écran Licences et mention INSEE, suppression du foyer, fiche Sécurité des données, textes légaux (`legal/`) publiés sur bpierrard.fr, fiche Play Store et guide revus.
- **Plus tard** : chiffrer les données sur le téléphone, message « économie d'énergie » sur le widget Bourse, « Lire avec mon IA ».

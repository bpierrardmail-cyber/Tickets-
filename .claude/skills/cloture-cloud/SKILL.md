---
name: cloture-cloud
description: Clôture allégée d'une séance de Claude Code dans le cloud (téléphone ou claude.ai/code) - journal, REPRISE.md, backlog, compte rendu, commit et envoi de la branche. À lancer dans le cloud en fin de séance ou quand Benoît dit « on s'arrête ». Jamais sur le PC, où la commande est /cloture.
model: sonnet
---
Ni PDF, ni bundle, ni `N:`, ni NAS : le PC les fera une seule fois, par `outils/rattrapage.mjs`. Règles du cloud : `CLAUDE.md`, « Dans le cloud (téléphone) ». Aucune heure estimée : `TZ=Europe/Paris date` ou git, sinon « inconnue ».

0. **Où suis-je ?** `uname -s` doit donner `Linux` et `$CLAUDE_CODE_REMOTE` valoir `true`. Sinon, n'écris rien et réponds : « `/cloture-cloud` est la clôture du cloud ; sur le PC, la commande est `/cloture` ».
1. **Relevés.** `TZ=Europe/Paris date` = heure de fin. Heure de début et hash de départ : **dernière** ligne `Début de séance` du journal, celle de cette séance. Les branches se suivent (`CLAUDE.md`, « Suite des conversations ») : tout ce qui suit (`<départ>..HEAD`, diff, compte rendu) porte sur cette séance seule, jamais sur les précédentes de la chaîne. Contrôle : `git log --diff-filter=A --format=%h <départ>..HEAD -- docs/seances/` ne doit rien donner ; sinon, ou si la ligne manque, départ = le plus récent de `git log -1 --diff-filter=A --format=%h -- docs/seances/` et de `git merge-base origin/main HEAD`, et le dire dans « Écarts » (début « inconnue » si la ligne manque).
   Conversation déjà close une fois : c'est une nouvelle séance, avec sa ligne `Début de séance` et un nouveau compte rendu ; l'ancien n'est jamais modifié. Rien d'écrit depuis la clôture : rien à clôturer, le dire.
   Puis `git status --porcelain`, `git branch --show-current` et `TZ=Europe/Paris git log --date=format-local:'%d/%m %H:%M' --format='%h %cd %s' <départ>..HEAD`.
   Sur `main` ou sans branche : `git switch -c claude/seance-AAAA-MM-JJ-HHMM` avant tout commit.
2. **Journal** (`docs/journal/AAAA-MM-JJ.md`) : une entrée `## HH:MM : titre` par étape pas encore notée (fait, fichiers, résultat des vérifications, prochaine action), avec les essais et constats de Benoît. Ajout à la fin seulement. N'écris **jamais** de repère « NOTES-COWORK reportées jusqu'à … » : ces notes sont illisibles d'ici, le PC les reportera.
3. **`docs/REPRISE.md`** : réécrit en 40 lignes au plus, prochaine action exécutable par quelqu'un qui n'a rien suivi. Tant que la branche n'est pas fusionnée, elle commence par « Benoît : fusionner la branche `<nom>` (raccourci « Rattrapage Tickets » du PC) » ; `<nom>` = la branche de cette séance **seulement**, la dernière : elle contient les précédentes, dont les noms sont retirés de `REPRISE.md`.
4. **`docs/backlog.md`** : état des tickets touchés ; chaque ticket garde ses lignes `- État :`, `- Catégorie :`, `- Priorité :`. Un nouveau ticket va à la fin de sa priorité, avec `(proposée)` tant que Benoît n'a pas validé. Un ticket fini sort du fichier et laisse au journal `- Ticket fermé : <titre>`.
   Choix de Benoît (`CLAUDE.md`) : ne pas toucher aux lignes marquées `(Benoît, JJ/MM/AAAA)`, à l'ordre des tickets ni aux abandons. Contrôle : `git diff <départ> -- docs/backlog.md | grep '^-.*(Benoît, '` ne doit rien donner, sauf demande explicite notée au journal. `docs/backlog-modifs.md` : ne pas y toucher.
   Banc : si `tests/resultats/bilan.json` existe (banc complet lancé pendant la séance) et que son commit ne finit pas par `+modifs`, le copier tel quel dans `docs/banc.json`.
5. **Décision** de Benoît : une ligne en haut de `docs/decisions/DECISIONS-2026.md`. Décision structurante : proposer l'ADR (titre, résumé), sans l'écrire sans son accord.
6. **Compte rendu** `docs/seances/AAAA-MM-JJ-HHMM.md` (HHMM = heure de début), écrit une fois, jamais modifié ensuite. Toutes les rubriques, « néant » si vide :

       # Séance du JJ/MM/AAAA, HH:MM-HH:MM : Tickets
       - Outil : Claude Code (cloud)
       - Début : HH:MM (JJ/MM/AAAA) · Fin : HH:MM (JJ/MM/AAAA) · Durée : h min
       - Fuseau : Europe/Paris (heures relevées par `date`)
       - Branche : <nom>, partie de <main ou branche précédente> (<départ>), à fusionner par Benoît
       - Commits : <premier>..<dernier> (n commits), tirés de git, plus le commit de clôture (celui qui ajoute ce fichier) ; ceux de cette séance seulement
       - Fichiers touchés : `git diff --stat <départ>..<dernier>`, plus ceux du commit de clôture
       - Fichiers écrits hors du dépôt : néant (la machine du cloud est effacée)
       - Version : <étiquette de version, ou « aucune livraison »>

       ## Objectif et résultat
       Objectif : <demande de Benoît>.
       Résultat : atteint | partiel | non atteint : <une phrase>.
       ## Fait
       ## Vérifications
       Commande ou essai, et résultat obtenu. Banc : suites, résultat, commit testé, ou « pas lancé ».
       ## Échecs et cause
       ## Écarts
       ## Décisions
       ## À contrôler par Benoît
       ## Sauvegarde
       Prévue : envoi de la branche <nom> sur GitHub. PDF, NAS et copie de secours : en attente du PC.
       ## Suite

7. **Commit** : `git add <chemins>` des fichiers de la séance, jamais `git add -A` ; un autre fichier modifié ou non suivi est signalé à Benoît et cité dans « Écarts ». Message « Fin de séance du JJ/MM/AAAA (cloud) ». C'est le dernier commit, et il ajoute le compte rendu : c'est à cela que le PC et la conversation suivante reconnaissent une séance close. Un commit de plus rouvre une séance : la clore à nouveau.
8. **Envoi** : `git push -u origin <branche>`, puis vérifie que `git ls-remote origin refs/heads/<branche>` donne le hash de `git rev-parse HEAD`. Jamais `main`, jamais `--force`, pas d'étiquette. Refusé ou en panne : le dire en premier à Benoît ; la séance n'est pas close, car la machine peut être effacée avec le travail.
9. **Réponse à Benoît**, courte : la branche et son commit ; banc passé ou non ; ce que la fusion déclenchera (elle publie l'appli sur app.bpierrard.fr et le relais, et compile les APK si `beta/` ou `app-android/` change) ; les séances précédentes que la branche contient ; que Benoît peut ouvrir une autre conversation, qui repartira de cette branche, ou fusionner le tout en une fois sur le PC (raccourci « Rattrapage Tickets », puis O) ; s'il préfère GitHub : seulement cette branche, « Create a merge commit », jamais « Squash and merge » ni « Rebase and merge » (les hash cités dans les comptes rendus seraient perdus) ; la prochaine action en une phrase.

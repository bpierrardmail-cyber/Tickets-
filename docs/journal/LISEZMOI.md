# Journal

Un fichier par jour : `AAAA-MM-JJ.md`. Une entrée courte par étape terminée, ajoutée à la fin du fichier du jour :

```
## HH:MM : titre de l'étape
- Fait : …
- Fichiers : chemin (empreinte SHA-256 abrégée)
- Résultat : …
- Prochaine action : …
```

L'heure vient de git ou de l'horloge, jamais estimée. Ne jamais réécrire une entrée passée : une erreur se corrige par une nouvelle entrée.
L'ancien journal unique (jusqu'au 03/12/2026 : état, en cours, décisions, historique depuis octobre) est archivé tel quel dans `archive-2026-JOURNAL.md` : à lire seulement pour une recherche précise. Ses décisions sont reprises dans `docs/decisions/DECISIONS-2026.md`, ses points ouverts dans `docs/backlog.md` (correspondance : journal du 05/12/2026).

# ADR-0001 : hébergement de l'appli et dépôt
Date : 2026-12-22 · Statut : acceptée (22/12/2026, 07:28) · Décidée par : Benoît

## Contexte
L'appli Perso charge sa page depuis GitHub Pages, ce qui suppose un dépôt public (compte gratuit). Benoît veut un dépôt privé et une adresse à lui, `app.bpierrard.fr`. Le domaine est géré chez IONOS, où il sert aussi aux e-mails et au site de l'entreprise.

## Options étudiées
1. Rester sur GitHub Pages : le dépôt reste public.
2. Cloudflare Workers (fichiers statiques), que Cloudflare conseille pour un nouveau projet relié à Git : un domaine personnalisé y demande que le DNS du domaine soit géré par Cloudflare.
3. Cloudflare Pages : une sous-adresse peut être branchée par une ligne CNAME, le DNS restant ailleurs.

## Décision
- **Hébergement** : Cloudflare Pages, dossier `beta/` seulement, à `https://app.bpierrard.fr`. Raison : le DNS reste chez IONOS (une seule ligne ajoutée).
- **Dépôt** : il reste sur GitHub (compilation et signature des APK) et passe en privé une fois la nouvelle adresse vérifiée.
- **GitHub dépôt principal, NAS en sauvegarde** : retenu, mais **en vigueur seulement après les essais**. D'ici là, la « Fin de séance » de `CLAUDE.md` ne change pas (push origin, push NAS, bundle).

## Conséquences
- Les données sont liées à l'adresse : sauvegarde complète, puis restauration, sur le téléphone de Benoît.
- L'appli doit supporter les redirections de Cloudflare Pages (ticket 1/6).
- Un projet Pages relié à Git ne peut plus passer en envoi direct ensuite.
- À revoir si le DNS du domaine quitte IONOS, ou si Cloudflare arrête Pages.
- Mise en œuvre : `docs/tickets/SPEC-demenagement.md`.

## Sources
| Affirmation | Source | Consultée le |
|---|---|---|
| Workers : zone Cloudflare active exigée pour un domaine personnalisé | https://developers.cloudflare.com/workers/configuration/routing/custom-domains/ | 2026-12-22 |
| Pages : CNAME possible, DNS ailleurs, domaine à ajouter d'abord dans Cloudflare | https://developers.cloudflare.com/pages/configuration/custom-domains/ | 2026-12-22 |
| Workers Builds conseillé pour les nouveaux projets ; pas de passage à l'envoi direct | https://developers.cloudflare.com/pages/get-started/git-integration/ | 2026-12-22 |
| Déménagement et dépôt privé (03/12) ; GitHub dépôt principal (21 et 22/12) | `DECISIONS-2026.md`, NOTES-COWORK du 04/12 et du 22/12 | 2026-12-22 |

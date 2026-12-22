# Déménagement 5/6 : déménager les données

Spec : `SPEC-demenagement.md`. État, catégorie et priorité : `docs/backlog.md`.

- Taille : S · Domaine : données de Benoît · Risque : élevé (données réelles)
- Profil : Benoît seul sur son téléphone ; Claude Code répond aux questions et n'ouvre aucune sauvegarde
- Dépend de : ticket 4

## À faire
Étape 5 du plan du 27/11, plus la liste ci-dessous, sortie du ticket 2. Un seul appareil : le téléphone de Benoît (APK Perso). Sylvette a l'appli Store : rien à faire.

Ordre à respecter : code de secours noté, sauvegarde complète chiffrée copiée hors du téléphone, **ensuite seulement** installation du nouvel APK par-dessus l'ancien, sans désinstaller.

Ce que la sauvegarde ne garde pas (ticket 2, test t162) :
- **avant la sauvegarde** : Menu › Corbeille, reprendre les tickets à garder (la corbeille ne suit pas) ; annuler le dernier import ou la dernière restauration Drive si besoin (impossible ensuite) ; vérifier que le code de secours noté est celui du foyer (Drive peut en avoir un autre, rare : noter alors les deux) ;
- **après la restauration**, à refaire : code et empreinte, Écran privé, Rappels, Affichage, Google Drive (rien ne part tant qu'il n'est pas réactivé) ;
- se refont tout seuls ou d'un toucher : filtre par personne, derniers graphiques ouverts, périodes de l'Analyse avancée et du Foyer, sections dépliées.

Essai sans réseau, **avant de restaurer** : ouvrir la nouvelle appli (vide) avec internet, attendre qu'elle soit affichée, la fermer, passer en mode avion, la rouvrir. Si elle se rouvre, c'est la nouvelle copie : depuis le ticket 4, l'ancienne n'est jamais servie à la nouvelle adresse. L'étiquette de version ne suffit pas comme preuve (elle peut être la même aux deux adresses). Si elle ne se rouvre pas : s'arrêter là et le dire à Claude Code ; les anciennes données sont intactes.

Retour en arrière après la restauration : les tickets saisis à la nouvelle adresse ne sont pas à l'ancienne. Faire d'abord une sauvegarde complète à la nouvelle adresse, copiée hors du téléphone, puis revenir à l'ancienne adresse et la restaurer (voir « Retour en arrière » de la spec).

## Critères d'acceptation
- [ ] Mode avion, avant la restauration : la nouvelle appli, d'abord ouverte avec internet, se rouvre, vide.
- [ ] Avant : nombre de tickets, solde de chaque compte et total d'épargne notés par Benoît (hors du dépôt). Après : identiques.
- [ ] Photos, Bourse, foyer et membres présents ; un ticket ajouté arrive chez Sylvette, et un ticket de Sylvette arrive chez Benoît.
- [ ] Sauvegarde Drive réactivée et « Vérifier » réussi ; widgets et rappels justes.
- [ ] Mode avion, après la restauration : l'appli Perso se rouvre avec ses données.

## Hors périmètre
Effacer les anciennes données (après le ticket 6), désinstaller l'ancienne appli.

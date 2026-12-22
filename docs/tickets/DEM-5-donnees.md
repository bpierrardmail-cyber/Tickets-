# Déménagement 5/6 : déménager les données

Spec : `SPEC-demenagement.md`. État, catégorie et priorité : `docs/backlog.md`.

- Taille : S · Domaine : données de Benoît · Risque : élevé (données réelles)
- Profil : Benoît seul sur son téléphone ; Claude Code répond aux questions et n'ouvre aucune sauvegarde
- Dépend de : ticket 4

## À faire
Étape 5 du plan du 27/11, plus la liste ci-dessous, sortie du ticket 2. Un seul appareil : le téléphone de Benoît (APK Perso). Sylvette a l'appli Store : rien à faire.

Ordre à respecter : code de secours noté, deux sauvegardes complètes (ci-dessous) copiées hors du téléphone, **ensuite seulement** installation du nouvel APK par-dessus l'ancien, sans désinstaller.

**Avant la sauvegarde** (ce qu'elle ne garde pas : ticket 2, test t162) :
- [ ] Menu › Gérer › Corbeille : reprendre les tickets à garder, elle ne suit pas.
- [ ] Noter le code du foyer (Menu › Sauvegarde › Voir mon code de secours) **et le code de Drive s'il est différent**. Cas rare : Drive activé en tapant le code d'anciennes sauvegardes. Le menu n'affiche alors que celui du foyer, mais c'est celui de Drive qui chiffre et ouvre le ZIP ; l'appli demande ensuite celui du foyer. En cas de doute : s'arrêter avant d'installer le nouvel APK et le dire à Claude Code.
- [ ] Annuler le dernier import ou la dernière restauration Drive, si besoin : impossible ensuite.
- [ ] Benoît a son code de secours (dit le 22/12). Noter aussi le code du foyer affiché dans le menu, s'il est différent.
- [ ] Avant d'installer le nouvel APK, **deux sauvegardes complètes** : une chiffrée, et une « Sans chiffrement » en secours.
- [ ] Le fichier **sans chiffrement** : « Sur le téléphone », puis copié sur le PC **par câble**. Jamais par mail, Drive, OneDrive ni `N:` (sur le PC : un dossier que OneDrive ne synchronise pas).
- [ ] Noter ses réglages actuels : Rappels (heure et choix), Affichage, Écran privé.

**Restauration** : d'abord la sauvegarde chiffrée. Si le code est refusé, prendre celle sans chiffrement, puis taper le code du foyer quand l'appli le demande (parcours vérifié par t162).

**Après la restauration**, réglages à refaire :
- [ ] Code à 6 chiffres et empreinte (demandés à l'ouverture, sinon Menu › Réglages).
- [ ] Menu › Réglages : Écran privé, Rappels (heure et choix), Affichage (simple ou détaillé).
- [ ] Google Drive : le réactiver avec son code, puis « Vérifier ». Rien ne part avant.
- [ ] Widgets : vérifier les chiffres.
- [ ] Secondaire, d'un toucher sur l'écran : filtre par personne, derniers graphiques ouverts, périodes de l'Analyse avancée et du Foyer, regroupement de l'Analyse, affichage des Articles, sections dépliées du Foyer.

Une fois tout réussi : supprimer **partout** le fichier sans chiffrement (téléphone et PC, corbeilles comprises).

Reviennent seuls : monnaie, comptes, budgets, graphiques par défaut (★), durée de garde des photos.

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

# Déménagement 5/6 : déménager les données

Spec : `SPEC-demenagement.md`. État, catégorie et priorité : `docs/backlog.md`.

- Taille : S · Domaine : données de Benoît · Risque : élevé (données réelles)
- Profil : Benoît seul sur son téléphone ; Claude Code répond aux questions et n'ouvre aucune sauvegarde
- Dépend de : ticket 4
- **Fermé le 22/12/2026 (13:18) sur décision de Benoît**, sans l'essai d'échange de tickets avec Sylvette. Seules les cases confirmées sont cochées ; voir « Fermeture » en bas.

## À faire
Étape 5 du plan du 27/11, plus la liste ci-dessous, sortie du ticket 2. Un seul appareil : le téléphone de Benoît (APK Perso). Sylvette a l'appli Store : rien à faire.

Ordre à respecter : code du foyer noté, **une** sauvegarde complète (ZIP) sans chiffrement, refaite juste avant d'installer le nouvel APK et copiée sur le PC par câble, **ensuite seulement** installation du nouvel APK par-dessus l'ancien, sans désinstaller (décision du 22/12, 10:40). Rien n'est saisi dans l'appli entre cette sauvegarde et l'installation.

APK Perso à installer : **beta-159** (`Tickets-perso.apk` de la release `apk-beta`, 22/12). À ne plus utiliser : **beta-158** et avant (ancienne adresse).

**Avant la sauvegarde** (ce qu'elle ne garde pas : ticket 2, test t162) :
- [ ] Menu › Gérer › Corbeille : reprendre les tickets à garder, elle ne suit pas.
- [ ] Noter le code du foyer (Menu › Sauvegarde › Voir mon code de secours) : l'appli le demande à la restauration pour retrouver le foyer. Le code de Drive, s'il est différent (cas rare : Drive activé en tapant le code d'anciennes sauvegardes), n'ouvre pas le foyer et ne sert pas pour ce ZIP ; le garder pour les anciennes sauvegardes Drive.
- [ ] Annuler le dernier import ou la dernière restauration Drive, si besoin : impossible ensuite.
- [ ] Noter ses réglages actuels : Rappels (heure et choix), Affichage, Écran privé.
- [x] En dernier, juste avant d'installer le nouvel APK : **une sauvegarde complète « Sans chiffrement »**, même si une autre a déjà été faite.
- [ ] Ce fichier : « Sur le téléphone », puis copié sur le PC **par câble**. Jamais par mail, Drive, OneDrive ni `N:` (sur le PC : un dossier que OneDrive ne synchronise pas).
- [ ] Facultatif : une seconde sauvegarde complète, chiffrée. Elle s'ouvre avec le code de Drive s'il est différent de celui du foyer.

**Restauration** : la sauvegarde sans chiffrement ; aucun code pour l'ouvrir, puis taper le code du foyer quand l'appli le demande (parcours vérifié par t162).

**Après la restauration**, réglages à refaire :
- [x] Code à 6 chiffres et empreinte (demandés à l'ouverture, sinon Menu › Réglages).
- [x] Menu › Réglages : Écran privé, Rappels (heure et choix), Affichage (simple ou détaillé). (22/12 : Rappels et Affichage refaits ; Écran privé pas utilisé, rien à refaire)
- [x] Google Drive : le réactiver avec son code, puis « Vérifier ». Rien ne part avant. (22/12 : envoyée à 12:02, « Sauvegarde lisible »)
- [x] Widgets : vérifier les chiffres.
- [ ] Secondaire, d'un toucher sur l'écran : filtre par personne, derniers graphiques ouverts, périodes de l'Analyse avancée et du Foyer, regroupement de l'Analyse, affichage des Articles, sections dépliées du Foyer.

Une fois tout réussi : supprimer **partout** le fichier sans chiffrement (téléphone et PC, corbeilles comprises).

Reviennent seuls : monnaie, comptes, budgets, graphiques par défaut (★), durée de garde des photos.

Essai sans réseau, **avant de restaurer** : ouvrir la nouvelle appli (vide) avec internet, attendre qu'elle soit affichée, la fermer, passer en mode avion, la rouvrir. Si elle se rouvre, c'est la nouvelle copie : depuis le ticket 4, l'ancienne n'est jamais servie à la nouvelle adresse. L'étiquette de version ne suffit pas comme preuve (elle peut être la même aux deux adresses). Si elle ne se rouvre pas : s'arrêter là et le dire à Claude Code ; les anciennes données sont intactes.

Retour en arrière après la restauration : les tickets saisis à la nouvelle adresse ne sont pas à l'ancienne. Faire d'abord une sauvegarde complète à la nouvelle adresse, copiée hors du téléphone, puis revenir à l'ancienne adresse et la restaurer (voir « Retour en arrière » de la spec).

## Critères d'acceptation
- [ ] Mode avion, avant la restauration : la nouvelle appli, d'abord ouverte avec internet, se rouvre, vide. (**abandonné** par Benoît le 22/12 : l'essai d'après la restauration suffit)
- [x] Avant : nombre de tickets, solde de chaque compte et total d'épargne notés par Benoît (hors du dépôt). Après : identiques.
- [ ] Photos, Bourse, foyer et membres présents ; un ticket ajouté arrive chez Sylvette, et un ticket de Sylvette arrive chez Benoît. (photos, foyer et membres : présents ; échange de tickets : **pas essayé**)
- [ ] Sauvegarde Drive réactivée et « Vérifier » réussi ; widgets et rappels justes. (Drive et widgets : oui ; rappels : refaits, aucun attendu en ce moment, donc pas encore vus arriver)
- [x] Mode avion, après la restauration : l'appli Perso se rouvre avec ses données.

## Fermeture (décision de Benoît, 22/12, 13:18)
- Échange de tickets avec Sylvette : pas encore essayé. Fermé sans cet essai ; si ça ne marche pas, Benoît ouvrira un ticket Bug.
- Mode avion avant la restauration : critère abandonné, l'essai d'après la restauration suffit.
- Écran privé : pas utilisé, rien à refaire. « Articles partagés » : activé, c'est son choix. Rappels : refaits, aucun attendu en ce moment.
- Fichier sans chiffrement : Benoît le supprime lui-même du téléphone et du PC.

## Hors périmètre
Effacer les anciennes données (après le ticket 6), désinstaller l'ancienne appli.

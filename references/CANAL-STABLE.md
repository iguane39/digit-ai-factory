# Canal stable de la Factory

Décision humaine D-262 (a) du 01/12/2026 : les produits lisent une version stable publiée de la Factory et de ses forges, jamais
l'arbre de travail du pilot.

## Ce qui change pour un produit

Un produit lisait jusqu'ici `<racine>\digit-ai-factory`, le dossier où les sessions du pilot écrivent. Le 01/12/2026, l'installation
d'un produit neuf a affiché « INSTALLATION INCOMPLÈTE » pour 68 modifications non enregistrées du pilot, que ce produit ne
lisait pas. Désormais, le lanceur `forge\hooks\factory.mjs` du produit (copie de `gabarits\hooks-factory.mjs`) lit d'abord la version
que désigne `<racine>\_stable\COURANTE.json`. Le travail en cours du pilot reste un avertissement, jamais un défaut du produit.

## Une version stable

Une version est un même tag `stable-AAAAMMJJx` posé sur le pilot et sur les 13 forges publiques de `scripts\lib-parc.mjs`, plus une
release GitHub du pilot qui liste les 14 commits. Elle ne contient que l'état publié (`origin/main`) de chaque dépôt : le travail non
enregistré d'une session n'y entre jamais.

Sur un poste, la version vit dans `<racine>\_stable\<version>\`, un clone au tag par dépôt. Les 2 dépôts de données vivantes, le
canal confidentiel `_confidentiel` et la file `digit-ai-queue`, y sont reliés par une jonction vers le dossier du poste : une table de
pseudonymes ne se fige pas avec une version.

## Les gestes

| Geste | Commande | Qui |
|---|---|---|
| Publier une version | `node scripts/publier-version-stable.mjs --publier` (essai sans envoi : `--essai`) | session du pilot |
| Tirer la dernière version | `node scripts/canal-stable.mjs --mettre-a-jour` | automatique à l'ouverture d'un produit et à l'installation |
| Voir l'état | `node scripts/canal-stable.mjs --etat` | toute session |
| Revenir à la version précédente | `node scripts/canal-stable.mjs --revenir` | toute session, sur incident |
| Lire l'arbre de travail depuis un produit | variable `FORGE_CANAL=dev` | développeur de la Factory |

## La porte de publication

`publier-version-stable.mjs` monte le candidat dans un dossier jetable, au commit publié de chaque dépôt, puis joue deux contrôles.

- **P1, installabilité** : `installer-projet.mjs --sans-bootstrap` sur un projet vide, avec `FORGE_ROOT` sur le candidat ; aucun
  contrôle exécuté ne doit être rouge, et forges, skills et projet doivent être verts.
- **P2, recette du pilot** : `oracles/self-tests.mjs` sur le candidat ; le nombre d'échecs ne dépasse pas celui de la version
  précédente, lu dans sa release (ligne `echecs_recette_pilot: N`). La première version pose la référence.

Une recette en échec dans la recette complète se rejoue seule, une fois, sur le même candidat. Verte seule, elle est dite
instable : elle sort du compte du cliquet et la release la nomme. Le 03/12/2026, trois portes de la même version ont vu rouge
pour la charge du poste. La recette des sessions, qui tient un budget de 300 ms, a échoué 2 fois sur 3 dans la recette complète.
Celle de l'ouverture a échoué une fois. Rejouées seules, toutes deux ont passé à chaque essai. Un échec « parc réel » juge
l'état du poste et ne se rejoue pas.

P2 est un cliquet et non un « zéro échec » : la recette hébergée du pilot a rendu `failure` sur ses 200 dernières exécutions
(mesuré le 01/12/2026). Exiger zéro bloquerait toute version ; le cliquet interdit au moins la régression.

Les tags partent dépôt par dépôt, sortie dans un fichier, vérifiés par `git ls-remote` (TF-1360). Le feu vert cité dans
`FORGE_PUSH_GO` est D-262 (a).

## Bascule et retour arrière

Une version arrive complète ou pas du tout. Chaque dépôt se clone dans un dossier de construction, chaque preuve de `lib-parc` est
vérifiée, puis le dossier prend sa place et le pointeur s'écrit d'un seul geste (fichier voisin puis renommage). Un tag manquant
sur un seul dépôt laisse le pointeur où il était. Un verrou (`_stable\.maj.verrou`, repris après 20 minutes) empêche 2 sessions
de construire en même temps. Chaque geste s'inscrit dans `_stable\journal.jsonl`.

La version précédente reste sur disque pour `--revenir`. Une version pèse environ 590 Mo (mesuré le 01/12/2026, dont 486 Mo pour
le pilot). Depuis la décision D-285 (a) du 14/12/2026, `--mettre-a-jour` garde la version courante et la précédente, et retire toute
version plus ancienne sans suivre les jonctions vers les données vivantes ; `--purger` fait ce retrait seul. Le 18/12/2026, la
bascule sur `stable-20261218a` a ainsi retiré `stable-20261203a`.

## Sous le canal stable

Le lanceur passe au hook `FORGE_ROOT` = le dossier de la version, pour que le pilot trouve les forges de la même version ;
`FORGE_RACINE_POSTE` = la racine vivante ; `FORGE_CANAL_STABLE` = la version ; `FORGE_PILOT_DEV` = l'arbre de travail. À l'ouverture
d'un produit, `hook-ouverture` joue `bootstrap --pull` depuis l'arbre de travail sur la racine vivante (forges, skills, canal
confidentiel), puis `canal-stable --mettre-a-jour`. La version tirée sert à la session suivante.

Un hook que la version ne porte pas encore se lit dans l'arbre de travail : le lanceur retombe sur lui, comme sans version.

Le lanceur cherche le pointeur à côté de l'arbre de travail qu'il a trouvé (`FORGE_RACINE_POSTE` d'abord), jamais sur une liste de
racines fixes. Le 03/12/2026, une recette jouée sur un parc jetable a lu le `c:\dev\_stable` du poste : la porte P2 a compté
7 échecs au lieu de 2, et la version n'est pas partie.

## Limites connues

- Les skills installés sous `~\.claude\skills` se propagent toujours depuis les forges du poste. `bootstrap` ne les propage que
  depuis un dépôt propre et publié (TF-1099), mais pas depuis une version stable.
- Un hook qui écrirait dans le pilot depuis un produit écrirait dans la version, et l'écriture ne suivrait pas la version suivante.
  `verifierVersion` la signale comme fichier modifié.

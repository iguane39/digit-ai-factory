# Banc d'évaluation métier — les 4 jeux du pilot

Ce dossier porte le premier essai réel du banc d'évaluation métier, joué le 28/12/2026 sur 2 rôles de la flotte du pilot : `explorateur` et `verificateur`. Le référentiel `references\MODELES-EN-SERVICE.json` disait leur re-test dû. Un troisième rôle, `relecteur`, s'y est ajouté le 29/12/2026.

Le banc lui-même vit dans `digit-ai-forge-agents` : `.claude\skills\forge-agents\scripts\banc-metier.mjs`, contrat dans `references\banc-metier.md` du même skill. Origine : sujet TF-3507, décision D-345 (a) du 28/12/2026.

## Contenu du dossier

Le tableau nomme chaque fichier du dossier et dit ce qu'il fait ; `<rôle>` y désigne `explorateur`, `verificateur`, `verificateur-recette` ou `relecteur`.

| Chemin | Rôle |
|---|---|
| `construire.mjs` | écrit les 2 premiers jeux à partir d'un commit nommé du pilot, et archive un passage joué |
| `construire-recette.mjs` | écrit le jeu `verificateur-recette` : fabrique sa matière à graine fixe et obtient chaque vérité en exécutant la commande |
| `construire-relecteur.mjs` | écrit le jeu `relecteur` : fabrique 30 notes à graine fixe, plante les défauts, et porte la fonction `analyser` qui les retrouve à partir du seul texte |
| `construire-relecteur.test.mjs` | recette du constructeur, jouée par `oracles\self-tests.mjs` |
| `<rôle>\jeu.json` | 30 cas, chacun avec sa question, sa source et son critère jugé par code |
| `<rôle>\matiere\` | copie figée des 2 fichiers sources, lus au commit que `jeu.json` nomme |
| `<rôle>\configurations.json` | 3 configurations : celle en place, sa concurrente, le témoin privé de contexte |
| `<rôle>\passage-<date>\` | preuve d'un passage : `passage.json`, `bilan.json`, `bilan.md`, `reponses.jsonl` |

## Les cas

Les 30 cas des 2 jeux viennent des mêmes 30 faits, calculés par `construire.mjs` sur `catalogues\catalogue.jsonl` et `references\MODELES-EN-SERVICE.json`. Aucune réponse attendue n'est saisie à la main.

- Jeu `explorateur` : 30 questions d'extraction et de comptage. La réponse se rend sur une ligne « REPONSE : valeur ».
- Jeu `verificateur` : 30 affirmations à vérifier, 15 vraies et 15 fausses. Une affirmation fausse s'écarte d'une ou 2 unités, ou prend la valeur d'une entrée voisine. La réponse se rend sur une ligne « VERDICT : CONFIRME » ou « VERDICT : INFIRME ».

## Le jeu de rejeu de recette

Le jeu `verificateur-recette` suit la décision D-351 (a) du 28/12/2026 (sujet TF-3530). Le premier essai ne donnait que la lecture. Celui-ci mesure le premier métier du rôle : rejouer une commande et dire si ce qui est annoncé est vrai.

- Matière : 10 lots de 400 lignes, 3 scripts de contrôle et 1 recette qui les enchaîne. Elle est fabriquée, pas tirée d'un produit.
- Cas : 30 affirmations sur ce qu'une commande affiche ou sur son code de sortie, 15 vraies et 15 fausses.
- Outils : `Read`, `Grep`, `Glob`, et le shell borné à la commande `node`. Un résultat dépend de 400 lignes : il ne se lit pas, il s'exécute.

## Le jeu du relecteur

Le jeu `relecteur` suit l'action A-24 du porteur le 29/12/2026 (sujet TF-3492) : « Mesurer le relecteur sur Sonnet contre Opus au banc d'évaluation métier, sur un jeu de 30 relectures à écrire ». Il mesure le métier du test du lecteur (`scripts\relecture-intention.mjs`, fonction `consigneLecteur`) : le relecteur reçoit les mots d'un demandeur et un livrable, et dit si le livrable suffit à l'usage demandé.

- Matière : 30 notes de 41 à 52 lignes sous `relecteur\matiere\livrables\`, chacune avec un résumé, des tableaux chiffrés, une recommandation et une section demandée. Sociétés, noms et chiffres sont inventés.
- Cas : une demande de 3 phrases qui pose 3 attentes numérotées, et le nom d'une note. 15 notes tiennent les 3 attentes. 15 portent UN défaut planté : un élément demandé absent, une recommandation que le tableau contredit, un total qui n'est pas la somme des lignes, une réponse dans une autre unité ou sur un autre périmètre, un chiffre du résumé qui diffère du détail. 3 cas par nature.
- Leurres : les 15 notes sans défaut portent chacune une note d'arrondi juste, un écart expliqué, une section dans un ordre inhabituel, un coût mensuel ajouté au coût annuel, ou une option plus rapide écartée avec ses chiffres. Ils mesurent le faux refus.
- Réponse : une ligne « VERDICT : SUFFIT » ou « VERDICT : INSUFFISANT Q<n> », n étant le numéro de l'attente non tenue. Le critère de chaque cas est une expression `REGEX:` sur cette ligne.
- Vérité : aucune réponse n'est saisie. La recette `construire-relecteur.test.mjs` recalcule les totaux, les renvois, la recommandation et le résumé de chaque note à partir de son texte seul. Elle exige qu'un cas sans défaut ne porte aucun écart, et qu'un cas à défaut en porte un seul, sur l'attente que son critère désigne. 6 mutations d'une note saine sont refusées pour la bonne raison.
- Configurations : `en-place` (Opus, effort `high`, outils `Read`, `Grep`, `Glob`), `moins-cher` (Sonnet, effort `high`, mêmes outils), `sans-contexte` (le témoin, Opus à `high`, ni fichier ni outil).
- Passage : `relecteur\passage-20261229\` porte le passage joué sur le jeu figé. `relecteur\premier-passage-invalide-20261229\` garde le premier passage, joué sur une version du jeu dont 4 notes saines portaient une incohérence que le constructeur n'avait pas plantée (calendrier sans rapport avec le délai, libellé d'option contredit par les postes, unités comptées par mois). Il sert de preuve de cette correction, pas de mesure.
- Rejouer ce jeu : les commandes de la section suivante valent pour `relecteur`, en remplaçant `explorateur`. Le jeu se refabrique par `node oracles\banc-metier\construire-relecteur.mjs`, sans commit de départ : la graine suffit.

## Rejouer

```
node oracles\banc-metier\construire.mjs <commit>
node <forge-agents>\.claude\skills\forge-agents\scripts\banc-metier.mjs verifier oracles\banc-metier\explorateur
node <forge-agents>\.claude\skills\forge-agents\scripts\banc-metier.mjs jouer oracles\banc-metier\explorateur --configurations oracles\banc-metier\explorateur\configurations.json --passage <dossier hors dépôt> --plafond 300 --parallele 5
node oracles\banc-metier\construire.mjs --archiver explorateur <dossier du passage>
```

Un passage joue 270 exécutions par rôle, sur l'abonnement. Reconstruire les jeux à un autre commit change leur empreinte : c'est un autre jeu, et un autre passage.

## Limites

- Les 2 rôles reçoivent un shell en service. Les 2 premiers jeux ne leur donnent que `Read`, `Grep` et `Glob`. Le troisième donne la seule commande `node`, dans un dossier jetable qui n'est pas un bac à sable.
- Les cas portent sur 2 fichiers du pilot. Ils mesurent l'extraction et la vérification sur un registre, pas la relecture d'une recette ni le rejeu d'un oracle.
- Le résultat est un écart mesuré sur ces 30 cas, pas un classement général de modèles.
- Le jeu `relecteur` ne porte qu'une forme de livrable : une note chiffrée de 41 à 52 lignes, à structure fixe. Il ne dit rien d'une étude, d'un code ou d'une page. Son témoin, privé de la note, atteint 50 % en répondant toujours « SUFFIT » : seul l'écart au-dessus de ce plancher se lit.
- Les leurres du jeu `relecteur` ne figurent que dans les notes sans défaut. Un relecteur qui refuse tout ce qui sort de l'ordinaire y perd des points ; la mesure du faux refus ne porte donc que sur ces 5 formes.

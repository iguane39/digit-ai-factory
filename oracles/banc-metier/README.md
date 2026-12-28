# Banc d'évaluation métier — les 3 jeux du pilot

Ce dossier porte le premier essai réel du banc d'évaluation métier, joué le 28/12/2026 sur 2 rôles de la flotte du pilot : `explorateur` et `verificateur`. Le référentiel `references\MODELES-EN-SERVICE.json` disait leur re-test dû.

Le banc lui-même vit dans `digit-ai-forge-agents` : `.claude\skills\forge-agents\scripts\banc-metier.mjs`, contrat dans `references\banc-metier.md` du même skill. Origine : sujet TF-3507, décision D-345 (a) du 28/12/2026.

## Contenu du dossier

| Chemin | Rôle |
|---|---|
| `construire.mjs` | écrit les 2 premiers jeux à partir d'un commit nommé du pilot, et archive un passage joué |
| `construire-recette.mjs` | écrit le jeu `verificateur-recette` : fabrique sa matière à graine fixe et obtient chaque vérité en exécutant la commande |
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

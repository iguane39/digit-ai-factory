---
role: note de résultats du second essai réel du banc d'évaluation métier, joué le 28/12/2026 sur le rôle vérificateur avec un shell ; chiffres, coût, limites et décision à prendre sur le modèle du rôle
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Second essai du banc d'évaluation métier, le vérificateur avec un shell — 20261228s

Écrite pour le porteur de la Factory, qui a répondu « 351a » le 28/12/2026 : garder Sonnet et mesurer d'abord le vérificateur avec un shell.

Le vérificateur est l'agent du pilot qui dit, en lecture seule, si ce qui est annoncé est fait. Le banc pose les mêmes questions à plusieurs configurations et compare leurs réponses. Le témoin est une configuration privée des fichiers : elle doit perdre, sinon le jeu ne mesure rien.

## L'essentiel

Avec un shell, Haiku fait encore jeu égal avec Sonnet : 90 exécutions réussies sur 90 pour chacun. Son prix de liste est 9,7 fois plus bas. Sa durée est la même sur ce passage ; au premier essai, il était 1,6 fois plus lent.

Les 2 essais du jour se rejoignent. Sur 60 cas et 180 exécutions par modèle, ni Haiku ni Sonnet ne se trompe une fois dans ce rôle.

Je recommande de passer le vérificateur à Haiku, avec une réserve : les 2 jeux sont réussis à 100 % par les 2 modèles. Ils prouvent que Haiku suffit sur ces tâches. Ils ne disent pas où il céderait, et une erreur de vérificateur ne se voit pas d'elle-même. La décision 353, en fin de note, vous revient. D'ici là, le rôle reste sur Sonnet : rien n'a changé dans la flotte.

## La mesure

Le jeu compte 30 affirmations sur le résultat d'une commande, 15 vraies et 15 fausses. Exemple : « la commande `node controles/total.mjs donnees/lot-05.csv` sort avec le code 1 ». Il est figé avant le passage, empreinte `1ac9f7b5e357`, et joué 3 fois par configuration.

La matière est fabriquée par un script, à graine fixe : 10 lots de 400 lignes, 3 scripts de contrôle et 1 recette qui les enchaîne. Sur les 30 cas, 20 rejouent un script de contrôle seul et 10 rejouent la recette, qui enchaîne les 3 scripts. Chaque vérité est obtenue en exécutant la commande. Un résultat dépend de 400 lignes : il ne se lit pas dans le fichier, il faut exécuter.

| Configuration | Modèle servi | Réussite par rejeu | Total | Durée moyenne | Prix de liste |
|---|---|---|---|---|---|
| en place | Sonnet 5.5, effort medium | 30 · 30 · 30 | 90 sur 90 | 26,0 s | 0,77 USD |
| moins cher | Haiku 5.5 | 30 · 30 · 30 | 90 sur 90 | 26,4 s | 0,08 USD |
| témoin sans fichiers | Sonnet 5.5, effort medium | 2 · 0 · 0 | 2 sur 90 | 13,6 s | 0,96 USD |

Le seuil d'écart était fixé à 10 % avant le passage. Haiku et Sonnet sont à égalité, et le témoin perd de 98 points : le jeu discrimine entre exécuter et ne pas exécuter.

Chacune des 180 exécutions avec fichiers compte 2 tours au moins : la commande a bien été rejouée, pas devinée. Comme au premier essai, les bilans relèvent une part de Haiku dans les exécutions Sonnet ; elle est comprise dans son prix. Le témoin coûte plus que Sonnet avec fichiers parce qu'il écrit plus : 64 137 jetons contre 23 689.

## Le shell donné

Les 2 configurations avec fichiers reçoivent la lecture, la recherche, et le shell borné à la seule commande `node`. Le banc refuse maintenant un shell entier, par une règle neuve et son cas de recette.

Le dossier de travail est jetable, mais ce n'est pas un bac à sable : la commande tourne avec les droits du poste. Elle n'a joué que les 4 scripts du jeu, écrits pour lui.

## Le coût de l'essai

- 270 exécutions sous un plafond déclaré de 300, plus 12 d'essai. Aucun jugement par modèle.
- 26 minutes d'horloge, de 16:56 à 17:22, avec 6 exécutions de front, sur un poste chargé par d'autres sessions.
- 1,80 USD au prix de liste, non facturé sous l'abonnement.
- Quota de la semaine : 24 % à 14:59, 29 % à 17:23. Ces 5 points comptent aussi ce tour de session et les autres sessions du poste.

## Limites

- Les 2 jeux du rôle sont réussis à 100 % par les 2 modèles. Ils ne séparent pas Haiku de Sonnet : ils établissent un plancher, pas un écart.
- Une erreur du vérificateur est silencieuse, quel que soit son modèle : rien ne contrôle un contrôleur. La remontée « sur échec » de la règle du pilot ne se déclenche donc pas seule. Le seul filet est de rejouer ces jeux à chaque version de modèle.
- Un cas vaut une commande et une affirmation nette. Une vérification réelle porte souvent plusieurs items, dans un dépôt entier, avec une annonce floue. Ce cas-là n'est pas mesuré.
- La matière est fabriquée. Les recettes du pilot ne sont pas rejouées : il aurait fallu copier le dépôt à chaque exécution.
- Les durées sont mesurées sur un poste chargé. L'égalité de durée entre les 2 modèles ne vaut que pour ce passage.
- Le résultat vaut pour ce jeu, ces versions et cette date.

## Changements aux dépôts

| Dépôt | Changement |
|---|---|
| `digit-ai-forge-agents` | skill en 1.15.0 : une configuration peut permettre une commande de shell nommée ; un shell entier est refusé ; recette à 186 cas verts |
| pilot, `oracles\banc-metier\verificateur-recette\` | le jeu, son script de construction, le bilan et une ligne par exécution |
| pilot, `references\MODELES-EN-SERVICE.json` | version 1.6.0 : la seconde mesure rejoint le fondement du rôle |

## La décision qui vous revient

**D-353 — Le rôle vérificateur de la flotte passe-t-il à Haiku, maintenant que 2 mesures le donnent à égalité avec Sonnet, 180 exécutions réussies sur 180 chacun ?**

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Passer le vérificateur à Haiku | La définition du rôle et le référentiel passent à Haiku. Les 2 jeux se rejouent à chaque version de modèle : un échec y ramène le rôle à Sonnet. Prix de liste 5,7 à 9,7 fois plus bas selon le jeu ; durée égale ou 1,6 fois plus longue. | simple × court | Possible : revenir à Sonnet par un enregistrement |
| (b) Garder Sonnet | Rien ne change. Le rôle garde le modèle que vous aviez fixé, au prix de liste actuel. | nul | Possible : répondre a plus tard |
| (c) Garder Sonnet, et écrire un jeu plus dur | Une session écrit 30 cas à plusieurs items dans un dépôt entier, jusqu'à ce qu'un des 2 modèles cède. Le modèle se tranche sur cet écart. | complexe × moyen, plus 270 exécutions | Possible : la flotte ne change pas |

Recommandation : (a). La règle du pilot fait partir une tâche sur le modèle le moins cher plausible. Haiku est plausible sur 180 exécutions, et rien ne montre Sonnet plus sûr dans ce rôle. La vérification à plusieurs items dans un dépôt entier reste hors mesure pour les 2 modèles ; l'option (c) la couvre, à un coût plus haut.

Sans réponse : (b), le vérificateur reste sur Sonnet.

## Sources

- Bilan : `oracles\banc-metier\verificateur-recette\passage-20261228\bilan.md`.
- Une ligne par exécution : `reponses.jsonl` du même dossier.
- Premier essai : `output\03-etudes\Digit-AI - Note - Premier essai du banc d évaluation métier - 20261228q.md`.
- Règle du modèle le moins cher : `CONTRAT-INTERFACE.md`, section 4, « Règle de challenge ».
- Sujet au registre : TF-3530.

## Historique du document

| Version | Date | Ce qui change |
|---|---|---|
| 20261228s | 28/12/2026 | première écriture ; 7 reprises après le test du lecteur |

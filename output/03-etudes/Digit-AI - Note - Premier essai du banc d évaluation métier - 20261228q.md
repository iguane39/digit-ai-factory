---
role: note de résultats du premier essai réel du banc d'évaluation métier, joué le 28/12/2026 sur 2 rôles de la flotte du pilot ; chiffres, coût, limites et décision à prendre sur le modèle du rôle vérificateur
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Premier essai du banc d'évaluation métier — 20261228q

Écrite pour le porteur de la Factory, qui a répondu « 345a » le 28/12/2026 : construire le banc dans la forge des agents, sur les seuls modèles Claude, et solder les 2 mesures dues du pilot.

Le banc pose les mêmes questions à plusieurs configurations et compare leurs réponses. Une configuration est un modèle avec son effort, sa consigne, ses outils et les fichiers qu'on lui fournit. Un rejeu est un passage complet du jeu de questions. Le témoin est une configuration privée des fichiers : elle doit perdre, sinon le jeu ne mesure rien.

## L'essentiel

Les 2 choix de modèle du pilot tiennent sur ce que le banc mesure : lire et chercher dans des fichiers. Le rejeu d'une recette avec un shell reste à mesurer.

- Rôle explorateur, servi par Haiku : 90 exécutions réussies sur 90. Sonnet, le modèle au-dessus, en réussit 84 : égalité au seuil fixé.
- Rôle vérificateur, servi par Sonnet : 90 sur 90. Aucun modèle ne peut faire mieux sur ce jeu.

Haiku réussit aussi 90 exécutions sur 90 dans le rôle vérificateur, pour un prix de liste 5,7 fois plus bas. La règle du pilot veut le modèle le moins cher qui tient. La décision 351, en fin de note, vous revient. Je recommande de garder Sonnet et de mesurer d'abord le rejeu d'une recette.

Le banc a coûté 540 exécutions en 39 minutes. Elles valent 6,66 USD au prix de liste, non facturés sous l'abonnement. Le quota de la semaine a monté de 3 points au plus.

## La mesure

Chaque rôle a reçu un jeu de 30 cas, figé avant le passage et joué 3 fois par configuration. Empreintes des 2 jeux : `cec733fc9c24` pour l'explorateur, `c0479c18f9be` pour le vérificateur. Les 30 cas viennent de 2 fichiers du pilot : le catalogue des services et le référentiel des modèles. Un script calcule chaque réponse attendue, et un contrôle par code juge chaque réponse rendue.

- Explorateur : 30 questions d'extraction et de comptage. Exemple : « combien d'entrées de la forge ops ont le statut declare ? »
- Vérificateur : 30 affirmations à confirmer ou à infirmer, 15 vraies et 15 fausses. Une affirmation fausse s'écarte d'une ou 2 unités de la vraie.

| Rôle | Configuration | Modèle servi | Réussite par rejeu | Total | Durée moyenne | Prix de liste |
|---|---|---|---|---|---|---|
| explorateur | en place | Haiku 5.5 | 30 · 30 · 30 | 90 sur 90 | 24,3 s | 0,39 USD |
| explorateur | au-dessus | Sonnet 5.5, effort medium | 28 · 28 · 28 | 84 sur 90 | 17,7 s | 2,00 USD |
| explorateur | témoin sans fichiers | Haiku 5.5 | 0 · 0 · 0 | 0 sur 90 | 6,2 s | 0,06 USD |
| vérificateur | en place | Sonnet 5.5, effort medium | 30 · 30 · 30 | 90 sur 90 | 23,8 s | 2,79 USD |
| vérificateur | moins cher | Haiku 5.5 | 30 · 30 · 30 | 90 sur 90 | 37,4 s | 0,49 USD |
| vérificateur | témoin sans fichiers | Sonnet 5.5, effort medium | 4 · 2 · 1 | 7 sur 90 | 8,4 s | 0,93 USD |

Dans les 3 configurations Sonnet, les bilans relèvent aussi Haiku 5.5 : la ligne de commande lui confie une part de chaque exécution. Cette part est comprise dans le prix et la durée de Sonnet ; je ne l'ai pas mesurée à part.

Le seuil d'écart était fixé à 10 % avant le passage. À ce seuil, Haiku et Sonnet sont à égalité sur les 2 rôles. Les 2 témoins perdent de plus de 90 points : les 2 jeux discriminent.

Aucun cas ne change de verdict d'un rejeu à l'autre pour les 4 configurations qui lisent les fichiers. Les 7 réussites du témoin du vérificateur sont des réponses « infirmé » données sans preuve.

## Les 2 cas manqués par Sonnet

Sonnet échoue sur les 2 mêmes cas à chaque rejeu : les entrées au statut declare de la forge ops, puis de la forge agents. Il répond 2 et 3, les bonnes réponses sont 3 et 4.

La cause est dans le fichier. Le catalogue écrit ses entrées de 2 façons : 115 lignes avec un espace après les deux-points, 20 lignes sans. Sonnet cherche un seul motif et le dit dans sa réponse : « le décompte repose sur la regex ». Haiku lit les entrées et compte juste.

Ce constat ne fait pas de Haiku le meilleur modèle. Il dit qu'à effort medium, Sonnet abrège la lecture là où ce jeu la punit.

## Le coût de l'essai

- 540 exécutions, 270 par rôle, sous un plafond déclaré de 300. Aucun jugement par modèle : les 60 cas se jugent par code.
- 39 minutes d'horloge, de 14:18 à 14:57, avec 10 exécutions de front.
- 6,66 USD au prix de liste que la ligne de commande calcule. Sous l'abonnement, rien n'est facturé.
- Quota de la semaine : 21 % à 14:06, 24 % à 14:59. Ces 3 points comptent aussi 90 exécutions d'essai et les autres sessions du poste.

L'étude du 28/12 prévoyait 360 appels par rôle, juge compris. Le juge par code en a retiré 180, et le témoin en a ajouté 90.

## Un défaut trouvé en jouant

Au premier lancement, le témoin Haiku n'avait ni fichiers ni outils. Il a déroulé de faux appels d'outils : 128 505 jetons et 350 secondes sur un seul appel. J'ai arrêté les 2 passages après 66 exécutions.

Le banc borne maintenant chaque réponse à 8 000 jetons, et la consigne du témoin dit qu'il n'a aucun outil. Les 2 passages ont été rejoués en entier sur cette version.

## Limites

- Les 2 rôles reçoivent un shell en service : leurs définitions `.claude\agents\explorateur.md` et `.claude\agents\verificateur.md` listent l'outil `Bash`. Le banc ne leur donne que la lecture et la recherche dans les fichiers.
- La définition du vérificateur ouvre sur « rejouer une recette, un oracle ou une commande native ». Ce rejeu demande un shell : il n'est pas mesuré.
- 30 cas sur 2 fichiers structurés. Un registre de 5 000 lignes ou un journal en vrac peuvent classer les modèles autrement.
- Le résultat vaut pour ce jeu, ces versions et cette date. Ce n'est pas un classement général de modèles.
- Les modèles hors Claude restent fermés : le banc refuse une telle configuration avec son motif, avant tout appel.

## Changements aux dépôts

| Dépôt | Changement |
|---|---|
| `digit-ai-forge-agents` | `banc-metier.mjs` et son contrat `references\banc-metier.md`, skill en 1.14.1 ; recette à 185 cas verts, dont 10 neufs |
| `digit-ai-forge-agents`, recette | test à double sens : le témoin perd et le banc rend PASS, le témoin devine juste et le banc rend FAIL ; un modèle hors Claude est refusé avec son motif, sans appel |
| pilot, `oracles\banc-metier\` | les 2 jeux, leur script de construction, les 2 bilans et une ligne par exécution |
| pilot, `references\MODELES-EN-SERVICE.json` | version 1.5.0 : la mesure remplace « re-test dû » sur les 2 rôles |
| pilot, `catalogues\catalogue.jsonl` | version 1.12.0 : service `cat-agt-14`, 136 services |

Le re-test général du référentiel reste dû pour 2 points que cet essai ne couvre pas : Fable 5.2 en conseiller, et la vérification avec shell.

## La décision qui vous revient

**D-351 — Le rôle vérificateur de la flotte passe-t-il de Sonnet à Haiku, après une mesure à 90 exécutions réussies sur 90 pour chacun des 2 modèles ?**

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Garder Sonnet, et mesurer d'abord le vérificateur avec un shell | Une session écrit un jeu de 30 cas de rejeu de recette, joué dans un dossier jetable. Le modèle du rôle se tranche sur cette seconde mesure. | standard × moyen, plus 270 exécutions | Possible : la flotte ne change pas |
| (b) Passer le vérificateur à Haiku dès maintenant | La définition du rôle et le référentiel passent à Haiku. Chaque vérification coûte 5,7 fois moins au prix de liste et dure 1,6 fois plus. Le rejeu de recette part sur un modèle jamais mesuré dans ce métier. | simple × court | Possible : revenir à Sonnet par un enregistrement |
| (c) Garder Sonnet sans autre mesure | Rien ne change. L'écart de prix mesuré reste sans suite. | nul | Possible : répondre a ou b plus tard |

Recommandation : (a). La mesure couvre la vérification dans un registre. Elle ne couvre pas le rejeu d'une recette, que la définition du rôle nomme en premier. Changer de modèle sur la part mesurée exposerait l'autre part sans preuve.

Sans réponse : (c), le vérificateur reste sur Sonnet.

## Sources

- Bilans : `oracles\banc-metier\explorateur\passage-20261228\bilan.md` et `oracles\banc-metier\verificateur\passage-20261228\bilan.md`.
- Une ligne par exécution : `reponses.jsonl` des 2 mêmes dossiers.
- Étude d'origine : `output\03-etudes\Digit-AI - Étude - Banc d évaluation métier - 20261228j.md`.
- Sujet au registre : TF-3507.

## Historique du document

| Version | Date | Ce qui change |
|---|---|---|
| 20261228q | 28/12/2026 | première écriture ; 5 reprises après le test du lecteur |

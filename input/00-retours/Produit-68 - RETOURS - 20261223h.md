# Retours forges — Produit-68 — 20261223h

- **Contexte** : autre — jugement par forge_tests des tests de bout en bout ajoutés au portail, le 23/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 30 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 23/12/2026

Convention de gravité : bloquant · majeur · mineur.

## tests (`digit-ai-forge-tests`)

L'audit écrit dans l'arbre qu'il juge, même quand sa sortie est demandée ailleurs.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-21 | majeur | générique | Le 23/12/2026 à 22:14, `python -m forge_tests C:/dev/_wt-portail-e2e --json --sortie <hors projet>`, avec `FORGE_TESTS_SANS_EXECUTION=1`, laisse 3 écritures dans l'arbre audité : 3 lignes ajoutées à `.gitignore`, un fichier `.env.forge-tests.exemple`, un dossier `output\` avec un tableau de bord HTML. `git status --porcelain` y passe de 0 à 3 entrées. L'arbre était la branche de travail propre d'un lot. Le `mv` du tableau de bord est ensuite refusé par le hook `renommage-livrable`, qui prend ce `output\` pour celui du produit. `forge/hors-run.jsonl` seq 30. | Écrire tous les sous-produits de l'audit à côté de `--sortie` ; ne toucher au projet audité que sur une option explicite ; fixture : un arbre git propre reste propre après un audit sans exécution. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le rapport rend 401 constats, dont 24 seulement visent les fichiers ajoutés par les lots. | Extraction des 24 par filtre sur la localisation, puis lot de correction. | non : tri propre à cette demande | Traité dans le tour, sans remontée. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- forge_tests a relevé 15 constats bloquants réels dans des tests que 21 exécutions vertes n'avaient pas mis en cause : 10 actions GitHub non épinglées, 2 assertions satisfaites par leur propre déclencheur, 1 boucle d'assertions peut-être vide.

## Ordre recommandé

1. RX-21 seul : il salit toute branche de travail auditée et peut faire commiter un fichier d'exemple d'environnement.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-21 relève d'un outil de lecture qui écrit dans sa cible, classe proposée `audit-ecrit-dans-sa-cible` : l'option `--sortie` devrait borner toutes les écritures.

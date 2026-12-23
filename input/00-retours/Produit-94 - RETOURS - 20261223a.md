# Retours forges — Produit-94 — 20261223a

- **Contexte** : audit complet du produit du 23/12/2026, conduit avec forge-audit par groupes de dimensions (hors run)
- **Références ledger** : `forge\hors-run.jsonl` seq 1 ; (entrée `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-23

---

1 retour va à la forge d'audit. Aucune remarque ne reste au produit.

## forge-audit (`digit-ai-forge-audit`)

Une session d'audit a joué la suite de tests du produit avant d'en lire la cible, et la suite visait la production.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-1 | majeur | générique | Le 23/12/2026, la session d'audit a lancé `pytest tests/` pour nourrir la dimension D08, avant de lire `tests/conftest.py` lignes 29 et 30, qui visent par défaut le déploiement de production. La commande a tourné 10 minutes (délai de 600 s atteint), puis a été arrêtée sans résultat ; le nombre de requêtes parties n'est pas mesuré. Ni le message du hook de lexique d'audit, ni `deliverables/templates/prompt-conduite-audit.template.md`, ni le contrat rendu par `tools/build-contrat-instruction.mjs` ne disent de lire la cible d'une suite avant de la jouer (hors-run seq 1) | Ajouter au prompt de conduite d'audit et au gabarit du contrat d'instruction une règle : avant de jouer une suite de tests, lire sa cible par défaut ; une suite qui vise un déploiement ne se joue pas sans mandat. Règle qui aurait évité le retour : une ligne « tests : cible lue avant exécution » au contrat des groupes |

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit.

## Documents mûrs

- « RAG_Reponses » (5 versions datées sous `output/`) : reste au produit, parce que c'est une sortie de script d'évaluation propre à ce produit (`output/run_eval_dated.py`), sans forme rédigée à reprendre ailleurs.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Ordre recommandé

1. RA-1 : la règle tient en une ligne du gabarit, et elle évite un appel facturé à la production à chaque audit d'un produit dont les tests visent un déploiement.

## La règle qui aurait évité le retour

- RA-1 : classe proposée `suite-de-tests-jouee-sans-lire-sa-cible`. Règle : avant de jouer une suite de tests pendant un audit, lire sa cible par défaut ; une suite qui vise un déploiement ne se joue pas sans mandat.

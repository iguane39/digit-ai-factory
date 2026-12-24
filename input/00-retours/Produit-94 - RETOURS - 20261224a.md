# Retours forges — Produit-94 — 20261224a

- **Contexte** : rotation d'un secret Entra exposé et réparation de la synchro SharePoint du 24/12/2026, hors run
- **Références ledger** : `forge\hors-run.jsonl` seq 5 ; (entrée `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-24

---

1 retour va au pilot. Aucune remarque ne reste au produit.

## pilot (`digit-ai-factory`)

Une suppression distante que le porteur avait approuvée par le sélecteur de son action a été refusée, faute de décision au bloc 3.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-1 | mineur | générique | Le 24/12/2026, une restitution jugée affichable par `--prejuger` a posé la rotation d'un secret Entra en action `auto_ia` A-2, motif `garde_fou`, suppression de l'ancien secret comprise. Le porteur a répondu « A2 & A4 ». Le hook `gestes-distants` a refusé `az ad app credential delete` : « Aucun lot approuvé valide ne le couvre ». Il a fallu poser la décision D-6 et attendre une seconde réponse, pendant que le secret exposé restait valable. Ni `gabarits\RESTITUTION.md` ni `oracle-synthese` ne signalent qu'une action du bloc 8 qui porte un geste distant destructif exige une décision au bloc 3 (hors-run seq 5) | Faire avertir `oracle-synthese` quand une action du bloc 8 porte une commande que `gestes-distants` classe destructive sans décision D-N au bloc 3 qui en liste les gestes. Règle qui aurait évité le retour : un geste distant destructif se pose en décision, jamais en action seule |

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit.

## Documents mûrs

- « RAG_Reponses » (5 versions datées sous `output/`) : reste au produit, parce que c'est une sortie de script d'évaluation propre à ce produit (`output/run_eval_dated.py`), sans forme rédigée à reprendre ailleurs.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Ordre recommandé

1. RP-1 : l'avertissement tient en une règle de l'oracle, et il évite un aller-retour avec le porteur à chaque suppression distante.

## La règle qui aurait évité le retour

- RP-1 : classe proposée `geste-destructif-pose-en-action-sans-decision`. Règle : une action du bloc 8 dont la commande supprime une ressource distante renvoie à une décision D-N du bloc 3 qui liste ses gestes.

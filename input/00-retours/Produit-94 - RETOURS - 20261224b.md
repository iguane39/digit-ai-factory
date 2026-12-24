# Retours forges — Produit-94 — 20261224b

- **Contexte** : rotation d'un secret Entra exposé et retrait de sa valeur du dépôt, le 24/12/2026, hors run
- **Références ledger** : `forge\hors-run.jsonl` seq 8 ; (entrée `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-24

---

1 retour va au pilot. Aucune remarque ne reste au produit.

## pilot (`digit-ai-factory`)

Le hook qui garde les fichiers `.env` a laissé passer deux lectures avant d'en refuser une troisième, selon la façon dont le nom du fichier arrivait au script.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-2 | majeur | générique | Le 24/12/2026, dans une même session, 2 commandes Bash ont ouvert `.env` par un script Python reçu sur l'entrée standard sans refus du hook `fichiers-env` : le nom arrivait par `sys.argv` depuis une boucle `for f in .env .env.local`, puis par un tuple `(".env",)`. Les sorties n'affichaient que des noms de clés et des booléens. Une 3e commande, qui écrivait `open(".env", …)` en clair, a été refusée : « LECTURE DE .env REFUSÉE (D-106 (b)) ». Le hook juge donc le texte du script et non le fichier ouvert (hors-run seq 8) | Faire refuser par `fichiers-env` toute commande dont le texte nomme un fichier `.env` hors modèle, en argument comme dans le script, sauf les voies permises `env-masque.mjs`, `avec-env.mjs` et `env-session.mjs`. Règle qui aurait évité le retour : un nom de fichier `.env` dans une commande suffit au refus |

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit.

## Documents mûrs

- « RAG_Reponses » (5 versions datées sous `output/`) : reste au produit, parce que c'est une sortie de script d'évaluation propre à ce produit (`output/run_eval_dated.py`), sans forme rédigée à reprendre ailleurs.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Ordre recommandé

1. RP-2 : le garde-fou existe pour qu'aucune valeur d'un `.env` n'entre dans une transcription, et 2 lectures sur 3 lui ont échappé.

## La règle qui aurait évité le retour

- RP-2 : classe proposée `garde-env-contournee-par-nom-en-argument`. Règle : le hook refuse la commande dès que son texte nomme un fichier `.env` hors modèle, où que ce nom soit écrit.

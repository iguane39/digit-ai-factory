# Retours forges — Produit-68 — 20261207d

- **Contexte** : autre — étude des fichiers du bureau d'études pour le RAG, complétée d'un plan d'action le 07/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 11 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : bloquant · majeur · mineur.

Aucun retour à porter aux forges sur ce lot : la seule friction du tour était un refus justifié d'un hook.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le hook `fichiers-env` a refusé un `grep` qui lisait `deploy/coolify/.env.exemple` du portail (hors-run seq 11). | Relu par `env-masque.mjs --cles`, la voie que le refus indique. | non | Comportement attendu du garde-fou : rien à changer. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le refus du hook `fichiers-env` nommait la voie permise, `env-masque.mjs --cles`, qui a rendu la liste des clés sans aucune valeur.

## Ordre recommandé

Aucun retour à ordonner sur ce lot.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Aucune : la règle existait (D-106 (b)) et elle a joué.

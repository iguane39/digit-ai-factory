# Retours forges — Produit-81 — 20261215a

- **Contexte** : autre (refonte des documents 99-DOC des packages, hors run)
- **Références hors run** : `forge/hors-run.jsonl` seq 4 ;
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS `<pilot>\input\00-retours\_arrivee\`, par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

Aucun retour ne vise une forge dans ce lot : il ne porte que la remarque restée au produit ci-dessous.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| 4 refus de hooks pendant la refonte des documents 99-DOC : 2 lectures de `web.config` (D-106 (b)), 1 suppression dont la cible passait par une variable (garde rm-variable), 1 chemin Bash à antislashs | Remède de chaque hook appliqué tel quel : `env-masque.mjs`, suppression faite par un script Python, `${f:?}` | non | Rien de généralisable, parce que les quatre refus sont des états voulus des hooks, dont le message donnait déjà le remède |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- Le refus de lecture de `web.config` a donné un remède utilisable sur-le-champ (`env-masque.mjs`).

## Ordre recommandé

Sans objet : aucun retour à traiter par une forge.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Sans objet : aucun défaut, les refus sont des états voulus.

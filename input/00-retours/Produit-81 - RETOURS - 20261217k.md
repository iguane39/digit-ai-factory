# Retours forges — Produit-81 — 20261217k

- **Contexte** : autre (corrections des anomalies de la recette Bascule Produit-09, hors run)
- **Références hors run** : forge/hors-run.jsonl seq 23 ; `forge/mobilisation.jsonl` (demande du 17/12/2026, session 278330d8) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

Aucun retour vers une forge sur ce lot : la seule friction du tour recoupe un retour déjà remis (lot 20261217c) et reste au produit (ci-dessous).

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| forge_tests sur toute la racine du produit (26 pans) : aucun pan terminé ni nouveau point d'avancement en 25 minutes | arrêt, puis relance avec `--pans front interface` | déjà remonté au lot 20261217c (campagne de plusieurs heures sans durée annoncée) ; ce tour en ajoute une mesure : 0 pan en 25 minutes | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- `reserver-decision.mjs` a réservé 3 numéros de décision (D-108 à D-110) sans collision avec la décision D-107 posée le même jour par une autre session.

## Ordre recommandé

Aucun retour à traiter.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Sans objet : aucun retour vers une forge.

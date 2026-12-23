# Retours forges — Produit-81 — 20261221b

- **Contexte** : autre (version 3.1.9, deux marques en base, décision D-111 (a) ; hors run)
- **Références hors run** : forge/hors-run.jsonl seq 34 ; forge/hors-run.jsonl seq 35 ; `forge/mobilisation.jsonl` (demande du 21/12/2026 à 10:21 UTC, session a7a1726f) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

Aucun retour vers une forge sur ce lot : les 2 entrées du tour restent au produit (ci-dessous).

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le hook garde-rm-variable a refusé une suppression dont la cible passait par une variable | commande réécrite avec un dossier écrit en entier | non : le hook a joué son rôle | reste au produit |
| La campagne forge_tests lit le src/ du dossier de travail, que ce produit ne synchronise pas avec son dépôt : elle ne juge pas le build 3.1.9 | la 3.1.9 est jugée par 3 oracles exécutés sur le build et les scripts livrés | non : propre à l'organisation de ce produit | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- Le hook garde-rm-variable a arrêté une suppression par variable avant toute exécution.

## Ordre recommandé

Aucun retour à traiter.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Sans objet : aucun retour vers une forge.

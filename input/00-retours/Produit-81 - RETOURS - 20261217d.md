# Retours forges — Produit-81 — 20261217d

- **Contexte** : autre (cahier de recette illustré « Bascule Produit-09 » en HTML, hors run)
- **Références hors run** : forge/hors-run.jsonl seq 10 ; `forge/mobilisation.jsonl` (demande du 17/12/2026 à 11:00 UTC, session c7674cb1) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

Aucun retour vers une forge sur ce lot : la seule friction du tour reste au produit (ci-dessous).

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le hook garde-rm-variable a refusé « rm -f $S/design-fin.txt » (cible en variable, et suppression placée après le lancement des tâches) | suppression retirée : chaque tâche de fond écrit sa propre ligne de fin | non : la règle est déjà outillée par le hook, qui donne le remède | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- La critique d'implémentation de forge-design (`run-oracles-design.mjs --rendu`) a refusé une page de 81 425 px de haut à 390 px, un badge à 3,74 pour 1 et des badges d'état indiscernables : ses remèdes, appliqués tels quels, ont mené le cahier au PASS sur les 4 pages.
- L'oracle d'images (I5) a fait tracer l'origine de chaque capture dans un manifeste, ce qui distingue captures du testeur, captures du banc et rendus de PDF.

## Ordre recommandé

Aucun retour à traiter.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Sans objet : aucun retour vers une forge.

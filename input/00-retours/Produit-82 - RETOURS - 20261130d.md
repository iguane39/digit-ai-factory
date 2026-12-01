# Retours forges — Produit-82 — 20261130d

- **Contexte** : correction D-76 (a) du 30/11/2026, prix de Scaleway et d'OVH ajoutés au catalogue de la passerelle et déployés sur la recette ; échecs constatés sur la pile locale pendant la vérification.
- **Références ledger** : `forge\ledger.jsonl` seq 488
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-11-30

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

Aucun retour destiné à une forge dans ce lot.

## Remarques restées au produit

- Sur la pile locale reconstruite au commit 95cda0f, `test_budgets_et_cles.py` rend 5 échecs sur 7 (EF-77 à EF-81), alors que 29 tests passaient au commit 9a74153 le 27/11. La cause n'est pas établie : commits des tableaux de bord ou campagne concurrente d'une autre session sur la même pile. La recette a donc été déployée depuis 9a74153 plus le seul correctif de prix, et le main ne s'y déploie pas avant que ce point soit tranché (seq 488) (généralisable : non).

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le test de couverture des prix a rendu rouge sans les lignes ajoutées, en nommant les 2 modèles sans prix, puis vert avec elles.

## Ordre recommandé

Sans objet : aucun retour destiné à une forge.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Ce lot ne suit aucune correction humaine. La règle est propre au produit : une session qui reconstruit la pile locale partagée le dit aux autres avant qu'une campagne de tests y tourne.

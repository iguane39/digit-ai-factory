# Retours forges — Produit-82 — 20261130b

- **Contexte** : relecture indépendante du commit 2010bac (budgets en euros, clés d'API), le 30/11/2026, et vérification de ses 13 constats par la session principale.
- **Références ledger** : `forge\ledger.jsonl` seq 480
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-11-30

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

Aucun retour destiné à une forge dans ce lot.

## Remarques restées au produit

- Un budget en USD ne plafonne ni ne chiffre un modèle sans prix au catalogue de la passerelle : Scaleway et OVH, déclarés dans `fournisseurs.json`, sont absents du catalogue livré et de `modelCatalog`. Correction soumise au porteur en D-76. Cinq défauts mineurs du même commit sont consignés avec lui (seq 480) (généralisable : non, le contrôle de couverture des prix est propre au produit).

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La relecture aveugle par un agent en lecture seule a trouvé le défaut majeur que 179 tests et 20 critiques n'avaient pas vu.

## Ordre recommandé

Sans objet : aucun retour destiné à une forge.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Ce lot ne suit aucune correction humaine. La règle est propre au produit : tout modèle proposé porte un prix au catalogue, et un test le vérifie.

# Retours forges — Produit-82 — 20261201m

- **Contexte** : contrôles d'écran de la vague 2 des écrans de l'Opérateur, le 01/12/2026, rapportés par l'agent constructeur à 20:40.
- **Références ledger** : `forge\ledger.jsonl` seq 594, 595
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## quality-oracles et forge-design, contrôles d'écran

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-109 | mineur | générique | `oracle-filtres-tableau.mjs`, joué sur le DOM après exécution du script, compte les panneaux du composant `table-filters` comme des filtres en double (G10). La recette ne dit pas sur quel état de la page il se joue. Preuve : seq 594. | Dire dans la recette et dans l'aide de l'oracle qu'il se joue sur le HTML servi, ou ignorer les panneaux du composant sur le DOM après script. |
| RT-110 | majeur | générique | Sans `--instance`, le contrôle X7 de la critique d'implémentation échoue sur toute page d'application. La recette ne le rappelle pas, et l'agent a perdu une passe des contrôles d'écran sur 18 écrans avant de le trouver. Preuve : seq 595. | Rendre `--instance` obligatoire pour une page d'application, ou faire nommer l'option par le refus de X7. |

## La règle qui aurait évité le retour

RT-109 relève de la classe `oracle-faux-positif`. RT-110 : classe proposée `option-requise-non-nommee-par-le-refus`, famille `skill-ou-oracle-non-invoque` ; un refus qui dépend d'une option absente nomme cette option.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `run-oracles-design --rendu` a rendu PASS sur les 18 écrans neufs ou modifiés une fois l'option posée.

## Ordre recommandé

RT-110, puis RT-109.

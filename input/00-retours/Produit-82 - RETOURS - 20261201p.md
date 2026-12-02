# Retours forges — Produit-82 — 20261201p

- **Contexte** : session 932840ad du 01/12/2026, 4 modifications du portail demandées par le porteur. L'heure d'une entrée du ledger s'est révélée fausse, et une autre affirmation s'est révélée inexacte.
- **Références ledger** : `forge\ledger.jsonl` seq 607
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, écrivain du ledger

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-113 | mineur | générique | La seq 597 portait l'heure 21:52 au lieu de 20:52, et la seq 607 une affirmation inexacte. `forge/ledger.py rectification` répond « type inconnu ». Chaque correction a donc pris la forme d'un `constat` (seq 598 et 608), que rien ne relie mécaniquement à l'entrée corrigée. Preuve : seq 597, 598, 607 et 608. | Un type `rectification` qui porte `corrige_seq` et le champ corrigé, pour qu'un lecteur du ledger trouve la correction à partir de l'entrée fautive. |

## La règle qui aurait évité le retour

Classe proposée `ledger-sans-rectification`, famille `tracabilite-ledger` : un journal en ajout seul porte un type d'entrée qui corrige une entrée antérieure en la nommant.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook `fichiers-env` a refusé à juste titre une commande qui aurait affiché `Produit-82/.env`.

## Ordre recommandé

RT-113 seul.

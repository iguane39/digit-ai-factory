# Retours forges — Produit-82 — 20261201h

- **Contexte** : 2 sessions du même produit écrivent leurs lots de retours le même jour, le 01/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 578
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, écriture des lots de retours

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-101 | majeur | générique | La session coordinatrice a écrit son lot à l'indice `20261201f`, choisi à la main, alors qu'une autre session du produit l'avait pris à 16:26. L'outil d'écriture a remplacé le fichier sans rien dire. La copie du produit a été rétablie depuis le sas du pilot, et le lot a pris l'indice `g`. `allouer-indice.mjs` donnait le bon indice, mais rien n'oblige à l'appeler avant d'écrire un lot. Preuve : seq 578. | Faire refuser par `oracle-lot.mjs`, ou par le hook d'écriture, un lot dont le nom existe déjà au sas avec un contenu différent, et nommer `allouer-indice.mjs`. |

## La règle qui aurait évité le retour

Classe proposée `lot-ecrase-par-indice-deja-pris`, famille `versionnement-livrable` : un lot de retours prend son indice par `allouer-indice.mjs`, jamais à la main, et un nom déjà pris au sas est refusé.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La copie du sas a permis de rétablir le lot écrasé à l'identique.

## Ordre recommandé

RT-101 seul.

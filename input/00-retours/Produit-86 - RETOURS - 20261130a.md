# Retours forges — Produit-86 — 20261130a

- **Contexte** : hors run, synthèse direction du pentest Produit-81, indice b (logo et couleurs Client-A, marges étroites) ; rangement de l'indice a dans `output\old\`.
- **Références ledger** : `forge\ledger.jsonl` seq 1070 (entrée `type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : remis le 30/11/2026

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Aucun retour de ce lot ne vise une forge : le registre `todo/CLASSES.json` du pilot n'est pas sollicité.

## La règle qui aurait évité le retour

Aucune : le garde-fou a joué son rôle, et son message donnait le remède.

## Remarques restées au produit

| Réf. ledger | Gravité | Remarque | Motif du maintien au produit |
|---|---|---|---|
| seq 1070 | mineur | Le 30/11/2026 vers 08:45, le hook renommage-livrable a refusé un `mv` de l'indice a de la synthèse direction vers `output/old/`. Relancé par `renommer-livrable.mjs`, le HTML a été rangé et tracé (seq 1068) ; le PDF est resté en place, verrouillé par un lecteur ouvert (EBUSY, déplacement défait par le script). | Garde-fou conforme : 1 refus, remède suivi au premier essai. Généralisable : non. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

| Document | Versions | Verdict |
|---|---|---|
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a et 20261125b) |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé : le refus vient d'un hook du produit, qui a fonctionné.

## Confirmations positives

- Le hook renommage-livrable a arrêté un déplacement non tracé sous `output\` et donnait, dans son message, les 2 commandes exactes à jouer.
- `renommer-livrable.mjs` a défait proprement le déplacement du PDF verrouillé, sans laisser de fichier à moitié déplacé.

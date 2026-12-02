# Retours forges — digit-ai-marketing — 20261201b

- **Contexte** : une session du produit applique les commentaires du porteur sur le deck des parcours de formation de la session 2 d'un client, et range la version précédente sous `old/`. Elle lance un `git mv` vers `old/`, que le hook `renommage-livrable` refuse.
- **Références ledger** : `forge\ledger.jsonl` seq 1091 (entrée `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 01/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 refus de hook, 0 correction du porteur, 0 retour adressé à une forge. Ce lot remonte 0 retour au pilot : il trace la friction et la confirmation.

---

## Rattachement

Aucun retour adressé à une forge sur ce lot : aucun registre à interroger.

## Remarques restées au produit

- Le rangement d'une version sous `old/` passe par `renommer-livrable.mjs`, qui trace le déplacement au ledger et laisse un renvoi. Généralisable : non, la règle et l'outil existent et ont fonctionné.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook `renommage-livrable` a refusé les deux `git mv` avant tout déplacement et a donné les deux commandes exactes de `renommer-livrable.mjs`, jouées avec succès.

## Ordre recommandé

Aucun retour à ordonner sur ce lot.

## La règle qui aurait évité le retour

Un livrable sous `output/` se range sous `old/` par `renommer-livrable.mjs`, jamais par `git mv`.

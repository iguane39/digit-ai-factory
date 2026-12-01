# Retours forges — digit-ai-marketing — 20261130g

- **Contexte** : une session du produit livre un deck en quatre versions le même jour, dans le même dossier (indices b, c, puis d), et range sous `old/` les versions remplacées dont le fichier n'est pas tenu ouvert. Elle demande chaque indice à `allouer-indice.mjs --reserver`.
- **Références ledger** : `forge\ledger.jsonl` seq 1071 (entrée `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 30/11/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 indice rendu (« b ») alors que le dossier portait encore un fichier de ce radical et de cet indice (le PDF b), et un fichier d'indice postérieur (« c »). L'indice juste était « d ». Ce lot remonte 1 retour, tiré de 1 entrée du ledger, au pilot.

---

## allouer-indice (`digit-ai-factory`, scripts du pilot)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RF-1 | `--reserver` redonne à la session la lettre qu'elle a déjà réservée pour le même radical, même quand le disque la porte encore, ou porte une lettre plus récente. Après le rangement d'une partie des fichiers d'une version (le .pptx déplacé, le .pdf resté), la session reçoit un indice déjà pris : la livraison aurait écrasé ou dédoublé une version. | Le 30/11/2026, préfixe « Digit-AI - Fit-Retail - Présentation Parcours Formations Claude session 2 - », extension .pptx : la commande rend « b », alors que le dossier contient « …20261130b.pdf » et « …20261130c.pptx » et « .pdf ». `reserverIndice` (scripts/allouer-indice.mjs, l. 229-244) passe la réservation propre (`nomsReserves(… session …)`) à `lettreAvecReservations`, qui la préfère. Ledger seq 1071. | Ne reprendre la réservation de la session que si aucun fichier du dossier ne porte déjà ce jour et cette lettre, toutes extensions confondues, et qu'aucune lettre plus récente n'est prise pour ce radical ; sinon rendre la première lettre libre. Fixture : un dossier avec `X - 20261130b.pdf` et `X - 20261130c.pptx`, une réservation de la session sur `X - 20261130b.pptx`, attendu « d ». |

## Rattachement

Registre interrogé le 30/11/2026, dans `C:\dev\digit-ai-factory`, une commande, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RF-1 | `grep -ci "allouer-indice" todo/TODO.jsonl` → 27 ligne(s) trouvée(s) | 27 | voisins : TF-2724 (candidat, nom réservé sans séparateur) et TF-2737 (candidat, deux sessions sur le même indice) ; aucun ne traite la réservation propre d'une session reprise contre le disque |

## Remarques restées au produit

- Les PDF de deux versions restent hors de `old/`, tenus ouverts par l'éditeur ; le produit les range au tour suivant. Généralisable : non, c'est la règle du produit sur les documents ouverts.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `renommer-livrable.mjs` a défait proprement chaque déplacement refusé sur un PDF ouvert, sans rien laisser à moitié.

## Ordre recommandé

RF-1 seul sur ce lot.

## La règle qui aurait évité le retour

Un indice rendu n'est jamais porté par un fichier du dossier, quelle que soit la réservation qui le désigne.

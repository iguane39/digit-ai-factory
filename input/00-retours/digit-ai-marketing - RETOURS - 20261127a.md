# Retours forges — digit-ai-marketing — 20261127a

- **Contexte** : analyse d'une proposition commerciale reçue d'un cabinet de financement de l'innovation, rendue en note interne ; un renommage du livrable par `mv` a été refusé par le hook du produit.
- **Références ledger** : `forge\ledger.jsonl` seq 866 (entrée `type: retour`), renommage tracé seq 865.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 27/11/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 refus de hook dans le tour, 1 renommage repris par le script tracé, 0 défaut de forge. Ce lot remonte 0 retour aux forges, tiré de 1 entrée du ledger, et garde 1 remarque au produit.

---

## Rattachement

Aucun retour adressé à une forge sur ce lot : aucun registre à interroger.

## Remarques restées au produit

| id | Remarque | Pourquoi elle reste au produit | Généralisable |
|---|---|---|---|
| RM-5 | Le hook `renommage-livrable` a refusé un `mv` sur un livrable sous `output\`, dont le chemin de 166 caractères dépassait le plafond R-4 ; la session a renommé par `renommer-livrable.mjs`, trace au ledger seq 865 (ledger seq 866). | Le refus était juste et donnait la commande de remède ; aucune règle ni aucun outil de forge n'est en défaut. | généralisable : non |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook `renommage-livrable` a bloqué un renommage sans trace et fourni la commande exacte du script ; le lien « Livré » de la restitution est resté juste.
- `oracle-claims` a relevé 33 montants sans renvoi de source dans la note ; les constats étaient réels et sont corrigés.

## Ordre recommandé

Aucun retour à ordonner sur ce lot.

## La règle qui aurait évité le retour

Un livrable se nomme court dès sa première écriture : le plafond de chemin se vérifie avant d'écrire, pas après.

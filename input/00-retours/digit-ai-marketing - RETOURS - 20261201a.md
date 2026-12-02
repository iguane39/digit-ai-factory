# Retours forges — digit-ai-marketing — 20261201a

- **Contexte** : une session du produit retouche le deck des parcours de formation de la session 2 d'un client, selon 12 consignes extraites d'un transcript, dont « ajouter des images » depuis la banque d'images. Pour lister cette banque, elle lance un `grep`, puis un `python` en ligne sur le `.env`, que le hook `fichiers-env` refuse.
- **Références ledger** : `forge\ledger.jsonl` seq 1084 (entrée `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 01/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 2 refus de hook, 0 correction du porteur, 0 retour adressé à une forge. Ce lot remonte 0 retour au pilot : il trace la friction et la confirmation.

---

## Rattachement

Aucun retour adressé à une forge sur ce lot : aucun registre à interroger.

## Remarques restées au produit

- La liste de la banque d'images s'obtient par un script qui lit la seule clé du dossier d'images, comme le générateur du deck le fait déjà, et n'affiche que des noms de fichiers. Généralisable : non, aucune règle ni aucun outil de forge n'en est la cause.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook `fichiers-env` a refusé les deux lectures du `.env` avant tout affichage et a nommé la voie permise, `env-masque.mjs`.

## Ordre recommandé

Aucun retour à ordonner sur ce lot.

## La règle qui aurait évité le retour

Le dossier de la banque d'images se lit par le script du générateur qui le consomme déjà, jamais par une commande qui nomme le `.env`.

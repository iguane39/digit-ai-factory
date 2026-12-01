# Retours forges — digit-ai-marketing — 20261130h

- **Contexte** : une session du produit répond à la question « comment inscrire Digit-AI dans ChatGPT Business ? ». Elle la lit d'abord comme l'abonnement payant ; le porteur corrige vers « Entreprises dans ChatGPT » (Business Hub, annonce d'OpenAI du 10/11/2026). En cherchant une voie automatique pour le DNS, elle lance un `grep` sur des `.env`, que le hook `fichiers-env` refuse.
- **Références ledger** : `forge\ledger.jsonl` seq 1075 (entrée `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 30/11/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 correction du porteur, 1 refus de hook, 0 retour adressé à une forge. Ce lot remonte 0 retour au pilot : il trace la friction et la confirmation.

---

## Rattachement

Aucun retour adressé à une forge sur ce lot : aucun registre à interroger.

## Remarques restées au produit

- La lecture de « ChatGPT Business » comme l'abonnement payant est une erreur de la session, corrigée par le porteur dans le tour suivant. Généralisable : non, aucune règle ni aucun outil de forge n'en est la cause.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook `fichiers-env` a refusé un `grep` sur des `.env*` avant tout affichage et a nommé la voie permise, `env-masque.mjs --cles`, qui a suffi à constater l'absence de clé Cloudflare.

## Ordre recommandé

Aucun retour à ordonner sur ce lot.

## La règle qui aurait évité le retour

Une offre nommée par le porteur se recoupe avec la page officielle qu'il cite ou, à défaut, avec les deux offres homonymes avant de répondre.

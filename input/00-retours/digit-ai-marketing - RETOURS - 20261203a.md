# Retours forges — digit-ai-marketing — 20261203a

- **Contexte** : une session du produit produit des diapositives complémentaires de formation et leurs fichiers d'exercice pour un client. En remplaçant une image JPEG par sa version PNG dans un dossier de génération, elle lance une suppression dont la cible passe par une variable, que le garde `garde-rm-variable` refuse avant exécution.
- **Références ledger** : `forge\ledger.jsonl` seq 1115 (entrée `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 03/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 refus de hook, 0 correction du porteur, 0 retour adressé à une forge. Ce lot remonte 0 retour au pilot : il trace la friction et la confirmation.

---

## Rattachement

Aucun retour adressé à une forge sur ce lot : aucun registre à interroger.

## Remarques restées au produit

- La suppression d'une image remplacée par une cible en variable est refusée avant exécution ; la commande rejouée avec le chemin écrit en entier a suffi. Généralisable : non, le garde et sa consigne existent et ont fonctionné, comme le 01/12/2026.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le garde `garde-rm-variable` a refusé la suppression avant tout effet et a donné la réécriture attendue, chemin écrit en entier ou suppression faite par un script.

## Ordre recommandé

Aucun retour à ordonner sur ce lot.

## La règle qui aurait évité le retour

Une suppression se joue sur un chemin écrit en entier, jamais sur une cible portée par une variable.

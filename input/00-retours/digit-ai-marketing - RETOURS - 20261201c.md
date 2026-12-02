# Retours forges — digit-ai-marketing — 20261201c

- **Contexte** : une session du produit produit la version courte, 5 diapositives, du deck des parcours de formation de la session 2 d'un client. Elle prépare un dossier de travail neuf hors dépôt et lance une suppression dont la cible passe par une variable, que le garde `garde-rm-variable` refuse avant exécution.
- **Références ledger** : `forge\ledger.jsonl` seq 1110 (entrée `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 01/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 refus de hook, 0 correction du porteur, 0 retour adressé à une forge. Ce lot remonte 0 retour au pilot : il trace la friction et la confirmation.

---

## Rattachement

Aucun retour adressé à une forge sur ce lot : aucun registre à interroger.

## Remarques restées au produit

- La suppression d'un dossier de travail par une cible en variable est refusée avant exécution ; la commande rejouée sans suppression a suffi, le dossier étant neuf. Généralisable : non, le garde et sa consigne existent et ont fonctionné.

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

# Retours forges — digit-ai-marketing — 20261214d

- **Contexte** : version 2.1 du compte rendu d'une séance de formation, matinée ajoutée depuis un enregistrement Plaud transcrit le 14/12/2026 ; un refus du hook de garde avant outil pendant le tour.
- **Références ledger** : `forge\ledger.jsonl` seq 1576 (entrée `type: retour`, destinataire produit), constat seq 1574.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 1 refus du hook garde-rm-variable sur 1 commande ; 0 retour vers une forge.

---

## Remarques restées au produit

- RP-263 : le hook garde-rm-variable a refusé « rm -rf "$S/relire2-$a" », une suppression de dossiers jetables dont la cible passait par une variable ; la session a recréé les dossiers sans rien supprimer. Le refus est fondé : l'erreur est celle de la session, et la règle est déjà outillée par le hook. Généralisable : non.

## Rattachement

Aucun retour ne vise une forge ; le sidecar est vide.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le garde-fou avant outil a refusé la commande sans rien exécuter, et son message disait comment la réécrire.

## Ordre recommandé

Aucun retour à traiter par une forge sur ce lot.

## La règle qui aurait évité le retour

RP-263 : une suppression nomme sa cible en entier, jamais par une variable.

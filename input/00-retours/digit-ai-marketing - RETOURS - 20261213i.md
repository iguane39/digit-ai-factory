# Retours forges — digit-ai-marketing — 20261213i

- **Contexte** : production du guide HTML des apprenants de la journée de formation du 16/12/2026, le 13/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 1533 (entrée `type: retour`, friction de la session).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 13/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 geste refusé par un hook de la Factory dans le tour, à raison. Ce lot remonte 0 retour aux forges et garde 1 remarque au produit.

---

## Remarques restées au produit

| id | Remarque | Pourquoi elle reste au produit | Généralisable |
|---|---|---|---|
| RM-18 | La session a lancé un effacement de dossier de captures dont la cible passait par une variable ; le garde des suppressions l'a refusé, et la commande a été rejouée dans un dossier neuf, sans effacement. (ledger seq 1533) | La règle est connue et le message du hook donne le remède ; la faute est à la session, aucun outil de forge n'a failli. | généralisable : non |

## Rattachement

Aucun retour envoyé aux forges sur ce lot : aucune commande de rattachement à jouer.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Les oracles de forge-design et le rendu du socle des pages HTML ont relevé 1 espacement hors échelle et 3 débordements à 390 pixels ; chacun s'est corrigé à la source en un passage.
- Le contrôle des pages HTML a exigé une légende pour les repères EF et ENF et un libellé pour chaque lien court : la page y a gagné pour un lecteur qui ne connaît pas le produit.

## Ordre recommandé

Aucun retour aux forges à ordonner sur ce lot.

## La règle qui aurait évité le retour

Aucune règle de forge en cause : la remarque RM-18 reste au produit.

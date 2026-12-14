# Retours forges — digit-ai-marketing — 20261213h

- **Contexte** : préparation de la copie expurgée d'un produit pour une journée de formation (décision du porteur D-284 (a)), le 13/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 1521 (entrée `type: constat`, correction de la session).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 13/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 affirmation fausse de la session, 448 fichiers comptés à tort comme portant des noms de clients ; 2 gestes refusés par les hooks de la Factory dans le tour, tous deux à raison. Ce lot remonte 0 retour aux forges et garde 1 remarque au produit.

---

## Remarques restées au produit

| id | Remarque | Pourquoi elle reste au produit | Généralisable |
|---|---|---|---|
| RM-17 | La session a présenté au porteur, dans une décision, 448 fichiers d'un produit comme portant des noms d'autres clients, en comptant deux noms de directions de design ; la mesure faite pour préparer la copie l'a démenti. (ledger seq 1521) | Le compte reposait sur une recherche de chaînes sans vérifier ce que les noms désignaient ; aucun skill n'était en jeu. | généralisable : non |

## Rattachement

Aucun retour envoyé aux forges sur ce lot : aucune commande de rattachement à jouer.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook de lecture des fichiers d'environnement a refusé la lecture d'un modèle de fichier d'environnement de la copie, et le script de masquage qu'il propose a suffi à juger les 2 alertes de secrets.
- Le garde des suppressions par variable a refusé un effacement de dossier ; la commande réécrite sans suppression a suffi.
- La table des noms du canal confidentiel, passée au contrôle de la copie, n'a relevé que le nom du produit lui-même, voulu.

## Ordre recommandé

Aucun retour aux forges à ordonner sur ce lot.

## La règle qui aurait évité le retour

Aucune règle de forge en cause : la remarque RM-17 reste au produit.

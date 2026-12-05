# Retours forges — Produit-12 — 20261203b

- **Contexte** : hors run — retour de la gestionnaire sur les noms et civilités des salutations, relayé par le porteur le 03/12/2026 (« Voici un retour de la gestionnaire sur les noms et civilités qui sont souvent mal repris dans les réponses »)
- **Références ledger** : `forge\ledger.jsonl` seq 653 à 654 (décision D-263 seq 653 ; retour destinataire produit seq 654)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-03


> Annoté par le pilot le 05/12/2026 à l'accueil, avant ingestion (précédent D-247 (a)) : les noms de 2 correspondants des clients du produit, en titre de documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B », et le nom d'une correspondante citée en confirmation est retiré ; le dépôt du pilot est public.

---

Le constat porte sur la salutation des brouillons du produit : il reste au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot : l'écrivain du ledger et la réservation des décisions ont rendu leur résultat. La réservation de D-263 a pris 87 s, dont 20 s d'un `git fetch` échoué hors ligne ; l'outil l'a dit et a poursuivi sur la branche locale.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Noms et civilités mal repris : 9 salutations sur 71 nomment autre chose que la personne, 13 emploient « Prénom Nom », forme que la gestionnaire n'écrit pas (seq 654) | pas encore : P16 de D-261 élargie, forme tranchée par D-263 | non | propre à la consigne de rédaction et au calcul du nom à saluer du produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 4 documents mûrs déjà déclarés gardent leur verdict.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

La rédaction lit déjà une signature : le brouillon 258 salue la correspondante par sa civilité et son nom tirés de sa signature, quand le nom affiché était autre.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

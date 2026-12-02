# Retours forges — Produit-12 — 20261202a

- **Contexte** : hors run — cycle planifié de la boucle des brouillons du 02/12/2026 à 15:00, premier à mesurer la 0.9.7 en production
- **Références ledger** : `forge\ledger.jsonl` seq 634 à 644 (décision D-261 seq 634 ; retours destinataire produit seq 635 à 643 ; verdict du cycle seq 644)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-02

---

Le relevé de 15:01 a lu la production en lecture seule. Les 9 constats du cycle portent sur le courrier du cabinet et sur l'outillage de la boucle : ils restent au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot : les outils du pilot employés (écrivain du ledger, réservation des décisions, allocation des indices, mobilisation, `oracle-ecriture`) ont rendu leur résultat sans friction nouvelle. La réservation de D-261 a encore pris environ 2 minutes, lenteur déjà remontée par RS-62.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Deux brouillons perdus au dépôt : un objet ou un nom de pièce replié garde son retour à la ligne (275, 276, seq 635) | pas encore : P15, décision D-261 | non | propre à la relève et au dépôt IMAP du produit |
| Salutation tirée d'une partie locale chiffrée ou d'un nom affiché numérique, signalée par la gestionnaire (279, 284, seq 636) | pas encore : P16, décision D-261 ; corpus R-33, R-34 | non | propre aux règles de salutation du produit |
| Le copieur de l'agence reçoit un accusé de réception (283, seq 637) | pas encore : P17, décision D-261 ; corpus R-35 | non | propre aux règles de dépôt du produit |
| Un document demandé laisse un brouillon vide au lieu d'un « ci-joint » (280, 260, seq 638) | pas encore : P18, décision D-261 ; corpus R-36 | non | propre à la consigne de rédaction du produit |
| La boîte en copie d'un échange entre tiers reçoit un brouillon en production (281, seq 639) | pas encore : P19, décision D-261 ; cas R-17 | non | propre aux règles de dépôt du produit |
| Le relevé ne compte pas un transfert fait avant le dépôt du brouillon (274, seq 640) | pas encore : P20, décision D-261 | non | propre à l'outillage de la boucle |
| Libellé interne du référentiel recopié, formule de politesse du correspondant recopiée, contresens et engagement déjà connus (seq 641 à 643) | surveillés, sans proposition | non | propres à la consigne de rédaction du produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 4 documents mûrs déjà déclarés gardent leur verdict.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres [client A] | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres [société cliente B] | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees [client A] | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees [société cliente B] | 5 | reste au produit, pour la même raison |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

La 0.9.7 nomme les pièces du mail reçu dans l'accusé (274, 275, 283) et salue « Bonjour, » une boîte sans nom affiché. La mesure sans pied de signature fait passer le seul brouillon 243 de retouché à réécrit, comme prévu. Le relevé compte les transferts à un collègue choisis par D-258 (b) : 11 sur 40 brouillons supprimés ou réécrits.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

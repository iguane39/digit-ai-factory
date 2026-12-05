# Retours forges — Produit-12 — 20261203a

- **Contexte** : hors run — relevé hors cycle de la boucle des brouillons du 03/12/2026 à 15:58, sur demande du porteur (« Fais une synthèse des brouillons emails générés »)
- **Références ledger** : `forge\ledger.jsonl` seq 645 à 651 (décision D-262 seq 645 ; retours destinataire produit seq 646 à 650 ; verdict du relevé seq 651)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-03


> Annoté par le pilot le 05/12/2026 à l'accueil, avant ingestion (précédent D-247 (a)) : les noms de 2 correspondants des clients du produit, en titre de documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B », et le nom d'une correspondante citée en confirmation est retiré ; le dépôt du pilot est public.

---

Le relevé de 15:58 a lu la production en lecture seule. Les 5 constats portent sur le courrier du cabinet et sur les règles de dépôt et de rédaction du produit : ils restent au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot : les outils du pilot employés (écrivain du ledger, réservation des décisions, mobilisation, `oracle-ecriture`) ont rendu leur résultat sans friction nouvelle. La réservation de D-262 a pris moins d'une minute.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Un brouillon retiré au profit d'un brouillon du même fil jamais déposé (290, 291, seq 646) | pas encore : P21, décision D-262 ; P15 de D-261 pour l'échec du dépôt | non | propre au remplacement et au dépôt IMAP du produit |
| Un mail adressé à un collègue du cabinet reçoit un brouillon, hors de la garde E-146 (293, 294, seq 647) | pas encore : P22, décision D-262 ; corpus R-37, R-38 | non | propre aux règles de dépôt du produit |
| Un avis automatique de facture reçoit un brouillon (289, seq 648) | pas encore : P23, réglage du paramètre `expediteurs_automates`, décision D-262 | non | propre au paramétrage du produit |
| Un propriétaire qui relaie une facture de fournisseur reçoit la réponse écrite pour le fournisseur (292, 286, seq 649) | pas encore : P24, décision D-262 ; corpus R-39, R-40 | non | propre à la consigne de rédaction du produit |
| Transmission annoncée sans geste du cabinet, salutation d'une indivision, formule de l'étude recopiée (291, 287, 296, seq 650) | surveillés, sans proposition | non | propres à la consigne de rédaction du produit |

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

Un brouillon qui pose un repère par question sert : le 284 et le 288 de la 0.9.7 sont retouchés à 0,353 et 0,323, la gestionnaire gardant le plan. La garde E-146 a écarté 2 mails qui répondaient à un collègue, et la liste des automates 2 avis automatiques.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

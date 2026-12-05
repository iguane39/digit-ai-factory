# Retours forges — Produit-12 — 20261205d

- **Contexte** : hors run — réponses du porteur « 266a 267a 268a 269a » (05/12/2026) et codage de la 0.9.9
- **Références ledger** : `forge\ledger.jsonl` seq 689 à 694 (réponses D-266 à D-269 seq 689 à 692 ; verdict de la 0.9.9 seq 693 ; retour destinataire produit seq 694)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-05


> Annoté par le pilot le 05/12/2026 au soir, à l'accueil, avant ingestion (précédent D-247 (a)) : les noms de 2 correspondants des clients du produit, en titre de documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B » ; le dépôt du pilot est public.
---

La 0.9.9 est codée : la date proposée et le renvoi vers un autre service restent en repère, les pièces se nomment par leur nature, et la particule du nom salué reste en minuscule. Le seul constat porte sur un critère du corpus d'évaluation du produit : il reste au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la porte de la cascade et l'accès à Railway par l'API ont rendu leur résultat sans friction ; la clé de production a été tirée par `forge/railway_api.py`, sans affichage.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le cas R-42 du corpus interdisait « service compétent pour », la phrase même que sa situation attend : le brouillon juste a échoué pour 0,0122 USD (seq 694) | critère remplacé par « avons transmis » et « transmettre votre demande », puis R-42 PASS | non | propre au corpus du produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Les trois cas neufs du corpus (R-41 à R-43), écrits par le cycle avant le codage, ont servi de test rouge puis vert contre Claude, pour 0,05 USD.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

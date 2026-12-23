# Retours forges — Produit-12 — 20261218e

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : run Produit-12-20260906a — capture du porteur du 18/12/2026 : le mail Iléo « Votre consommation d'eau : suspicion de fuite », adressé à « [nom du dossier] <[adresse de la boîte de gestion du cabinet]> », n'a été ni rattaché au dossier [nom du dossier] (ligne 40 du tableau de répartition, [une gestionnaire]) ni transféré ; demande d'identifier les étapes manquées, de les compléter, de les implémenter et de les tester
- **Références ledger** : `forge\ledger.jsonl` seq 829 (1 retour, destinataire produit), seq 834 (verdict du correctif), D-298 posée
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-18

---

Le mail 1292 n'a reçu aucun brouillon, son expéditeur étant un automate, et seuls les brouillons partaient au gestionnaire. Le nom affiché devant l'adresse de la boîte, « [nom du dossier] », n'était lu par aucun indice du dossier. Le correctif local 0ae93d5 lit ce nom (E-187) et transfère au gestionnaire le mail sans brouillon d'une boîte commune (E-188). Le retour porte sur le produit ; aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la réservation de décision et l'allocation d'indice ont rendu leur résultat sans friction imputable à une forge. Le seul geste refusé du tour, un `git stash push` sans étiquette, l'a été à bon droit par le garde du produit (TF-1754) ; la vérification s'est faite par copie des fichiers.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Un mail de boîte commune sans brouillon n'arrive jamais au gestionnaire, et le nom inscrit devant l'adresse du cabinet n'est lu par aucun indice (seq 829) | indice « destinataire » en tête, transfert du mail sans brouillon par indices forts, table `acheminements_mails` ; 12 tests, rejeu en lecture seule sur la production : 1292 retrouvé, 5 transferts sur 40, lettre Boulanger et avis de tickets écartés (seq 834) | non | reste au produit, parce que l'acheminement suit le tableau de répartition propre à ce cabinet |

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
| Dashboard tests | 7 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : la production n'a été que lue.

## Confirmations positives

Rejouer la recherche du gestionnaire en production, module modifié chargé à part dans le conteneur, a mesuré la portée réelle avant tout déploiement. C'est ce rejeu qui a écarté le nom rare et l'adresse citée pour les mails sans brouillon.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

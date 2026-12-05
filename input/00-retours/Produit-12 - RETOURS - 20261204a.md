# Retours forges — Produit-12 — 20261204a

- **Contexte** : hors run — cycle planifié de la boucle des brouillons du 04/12/2026 à 15:00, arrêté à l'étape 1 : le relevé de la production a échoué
- **Références ledger** : `forge\ledger.jsonl` seq 668 à 670 (verdict ÉCHEC du relevé seq 668 ; retour destinataire produit seq 669 ; D-265 réservée seq 670)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : a_remettre


> Annoté par le pilot le 05/12/2026 à l'accueil, avant ingestion (précédent D-247 (a)) : les noms de 2 correspondants des clients du produit, en titre de documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B », et le nom d'une correspondante citée en confirmation est retiré ; le dépôt du pilot est public.
---

Smart App Control, le contrôle d'application de Windows, refuse depuis le 04/12 à 15:01 le client Railway du poste. Le relevé n'a donc pas pu lire la production. Le seul constat porte sur le message d'erreur du script de relevé : il reste au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. Le blocage vient du réglage du poste, pas d'un outil du pilot ou d'une forge. L'écrivain du ledger et la réservation de D-265 ont rendu leur résultat sans friction ; la réservation a pris 10 secondes.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le relevé rend « lecture distante en échec (code 1) » avec un message vide quand le client Railway est refusé par Windows : la cause ne se lit que dans le journal CodeIntegrity (seq 669) | pas encore : tester `railway --version` avant la lecture et nommer la cause ; la voie d'accès elle-même attend D-265 | non | propre aux scripts de la boucle du produit |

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

Aucun garde-fou de plateforme relevé sur ce lot. Le refus vient de Smart App Control, réglage de Windows sur le poste : 11 événements 3033 au journal CodeIntegrity sur `railway.exe` 5.68.0 entre 15:01:38 et 15:02:41, et des refus de `bandit.exe` et `pip-audit.exe` au même journal. Le lever relève du porteur (D-265).

## Confirmations positives

La consigne d'arrêt a tenu : `etat.json` n'avance pas sur un relevé en échec, et le cycle du lundi 07/12 reprendra la fenêtre au 03/12 à 15:58, sans perte.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

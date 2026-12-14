# Retours forges — Produit-12 — 20261212b

- **Contexte** : hors run — consigne du porteur du 12/12/2026 sur le brouillon 340 (« Bonjour Léa, ») et codage de la 0.9.10
- **Références ledger** : `forge\ledger.jsonl` seq 737 à 739 et 741 (réponse partielle à D-274 seq 737 ; retour destinataire produit seq 738 ; verdict de la 0.9.10 seq 739 ; D-278, GO de mise en production, seq 741)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : a_remettre

---

La 0.9.10 est codée : la salutation ne peut plus porter un prénom absent du mail, et le tutoiement de la gestionnaire dans le fil est lu par le code, qui donne à la rédaction le prénom signé par le correspondant. Le seul retour du lot vise le produit lui-même. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la réservation de D-278, la porte de la cascade, le corpus contre Claude, le staging et l'envoi à blanc par l'API de Railway ont rendu leur résultat sans friction neuve.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le nom de la correspondante était au contexte (« Madame <nom de la correspondante> »), mais la consigne l'écartait dès que la gestionnaire avait répondu dans le fil, et le code ne transmettait aucun prénom pour un échange tutoyé (seq 738, P39) | ligne « Registre » calculée par le code, prénom signé par le correspondant, garde du prénom seul absent du mail (E-170, E-171, commit a8611de) | non | propre à la rédaction du produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres (dossier d’un particulier) | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres (dossier d’une société cliente) | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees (dossier d’un particulier) | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees (dossier d’une société cliente) | 5 | reste au produit, pour la même raison |
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot. Le hook du poste `garde-rm-variable` a refusé une fois `rm -rf "$D"` avant exécution ; la commande a été réécrite sans suppression, et ce refus est déjà consigné au lot 20261206a.

## Confirmations positives

Le cas R-50 du corpus, écrit par le cycle du 11/12 avant le codage, a servi de test rouge puis vert contre Claude : « Bonjour Pauline, » et le tutoiement, pour 0,0129 USD.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

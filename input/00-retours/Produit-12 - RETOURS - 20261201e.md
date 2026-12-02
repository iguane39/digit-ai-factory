# Retours forges — Produit-12 — 20261201e

- **Contexte** : hors run — actions A1, A2 et A3 du 01/12/2026 : route à porte de la 0.9.7 jusqu'à la décision GO D-260, tâche planifiée de la boucle vérifiée, corpus complet de rédaction rejoué contre Claude
- **Références ledger** : `forge\ledger.jsonl` seq 626 à 631 (réponse du porteur seq 626 ; décision D-260 réservée seq 627 ; verdicts seq 628, 630, 631 ; retour destinataire produit seq 629)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-01

---

La 0.9.7 a passé sa route à porte et attend le GO. Le corpus complet révèle un défaut antérieur à la 0.9.7, gardé au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'audit forge-tests publie 12 avertissements nouveaux sur des secrets fictifs de fichiers de test inchangés : c'est le comportement voulu par la nouvelle version du pan sécurité (9f954b0), pas un défaut de l'outil.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le cas R-17, cabinet en copie d'un échange entre un propriétaire et son menuisier, reçoit un accusé au lieu d'aucun brouillon ; l'échec se reproduit avec la consigne de la 0.9.6 (seq 629) | pas encore : garde déterministe à proposer au prochain cycle, après comptage sur les mails réels | non | propre à la consigne de rédaction du produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot, hors le tableau de bord généré par forge-tests lui-même.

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

Le rejeu ciblé de R-17 avec la consigne de la 0.9.6 a tranché en 2 appels qu'il ne s'agissait pas d'une régression : la comparaison à l'état antérieur a évité de bloquer la mise en production sur un faux motif.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

# Retours forges — Produit-12 — 20261130e

> Annoté à la réception (pilot, 01/12/2026) : les noms de 2 correspondants des clients du produit, en titre de 4 documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B » ; le dépôt du pilot est public.

- **Contexte** : hors run — cycle planifié de la boucle d'amélioration des brouillons, le 30/11/2026 à 15:00 (tâche « Produit-12 - Boucle brouillons »)
- **Références ledger** : `forge\ledger.jsonl` seq 602 à 612 (D-256 à D-258 réservées seq 602 à 604 ; retours destinataire produit seq 605 à 610, pilot seq 611 ; verdict seq 612)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-11-30

---

Le cycle a relevé la production en lecture seule et relu 15 brouillons, sur trois versions servies le même jour. Il trouve 6 défauts nouveaux, dont un contresens de la 0.9.6 sur les pièces jointes et une erreur de la mesure de l'usage. Tous restent au produit. Un seul retour va au pilot : l'outil de réservation des décisions met environ 2 minutes par appel, sans signe de vie.

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-62 | mineur | générique | Le 30/11/2026, 3 réservations successives par `scripts/reserver-decision.mjs` depuis le produit. La première, avec fetch, dépasse le délai de 120 s de l'appel et passe en arrière-plan ; elle s'inscrit à 14:56:19Z. Les 2 suivantes, avec `--sans-fetch`, prennent encore environ 2 minutes chacune (D-257 à 14:58:31Z, D-258 à 14:58:46Z, lancées vers 14:56:30Z). `--prochain` répond en quelques secondes. Aucune sortie intermédiaire ne dit ce qui attend. Preuve : ledger seq 602 à 604 et seq 611 | Mesurer la phase lente (verrou, registre commun du poste, écrivain du ledger) et afficher l'étape en cours ; à défaut, documenter la durée attendue en tête de l'outil, pour que l'appelant le lance en arrière-plan |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le brouillon 256 de la 0.9.6 écrit qu'un mail sans texte n'est pas parvenu et demande un renvoi, alors que ses 3 pièces sont jointes au brouillon : la rédaction ne reçoit pas leurs noms (seq 605) | pas encore : proposition P7, contexte et consigne de rédaction, corpus R-26, décision D-256 | non | propre au contexte de rédaction du produit |
| La part reprise du 243 vaut 0,178 grâce au seul pied de signature de la gestionnaire ; sans lui, 0 ; taux du cycle 0,207 au relevé, 0,190 corrigé (seq 606) | pas encore : proposition P8, code de la mesure, décision D-256 | non | propre à la mesure de l'usage du produit |
| Le brouillon 255 salue « Bonjour Contact » suivi du nom d'une étude ; `salue_de` ne traite pas les boîtes de service qu'annonce sa documentation (seq 607) | pas encore : proposition P9, garde de la salutation, corpus R-27, décision D-256 | non | propre à la garde de salutation du produit |
| La règle R9 du cabinet fait promettre une intervention pour un débouchage, réparation locative ; la gestionnaire l'a corrigé et demandé par mail (seq 608) | pas encore : proposition P10, règle du cabinet, corpus R-28, décision D-257 | non | propre aux règles du cabinet |
| Le brouillon 249 ne renvoie pas au syndic une demande sur les parties communes, ce que la gestionnaire a écrit à sa place (seq 609) | pas encore : proposition P11, consigne de rédaction, corpus R-29, décision D-256 | non | propre à la consigne de rédaction du produit |
| 7 des 28 brouillons supprimés depuis le 23/11 sont suivis d'un transfert à un collègue du cabinet ; le produit ne connaît pas la répartition des immeubles (seq 610) | pas encore : proposition P12, sort « transféré » au relevé puis règle de dépôt, décision D-258 | non | propre au produit et à l'organisation du cabinet |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 4 documents mûrs déjà déclarés au lot 20261127e gardent leur verdict.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Le relevé a lu la production en code 0, fenêtre reprise à la fin du relevé de 08:14. La règle E-141 de la 0.9.5 a écarté à bon droit le mail 624, échange entre un propriétaire et une étude où le cabinet n'était qu'en copie. `oracle-ecriture` a trouvé 4 nombres écrits en lettres dans la synthèse, que la relecture n'avait pas vus.

## Ordre recommandé

RS-62 seul, sans dépendance.

## La règle qui aurait évité le retour

Un outil qui peut durer plus d'une minute dit sa durée attendue, ou affiche l'étape en cours.

Classe proposée au pilot : `outil-lent-sans-signe-de-vie` (famille `contrat-interface-forge`), un outil du pilot dépasse le délai d'appel d'une session sans dire ce qu'il attend.

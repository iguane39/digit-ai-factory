# Retours forges — Produit-12 — 20261130b

> Annoté à la réception (pilot, 01/12/2026) : les noms de 2 correspondants des clients du produit, en titre de 4 documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B » ; le dépôt du pilot est public.

- **Contexte** : hors run — corrections D-251 (a) et D-252 (a) codées dans la 0.9.5 et corpus d'évaluation rejoué contre Claude (D-246 (a)), le 30/11/2026
- **Références ledger** : `forge\ledger.jsonl` seq 576 à 583 (réponses du porteur seq 576 à 579 ; retours destinataire produit seq 580, 581, 582 ; verdict seq 583)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-11-30

---

Le premier rejeu du corpus depuis la 0.9.5 a trouvé 2 défauts de la consigne de rédaction, corrigés dans le tour, et 1 cas resté instable. Les 3 constats restent au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot : les refus de hook du tour (remisage sans étiquette, lecture d'un `.env`, suppression par variable) ont chacun indiqué leur voie permise, suivie sans perte.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La garde E-141 de la 0.9.5 rendait « aucun brouillon » au cas R-10, qui confie un contrat « aux soins du cabinet » (seq 580) | consigne : le mail cite le cabinet dès qu'il le nomme ou lui confie quelque chose ; R-10 PASS au rejeu suivant | non | propre à la consigne de rédaction du produit |
| Claude rejugeait R6 et écartait une agence partenaire familière (R-21), puis reprenait la salutation de la partenaire (seq 581) | consigne : R6 ne se juge jamais dans la rédaction ; salutation de la titulaire reprise mot pour mot ; R-21 PASS 3 fois sur 3 | non | propre à la consigne de rédaction du produit |
| Le cas R-13 reste instable, 2 tirages sur 4 (seq 582) | pas encore : suivi par la trace « titulaire_nommee » au prochain cycle de la boucle | non | propre à la rédaction du produit |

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

La mesure de la règle E-146 sur 229 mails réels, avant de la livrer, a montré qu'elle écartait aussi un brouillon parti tel quel ; la règle a été resserrée avant tout commit.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

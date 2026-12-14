# Retours forges — Produit-12 — 20261211a

- **Contexte** : hors run — cycle planifié de la boucle des brouillons du 11/12/2026, corbeille vidée et trois relais de plus
- **Références ledger** : `forge\ledger.jsonl` seq 722 à 731 (décisions D-274 seq 722 et D-275 seq 723 ; retours destinataire produit seq 724 à 730 ; verdict du cycle seq 731)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-11

---

Le relevé a lu la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265), en 21 secondes, code 0. Les 7 constats portent sur la rédaction des brouillons, un réglage de production et l'outil de mesure de la boucle : ils restent au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. Le relevé, l'écrivain du ledger, la réservation des décisions et `oracle-ecriture` ont rendu leur résultat sans friction.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La salutation recopie « Léa », le prénom que la consigne de rédaction donne en exemple (340, seq 724) | pas encore : P34, décision D-274 ; corpus R-50 | non | propre à la consigne de rédaction du produit |
| Le brouillon vouvoie un partenaire que la titulaire tutoie dans le fil sans le saluer (335, 340, seq 725) | pas encore : P35, décision D-274 ; corpus R-50 | non | propre à la consigne de rédaction du produit |
| Un mail adressé à une étude d'huissier, le cabinet en second destinataire « À », reçoit un brouillon (343, seq 726) | pas encore : P36, décision D-274 ; corpus R-51 | non | propre à la garde des destinataires du produit |
| Une relance automatique d'EDF reçoit un brouillon qui nie le dossier du cabinet (342, seq 727) | pas encore : P37, réglage de production et consigne, décision D-274 ; corpus R-52 | non | propre au paramétrage et à la consigne du produit |
| La corbeille vidée par la gestionnaire fait compter « disparus » 9 brouillons supprimés, taux affiché 0,545 au lieu de 0,316 (seq 728) | pas encore : P38, décision D-275 ; correction à la main dans la synthèse | non | propre à la mesure de la boucle du produit |
| Trois brouillons de plus relayés à un collègue, comptés introuvables (338, 339, 341, seq 729) | pas encore : P28, décision D-271 reposée | non | propre à la mesure de la boucle du produit |
| Classes connues revues sur 10 brouillons de la 0.9.8 : nom de fichier retiré à la main, lien de l'extranet absent, logo de signature dans le bandeau des pièces (seq 730) | la 0.9.9 couvre les noms de fichier (E-168), D-270 en attente ; lien de l'extranet sous P32, D-272 | non | propre à la consigne de rédaction du produit |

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

Aucun garde-fou de plateforme relevé sur ce lot : le relevé est passé par l'API de Railway, sans le client que Smart App Control refuse.

## Confirmations positives

`reserver-decision.mjs` a réservé D-274 en 10,5 secondes, `git fetch` compris, et D-275 sans fetch : la correction de RS-68 (TF-3151) tient pour le deuxième cycle de suite. `oracle-ecriture` a jugé la synthèse du cycle PASS au premier passage.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

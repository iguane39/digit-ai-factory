# Retours forges — Produit-12 — 20261221b

> **Annoté à la réception le 23/12/2026** : avant l'enregistrement de ce lot, les noms et les adresses de tiers du cabinet (un particulier, des sociétés, des propriétaires) sont remplacés par leur rôle entre crochets, selon la règle des noms de personnes de l'accueil. L'original reste chez le produit.

- **Contexte** : hors run — cycle planifié de la boucle des brouillons du 21/12/2026, premiers jours de la 0.9.17 et de ses dépôts dans la boîte des gestionnaires
- **Références ledger** : `forge\ledger.jsonl` seq 918 à 925 (décision D-319 seq 918 ; retours destinataire produit seq 919 à 924 ; verdict du cycle seq 925)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-21

---

Le relevé a lu la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265), en 40 secondes, code 0. Une requête à part a lu la table des acheminements, et un script de session a prouvé les relais faits à la main. Les 6 constats portent sur les brouillons, l'acheminement et la mesure du produit. Aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. `reserver-decision.mjs` a réservé D-319 en 6 secondes et listé 5 décisions voisines à relire ; aucune ne retirait une option posée. `oracle-ecriture` a jugé la synthèse PASS à la première passe.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| L'adresse « no.reply@ », au point séparateur, échappe à la garde des automates : 2 brouillons pour un appel de charges (472, 473, seq 919) | pas encore : P62, décision D-319 ; corpus R-72 | non | propre à la garde des automates du produit |
| Le gestionnaire a reçu le mail lui-même ; le brouillon reste dans la boîte gestion, qui le lui relaie à la main (480, seq 920) | pas encore : P63, décision D-319 | non | propre à l'acheminement du produit |
| Le brouillon rappelle l'espace extranet sans demande de document, alors que la signature de la boîte le porte (483, seq 921) | pas encore : P64, décision D-319 ; corpus R-73 | non | propre à la consigne de rédaction du produit |
| Un propriétaire signale un message reçu par erreur ; le brouillon le contredit (485 puis 498, seq 922) | pas encore : P65, décision D-319 ; corpus R-74 | non | propre à la consigne de rédaction du produit |
| Classes déjà proposées revues : avis sans question, transmission annoncée, doublon entre 2 boîtes, mail relayé après dépôt, nom signé, suite de procédure, document que le cabinet tient, libellé du référentiel, réparation promise (seq 923) | sous D-273, D-280, D-288, D-306 et D-307, reposées ; 499 surveillé, corpus R-75 | non | propre au produit |
| Le relevé compte « disparus » les dépôts chez un gestionnaire, les relais et les supprimés d'une corbeille vidée : taux affiché 0,194, corrigé 0,081 sur tout le suivi et 0,143 sur la fenêtre (seq 924) | pas encore : D-271, D-275 et D-309 reposées ; correction à la main dans la synthèse | non | propre à la mesure de la boucle du produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres [particulier A] | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres [société B] | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees [particulier A] | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees [société B] | 5 | reste au produit, pour la même raison |
| Dashboard tests | 15 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : la production a été lue par l'API de Railway, sans le client que Smart App Control refuse.

## Confirmations positives

La 0.9.17 arrête presque tous les relais en double : sur 11 brouillons déposés dans la boîte d'un gestionnaire, un seul mail est encore relayé à la main (491), contre 7 sur 22 acheminements au cycle du 18/12. Le ton de la 0.9.15 tient : aucun « nous accusons réception » ni « bonne note » sur 32 brouillons. Le registre du fil tient au 490, qui tutoie une comptable qui tutoie la gestionnaire.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

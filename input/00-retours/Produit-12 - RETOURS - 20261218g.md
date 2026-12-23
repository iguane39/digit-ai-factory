# Retours forges — Produit-12 — 20261218g

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : hors run — cycle planifié de la boucle des brouillons du 18/12/2026, premières heures de la 0.9.15 et de la 0.9.16, relais en double de la boîte gestion
- **Références ledger** : `forge\ledger.jsonl` seq 858 à 873 (décisions D-306 à D-309 seq 858 à 861 ; retours destinataire produit seq 862 à 870 ; verdict du cycle seq 873 ; seq 871 et 872 écrites par 2 autres sessions)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-18

---

Le relevé a lu la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265), en 39 secondes, code 0. Une requête à part a lu la table des acheminements, et un script de session a prouvé les relais faits à la main. Les 9 constats portent sur les brouillons, l'acheminement et la mesure du produit. Aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. `reserver-decision.mjs` a réservé D-306 à D-309 en 7 secondes chacune. `oracle-ecriture` a refusé la première version de la synthèse sur EC-8, un titre et un en-tête de colonne qui annonçaient au lieu de nommer ; la règle a jugé juste, la synthèse est corrigée et passe.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Les relais en double de la boîte gestion continuent après la copie aux éléments envoyés : 7 mails acheminés relayés à la main au même gestionnaire, dont 3 sous la 0.9.15 (457, 460, 461, seq 862) | pas encore : P55, décision D-306, à porter par la 0.9.17 | non | propre à l'acheminement du produit |
| Les avis du syndic sans question et les arrêtés du permis de louer reçoivent un brouillon que personne n'envoie : 12 supprimés sur 12 tranchés, 8 sans envoi (seq 863) | pas encore : P56, décision du porteur D-307 sur la règle R4 ; corpus R-70 | non | propre aux règles du cabinet |
| La rédaction ignore que le cabinet a repris les dossiers de l'agence Solima (437, seq 864) | pas encore : P57, décision D-308 ; corpus R-67 | non | propre au contexte de rédaction du produit |
| Le bandeau de suite du fil sort de ses crochets et entre au corps du brouillon (450, seq 865) | pas encore : P58, décision D-306 | non | propre à la finition des brouillons du produit |
| Le brouillon vouvoie une partenaire qui tutoie la gestionnaire et l'appelle par son prénom (435, seq 866) | pas encore : P59, décision D-306 ; corpus R-68 | non | propre à la consigne de rédaction du produit |
| La salutation d'un couple sort « Monsieur Et Mme Nom » (427, seq 867) | pas encore : P60, décision D-306 ; corpus R-69 | non | propre à la garde de salutation du produit |
| E-167 et E-166 non tenues sous la 0.9.13 : refus d'une demande, document annoncé joint sans repère (452, 447, seq 868) | surveillé sur la 0.9.15 ; corpus R-71 | non | propre à la consigne de rédaction du produit |
| Classes déjà proposées revues : dossier dit inconnu, doublon entre 2 boîtes, permis de louer, lien de l'extranet, nom de fichier, libellé du référentiel, nom signé, nature d'une réparation (seq 869) | sous D-272, D-273, D-274, D-280 et D-288, reposées | non | propre au produit |
| Le relevé ne voit ni les relais faits à la main ni les boîtes des 2 gestionnaires : taux affiché 0,167, corrigé 0,094 (seq 870) | pas encore : P61, décision D-309, et D-271 reposée ; correction à la main dans la synthèse | non | propre à la mesure de la boucle du produit |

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

Aucun garde-fou de plateforme relevé sur ce lot : la production a été lue par l'API de Railway, sans le client que Smart App Control refuse.

## Confirmations positives

La 0.9.15 tient le ton adouci sur ses 13 premiers brouillons : aucun « nous accusons réception » ni « nous prenons bonne note », contre 13 brouillons sur 38 sous la 0.9.13. La 0.9.16 lit les pièces : le 467 nomme l'immeuble et la période d'un décompte que seul le PDF joint donnait. Les 7 relais faits à la main vont au gestionnaire choisi par la plateforme.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

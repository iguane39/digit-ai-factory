# Retours forges — Produit-12 — 20261216a

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : hors run — cycle planifié de la boucle des brouillons du 16/12/2026, premiers acheminements de la boîte gestion par la 0.9.12 et la 0.9.13
- **Références ledger** : `forge\ledger.jsonl` seq 786 à 805 (décision D-287 seq 786, retirée seq 798 au profit de D-288 seq 797 ; retours destinataire produit seq 787 à 796, rectifiés seq 799 à 804 ; verdict du cycle seq 805)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-16

---

Le relevé a lu la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265), en 41 secondes, code 0. Une requête à part a lu la table des acheminements, que le relevé ne lit pas. Les 10 constats portent sur les brouillons, le routage et la mesure du produit. Aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. `reserver-decision.mjs` a réservé D-287 puis D-288 en 10 secondes chacune, et `oracle-ecriture` a jugé la synthèse PASS du premier coup. La collision des numéros de proposition (P47 et P48 déjà pris) est une faute du cycle, sur une numérotation propre au produit : elle se corrige dans `PROCEDURE.md` du produit.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| L'envoi automatique d'un brouillon au gestionnaire ne laisse aucune trace dans la boîte gestion : 5 brouillons relayés une seconde fois à la main au même gestionnaire (378, 390, 399, 402, 404, seq 787) | pas encore : P49, décision D-288 | non | propre à l'acheminement du produit |
| La salutation prend le nom affiché quand la signature en donne un autre, organisation après une barre verticale ou initiale (375, 381, 413, seq 788) | pas encore : P50, décision D-288 ; corpus R-59 | non | propre à la garde de salutation du produit |
| Face au report d'une procédure que le cabinet relance, le brouillon prend acte là où la gestionnaire questionne (389, 394, seq 789) | pas encore : P51, décision D-288 ; corpus R-60 et R-61 | non | propre à la consigne de rédaction du produit |
| Un décompte locataire demandé est promis pour plus tard au lieu d'être annoncé joint (407, seq 790) | pas encore : P52, décision D-288 ; corpus R-62 | non | propre à la consigne de rédaction du produit |
| Des noms de fichier restent dans le corps sous la 0.9.12 et la 0.9.13 (376, 387, seq 791) | pas encore : P53, décision D-288 ; corpus R-63 | non | propre à la finition des brouillons du produit |
| Le libellé « (logement : …) » du référentiel est recopié, 3e cas (279, 354, 381, seq 792) | pas encore : P54, décision D-288 | non | propre au contexte de rédaction du produit |
| Classes déjà proposées revues : avis automatiques, doublon entre 2 boîtes, dépôt refusé sur 5 photos, bandeau coupé, lien de l'extranet, mise en demeure (seq 793) | sous D-272, D-280 et D-282, reposées | non | propre au produit |
| Routage : 5 choix sur 5 conformes aux relais faits à la main ; 2 mails non acheminés relayés au même gestionnaire (374, 386, seq 794) | à vérifier au tableau de répartition de janvier | non | propre au tableau du cabinet |
| Le relevé ne lit ni les acheminements ni le sort perdu au vidage de la corbeille : taux affiché 0,394, corrigé 0,224 (seq 795) | pas encore : rattaché à D-271 et D-275, reposées ; correction à la main dans la synthèse | non | propre à la mesure de la boucle du produit |
| Un brouillon est rédigé pour la réponse du prestataire de la plateforme à la gestionnaire (384, seq 796) | surveillé | non | propre aux domaines internes du produit |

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

La 0.9.13 tient ses 4 corrections sur ses 35 premiers brouillons : aucun « nous en prenons la mesure », aucun téléphone du locataire, aucun texte de loi pour une dépense du propriétaire. Le routage de la 0.9.12 a choisi le même gestionnaire que la personne qui relaie à la main dans 5 cas sur 5.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

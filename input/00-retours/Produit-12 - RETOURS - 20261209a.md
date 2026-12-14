# Retours forges — Produit-12 — 20261209a

- **Contexte** : hors run — cycle planifié de la boucle des brouillons du 09/12/2026, première vraie mesure de la 0.9.8
- **Références ledger** : `forge\ledger.jsonl` seq 712 à 721 (décisions D-272 seq 712 et D-273 seq 713 ; retours destinataire produit seq 714 à 720 ; verdict du cycle seq 721)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-09

---

Le relevé a lu la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265), en 19 secondes, code 0. Les 7 constats portent sur la rédaction des brouillons, la règle R9 du cabinet et l'outil de mesure de la boucle : ils restent au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. Le relevé, l'écrivain du ledger, la réservation des décisions et `oracle-ecriture` ont rendu leur résultat sans friction.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le bandeau « Réponse incomplète » est coupé après l'abréviation « M. » : la fin de phrase du motif prend le point de la civilité (319, seq 714) | pas encore : P29, décision D-272, test pytest au codage | non | propre au nettoyage du texte rédigé par le produit |
| « Ce jour » et « ce matin » deviennent faux quand la gestionnaire envoie le lendemain (320, 321, seq 715) | pas encore : P30, décision D-272 ; corpus R-47 | non | propre à la consigne de rédaction du produit |
| Une question posée au cabinet sur un fait qu'il est seul à connaître reçoit une réponse inventée (320 après 310, seq 716) | pas encore : P31, décision D-272 ; corpus R-45 et R-48 | non | propre à la consigne de rédaction du produit |
| Le lien de l'espace extranet que la règle R5 exige n'est fourni par aucun paramètre (322, seq 717) | pas encore : P32, décision D-272 | non | propre au paramétrage du produit |
| Le brouillon tranche seul la nature locative d'une réparation, dans un sens puis dans l'autre (324, 330, seq 718) | pas encore : P33, règle du cabinet, décision D-273 | non | propre aux règles du cabinet servi par le produit |
| Un quatrième brouillon relayé à un collègue est compté introuvable par le relevé (328, seq 719) | pas encore : P28, décision D-271 reposée | non | propre à la mesure de la boucle du produit |
| Classes connues revues sur 22 brouillons de la 0.9.8 : noms de fichier recopiés dans 10 brouillons, troisième contresens, appels de fonds en accusé (seq 720) | la 0.9.9 couvre les noms de fichier (E-168), D-270 en attente ; contresens gardé au corpus sous R-49 | non | propre à la consigne de rédaction du produit |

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

La correction de RS-68 (TF-3151) tient : `reserver-decision.mjs` a réservé D-272 et D-273 en 4 secondes chacune, contre 360 secondes le 07/12. `oracle-ecriture` a jugé la synthèse du cycle en 2 passages, sur 7 valeurs écrites en lettres (EC-9).

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

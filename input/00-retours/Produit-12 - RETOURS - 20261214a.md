# Retours forges — Produit-12 — 20261214a

- **Contexte** : hors run — cycle planifié de la boucle des brouillons du 14/12/2026, premiers brouillons de la boîte gestion
- **Références ledger** : `forge\ledger.jsonl` seq 747 à 762 (décisions D-280 seq 747, D-281 seq 748 retirée seq 758, D-282 seq 757 ; retours destinataire produit seq 749 à 756, rectifiés seq 759 et 760 ; verdict du cycle seq 761 ; retour destinataire pilot seq 762)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : a_remettre

---

Le relevé a lu la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265), en 34 secondes, code 0. Les 8 constats sur les brouillons et la mesure restent au produit. Un retour va au pilot : un libellé de décision réservé a été refusé par `oracle-ecriture`, et le produit n'a pas pu le reformuler.

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-69 | mineur | générique | `scripts/reserver-decision.mjs`, joué le 14/12/2026 depuis la racine du produit, réserve D-281 avec « en panne depuis douze jours » dans sa question (ledger seq 748, PASS). Son `a_faire` impose d'afficher ce libellé « tel quel ». `oracle-ecriture` juge ensuite la synthèse du cycle FAIL sur EC-9, « douze jours » étant une valeur écrite en toutes lettres, à la ligne de la décision. `--reformuler` est refusé chez un produit : « --reformuler ne vaut qu'au pilot ». Il a fallu réserver D-282 avec « 12 jours » (seq 757), retirer D-281 (`decision_retiree`, seq 758) et rectifier le retour qui la citait (seq 760). | jouer sur la question, avant toute inscription, les règles d'`oracle-ecriture` qui jugent une phrase (EC-9 au moins), et refuser la réservation en nommant la tournure ; à défaut, ouvrir `--reformuler` au produit tant que la décision n'a ni réponse ni affichage remis |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| 2 avis automatiques de plateformes en ligne, un syndic et un recommandé électronique, reçoivent un brouillon (347, 351, seq 749) | pas encore : P40, décision D-280 ; corpus R-53 | non | propre à la garde des automates du produit |
| Une même demande reçue par la boîte gestion et par la boîte de la gestionnaire reçoit 2 brouillons (363, 364, seq 750) | pas encore : P41, décision D-280 | non | propre à la règle de dépôt du produit |
| Le dépôt d'un brouillon échoue sur une vidéo jointe, « SSL: BAD_LENGTH » (360, seq 751) | pas encore : P42, décision D-280 | non | propre au dépôt IMAP du produit |
| La 0.9.10 annonce encore une transmission que le fil ne montre pas (353, 368, 369, seq 752) | pas encore : P43, décision D-280 ; corpus R-54 | non | propre à la consigne de rédaction du produit |
| La gestionnaire coupe la reformulation du mail reçu (314, 344, 348, seq 753, rectifié seq 759) | pas encore : P44, décision D-280 ; corpus R-56 | non | propre à la consigne de rédaction du produit |
| Une mise en demeure de 48 heures reçoit les formules des règles R8 et R9 du cabinet (357, seq 754, rectifié seq 760) | pas encore : P45, règle du cabinet, décision D-282 ; corpus R-55 | non | propre aux règles du cabinet |
| 9 brouillons de la boîte gestion relayés à un gestionnaire et 4 supprimés perdus au vidage de la corbeille, comptés « disparus » : taux affiché 0,583 au lieu de 0,333 (seq 755) | pas encore : D-271 et D-275 reposées ; correction à la main dans la synthèse | non | propre à la mesure de la boucle du produit |
| Classes connues revues sur 25 brouillons, dont 5 de la 0.9.10 : affirmation sur le compte d'un locataire, lien de l'extranet absent, libellé du référentiel recopié (seq 756) | P31 et P32 sous D-272 ; corpus R-57 ; libellé surveillé | non | propre à la consigne de rédaction du produit |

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

`reserver-decision.mjs` a réservé D-280 en 6,8 secondes, `git fetch` compris : la correction de RS-68 (TF-3151) tient pour le troisième cycle de suite. `releve.py` lit désormais la boîte gestion avec la boîte de la gestionnaire, sans réglage de plus.

## Ordre recommandé

RS-69 seul : il évite qu'une session brûle un numéro de décision pour une tournure que l'oracle aurait vue avant.

## La règle qui aurait évité le retour

Un texte qu'un outil impose « tel quel » est jugé, avant d'être imposé, par l'oracle qui jugera le document où il paraîtra.

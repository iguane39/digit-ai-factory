# Retours forges — Produit-12 — 20261205c

- **Contexte** : hors run — cycle de la boucle des brouillons du 05/12/2026 à 17:30, reprise du cycle planifié du 04/12 arrêté au relevé (seq 668)
- **Références ledger** : `forge\ledger.jsonl` seq 678 à 688 (décisions D-266 à D-269 seq 678 à 681 ; retours destinataire produit seq 682 à 686 ; retour destinataire pilot seq 687 ; verdict du cycle seq 688)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-05


> Annoté par le pilot le 05/12/2026 au soir, à l'accueil, avant ingestion (précédent D-247 (a)) : les noms de 2 correspondants des clients du produit, en titre de documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B » ; le dépôt du pilot est public.
---

Le relevé a lu la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265). Les 5 constats sur les brouillons restent au produit. Un retour va au pilot : la résolution du pilot que prescrit le `CLAUDE.md` du produit échoue sur ce poste.

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-67 | mineur | générique | Le bloc « Reprise » du `CLAUDE.md` du produit prescrit un script `node` qui cherche le pilot parmi les dossiers voisins portant sa signature. Joué le 05/12/2026 depuis la racine du produit, il sort « pilot NON RESOLU : 16 candidat(s) — poser PILOT_ROOT », code 2. Outre `c:\dev\digit-ai-factory`, 15 arbres de travail du pilot (`_wt-c05-p1a` à `_wt-c05-p3b`, `_wt-pc`, `_wt-pg`, `_wt-pl`, `_wt-pm`, `_wt-pn`, `_wt-po`, `_wt-pr`, `_wt-ps`, `_wt-pv`) portent les cinq fichiers de la signature, sans `PERIME.md`. `PILOT_ROOT` n'est pas posé. La session a retenu `c:\dev\digit-ai-factory`, rang 3 de l'ordre de recherche de `forge/retours/GABARIT-LOT-RETOURS.md` (ledger seq 687) | la résolution écarte un arbre de travail lié (un fichier `.git` au lieu d'un dossier) et suit le même ordre que `oracle-lot.mjs` |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le brouillon accepte un rendez-vous ou annonce une transmission que le cabinet n'a pas tranchée (307, 305, seq 682) | pas encore : P25, décision D-266 ; corpus R-41, R-42 | non | propre à la consigne de rédaction du produit |
| Onze noms de fichier recopiés dans la phrase de remerciement (300, seq 683) | pas encore : P26, décision D-266 ; corpus R-43 | non | propre à la consigne E-151 du produit |
| La salutation de la 0.9.8 met la particule du nom en capitale, prouvé par rejeu du code (308, seq 684) | pas encore : P27, décision D-269 ; test pytest au codage | non | propre à la salutation du produit |
| Un message transféré sans commentaire lu comme écrit par son auteur d'origine (304, seq 685) | surveillé ; corpus R-44 | non | propre à la consigne de rédaction du produit |
| Contresens, valeur du référentiel recopiée, message de clôture qui reçoit une réponse (302, 308, 299, seq 686) | surveillés, sans proposition | non | propres au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit : sa forme appartient déjà à la forge |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : le relevé est passé par l'API de Railway, sans le client que Smart App Control refuse.

## Confirmations positives

Le premier relevé de la boucle par l'API de Railway et `ssh.exe` (RS-66) a lu la base et la boîte de production en 22 secondes, code 0. Les 4 réservations de décision ont pris entre 21 et 42 secondes, contre 2 minutes le 30/11.

## Ordre recommandé

Un seul retour aux forges : RS-67.

## La règle qui aurait évité le retour

Une résolution par signature de fichiers écarte d'abord les copies du même dépôt : arbres de travail liés et copies stables.

Classe retenue : `documentation-d-outil-differente-de-sa-sortie`.

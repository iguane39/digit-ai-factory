# Retours forges — Produit-12 — 20261221a

> **Annoté à la réception le 23/12/2026** : avant l'enregistrement de ce lot, les noms et les adresses de tiers du cabinet (un particulier, des sociétés, des propriétaires) sont remplacés par leur rôle entre crochets, selon la règle des noms de personnes de l'accueil. L'original reste chez le produit.

- **Contexte** : run Produit-12-20260906a — version 0.10.0 : copie et adresse de réponse relevées, scans lus par l'IA, contacts des correspondants, garde des invariants, cascade migrée au format du pilot, première version des mémentos portée en production
- **Références ledger** : `forge\ledger.jsonl` seq 911 et 914 (2 retours, destinataire produit), seq 912 (1 retour, destinataire pilot), seq 909, 910 et 913 (verdicts)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : a_remettre

---

La version 0.10.0 porte trois réponses du porteur du 18/12/2026 (301b, 304a, 305a) et la mise en service des mémentos. Un retour va au pilot : le format de la cascade n'admet qu'un indicateur par stratégie, alors que la cascade du produit en porte jusqu'à quatre. Deux retours restent au produit : un compte d'étude qui ne se reproduit pas, et une mise en service qui aurait écrasé la première version des mémentos faite sur le poste.

## Pilot

| Réf. | Gravité | Portée | Constat | Proposition |
|---|---|---|---|---|
| RS-71 | mineur | générique | La cascade du produit porte un second indicateur à STR-1 (I-1), trois à STR-4 (I-2 à I-4) et un à STR-5 (coût de l'IA), chacun avec sa valeur actuelle, et une « mesure absente » par stratégie. Le format `pilot/cascade-isto@1` n'admet qu'un indicateur par stratégie : la migration du 21/12/2026 les a gardés sous une clé `indicateurs_complementaires` que l'oracle ignore. Le générateur `generer-vue-cascade.mjs` ne les rend pas, et le produit garde donc son propre générateur de vue. Preuve : ledger seq 910 et 912, `forge/etapes/conception/cascade/CASCADE.json` | Admettre une liste d'indicateurs par stratégie, chacun avec sa cible et sa valeur actuelle, et la mesure absente, dans le gabarit, dans `oracle-cascade-isto.mjs` et dans le générateur de vue |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le compte « 17 exigences d'acheminement » des études 20261218b et 20261218c ne se reproduit pas : les identifiants cités en donnent 12, plus 3 pour D-297 (seq 911) | TAC-16 porte les 15 exigences identifiées, aucune n'est devinée | oui, au fond : un compte écrit dans une étude se relit sur la liste qu'il compte | reste au produit, parce que l'écart tient à une étude de ce produit |
| Allumé tel quel en production, le job des mémentos aurait refait et écrasé les 4 267 mémentos faits sur le poste (seq 914) | `mementos_poste_0100.py` exporte l'état du poste, `mementos_0100.py --importer` le porte en production avant la mise en service ; répété sur une copie, 0 fiche à refaire | oui, au fond : un travail fait hors de la plateforme doit être porté dans sa base avant que son job ne le refasse | reste au produit, parce que le mécanisme est propre aux mémentos |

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

GFP-005, la stratégie de contrôle d'application de Windows, a refusé `pip-audit` lancé par `uvx` sur le poste (os error 4551). L'audit des dépendances a été joué dans l'image de la 0.10.0 : 12 vulnérabilités, toutes dans `pip` 25.0.1 de l'image de base, aucune dans les dépendances de l'application.

## Confirmations positives

La reconnaissance de caractères de Windows (`Windows.Media.Ocr`, en français, appelée par `winocr`) lit une page de bail en 0,5 seconde sur le poste, sans envoi. Elle a permis de vérifier 3 684 valeurs de scans que le contrôle par la couche de texte laissait invérifiables.

## Ordre recommandé

1. RS-71 : il borne toute cascade de produit à un indicateur par stratégie.

## La règle qui aurait évité le retour

RS-71 : un gabarit de format se compare, avant sa publication, aux cascades de produit déjà ratifiées qu'il doit accueillir. Classe proposée : `format-de-gabarit-plus-etroit-que-le-produit` (famille `contrat-interface-forge`) : un format de gabarit du pilot n'admet pas une structure que les produits ratifiés portent déjà, qui se garde alors hors format.

# Retours forges — Produit-12 — 20261224c

> **Annoté à la réception le 24/12/2026** : avant l'enregistrement de ce lot, les noms de tiers du cabinet (un particulier, une société) sont remplacés par leur rôle entre crochets, selon la règle des noms de personnes de l'accueil. L'original reste chez le produit.

- **Contexte** : run de version 0.11.3 du 24/12/2026 (réponses du porteur « 325a 326a 327a »), session b76a0959
- **Références ledger** : `forge\ledger.jsonl` seq 1033, 1034 (entrées `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : a_remettre

---

1 retour va au pilot et 1 reste au produit avec son verdict.

## pilot (`digit-ai-factory`)

Le générateur de la vue du modèle de données rend un code de sortie 0 quand la vue qu'il vient d'écrire échoue son propre contrôle.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-84 | mineur | générique | Le 24/12/2026 à 20:23, `node <pilot>/scripts/generer-modele-donnees.mjs docs/projet/MODELE-DONNEES.md` écrit la vue, affiche « [VUE EN DÉFAUT] MODELE-DONNEES.html échoue check_html.py (FAIL) : 63 échec(s) bloquant(s) » et sort en 0 (code relevé par `echo $?`). Une session qui ne lit que le code de sortie tient la vue pour saine. La fiche source portait `verifie_le: 2026-12-21`, et la vue commitée de `main` était périmée : `oracle-conformite-projet` rendait à 20:22 un FAIL R-26 « projection PERIMEE » sur `docs\projet\MODELE-DONNEES.html` (ledger seq 1033) | Rendre un code de sortie distinct quand la vue est écrite mais en défaut, ou une option `--strict` que la recette des produits emploie. Voisins : TF-2665, TF-1321 |

## Remarques restées au produit

L'entrée, avec son verdict.

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La fiche `docs/projet/MODELE-DONNEES.md` n'a pas la forme que sa vue demande : la vue régénérée pour la table `copies_mails` et la colonne `mails.images_integrees` de la 0.11.3 échoue `check_html.py` sur 63 points, tous dans la source (chapitres sans chapeau d'ouverture, « NULL » affiché 30 fois dans le schéma) ; la vue de `main` était périmée avant ce commit (seq 1034) | vue régénérée et commitée avec la 0.11.3 (`7c699de`), fraîche mais en défaut de forme ; la fiche reste à mettre à la forme dans une version documentaire | non | dette de la fiche du produit, à solder hors de la route de mise en production |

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
| Dashboard tests | 17 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Rattachement

Registre interrogé le 24/12/2026, sur le registre TODO.jsonl du pilot. Chaque ligne donne la commande jouée, sans borne, puis son compte.

- `grep -c -i "generer-modele-donnees" todo/TODO.jsonl` → 6 ligne(s) trouvée(s) : TF-1321, TF-1475, TF-2094 et TF-2665, lus par leur titre ; TF-2665 (« Les pages générées par le pilot pour un produit échouent à check_html.py ») est le voisin le plus proche, aucun ne porte sur le code de sortie
- `grep -c -i "VUE EN DÉFAUT\|vue en defaut" todo/TODO.jsonl` → 1 ligne(s) trouvée(s) : non relue

Items recoupés : aucun à l'identique ; TF-2665 et TF-1321 sont des voisins, cités pour que le pilot tranche à l'ingestion.

## Confirmations positives

L'oracle de conformité a montré en une passe que la vue commitée était périmée, ce que rien ne signalait dans le dépôt. Le garde des fichiers `.env` a refusé un `grep` qui aurait affiché un jeton, et a donné la commande qui le passe au processus sans le montrer.

## Ordre recommandé

1. RS-84 : un code de sortie au générateur ; court.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RS-84 : aucune règle ne demande qu'un générateur de vue rende un code de sortie qui dise l'état de la vue écrite. La classe la plus proche du sidecar est `generateur-de-vue-qui-rend-0-sur-une-vue-en-defaut`, proposée ici :

- **RS-84** : clé proposée `generateur-de-vue-qui-rend-0-sur-une-vue-en-defaut`, famille `contrat-interface-forge`, libellé « Un générateur de vue écrit une vue qui échoue son propre contrôle et rend un code de sortie 0 : l'appelant qui ne lit que le code tient la vue pour saine ».

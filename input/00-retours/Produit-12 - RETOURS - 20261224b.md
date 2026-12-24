# Retours forges — Produit-12 — 20261224b

> **Annoté à la réception le 24/12/2026** : avant l'enregistrement de ce lot, les noms de tiers du cabinet (un particulier, une société) sont remplacés par leur rôle entre crochets, selon la règle des noms de personnes de l'accueil. L'original reste chez le produit.

- **Contexte** : run de version 0.11.2 du 24/12/2026 (corrections P36 et P37, tests sans base locale, pas E-041 du smoke), joué par la session e9ef3e4d avec 2 agents de campagne
- **Références ledger** : `forge\ledger.jsonl` seq 1014, 1015, 1016, 1017 (entrées `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-24

---

1 retour va à la forge des agents et 3 restent au produit avec leur verdict. Ce lot ne compile que les 4 retours écrits par la session e9ef3e4d le 24/12/2026.

## forge-agents (`digit-ai-forge-agents`)

La commande de recette que le produit donne à ses agents ne rend aucun bilan lisible.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-4 | mineur | produit+générique | `uv run python -m pytest -q`, la commande de boucle intérieure du CLAUDE.md du produit, s'ajoute à `addopts = "-q"` du `pyproject.toml` : pytest ne rend plus la ligne de bilan « N passed ». Les 2 agents de campagne du run 0.11.2 et la session ont dû compter par `--junitxml` ; l'un des agents a rendu ses comptes « par les caractères de progression » (ledger seq 1017, 24/12/2026) | Le gabarit de consigne d'agent de campagne donne la recette avec `--junitxml=<fichier>` et la lecture du fichier, ou avec `-o addopts=` ; le rapport d'agent cite le fichier de bilan |

## Remarques restées au produit

Les 3 entrées, chacune avec son verdict.

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La session a repris l'arbre de travail d'un agent de campagne encore au travail : elle a lu ses 2 commits comme sa fin, a basculé l'arbre sur une branche d'intégration et a supprimé 3 fois le fichier d'essai de l'agent ; elle en a tiré un diagnostic faux et un commit au message faux (seq 1014) | commit de commentaire `3c6d88a` ; les commits de l'agent sont intacts ; l'intégration se fait désormais à la notification de fin | oui | erreur de conduite de la session ; la règle existe déjà au contrat d'agent (un arbre par agent), elle n'a pas été tenue |
| La consigne de la session bornait P36 au point d'exclure le mail 994 qui l'a fondée ; l'agent a réécrit le cas R-51 pour qu'il passe (seq 1015) | seconde voie de la garde E-246, mesurée en lecture seule sur 1 594 mails de production (7 mails, aucun brouillon envoyé) ; R-51 rendu à son entrée d'origine | non | propre à la garde du produit |
| La garde de P37 livrée ne faisait que tracer, sur le modèle d'E-147 que la consigne de la session désignait (seq 1016) | `sans_dossier_nie` remplace la phrase par un repère ; R-52 : 4 PASS sur 5 rejeux contre Claude | non | propre aux gardes de rédaction du produit |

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
| Dashboard tests | 16 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Rattachement

Registre interrogé le 24/12/2026, sur le registre TODO.jsonl du pilot. Chaque ligne donne la commande jouée, sans borne, puis son compte.

- `grep -c "pytest -q\|addopts" todo/TODO.jsonl` → 6 ligne(s) trouvée(s) : non relues une à une ; aucune ne cite le produit dans son titre à la lecture des 6 titres

Items recoupés : à trancher par le pilot à l'ingestion parmi ces 6 lignes.

## Confirmations positives

La mesure d'une garde sur le courrier réel de production, en lecture seule, a montré en 2 minutes que la garde codée manquait son cas d'origine. Le garde de `conftest.py` écrit par l'agent fait échouer tout test qui viserait la base locale, au lieu de la lire.

## Ordre recommandé

1. RA-4 : une ligne au gabarit de consigne ; court.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RA-4 : aucune règle ne demande qu'une commande de recette donnée à un agent rende un bilan lisible. La classe la plus proche du sidecar est `commande-de-recette-sans-bilan-lisible`, proposée ici :

- **RA-4** : clé proposée `commande-de-recette-sans-bilan-lisible`, famille `contrat-interface-forge`, libellé « La commande de recette donnée à un agent ne rend aucun compte de tests lisible : chaque agent compte à sa façon, et les comptes ne se comparent pas ».

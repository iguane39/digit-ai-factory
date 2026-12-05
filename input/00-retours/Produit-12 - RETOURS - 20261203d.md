# Retours forges — Produit-12 — 20261203d

- **Contexte** : hors run — 0.9.8 codée et passée par la route à porte sur « 261a 263a » du porteur (03/12/2026), salutation avec civilité, en-têtes dépliés, copieur, cabinet en copie, document ci-joint
- **Références ledger** : `forge\ledger.jsonl` seq 655 à 667, sauf les seq 657 à 660 de la session fea649d0 (réponses D-261 et D-263 seq 655 et 656 ; verdicts seq 661 à 665 ; retour destinataire forge-tests seq 666 ; D-264 réservée seq 667)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-03


> Annoté par le pilot le 05/12/2026 à l'accueil, avant ingestion (précédent D-247 (a)) : les noms de 2 correspondants des clients du produit, en titre de documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B », et le nom d'une correspondante citée en confirmation est retiré ; le dépôt du pilot est public.
---

La 0.9.8 a passé pytest, le corpus contre Claude, forge-tests et l'oracle de mise en production. Un seul retour sort du produit : l'audit forge-tests prend un prénom d'une liste de données pour un modèle Claude.

## forge-tests (`digit-ai-forge-tests`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-64 | mineur | générique | Le 03/12/2026, `rapport-20261203.json` porte deux constats « modèle claude-francois désigné par un ALIAS mouvant » (classes `modele-non-epingle` et `element-non-exerce`), localisés dans `backend/app/referentiels/prenoms_genre.json`. Ce fichier est une liste de 13 373 prénoms de l'INSEE, où « claude-francois » est un prénom masculin. Le pan prompts passe de 21 à 22 éléments inventoriés pour un modèle qui n'existe pas. Preuve : ledger seq 666 | l'inventaire des modèles ne retient un « claude-* » que dans un contexte d'appel (clé `model`, variable d'environnement, constante de code) ou s'il figure parmi les identifiants publiés |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Pan « rejeu » de forge-tests à 0 sur 1 : `test_ia_reelle.py` nomme un plafond mensuel (seq 665) | pas encore : déclaré en limite au dossier de mise en production, section 33 | non | propre à la recette réelle du produit, que la version du jour de l'outil mesure pour la première fois |
| R-13 du corpus cite le prénom de la titulaire dans un repère (seq 663) | pas encore : instable depuis la 0.9.5, surveillé | non | propre à la consigne de rédaction du produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 4 documents mûrs déjà déclarés gardent leur verdict. Le tableau de bord des tests, repris à chaque audit, entre dans la liste.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit : sa forme appartient déjà à la forge, seules les mesures du produit changent d'une version à l'autre |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot. Le hook `garde-rm-variable` a refusé une suppression `rm -rf` dont la cible passait par une variable ; la commande a été réécrite sans suppression.

## Confirmations positives

Deux sessions ont codé la même version sans conflit : la coordinatrice a pris E-158 à E-160, cette session E-161 à E-166, par un partage écrit des fichiers et des identifiants. Le corpus a tourné une seule fois pour toute la 0.9.8 : 45 sur 46, 0,4879 USD.

## Ordre recommandé

RS-64 seul, sans dépendance.

## La règle qui aurait évité le retour

Un inventaire de modèles ne retient un identifiant que là où un appel peut le lire, jamais dans une valeur de données.

Classe retenue : `oracle-faux-positif`.

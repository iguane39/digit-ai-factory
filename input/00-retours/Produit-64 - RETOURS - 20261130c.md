# Lot de retours — Produit-64 → digit-ai-factory (réservation d'indice qui ignore `--aussi`) — 2026-11-30, indice c

**Émetteur** : produit `Produit-64` · **Cible** : `digit-ai-factory`, script `scripts/allouer-indice.mjs`.

**Origine** : session interactive du 30/11/2026, exécution de l'action A-1 de la revue L99 du même jour (version c de la revue, après que les versions a et b sont parties sous `output/old/`).

Ce lot porte **1 retour** (RT-88). Il complète aussi la traçabilité du lot `Produit-64 - RETOURS - 20261130b`, qui citait RT-86 et RT-87 par leur identifiant sans leur numéro de ledger.

- **Contexte** : une session de ce produit, hors run.
- **Références ledger** : `forge/ledger.jsonl` seq 34 (RT-88) ; seq 32 et 33 (RT-86 et RT-87, remis par le lot 20261130b).
- **Remise au pilot** : ce fichier et son sidecar sont copiés dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : rédigé et remis le 2026-11-30.

---

## digit-ai-factory (allouer-indice.mjs)

Le retour, son fait mesuré et ce qu'il demande :

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-88 | mineur | générique | **`allouer-indice.mjs` rend une lettre déjà prise quand la session l'a réservée, même passée par `--aussi`.** Le 30/11/2026 à 15:46, pilot au commit `ebd91d6e` : `node scripts/allouer-indice.mjs --dossier output/03-Syntheses --prefixe "Client-A - Revue - Prompt remontee des retours passe au crible L99 - " --jour 20261130 --extension .md --aussi output/old/03-Syntheses` rend `a`. Or `…20261130a.md` et `…20261130b.md` sont sous `output/old/03-Syntheses/`, et `…20261130c.md` sous `output/03-Syntheses/`. La cause se lit à la ligne 182 : la « réservation propre » de la session est retenue dès que son fichier manque au seul `--dossier` ; les dossiers de `--aussi` ne sont pas consultés. Une version déplacée vers `old/` par `renommer-livrable.mjs` libère ainsi sa lettre pour la session qui l'avait réservée. La session a nommé la version c à la main. | À la ligne 182 de `scripts/allouer-indice.mjs`, ne retenir la réservation propre que si son nom manque aussi dans chaque dossier de `--aussi`, et ajouter un cas au banc de l'allocateur : réservation propre déplacée sous `old/`, rendu attendu, la lettre suivant la plus grande prise. |

**Portée** : générique. Tout produit qui range une version supplantée sous `old/` et redemande un indice dans la même session est exposé.

## La règle qui aurait évité le retour

- **RT-88** : classe `livrable-ecrase-sans-indice`. L'allocateur existe pour qu'aucune lettre déjà prise ne soit rendue (TF-0691, TF-2634 pour `--aussi`). Sa branche « réservation propre » ne lit pas les dossiers que `--aussi` déclare pris.

## Rattachement

Registre interrogé le 30/11/2026 : filtres « allouer-indice », « --aussi » et « reservation propre » sur `todo/TODO.jsonl` du pilot. TF-2634 a ajouté `--aussi` ; aucune ligne ne porte le cas de la réservation propre. Classe retenue : `livrable-ecrase-sans-indice`.

## Remarques restées au produit

Aucune remarque n'est restée au produit sur ce lot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Inchangés depuis le lot `Produit-64 - RETOURS - 20261130a`, qui les nomme un par un avec leur verdict : ce lot n'instruit pas leur forme.

| Document (versions) | Verdict |
|---|---|
| Guide développeur POC-to-Prod (30) | remonté : sa forme est la famille `gd-guide-de-reference` du pilot, publiée le 28/09/2026 |
| Modèle Rapport d'audit POC-to-Prod (24) | reste au produit, parce que sa forme relève du produit d'audit (`auditcore`) et non de la bibliothèque du pilot |
| Propositions ADR par domaine (16) | reste au produit, parce que sa matière est propre à Client-A ; forme à juger par le porteur |
| Schéma Process POC-to-Prod End-to-end (14) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Référentiel POC-to-Prod - Audit (10) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Compliance Pack - Format & Contenus des contraintes (10) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Process Ingénierie POC-to-Prod - Consolidation et cible (7) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Matrice Contraintes ADR Light-Complet (6) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Comparatif des pipelines - Guide, IA Essentials, Cockpit IA (6) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Catalogue ADR Client-A par domaine (5) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

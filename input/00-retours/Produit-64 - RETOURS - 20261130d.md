# Lot de retours — Produit-64 → digit-ai-factory (fenêtre d'identifiants ouverte par la réservation d'une décision) — 2026-11-30, indice d

**Émetteur** : produit `Produit-64` · **Cible** : `digit-ai-factory`, `oracles/lib-decisions.mjs` (fonction `numerosDeLOrigine`), appelée par `scripts/reserver-decision.mjs`.

**Origine** : session interactive du 30/11/2026, réservation de D-25 et D-26 avant leur affichage.

Ce lot porte **1 retour** (RT-89).

- **Contexte** : une session de ce produit, hors run.
- **Références ledger** : `forge/ledger.jsonl` seq 38 (RT-89).
- **Remise au pilot** : ce fichier et son sidecar sont copiés dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : rédigé et remis le 2026-11-30.

---

## digit-ai-factory (lib-decisions.mjs)

Le retour, son fait mesuré et ce qu'il demande :

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-89 | majeur | générique | **La réservation d'une décision peut ouvrir une fenêtre d'identifiants devant l'humain.** Le 30/11/2026 vers 17:35, `node scripts/reserver-decision.mjs --question …` a été lancé deux fois chez ce produit, pilot au commit `6ba6c5d0`. Sa sortie dit, au premier appel : `"fetch":"ÉCHOUÉ (fatal: User canceled authentication. fatal: could not read Username for 'https://dev.azure.com/…')"`, et au second : `"fetch":"ÉCHOUÉ (spawnSync git ETIMEDOUT)"`. La cause se lit à la ligne 412 d'`oracles/lib-decisions.mjs` : `numerosDeLOrigine` pose `GIT_TERMINAL_PROMPT=0`, mais pas `GCM_INTERACTIVE=never`. Le gestionnaire d'identifiants de Git pour Windows ouvre alors sa propre fenêtre, que l'invite de terminal désactivée n'empêche pas. Le même jour, sur le même dépôt, git sans fenêtre (`GIT_TERMINAL_PROMPT=0` et `GCM_INTERACTIVE=never`) rendait exit 128 « Cannot prompt », et git avec le jeton Azure CLI passé par l'environnement (`GIT_CONFIG_COUNT`, `http.extraheader`) exit 0. | Dans `numerosDeLOrigine`, ajouter `GCM_INTERACTIVE: "never"` à l'environnement de git. Pour un distant Azure DevOps, réessayer avec le jeton Azure CLI passé par l'environnement de git (`GIT_CONFIG_*`), jamais écrit sur disque : c'est la voie du projet commun (`tools/projet-commun/lib-retours.mjs`, `gitDistant`). Chercher les autres `git fetch` et `git ls-remote` du pilot lancés sans `GCM_INTERACTIVE=never`. |

**Portée** : générique. Tout produit dont le distant demande une authentification, sur un poste Windows où le gestionnaire d'identifiants est actif, est exposé à chaque réservation de décision.

## La règle qui aurait évité le retour

- **RT-89** : classe à créer `outil-ouvre-une-fenetre-d-identifiants` (famille `hook-ou-gate`), aucune classe existante ne portant ce défaut. Le pilot désactive l'invite de terminal de git et croit l'appel non interactif, mais le gestionnaire d'identifiants a sa propre fenêtre, qu'un second réglage désactive.

## Rattachement

Registre interrogé le 30/11/2026 : filtres « GCM_INTERACTIVE » et « User canceled authentication » sur `todo/TODO.jsonl` du pilot. Aucune ligne ne porte le cas de `numerosDeLOrigine` ; TF-2694 a introduit le `fetch` de l'origine sans ce réglage.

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

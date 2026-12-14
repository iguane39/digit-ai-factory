# Lot de retours — Produit-64 → digit-ai-factory (rangement d'un ancien indice par `mv`, refusé par le hook) — 2026-12-14, indice a

**Émetteur** : produit `Produit-64` · **Cible** : `digit-ai-factory`, pour information seulement : aucun outil du pilot n'est mis en cause.

**Origine** : session interactive du 14/12/2026, support de Design Authority « Évolutions des politiques Azure DevOps », passage de l'indice b à l'indice c.

Ce lot porte **0 retour** à instruire au pilot et **1 remarque restée au produit**.

- **Contexte** : une session de ce produit.
- **Références ledger** : `forge/ledger.jsonl` seq 43 (remarque restée au produit).
- **Remise au pilot** : ce fichier et son sidecar sont copiés dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : rédigé et remis le 2026-12-14.

---

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le 14/12/2026 vers 17:50, j'ai lancé `mv` pour ranger les indices a et b du support dans `output/old/`. Le hook `renommage-livrable` (TF-2737) l'a refusé avant exécution, à juste titre : un renommage sous `output/` passe par `scripts/renommer-livrable.mjs`, qui le trace. | Rangement rejoué par `renommer-livrable.mjs`. Il a échoué proprement sur `EBUSY` (les 2 fichiers sont ouverts dans PowerPoint) et n'a rien déplacé. Le rangement attend que le porteur ferme les fichiers. | **non** | La faute est mienne. Le hook a fait exactement son travail et son message donnait la commande à jouer ; aucune règle ni aucun outil n'est à changer. Consigné pour l'honnêteté du registre. |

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

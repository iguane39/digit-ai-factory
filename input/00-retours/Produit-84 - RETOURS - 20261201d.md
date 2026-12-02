# Retours forges — Produit-84 — 20261201d

- **Contexte** : le 01/12/2026 au soir, la session `8c496b07` promeut `env/dev` en qualification (consigne « A1, A4, A5 ») et pose à la main une étiquette que l'automate du produit avait déjà posée.
- **Références ledger** : `forge\ledger.jsonl` seq 426.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : remis le 2026-12-01
- **Complétude** : 1 entrée `type: retour` écrite au ledger depuis le lot 20261201c (seq 426), relue le 01/12/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Une étiquette de version posée en double** : `v1.18.2` à la main et `v1.19.0` par `version.yml`, sur le même commit `5342832`.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

- **« CDC - Rapport d'audit POC-to-Prod »** (5 versions, du 04/11 au 01/12) : reste au produit, parce que sa forme est celle du gabarit de forge-audit et de la porte du client Client-A ; ses écarts sont remontés par RU-35 (lot 20261201c).

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La relance d'une seule tâche (`gh run rerun --failed`) a suffi à passer une erreur 500 passagère de l'API de gestion Supabase.

## Ordre recommandé

1. Aucun retour à traiter par une forge dans ce lot.

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- **Étiquetage en double (seq 426)** : la session a reproduit pour la demande de fusion n° 26, tirée d'`env/dev`, le geste manuel valable pour la n° 25, tirée d'une branche de correctif ; `version.yml` étiquette d'office toute fusion depuis `env/dev`. Reste au produit, parce que la convention d'étiquetage est propre à Produit-84 (D-17). Généralisable : non.

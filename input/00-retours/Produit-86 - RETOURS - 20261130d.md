# Retours forges — Produit-86 — 20261130d

- **Contexte** : run `20261130a-restes-outil-a1-a8` (actions A-1 à A-8 du porteur), redéploiement de la préproduction locale après intégration de b662b19.
- **Références ledger** : `forge\ledger.jsonl` seq 1095 (entrée `type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : remis le 30/11/2026

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Aucun retour de ce lot ne vise une forge : le registre `todo/CLASSES.json` du pilot n'est pas sollicité.

## La règle qui aurait évité le retour

Aucune : la stratégie de contrôle d'application est une règle du poste, et la session ne la contourne pas ; la voie se décide par le porteur (D-499).

## Remarques restées au produit

| Réf. ledger | Gravité | Remarque | Motif du maintien au produit |
|---|---|---|---|
| seq 1095 | bloquant | Le 30/11/2026 vers 13:30, `infra/staging/deployer.sh` a construit les images b662b19 puis échoué au `terraform apply` : la stratégie de contrôle d'application de Windows bloque `infra/staging/.terraform/providers/.../terraform-provider-docker_v3.9.0.exe`. La préproduction reste sur l'image d'avant. Même famille que `pytest.exe` et `uvicorn.exe` bloqués sur un venv neuf (GFP-005). | Stratégie du poste, hors forge ; décision D-499 posée au porteur. Généralisable : non. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

| Document | Versions | Verdict |
|---|---|---|
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a, 20261125b et 20261130a) |

## Garde-fou de plateforme relevé

La stratégie de contrôle d'application de Windows (GFP-005) bloque le fournisseur Terraform du staging ; aucune voie de contournement n'est prise par la session.

## Confirmations positives

- `uv run python -m uvicorn` et `uv run python -m pytest` passent là où les exécutables du venv sont bloqués : la recette et les instances locales restent jouables.

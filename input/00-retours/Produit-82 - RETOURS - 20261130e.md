# Retours forges — Produit-82 — 20261130e

- **Contexte** : correctif de l'en-tête `Server` du portail, 3 séries `make test`, série de tests de la forge et déploiement des tableaux de bord sur la recette, le 30/11/2026, sur GO du porteur.
- **Références ledger** : `forge\ledger.jsonl` seq 484, 490, 492
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-11-30

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, registre des sessions

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-89 | majeur | générique | 2 sessions vivantes du même produit partagent sa pile docker locale et la configuration montée dans la passerelle. Le 30/11, une série `make test` de 15:48 à 16:09 a rendu 6 échecs. Pendant ce temps, l'autre session modifiait `Produit-82.yaml` et lançait ses propres tests sur la même pile. Rejouée sur une pile calme, la série a rendu exit 0. Le registre des sessions avertit des chemins revendiqués, pas de la pile locale. Preuve : `forge\ledger.jsonl` seq 489, 490 et 491. | Une série longue (`make test`, forge_tests) se revendique au registre comme un verrou de pile. Une session qui écrit un fichier monté dans la pile pendant ce verrou en est avertie. |

## Remarques restées au produit

- Les tests EF-19 et ENF-35 appelaient une clé neuve avant que la passerelle l'accepte. Le défaut, relevé 3 fois depuis le 12/11, est corrigé au commit 95cda0f, seq 484 (généralisable : non).
- Les 5 échecs des budgets en euros relevés par l'autre session au commit 95cda0f ne se reproduisent pas sur une pile calme, seq 492 (généralisable : non).

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- L'avertissement « chemin revendiqué » a signalé l'autre session à temps pour ne pas déployer en même temps qu'elle.

## Ordre recommandé

1. RT-89 : il fait prendre un produit sain pour un produit cassé.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Ce lot ne suit aucune correction humaine. Une ressource partagée entre sessions se revendique comme un fichier. Classe proposée : `pile-locale-partagee-entre-sessions`, famille `hook-ou-gate`.

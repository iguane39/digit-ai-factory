# Retours forges — Produit-82 — 20261201d

- **Contexte** : vague 1 du code de l'étape version-20261201-ecrans-operateur (pages Fournisseurs, Identités, densité, fichiers de la conversation), commit 9b8f9d5 du 01/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 548, 549, 550, 551, 552, 553, 554
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, consigne d'agent

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-95 | majeur | générique | La consigne de l'agent constructeur demandait « `make test` en série complète » sans dire que la recette appelle les vrais fournisseurs quand le fichier d'environnement porte leurs clés. L'agent a fait 12 appels payants avant de masquer les clés. La consigne ne nommait pas non plus la raison de l'affectation à Opus. Preuve : seq 553. | Faire porter au gabarit de consigne une rubrique « appels payants possibles et comment les masquer », jugée comme les autres rubriques. |

## digit-ai-forge-agents, oracle de rendu

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-96 | mineur | générique | La règle V30 de `render_page.py` traite 2 panneaux d'une grille de page, la liste des modèles et le bouton « Joindre un fichier texte », comme une rangée à aligner, et signale 17,5 px d'écart à 1440 px. L'agent a dû poser l'exemption que l'oracle déclare. Preuve : seq 554. | Ne juger V30 que sur les éléments d'un même conteneur de rangée. |

## Remarques restées au produit

- Seq 548 : la recette appelle les vrais fournisseurs dès que le fichier d'environnement porte leurs clés (généralisable : non).
- Seq 549 : `tests/rapport.py` ne compte que T1 à T9, et `make test` a rendu « SUCCÈS » sur un échec pytest (généralisable : non).
- Seq 550 : `scripts/console.py` lève une erreur 404 quand le portail a déjà retiré une clé, au nettoyage d'une recette (généralisable : non).
- Seq 551 : les relevés 7 et 8 de l'état initial étaient faux ; rectifiés dans `ETAT-INITIAL.md` (généralisable : non).
- Seq 552 : `scripts/amorcer.py` réécrit la clé du fichier d'environnement à chaque amorçage, ce qui déplace sa date de pose (généralisable : non).

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- L'agent a tranché lui-même le conflit entre « série complète » et « aucun appel payant » en faveur du contrat, par masquage des clés, et l'a consigné.

## Ordre recommandé

RT-95, puis RT-96.

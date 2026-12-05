# Retours forges — Produit-82 — 20261205a

- **Contexte** : session 5ca07d7e du 05/12/2026. Le porteur a demandé au Trio (Claude, Codex, Gemini) de définir les intentions de chaque rôle d'Produit-82 et de noter sur 10 si l'application y répond. Codex et Gemini ont reçu le même dossier à lire par le geste `relire` du skill `delegue-a-codex-et-gemini`.
- **Références ledger** : `forge\ledger.jsonl` seq 671
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-agents, skill delegue-a-codex-et-gemini

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-124 | majeur | générique | La consigne `relire`, commune aux 2 agents, disait « en lecture seule, sans lancer de commande », comme le demande TF-2915 pour Antigravity. Codex lit les fichiers par des commandes : il n'a lu aucun fichier du dossier et a rendu en 48 s un JSON au schéma demandé, 5 notes nulles, toutes les listes de preuves vides, sa conclusion disant qu'il n'a rien pu lire. Le lanceur a rendu PASS (seq 671). Le geste a été relancé avec une consigne propre à Codex. | Le lanceur ajoute chez Codex l'inverse de la consigne d'Antigravity : commandes de lecture seule autorisées. Il rend PARTIEL un JSON `--json` dont tous les champs de preuve sont vides. |

## La règle qui aurait évité le retour

RT-124 relève de la classe `relecteur-tiers-sans-consigne-d-outil`, cas symétrique : la consigne d'outil d'un agent ne convient pas à l'autre.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (5 versions datées sous ) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `agent-tiers.mjs etat` a rendu PRET avec les 2 agents connectés, en moins d'une seconde.

## Ordre recommandé

RT-124 seul.

# Retours forges — Produit-82 — 20261201i

- **Contexte** : run de version des écrans de l'Opérateur, le 01/12/2026 ; le porteur demande à 19:48 pourquoi rien n'est déployé après 9 h 40 de travail.
- **Références ledger** : `forge\ledger.jsonl` seq 580
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, orchestration d'un run à vagues

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-102 | majeur | générique | L'orchestrateur a placé le déploiement en recette après la dernière vague. La vague 1, verte et commitée à 14:46 (9b8f9d5), n'est pas partie en recette ; à 19:48, rien n'était déployé et le porteur l'a relevé. Le chemin critique a aussi perdu 1 h 05 sur des décisions réversibles (D-82 à D-84, posées à 12:19, répondues à 15:55), et la série complète de tests (46 minutes) a été jouée 2 fois dans la vague 2. Preuve : seq 580, `git log`, `avancement-vague-2.jsonl`. | Dans le gabarit de consigne d'un run à vagues : déploiement en recette à chaque vague verte, une série complète par vague, et un délai au bout duquel la recommandation s'applique aux décisions réversibles. |

## La règle qui aurait évité le retour

Classe proposée `deploiement-differe-en-fin-de-run`, famille `contrat-interface-forge` : dans un run à plusieurs vagues, chaque vague verte part en recette sans attendre la suivante.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le journal d'avancement de l'agent a permis de mesurer à la minute où passe le temps de la vague 2.

## Ordre recommandé

RT-102 seul.

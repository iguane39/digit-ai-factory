# Retours forges — Produit-68 — 20261207f

- **Contexte** : autre — correction du porteur sur la revue L99 du prompt « paramétrage du RAG », le 07/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 15 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : bloquant · majeur · mineur.

## forge-agents (`digit-ai-forge-agents`)

Le chapitre 4 (Factcheck) du skill `prompt-analyzer-l99` a jugé fausse une prémisse vraie, parce qu'il a cherché le concept par son nom et non par sa fonction.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-5 | majeur | générique | Le prompt soumis disait « Un glossaire est présent dans l'application et est utilisé avec Laya ». La revue a cherché `glossaire`, `glossary`, `lexique` et `synonym` dans le code (0 occurrence) et a classé la prémisse « faux tel qu'écrit ». Le porteur a demandé : « Et ce fichier ne peut pas être considéré comme un glossaire ? », en citant `docs/recherche-projets/referentiel-documentaire.md`. Relu : `outils/archives/src/axyv_archives/laya.py`, lignes 149 à 154, passe à Laya les définitions des types et des sous-types de ce référentiel comme critères. La prémisse était vraie. Coût : une revue réindicée (h vers j), un message de correction à un agent rédacteur déjà lancé sur le prompt, et la relecture du Trio (2 passages) qui avait validé le verdict faux sans le voir. | Au Ch4 de `references/couches.md`, ajouter une règle : une prémisse qui désigne un objet par un nom commun (« glossaire », « base », « référentiel ») se cherche par sa fonction (un vocabulaire passé à un modèle, une table lue par du code), pas seulement par son nom. Avant un verdict « faux », l'analyse nomme les candidats trouvés par fonction et dit pourquoi aucun ne convient. À défaut, la prémisse est « invérifiable » et devient une question au porteur. Juge possible : une fixture rouge où le concept vit sous un autre nom. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La revue L99 du prompt « paramétrage du RAG » classait fausse la prémisse du glossaire. | Revue réindicée en j : chapitre 4 corrigé, prompt précisé (le glossaire est le référentiel documentaire) ; consigne transmise à l'agent rédacteur en cours. | oui | Corrigé chez le produit ; la classe remonte en RX-5. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La revue avait listé le référentiel documentaire parmi les objets à distinguer, avec le rôle de Laya : la correction n'a demandé qu'un verdict changé et une phrase dans le prompt.

## Ordre recommandé

1. RX-5, seul retour du lot : il évite qu'un verdict « faux » sur une prémisse oriente tout le prompt réécrit.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-5 suit un retour humain. La règle « ne pas trancher au doigt mouillé » du Ch4 existe, mais elle ne dit pas comment chercher un concept désigné par un nom commun. Classe proposée : clé `premisse-jugee-par-son-nom`, famille `regle-morte`, libellé « Une prémisse qui nomme un objet par un mot commun est jugée sur la présence de ce mot dans le code, pas sur la fonction de l'objet : un verdict faux oriente tout le prompt réécrit ».

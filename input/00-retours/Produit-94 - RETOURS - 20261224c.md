# Retours forges — Produit-94 — 20261224c

- **Contexte** : construction et exécution de la recette du produit, le 24/12/2026, hors run
- **Références ledger** : `forge\hors-run.jsonl` seq 11, 12 ; (entrées `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-24

---

2 retours vont au pilot. Aucune remarque ne reste au produit.

## pilot (`digit-ai-factory`)

Une demande de construction explicite a été suspendue par une question, et le hook des fichiers `.env` a signalé 4 fois une valeur d'exemple comme un secret exposé.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-3 | majeur | générique | À la demande « Construis la stratégie de recette complète du projet », la session a lu le dépôt puis rendu une question au lieu du livrable. Le porteur a répondu « Pourquoi ça n'a pas été fait à ma première demande ? ». Deux consignes se cumulaient : la porte d'approbation du skill `superpowers:brainstorming`, imposée à l'ouverture de session, et le § 2 de `forge/INTENTION.md` (travail de plus de 30 minutes : accord avant de produire). `forge/CAPTURE.md` était vide. Mesure : 1 tour perdu, 1 correction du porteur (hors-run seq 11) | Écrire au § 2 d'ISTO qu'une question ne suspend que le travail qui dépend de sa réponse, et qu'une demande à l'impératif se livre dans le tour, pièces manquantes marquées « déduite » |
| RP-4 | mineur | générique | Le hook `fichiers-env` a refusé à bon droit un `sed` sur `.env`. Il a ensuite signalé 4 fois « valeur de .env dans la sortie » sur des sorties qui ne portaient que la valeur d'exemple de `.env.example`, recopiée telle quelle dans `.env` (longueurs mesurées : 59 et 39 caractères, commentaires compris). Aucune clé réelle n'était affichée (hors-run seq 12) | Écarter de l'alerte une valeur de `.env` identique à celle du modèle `.env.example` du même dossier |

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit. La stratégie et le rapport de recette (`output/06-recette/`) sont écrits sans gabarit de forge : aucune famille du catalogue ne couvre le type « stratégie de recette ».

## Documents mûrs

- « RAG_Reponses » (5 versions datées sous `output/`) : reste au produit, parce que c'est une sortie de script d'évaluation propre à ce produit, déjà déclarée au lot 20261223a.
- « Rapport de recette » (1 version datée sous `output/06-recette/`) : reste au produit, parce qu'une seule exécution existe et que sa forme sort d'un script propre à ce produit.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Ordre recommandé

1. RP-3 : une phrase à ISTO ; elle évite un tour perdu à chaque demande de construction.
2. RP-4 : une comparaison au modèle ; elle retire 4 alertes sans objet par session.

## La règle qui aurait évité le retour

- RP-3 : classe proposée `question-qui-suspend-tout-le-travail`. Règle : une question de cadrage ne suspend que le travail qui dépend de sa réponse.
- RP-4 : classe proposée `alerte-secret-sur-valeur-de-modele`. Règle : une valeur identique à celle du modèle public n'est pas un secret exposé.

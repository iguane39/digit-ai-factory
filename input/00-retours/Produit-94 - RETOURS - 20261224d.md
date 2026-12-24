# Retours forges — Produit-94 — 20261224d

- **Contexte** : lancement de la remédiation de l'audit par 8 agents, le 24/12/2026, hors run
- **Références ledger** : `forge\hors-run.jsonl` seq 14 ; (entrées `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-24

---

1 retour va au pilot. Aucune remarque ne reste au produit.

## pilot (`digit-ai-factory`)

Le hook qui contrôle les consignes d'agent a refusé 2 consignes sur 4 qui portaient le même défaut, dans le même appel.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-5 | mineur | générique | Le 24/12/2026, 8 agents ont été lancés dans un seul message, dont 4 de type `constructeur`. Le hook `flotte` (TF-3171) a refusé les 2 premiers pour 4 rubriques absentes : dossier temporaire, raison d'affectation, version de départ, commit. Les 2 autres, aux mêmes rubriques absentes, sont partis. Le message de refus disait aussi « le commit 902614420030 n'existe pas » : ce nombre est le nom du dossier temporaire de la session, lu dans un chemin. Mesure : 2 refus, 2 passages, 1 faux commit (hors-run seq 14) | Juger chaque appel `constructeur` d'un même message de la même façon, et ne pas lire comme un commit un nombre pris dans un chemin de fichier |

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce tour.

## Documents mûrs

- « RAG_Reponses » (5 versions datées sous `output/`) : reste au produit, parce que c'est une sortie de script d'évaluation propre à ce produit, déjà déclarée au lot 20261223a.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Ordre recommandé

1. RP-5 : un contrôle égal pour chaque appel ; il évite que 2 agents partent sans les rubriques que le contrat exige.

## La règle qui aurait évité le retour

- RP-5 : classe proposée `controle-de-consigne-inegal-entre-appels`. Règle : un contrôle avant outil s'applique à chaque appel d'un même message, pas aux premiers seulement.

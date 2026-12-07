# Retours forges — Produit-91 — 20261207b

- **Contexte** : autre — revue L99 du prompt qui compare les carnets d'idées construits avec et sans la Factory, sans run ouvert
- **Références hors run** : `forge/hors-run.jsonl` seq 13 ;
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : a_remettre

---

## Pilot (`digit-ai-factory`)

Le hook de fin de tour redemande, chez un produit sans run ouvert, des décisions que le porteur a déjà tranchées.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-2 | majeur | générique | Sans run ouvert, `forge/ledger.py` écrit `question_humain` et `reponse_humain` à `forge/hors-run.jsonl` (TF-2223). `numerosRepondus()` d'`oracles/lib-decisions.mjs` (lignes 265 à 282) ne lit que `forge/ledger.jsonl`. Le 07/12/2026, D-1 et D-2 posées (hors-run seq 9 et 10) puis répondues par le porteur, « 1a, 2a + b » (hors-run seq 11 et 12), ont été jugées ouvertes par le contrôle RÉAFFICHAGE au préjugement de la restitution suivante : « D-1 absente ; D-2 absente ». Coût : 2 préjugements de plus et une lecture du code du hook. | Lire aussi `forge/hors-run.jsonl` dans `numerosRepondus()` et dans `decisionsSansReponse()`, avec la même règle de postériorité. Règle qui aurait évité le retour : aucune ne relie TF-2223 (écriture hors run) aux lecteurs de décisions du hook. |

## Rattachement

Registre interrogé le 07/12/2026 : `grep -i -E "numerosRepondus|hors-run.*(reponse|réponse)|(reponse|réponse).*hors-run" todo/TODO.jsonl todo/TODO-ARCHIVE.jsonl` → 5 ligne(s) trouvée(s).
Items recoupés : aucun ; les 5 lignes (TF-2302, TF-2410, TF-2648, TF-2656, TF-2675) portent sur d'autres sujets. TF-2223 (écriture hors run) et TF-2779 (réponses déjà consignées) sont les items voisins.

## Remarques restées au produit

Aucune remarque n'est restée au produit sur ce lot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `renommer-livrable.mjs` a déplacé la revue d'indice a sous `output/old/` avec son sceau, et tracé le déplacement sans ledger de run.
- `ledger.py question_humain` hors run a inscrit D-1 et D-2 avant affichage, et le contrôle de réservation les a reconnues.

## Ordre recommandé

1. RP-2 : chaque produit sans run ouvert qui pose une décision la verra redemandée à chaque tour jusqu'à l'ouverture d'un run.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Aucun retour de ce lot ne suit un retour humain : il vient d'un préjugement de la session.

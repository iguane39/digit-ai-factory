# Retours forges — Produit-68 — 20261224m

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, traitement de 10 constats de forge_tests sur des tests neufs, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 38 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## tests (`digit-ai-forge-tests`)

6 constats bloquants sur 10 sont démentis par mutation. Les preuves viennent du rapport de l'agent de correction ; la session ne les a pas rejouées.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-52 | majeur | générique | Le 24/12/2026, `revue:motif-du-declencheur` (`revue.py` ligne 265) signale un `toHaveCount(0)` dont le motif est un préfixe du libellé cliqué. Une assertion d'absence par préfixe est plus stricte que le libellé complet ; l'assertion rejouée sur page statique échoue dès que le déclencheur reste. `forge/ledger.jsonl` seq 38. | Lire l'assertion finale : ne pas signaler une assertion d'absence ; fixture `toHaveCount(0)` par préfixe, aucun constat. |
| RX-53 | majeur | générique | Le même jour, `revue:traitement-sans-resultat` prend pour état terminal le nom d'un mock (`toast.success`) et un libellé produit (« Terminé »), et ne compte pas `toHaveTextContent` comme assertion de valeur. 2 constats bloquants faux, démentis par mutation. Extension de RX-32. `forge/ledger.jsonl` seq 38. | Borner `_ETAT_TERMINAL` aux mots entiers hors noms de mock ; ajouter `toHaveTextContent` à `_ASSERTION_DE_VALEUR`. |
| RX-54 | majeur | générique | Le même jour, `revue:boucle-sans-iteration` signale une boucle sur un tableau littéral non vide, et lit toujours l'`it.each` voisin comme une boucle du test. 2 constats faux démentis par mutation, 2 levés par une garde de longueur. Confirmation de RX-33. `forge/ledger.jsonl` seq 38. | Ignorer une boucle sur littéral non vide ; reconnaître `it.each([…])("nom", …)` comme un test à part. |
| RX-55 | mineur | générique | Le même jour, semgrep `detect-non-literal-regexp` bloque dans un fichier de test une expression construite depuis la constante de configuration que le test doit suivre. Aucune exemption sans commentaire de désactivation, que le dépôt interdit. `forge/ledger.jsonl` seq 38. | Rétrograder ce constat en avertissement dans un fichier de test, comme les secrets de fixture (TF-1349). |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| `EvidenceDrawer.test.tsx` échoue 1 fois dans le Vitest complet sous charge et passe seul. | Non corrigé : délai par défaut de `findBy`, 1 s, fragile sous charge. | généralisable : non, test de ce dépôt | Noté. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- 2 constats de boucle étaient justes au sens de la règle : l'ancien test restait vert liste vidée, la garde de longueur le rend rouge.
- La règle des modèles a trouvé un nom de modèle en alias dans une donnée de test, remplacé par une valeur neutre.

## Ordre recommandé

1. RX-53 et RX-54 d'abord : ils reviennent à chaque lot de tests.
2. RX-52, puis RX-55.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-53 relève de la classe proposée `revue-par-fragment-de-mot`, déjà proposée par le lot 20261224f : un motif de revue se borne au mot entier et au bloc du test.

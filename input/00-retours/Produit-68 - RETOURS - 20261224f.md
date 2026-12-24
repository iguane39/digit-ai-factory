# Retours forges — Produit-68 — 20261224f

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, correction des constats de forge_tests sur la branche d'intégration, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 14 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## tests (`digit-ai-forge-tests`)

Trois règles de revue rendent des constats bloquants que des mutations démentent. Les preuves viennent du rapport de l'agent de correction ; la session ne les a pas rejouées.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-32 | majeur | générique | Le 24/12/2026, `revue:traitement-sans-resultat` signale le test « Type à préciser » de `documents-pane.test.tsx`. Le test affirme déjà son résultat par `toHaveTextContent`. La règle prend « Indéterminé » pour un état terminal : le mot contient « termin » (`revue.py`, `_ETAT_TERMINAL`). Libellé faussé dans le code : le test passe au rouge. `forge/ledger.jsonl` seq 14. | Borner `_ETAT_TERMINAL` par des limites de mot ; fixture : libellé « Indéterminé », aucun constat. |
| RX-33 | majeur | générique | Le même jour, `revue:boucle-sans-iteration` signale un test de `contrat-moteur.test.ts` pour la boucle d'un `describe` voisin, déjà gardée par `expect(inventaire.appels.length).toBeGreaterThan(0)`. Elle prend aussi un `it.each` pour une boucle d'assertions. Inventaire vidé : 2 tests échouent. `forge/ledger.jsonl` seq 14. | Borner le bloc lu à l'accolade fermante du test ; ne pas compter `it.each` ; 2 fixtures. |
| RX-34 | mineur | générique | Le même jour, `revue:prefixe-chemin` signale 2 fois un `toContain("/documents")` de `routes.test.ts` porté sur un tableau : la comparaison y est d'élément entier, pas de préfixe. Tableau forcé à `/documents/extra` : le test passe au rouge. `forge/ledger.jsonl` seq 14. | Distinguer `toContain` sur tableau et sur chaîne ; fixture : tableau de chemins, aucun constat. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le test `skill-utilise.test.ts` dépasse 5 s dans le Vitest complet et passe seul en 1,2 s. | Non corrigé : il balaie tout `src/` sous le délai par défaut ; à doter d'un délai explicite. | non : test de ce dépôt | Noté, correction programmée. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La même revue a trouvé un faux vert réel : dans `assistant-global-suivi.test.tsx`, un `toContain` restait vert quand le composant appelait un chemin plus long ; la mutation l'a prouvé, le test est corrigé.

## Ordre recommandé

1. RX-32 et RX-33 d'abord : un constat bloquant faux coûte une mutation à chaque passage.
2. RX-34 ensuite.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-32 relève d'une règle de revue qui cherche un fragment de mot, classe proposée `revue-par-fragment-de-mot` : un motif de revue se borne au mot entier et au bloc du test.

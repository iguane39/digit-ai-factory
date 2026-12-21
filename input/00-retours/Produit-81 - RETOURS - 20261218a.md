# Retours forges — Produit-81 — 20261218a

- **Contexte** : autre (version 3.1.8 et tri des constats « lien-casse » de forge_tests, hors run)
- **Références hors run** : forge/hors-run.jsonl seq 28 ; `forge/mobilisation.jsonl` (demande du 18/12/2026, session 278330d8) ; `forge/constats-contestes.jsonl` ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

## forge-tests (`digit-ai-forge-tests`)

Pour juger les corrections de la recette, la session a lu les 14 constats « lien-casse » du build des corrections dans `forge/etapes/tests/rapport-20261217c.json`, puis les a rejugés ligne à ligne.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| R1 | majeur | générique | Le rapport du 17/12/2026 (`--pans front interface`) porte 107 constats, dont 106 bloquants et un verdict PARTIEL. 98 sont des « lien-casse » sur 7 copies du même front React 16 (react-router 4.3.1), soit 14 par copie, et aucun n'est un vrai lien cassé. Il y a 4 causes. (1) 6 par copie : les routes `/`, `/validate`, `/mail` et `/reportembedded` sont déclarées par `<PrivateRoute path="…">`, un composant qui rend `<Route>`. L'adaptateur ne cherche que `<Route\b` (`forge_tests/adaptateurs/front.py:50`, `_ROUTE_OUVRANTE`), donc il les déclare « ni route déclarée, ni page servie ». (2) 4 par copie : des liens dans un commentaire JSX, `{/* <a href="/Register">…</a> */}`, jamais rendus. (3) 1 par copie : un `<Link to='#'>` dont le `onClick` ouvre un `mailto:` est lu comme une destination « / ». (4) 3 par copie : `SignIn.jsx` et `SignUp.jsx` ne sont importés par aucun module hors de leur dossier : c'est du code mort, absent du bundle. TF-1347 (02/10/2026) a corrigé les routes imbriquées, pas les composants enveloppes. | Relever aussi les routes des composants qui reçoivent un `path` et rendent `<Route>`, ou lire une liste d'enveloppes déclarée par le produit. Retirer les commentaires JSX avant l'analyse. Ne pas juger `#` comme une destination. Limiter le pan au graphe d'import depuis le point d'entrée. Comparer les chemins sans casse quand le routeur l'est par défaut. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| 98 constats faux au verdict du produit | 111 déclarations `conteste` dans `forge/constats-contestes.jsonl`, chacune avec sa preuve (le fichier ou l'`App.jsx` qui déclare la route) et sa raison, produites par un tri qui rejuge la ligne visée de chaque copie | le mécanisme de déclaration a suffi ; le défaut de lecture est remonté en R1 | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- Le format de `forge/constats-contestes.jsonl`, publié dans le rapport lui-même (`declarations.pour_declarer`), a suffi pour contester sans toucher à la forge : une ligne par constat, avec sa preuve vérifiée.

## Ordre recommandé

R1 seul.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Classe existante : `oracle-faux-positif` (famille `regle-morte`). Un oracle d'interface qui juge les routes doit lire les déclarations sous toutes leurs formes en usage, enveloppes comprises, et ne juger que ce qui est rendu.

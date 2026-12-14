# Retours forges — digit-ai-marketing — 20261212c

- **Contexte** : challenge du Trio (Claude, Codex, Gemini) sur des slides de formation, geste `concevoir` du skill `delegue-a-codex-et-gemini`, le 12/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 1474 (entrée `type: retour`) ; seq 1473 (verdicts de `run-oracles-design`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 12/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 9 maquettes HTML sur un même cahier des charges, 3 par modèle ; `run-oracles-design --rendu` PASS sur les 3 de Claude, FAIL sur les 6 de Codex et de Gemini. Ce lot remonte 1 retour à une forge.

---

## delegue-a-codex-et-gemini (`digit-ai-forge-agents`)

L'extrait des règles jugées joint au geste `concevoir` omet trois règles que les oracles de design appliquent à toute page.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-235 | majeur | générique | **L'extrait `references/regles-jugees-concevoir.md` ne transmet ni les jetons de focus, ni la bascule persistée, ni `color-scheme`.** Faits : le 12/12/2026, sur 6 slides produites par Codex et Gemini, `oracle-tokens` T8 (« focus posé sans être prescrit », « --focus-ring prescrit mais aucun écart ») et `oracle-bascule` B-T3 (« aucune persistance localStorage déclarée ») échouent 6 fois sur 6 ; chez Gemini, B-T1 (aucun bouton `.theme-toggle` reconnu) et `oracle-surcouche` SC4 (aucun `color-scheme`) échouent 3 fois sur 3. Les 3 slides de Claude, écrites avec ces règles, passent. La comparaison mesure donc en partie la connaissance des oracles, le défaut que TF-2908 voulait lever. (ledger seq 1473, 1474) | Ajouter à l'extrait : jetons `--focus-anneau` et `--focus-decalage` (≥ 2 px) consommés par tout `:focus-visible` ; bouton `.theme-toggle` qui lit et écrit une clé de thème en `localStorage` ; `color-scheme: light` au `:root` et `color-scheme: dark` dans le bloc sombre. |

## Remarques restées au produit

| id | Remarque | Pourquoi elle reste au produit | Généralisable |
|---|---|---|---|
| RM-8 | La relecture de fidélité a trouvé 2 défauts majeurs dans les slides de Claude : une flèche de E8 vers E12 que le contenu n'établit pas, et une séquence d'exercices qui n'existe dans aucun parcours. Les deux sont corrigés avant le rangement. (ledger seq 1472) | Les déductions venaient de la session ; le cahier des charges interdisait déjà d'inventer un lien. | généralisable : non |

## Rattachement

Le retour RA-235 vise `digit-ai-forge-agents` ; le sidecar le porte à cette forge.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le lanceur `concevoir` a rendu les 6 livrables à temps (525 s et 476 s), contrôle des noms PASS, chargement sans erreur JavaScript.
- Le compte des livrables posé avant le premier fichier (3 modèles × 3 slides = 9) a été tenu à la livraison.

## Ordre recommandé

1. RA-235, seul retour du lot.

## La règle qui aurait évité le retour

RA-235 relève de la classe `brief-sans-regles-de-socle` : le brief transmis à l'agent tiers ne porte pas toutes les règles de socle que ses juges appliquent.

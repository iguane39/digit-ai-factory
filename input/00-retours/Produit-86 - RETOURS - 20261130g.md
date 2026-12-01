# Retours forges — Produit-86 — 20261130g

- **Contexte** : run `20261130a-restes-outil-a1-a8`, campagne de mutation (action A-4 du porteur) rejouée sans ciblage ; correction du rattachement du lot 20261130f.
- **Références ledger** : `forge\ledger.jsonl` seq 1125 (entrée `type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : remis le 30/11/2026

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Registre interrogé le 30/11/2026 : `grep -c "carte_tests\|CIBLAGE" todo/TODO.jsonl` → 2 lignes trouvées (TF-0748, palier 1 du ciblage derrière un drapeau, candidat ; TF-0749, corrige). `grep -c "timeout=600\|DELAI_S" todo/TODO.jsonl` → 0 ligne trouvée. RP-79 prolonge RP-77 (lot 20261130f) et se rattache à TF-0748 et à la classe `audit-mute-l-arbre-audite`.

**Correction du lot 20261130f** : son rattachement écrivait « `grep -c "carte_tests\|CIBLAGE"` → 0 ligne trouvée » ; la mesure rend 2 lignes (TF-0748 et TF-0749). RP-77 se rattache donc aussi à TF-0748.

## La règle qui aurait évité le retour

La classe `audit-mute-l-arbre-audite` (la campagne ne doit ni planter ni écrire dans le projet audité hors fin normale) ; et TF-0748 (le ciblage livré derrière un drapeau, jamais joué sur un projet réel) aurait révélé le chemin de délai dépassé.

## forge-tests (`digit-ai-forge-tests`, adaptateur `forge_tests/adaptateurs/mutation.py`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-79 | bloquant | générique | Le 30/11/2026, la campagne de mutation est injouable sur Produit-86 (1 313 tests, environ 400 s à vide). `_suite_verte_ou_injouable` lance la suite de référence avec `timeout=600` écrit en dur (ligne 459), sans variable ; sous charge elle le dépasse ; `subprocess.TimeoutExpired` est pris ligne 1309, mais `carte_tests` n'est défini qu'à la ligne 1255, après la suite de référence : le rapport plante ligne 1453 (`UnboundLocalError`) au lieu de déclarer le pan non mesuré. Reproduit 2 fois, avec `FORGE_TESTS_MUTATION_CIBLAGE=1` (15:14) et sans (15:52). Chaque mutant rejoue aussi la suite entière sous 600 s : environ 126 mutants × 7 min, soit 15 h. | (1) `carte_tests = None` avant le `try` ; (2) un délai réglable (`FORGE_TESTS_MUTATION_DELAI_S`) dérivé de la durée mesurée de la suite ; (3) « suite de référence au-delà du délai » déclaré non mesuré, sans planter ; (4) la durée estimée annoncée avant le lancement. |

## Remarques restées au produit

Aucune remarque n'est restée au produit : la copie d'intégration a été restaurée par `git checkout` (bilan de mutation et avancement), le rapport en erreur écarté.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

| Document | Versions | Verdict |
|---|---|---|
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a, 20261125b, 20261130a, 20261130d, 20261130e et 20261130f) |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le `finally` de la campagne a bien restauré les sources du projet à l'octet près sur le délai dépassé : seul le bilan et l'avancement sont restés écrits, contrairement au matin.

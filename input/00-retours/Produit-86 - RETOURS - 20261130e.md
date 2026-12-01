# Retours forges — Produit-86 — 20261130e

- **Contexte** : run `20261130a-restes-outil-a1-a8`, campagne forge_tests avec mutation (action A-4 du porteur) sur la copie d'intégration `C:/dev/_Client-A/Produit-86-integ`.
- **Références ledger** : `forge\ledger.jsonl` seq 1105 (entrée `type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : remis le 30/11/2026

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Registre interrogé le 30/11/2026 : `todo/TODO.jsonl` porte TF-2091 (« la campagne de mutation altère les sources du projet audité en place », statut final corrige) et TF-2126 (« la campagne de mutation écrit ses mutants dans l'arbre du produit audité », statut decide), tous deux de la classe `audit-mute-l-arbre-audite` (`todo/CLASSES.json`). RP-76 est une récidive de cette classe : l'arrêt de l'extérieur n'est pas couvert par la correction.

## forge-tests (`digit-ai-forge-tests`, adaptateur `forge_tests/adaptateurs/mutation.py`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-76 | bloquant | générique | Le 30/11/2026, une campagne `FORGE_TESTS_MUTATION=1` sur `C:/dev/_Client-A/Produit-86-integ`, coupée de l'extérieur après 50 min (délai de l'appelant ; durée prévue par la forge : ~757 min), a laissé un mutant dans le code audité : `backend/app/attendus.py`, `"@" in identifiant` devenu `"@" not in identifiant` (relevé par `git diff`). La campagne suivante, avec `FORGE_TESTS_MUTATION_CIBLAGE=1` sur le même arbre, a rendu la suite ROUGE (une trentaine de tests distincts, 120 constats `suite-du-projet-rouge`) et n'a joué aucune mutation. L'écart n'a été compris qu'en comparant avec la copie principale, verte à 1 313 tests sur le même commit. | (1) restaurer la source mutée sur tout arrêt (signal, exception, délai) par un `finally` et un gestionnaire de signal, ou muter une copie et jamais l'arbre audité ; (2) au démarrage, signaler bloquant un arbre dont une source diffère du dernier commit quand la campagne précédente n'a pas écrit sa fin, avec le fichier et la ligne ; (3) annoncer la durée estimée avant le lancement, pour qu'un appelant ne coupe pas une campagne de 12 h à 50 min. |

## Remarques restées au produit

Aucune remarque n'est restée au produit : la source mutée a été restaurée dans la copie d'intégration (`git checkout`), le rapport invalide écarté et la campagne relancée.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

| Document | Versions | Verdict |
|---|---|---|
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a, 20261125b, 20261130a et 20261130d) |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le tableau d'avancement de forge-tests, émis toutes les 3 minutes, donnait le module et le mutant en cours : il a permis de dater l'arrêt et de situer le module touché.

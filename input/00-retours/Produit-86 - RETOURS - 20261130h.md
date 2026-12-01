# Retours forges — Produit-86 — 20261130h

- **Contexte** : run `20261130a-restes-outil-a1-a8`, campagne forge-tests avec la préproduction déclarée (`FORGE_TESTS_QUALIF_URL`, tests de bout en bout).
- **Références ledger** : `forge\ledger.jsonl` seq 1133 (entrée `type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : remis le 30/11/2026

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Registre interrogé le 30/11/2026 : `grep -c "garde-sans-cas-positif\|303 See Other" todo/TODO.jsonl` → 0 ligne trouvée. Aucun item recoupé : RP-80 porte une classe à créer.

## La règle qui aurait évité le retour

Classe à créer `code-de-succes-redirection-ignore` (famille `contrat-interface-forge`) : un oracle qui juge des codes HTTP compte comme succès la redirection 303 (ou 302) qui suit un envoi de formulaire POST, réponse ordinaire d'un portail à formulaires.

## forge-tests (`digit-ai-forge-tests`, `forge_tests/droits.py`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-80 | majeur | générique | Le 30/11/2026, le pan qualif lève 3 constats bloquants `qualif:matrice-droits:garde-sans-cas-positif` (signer-mandat, approuver-mission, statuer-sur-une-action) sur `forge/matrice-droits.json`. Or la matrice déclare 303 pour l'approbateur et 403 pour l'opérateur : le portail répond à ces gestes par 303 See Other (POST puis redirection), le succès ordinaire d'un formulaire. `droits.py` ligne 270 ne compte comme succès que `200 <= c < 300` : un 303 n'est ni succès ni refus, et la garde passe pour refuser tout le monde. | Compter 303 (et 302 après un POST) comme cas positif, ou admettre une forme explicite « succès par redirection » dans la matrice ; le message doit dire qu'un 3xx n'est pas compté. |

## Remarques restées au produit

Aucune remarque n'est restée au produit : la matrice des droits dit vrai (303 pour l'approbateur), elle n'est pas modifiée pour plaire à la règle.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

| Document | Versions | Verdict |
|---|---|---|
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a, 20261125b, 20261130a et 20261130d à 20261130g) |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le message du constat dit pourquoi une garde sans cas positif est dangereuse : la lecture de `droits.py` a suffi à situer l'écart en quelques minutes.

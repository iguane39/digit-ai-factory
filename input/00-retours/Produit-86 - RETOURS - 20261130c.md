# Retours forges — Produit-86 — 20261130c

- **Contexte** : confrontation au code de la cible Produit-81, en lecture seule, des 45 fiches élevées, moyennes et faibles de la maquette de rapport de pentest (action A-2 du 27/11, version 20261130d), par 4 agents explorateurs.
- **Références ledger** : `forge\ledger.jsonl` seq 1083 (`reponse_humain`) et seq 1084 (`type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : a_remettre

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Registre interrogé le 30/11/2026 : `grep -ciE "local.settings|appsettings" todo/TODO.jsonl` → 0 ligne trouvée ; `grep -ciE "env-masque|fichiers-env" todo/TODO.jsonl` → 0 ligne trouvée ; `todo/CLASSES.json` lu : la classe voisine `secret-porte-hors-perimetre` vise un fichier de secrets publié hors dépôt, pas un secret lu par un agent.
Aucun item recoupé : RA-8 porte une classe à créer.

## forge-agents-security (`digit-ai-forge-agents-security`, garde `fichiers-env` du hook factory)

La consigne écrite « ne cite jamais un secret » n'a pas suffi : la sortie d'outil entre dans le contexte du modèle avant que l'agent puisse la taire.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-8 | majeur | générique | Le 30/11/2026, 2 agents explorateurs sur 4 déclarent dans leur rapport final qu'une sortie d'outil a affiché en clair des secrets de la cible : `Cryptage_KEY` et `Cryptage_IV` de `back\Produit-81.AzureFunctions\local.settings.json` (recherche grep), et un `client_secret` en commentaire de `front\src\repositories\report.repository.js:15` (masque incomplet). La garde `fichiers-env` a refusé la lecture directe de `front\.env` et `front\.env.sopra`, lus ensuite par `env-masque.mjs` ; elle ne couvre ni `local.settings*.json` ni un secret écrit dans du code. Règle du mandat heurtée : les secrets ne sont jamais transmis à un service tiers. Ledger seq 1084. | Étendre `fichiers-env` aux fichiers de configuration porteurs de secrets (`local.settings*.json`, `appsettings*.json`, `web.config`, `*.publishsettings`) et faire passer toute recherche sur le code d'une cible par un masque de motifs de secret avant l'entrée en contexte. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| 28 fiches sur 45 portaient un fait inexact, et 1 un effet que le code n'établit pas (MO-11) | Fiches corrigées en version 20261130d, verdict de relecture porté par chaque fiche | non | Contenu propre à la maquette, sans règle de forge en cause. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

La maquette de rapport de pentest est déjà déclarée mûre au lot 20261127b.

| Document | Versions | Verdict |
|---|---|---|
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit (19) | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a, 20261126b, 20261127a et 20261127b) |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé : l'écart vient d'un hook du socle, pas d'une plateforme.

## Confirmations positives

- La garde `fichiers-env` a bien refusé la lecture directe des fichiers `.env`, et `env-masque.mjs` a permis aux agents de vérifier la présence d'une valeur sans la lire.

## Ordre recommandé

1. RA-8 : une seule demande sur ce lot.

## La règle qui aurait évité le retour

RA-8 : la garde `fichiers-env` du hook factory. Elle existe ; son périmètre, limité aux `.env`, est le trou. Classe proposée : `secret-cible-lu-par-agent` (famille `secret-hors-perimetre`).

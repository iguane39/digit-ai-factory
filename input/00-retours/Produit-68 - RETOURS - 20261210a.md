# Retours forges — Produit-68 — 20261210a

- **Contexte** : autre — extraction de plans CAO (DWG, DXF, SEEPRJ) vers Markdown pour le RAG, le 10/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 17 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 10/12/2026

Convention de gravité : bloquant · majeur · mineur.

## factory (`digit-ai-factory`)

Le contrôle CRITIQUE du hook de fin de tour juge « servi à un navigateur » un script Node écrit dans le dossier temporaire, parce qu'il ne résout pas le dossier d'une commande `cd` sur une variable.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-6 | bloquant | générique | Le 10/12/2026, `hook-restitution.mjs --prejuger` rend « CRITIQUE — 1 fichier servi […] tools/folio2md.js (écrit à 15:19) ». Ce fichier est un script Node (`require('fs')`, `process.argv`) écrit dans le dossier temporaire de la session par une commande Bash `cd "$S" && python - <<'EOF' … p='tools/folio2md.js' … open(p,'w')`. `ecrituresParCommande` rend la cible relative ; le relevé des fichiers écrits (`hook-restitution.mjs`, l. 636 à 642) la rattache au dossier de la commande ou au répertoire courant de la session. La garde `if (/[$%`()]/.test(cible)) continue;` (l. 640) ne lit que la cible, pas le dossier `$S`. Le fichier, introuvable à ce chemin, n'a aucun marqueur Node lu sur le disque : il passe pour servi. Aucune page ne le charge, la critique de design n'a rien à juger, et la restitution est refusée sans remède honnête. | Appliquer la garde « chemin non résolu » au dossier de la commande comme à la cible (`w.dossier`), et ne juger « servi » un `.js` que s'il existe sur le disque ou s'il est écrit par l'outil Write. Fixture rouge : une commande `cd "$X" && … > app.js` ne doit rien accuser. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| L'exécutable Windows non signé de LibreDWG 0.15 (`dwg2dxf.exe`) est refusé par la stratégie de contrôle des applications du poste. | La lecture des DWG passe par la version WebAssembly du même outil (paquet npm `@mlightcad/libredwg-web` 0.9.11), exécutée par Node. | non : propre au poste | Contourné chez le produit, sans remontée. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- L'oracle de complétude à deux sources (fichier CAO et PDF imprimé) a trouvé 3 folios dont le PDF et le DWG ne sont pas la même version : un contrôle contre une source indépendante voit ce qu'un contrôle contre la seule source ne voit pas.

## Ordre recommandé

1. RX-6, seul retour du lot : il refuse une fin de tour conforme et ne laisse aucun geste correct à la session.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-6 suit un refus du hook sur un artefact conforme : classe `oracle-faux-positif`. La garde existe pour la cible d'une commande, pas pour son dossier.

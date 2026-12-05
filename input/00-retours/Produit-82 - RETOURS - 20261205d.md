# Retours forges — Produit-82 — 20261205d

- **Contexte** : session 5ca07d7e du 05/12/2026. Analyse L99 en mode boucle d'un prompt qui crée un skill de la Factory ; le relecteur Codex de la passe 2 a relevé que la résolution du pilot prescrite par le prompt, reprise du `CLAUDE.md` du produit, ne trouvait pas un candidat unique.
- **Références ledger** : `forge\ledger.jsonl` seq 689
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Pilot, gabarit du CLAUDE.md produit (section « Reprise »)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-127 | majeur | générique | Rejouée le 05/12/2026 depuis `C:\dev\Produit-82` avec `FORGE_ROOT=C:\dev`, la commande de résolution du pilot de la section « Reprise » rend 16 candidats : `digit-ai-factory` et 15 copies `_wt-c05-*` et `_wt-p*`, qui portent les 5 fichiers de signature sans `PERIME.md`. Elle sort donc en échec sur ce poste. Le texte voisin dit « le frère de `<FORGE_ROOT>` », alors que la commande liste les sous-dossiers de `<FORGE_ROOT>` (seq 689). | La signature exige aussi le clone suivi par le bootstrap (origine et liste des dépôts), ou chaque copie `_wt-*` porte un `PERIME.md` ; « frère » devient « sous-dossier » dans le gabarit. |

## La règle qui aurait évité le retour

RT-127 propose la classe `resolution-du-pilot-ambigue-par-copies-de-travail`, famille `heritage-produit`. Le pilot décide de sa création.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr nouveau ; « Produit-82 - Dashboard tests » est déclaré au lot 20261205a.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le relecteur tiers (Codex) a trouvé ce défaut d'environnement qu'aucun relecteur Claude n'avait relevé sur 2 passes.

## Ordre recommandé

RT-127 seul.

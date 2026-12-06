# Retours forges — Produit-82 — 20261206g

- **Contexte** : session 2142689b du 06/12/2026. Revue des intentions des utilisateurs relancée par le Trio sur la version du jour (commit b343e56), demande du porteur « Relance l'intention sur la dernière version de l'appli ».
- **Références ledger** : `forge\ledger.jsonl` seq 800
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## delegue-a-codex-et-gemini, un extrait cité n'est pas comparé au fichier

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-156 | mineur | générique | Le 06/12/2026, `agent-tiers.mjs relire --agent antigravity --json` a rendu PASS en 504 s. Pour `vues.py:3902`, Gemini cite l'extrait « Lu par l'administrateur de l'organisation et par Digit-AI », absent du fichier : la ligne réelle dit « l'administrateur de l'organisation le lit à la page Journal ». Le défaut tenait, l'extrait était recomposé. Le recompte de Claude ne porte que sur les graves et les constats d'un seul modèle : un extrait recomposé sur un défaut vu par 2 modèles passerait (seq 800). | Avec `--json` et un champ `extrait` par constat, vérifier que l'extrait figure à la ligne citée, à 2 lignes près, dans le dossier jetable, et rendre la liste des extraits introuvables dans la sortie. |

## La règle qui aurait évité le retour

RT-156 relève d'une classe à créer, `extrait-tiers-non-verifie`, famille `contrat-interface-forge`.

## Remarques restées au produit

- RT-156, parade locale : la citation a été relue dans le code avant d'entrer dans la revue `20261206a`, qui ne reprend pas l'extrait recomposé. Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.
- « Produit-82 - Revue - Intentions des utilisateurs et note de l'application » (2 versions sous `output/old/`, 1 sous `output/`) : reste au produit, parce que le gabarit en est déjà demandé au pilot par le prompt du skill Intentions (lot 20261206f, seq 794), qui le portera.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La garde des noms du lanceur a refusé 2 envois avant tout appel, la seconde fois pour un seul nom de fichier, sans afficher le nom ni le chemin.
- Les 2 relecteurs ont rendu un JSON au schéma demandé, preuves `fichier:ligne` comprises, au premier essai après la garde.

## Ordre recommandé

RT-156 seul.

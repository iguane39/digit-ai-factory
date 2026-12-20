---
destinataire: humain
---

# Synthèse Mandat — campagne ISTO 3.0, recette et publication (20/12/2026)

## 0. Synthèse d'ouverture

La recette entière du pilot a tourné de 17:50 à 18:44 : 335 recettes sur 342 sont vertes. Les 7 en défaut ne viennent pas de la campagne. 6 tiennent au dossier temporaire de la session et passent quand on les rejoue avec un dossier temporaire simple ; la 7ᵉ est une synthèse du 15/11 modifiée par une autre session. Le push du pilot reste pourtant refusé. La porte des noms bloque chacun des 26 commits du jour, parce qu'ils portent une note du 14/12 qui contient un nom de produit, inscrit à la table des pseudonymes le 19/12 par une autre session. Je n'ai pas contourné la garde : D-311 vous demande comment publier.


## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 20/12/2026, de 18:44 à 19:15, heure de Paris relevée par `date`, à la suite de la synthèse 20261220c. Session pilote Claude Opus 5.5, sans agent.

- Usage : vous choisissez la voie de publication du pilot (D-311), puis la descente chez les produits (A-2).

Demande, dans vos mots : « A1 », l'accord de pousser les commits du pilot de la journée.

## 2. Verdict en une ligne

Recette entière : 335 vertes sur 342, aucun défaut dû à la campagne ; forges poussées ; pilot non poussé, 2 refus de la porte des noms, D-311 posée.

## 3. Décisions attendues

Les bloquants, dans l'ordre :

- **Le push du pilot** est refusé par la porte des noms, sur les 26 commits du jour. Il faut votre choix sur D-311. Sans réponse, rien ne part, et l'autre poste reste sur ISTO 2.1.
- **La descente d'ISTO 3.0 chez les produits** attend une version stable publiée, donc le pilot poussé d'abord. Il faut votre lettre « A2 » après D-311. Sans elle, les produits gardent ISTO 2.1.
- **Le rescellement de la note du 14/12 et de la synthèse du 15/11**, modifiées après leur sceau (l'empreinte enregistrée quand un livrable a été jugé), attend votre geste : rejouer leur sceau, ou les remplacer par un nouvel indice daté. Sans geste, le contrôle des sceaux reste rouge sur ces 2 fichiers, sans rien bloquer d'autre.

Une seule décision vous revient : la voie de publication des commits du pilot, que la porte des noms refuse à cause d'un nom de produit resté dans une note du 14/12. Répondez par exemple « 311a ».

> **D-311 — Comment publie-t-on les commits du pilot de la campagne ISTO 3.0, que la porte des noms refuse parce que chacun porte une note du 14/12 dont un nom est entré à la table des pseudonymes le 19/12 ?**
>
> - **De quoi s'agit-il** : la note de nettoyage du dossier dev, publiée le 14/12, cite un dossier de produit vide. Une autre session a inscrit ce nom à la table des pseudonymes le 19/12, sans pseudonymiser les fichiers qui le portaient déjà. La porte juge le contenu de chaque commit envoyé : les 26 commits du jour héritent de la note et sont tous refusés (25 constats C5), même après la correction de la note au dernier commit (`185531d1`).
> - **Le problème** : contourner la garde serait un geste écrit contre une règle de publication ; réécrire l'histoire locale touche 26 commits, dont 7 fusions de lots.
> - **Pourquoi vous** : publication — les règles du projet vous réservent tout envoi qui contourne une garde, et la réécriture d'histoire est un geste à fort impact.
> - **Recommandation : (a)** — la garde reste intacte et l'histoire publiée ne porte jamais le nom ; rien n'est réécrit côté dépôt distant, puisque ces commits n'y sont pas. Le constat est inscrit au registre, sous TF-3305.
> - **Sans réponse** : (c), le pilot reste en local.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Réécrire les commits locaux | la note est pseudonymisée dans chacun des 26 commits non poussés (réécriture limitée à `origin/main..HEAD`, fusions gardées), le travail non commité des autres sessions mis de côté pendant le geste, puis le push part sous sa garde | Moyen × court | Possible : l'ancienne branche reste sous `refs/original` jusqu'au push |
| (b) Pousser une fois sans la garde | `git push --no-verify` ; le nom est déjà public dans l'histoire depuis le 14/12 (commit `14aeadf4`) | Simple × court | Impossible pour un envoi fait |
| (c) Ne pas pousser | le pilot reste en local, l'autre poste sur ISTO 2.1 | Nul | Possible |

## 4. Traité

- **La recette entière.** `oracles/self-tests.mjs --appliquer` a joué 342 recettes, de 17:50 à 18:44 : 335 vertes, 7 en défaut. Les 315 recettes vertes déclarent chacune au moins un cas rouge joué.
- **Les 7 défauts, un par un :**
  - `oracle-caracteres-controle`, `oracle-sidecars-arbre-lie`, `hook-flotte.test`, `lib-racine-parc.test`, `renommer-livrable.test` et `retirer-arbres-campagne.test` échouent sous le dossier temporaire de la session. Rejouées avec un dossier temporaire simple, elles passent toutes : 28/28, 17/17, 65/65, 10/10, 33/33 et 16/16.
  - `verifier-jugement` sur `output` signale une synthèse du 15/11 modifiée après son sceau. Elle n'est pas de ce tour ; son dernier commit est `341e182a`.
- **Le cliquet.** Les hausses sont inscrites, dont la première mesure de `premier-coup-juste.test` (29 cas), le gabarit d'étude (3 → 9) et `oracle-synthese` (495 → 510). La baisse de `relecture-intention.test` (153 → 123) est acceptée par `--appliquer` : les 30 cas retirés jugeaient les règles que D-308 (b) retire. Commit `e9f57d5f`.
- **Le premier refus de la porte des noms.** 1 constat sur la note du 14/12. J'ai pseudonymisé le nom dans la note (commit `185531d1`). La note n'a plus le contenu de son sceau : `verifier-jugement` la signale, et le remède de rescellement vous revient.
- **Le second refus.** 25 constats, un par commit du jour : la porte juge l'histoire envoyée, pas seulement le dernier état. D-311 est posée.
- **Le constat au registre.** TF-3305 : à l'inscription d'un nom dans la table, il manque la pseudonymisation des fichiers suivis qui le portent déjà.

Test du lecteur : sans objet, motif : ce livrable est la synthèse de ce tour, que vous lisez vous-même ; il n'appelle pas d'autre lecteur.

Mesuré sur : sortie de la recette entière (778 lignes), et sorties des 2 pre-push (`push-pilot.txt`, `push-pilot-2.txt`), relues à 19:10 ; périmètre 342 recettes, 26 commits non poussés.

## 5. Non traité

- **Le push du pilot** (A-1) — motif : dependance_bloc_3, il attend D-311.
- **Le rescellement de la note du 14/12 et de la synthèse du 15/11** — motif : garde_fou, `--sceller` sur un livrable déjà diffusé est un geste humain (règle 5).
- **La publication d'une version stable** (A-2) — motif : dependance_bloc_3, elle suit le push du pilot.

## 8. Prochaines actions

Ordre : D-311 d'abord, puis A-1 par la voie choisie, puis A-2.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Pousser vers son dépôt distant les commits du pilot de la journée | à lancer | neuve | auto_ia | dependance_bloc_3 : la voie dépend de D-311 | `git push` sur `main`, avec `FORGE_PUSH_GO` | si rien n'est fait : l'autre poste reste sur ISTO 2.1 |
| A-2 | Publier une version stable qui porte ISTO 3.0 aux produits | à lancer | neuve | auto_ia | garde_fou : la publication touche les 14 dépôts du parc et vous revient | `node scripts/publier-version-stable.mjs` | si rien n'est fait : les produits gardent ISTO 2.1 |

Réponse recommandée : 311a, A2

## 9. Traces

- Recette entière : `C:\Users\Sébastien\AppData\Local\Temp\claude\s\926696580679\scratchpad\isto\campagne\recette-entiere.txt`.
- Refus de la porte : `C:\Users\Sébastien\AppData\Local\Temp\claude\s\926696580679\scratchpad\isto\campagne\push-pilot.txt` et `push-pilot-2.txt`.
- Commits du tour : `e9f57d5f` (cliquet), `185531d1` (note pseudonymisée), non poussés.
- Question D-311 : réservée au registre des décisions du pilot par `scripts/reserver-decision.mjs` ; décideur : le porteur ; sans réponse à 19:15.
- Registre : TF-3305.
- Synthèse précédente : `output/04-plans/old/Digit-AI - Synthese Mandat - Campagne ISTO 3.0 - 20261220c.md`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Campagne ISTO 3.0 - 20261220d.md`.

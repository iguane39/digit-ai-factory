---
destinataire: humain
---

# Synthèse Mandat — campagne ISTO 3.0 (20/12/2026)

## 0. Synthèse d'ouverture

Vos 7 réponses sont appliquées, sauf une part du push. ISTO 3.0.0 remplace la 2.1.0 dans le référentiel, avec les 4 amendements du test, et ses retraits sont réellement retirés du code. S51 (intention et test rétro au bloc 1), S79 (ligne « Relecture d'intention » au bloc 4), la relecture de chaque consigne d'agent, la boucle de 2 passes et la cascade bloquante sont sortis. Les remplaçants sont câblés : la ligne « Usage » et la ligne « Test du lecteur » de la restitution, l'outil du test du lecteur, le gabarit d'étude 2.0.0 et la mesure du premier coup juste. L'intention du Trio est validée dans son skill. Les 2 forges sont poussées. Le pilot attend la fin de sa recette entière, qui tourne depuis 17:50, avant son push.

Livré : [Proposition - ISTO 3.0 projet de referentiel - 20261220d](output/03-etudes/Digit-AI%20-%20Proposition%20-%20ISTO%203.0%20projet%20de%20referentiel%20-%2020261220d.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Proposition - ISTO 3.0 projet de referentiel - 20261220d.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, avec forge-agents et forge-conception, le 20/12/2026, de 16:01 à 17:55, heure de Paris relevée par `date`. Session pilote Claude Opus 5.5 ; 6 agents de campagne en arbres séparés :
- lot B, la restitution, par un `constructeur` ;
- lots C (test du lecteur), D (cascade en annexe), E (gabarit d'étude), F (mesure) et G (alignement des textes), par des agents `campagne`.

- Usage : vous décidez au 19/01/2027, sur le premier coup juste mesuré, quels contrôles d'ISTO 3.0 restent ; d'ici là, chaque session produit sous la nouvelle méthode.

Demande, dans vos mots : « 309a, 310d, 308b, 305a, 306a, 307a, A1 ».

## 2. Verdict en une ligne

7 réponses consignées au registre ; ISTO 3.0.0 en service au pilot ; les recettes de chaque lot et les recettes croisées passent après fusion ; recette entière du pilot en cours, push du pilot suspendu à son verdict.

## 3. Décisions attendues

Les bloquants, dans l'ordre :

- **La recette entière du pilot** est à l'arrêt de son verdict : il suffit d'attendre sa fin, rien n'est à fournir ; si elle rend un échec, je le corrige avant tout envoi.
- **Le push du pilot** attend ce verdict vert : votre accord A1 est déjà donné ; sans verdict vert, rien ne part et l'autre poste reste sur ISTO 2.1.
- **La descente d'ISTO 3.0 chez les produits** attend une version stable publiée : il faut votre lettre « A2 » ; sans elle, les produits gardent ISTO 2.1.

Aucune décision neuve.

- D-303 : une lecture en clair d'une liste fermée de clés non secrètes d'un fichier d'environnement, posée le 18/12 à 09:15, inchangée.
- D-304 : les 2 copies anciennes du contrôle de pages HTML dans les plugins de votre compte, posée le 18/12 à 09:22, inchangée.

Leurs options ont été posées par une session dont la restitution n'est pas déposée sur ce poste : je ne les reconstruis pas de mémoire.

## 4. Traité

- **Vos réponses du 20/12**, consignées au registre par le hook du lexique :
  - « 309a » : le projet amendé 20261220d est écrit, `oracle-ecriture` PASS ;
  - « 308b » : ISTO 3.0.0 est appliqué d'un bloc, retraits compris ;
  - « 305a » : l'intention du Trio est validée, skill 1.24.0 ;
  - « 310d » : rien ne change dans le produit testé ;
  - « 306a » : l'annexe complète reste la règle jusqu'au 2027-01-16 ;
  - « 307a » : la transcription des réunions continue sous la porte du contexte écrit.

- **Le référentiel.** `references/INTENTION.md` passe en 3.0.0. Son texte suit le projet 20261220d avec ses 4 amendements : utilisateur distinct du demandeur, accord des utilisateurs d'un produit, révision de la capture à chaque décision de capacité, indicateur d'usage d'un produit en service. La loi n° 7 de `CLAUDE.md` y renvoie (noyau à 6 132 octets, `oracle-claude-md` PASS), et `references/INDEX.md` suit.
- **La restitution (lot B).** S51 et S79 sont retirées de `oracle-synthese.mjs`. S191 exige la ligne « Usage » au bloc 1. S192 exige la ligne « Test du lecteur » au bloc 4, quand le tour a écrit un livrable. Les deux avertissent. `gabarits/RESTITUTION.md` passe en 2.79.0, et le hook d'ouverture cite cette version.
  - Recettes : self-test 510/510, `hook-restitution.test` 92/92, `hooks-factory.test` 77/77.
  - Cohérence des 3 porteurs de version : PASS (RC1).
  - Sur les 276 synthèses déposées, S51 en accusait 20 et S79 23 ; plus aucune ne l'est.
- **Le test du lecteur (lot C).** `scripts/relecture-intention.mjs --preparer lecteur` rend la consigne du relecteur à l'aveugle, et `--consigner` inscrit son issue. Sont retirés : les règles de cas, `--preparer consigne`, le recalage, la boucle de 2 passes et le rappel posé à chaque appel d'agent par le hook `flotte`. La recette compte 123 PASS.
- **La cascade (lot D).** L'oracle de cascade ne juge plus que l'orphelin et la promesse non tenue, en avertissement, et admet plusieurs rattachements (self-test 23/23). R-60 avertit, et `REGLES-PROJET.md` suit. La vue `gd-cascade-produit` lit l'oracle et décrit la carte d'impact comme forme cible. Chez forge-conception : `redige-les-exigences` passe en 1.15.0 et `derive-les-vues` en 1.8.0, self-test vert, commit `f7ce3a6`.
- **L'étude (lot E).** Le gabarit d'étude passe en 2.0.0 : réponse en tête, capture en 4 pièces, usages possibles, bornes avec leur alternative, test du lecteur. E9 et E10 sortent de l'oracle d'étude ; E11 à E15 les remplacent en avertissement (self-test 9/9).
- **La mesure (lot F).** `scripts/premier-coup-juste.mjs` rend, par mois, les livrables remis et les reprises pour écart d'intention (29 PASS). La base de septembre à décembre donne :

  | Mois | Restitutions remises | Reprises | Premier coup juste |
  |---|---|---|---|
  | septembre | 173 | 2 | 98,8 % |
  | octobre | 136 | 1 | 99,3 % |
  | novembre | 105 | 6 | 94,3 % |
  | décembre | 15 | 6 | non comparable |

  Le classement est fait par mots-clés : sur 15 reprises relues à la main, 12 sont justes. La revue du 19/01/2027 est inscrite au registre sous TF-3304.
- **Les textes (lot G).** 18 textes et scripts réalignés, dont `ETAPE-MEP.md`, `ETAPES-RUN.md`, `CONTRAT-INTERFACE.md`, `AGENT-CAMPAGNE.md` et l'oracle du tableau de bord. Les récits datés sont laissés tels quels.
- **L'héritage.** `gabarits/HERITAGE.json` passe en 1.97.0 et dit ce qui change pour celui qui produit (recopie : 30 PASS).
- **Le Trio (D-305 (a)).** `CASCADE.json` 1.3.0 porte sa validation datée et tracée, et l'oracle de cascade passe I2. `SKILL.md` retire « à valider », et la version livrée est relevée. La copie installée au poste est alignée par `oracle-skills --appliquer` (PASS), avec les 2 skills de forge-conception. Commits `4b9ae9a` et `922bd55`.
- **Fusion.** Après fusion, je rejoue les recettes croisées, toutes vertes :
  - `contrat-agent-campagne` 45 PASS ;
  - `hook-lexique` 50 PASS ;
  - `relever-flotte` 21 PASS ;
  - `hook-ouverture` 128 PASS.

  La règle E1 du référentiel des règles de relecture est réancrée sur la capture d'ISTO 3.0 : son ancre avait disparu avec le gabarit d'étude 1.x.
- **Mémoire.** La note ISTO de la mémoire du projet décrit la 3.0.

Test du lecteur : sans objet, motif : le projet 20261220d reprend mot pour mot le texte de l'étude testée à l'aveugle ce jour, que vous avez décidé par D-309 (a).

Mesuré sur : sorties des recettes jouées sur main au commit `da28da60`, relues à 17:45, périmètre 6 lots, 2 forges, 23 commits du pilot en avance sur le dépôt distant.

## 5. Non traité

- **La recette entière du pilot** — motif : dependance_externe, elle tourne depuis 17:50 (environ 110 min mesurées le 12/11) ; son verdict décide du push du pilot.
- **Le push du pilot** (A-1, accordé) — motif : dependance_externe, il part après une recette verte ; une recette rouge sera corrigée d'abord.
- **La descente chez les produits** — motif : decision, les produits lisent la version stable ; ISTO 3.0 ne les atteint qu'à la publication d'une version stable, action A-2.
- **Les recettes `--annexe` du Trio** (TF-3253) — motif : hors_perimetre, elles échouent sur le chemin court du dossier temporaire du poste, avant comme après ce changement de texte.

## 6. Écarts à la lettre

- Le lot B porte la raison de son affectation à Opus : `oracle-synthese.mjs` fait 9482 lignes (compté par `wc -l` à 17:58) et se lie au hook, au gabarit des produits et à 4 suites de tests. Les autres lots tournent sous Sonnet, qui signe leurs commits.
- J'ai arrêté les recettes entières lancées par chaque lot, pour n'en jouer qu'une après la fusion : 5 recettes de 110 min en parallèle auraient coûté plus que leur gain.

## 8. Prochaines actions

Ordre : A-1 dès que la recette est verte, puis A-2, qui fait descendre la méthode chez les produits.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Pousser vers son dépôt distant les commits du pilot de la journée | en cours (recette entière `oracles/self-tests.mjs`) | neuve | auto_ia | dependance_externe : la recette entière doit rendre son verdict d'abord | `git push` sur `main`, avec `FORGE_PUSH_GO` | si rien n'est fait : l'autre poste reste sur ISTO 2.1 |
| A-2 | Publier une version stable qui porte ISTO 3.0 aux produits | à lancer | neuve | auto_ia | garde_fou : la publication touche les 14 dépôts du parc et vous revient | `node scripts/publier-version-stable.mjs` | si rien n'est fait : les produits gardent ISTO 2.1 et la ligne « Relecture d'intention » |

Réponse recommandée : A2

## 9. Traces

- Référentiel : `references/INTENTION.md` 3.0.0 ; projet `output/03-etudes/Digit-AI - Proposition - ISTO 3.0 projet de referentiel - 20261220d.md`.
- Pilot : commits `4a27f743` à `da28da60` sur `main`, non poussés ; fusions des lots `efa10b76` (C), `5e32a17f` (D), `8594e030` (F), `6cfe1893` (E), `20a1e94a` (G) et `75ac2233` (B).
- forge-agents : `4b9ae9a`, `922bd55`, poussés ; forge-conception : `f7ce3a6`, poussé.
- Registre : réponses D-305 à D-310 du 20/12 à 16:01 ; TF-3304, revue au 19/01/2027.
- Consigne commune de la campagne et journaux d'avancement : `C:\Users\Sébastien\AppData\Local\Temp\claude\s\926696580679\scratchpad\isto\campagne\`.
- Recette entière : sortie `C:\Users\Sébastien\AppData\Local\Temp\claude\s\926696580679\scratchpad\isto\campagne\recette-entiere.txt`.
- Synthèse : `output/04-plans/old/Digit-AI - Synthese Mandat - Campagne ISTO 3.0 - 20261220c.md`.

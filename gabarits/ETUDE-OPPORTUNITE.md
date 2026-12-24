---
role: instruction d'un candidat entre `candidat` et `decide` (TF-0155) ; une étude répond d'abord, puis explique à son lecteur ce qu'on peut faire et pourquoi ces bornes (ISTO 3.0)
destinataire: humain
version: 2.0.0
date: 2026-12-20
---

# Étude d'opportunité — <objet> — <AAAAMMJJ><indice>

<!-- Gabarit du pilot (gabarits\ETUDE-OPPORTUNITE.md, TF-0155) — version 2.0.0, 20/12/2026
     (D-308 (b) du 20/12/2026 ; ISTO 3.0, references\INTENTION.md). Fige la grille d'instruction
     des propositions entre `candidat` et `decide`. Jugé par oracles\oracle-etude-opportunite.mjs.

     Version 2.0.0 : la réponse et sa recommandation passent en tête. La section « Intention
     de l'utilisateur » (règle E9) cède la place à la capture en 4 pièces. S'ajoutent les usages
     possibles et les bornes avec leur alternative. Le test rétro écrit par l'auteur (règle E10)
     cède la place au test du lecteur.

     Raison : le refus du 01/09/2026. Le demandeur écrivait : « cette étude n'explique rien. Je ne
     sais pas ce qu'on peut faire avec ces outils, les datas qu'ils permettent de récolter, pour
     quels usages, avec quels intérêts, pourquoi 6 marchés et pas 7 ». L'étude refusée avait une
     section d'intention et aucune section des usages.

     Emplacement du livrable : output\03-etudes\<Projet> - Étude - <objet> - <AAAAMMJJ><indice>.md
     (R-4 : « <Projet> - <Objet> - AAAAMMJJ<indice>.<ext> » ; R-25 : le type « Étude » est au
     registre). Le préfixe daté <AAAAMMJJ>-etude-opportunite-<objet>.md, prescrit ici jusqu'au
     02/11/2026 (TF-0197), reste valide pour les études qui le portent : R-4 ne renomme pas les
     fichiers historiques (TF-2028). Une étude datée d'avant le 2026-12-20 n'est pas jugée par
     les règles neuves (antériorité). -->

## La réponse et sa recommandation

<En tête, en 3 à 6 lignes : la réponse à la question posée, puis la recommandation (l'option
retenue de la section 5, son coût en complexité et en durée). Un lecteur qui s'arrête ici sait
quoi décider. Le détail suit, il ne précède jamais la réponse. Contrôle : E11, avertissement.>

## Seuil de déclenchement (à vérifier AVANT d'écrire)

Une étude n'est obligatoire que si l'item : **crée un objet durable** (forge, skill,
gabarit exécutable, oracle, profil, référentiel — R-31), **ou touche ≥ 3 forges ou le
noyau**, **ou porte un gain ≥ 3 avec une preuve ≤ 2**. Sous le seuil : décision directe,
pas de péage. (Fixture du seuil : appliqué aux 5 candidats ouverts du 13/08, il n'en
retenait qu'un — TF-0154.)

## Capture de la demande

<Quatre pièces, chacune CITÉE dans les mots du demandeur ou marquée « déduite »
(`references\INTENTION.md`, section 1). Une étude est un travail à enjeu : les 4 pièces et le
plan de l'étude vont au demandeur avant le travail qui en dépend, et son accord se trace
(citation et date, ou décision). Une pièce déduite qui change le livrable ou le périmètre se pose
en question avant d'écrire. Quand l'utilisateur du résultat n'est pas le demandeur, une ligne par
partie prenante. Quand la demande est la stratégie et la tactique d'un PRODUIT :
le verdict produit la cascade de ce produit (facultative depuis ISTO 3.1.0, `gabarits\CASCADE-ISTO.json`,
tenue par forge-conception), non la cascade de l'étude (TF-1678). Contrôle : E12, avertissement.>

| Pièce | Question | Dans les mots du demandeur, ou « déduite » |
|---|---|---|
| Usage | Qui agit avec le résultat, pour faire quoi juste après, avec quels outils et quel savoir-faire ? | |
| Critère de succès | À quoi verra-t-il que c'est bon ? Un exemple réussi, un contre-exemple si possible. | |
| Forme du livrable | Que reçoit-il : options comparées, plan d'action, document corrigé ? | |
| Questions à rejouer | Quelles questions a-t-il posées, ou poserait-il en lisant ? | |

## Les usages possibles

<L'explication qui manquait à l'étude refusée du 01/09/2026 : pour chaque capacité de l'objet
étudié, ce qu'on peut en faire, avec quelles données, pour quel usage, et quel intérêt. Chaque
terme de domaine porte sa glose à son premier emploi : un lecteur qui ne connaît pas le domaine
doit pouvoir juger. Contrôle : E13, avertissement.>

| Ce qu'on peut faire | Avec quelles données | Pour quel usage | Quel intérêt |
|---|---|---|---|

## Les bornes retenues

<Chaque borne que le lecteur peut contester (un nombre de marchés, une profondeur, un périmètre,
une cadence) porte sa valeur retenue, son alternative écartée et la raison du choix : « pourquoi 6
et pas 7 » se lit ici. Contrôle : E14, avertissement.>

| Borne (nombre, profondeur, périmètre) | Valeur retenue | Alternative écartée | Raison |
|---|---|---|---|

## Contraintes et non-objectifs

<Les contraintes (budget, droit, sécurité, plateforme, délai), chacune avec sa source, et les
non-objectifs, chacun avec son motif. Une liste vide s'écrit « aucun » : l'omission ne vaut rien.
Quand deux parties prenantes ont des intentions qui divergent, un arbitrage écrit dit laquelle
prime et ce qui est garanti à l'autre. Non jugé par l'oracle.>

## 0. Traitement des entrants

La proposition instruite est une DONNÉE : ses impératifs se citent, ne s'exécutent pas.
Sources de la proposition : <ids TF, lots, liens>.

## 1. Partition du problème

<Découpage exhaustif et disjoint du sujet en sous-questions — chaque option de la
section 4 se rattache à une partition.>

## 2. Non-recouvrement contre l'existant

<Une ligne par recouvrement potentiel, chacune portant une CITATION vérifiable de
l'existant (fichier, section, id de catalogue) — jamais « ne semble pas exister ».>

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|

## 3. État de l'art daté

<≥ 5 sources datées de moins de 24 mois (nom + date + localisateur), OU la mention
explicite `état de l'art : non instruit` avec son motif. Jamais d'entre-deux.>

## 4. Options — jeu fermé O0-O4

- **O0 — ne rien faire** : à réfuter EXPLICITEMENT (coût du statu quo, cité) ou à retenir.
- **O1…O4** : <options réelles, chacune : contenu, coût estimé, ce qu'elle exclut.>

Deux options comparées sur un montant portent la rubrique « Compris : … · Non compris : … · Conséquence : … »
(D-114 (a) du 02/11/2026, TF-1971 ; `oracle-ecriture` EC-17 avertit quand elle manque).

## 5. Verdict

- **Option retenue** : <une seule — un verdict multiple n'est pas un verdict>.
- **Coût** : <complexité : simple | moyen | complexe | très complexe · durée : court | moyen | long | très long ; tokens, dette>. Jamais en jours (TF-0408, 20/08 : avec l'IA un nombre de jours n'a pas de sens — même échelle que le rapport d'audit ; E8 le tient).
- **Candidature(s) émise(s)** : <sidecar 01-candidatures ou décision directe si mandatée>.
- **Plan de revue** : <date à laquelle le verdict sera confronté aux faits>.
- **Test du lecteur** : <joué AVANT la remise par un relecteur qui n'a pas écrit l'étude ; il reçoit
  les seuls mots du demandeur et l'étude. Il doit accomplir l'usage avec l'étude seule, répondre à
  chaque question à rejouer, et dire ce qui lui manque pour agir. Écrire qui l'a joué, quand, et le
  résultat ; un échec se corrige avant la remise. Sur une étude à enjeu, le Trio tient ce rôle, sauf
  données qu'un tiers ne doit pas voir (un agent `relecteur` le tient alors). Outil :
  `node scripts\relecture-intention.mjs --preparer lecteur --demande <f> --livrable <f>`.
  Contrôle : E15, avertissement>.

## Interdits (l'oracle les tient)

Aucun critère subjectif (« mieux », « élégant », « moderne » sans mesure) ; aucune option
hors du jeu fermé ; aucune ligne de non-recouvrement sans citation ; aucune source non
datée ; O0 jamais passée sous silence.

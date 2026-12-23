---
destinataire: humain
---

# Synthèse Mandat — Actions 1 à 10 du SWOT de la Factory (23/12/2026)

## 0. Synthèse d'ouverture

Les 10 actions sont exécutées et enregistrées : 6 sont closes sur leur preuve, 3 attendent une preuve datée, et l'étude de la revue de soi attend votre décision 324. Le capteur né de l'action 9 a montré une mesure fausse du diagnostic du matin : après un tour, la session attend votre message 9,8 minutes en médiane, et non 45. Le diagnostic est réédité à l'indice e ; ce qui pèse est l'attente d'une décision, 82 minutes. L'œil critique de la semaine a donné 4 modifications, faites, et la décision 325. Vous répondez par les sélecteurs de la dernière ligne.

Livré :
- [Étude de la revue de soi hebdomadaire](output/03-etudes/Digit-AI%20-%20Étude%20-%20Revue%20de%20soi%20hebdomadaire%20de%20la%20Factory%20-%2020261223d.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Revue de soi hebdomadaire de la Factory - 20261223d.md)
- [Page de l'étude de la revue de soi](output/03-etudes/Digit-AI%20-%20Étude%20-%20Revue%20de%20soi%20hebdomadaire%20de%20la%20Factory%20-%2020261223d.html) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Revue de soi hebdomadaire de la Factory - 20261223d.html)
- [Diagnostic SWOT Actions de la Factory, indice e](output/03-etudes/Digit-AI%20-%20Diagnostic%20-%20SWOT%20Actions%20de%20la%20Factory%20-%2020261223e.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Diagnostic - SWOT Actions de la Factory - 20261223e.md)
- [Page du diagnostic, indice e](output/03-etudes/Digit-AI%20-%20Diagnostic%20-%20SWOT%20Actions%20de%20la%20Factory%20-%2020261223e.html) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Diagnostic - SWOT Actions de la Factory - 20261223e.html)
- [Revue de lecture des pages](output/03-etudes/REVUE.md) (C:\dev\digit-ai-factory\output\03-etudes\REVUE.md)

## 1. En-tête d'identification

Mandat d'exécution, mené au pilot `digit-ai-factory` et dans `digit-ai-forge-agents`, le 23/12/2026, de 15:04 à 21:20, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 23 agents : 11 lots de campagne (7 agents de campagne, 3 rédacteurs, 1 constructeur), 8 agents d'analyse de l'œil critique, 2 relecteurs et 2 agents tiers du Trio (Claude, Codex et Gemini réunis sur une même demande).

Demande, dans vos mots : « exécute les actions 1 à 10. », soit les actions A-1 à A-10 de la restitution du diagnostic remise le matin.

Usage (déduit) : vous recevez les 10 actions mises en œuvre et enregistrées, puis vous décidez des suites, dont le mécanisme de revue de soi.

Accord tracé : votre ordre vaut accord ; les 10 actions et leur preuve de fin sont celles du diagnostic.

## 2. Verdict en une ligne

10 actions exécutées : 6 closes sur leur preuve, 3 en attente d'une preuve datée, 1 étude remise ; recette entière du pilot sur la branche réunie : 348 recettes vertes sur 351, puis 4 des 5 défauts fermés et rejoués seuls.

## 3. Décisions attendues de l'humain

Les 5 bloquants qui retiennent la suite :

- La création du script de la revue de soi attend votre réponse à la décision 324 ; sans réponse, rien n'est créé.
- Les 3 corrections du contrôle de fin de tour attendent votre réponse à la décision 325 ; sans réponse, il refuse comme aujourd'hui.
- La lecture en clair d'une clé non secrète et le retrait des copies anciennes de votre compte attendent vos réponses aux décisions 303 et 304, posées le 18/12.
- Le réglage par défaut du Trio attend votre réponse à la décision 323, posée ce jour par une autre session ; sans réponse, le Trio complet reste la voie par défaut.
- Les 15 autres actions du diagnostic attendent votre choix, par leur identifiant ; sans réponse, elles restent en candidat.

Ce tour pose 2 décisions nouvelles, 324 et 325. Les décisions 303 et 304 sont reposées en entier depuis leur fiche du registre des travaux, et la décision 323 depuis la synthèse de la session qui l'a posée ce jour. La décision 304 change : sa première option faisait entrer la charte Client-A 1.3.0 dans votre compte, un geste que vous aviez retiré le 16/12/2026 par « retire A5 » ; ses options ne font plus rien entrer dans le compte. Répondez par exemple « 324c, 325b, 323a, 303a, 304a ».

Chaque tableau d'options se lit ligne par ligne : l'option, ce qui se passe si vous la retenez, son coût et son retour arrière. La ligne « Sans réponse » dit ce qui s'applique d'ici là.

> **D-324 — Quelle suite donnez-vous à l'étude « Revue de soi hebdomadaire de la Factory » : ne rien créer, un relevé hebdomadaire seul, ou le relevé avec des candidats inscrits au registre par des règles écrites ?**
>
> - **De quoi s'agit-il** : un script à créer au pilot, `scripts/revue-de-soi.mjs`, que l'étude d'opportunité remise ce jour instruit. Il joue chaque lundi les capteurs existants et, selon l'option, inscrit des candidats au registre `todo/TODO.jsonl` sans votre demande.
> - **Le problème** : sur 30 jours, 12 sujets du registre sur 538 naissent d'un mécanisme par lequel la Factory s'observe, soit 2,2 %. Aucun de ses 15 mécanismes d'observation n'écrit un sujet sans votre demande. Un script qui en écrit est un objet durable, et il change la façon dont un sujet entre au registre.
> - **Pourquoi vous** : arbitrage entre les options d'une étude, et doctrine : le registre recevrait des candidats que personne n'a demandés.
> - **Recommandation : (c)** — c'est le premier temps de l'option que l'étude retient. Il n'appelle aucun modèle, plafonne à 5 candidats par revue et s'arrête si moins de 1 candidat tranché sur 2 est retenu. Source consultée : [l'étude de la revue de soi](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Revue%20de%20soi%20hebdomadaire%20de%20la%20Factory%20-%2020261223d.md), sections 4 à 6, et son test du lecteur, réussi pour 4 lecteurs.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Ne rien créer | La Factory garde ses 15 mécanismes ; aucun n'inscrit un sujet sans demande | Nul | Possible : choisir une autre option plus tard |
| (b) Un relevé hebdomadaire seul | Le script joue les capteurs chaque lundi et rend un relevé daté, comparé à la semaine d'avant ; il n'écrit rien au registre | Un script et sa recette, aucun appel de modèle | Possible : supprimer le script et sa ligne d'ouverture |
| (c) Le relevé et des candidats par règles écrites | Le script inscrit aussi 5 candidats au plus par revue, chacun avec sa fiche de décision ; 4 revues d'essai, puis 1 tour de modèle joué à la main ; la planification d'un tour de modèle chaque lundi se décide à part, le 22/02/2027 | Aucun appel de modèle pour le script ; 1,9 million de jetons estimés pour le tour d'essai | Possible : écarter les candidats et retirer l'écriture du script |

> **Sans réponse** : (a), rien n'est créé et le sujet de la revue de soi reste en attente.

> **D-325 — Le contrôle de fin de tour doit-il cesser de refuser dans 3 cas mesurés du 16 au 22/12/2026 : un texte demandé dans un bloc de code compté dans les 250 mots, une écriture de mémoire ou un enregistrement du seul registre comptés comme un tour de travail, et des titres de bloc en gras ?**
>
> - **De quoi s'agit-il** : le contrôle qui juge chaque fin de tour, `oracles/hook-restitution.mjs`, et son juge de forme `oracles/oracle-synthese.mjs`.
> - **Le problème** : sur 53 refus relevés en 7 jours dans 62 sessions, 9 viennent de 3 causes qui ne changent aucun livrable. Le plafond de 250 mots compte un texte que vous aviez demandé dans un bloc de code : 3 refus. Une écriture de mémoire, un enregistrement du seul registre ou une fusion locale exigent une restitution complète : 3 refus. Un brouillon dont les titres de bloc sont en gras est refusé : 3 refus. Chaque refus affiche la réponse 2 fois.
> - **Pourquoi vous** : doctrine, ces règles appliquent votre décision du 29/10/2026 sur la réponse courte et celle du 16/12/2026 sur les refus sans écriture.
> - **Résultat de l'analyse** : 9 refus sur 53 dans ces 3 cas, soit 17 %. Les refus sans décision posée relèvent déjà de votre réponse du 16/12, qui descend encore chez les produits.
> - **Raisons de la proposition** : chaque cas est revenu 3 fois en 7 jours ; un rappel écrit ne suffit plus, la barrière est le contrôle lui-même.
> - **Périmètre impacté** : le pilot, puis les produits qui héritent du contrôle par le canal stable.
> - **Objectifs** : ne plus refuser un tour qui n'a écrit aucun livrable, sans retirer une exigence à un tour qui en a écrit un.
> - **Impacts** : 3 règles du juge changent ; ses fixtures se rejouent dans les 2 sens avant la mise en service.
> - **Améliorations attendues** : les refus du contrôle de fin de tour passent de 53 à 44 par semaine au plus, à demandes égales (154 cette semaine).
> - **Recommandation : (b)** — scellée avant l'affichage. Les 3 causes sont mécaniques et se corrigent sans toucher au fond d'une restitution. Source consultée : la fiche de décision du sujet lié, dans [le registre des travaux](todo/TODO.jsonl), et les extraits de 62 sessions du 16 au 22/12/2026, analysés par l'œil critique du 23/12/2026.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Ne rien changer | Le contrôle refuse comme aujourd'hui dans les 3 cas | Nul ; 9 refus par semaine au rythme mesuré | Possible : choisir l'autre option plus tard |
| (b) Corriger les 3 cas | Le plafond de 250 mots ne compte plus le texte d'un bloc de code ; une écriture de mémoire, un enregistrement du seul registre ou une fusion locale ne font plus un tour de travail ; un titre de bloc en gras est accepté | Une campagne d'un agent sur le juge, fixtures rejouées | Possible : revenir aux 3 règles par un enregistrement inverse |

> **Sans réponse** : (a), le contrôle ne change pas.

> **D-323 — Après le premier passage du banc, quelle voie par défaut gardez-vous pour une relecture du Trio : Claude, Codex et Gemini, ou Claude et un seul tiers ?**
>
> - **De quoi s'agit-il** : le réglage par défaut du skill `delegue-a-codex-et-gemini`, qui lance aujourd'hui Codex et Gemini ensemble à chaque relecture. L'étude du 22/12 avait posé la règle : le Trio complet reste la voie par défaut s'il retrouve au moins 10 points de rappel de plus que Claude et un seul tiers.
> - **Le problème** : la règle, appliquée telle quelle, dit « un seul tiers suffit » : l'écart est de -1,7 point, et Claude avec Gemini fait le meilleur score. Mais le banc plafonne à 93,3 % pour Claude seul, et les attelages tiennent dans 2 défauts d'écart sur un seul tirage.
> - **Pourquoi vous** : arbitrage, c'est vous qui avez défini le Trio comme Claude, Gemini et Codex ensemble, et la règle de décision vient d'une étude que vous avez validée.
> - **Recommandation : (a)** — un banc saturé ne départage pas des attelages à 1 défaut près ; le durcir coûte peu et rend la décision suivante solide. Source consultée : [la note de résultats](output/03-etudes/Digit-AI%20-%20Note%20-%20Premier%20passage%20du%20banc%20du%20Trio%20-%2020261223c.md), sections « Les chiffres par attelage » et « Les limites de cette mesure ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Durcir le banc, puis rejouer avant de décider | Le Trio complet reste la voie par défaut. Le corpus reçoit des défauts plus fins, le banc se rejoue sur 2 tirages, et la décision se reprend sur ces chiffres | Moyen × moyen ; repère mesuré : ce premier passage a pris 20 agents Claude et 85 minutes de tirages sur vos abonnements, 2 tirages par cas en demandent environ le double | Possible : le corpus actuel reste dans le skill, sous `references/banc/` de `digit-ai-forge-agents` |
| (b) Passer à Claude et Gemini par défaut dès maintenant | Une relecture ne lance plus que Gemini ; Codex reste disponible sur demande. Les relectures durent autant, avec moins de faux constats à écarter | Simple × court | Possible : un réglage du skill |
| (c) Garder le Trio complet, sans rejouer | Rien ne change ; l'effort des relecteurs et leurs angles, que le lot 3 doit régler, se décident sans mesure plus fine | Nul | Possible : choisir une autre option plus tard |

> **Sans réponse** : (c), le Trio complet reste la voie par défaut et le banc reste tel quel.

> **D-303 — Ouvre-t-on une voie de lecture en clair pour une liste fermée de clés non secrètes d'un fichier d'environnement (comme NODE_PATH), que la garde des fichiers d'environnement refuse aujourd'hui ?**
>
> - **De quoi s'agit-il** : la garde qui refuse toute lecture d'un fichier d'environnement, et son outil de lecture masquée `scripts/env-masque.mjs`, qui ne rend que les noms des clés.
> - **Le problème** : une clé sans secret, un chemin comme NODE_PATH, n'a aucune voie de lecture. Chez Produit-81, le 17/12, la session l'a devinée depuis le fichier d'exemple. Ouvrir une voie crée la première exception à une garde qui n'en a aucune.
> - **Pourquoi vous** : doctrine, c'est l'assouplissement d'une garde de sécurité que vous avez décidée.
> - **Recommandation : (a)** — une liste fermée, écrite et datée au pilot, ne laisse passer que des clés sans secret par nature. Source consultée : la fiche de décision du sujet lié, dans [le registre des travaux](todo/TODO.jsonl), et [le lot du 17/12](input/00-retours/Produit-81%20-%20RETOURS%20-%2020261217b.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Liste fermée de clés lisibles en clair | L'outil rend la valeur des seules clés d'une liste écrite au pilot (NODE_PATH, PATH, PORT, NODE_ENV, LOG_LEVEL) et refuse toute autre clé ; la garde ne change pas | Non chiffré par la fiche | Possible : la liste se vide |
| (b) Garder la garde fermée | Aucune valeur ne se lit ; une session qui a besoin d'une clé non secrète la lit dans le fichier d'exemple ou la demande | Nul | Possible : choisir l'autre option plus tard |

> **Sans réponse** : (b), la garde reste fermée.

> **D-304 — Que fait-on des 2 copies anciennes du contrôle de pages HTML (client-a-page-html et digit-ai-page-html 1.1.0) qui vivent dans les plugins synchronisés de votre compte claude.ai et rendent PASS des pages que le socle refuse ?**
>
> - **De quoi s'agit-il** : les skills importés à la main dans votre compte claude.ai, que chaque session reçoit en plus de ceux des forges : `digit-ai-page-html` 1.1.0 et la charte du client Client-A, restée à une version passée.
> - **Le problème** : chez Produit-81, le 17/12, le contrôle de ces copies a rendu PASS sur 4 pages que le socle des forges refuse, avec 20 échecs bloquants sur la seule page d'accueil. Le 23/12, au pilot, l'appel du skill a encore chargé la copie 1.1.0. Une session ne sait pas laquelle des 2 versions elle appelle.
> - **Pourquoi vous** : irreversible, ces skills vivent dans votre compte, et les retirer est un geste que vous seul pouvez faire.
> - **Recommandation : (a)** — les versions des forges sont à jour et jugées ; les copies du compte ne le sont plus. Source consultée : la fiche de décision du sujet lié, reformulée ce jour dans [le registre des travaux](todo/TODO.jsonl), et [le lot du 17/12](input/00-retours/Produit-81%20-%20RETOURS%20-%2020261217f.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Retirer du compte les 2 skills de page et la charte Client-A passée, sans rien y importer | Les sessions n'ont plus que les versions des forges ; la charte Client-A 1.3.0 reste dans le canal confidentiel, hors du compte | Non chiffré par la fiche | Non dit par la fiche |
| (b) Retirer les 2 skills de page seulement | `digit-ai-page-html` et `digit-ai-fiches-html` quittent le compte ; la charte Client-A passée y reste et peut encore rendre PASS une page que le socle refuse | Non chiffré par la fiche | Non dit par la fiche |
| (c) Ne rien changer | Les 2 versions coexistent, et une session peut encore juger une page avec le contrôle de 155 lignes | Nul | Possible : choisir une autre option plus tard |

> **Sans réponse** : (c), les 2 versions coexistent.

## 4. Traité — avec sa preuve

Ce tour a mis en œuvre les 10 actions par une campagne de 11 lots, réédité le diagnostic, tenu l'œil critique de la semaine, puis réuni et enregistré le tout.

**Les 10 actions**

- Action 1, lecture en flux des transcriptions : close. Les 3 capteurs lisent une transcription ligne à ligne et nomment tout fichier non lu.
  - preuve : sur un fichier de 560 Mio, 2 capteurs passent de exit 1 à exit 0 et le 3e compte 1 refus au lieu de 0 ; recettes rejouées par la session, 7, 23, 12 et 10 PASS ; commit `dded7576`.
- Action 2, recette hébergée dite à l'ouverture : close. L'ouverture du pilot lit le dernier verdict de la recette hébergée et inscrit un candidat à 3 échecs de suite.
  - preuve : 18 cas de recette, dont la naissance du candidat sur un échec simulé ; recette entière du hook d'ouverture à 152 PASS, 0 FAIL ; lecture réelle de 18:28 : 99 échecs sur 100 exécutions lues ; commits `eed3d2b1` et `15c2d05b`.
- Action 3, œil critique hebdomadaire : en cours, 1 exécution tenue sur 4. Elle a coûté 1 115 860 jetons pour ses 8 agents d'analyse ; l'ouverture du pilot dit désormais à la session de la relancer après 7 jours.
  - preuve : repère du poste avancé au 23/12/2026 ; 2 cas de recette du rappel, rouges sur le code d'avant, verts après.
- Action 4, revues des 2 référentiels de plateforme : close. 12 et 8 faits de plateforme sont mis à jour, et `verifie_le` vaut le 23/12/2026.
  - preuve : 4 faits sur 4 recontrôlés par la session sur 3 pages de la documentation de Claude Code ; contrôle d'écriture et contrôle Markdown à PASS sur les 2 fichiers ; commit `67a59244`.
- Action 5, refus sans écriture par produit : en cours. Du 17/12 au 23/12, 62 refus dont 18 sans écriture ; 13 datent d'avant la bascule du canal stable du 18/12, qui ne portait pas encore votre règle du 16/12, et 4 des 5 autres viennent d'un produit au lanceur divergent.
  - preuve : relevé par produit de `scripts/mesurer-refus-fin-de-tour.mjs`, rejoué par la session à 19:46 sur 1 912 transcriptions, 0 sautée ; recette à 10 PASS, commit `56461d77` ; la preuve de fin, 0 refus sans écriture sur 7 jours, se lit le 30/12/2026.
- Action 6, essai nocturne de la porte de version stable : en cours. La tâche planifiée du poste est posée pour 03:00 ; l'ouverture du pilot dira le dernier essai et ne vous appellera que sur un essai vert.
  - preuve : le planificateur relit la tâche `DigitAI-EssaiNocturneVersionStable`, posée à 21:14, prochaine exécution le 24/12/2026 à 03:00, commande et arguments conformes ; recettes du lanceur et de l'installateur à 10 et 8 PASS, 16 cas pour les lignes d'ouverture ; commits `94fc5b89` et `779ced23` ; la preuve de fin, 7 essais datés, se lit le 31/12/2026.
- Action 7, outils attendus et absents du poste : close. L'ouverture nomme les 5 outils : `jq`, `semgrep`, `zap`, `osv-scanner` et `conftest`.
  - preuve : relevé réel rejoué par la session en 27,3 ms ; recette de la table à 55 sur 55, recette entière de `bootstrap` à 56 sur 56 ; commits `8ef38292` et `0c81e520`.
- Action 8, preuve propre des 13 forges : close. Un script du pilot monte les 13 forges au commit publié, joue leur preuve et date chaque verdict.
  - preuve : 13 verdicts datés au journal du poste, soit 9 PASS, 3 FAIL et 1 délai dépassé ; recette à 26 PASS ; commits `99f96e8b` et `9697616d`.
- Action 9, capteur des usages : close. `scripts/relever-usages.mjs` rend 11 usages et la durée d'une demande jusqu'au résultat accepté : 9,4 minutes en médiane sur 1 032 demandes.
  - preuve : recette à 34 PASS, rejouée par la session ; mêmes 1 075 tours et 293 sessions que le relevé du matin ; commit `b8766a18`.
- Action 10, étude de la revue de soi : remise. Elle retient un script par règles écrites, puis à part un tour de modèle hebdomadaire.
  - preuve : contrôle des études à 13 PASS, contrôle d'écriture PASS, contrôle Markdown PASS ; test du lecteur : réussi pour 4 lecteurs en 2 passages, consigné sous `RI-20261223-04`.

**Le diagnostic réédité**

- Mesure fausse trouvée par le capteur de l'action 9, puis confirmée à la source : le relevé du matin comptait l'attente depuis la fin du tour d'avant.
  - preuve : rejeu du relevé avec 1 ligne changée, sur la même fenêtre : attente médiane de 9,8 minutes sur 723 attentes, au lieu de 45 sur 477 ; le capteur versionné rend les mêmes valeurs.
- Diagnostic réédité à l'indice e : 9 textes changés, dont la faiblesse sur l'attente, l'action sur la réponse à distance, le tableau « 100 fois » et la mesure de l'attente ; l'indice a est rangé dans `old`.
  - preuve : contrôle du SWOT croisé PASS, contrôle Markdown PASS, contrôle d'écriture PASS ; page : `check_html.py`, rendu aux 7 largeurs, filtres et complétude à PASS, joués après sa dernière écriture ; critique d'implémentation (`run-oracles-design`) : PASS, 10 oracles, à 21:13 ; commit `341725d5`.

**L'étude**

- Test du lecteur tenu 2 fois, par des lecteurs qui n'ont pas écrit l'étude : un agent relecteur, Codex et Gemini avant les reprises, puis un relecteur neuf après.
  - preuve : verdict « réussi » pour les 4 ; leurs 25 remarques sont reprises dans l'étude, qui nomme la décision du jour et pose 6 conditions à son second temps.
- Page de l'étude produite par le générateur du pilot, à l'indice d.
  - preuve : `check_html.py` PASS, complétude PASS à 104,4 % ; critique d'implémentation (`run-oracles-design`) : PASS, 10 oracles, à 21:13 ; le lanceur rend 12 PASS, 1 SKIP et 1 échec, celui des filtres de tableau, laissé tel quel et inscrit au registre.

**L'œil critique de la semaine**

- Période du 16 au 22/12/2026 : 62 sessions, 190 messages humains et 53 refus du contrôle de fin de tour.
  - preuve : extraction pseudonymisée de `oeil-critique`, 8 agents d'analyse, 1 115 860 jetons.
- Indicateurs comparés à l'exécution du 16/12 : reprises de 43 à 21, consignes répétées de 19 à 0, messages hors demande de 163 à 15, refus de 89 à 53 ; la durée médiane d'un tour monte de 3,4 à 7,7 minutes.
  - preuve : repère du poste tenu par le skill, sous `todo/`.
- Les 7 modifications automatiques du 16/12 sont jugées « obtenu ».
  - preuve : recettes rejouées à 301, 12, 122 et 990 PASS, et lecture des extraits de la période.
- 4 modifications automatiques listées et faites : la gravité d'un constat du Trio, la lecture d'une balise HTML, les durées de hook aberrantes et le masque d'un code de connexion à usage unique.
  - preuve : chacune rouge sur le code d'avant et verte après : 9 cas sur 25 en écart puis 0 ; recette à 27 sur 27 contre 26 ; total des hooks listés de 54 797 096 à 15 344 789 ms ; 9 codes masqués sur 9 contre 0 ; recette entière de `quality-oracles` à 1 066 PASS.
- Revue des agents : 366 agents publiés, 7 pistes dérivées, 6 déjà au registre et 1 versée en candidat.
  - preuve : `agents.mjs pistes`, joué avec le relevé de flotte que l'action 1 a réparé ; la piste versée, TF-3409, dit que 154 agents sans type nommé sur 179 durent 17 minutes ou plus.
- Fiche de la décision 304 reformulée ; un défaut de la capture d'intention signalé à la session qui la construit, et repris par elle le jour même.
  - preuve : `todo/journaliser.mjs` exit 0 ; commit `25534cff` de cette autre session, recette à 37 PASS.

**La réunion et l'enregistrement**

- Capture d'intention du tour enregistrée avant sa première écriture.
  - preuve : capture `C-a1fe9a04-1`, dite « à l'heure » par `node scripts/capture.mjs --tours`.
- Les 11 lots sont réunis sur une branche d'intégration, avec la branche principale réunie 3 fois.
  - preuve : recette entière du pilot sur la branche réunie : 351 recettes jouées en 104 minutes, 348 vertes ; 3 en défaut et 2 sans cas rouge lisible. 4 de ces 5 défauts sont fermés et rejoués seuls ; le dernier, la page du registre, était rouge de la même façon avant la campagne.
- Les 2 skills modifiés sont propagés à leurs copies installées du poste.
  - preuve : `oracle-skills.mjs --appliquer`, 8 fichiers remis à niveau ; le contrôle du parc réel rend PASS ensuite.
- Enregistrements publiés au pilot et dans `digit-ai-forge-agents`.
  - preuve : pilot, commit `1d74db0d`, 39 commits envoyés à 21:20, puis 0 commit d'avance et 0 de retard ; `digit-ai-forge-agents`, commit `dc00b69`, 0 commit d'avance et 0 de retard après l'envoi de 18:58.
- Registre : 6 sujets clos, 4 sujets en attente et 15 candidats inscrits.
  - preuve : `todo/journaliser.mjs` exit 0 aux écritures, contrôle du registre PASS avant et après ; TF-3409 à TF-3423.

## 5. Non traité — avec son motif

- Les 15 autres actions du diagnostic — motif : hors_mandat, votre ordre nommait les actions 1 à 10 ; elles se lancent par leur identifiant.
- L'installation des 5 outils absents du poste — motif : hors_mandat, l'action 7 demandait de les nommer ; un sélecteur du bloc 8 l'ouvre.
- Le défaut des pages d'étude, que le contrôle des filtres refuse sur 6 pages sur 6 — motif : hors_mandat, il vient du générateur du pilot ; inscrit en candidat, TF-3415.
- La cadence hebdomadaire du relevé des 13 forges — motif : borne_atteinte, l'action 8 demandait le script et 13 verdicts ; l'étude de la revue de soi porte la cadence.
- Les 4 forges sans preuve verte, dont 2 pour une cause du poste — motif : hors_mandat, causes lues et inscrites en candidat, TF-3417 et TF-3418 ; critère de réouverture : rejouer le relevé poste au repos.
- Le rappel en une ligne des décisions sans réponse, que l'œil critique relève dans 3 lots — motif : decision, vous l'avez tranché le 05/12/2026 pour le réaffichage complet ; il n'est pas reposé.
- 12 constats de l'œil critique, listés sous ce bloc — motif : borne_atteinte, l'exécution a consommé 1,12 million de jetons pour un plafond de 1 million ; critère de réouverture : l'exécution du 30/12/2026 les reprend en tête.
- L'autre poste — motif : borne_atteinte, ni ses transcriptions ni son planificateur ne sont sur ce poste ; critère de réouverture : une session ouverte sur lui.
- La clôture de la demande du Trio ouverte pour le test du lecteur — motif : borne_atteinte, `trio.mjs clore` refuse une demande qui rend un texte libre ; inscrit en candidat, TF-3422.
- 3 mesures du diagnostic que le relevé ne borne pas à la fin de sa fenêtre — motif : borne_atteinte, elles gardent leur valeur de l'indice a, et le fichier des mesures de l'indice e le dit.
- Le dernier défaut de la recette entière, la page du registre qui affiche un objet à la place d'un texte pour le sujet d'un lot ingéré ce jour — motif : hors_mandat, déjà rouge avant la campagne ; inscrit en candidat, TF-3423.

Le tableau liste les 12 constats de l'œil critique laissés sans suite ce tour. Il se lit ligne par ligne : le constat, son fait mesuré sur la période, la suite proposée. Il n'est pas trié ; les 2 dernières lignes sont des suppressions proposées.

| Constat | Fait mesuré | Suite proposée |
|---|---|---|
| Messages d'étape en anglais | environ 66 messages dans 14 sessions, dont 17 après votre décision du 16/12 sur la langue | mesurer le 30/12 si la règle est descendue chez les produits |
| Test jugé « passé » sur un signal identique en cas d'échec | 1 envoi de courriel jugé sur un code de retour 201, le même en cas d'échec | dans `digit-ai-forge-tests`, un cas « passé » cite le signal qui distinguerait l'échec |
| Aucune famille de gabarit pour un rapport de recette ni pour une stratégie de recette | 4 versions d'un même rapport | 2 familles au catalogue des gabarits |
| `synchro` n'enchaîne pas l'accueil des lots du sas | 8 lots restés 94 heures au sas | enchaîner l'accueil après la synchronisation |
| Contrôles de fin de tour coûteux et sans verdict au journal | 119 exécutions de 14,6 s et 100 de 16,6 s | écrire leur verdict au journal des hooks |
| Avertissements d'ouverture sans sujet porteur | 20 familles sur 21 | un sujet par famille, ou le retrait de l'avertissement |
| Sujets dormants du registre | 111 sans mouvement depuis 14 jours, dont 40 depuis 60 jours ou plus | les passer à la revue hebdomadaire |
| Code dupliqué entre 2 forges | `lib-yaml.mjs`, 400 et 454 lignes | une source commune |
| Lecture d'un document de secrets en Markdown | 2 valeurs passées dans une transcription | une garde de lecture qui masque les valeurs |
| Lots de retours non remis par les produits | 94 lots à remettre, 5 jamais parvenus, le plus ancien à 112 jours | relancer la remise à l'ouverture des produits |
| Ligne « Relecture d'intention : sert. » | 21 « sert » sur 22 relevés | suppression proposée : ne l'afficher que sur un autre verdict |
| Contrôle des noms avant l'envoi d'un dépôt privé | 46 minutes pour 30 commits, échec levé ensuite | suppression proposée sur les dépôts privés, selon votre règle du 01/10/2026 |

## 6. Écarts à la lettre

Vous avez demandé « exécute les actions 1 à 10. » → j'ai mis en œuvre les 10 actions, réédité le diagnostic et tenu l'œil critique → pourquoi : l'action 3 est l'œil critique lui-même, et l'action 9 a montré une mesure fausse du diagnostic.

Le tableau liste les 11 écarts entre l'ordre et son exécution. Il se lit de gauche à droite : ce que l'action dit, ce que ce tour a fait, la raison. Il suit l'ordre des actions.

| L'action dit | Ce tour a fait | Pourquoi |
|---|---|---|
| Action 3 : reconduire l'œil critique chaque semaine | 1 exécution, et un rappel d'ouverture qui s'adresse à la session ; aucune tâche planifiée | Le skill tourne dans une session ; sa dépense par exécution est maintenant relevée : 1,12 million de jetons, au-dessus de son plafond de 1 million |
| Action 3 : revue de code par le skill `code-review` | Revue par un agent vérificateur sur 6 fichiers | Le skill de revue vise une branche ; la période touchait 198 fichiers, au pilot et dans les forges |
| Action 5 : 0 refus sans écriture sur 7 jours | Relevé par produit livré ; 18 refus sans écriture mesurés, la preuve se lit le 30/12 | La fenêtre de 7 jours court depuis le 23/12 |
| Action 6 : 7 essais nocturnes au journal | Tâche posée, premier essai dans la nuit du 23 au 24/12 | 7 nuits sont nécessaires |
| Action 8 : rejouer chaque semaine | Script, référentiel et 1 relevé complet ; aucun rappel hebdomadaire | L'action demandait 13 verdicts datés ; la cadence relève de la revue de soi |
| Action 9 : 12 usages | 11 usages classés, plus les sessions ouvertes et les messages de sélecteur comptés à part | 2 des 12 lignes du diagnostic ne sont pas des tours |
| Action 10 : une étude | Étude renommée de l'indice c à l'indice d, et 2 tests du lecteur par 4 lecteurs | Une note d'une autre session avait pris l'indice c du dossier le même jour |
| Aucune réédition demandée | Diagnostic réédité à l'indice e | Sa mesure de l'attente était fausse, et son chapeau la citait |
| Contrat de campagne : 90 minutes par agent | 7 lots sur 11 au-delà, jusqu'à 187 minutes | Le poste portait 8 tâches de fond, dont celles d'autres sessions ; 1 lot a été relayé par un second agent |
| Contrat de campagne : 8 agents simultanés au plus | 9 agents pendant quelques minutes | Un lot de l'œil critique lancé avant le retour d'un autre |
| Rien hors des 10 actions | 3 reprises de recette hors lot : 2 libellés de recette et le compte des produits du pilot | La recette entière les rendait rouges ; 2 des 3 l'étaient avant la campagne |

## 7. Risques

- La lecture du « 100 fois » change : l'attente du message suivant vaut un tour, et non 5.
  - signal : une action choisie le matin pour réduire cette attente ;
  - parade : aucune des 10 actions lancées n'en dépendait ; l'indice e corrige l'action sur la réponse à distance, qui vise désormais l'attente d'une décision.
- La tâche planifiée ne tourne que session ouverte et poste éveillé, et ne rattrape pas une nuit perdue.
  - signal : l'ouverture du pilot dit « aucun essai nocturne depuis 2 nuits » ;
  - parade : l'état se lit par `node scripts/installer-essai-nocturne.mjs --etat`.
- La première ouverture du pilot après cet enregistrement inscrira seule un candidat : la recette hébergée échoue 99 fois de suite ou plus.
  - signal : un sujet neuf au registre, né du mécanisme d'ouverture ;
  - parade : c'est l'effet voulu de l'action 2 ; le sujet attend votre tri.
- La lecture de la recette hébergée ajoute 2 à 4 secondes à l'ouverture, et jusqu'à 20 sous charge.
  - signal : une ligne « délai de 20 s dépassé » à l'ouverture ;
  - parade : la lecture est coupée à 20 secondes et n'écrit rien dans ce cas.
- Une clause de reprise est remplie : Projects de Claude est ouvert aux plans Team et Enterprise, ce que votre décision 48 attendait pour être rouverte.
  - signal : la fiche `references/JETON-ABONNEMENT.md`, relue ce jour ;
  - parade : inscrit en candidat ; vous dites si vous rouvrez la question.

## 8. Prochaines actions

Ordre : A-1 et A-2 d'abord, parce qu'elles ferment 2 défauts vus ce jour sans attendre une date ; A-3 à A-5 à leur date ; A-7 et A-8 après vos réponses aux décisions 324 et 325.

Le tableau reprend les 8 suites de ce tour. Chaque sélecteur cite son sujet au registre. Les 15 autres actions du diagnostic se lancent par leur identifiant, par exemple « ACT-13 ».

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Installer les 5 outils que des forges attendent et que le poste n'a pas | à lancer | TF-3338 | auto_ia | hors_mandat : l'action 7 demandait de les nommer ; votre sélecteur ouvre leur installation sur le poste | `winget`, `pipx` ou `scoop` selon l'outil, puis `node bootstrap.mjs` | si rien n'est fait : 4 contrôles de forge restent muets ou dégradés sur ce poste |
| A-2 | Faire poser par le générateur des pages d'étude la recherche et les déclarations de colonne que le contrôle des filtres exige, puis régénérer les 6 pages | à lancer | TF-3415 | auto_ia | hors_mandat : défaut vu en livrant l'étude ; votre sélecteur vaut décision sur ce candidat | `scripts/generer-page-etude.mjs` | si rien n'est fait : chaque étude livrée porte 1 échec au lanceur d'oracles |
| A-3 | Lire le 30/12/2026 la preuve de fin de l'action 5 | à lancer | TF-3336 | auto_ia | borne_atteinte : la fenêtre de 7 jours se ferme le 30/12/2026 | `node scripts/mesurer-refus-fin-de-tour.mjs --depuis 2026-12-23 --par-produit --bascule-regle 2026-12-18T18:20:00.000Z` | si rien n'est fait : l'effet de votre décision du 16/12 chez les produits reste non constaté |
| A-4 | Tenir le 30/12/2026 la 2e exécution hebdomadaire de l'œil critique | à lancer | TF-3334 | auto_ia | borne_atteinte : une exécution par semaine ; l'ouverture du pilot le dira à la session | skill `oeil-critique` | si rien n'est fait : la série de 4 repères s'interrompt |
| A-5 | Lire le 31/12/2026 les 7 essais nocturnes de la porte de version stable | à lancer | TF-3337 | auto_ia | borne_atteinte : 7 nuits sont nécessaires | `node scripts/installer-essai-nocturne.mjs --etat` | si rien n'est fait : l'action 6 reste sans preuve de fin |
| A-6 | Poser la tâche de l'essai nocturne sur l'autre poste | à lancer | TF-3337 | auto_ia | borne_atteinte : la tâche se pose depuis le pilot de chaque poste, et cette session tourne sur un seul | `node scripts/installer-essai-nocturne.mjs --poser --heure 03:00` | si rien n'est fait : l'autre poste ne joue aucun essai |
| A-7 | Créer le script de la revue de soi selon l'option retenue | à lancer | TF-3346 | auto_ia | dependance_bloc_3 : attend votre réponse à la décision 324 | `scripts/revue-de-soi.mjs`, à créer | si rien n'est fait : la Factory continue de proposer peu d'elle-même, 2,2 % de ses sujets |
| A-8 | Changer les 3 règles du contrôle de fin de tour et rejouer ses fixtures | à lancer | TF-3421 | auto_ia | dependance_bloc_3 : attend votre réponse à la décision 325 | `oracles/hook-restitution.mjs`, `oracles/oracle-synthese.mjs` | si rien n'est fait : 9 refus par semaine au rythme mesuré |

## 9. Traces

- Étude : `output/03-etudes/Digit-AI - Étude - Revue de soi hebdomadaire de la Factory - 20261223d.md`, et sa page au même nom.
- Diagnostic réédité : `output/03-etudes/Digit-AI - Diagnostic - SWOT Actions de la Factory - 20261223e.md`, sa page et son fichier des mesures au même nom ; l'indice a est dans `output/03-etudes/old/`.
- Revue de lecture des 2 pages : `output/03-etudes/REVUE.md`.
- Code neuf au pilot : `scripts/lib-lecture-flux.mjs`, `scripts/relever-usages.mjs`, `scripts/rejouer-preuves-forges.mjs`, `scripts/lib-outils-attendus.mjs`, `scripts/lancer-essai-nocturne.mjs`, `scripts/installer-essai-nocturne.mjs`, `scripts/lib-essai-nocturne.mjs`.
- Référentiels neufs : `references/OUTILS-ATTENDUS.json`, `references/PREUVES-FORGES.json` ; le journal des preuves du poste est sous `todo/observabilite/`.
- Œil critique : repère du poste sous `todo/`, automatiques `todo/oeil-critique-automatiques.jsonl`, scellés `todo/oeil-critique-scelles.jsonl`.
- Registre : `todo/TODO.jsonl`, TF-3409 à TF-3423 ; décisions 324 et 325 dans `decisions/REGISTRE.jsonl`.
- Enregistrements : `1d74db0d` au pilot, qui porte les 11 lots, et `dc00b69` dans `digit-ai-forge-agents` ; cette synthèse part dans l'enregistrement suivant.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Actions 1 a 10 du SWOT de la Factory - 20261223f.md`.

Réponse recommandée : 324c, 325b, 323a, 303a, 304a, A1, A2

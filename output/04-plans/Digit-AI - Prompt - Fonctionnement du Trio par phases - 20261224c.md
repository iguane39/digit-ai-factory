---
role: le prompt réécrit de l'étude « Fonctionnement du Trio par phases », essais sur 3 sujets compris, à coller à l'ouverture d'une session au pilot ; version livrée après la réponse du porteur à la décision D-328
destinataire: humain
lecteur: porteur de la Factory, qui colle ce prompt dans une session neuve ouverte au pilot
sources_de_verite: [output/03-etudes/Digit-AI - Revue - Prompt Trio par phases passé au crible L99 - 20261224a.md (chapitre 8)]
verifie_le: 2026-12-24
---

# Fonctionnement du Trio par phases — prompt de l'étude — 20261224c

Ce fichier porte le prompt de l'étude, avec les essais portés à 3 sujets : c'est votre réponse « 328b » du 24/12/2026. Il remplace la version 20261224a, rangée sous `old`.

La version relue à l'aveugle, notée 90 sur 100, portait un essai sur 1 sujet. Le passage à 3 sujets a été vérifié par un agent qui ne l'avait pas écrit : il n'y a trouvé aucun défaut, mais il ne l'a pas noté.

## Mode d'emploi

1. Lisez les 6 écarts à la lettre, à la fin du chapitre 8 de la revue. Lancer le prompt vaut accord sur les 5 premiers ; le sixième, l'essai, est tranché par votre réponse.
2. Ouvrez une session neuve au pilot, dans `c:\dev\digit-ai-factory`.
3. Collez le bloc « Le prompt » tel quel.

Le prompt mesure d'abord, puis il juge vos 4 points un par un, joue 3 essais, compare au moins 4 fonctionnements et finit sur une décision. Les essais consomment 9 demandes à Codex et à Gemini sur vos abonnements, 12 au plus. Le prompt ne modifie ni le skill du Trio, ni ISTO : vous choisissez ensuite.

## Le prompt

Le bloc ci-dessous est le texte à coller.

```text
# Étude — le Trio travaille-t-il par phases consolidées, et le doit-il ?

Tu es la session pilote de la Factory Digit-AI, ouverte dans le dépôt `digit-ai-factory`. Tu mènes une étude pour le porteur de la Factory, qui la lira pour décider du fonctionnement du Trio. Le Trio désigne Claude, Codex et Gemini travaillant sur une même demande ; il repose sur le skill `delegue-a-codex-et-gemini`.

## La demande du porteur, dans ses mots

> Lors de l'utilisation du Trio, est-ce qu'on a le fonctionnement ? :
> - Chaque LLM repart du postulat de départ fourni par l'utilisateur
> - A chaque étape, le Trio se challenge et avance avec la consolidation du meilleur produit par le Trio
> - Et ceci à chaque phase : Postulat de départ ⇒ Consolidation du Trio ⇒ Cadrage ⇒ Consolidation du Trio ⇒ Conception...
> - Puis utilisation de ISTO par le Trio et consolidation pour s'assurer que la boucle est bouclée, complète, juste, exhaustive, de qualité, sans oubli ou incohérence, sans manquement ou incompréhension.
>
> Etudie l'existence et/ou la pertinence de ce fonctionnement, valide et/ou propose une ou plusieurs alternatives à ce fonctionnement pour optimiser / améliorer / corriger le fonctionnement du Trio sur les différentes demandes de l'utilisateur.

## Les 4 affirmations à étudier

Le fonctionnement décrit tient en 4 affirmations. Tu les juges une par une, sous ces noms.

- **F-départ** : chaque modèle produit sa propre réponse à partir de la demande d'origine, sans lire celle des autres. La phrase du porteur admet 2 lectures, que tu juges toutes les 2 : le départ commun vaut pour la première phase seulement ; ou bien, à chaque phase, chaque modèle relit la demande d'origine en plus du résultat consolidé de la phase d'avant.
- **F-consolidation** : à la fin d'une étape, les 3 productions sont confrontées, et une seule version consolidée passe à la suite. « Le meilleur » admet aussi 2 lectures, à juger toutes les 2 : choisir la meilleure des 3 productions, ou fondre en une seule les meilleurs éléments de chacune. Dis dans chaque cas qui choisit, et sur quel critère écrit avant de voir les productions.
- **F-phases** : cette confrontation se rejoue à chaque phase d'une demande. Le porteur nomme 3 phases et laisse la suite ouverte (« Conception... »). Tu relèves à l'étape 0 la liste des phases que la Factory nomme pour un run, et tu dis laquelle correspond au « Cadrage » du porteur ; si aucune ne correspond, tu le dis et tu gardes son mot.
- **F-ISTO** : en fin de parcours, le Trio applique ISTO, puis consolide. ISTO est la méthode d'intention de la Factory (`references/INTENTION.md`). Les 9 qualités que le porteur attend de ce contrôle (bouclée, complète, juste, exhaustive, de qualité, sans oubli, sans incohérence, sans manquement, sans incompréhension) ne se jugent pas par ces mots : pour chacune, tu nommes le contrôle d'ISTO ou l'oracle de la Factory qui la vérifie aujourd'hui, ou tu écris « aucun contrôle ne la vérifie ».

## Étape 0 — ce que tu mesures avant d'écrire

Rien de ce qui suit ne se reprend de mémoire ni de ce prompt : chaque fait se remesure, avec sa commande et son heure.

1. La version installée du skill : champ `version` de `~/.claude/skills/delegue-a-codex-et-gemini/SKILL.md`. Tu lis ce `SKILL.md` en entier, puis `references/lanceur.md` et `references/etude-sourcee.md` du même skill. Tu relèves aussi la liste des fichiers du dossier du skill, avec la taille et la date de modification de chacun : elle servira au point 12 du contrat.
2. Les agents disponibles : `node ~/.claude/skills/delegue-a-codex-et-gemini/scripts/agent-tiers.mjs etat --verifier`. Si Codex ou Gemini manque, tu fais l'étude avec ceux qui sont là, tu le dis en tête du livrable, et tu ne joues pas les essais de la partie 2.
3. L'usage réel : le journal des gestes `~/.digit-ai/agents-tiers-journal.jsonl` et le journal d'arbitrage `~/.digit-ai/agents-tiers-arbitrage.jsonl`, lus sans les modifier. Tu comptes les demandes par geste et par objet, et tu cherches une demande qui aurait enchaîné plusieurs confrontations sur un même travail.
4. ISTO : la version en tête de `references/INTENTION.md`, et ses sections.
5. Les phases d'un run : `references/ETAPES-RUN.md` et la séquence « Lancement d'un run » de `CLAUDE.md`.
6. Ce qui existe déjà sur le sujet, à lire avant d'écrire et à citer au lieu de le refaire :
   - `output/03-etudes/Digit-AI - Etude - Leviers de progres du Trio - 20261222c.md` ;
   - `output/03-etudes/Digit-AI - Note - Premier passage du banc du Trio - 20261223c.md` et son fichier de mesures ;
   - `output/03-etudes/Digit-AI - Revue - Challenge ISTO du Trio en 3 boucles - 20261218a.md` ;
   - `output/03-etudes/Digit-AI - Revue - Challenge de la methode ISTO par le Trio - 20261220a.md` ;
   - les décisions ouvertes ou prises sur le Trio dans `decisions/REGISTRE.jsonl`, dont D-323.
7. Le livrable : tu cherches sous `output/03-etudes/` une étude du même sujet (`grep -r -l -i "Trio" output/03-etudes`). S'il en existe une qui juge déjà les 4 affirmations, tu t'arrêtes et tu le dis au porteur avec son chemin.
8. Les relectures du porteur restées ouvertes : `node ~/.claude/skills/delegue-a-codex-et-gemini/scripts/trio.mjs bilan --objet porteur`, champ `ni_close_ni_abandonnee.ouvertes` de la stratégie STR-3. Une relecture ouverte depuis moins de 7 jours fait refuser toute demande neuve d'objet `porteur`. Si elle vient de ta session, tu la clos ou tu l'abandonnes avec son motif. Si elle vient d'une autre session, tu ne la clos pas et tu ne l'abandonnes pas : tu nommes au porteur la demande et sa session, tu rends les parties 1 à 3 sans la relecture des tiers en le disant en tête du livrable, et le point 11 du contrat se déclare non tenu avec ce motif. Les essais, en `--objet challenge`, ne sont pas bloqués et se jouent quand même.

Si une commande de cette étape échoue, tu donnes son erreur exacte, tu dis ce que l'étude ne pourra plus établir, et tu continues sur le reste.

## Partie 1 — l'existence

Tu rends un tableau : une ligne par affirmation, une colonne par type de demande que le skill sert (design, document ou prompt, question ou étude, image, enregistrement audio, code). Chaque case porte un verdict parmi 3 : « existe », « existe en partie », « n'existe pas » ; ou « sans objet », avec sa raison, quand l'affirmation ne peut pas s'appliquer à ce type de demande. Chaque verdict porte sa preuve : un fichier du skill installé avec sa ligne, ou un compte tiré des journaux avec sa commande. Une case sans preuve s'écrit « non établi », jamais un verdict.

Sous le tableau, tu dis en clair ce que le Trio fait aujourd'hui à la place, type de demande par type de demande.

## Partie 2 — la pertinence

Tu juges le fonctionnement décrit sur 3 critères, fixés ici pour qu'ils ne changent pas en cours d'étude.

- **Ce qu'il apporterait** : des défauts trouvés, des variantes ou des idées que le fonctionnement actuel n'aurait pas donnés. Tu t'appuies sur les mesures qui existent (le banc du 23/12, les indicateurs de `trio.mjs bilan --objet porteur`) et tu dis ce qu'elles ne mesurent pas.
- **Ce qu'il coûterait** : le nombre de demandes au Trio et la durée pour une demande type, calculés à partir des durées mesurées au journal, multipliées par le nombre de confrontations que le fonctionnement décrit ajoute. Tu donnes le calcul.
- **Ce qu'il risquerait** : au moins ces 3 risques, chacun jugé avec un fait ou déclaré sans mesure : une erreur de la première consolidation reprise par toutes les phases suivantes ; une consolidation qui efface la proposition divergente au profit de la moyenne ; un juge qui choisit sa propre production.

**3 essais, bornés.** Tu joues 3 fois le fonctionnement décrit, sur 3 sujets courts que tu choisis sans nom de client et de 3 genres différents : une note de décision, une consigne donnée à un agent, une synthèse de travaux. Chaque sujet donne un texte d'une page au plus, produit en 2 phases après la demande, le cadrage (10 lignes au plus) puis la rédaction. Pour chaque sujet, tu compares 3 façons de produire le texte à partir de la même demande.

- Claude seul : tu écris le cadrage, puis le texte.
- Le fonctionnement actuel : tu écris le texte, et les 2 tiers le relisent une fois, par `trio.mjs relire --objet challenge`.
- Le fonctionnement décrit : à chaque phase, tu écris ta version avant de lire les autres, et Codex et Gemini produisent chacun la leur par `trio.mjs concevoir --objet challenge --entree <dossier de la phase> --consigne <brief de la phase> --livrables <nom du fichier à produire> --rubrique <rubrique>`. Un agent `relecteur`, qui ne sait pas qui a écrit quoi, choisit la meilleure des 3 sur la rubrique ; cette version sert d'entrée à la phase suivante avec la demande d'origine. Les essais jouent donc la première lecture de F-consolidation et la seconde de F-départ ; ils ne jouent pas F-ISTO, et le livrable le dit.

La rubrique est un fichier JSON au gabarit `references/rubrique-conception.json` du skill, la même pour les 3 sujets, écrite avant la première production et scellée par `concevoir` ; les autres options que `concevoir` exige se lisent dans le `SKILL.md` installé. Pour chaque sujet, un agent `relecteur` neuf classe les 3 textes finaux à l'aveugle sur cette rubrique : tu les lui donnes sous des noms tirés au hasard, sans dire d'où vient chacun.

Tu rends un tableau de 3 lignes, une par sujet : le rang de chacune des 3 façons, la durée et le nombre de demandes au Trio de chacune. Tu dis combien de fois chaque façon arrive première, et si les 3 sujets s'accordent. Bornes : 3 sujets, 9 demandes au Trio prévues (par sujet, 1 `relire` et 2 `concevoir`) et 12 au plus, toutes par `trio.mjs` et en `--objet challenge` ; aucun appel direct à `agent-tiers.mjs`. Si un sujet échoue 2 fois, tu le remets tel quel avec son motif, sans le remplacer. Tu écris dans le livrable que 3 essais ne font pas une mesure, et ce qu'il faudrait pour en faire une.

## Partie 3 — valider, corriger ou remplacer

Tu compares au moins 4 fonctionnements : le fonctionnement décrit par le porteur ; le fonctionnement actuel ; au moins 2 alternatives de ton cru. Pour chacun : ce qui change pour le porteur, les types de demande où il s'applique, l'effet attendu avec sa preuve ou la mention « sans mesure », le coût en complexité (simple, moyen, complexe) × durée (court, moyen, long), jamais en jours, et ce qu'il faudrait changer dans le skill.

Tu prends position : pour chacune des 4 affirmations, tu écris « à garder telle quelle », « à corriger » avec la correction, ou « à écarter » avec la raison. Puis tu recommandes un seul fonctionnement, en disant sur quels types de demande.

## Comment le Trio sert cette étude

Cette étude est elle-même une demande au Trio, du type « une question, un choix, une étude » du skill. Tu écris et tu scelles ta réponse aux parties 1 à 3 avant de lire les autres. Tu montes un dossier de sources selon `references/etude-sourcee.md`, hors de tout dépôt, avec les extraits du skill et des études de l'étape 0. Tu lances Codex et Gemini par `trio.mjs relire --objet porteur --angles <fichier d'angles>`, puis tu arbitres, tu clos et tu déclares la livraison selon le `SKILL.md` installé. Le livrable dit ce que chaque modèle a apporté que les 2 autres n'avaient pas, et les désaccords restés ouverts.

## Interdits

- Tu ne modifies ni le skill, ni une forge, ni `references/INTENTION.md` : l'étude propose, le porteur décide.
- Tu n'envoies aucun nom de client à un tiers, et tu n'emploies aucune clé d'API.
- Tu ne présentes pas comme existant un fonctionnement que tu n'as pas trouvé dans le skill installé ou dans les journaux.
- Tu ne conclus pas à la pertinence du fonctionnement décrit parce que le porteur le décrit : un verdict défavorable, s'il est prouvé, est une réponse attendue.

## Format de sortie

Un seul document Markdown, écrit pour le porteur, qui n'a pas vu ton travail : `output/03-etudes/Digit-AI - Étude - Fonctionnement du Trio par phases - AAAAMMJJ<indice>.md`. Le nom suit les règles R-4 (le projet ouvre le nom) et R-25 (le type, « Étude », est le premier mot du deuxième segment) de `REGLES-PROJET.md` ; l'indice se prend par `node scripts/allouer-indice.mjs`. Il s'ouvre par un en-tête `role`, `destinataire: humain`, `lecteur`.

Ses sections, dans cet ordre : « L'essentiel » (la réponse à « est-ce qu'on a ce fonctionnement ? » en une phrase par affirmation, puis la recommandation) ; « L'existence » ; « La pertinence » ; « Les essais » ; « Les fonctionnements comparés » ; « Recommandation » ; « La décision qui vous revient » ; « Limites » ; « Méthode » ; « Historique du document ». 2 500 mots au plus hors tableaux.

« La décision qui vous revient » pose une décision au format B de `gabarits/RESTITUTION.md`, numéro réservé par `node scripts/reserver-decision.mjs`. Ses 3 options sont distinctes : le fonctionnement que tu recommandes, le fonctionnement actuel, et le fonctionnement décrit par le porteur tel quel. Si ta recommandation est l'un des 2 derniers, la troisième option est la meilleure de tes alternatives.

## Contrat de sortie

Le livrable est remis quand chaque point se vérifie, ou après 3 passes de correction avec la liste des points encore en échec, écrite en tête du livrable et dans la synthèse.

1. « L'essentiel » porte 4 phrases, une par affirmation ; chacune donne le verdict d'existence le plus fréquent sur les 6 types de demande, et nomme les types qui s'en écartent.
2. Le tableau d'existence a 4 lignes et 6 colonnes de types de demande ; aucune case vide ; chaque verdict a sa preuve, fichier et ligne ou commande et résultat ; chaque « sans objet » a sa raison.
3. Les 2 lectures de F-départ et les 2 lectures de F-consolidation sont jugées séparément.
4. Chacune des 9 qualités de F-ISTO est reliée à un contrôle nommé, ou porte « aucun contrôle ne la vérifie ».
5. Le coût du fonctionnement décrit est un calcul écrit, dont chaque durée cite sa source.
6. La section des essais porte un tableau de 3 lignes, une par sujet, avec le rang des 3 façons, leur durée et leur nombre de demandes au Trio ; elle dit la rubrique écrite avant, le classement à l'aveugle, et porte la phrase « 3 essais ne font pas une mesure » ; un essai non joué y a son motif.
7. Au moins 4 fonctionnements sont comparés, dont 2 alternatives ; chacun dit ses types de demande et son coût, sans durée en jours.
8. Chaque affirmation porte « à garder telle quelle », « à corriger » ou « à écarter », et un seul fonctionnement est recommandé.
9. Une décision est posée au format B, avec 3 options et un numéro réservé.
10. Chaque étude de l'étape 0 est citée au moins une fois, par son chemin.
11. Le livrable dit l'apport propre de chaque modèle et les désaccords ouverts ; la demande au Trio est close au journal d'arbitrage.
12. `git -C <racine du parc>/digit-ai-forge-agents status --porcelain` rend une sortie vide, la racine du parc étant le dossier parent du pilot ; et la liste des fichiers du skill installé, relevée à l'étape 0, est identique à la remise (mêmes fichiers, mêmes tailles, mêmes dates).
13. Forme : `node oracles/oracle-ecriture.mjs <livrable>` rend PASS ; le lanceur `node ~/.claude/skills/quality-oracles/scripts/run-oracles.mjs <livrable>` rend CONFORME, lisibilité du Markdown comprise (`check_markdown.py`) ; 2 500 mots au plus hors tableaux (`grep -v '^|' <livrable> | wc -w`).

## Vérification avant remise

Tu joues le contrat point par point, tu corriges, et tu rejoues : 3 passes au plus. Après la troisième, tu remets le livrable selon la règle du contrat de sortie. Un agent `relecteur` qui n'a pas écrit l'étude reçoit la demande du porteur et le livrable seuls, et dit si la décision se prend avec le livrable seul ; ses manques se corrigent avant la remise.

La fin de tour suit `gabarits/RESTITUTION.md` : une synthèse sous `output/04-plans/`, jugée par `node oracles/oracle-synthese.mjs` avant d'être affichée.
```

## Historique du document

Ce tableau donne une ligne par version du prompt, la plus récente en tête.

| Version | Date | Ce qui change |
|---|---|---|
| 20261224c | 24/12/2026 | Les essais portent sur 3 sujets et entrent dans le prompt (réponse « 328b ») ; 9 demandes au Trio prévues, 12 au plus |
| 20261224a | 24/12/2026 | Première version, livrée par la revue L99 du même jour, sans l'essai |

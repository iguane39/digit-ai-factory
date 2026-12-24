---
role: étude de l'existence et de la pertinence d'un Trio qui se confronte et se consolide à chaque phase d'une demande, avec 3 essais joués le 24/12/2026, 4 fonctionnements comparés et une décision à prendre
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Fonctionnement du Trio par phases — 20261224j

Écrite pour le porteur de la Factory, qui a demandé : « Lors de l'utilisation du Trio, est-ce qu'on a le fonctionnement ? », puis « Etudie l'existence et/ou la pertinence de ce fonctionnement ».

Le Trio désigne Claude, Codex et Gemini travaillant sur une même demande, par le skill `delegue-a-codex-et-gemini`. Une confrontation est le moment où leurs 3 apports sont mis côte à côte, sans dire qui a écrit quoi. ISTO est la méthode d'intention de la Factory (`references/INTENTION.md`, version 3.1.1).

Une limite pèse sur cette étude. Codex et Gemini ne l'ont pas relue : une relecture ouverte le 23/12 par une autre session bloque toute relecture neuve lancée pour vous, et je ne clos pas le travail d'une autre session. Le prompt de l'étude demandait cette relecture ; ce point n'est pas tenu. Les 3 essais, eux, sont joués.

## L'essentiel

- **Départ commun** : il existe en partie. Sur une question ou une étude, chacun répond de son côté ; sur un document ou du code, Codex et Gemini relisent ce que Claude a déjà écrit ; l'audio ne passe que par Gemini.
- **Consolidation** : elle existe en partie. Claude trie les critiques des 2 autres et corrige seul ; en design, il choisit une variante sur 3. Aucune version n'est fondue à partir des 3 productions.
- **Phases** : ce fonctionnement n'existe pas, sur aucun des 6 types de demande. Le skill ne connaît qu'une confrontation par demande.
- **ISTO en fin de parcours** : il n'existe pas dans le skill. ISTO prévoit que le Trio tienne le test du lecteur sur un livrable à enjeu ; aucun contrôle ne le vérifie.

Je recommande de ne pas adopter le fonctionnement par phases tel que décrit. Sur 3 essais, il n'arrive jamais seul premier, et il a coûté 2 demandes aux tiers par texte là où le fonctionnement actuel en coûte 1. Je recommande de garder une seule confrontation, en fin de parcours, et de l'armer : Codex et Gemini reçoivent toujours, avec le livrable, votre demande d'origine et la capture d'ISTO : l'usage visé, le critère de succès et les questions que vous poseriez en lisant.

## L'existence

Chaque case donne le verdict et sa preuve. Les lignes renvoient au skill installé, version 1.26.1, dont 23 citations ont été vérifiées à la ligne le 24/12 à 18:33. « SKILL » désigne `SKILL.md`, « lanceur » `references/lanceur.md`.

| Affirmation | Design | Document, prompt | Question, étude | Image | Audio | Code |
|---|---|---|---|---|---|---|
| Départ, première lecture de votre phrase : chacun produit depuis la demande | Existe en partie : même brief pour les 3 (SKILL:103), mais rien ne scelle la variante de Claude avant qu'il voie les autres | N'existe pas : les tiers relisent l'écrit de Claude (SKILL:51) | Existe : « sa réponse, écrite avant de lire les autres » (SKILL:52) | Existe en partie : 2 tiers, Claude ne produit pas (SKILL:53) | Sans objet : Gemini seul (SKILL:54) | N'existe pas : les tiers relisent le diff (SKILL:55) |
| Départ, seconde lecture : la demande relue à chaque phase | N'existe pas : aucune phase suivante | N'existe pas | N'existe pas | N'existe pas | Sans objet : un seul modèle | N'existe pas |
| Consolidation, première lecture : choisir la meilleure des 3 | Existe : Claude note sur une rubrique scellée (lanceur:230, 236) | N'existe pas : on trie des constats, pas 3 textes (SKILL:73) | N'existe pas : même tri | Existe en partie : une lettre retenue, sans rubrique (lanceur:234) | Sans objet | N'existe pas |
| Consolidation, seconde lecture : fondre les meilleurs éléments | N'existe pas : une seule lettre retenue | Existe en partie : Claude retient des constats des 3 et corrige seul (SKILL:51, 77) | Existe en partie : même tri | N'existe pas | Sans objet | Existe en partie : même tri |
| Phases | N'existe pas | N'existe pas | N'existe pas | N'existe pas | Sans objet : hors du Trio (SKILL:124) | N'existe pas |
| ISTO final par le Trio | N'existe pas | N'existe pas | N'existe pas | N'existe pas | Sans objet | N'existe pas |

Pour les phases, la preuve est une absence mesurée. Les mots « phase », « cadrage », « consolid » et « postulat » font 0 occurrence dans 8 fichiers du skill. Aucune commande ne passe la sortie d'une demande en entrée de la suivante. Le lanceur refuse même une demande neuve lancée pour vous tant qu'une relecture reste ouverte (lanceur:206).

L'usage dit la même chose. Le journal compte 207 gestes de tiers du 15/12 au 24/12, relevés à 17:39. Aucune demande lancée pour vous n'enchaîne une conception puis une relecture. Un seul cas s'en approche : 5 relectures en 17 minutes le 23/12, sur un même projet, dont 3 abandonnées sans clôture.

Pour ISTO, le skill en porte une trace : sa cascade de 5 stratégies mesure le skill, elle ne contrôle pas le livrable (SKILL:28). Le contrôle final est l'oracle du domaine, et « un tiers ne juge jamais seul un livrable » (`references/CASCADE.json`:79). C'est ISTO qui nomme le Trio : « Sur un livrable à enjeu, le Trio tient le rôle du relecteur » (`references/INTENTION.md`:98).

**Les phases de la Factory.** Un run en nomme 7 : ouvrir, conception, design, development, tests, MEP, clore (`CLAUDE.md`:56-66). Aucune ne s'appelle « Cadrage ». La plus proche est la capture de l'usage, au début de la conception (`references/ETAPES-RUN.md`:275) ; je garde votre mot.

**Les 9 qualités attendues d'ISTO.** Ce tableau relie chacune au contrôle qui la vérifie aujourd'hui.

| Qualité | Contrôle | Limite |
|---|---|---|
| Bouclée | Aucun contrôle ne la vérifie | La boucle de fermeture des tests porte sur les tests (`references/ETAPES-RUN.md`:488) |
| Complète | Ligne « Mesuré sur » (`gabarits/RESTITUTION.md`:160) | Vérifie la présence de la ligne, pas son périmètre |
| Juste | `oracles/lib-chiffres-releves.mjs` | Vérifie qu'un chiffre a été relevé, pas qu'il est vrai |
| Exhaustive | `oracles/oracle-couverture-exigences.mjs` | Compte en exigences, sur un run |
| De qualité | `oracles/oracle-ecriture.mjs` | Juge la forme, pas le fond |
| Sans oubli | Aucun contrôle ne la vérifie | La loi n° 3 n'a pas d'oracle (`CLAUDE.md`:28) |
| Sans incohérence | `oracles/oracle-coherence-restitution.mjs` | Ne porte que sur les versions |
| Sans manquement | `oracles/oracle-enclenchement.mjs` | Informatif, non bloquant |
| Sans incompréhension | Test du lecteur (`references/INTENTION.md`:86) | Le contrôle vérifie que la ligne existe (`gabarits/RESTITUTION.md`:244) |

2 qualités sur 9 n'ont aucun contrôle, et les 7 autres un contrôle partiel. Le test du lecteur est le seul qui lise le fond : c'est lui que le Trio peut tenir.

**Aujourd'hui, à la place.** En design, un même brief part aux 3 et Claude retient une variante. Sur un document ou du code, Claude écrit, les 2 tiers relisent à charge, Claude trie et corrige. Sur une question, chacun répond, puis Claude arbitre. Pour une image, les 2 tiers en génèrent une chacun. Pour un audio, Gemini transcrit seul.

## La pertinence

**L'apport attendu.** Une relecture par les tiers apporte. Le banc est un jeu de 12 documents où 60 défauts ont été plantés. Au banc du 24/12, Claude seul retrouve 46 défauts plantés sur 60, le Trio 52,0 en moyenne ([note du second passage](Digit-AI%20-%20Note%20-%20Second%20passage%20du%20banc%20du%20Trio%20-%2020261224g.md)). Le [premier passage](Digit-AI%20-%20Note%20-%20Premier%20passage%20du%20banc%20du%20Trio%20-%2020261223c.md) ne départageait pas, à 56 contre 57. Sur la seule relecture close lancée pour vous, 13 groupes de constats venaient des seuls tiers, tous retenus. Le [challenge de la méthode ISTO](Digit-AI%20-%20Revue%20-%20Challenge%20de%20la%20methode%20ISTO%20par%20le%20Trio%20-%2020261220a.md) en comptait 14 sur 15. Ces mesures portent toutes sur la relecture. Aucune ne mesure 3 productions concurrentes à chaque phase : les essais ci-dessous sont les premiers.

**Le coût.** Aujourd'hui, une demande vaut 1 confrontation et 2 requêtes aux tiers. L'attente est celle du plus lent : 334 secondes de médiane pour Gemini sur ses 5 relectures abouties lancées pour vous, 146 pour Codex (journal, relevé à 17:39).

Le fonctionnement décrit ajoute une confrontation par phase. Votre chaîne en compte 4 : après le postulat, après le cadrage, après la conception, après ISTO. La première et la dernière jugent un texte qui existe, comme une relecture, à 334 secondes. Les 2 autres font produire les 3 modèles ; la seule conception aboutie du journal durait 525 secondes. Le calcul donne 2 × 334 + 2 × 525 = 1 718 secondes, soit 29 minutes d'attente et 8 requêtes, contre 6 minutes et 2 requêtes. Les essais donnent moins sur des textes d'une page : 419 à 469 secondes pour 2 productions. Ce calcul ne compte ni le tri de Claude, ni le temps du juge.

Un fait pèse sur ce coût : avant ce jour, le geste de conception n'avait jamais rendu de verdict complet au journal, avec 7 échecs et 4 verdicts partiels sur 11 lignes. Les 6 conceptions des essais ont abouti, dont 2 en verdict partiel.

**Les 3 risques.**

- Une erreur de consolidation reprise par la suite : observé 1 fois sur 3 essais. Au sujet 2, le cadrage retenu ajoutait un interdit absent de la demande ; le texte écrit d'après lui l'a repris, et finit dernier.
- Une consolidation qui efface la proposition isolée : mesuré. Au banc, 12 tris écartent 23 vrais défauts ; 19 n'étaient vus que par un seul relecteur. Le [challenge en 3 boucles](Digit-AI%20-%20Revue%20-%20Challenge%20ISTO%20du%20Trio%20en%203%20boucles%20-%2020261218a.md) relevait 3 constats écartés sur 72, tous de Gemini. Multiplier les consolidations multiplie ces pertes.
- Un juge qui choisit sa production : sans mesure propre. Le même challenge notait que Claude reconnaissait sa variante. Le skill scelle la rubrique, pas la variante de Claude, et dit lui-même ne pas juger l'ordre des notes (lanceur:235). Dans les essais, le juge est un agent neuf ; il a retenu la production de Claude 4 fois sur 6.

## Les essais

3 sujets courts, sans nom de client : une note de décision, une consigne d'agent, une synthèse de travaux. Chaque demande portait une incohérence plantée. La rubrique a été écrite avant toute production, puis scellée. Elle a 4 critères notés de 1 à 5 : réponse à la demande et justesse, de poids 3 ; usage et clarté, de poids 2. La note va donc jusqu'à 50.

3 façons de produire le texte ont été comparées. Claude seul écrit le cadrage, puis le texte. Dans le fonctionnement actuel, Codex et Gemini relisent ce texte, puis Claude trie et corrige. Dans le fonctionnement décrit, les 3 écrivent un cadrage, un agent neuf choisit à l'aveugle, puis les 3 écrivent le texte et l'agent choisit encore. Un autre agent neuf a classé les 3 textes finaux à l'aveugle. Un agent neuf est un agent Claude lancé sans rien connaître du travail. Dans les 3 façons, la demande d'origine était jointe à ce que les tiers recevaient.

| Sujet | Claude seul | Fonctionnement actuel | Fonctionnement décrit |
|---|---|---|---|
| 1. Note de décision | 3e, 37 sur 50 ; 0 demande | 1er, 48 ; 1 demande, 258 s d'attente | 2e, 44 ; 2 demandes, 439 s |
| 2. Consigne d'agent | 2e, 35 ; 0 demande | 1er, 45 ; 1 demande, 424 s avec une relance | 3e, 31 ; 2 demandes, 469 s |
| 3. Synthèse de travaux | 1er ex æquo, 48 ; 0 demande | 1er ex æquo, 48 ; 1 demande, 201 s | Même texte que Claude seul, 48 ; 2 demandes, 419 s |

Le fonctionnement actuel arrive premier 2 fois, et premier ex æquo 1 fois. Le fonctionnement décrit n'arrive jamais seul premier. Claude seul arrive dernier 1 fois : son texte portait 2 fautes que la relecture a corrigées. Les 3 sujets s'accordent sur un point : la relecture finale ne fait jamais perdre.

Le détail des phases éclaire le résultat. Au cadrage, le juge retient Claude 2 fois et Gemini 1 fois, avec 1 à 7 points d'écart sur 50. À la rédaction, il retient Codex 1 fois et Claude 2 fois. Au sujet 3, le fonctionnement décrit a donc rendu, après 2 demandes, le texte que Claude avait écrit seul.

Les durées sont l'attente du tiers le plus lent, lue dans les sorties du lanceur. Il faut y ajouter le tri : 136 à 276 secondes pour le fonctionnement actuel, 37 à 72 secondes par jugement pour le fonctionnement décrit. En tout, 9 demandes ont été passées aux tiers, plus 1 relance de Gemini après une erreur de connexion.

**3 essais ne font pas une mesure.** Ils ont un seul juge par classement, des textes d'une page, 2 phases au lieu de 4, et pas d'ISTO final. Ils jouent la première lecture de la consolidation et la seconde du départ. Pour une mesure, il faudrait 12 sujets au moins, 2 juges par classement et des livrables de la taille d'une étude.

## Les fonctionnements comparés

Ce tableau compare 4 fonctionnements : le vôtre, l'actuel et 2 alternatives. Chaque ligne dit son effet, mesuré ou non, et son coût.

| Fonctionnement | Changement pour vous | Types de demande | Effet attendu | Coût | À changer dans le skill |
|---|---|---|---|---|---|
| Décrit : 3 productions et une consolidation à chaque phase, puis ISTO | Chaque phase attend les 3 modèles | Document, étude, design | Jamais seul premier sur 3 essais ; pertes de tri multipliées | Complexe × long ; 29 minutes d'attente pour 4 confrontations | Un enchaînement de demandes, un juge neuf, la demande d'origine rejointe à chaque phase |
| Actuel : une confrontation par demande | Rien | Les 6 types | Premier 2 fois sur 3 aux essais ; 52,0 défauts sur 60 au banc | Aucun travail | Rien |
| Relecture finale armée | Les tiers jugent le livrable contre vos mots, pas seulement contre lui-même | Document, étude, code, design | La demande jointe : jouée aux essais, dans la colonne du fonctionnement actuel. La capture d'ISTO : sans mesure | Simple en complexité, court en durée | La demande d'origine et la capture d'ISTO jointes à toute relecture ; une consigne de test du lecteur |
| 2 rendez-vous : cadrage à 3, puis relecture finale armée | Sur un livrable à enjeu, 3 cadrages avant d'écrire | Étude, design, document long | Cadrage de Claude retenu 2 fois sur 3 ; 1 erreur de cadrage reprise | Moyen × moyen ; 2 demandes par livrable | En plus : un cadrage par `concevoir`, un juge neuf, les cadrages écartés gardés |

## Recommandation

Je recommande la relecture finale armée, sur les documents, les études, le code et le design. L'image et l'audio gardent leur fonctionnement.

- **Départ commun : à corriger.** La demande d'origine rejoint toujours ce que les tiers reçoivent. Faire produire les 3 à chaque phase est à écarter : sur 6 jugements, la production d'un tiers n'a été retenue que 2 fois, avec 3 et 5 points d'avance sur celle de Claude, sur 50.
- **Consolidation : à corriger.** Elle reste unique, en fin de parcours. Le tri garde un constat tant que la source ne le dément pas : c'est la règle que vous avez demandée le 24/12, en construction.
- **Phases : à écarter.** Elles n'existent pas, les essais ne les justifient pas, et chaque consolidation de plus est une occasion de perdre un constat isolé.
- **ISTO final : à corriger.** Le Trio n'applique pas ISTO ; il tient son test du lecteur, avec la capture pour consigne. Les 2 qualités sans contrôle, « bouclée » et « sans oubli », y entrent comme questions à rejouer.

Entre (a) et (b), l'écart n'est pas mesuré à part : les essais ont joué le fonctionnement actuel avec la demande jointe, ce que le skill n'impose pas aujourd'hui. L'option (a) rend cette pièce obligatoire et y ajoute la capture.

La règle de tri est déjà décidée, par votre réponse « A8 » : elle vaut quelle que soit l'option.

Les 2 rendez-vous ne sont pas une option de la décision. Ils s'ajoutent à (a) ou à (b), livrable par livrable, sur votre mot. L'[étude des leviers](Digit-AI%20-%20Etude%20-%20Leviers%20de%20progres%20du%20Trio%20-%2020261222c.md) notait déjà que l'auteur juge mal les objections à son texte : c'est un argument pour la relecture, pas pour la production à 3.

## La décision qui vous revient

> **D-330 — Quel fonctionnement retenez-vous pour le Trio : la relecture finale armée de votre demande d'origine, le fonctionnement actuel, ou la confrontation des 3 modèles à chaque phase ?**
>
> - **De quoi s'agit-il** : la façon dont Claude, Codex et Gemini travaillent ensemble sur une demande, réglée par le skill `delegue-a-codex-et-gemini`.
> - **Le problème** : le fonctionnement que vous décrivez n'existe pas. Sur 3 essais, il n'arrive jamais seul premier et double les demandes aux tiers. Le fonctionnement actuel ne garantit pas que les tiers lisent votre demande d'origine.
> - **Pourquoi vous** : doctrine. Vous avez défini le Trio et décrit le fonctionnement attendu ; le changer ou l'écarter vous revient.
> - **Recommandation : (a)** — elle garde la confrontation qui gagne aux essais et lui ajoute vos mots, pour un travail court. Source consultée : cette étude, sections « Les essais » et « Les fonctionnements comparés ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Relecture finale armée | Toute relecture joint votre demande d'origine et la capture d'ISTO ; les tiers tiennent le test du lecteur | Simple × court, dans le skill | Possible : retirer la pièce jointe |
| (b) Fonctionnement actuel | Rien ne change | Aucun | Sans objet |
| (c) Fonctionnement décrit, tel quel | Les 3 modèles produisent et se consolident à chaque phase, puis ISTO | Complexe × long ; 4 confrontations au lieu de 1 pour votre chaîne de 3 phases et ISTO | Possible : revenir à une confrontation |

> **Sans réponse** : le fonctionnement actuel reste en place.

## Limites

- Codex et Gemini n'ont pas relu cette étude : la relecture `b8be44828489`, ouverte le 23/12 par la session `a1fe9a04`, bloque les demandes lancées pour vous jusqu'au 30/12. L'apport propre de chaque modèle à l'étude n'est donc pas mesuré. Dans les essais, il l'est : Codex a écrit le texte retenu au sujet 1, Gemini le cadrage retenu au sujet 2.
- Gemini n'a pas répondu de 17:47 à 18:39, sur un poste saturé ; les essais ont suivi, tous sous la version 1.26.1.
- Le tri des 3 relectures a été fait par un agent Claude, sans l'arbitre neuf que le skill prévoit.
- Les sujets et la rubrique sont de ma main, et 2 de mes textes servent à la fois « Claude seul » et le fonctionnement décrit.
- Les essais font choisir une production sur 3. Fondre les 3 en une seule n'a pas été essayé : c'est un tri de plus, et le tri est le maillon où le banc mesure des pertes.
- Désaccord resté ouvert : au sujet 3, le juge a départagé l'ex æquo par un critère que la consigne ne prévoyait pas ; je garde l'ex æquo.

## Méthode

Relevés du 24/12/2026 : le skill installé et ses 8 fichiers, 2 journaux, `references/INTENTION.md`, `references/ETAPES-RUN.md`, les 5 études et notes citées et 16 décisions du registre qui nomment le Trio, dont D-323 et D-329. Chaque citation du skill a été retrouvée par un script. Les essais vivent hors dépôt, dans `C:\tmp\essais-phases` : demandes, rubrique, productions, clés des tirages et sorties du lanceur. Toutes les demandes aux tiers sont passées par `trio.mjs`, en objet `challenge`. L'étude n'a modifié ni le skill, ni ISTO.

## Historique du document

Ce tableau donne une ligne par version de l'étude.

| Version | Date | Changement |
|---|---|---|
| 20261224j | 24/12/2026 | Première version, sans relecture des tiers |

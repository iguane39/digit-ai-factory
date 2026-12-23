---
role: note de résultats du premier passage du banc du Trio, joué le 23/12/2026 sur 12 documents à défauts plantés et 6 attelages ; chiffres, limites de la mesure et décision à prendre sur la voie par défaut
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Premier passage du banc du Trio — 20261223c

Écrite pour le porteur de la Factory, qui a répondu « A3 » le 23/12/2026 à l'action « jouer le banc une première fois sur ses 6 attelages ».

Le Trio désigne Claude, Codex et Gemini relisant un même document chacun de son côté, puis confrontés à l'aveugle. Un attelage est une façon de composer la relecture : Claude seul, Claude avec un tiers, les 3 ensemble. Le rappel est la part des défauts plantés qu'un attelage retrouve.

## L'essentiel

Sur ce banc, le Trio complet ne fait pas mieux que Claude avec un seul tiers. La règle posée par l'étude du 22/12 demandait 10 points de rappel de plus : l'écart mesuré est de -1,7 point. Le meilleur attelage est Claude avec Gemini, 58 défauts plantés retrouvés sur 60.

Ce résultat ne suffit pas à changer votre voie par défaut, pour une raison : le banc est trop facile. Claude seul retrouve déjà 56 défauts sur 60 en 50 secondes. Les 6 attelages tiennent dans 2 défauts d'écart, sur un seul tirage. Un écart aussi mince ne départage rien.

3 faits sortent pourtant nettement, et ils ne dépendent pas de cet écart :

- Codex coûte plus qu'il n'apporte. Un juge a revu 40 constats douteux ou comptés faux : 12 sont sans fondement, dont 11 de Codex, 1 d'une passe de Claude et 0 de Gemini.
- Les tiers trouvent ce que personne n'avait planté. Les relecteurs ont relevé 7 vrais défauts que les auteurs des documents avaient laissés sans le vouloir. Claude en a vu 3 ; Gemini en ajoute 4, Codex 3.
- L'arbitre neuf ne filtre pas mieux que la session. Il écarte 6 faux constats, la session 9, pour le même rappel.

Une décision vous revient, D-323, en fin de note : durcir le banc avant de toucher à la voie par défaut, ou passer dès maintenant à Claude et Gemini. Elle prépare le lot 3 de l'étude du 22/12, qui règle l'attelage par défaut, l'effort des relecteurs et leurs angles.

## Les chiffres par attelage

Les 12 documents portent 60 défauts plantés et 24 pièges, des passages justes d'apparence suspecte. Chaque attelage a relu les 12 documents.

| Attelage | Défauts retrouvés | Rappel | Faux constats retenus | Pièges mordus | Vrais défauts perdus à l'arbitrage | Durée médiane d'un cas |
|---|---|---|---|---|---|---|
| Claude seul | 56 sur 60 | 93,3 % | 2 | 2 sur 24 | 0 | 50 s |
| Claude en 2 passes | 57 sur 60 | 95,0 % | 3 | 2 sur 24 | 0 | 50 s, 91 s cumulées |
| Claude et Codex | 57 sur 60 | 95,0 % | 8 | 3 sur 24 | 1 | 283,5 s |
| Claude et Gemini | 58 sur 60 | 96,7 % | 2 | 2 sur 24 | 0 | 387 s |
| Le Trio | 57 sur 60 | 95,0 % | 5 | 2 sur 24 | 1 | 411,5 s |
| Le Trio avec arbitre neuf | 57 sur 60 | 95,0 % | 8 | 2 sur 24 | 1 | 394,5 s |

Mesuré sur : `bilan.json` du dossier de travail du banc, relu à 17:50, périmètre 12 cas et 6 attelages.

Le rappel par gravité dit où sont les 4 défauts que Claude seul manque : aucun grave (100 % retrouvés par tous les attelages), 2 majeurs et 2 mineurs. Par classe, les manques sont les plus durs à voir : Claude seul en retrouve 75 %, Claude avec Gemini 91,7 %. Les chiffres faux, les sources détournées et les sauts logiques sont retrouvés à 100 % par tous.

Avant l'arbitrage, le Trio avait trouvé 58 défauts : l'arbitrage en a perdu 1, un défaut du cas c12 écarté à tort. Claude avec Codex en perd 1 aussi. Claude avec Gemini n'en perd aucun.

## La correction

Chaque attelage a ensuite fait corriger ses 12 documents par un agent Claude, sur ses seuls constats retenus.

| Attelage | Défauts plantés retirés | Part | Régressions | Lignes saines modifiées |
|---|---|---|---|---|
| Claude seul | 54 sur 60 | 90,0 % | 1 | 2,0 % |
| Claude en 2 passes | 55 sur 60 | 91,7 % | 1 | 2,3 % |
| Claude et Codex | 53 sur 60 | 88,3 % | 1 | 3,8 % |
| Claude et Gemini | 56 sur 60 | 93,3 % | 1 | 2,9 % |
| Le Trio | 53 sur 60 | 88,3 % | 1 | 3,7 % |
| Le Trio avec arbitre neuf | 54 sur 60 | 90,0 % | 1 | 4,0 % |

Le Trio retire moins de défauts plantés que Claude seul, 53 contre 54, alors qu'il en avait retrouvé 1 de plus. Les attelages à tiers touchent plus de lignes saines que Claude seul : de 2,9 à 4,0 %, contre 2,0 %. Chaque attelage compte 1 régression, un piège réécrit.

## Les 3 faits nets

### Codex produit presque tous les constats sans fondement

Un juge qui avait accès à la vérité du banc a tranché 40 constats douteux ou comptés faux. 12 restent sans fondement : 11 de Codex, 1 de la seconde passe de Claude, 0 de Gemini. Ce compte ne couvre que ces 40 constats : les pièges mordus, eux, sont comptés à part dans le tableau. L'arbitrage écarte une partie des constats de Codex, et le reste passe : 8 faux constats retenus avec Codex, 2 avec Gemini, 2 pour Claude seul.

### Les tiers voient des défauts que personne n'a plantés

15 constats portent sur 7 vrais défauts que les auteurs des documents ont laissés sans le vouloir, et que la vérité du banc ne connaissait pas. Par exemple, un délai de remboursement de « 7 mois environ » que le calcul du document porte à 8,6 mois. Gemini relève les 7, Codex 4, la première passe de Claude 3.

C'est le seul endroit du banc où les tiers apportent nettement plus que Claude : 4 défauts réels sur 7 que ses 2 passes n'avaient pas vus. Gemini voit ces 4, Codex 3 ; un seul défaut, mineur, les sépare. Le banc ne compte pas ces défauts dans le rappel, puisqu'il ne mesure que les défauts plantés, et il ne dit pas s'ils ont été retenus à l'arbitrage. Sur des défauts involontaires, plus proches de vos livrables réels, les tiers pèsent donc plus que le tableau ne le montre.

### L'arbitre neuf ne filtre pas mieux que la session

Les 2 agents arbitres ont jugé 123 constats graves ou majeurs, d'après leurs rapports : 110 « fondé », 10 « fondé, remède non établi », 3 « infondé ». L'un des 2 a jugé « fondé » 64 constats sur 64. Au bilan, l'attelage à arbitre neuf écarte 6 faux constats, le Trio arbitré par la session 9, pour le même rappel de 57 sur 60.

Les comptes bruts de faux constats retenus, 8 contre 5, exagèrent l'écart. Dans cet attelage, le banc ne fond pas les constats qui visent un même défaut : 47 doublons, et environ 125 constats donnés à corriger contre 71 pour le Trio. En proportion, les 2 attelages se valent : 6,4 % de faux parmi les constats retenus, contre 7,0 %.

L'essai du 22/12, où un arbitre neuf avait changé 3 décisions sur 10, ne se retrouve donc pas : l'arbitre neuf coûte un agent de plus par relecture et ne montre ici aucun gain.

## Les limites de cette mesure

- Le banc plafonne. Avec 93,3 % de rappel pour Claude seul, il reste 4 défauts à gagner sur 60. Aucun attelage ne peut y montrer 10 points d'écart sur un autre attelage à tiers.
- Un seul tirage. Codex et Gemini ont relu chaque document une fois. La variance d'un tirage n'est pas mesurée. Je tiens pour probable qu'un second tirage déplace 1 défaut sur 60 ; c'est une hypothèse, que 2 tirages par cas vérifieraient.
- La durée de Claude est déclarée par l'agent lui-même, entre 2 relevés d'horloge, pour une relecture enchaînée de 4 à 6 documents. Les 50 secondes sont un ordre de grandeur, pas une mesure indépendante. Les durées des tiers, elles, viennent du journal du lanceur.
- Les défauts sont plantés à la main, un par classe. Ils sont plus francs que ceux d'un livrable réel : le fait que les 7 défauts involontaires soient mieux vus par les tiers va dans ce sens.
- 34 fichiers d'arbitrage sur 36 ont dû être remis en forme avant d'être acceptés : les agents avaient laissé une preuve sur des groupes fondus dans un autre, ce que le skill refuse. La remise en forme a retiré ces champs sans changer aucune décision.
- Les 12 tirages réels ont pris 85 minutes, de 15:12 à 16:37, pour des relectures de 283 à 411 secondes de médiane par cas : le banc les joue l'un après l'autre.

## Recommandation

Je recommande de ne pas changer la voie par défaut sur ce passage, et de durcir le banc avant de décider. Le chiffre qui tranche selon la règle, -1,7 point, vient d'un banc saturé : le suivre reviendrait à décider sur du bruit.

Durcir veut dire 3 choses. Remplacer les défauts les plus francs par des défauts du genre des 7 involontaires, ceux qu'un auteur laisse vraiment. Viser un rappel de Claude seul entre 50 et 70 %, pour laisser de la place aux écarts. Jouer 2 tirages par cas, pour connaître le bruit.

En attendant, 2 lectures se justifient déjà sur les faits nets, sans toucher à la voie par défaut. Un constat que Codex est seul à porter se relit à la source avant d'être retenu. Et l'arbitre neuf ne dispense pas la session de son propre arbitrage : aucun gain de sa part n'est mesuré.

## La décision qui vous revient

> **D-323 — Après le premier passage du banc, quelle voie par défaut gardez-vous pour une relecture du Trio : Claude, Codex et Gemini, ou Claude et un seul tiers ?**
>
> - **De quoi s'agit-il** : le réglage par défaut du skill `delegue-a-codex-et-gemini`, qui lance aujourd'hui Codex et Gemini ensemble à chaque relecture. L'étude du 22/12 avait posé la règle : le Trio complet reste la voie par défaut s'il retrouve au moins 10 points de rappel de plus que Claude et un seul tiers.
> - **Le problème** : la règle, appliquée telle quelle, dit « un seul tiers suffit » : l'écart est de -1,7 point, et Claude avec Gemini fait le meilleur score. Mais le banc plafonne à 93,3 % pour Claude seul, et les attelages tiennent dans 2 défauts d'écart sur un seul tirage.
> - **Pourquoi vous** : arbitrage, c'est vous qui avez défini le Trio comme Claude, Gemini et Codex ensemble, et la règle de décision vient d'une étude que vous avez validée.
> - **Recommandation : (a)** — un banc saturé ne départage pas des attelages à 1 défaut près ; le durcir coûte peu et rend la décision suivante solide. Source consultée : [cette note](output/03-etudes/Digit-AI%20-%20Note%20-%20Premier%20passage%20du%20banc%20du%20Trio%20-%2020261223c.md), sections « Les chiffres par attelage » et « Les limites de cette mesure ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Durcir le banc, puis rejouer avant de décider | Le Trio complet reste la voie par défaut. Le corpus reçoit des défauts plus fins, le banc se rejoue sur 2 tirages, et la décision se reprend sur ces chiffres | Moyen × moyen ; repère mesuré : ce premier passage a pris 20 agents Claude et 85 minutes de tirages sur vos abonnements, 2 tirages par cas en demandent environ le double | Possible : le corpus actuel reste dans le skill, sous `references/banc/` de `digit-ai-forge-agents` |
| (b) Passer à Claude et Gemini par défaut dès maintenant | Une relecture ne lance plus que Gemini ; Codex reste disponible sur demande. Les relectures durent autant, avec moins de faux constats à écarter | Simple × court | Possible : un réglage du skill |
| (c) Garder le Trio complet, sans rejouer | Rien ne change ; l'effort des relecteurs et leurs angles, que le lot 3 doit régler, se décident sans mesure plus fine | Nul | Possible : choisir une autre option plus tard |

> **Sans réponse** : (c), le Trio complet reste la voie par défaut et le banc reste tel quel.

## Méthode

Le banc s'est joué sur la version 1.25.0 du skill, installée au poste à 12:55, dans le dossier de travail `C:\tmp\banc-trio-20261223`.

- Relectures de Claude : 5 agents, 3 pour la première passe et 2 pour la seconde, qui ne lisait pas la première. Chaque agent ne lisait que la consigne et le document du cas.
- Tirages des tiers : 12 demandes réelles `trio.mjs relire`, objet `banc`, sur vos abonnements, sans clé d'API.
- Arbitrages : 6 agents, 2 par attelage à tiers, aucun n'ayant vu un autre attelage ; 2 agents pour les avis de l'arbitre neuf.
- Rapprochement avec la vérité : 1 agent juge, seul à lire la vérité, 40 décisions motivées dans `decisions.json`.
- Corrections : 6 agents, 1 par attelage.

20 agents Claude en tout, du modèle de la session. Aucun n'a écrit hors du dossier de travail du banc.

Les chiffres de cette note se rouvrent dans le fichier de mesures posé à côté d'elle, `Digit-AI - Note - Premier passage du banc du Trio - 20261223c.md.mesures.json` : il porte le bilan complet du banc et les 40 décisions de rapprochement avec leur motif.

## Historique du document

Cette note n'a qu'une version à ce jour.

| Version | Date | Ce qui change |
|---|---|---|
| 20261223c | 23/12/2026 | Première version : résultats du premier passage du banc, limites, décision D-323 |

---
role: note de résultats du second passage du banc du Trio, joué le 24/12/2026 sur un corpus durci, 2 tirages de Codex et de Gemini et 3 arbitrages par tirage ; chiffres par attelage, limites de la mesure et décision à prendre sur la voie par défaut
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Second passage du banc du Trio — 20261224g

Écrite pour le porteur de la Factory, qui a répondu « 323a » le 24/12/2026 : durcir le banc, le rejouer sur 2 tirages, reprendre la décision sur ces chiffres.

Le Trio désigne Claude, Codex et Gemini relisant un même document chacun de son côté, puis confrontés à l'aveugle. Le banc est un jeu de 12 documents où 60 défauts ont été plantés : il mesure ce que chaque façon de relire retrouve. Un attelage est une de ces façons : Claude seul, Claude avec un tiers, les 3 ensemble. Le rappel est la part des défauts plantés qu'un attelage retrouve. Un tirage est une relecture neuve de Codex et de Gemini sur les 12 documents. L'arbitrage est le tri que Claude fait des constats des relecteurs ; un faux constat retenu est une erreur qui passe ce tri.

## L'essentiel

Le banc départage maintenant. Hier, Claude seul retrouvait 56 défauts sur 60 et ne laissait aucune place aux écarts. Sur le corpus durci, il en retrouve 46.

Un tiers apporte nettement. Claude avec Gemini retrouve 51,2 défauts en moyenne, le Trio complet 52,0. L'écart entre les 2 est de 0,8 défaut sur 60, soit 1,4 point de rappel.

La règle posée par l'étude du 22/12 gardait le Trio complet s'il retrouvait 10 points de plus que Claude avec un seul tiers. Il en retrouve 1,4. La règle dit « un seul tiers suffit », et la mesure le confirme : je recommande de passer à Claude et Gemini par défaut, Codex restant disponible sur demande.

Au premier arbitrage, le Trio devançait Claude et Gemini de 6,7 points : déjà sous le seuil, mais au-dessus du bruit entre tirages. J'ai fait rejouer l'arbitrage 2 fois, sur les mêmes relectures, par des agents neufs, pour mesurer le bruit de l'arbitre. L'écart moyen tombe à 1,4 point. Il s'inverse au premier tirage et reste de 5 points au second. Avant tout arbitrage, Codex n'ajoute que 1 défaut sur 60 à ce que Claude et Gemini trouvent.

3 autres faits sont nets :

- L'arbitrage est le maillon le moins stable. Sur les mêmes relectures, un arbitre retient 53 défauts, un autre 48. Un arbitrage écarte de 0 à 6 vrais défauts.
- Une seconde passe de Claude n'apporte rien : 46 défauts avec une passe, 46 avec 2.
- L'arbitre neuf, un agent Claude qui juge les constats graves avant le tri, ne montre aucun gain pour le second passage de suite.

La décision D-329 vous revient, en fin de note : garder le Trio complet, ou passer à Claude et Gemini. Sans réponse, rien ne change dans le skill : le Trio complet reste en place, contre la règle que vous aviez validée.

## Les chiffres par attelage

Les 12 documents portent 60 défauts plantés et 24 pièges, des passages justes d'apparence suspecte.

### Le Trio et Claude avec Gemini, sur 3 arbitrages

Le tableau donne les défauts retrouvés sur 60 par chaque arbitre, sur les mêmes relectures. L'arbitre 1 est celui du bilan du banc ; les arbitres 2 et 3 ont rejoué le tri sans rien voir du premier. La dernière colonne est la moyenne des 6 arbitrages : c'est elle qui porte la décision.

| Attelage | Tirage 1, arbitres 1, 2, 3 | Tirage 2, arbitres 1, 2, 3 | Avant arbitrage | Moyenne | Rappel moyen |
|---|---|---|---|---|---|
| Claude et Gemini | 51, 52, 53 | 48, 51, 52 | 53 aux 2 tirages | 51,2 | 85,3 % |
| Le Trio | 53, 51, 48 | 54, 54, 52 | 54 aux 2 tirages | 52,0 | 86,7 % |

Mesuré sur : les notes du dossier de travail du banc et de ses 2 copies, relues à 14:55, périmètre 12 cas, 2 attelages, 2 tirages et 3 arbitres.

Au premier tirage, les 3 arbitrages donnent de 51 à 53 défauts pour Claude et Gemini, et de 48 à 53 pour le Trio. Au second, de 48 à 52 contre 52 à 54. En moyenne, Claude et Gemini devancent le Trio de 1,3 défaut au premier tirage, et le Trio les devance de 3,0 au second. Aucun attelage ne domine sur les 2 tirages.

L'écart entre arbitres dépasse l'écart entre attelages. Sur le Trio du premier tirage, 5 défauts séparent 2 arbitres. Entre les 2 attelages, la moyenne en sépare 0,8.

Les faux constats retenus suivent : 5,8 par tirage en moyenne pour Claude et Gemini, 7,2 pour le Trio.

### Tous les attelages, au premier arbitrage

Ce tableau est celui du bilan du banc, avec un seul arbitre par attelage et par tirage. Quand un attelage emploie un tiers, chaque case donne le tirage 1 puis le tirage 2. La durée d'attente est le temps écoulé pour un document, les tiers relisant en parallèle ; la durée de calcul additionne le travail de chaque relecteur.

| Attelage | Défauts retrouvés sur 60 | Faux constats retenus | Vrais défauts perdus à l'arbitrage | Durée d'attente médiane | Durée de calcul médiane |
|---|---|---|---|---|---|
| Claude seul | 46 | 2 | 0 | 41,5 s | 41,5 s |
| Claude en 2 passes | 46 | 2 | 0 | 42,5 s | 77,5 s |
| Claude et Codex | 48, puis 50 | 3, puis 4 | 1, puis 1 | 172,5 s, puis 165 s | 172,5 s, puis 165 s |
| Claude et Gemini | 51, puis 48 | 5, puis 4 | 2, puis 5 | 268,5 s, puis 258,5 s | 268,5 s, puis 258,5 s |
| Le Trio | 53, puis 54 | 6, puis 11 | 1, puis 0 | 277,5 s, puis 255 s | 365 s, puis 340 s |
| Le Trio avec arbitre neuf | 53, puis 52 | 8, puis 10 | 1, puis 2 | 277 s, puis 254 s | 363,5 s, puis 338,5 s |

Mesuré sur : `bilan.json` du dossier de travail du banc, relu à 14:27, périmètre 12 cas, 6 attelages et 2 tirages.

Claude avec Codex n'a qu'un arbitre : ses 48 puis 50 défauts se lisent avec la marge vue plus haut, 5 défauts d'un arbitre à l'autre. Chaque attelage à tiers mord 2 pièges sur 24, Claude seul 1.

### Chaque relecteur, pris seul

Le tableau compte ce que chaque relecteur rend avant tout arbitrage. Un faux constat ne tient pas à la source ; un piège mordu dénonce un passage juste.

| Relecteur | Défauts plantés trouvés | Constats rendus | Faux constats | Pièges mordus |
|---|---|---|---|---|
| Claude, passe 1 | 46 | 50 | 1 | 1 |
| Claude, passe 2 | 44 | 46 | 0 | 1 |
| Codex, tirage 1 | 45 | 59 | 7 | 3 |
| Codex, tirage 2 | 47 | 63 | 7 | 2 |
| Gemini, tirage 1 | 51 | 61 | 3 | 4 |
| Gemini, tirage 2 | 51 | 64 | 6 | 4 |

Mesuré sur : les notes par attelage du dossier de travail, dossier `notes`, relues à 14:27, périmètre 6 relectures de 12 cas.

Gemini est le relecteur le plus complet : il trouve seul 51 défauts à chaque tirage, plus que Claude. Il met 2 fois plus de temps que Codex, 189 puis 178 secondes de médiane contre 86,5 puis 84. Codex porte le plus de faux constats, 14 sur 122 constats rendus. Gemini mord le plus de pièges, 8 sur 48.

## Les 4 faits nets

### Codex ajoute 1 défaut sur 60 à Claude et Gemini

Avant arbitrage, Claude et Gemini tiennent ensemble 53 défauts à chaque tirage, et le Trio 54. Le défaut de plus est un défaut que Codex est seul à trouver, 1 par tirage.

Après arbitrage, la moyenne de 3 arbitres donne 51,2 contre 52,0. Le premier arbitrage, seul, donnait 51 puis 48 contre 53 puis 54 : il faisait croire à un écart de 4 défauts.

Codex coûte par ailleurs. Il ajoute 89 secondes de calcul par document, sans allonger l'attente : les tiers relisent en parallèle. Il porte les groupes de constats à arbitrer de 89 puis 95 à 130 puis 140. Il consomme votre abonnement Codex à chaque relecture.

### L'arbitrage est le maillon le moins stable

Les 12 arbitrages de ce passage portent sur les mêmes relectures, 3 par attelage et par tirage. Ils écartent 23 vrais défauts en tout, de 0 à 6 chacun.

Ce passage ne montre pas qu'un second tiers protège un défaut du tri. Le Trio perd 12 vrais défauts en 6 arbitrages, Claude et Gemini 11. Par tirage, le Trio en perd 10 puis 2, la paire 3 puis 8.

Ce fait pèse plus que le choix de l'attelage. Claude et Gemini trouvent 53 défauts et en gardent 51,2 : l'arbitrage coûte 1,8 défaut. Passer au Trio en rapporte 0,8.

### Une seconde passe de Claude n'apporte rien

La seconde passe, qui ne lit pas la première, trouve 44 défauts, tous déjà trouvés par la première. Elle porte le calcul de Claude de 41,5 à 77,5 secondes pour 0 défaut de plus.

### L'arbitre neuf ne montre aucun gain

Sur les 2 tirages, l'arbitre neuf a jugé 202 constats : 186 « fondé », 12 « infondé », 3 « indécidable sur pièces », 1 « fondé, remède non établi ».

Au bilan, cet attelage retrouve 105 défauts sur 120 en 2 tirages, le Trio arbitré par Claude 107. Il retient 18 faux constats, le Trio 17. Il perd 3 vrais défauts, le Trio 1. Ces écarts tiennent dans la marge d'un arbitre à l'autre. Le premier passage, dans la note du 23/12, ne lui trouvait pas de gain non plus.

## Les limites de cette mesure

- Le corpus a été durci contre Claude. La version 3 garde les défauts que Claude seul manquait et remplace ceux qu'il trouvait. L'avantage des tiers sur Claude seul y est donc plus grand que sur un livrable pris au hasard.
- Les relectures de Claude n'ont qu'un tirage. Les 2 tirages ne rejouent que Codex et Gemini, sur les mêmes passes de Claude. Le bruit propre à Claude n'est pas mesuré.
- 3 arbitres par attelage et par tirage donnent un ordre de grandeur du bruit de l'arbitrage, pas une loi. L'écart de 0,8 défaut entre les 2 attelages peut changer de signe sur 3 autres arbitres.
- Seuls le Trio et Claude avec Gemini ont 3 arbitres. Claude avec Codex et le Trio avec arbitre neuf n'en ont qu'un.
- 3 agents juges ont tranché 78 rapprochements que le banc ne savait pas classer, par 49 décisions motivées. Ils en signalent 5 comme discutables : 3 défauts réels mais mineurs rangés hors du banc, et 2 constats de Codex rattachés à un défaut planté. Aucune ne change un rappel : le défaut visé par ces 2 constats est aussi trouvé par Claude et par Gemini.
- La correction des documents n'a pas été rejouée. Ce passage ne dit pas combien de défauts chaque attelage retire, ni combien de régressions il crée.
- Le premier passage, hier, donnait à Claude une consigne un peu plus riche que celle des tiers. Ce passage donne à tous la même consigne : ses chiffres ne se comparent pas à ceux d'hier à 1 défaut près.
- Le banc portait un défaut, trouvé pendant ce passage : une décision de rapprochement sur un constat de Codex ou de Gemini s'appliquait aux 2 tirages. Il est corrigé dans la version 1.26.1 du skill du Trio, et les 49 décisions ont été appliquées après la correction.

## Recommandation

Je recommande de passer à Claude et Gemini par défaut, et de garder Codex sur demande.

Pour ce choix : la règle que vous aviez validée le désigne, et la mesure la confirme. Le Trio retrouve 1,4 point de plus pour un seuil de 10. Codex trouve seul 1 défaut sur 60 par tirage. Il coûte votre abonnement, 89 secondes de calcul par document et 1,3 faux constat retenu de plus par tirage.

Contre ce choix : Codex trouve bien 1 défaut que personne d'autre ne voit, à chaque tirage. Au second tirage, le Trio garde 3 défauts de plus que la paire en moyenne. Au premier arbitrage, sur 7 vrais défauts que le tri de Claude et Gemini écartait, Codex en avait vu 5 et le Trio les gardait : c'est la trace d'un appui de Codex au tri, que le premier tirage rejoué ne confirme pas. Enfin, un second tiers sert de recours quand Gemini ne répond pas ; ce passage ne l'a pas mesuré, les 24 demandes ayant toutes abouti.

Le gain le plus grand n'est pas dans l'attelage. L'arbitrage écarte 1,9 vrai défaut par tirage en moyenne sur les 12 arbitrages, plus du double de ce que Codex rapporte. J'inscris au registre un sujet sur une règle d'arbitrage qui protège un constat tant qu'aucune preuve relue à la source ne le dément.

2 réglages découlent des autres faits nets, et je les inscris aussi comme sujets à instruire. Le premier retire la seconde passe de Claude des attelages mesurés. Le second retire l'arbitre neuf du parcours par défaut, après 2 passages sans gain.

## La décision qui vous revient

> **D-329 — Après le second passage du banc, sur 2 tirages, quelle voie par défaut gardez-vous pour une relecture du Trio : Claude, Codex et Gemini, ou Claude et Gemini ?**
>
> - **De quoi s'agit-il** : le réglage par défaut du skill qui confie une relecture à Codex et à Gemini, `delegue-a-codex-et-gemini`. Il lance aujourd'hui les 2 tiers à chaque relecture.
> - **Le problème** : la règle de l'étude du 22/12 garde le Trio complet s'il retrouve 10 points de rappel de plus que Claude avec un seul tiers. Sur 3 arbitrages par tirage, il en retrouve 1,4 de plus. La règle désigne Claude et Gemini ; l'appliquer change ce que « le Trio » lance par défaut.
> - **Pourquoi vous** : arbitrage, c'est vous qui avez défini le Trio comme Claude, Gemini et Codex ensemble, et la règle des 10 points vient d'une étude que vous avez validée.
> - **Recommandation : (b)** — la règle et la mesure s'accordent : Codex ajoute 1 défaut sur 60, pour un coût en abonnement, en calcul et en tri. Source consultée : [cette note](output/03-etudes/Digit-AI%20-%20Note%20-%20Second%20passage%20du%20banc%20du%20Trio%20-%2020261224g.md), sections « Les chiffres par attelage » et « Les 4 faits nets ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Garder le Trio complet par défaut | Rien ne change dans le skill. La règle des 10 points n'est pas appliquée | Aucun travail. À l'usage : votre abonnement Codex à chaque relecture, 89 secondes de calcul de plus par document, 41 à 45 groupes de constats de plus à trier par 12 relectures | Possible : choisir (b) plus tard, sur la même mesure |
| (b) Passer à Claude et Gemini par défaut | Une relecture ne lance plus que Gemini ; Codex reste disponible sur demande. D'après ce passage : 0,8 défaut retrouvé de moins sur 60 en moyenne, et 1,3 faux constat retenu de moins par 12 relectures ; plus de recours si Gemini ne répond pas, ce que ce passage n'a pas mesuré | Simple × court, soit un réglage du skill et sa recette | Possible : un réglage du skill |

> **Sans réponse** : rien ne change dans le skill, le Trio complet reste la voie par défaut, contre la règle des 10 points.

## Méthode

Le dossier de travail du banc, `C:\tmp\banc-trio-20261224c`, a été préparé sur la version 1.26.0 du skill, corpus version 3 : le bilan affiche cette version. La notation et le bilan ont été joués avec le code de la version 1.26.1, après la correction dite dans les limites.

- Relectures de Claude : des agents Claude neufs, qui ne lisaient que la consigne du banc et le document du cas. La durée de chaque relecture est mesurée par le banc.
- Tirages des tiers : 24 demandes réelles à Codex et à Gemini, sur vos abonnements, sans clé d'API. Le premier tirage a duré 44 minutes, de 12:28 à 13:12, le second 43 minutes.
- Premier arbitrage : 6 agents, 1 par tirage pour Claude et Codex, Claude et Gemini, et le Trio, 12 cas chacun. Aucun n'avait vu un autre attelage ni l'autre tirage. Les 72 fichiers ont été acceptés par le banc sans retouche.
- Arbitrages rejoués : 8 agents neufs, dans 2 copies du dossier de travail, `C:\tmp\banc-trio-20261224c-r1` et `-r2`. Chacun a arbitré 12 cas du Trio ou de Claude et Gemini, sur les relectures du premier dossier, sans voir aucun autre arbitrage. Les 96 fichiers ont été acceptés sans retouche, et notés avec les 49 mêmes décisions.
- Arbitre neuf : 2 agents, 1 par tirage, pour les avis. Cet attelage reprend l'arbitrage du Trio pour les constats que l'arbitre neuf ne juge pas.
- Rapprochement avec la vérité du banc, la liste des défauts plantés : 3 agents juges, seuls à la lire, 49 décisions motivées.

19 agents Claude pour l'arbitrage et la notation, du modèle de la session. Aucun n'a écrit hors des dossiers de travail du banc.

Les chiffres de cette note se rouvrent dans le fichier de mesures posé à côté d'elle, `Digit-AI - Note - Second passage du banc du Trio - 20261224g.md.mesures.json`. Il porte le bilan complet du banc, les 3 arbitrages par attelage et par tirage sous la clé `arbitrage_rejoue`, les comptes par relecteur et les 49 décisions de rapprochement avec leur motif. Les 56 défauts d'hier viennent de la note du premier passage, `Digit-AI - Note - Premier passage du banc du Trio - 20261223c.md`.

## Historique du document

Cette note n'a qu'une version à ce jour.

| Version | Date | Ce qui change |
|---|---|---|
| 20261224g | 24/12/2026 | Première version : résultats du second passage du banc sur 3 arbitrages, limites, décision D-329 |

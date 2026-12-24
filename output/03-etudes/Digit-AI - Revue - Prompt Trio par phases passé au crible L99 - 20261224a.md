---
role: revue L99 du prompt « le Trio travaille-t-il par phases consolidées ? », en 8 chapitres, avec le prompt réécrit et son contrat de sortie
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Prompt « Trio par phases » passé au crible L99 — 20261224a

Écrite pour le porteur de la Factory, qui a demandé le 24/12/2026 : « Améliore ce prompt ». Le prompt soumis décrit un fonctionnement du Trio en 4 points et demande d'en étudier l'existence et la pertinence. Le Trio désigne Claude, Codex et Gemini travaillant sur une même demande, par le skill `delegue-a-codex-et-gemini`.

La revue suit les 8 couches de la méthode L99. Le chapitre 8 porte ce qui vous sert : le score, le prompt réécrit, ce qu'il change à votre texte, et ce qu'il vous reste à valider.

## Chapitre 1 — OODA : ce que le prompt demande, et sa note de départ

Votre prompt pose une vraie question et la bonne : il ne suppose pas que le fonctionnement existe, il demande de le vérifier. Il perd pourtant 68 points sur 100, presque tous au même endroit : il ne dit ni ce qu'il attend comme réponse, ni comment juger qu'un fonctionnement est « pertinent ».

**Observe.** Le prompt porte 3 choses. Une question d'existence : « est-ce qu'on a le fonctionnement ? ». Une description en 4 points : chaque modèle « repart du postulat de départ », le Trio « se challenge et avance avec la consolidation du meilleur », cela « à chaque phase », puis « utilisation de ISTO par le Trio ». Une demande d'étude : « Etudie l'existence et/ou la pertinence », « valide et/ou propose une ou plusieurs alternatives », pour « optimiser / améliorer / corriger » le Trio « sur les différentes demandes de l'utilisateur ».

Contraintes de forme du prompt soumis : aucune contrainte de forme. Le prompt ne fixe ni livrable, ni longueur, ni ordre des parties.

**Orient.** Vous décrivez un Trio qui avance par étapes, comme une équipe en revue de jalon : 3 productions indépendantes, une confrontation, une version commune, puis la phase suivante. Le Trio installé ne travaille pas ainsi : il confronte une fois par demande. Votre question arrive le lendemain du premier passage du banc, où le Trio complet n'a pas fait mieux que Claude avec un seul tiers. L'objectif profond est donc de savoir si un Trio plus présent, à chaque phase, rendrait de meilleurs livrables, ou s'il coûterait seulement plus cher.

**Decide.** 3 façons de répondre se présentent. La première : une étude sur pièces, qui lit le skill et ses journaux, et juge la pertinence sur les mesures déjà faites. La deuxième : la même étude, complétée d'un essai réel du fonctionnement décrit sur un petit sujet. La troisième : demander au Trio de juger son propre fonctionnement, sans essai.

**Act.** Je retiens la deuxième. L'existence se prouve sur pièces, ligne de code à l'appui. La pertinence, elle, ne se prouve pas par un raisonnement : aucune mesure ne porte aujourd'hui sur un Trio à plusieurs confrontations. Un essai borné donne au moins un fait, à condition de dire qu'un essai n'est pas une mesure.

**Étalon.** Le prompt idéal pour cette intention nomme les 4 affirmations à juger, fixe les verdicts possibles et la preuve exigée, pose les critères de la pertinence avant l'étude, borne l'essai, interdit de modifier le skill, nomme le livrable et finit sur une décision.

Le tableau note votre prompt sur les 6 dimensions de la méthode. Chaque ligne donne les points obtenus sur les points possibles, puis la raison.

| Dimension | Note | Raison |
|---|---|---|
| Clarté de l'intention | 11 sur 20 | La question et la demande d'étude sont nettes ; « repart du postulat » et « le meilleur » se lisent chacun de 2 façons |
| Spécification | 4 sur 20 | Ni livrable, ni lecteur, ni longueur, ni forme de la réponse |
| Garde-fous et contraintes | 3 sur 15 | Rien n'interdit de modifier le skill, ni ne borne le coût de l'étude |
| Ancrage et contexte | 6 sur 15 | Le Trio et ISTO sont nommés ; aucune source, aucune étude déjà faite n'est citée |
| Vérifiabilité de la sortie | 3 sur 15 | « valide et/ou propose » n'a aucun critère : toute réponse y satisfait |
| Robustesse | 5 sur 15 | « et/ou » répété 2 fois laisse l'exécutant choisir ce qu'il traite |

Note de départ : 32 sur 100. Aucun défaut n'est bloquant : le prompt s'exécute, il rend seulement une réponse impossible à juger.

## Chapitre 2 — Chainlogic : la chaîne que le prompt décrit, et ses 4 ruptures

Le fonctionnement que vous décrivez est une chaîne, et c'est dans ses maillons que se logent les ambiguïtés. La chaîne se lit ainsi : si chaque modèle part de la demande d'origine, alors 3 productions indépendantes existent ; si le Trio les confronte, alors une version consolidée en sort ; si cela se rejoue à chaque phase, alors chaque phase part d'une base déjà contrôlée ; donc le contrôle final par ISTO ne trouve plus que des écarts d'intention.

- Première rupture : « repart du postulat de départ » contredit « avance avec la consolidation ». À la phase 2, un modèle part-il de la demande d'origine ou de la version consolidée de la phase 1 ? Les 2 lectures donnent 2 fonctionnements différents.
- Deuxième rupture : « la consolidation du meilleur » ne dit pas qui juge, ni si l'on choisit une production ou si l'on en fond 3. Le maillon suivant en dépend entièrement.
- Troisième rupture : « à chaque phase » suppose que toute demande a des phases. Une relecture, une image ou une transcription n'en ont pas.
- Quatrième rupture : le contrôle ISTO arrive en fin de chaîne, alors que la méthode ISTO commence par capturer la demande avant de produire. Un contrôle de fin ne rattrape pas une demande mal comprise au départ.

## Chapitre 3 — Blindspots : l'inventaire des défauts

Le prompt a 10 défauts majeurs et 2 mineurs, sans bloquant. Le tableau est l'inventaire de référence de la revue : une ligne par défaut, classée par gravité, avec le chapitre qui l'a trouvé. Le chapitre 8 ferme chaque défaut majeur par son numéro.

| N° | Défaut | Gravité | Trouvé au |
|---|---|---|---|
| 1 | « repart du postulat de départ » : 2 lectures, à la première phase seulement ou à chaque phase | majeur | chapitre 2 |
| 2 | « le meilleur » : ni juge, ni critère, ni choix entre sélection et fusion | majeur | chapitre 2 |
| 3 | Les phases ne sont pas énumérées (« Conception... »), et « Cadrage » n'est pas une étape nommée de la Factory | majeur | chapitre 4 |
| 4 | Aucun critère de pertinence : ni gain attendu, ni coût, ni risque | majeur | chapitre 1 |
| 5 | Aucun livrable, aucun lecteur, aucune décision attendue en sortie | majeur | chapitre 1 |
| 6 | « les différentes demandes » : les types de demande ne sont pas nommés, alors que le fonctionnement ne peut pas s'appliquer à tous | majeur | chapitre 2 |
| 7 | Aucun garde-fou : rien n'empêche l'étude de modifier le skill, ni de lancer le Trio sans borne | majeur | chapitre 6 |
| 8 | « utilisation de ISTO par le Trio » : 9 qualités attendues, toutes en mots vagues, sans contrôle nommé ; et Codex et Gemini n'ont aucun des outils d'ISTO | majeur | chapitre 4 |
| 9 | Les études déjà faites sur le Trio ne sont pas citées : l'exécutant les refera, ou les ignorera | majeur | chapitre 4 |
| 10 | Rien ne protège contre la complaisance : le prompt décrit le fonctionnement souhaité, l'exécutant sera tenté de le valider | majeur | chapitre 5 |
| 11 | « et/ou » employé 2 fois : l'exécutant peut ne traiter que l'existence | mineur | chapitre 1 |
| 12 | Fautes de frappe (« fonctionnemeent », « manquament ») | mineur | chapitre 1 |

## Chapitre 4 — Factcheck : ce que le prompt tient pour vrai

Le prompt interroge, il n'affirme presque rien ; mais sa description porte 5 prémisses, et 3 sont fausses ou seulement vraies en partie sur le skill installé. Mesures du 24/12/2026 entre 09:51 et 09:54, sur la version 1.25.1 du skill.

- « le Trio » existe → vrai. `agent-tiers.mjs etat --verifier` rend PRET, avec Codex et Gemini disponibles.
- « Chaque LLM repart du postulat de départ » → vrai en partie. En conception, les 3 modèles reçoivent le même brief (`SKILL.md` : « Le brief de `concevoir` est le même pour les 3 »). Sur une question, Claude écrit sa réponse avant de lire les autres. Sur un document, non : Claude écrit seul, et les 2 tiers relisent son texte. Or 50 des 53 demandes du journal sont des relectures.
- « A chaque étape, le Trio se challenge » et « à chaque phase » → faux. Les mots « phase », « cadrage » et « consolid » ont 0 occurrence dans `trio.mjs`, `confronter.mjs`, `agent-tiers.mjs`, `SKILL.md` et `lanceur.md`. Le Trio confronte une fois par demande.
- « utilisation de ISTO par le Trio » → faux. ISTO existe (`references/INTENTION.md`, version 3.1.1), et c'est la session Claude qui l'applique, sous les hooks de la Factory. Codex et Gemini n'ont ni ces hooks ni ce référentiel. Le skill ne cite ISTO que pour dater ses propres évolutions.

Prémisses désignant un concept par un nom commun :

- « Cadrage » (une phase) → invérifiable ; fonction : fixer ce que la demande attend avant de produire ; candidats : `references/INTENTION.md` section 1 « Capturer avant de produire » (retenu en partie : elle capture la demande, sans être une phase du Trio) / étape « Conception » de `CLAUDE.md`, section « Lancement d'un run » (écarté : c'est l'étape que le prompt nomme après le cadrage) / `references/ETAPES-RUN.md:270`, fichier `CADRAGE-DESIGN.md` (écarté : cadrage du seul design) ; question au porteur : votre « Cadrage » est-il la capture de la demande par ISTO, ou une étape à part ?

Prémisse d'accès. Le prompt désigne des ressources que l'exécutant ouvrira : le skill installé, ses 2 journaux, le référentiel ISTO. Accès mesuré le 24/12/2026 à 09:54, identité : la session du poste Dell-XPS-16, en lecture seule. Les 19 fichiers nommés par le prompt réécrit sont présents ; contrôle positif : le journal des gestes se lit, 159 lignes. Aucune ressource distante : aucune autre famille d'accès à essayer.

Les 3 prémisses fausses ou partielles ne sont pas remontées en bloquant : le prompt les pose en question, pas en fait acquis. Elles fondent les défauts 3, 8 et 9 de l'inventaire.

## Chapitre 5 — Premortem : 5 façons dont l'étude décevrait

Le risque premier n'est pas une étude fausse, c'est une étude polie : elle vous rendrait votre description, validée. Les 5 causes sont classées de la plus probable à la moins probable.

1. La complaisance. L'exécutant lit un fonctionnement décrit par le porteur, le trouve « pertinent », et propose de le construire. Mécanisme : aucun critère ne lui permet de dire non. Mitigation : critères de pertinence fixés d'avance, et l'interdit écrit de conclure parce que le porteur le décrit. C'est le défaut 10, neuf, remonté à l'inventaire.
2. L'existence récitée. L'exécutant répond de mémoire que le Trio « confronte et consolide », sans ouvrir le code. Mécanisme : le skill emploie des mots proches (« confronter », « arbitrer »). Mitigation : chaque verdict porte un fichier et une ligne, ou un compte du journal.
3. Le coût oublié. L'étude recommande une confrontation à chaque phase sans dire ce qu'elle coûte. Mécanisme : une relecture du Trio dure 354 secondes de médiane au bilan du 23/12 ; sur 3 phases, ce temps triple, sans compter l'arbitrage. Mitigation : un calcul de coût exigé au contrat.
4. La consolidation qui nivelle. L'étude adopte « le meilleur » sans dire comment on le choisit. Mécanisme : au banc du 23/12, l'arbitre neuf a jugé « fondé » 110 constats sur 123, et le 18/12 Claude reconnaissait sa propre variante. Mitigation : les 2 lectures de la consolidation jugées à part, avec le juge et le critère.
5. L'étude qui construit. L'exécutant, convaincu, modifie le skill pour y ajouter les phases. Mécanisme : la session a un mandat permanent d'écriture dans les forges. Mitigation : lecture seule écrite dans le prompt, et une décision posée au porteur.

## Chapitre 6 — Wargame : 3 lecteurs attaquent la réécriture

La direction de réécriture tient face aux 3 attaques, à une réserve près : l'essai.

L'utilisateur exigeant veut une réponse en tête, pas une dissertation : oui, non ou en partie, pour chacun des 4 points, puis ce que vous devez décider. Le prompt réécrit ouvre donc le livrable par 4 phrases de verdict et le ferme par une décision.

L'expert du domaine relève que le fonctionnement décrit mélange 2 familles connues : l'ensemble, où plusieurs modèles répondent à la même question et où l'on choisit, et la chaîne, où la sortie de l'un nourrit l'autre. L'étude du 22/12 rapporte des gains publiés de -8,6 à +18,1 points pour l'ajout de modèles, et note qu'une auto-correction sans retour externe dégrade. Une chaîne de consolidations est exposée à ce second effet : chaque phase hérite des erreurs de la précédente. La réécriture en fait un risque à juger, nommé.

Le contradicteur cherche la conformité paresseuse. Il rendrait un tableau d'existence rempli de « existe en partie », 2 alternatives de pure forme (« le même, plus léger »), et une recommandation prudente. La réécriture y répond par la preuve exigée case par case et par une prise de position par affirmation. Sa réserve porte sur l'essai : un seul sujet, jugé par un agent Claude, peut donner raison au hasard. La réécriture le garde, parce qu'aucun autre fait n'existe sur un Trio à plusieurs confrontations, et lui fait écrire sa propre limite.

Lentille de robustesse : non déclenchée, le prompt est une demande d'étude lancée une fois, pas une consigne d'agent ni un gabarit. Un point de calibrage vaut pourtant : Codex et Gemini relisent sans commande ni accès au web ; l'étude leur donne donc un dossier de sources, comme le prévoit le skill.

## Chapitre 7 — Deepthink

Prompt lancé une fois : les effets d'échelle du prompt lui-même ne sont pas pertinents, couche non déclenchée. Les effets d'échelle du fonctionnement étudié, eux, sont l'objet de l'étude : le calcul de coût de sa partie 2 les porte.

## Chapitre 8 — Synthèse : la note mesurée, le prompt réécrit et ce qu'il vous reste à valider

Le prompt réécrit vaut 90 sur 100, note mesurée par 2 relecteurs qui n'avaient pas vu cette analyse, contre 32 pour votre texte. Il reste une chose à trancher avant de le lancer : l'essai réel, que votre demande ne nommait pas et que je recommande.

**Pourquoi la revue a tourné en boucle.** Le mode boucle s'est ouvert d'office : le prompt réécrit lancera un mandat, une étude qui mobilise Codex et Gemini. Dans ce mode, chaque version est notée par des agents neufs, et chaque défaut grave qu'ils rendent est recompté à la source avant d'être corrigé.

Le tableau donne une ligne par version du prompt. La note est la moyenne des 2 relecteurs ; les défauts sont ceux qui tiennent au recompte.

| Passe | Note mesurée | Bloquants | Majeurs retenus | Écartés au recompte | Mots | Décision |
|---|---|---|---|---|---|---|
| 1 | 79,5 (78 et 81) | 0 | 6 | 0 | 2 064 | continuer |
| 2 | 88 (86 et 90) | 0 | 1 | 0 | 2 457 | continuer |
| 3 | 90 (90 et 90) | 0 | 1 | 0 | 2 465 | arrêter |

Aux passes 2 et 3, chaque relecteur lisait les 2 versions sans savoir laquelle était la plus récente : les 4 jugements préfèrent la version corrigée. La longueur passe de 2 064 à 2 465 mots, soit 19 % de plus : les ajouts portent les cas que les relecteurs ont trouvés, dont une relecture restée ouverte qui aurait fait refuser l'étude.

**Raison de l'arrêt.** La boucle s'arrête à la passe 3, sa borne : aucun défaut grave ne porte sur le texte écrit par la dernière correction. Un défaut majeur plus ancien restait ouvert : le point 1 du contrat disait « l'un des 3 verdicts » alors que le prompt en pose 2 jeux. Je l'ai repris après la boucle, avec 2 retouches de détail. Ces 3 retouches n'ont pas été relues à l'aveugle.

**Diagnostic.** Votre prompt pose la bonne question et ne suppose pas la réponse. Il ne dit ni ce qu'il attend en retour, ni comment juger qu'un fonctionnement est pertinent. Et il décrit le fonctionnement souhaité : sans garde, l'étude vous l'aurait rendu validé.

**Ce que la revue vous apprend déjà.** Le fonctionnement par phases n'existe pas dans le skill installé : le Trio confronte une fois par demande, et 50 demandes sur 53 sont des relectures où Claude écrit seul. Le départ commun existe en conception et sur une question. ISTO est appliqué par la session Claude, pas par le Trio. L'étude le prouvera ligne à ligne et jugera s'il faut changer cela.

### Le prompt réécrit

Il est livré dans son propre fichier, prêt à coller : `output/04-plans/Digit-AI - Prompt - Fonctionnement du Trio par phases - 20261224a.md`. Il cite votre demande mot pour mot, découpe votre description en 4 affirmations nommées, et demande pour chacune une preuve d'existence, un jugement de pertinence sur 3 critères fixés d'avance, puis une position : à garder, à corriger ou à écarter.

Il s'ouvre par une étape 0 qui remesure tout ce que cette revue a mesuré : la version du skill, les agents disponibles, les journaux, la version d'ISTO, les études déjà faites, et les relectures restées ouvertes. Son livrable suit les règles de nommage du pilot : R-4 *(le nom du projet ouvre le nom du fichier)* et R-25 *(le type, ici « Étude », est le premier mot du deuxième segment)*.

Le fichier livré porte le prompt sans l'essai, et l'essai dans un bloc à part : c'est la décision D-328, plus bas.

### Mots vagues de votre demande

Chaque mot vague devient un fait que le contrat juge, ou sort du texte.

- « le meilleur » → fait vérifiable : une production choisie sur une rubrique écrite avant de voir les productions, par un juge qui n'en a écrit aucune.
- « bouclée, complète, juste, exhaustive, de qualité, sans oubli, sans incohérence, sans manquement, sans incompréhension » → fait vérifiable : pour chacune des 9 qualités, le contrôle d'ISTO ou l'oracle qui la vérifie aujourd'hui, ou la mention « aucun contrôle ne la vérifie ».
- « optimiser / améliorer / corriger » → fait vérifiable : pour chaque fonctionnement comparé, un effet attendu avec sa preuve, ou la mention « sans mesure ».
- « pertinence » → fait vérifiable : 3 critères, ce que le fonctionnement apporterait, ce qu'il coûterait, ce qu'il risquerait.

### Contrat de sortie

Le prompt embarque un contrat de 13 points, que l'exécutant joue avant de vous remettre l'étude. Les plus utiles pour vous : 4 phrases de verdict en tête ; un tableau d'existence de 4 lignes et 6 colonnes où chaque case a sa preuve ; un calcul de coût écrit ; au moins 4 fonctionnements comparés ; une position par affirmation ; une décision à 3 options distinctes ; aucune modification du skill.

La forme se juge par les oracles nommés au contrat : `oracle-ecriture.mjs` du pilot, et le lanceur de `quality-oracles`, qui joue `check_markdown.py` *(le contrôle de lisibilité d'un document Markdown)*. Le livrable n'a qu'un format, le Markdown ; aucune voie de repli n'est prévue.

### Protocole de tests du livrable

Le livrable est un document : il se teste contre son contrat chiffré. Le prompt prescrit 3 passes de correction au plus, puis une remise avec la liste des points encore en échec. Il prescrit aussi le test du lecteur : un agent qui n'a pas écrit l'étude reçoit votre demande et l'étude seules, et dit si la décision se prend sans autre pièce.

### Changements tracés, défaut par défaut

Comment lire ce tableau : une ligne par changement du prompt réécrit ; la deuxième colonne donne le numéro du défaut de l'inventaire qu'il ferme ; la troisième dit si l'ajout vient de vos mots, cités, ou d'une déduction.

| Changement | Ferme le défaut | Origine |
|---|---|---|
| 4 affirmations nommées, les 2 lectures de « repart du postulat » et de « le meilleur » jugées à part | 1 et 2 | demandé : « Chaque LLM repart du postulat de départ », « la consolidation du meilleur » |
| Phases relevées dans les étapes d'un run, « Cadrage » rapproché d'une étape ou gardé tel quel | 3 | demandé : « Postulat de départ ⇒ Consolidation du Trio ⇒ Cadrage » |
| 3 critères de pertinence fixés d'avance | 4 | demandé : « la pertinence de ce fonctionnement » |
| Livrable nommé, lecteur dit, sections ordonnées, 2 500 mots au plus | 5 | déduit, manière d'exécuter |
| Tableau par type de demande, 6 colonnes | 6 | demandé : « sur les différentes demandes de l'utilisateur » |
| Lecture seule sur le skill, bornes de coût, aucun nom de client chez un tiers | 7 | déduit, manière d'exécuter |
| 9 qualités reliées chacune à un contrôle | 8 | demandé : « s'assurer que la boucle est bouclée, complète, juste » |
| 5 études déjà faites à lire et à citer | 9 | déduit, manière d'exécuter |
| Interdit de conclure parce que le porteur le décrit | 10 | déduit, manière d'exécuter |
| Au moins 2 alternatives, une position par affirmation, une recommandation | 11 | demandé : « valide et/ou propose une ou plusieurs alternatives » |
| Une décision posée en fin d'étude | 5 | déduit : la Factory fait finir une étude sur une décision |
| Un essai réel du fonctionnement décrit | 4 | déduit, contenu ajouté : décision D-328 |

### Écarts à la lettre

Le prompt réécrit s'écarte de votre texte à 6 endroits. Les 5 premiers changent la façon de faire l'étude : ils se valident avec le prompt, un par un. Le sixième ajoute un contenu que vous n'avez pas demandé : il fait l'objet d'une décision à part.

| Vous avez écrit | Je propose | Pourquoi | Catégorie |
|---|---|---|---|
| « existence et/ou la pertinence » | L'existence et la pertinence, toutes les 2 | « et/ou » laisse l'exécutant n'en traiter qu'une | manière d'exécuter |
| « valide et/ou propose » | Une position par affirmation, et au moins 2 alternatives dans tous les cas | Une validation sans alternative ne vous laisse aucun choix | manière d'exécuter |
| « Chaque LLM repart du postulat de départ » | Les 2 lectures jugées, à la première phase seulement ou à chaque phase | Votre phrase ne dit pas laquelle vous visez | manière d'exécuter |
| « la consolidation du meilleur » | Choisir la meilleure production, ou fondre les 3 : les 2 jugées | Même raison | manière d'exécuter |
| « utilisation de ISTO par le Trio » | Les 9 qualités reliées à un contrôle existant, et la question de savoir qui applique ISTO | Codex et Gemini n'ont pas les outils d'ISTO | manière d'exécuter |
| (rien sur un essai) | Un essai réel, borné à 1 sujet | Aucune mesure n'existe sur un Trio à plusieurs confrontations | contenu ajouté : décision D-328 |

### La décision qui vous revient

> **D-328 — Le prompt de l'étude « Fonctionnement du Trio par phases » doit-il faire jouer un essai réel du fonctionnement décrit, que votre demande ne nommait pas ?**
>
> - **De quoi s'agit-il** : un paragraphe du prompt réécrit, dans `output/04-plans/Digit-AI - Prompt - Fonctionnement du Trio par phases - 20261224a.md`. Il fait produire une note d'une page de 3 façons, par Claude seul, par le Trio actuel et par le fonctionnement que vous décrivez, puis les fait classer à l'aveugle.
> - **Le problème** : sans essai, la pertinence se juge sur des mesures qui portent toutes sur un Trio à une seule confrontation. Avec l'essai, l'étude consomme 3 demandes de plus à Codex et à Gemini sur vos abonnements, et ajoute à son livrable une section que vous n'avez pas demandée.
> - **Pourquoi vous** : arbitrage, votre demande dit « Etudie », sans dire si l'étude peut jouer le fonctionnement pour de vrai.
> - **Recommandation : (a)** — un seul essai ne prouve rien, mais c'est le seul fait que l'étude aura sur le fonctionnement que vous décrivez. Source consultée : [le prompt et son bloc d'essai](output/04-plans/Digit-AI%20-%20Prompt%20-%20Fonctionnement%20du%20Trio%20par%20phases%20-%2020261224a.md), section « Le bloc de l'essai ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Ajouter l'essai borné à 1 sujet | Vous collez le bloc de l'essai dans le prompt avant de le lancer ; l'étude compare 3 notes et dit qu'un essai n'est pas une mesure | Simple × court : 3 demandes au Trio prévues, 6 au plus | Possible : l'essai ne change rien au skill |
| (b) Ajouter l'essai, porté à 3 sujets | Je réécris le bloc pour 3 sujets ; l'étude y gagne un début de mesure, pour 9 demandes au Trio prévues | Moyen × moyen | Possible : même raison |
| (c) Ne pas ajouter l'essai | Vous lancez le prompt tel qu'il est livré ; l'étude dit ce qu'un essai devrait comparer, sans le jouer | Nul | Possible : choisir une autre option plus tard |

> **Sans réponse** : (c), le prompt se lance sans l'essai.

## Historique du document

Cette revue n'a qu'une version à ce jour.

| Version | Date | Ce qui change |
|---|---|---|
| 20261224a | 24/12/2026 | Première version : revue en 8 chapitres, 3 passes de relecture aveugle, décision D-328 |

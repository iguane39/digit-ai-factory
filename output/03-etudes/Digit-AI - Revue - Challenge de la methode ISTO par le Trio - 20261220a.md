---
role: challenge de la méthode ISTO par le Trio ; défauts arbitrés, corrections, évolutions, retraits et version corrigée proposée
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Challenge de la méthode ISTO par le Trio — 20261220a

Écrite pour le porteur de la Factory, qui a demandé le 20/12/2026 : « Je trouve la méthode ISTO peu pertinente dans son
approche, elle ne répond pas aux objectifs qui lui étaient fixés. Fais challenger le Trio sur ISTO pour identifier ses
défauts, ainsi que les corrections, évolutions et améliorations à mettre en oeuvre. »

ISTO (Intention, Stratégie, Tactique, Opération) est la méthode du pilot qui doit faire servir l'intention du demandeur, et
non la lettre de sa demande (`references/INTENTION.md`, version 2.1.0). Le Trio désigne Claude, Codex et Gemini travaillant
sur une même demande, chacun de son côté, puis confrontés à l'aveugle.

## Le verdict

Les 3 membres donnent raison à votre jugement, chacun de son côté. ISTO ne remplit pas son objectif. Notes d'adéquation sur
100 : Claude 35, Codex 35, Gemini 24.

La cause est dans la conception de la méthode, pas seulement dans son application. ISTO a pris un problème de compréhension
du demandeur pour un problème de traçabilité du producteur. Il contrôle avec soin les liens entre des éléments que l'auteur
a écrits lui-même. Le premier maillon, l'usage réel du résultat, reste deviné et rarement validé.

Les défauts d'application en découlent : 1 seule cascade de produit, invalide ; 55 alertes de relecture sans réponse sur
106 ; du code changé avant la validation de l'intention. Faute d'indicateur, personne ne pouvait voir que la méthode ne
réduisait pas les reprises.

Les bonnes intuitions sont à garder : citer les mots du demandeur, justifier un choix par l'alternative écartée, déclarer
contraintes et non-objectifs. La version corrigée proposée les garde et retire le reste du cœur :
[Digit-AI - Proposition - ISTO 3.0 projet de referentiel - 20261220b](Digit-AI%20-%20Proposition%20-%20ISTO%203.0%20projet%20de%20referentiel%20-%2020261220b.md).

## Les objectifs fixés à ISTO, et leur état

Le tableau reprend les 4 objectifs du 01/09/2026 et dit, pour chacun, s'il est atteint au 20/12/2026.

| Objectif fixé le 01/09/2026 | État au 20/12/2026 | Preuve |
|---|---|---|
| La définition d'une demande capture l'intention initiale (TF-0791) | non atteint : l'intention est écrite par l'auteur, sans moyen de la découvrir | 71 restitutions sur 71 portent une intention de leur auteur (règle S51 de l'oracle des restitutions) |
| Le résultat correspond à l'intention, vérifié par un test rétro | non atteint : le test rétro vérifie la chaîne écrite, pas l'usage | 5 livrables refusés pour un écart d'intention après un « sert » de la relecture, du 13/11 au 07/12 |
| Une étude explique ce qu'on peut faire et pourquoi ces choix (refus fondateur) | partiel : la justification par l'alternative existe, la partie « usages » manque | le gabarit d'étude d'opportunité n'a aucune section « ce qu'on peut faire, pour quels usages » |
| La règle vaut pour tous les types de demande | appliquée en forme, sans effet mesuré | aucun indicateur des reprises, ni avant ni après le 01/09 |

Mesuré sur : `references/INTENTION.md`, `references/RELECTURE-INTENTION.md`, le registre `todo/TODO.jsonl`, le relevé de
`todo/relectures-intention.jsonl` et les produits du parc du poste, relus de 12:05 à 12:15, périmètre 366 relectures et 6
produits à exigences.

## Les défauts retenus

8 graves, 8 majeurs, 4 mineurs, après fusion des constats qui disaient la même chose sous 2 titres. La colonne « Vu par »
compte les membres qui l'ont trouvé seuls.

| N° | Gravité | Défaut | Preuve relue à la source | Vu par |
|---|---|---|---|---|
| 1 | grave | ISTO ne mesure pas son propre effet : aucun indicateur des reprises pour écart d'intention | le seul critère de revue (1 alerte sur 2 confirmée) n'a jamais pu se calculer : 1 confirmée, 2 infirmées, 55 sans réponse sur 106 | 3 |
| 2 | grave | La méthode outille la traçabilité, pas la découverte de l'intention | le niveau Intention tient en 5 lignes, la chaîne et son oracle en plus de 200 | 1 (Claude), repris par le diagnostic de Gemini |
| 3 | grave | L'intention est reformulée et tenue pour validée par l'auteur lui-même | la cascade du Trio a été codée en 4 versions sur une intention « à valider », D-305 sans réponse | 2 |
| 4 | grave | Le test rétro est joué par celui qui a construit la chaîne : il retrouve ce qu'il y a mis | `INTENTION.md` ligne 65 : la remontée part de l'intention écrite par l'auteur | 1 (Claude) |
| 5 | grave | Les contrôles jugent la présence et les liens, jamais le sens, comme ceux que l'étude fondatrice avait passés | l'oracle de cascade déclare « voit le lien, pas le sens » ; S51 juge la « présence des deux pièces » | 3 |
| 6 | grave | La relecture d'intention juge contre la lettre de la demande, à l'inverse du but d'ISTO | sa consigne : un recadrage non autorisé « est une dérive, même annoncé, justifié ou validé » ; un ajout visible non demandé est « un écart majeur » | 2 |
| 7 | grave | Une étude peut rendre un verdict sans donner au lecteur de quoi décider | le refus fondateur demande « pour quels usages » ; le gabarit d'étude n'a pas de section qui y répond | 2 |
| 8 | grave | Chaque raté ajoute une règle de cas, jamais une cause | document corrigé d'un challenge, 2 options d'une proposition, capacité d'une suite : 3 symptômes de la forme du livrable non capturée | 3 |
| 9 | majeur | La cascade de produit n'est pas adoptée | 1 cascade sur 6 produits à exigences, en FAIL sur son format depuis le 14/10 | 3 |
| 10 | majeur | La règle « une exigence, une tactique et une seule » déforme le réel | une exigence de sécurité ou d'accessibilité sert plusieurs tactiques | 1 (Claude) |
| 11 | majeur | La proportionnalité est affirmée, le coût n'est pas borné | 2 phrases du porteur devenues 55 Ko de référentiels, plus de 2 300 lignes de code, 20 règles bloquantes | 1 (Claude) |
| 12 | majeur | L'intention est figée au départ alors qu'elle se révèle à la vue d'un premier résultat | « Pas terrible. Propose 3 exercices différents. » : l'intention est apparue sur le livrable | 1 (Claude) |
| 13 | majeur | La relecture se joue partout, sans lien avec l'enjeu, et son plafond a été relevé 3 fois | 51 322 jetons en médiane par passe ; plafond passé de 1 à 4 puis 6 millions de jetons par jour | 2 |
| 14 | majeur | Les cascades se reconstruisent après coup, avec des indicateurs « non mesurés » obligatoires | la cascade du Trio est « proposée », 2 de ses 5 stratégies non mesurées à la livraison | 1 (Gemini) |
| 15 | majeur | Le script de relecture est devenu un contrôleur fourre-tout | il refuse une consigne d'agent sans ses 4 rubriques et recale des lignes : rien à voir avec l'intention | 1 (Gemini) |
| 16 | majeur | Le cœur d'ISTO est illisible pour son lecteur | l'en-tête du référentiel ouvre sur 10 lignes de versions et de numéros d'items | 1 (Gemini) |
| 17 | mineur | Le vocabulaire militaire brouille les niveaux pour un document | pour une note, stratégie, tactique et opération se distinguent mal | 1 (Claude) |
| 18 | mineur | La valeur de départ d'un indicateur du Trio change de dénominateur | « 1 demande close sur 30 identifiants », pour un dénominateur déclaré en demandes à retour arbitrable | 1 (Codex) |
| 19 | mineur | Les référentiels portent des revues passées comme à venir | « la revue du 2026-11-08 les mesure » | 1 (Gemini) |
| 20 | mineur | L'historique et le jargon interne précèdent la méthode | voir le n° 16 ; la séparation du guide et du journal est proposée | 1 (Gemini) |

Mesuré sur : le journal d'arbitrage du poste (demande 91d5cad12ab8), clos à 12:18, périmètre 58 constats regroupés en 33
groupes, 32 retenus, 1 écarté.

Un constat écarté : retirer l'alternative obligatoire de chaque tactique (Codex). Le refus fondateur demande « pourquoi 6
marchés et pas 7 » : l'alternative écartée en est la réponse directe. Elle se garde pour les choix que le lecteur peut
contester.

## Les corrections, défaut par défaut

1. **Mesure.** Un indicateur unique, le « premier coup juste » : livrables acceptés sans reprise pour écart d'intention ÷
   livrables remis, par mois. La base se relève sur septembre à décembre 2026 dans les retours du registre et des ledgers.
   Le coût en jetons et en temps se relève à côté. Un contrôle qui ne fait pas monter le taux en 30 jours sort.
2. **Découverte.** Une capture en 4 pièces avant de produire : l'usage (qui agit, pour faire quoi juste après, avec quels
   outils), le critère de succès dans les mots du demandeur, la forme du livrable, les questions à rejouer.
3. **Validation.** Avant un travail à enjeu, les 4 pièces vont au porteur et le travail qui en dépend attend son accord.
   Ailleurs, elles ouvrent le livrable et le porteur peut arrêter tôt. Une pièce déduite qui change le livrable se pose en
   question.
4. **Test rétro.** Le remplacer par un test du lecteur à l'aveugle : un relecteur reçoit les seuls mots du demandeur et le
   livrable. Il doit accomplir l'usage, répondre à chaque question posée et dire ce qui lui manque.
5. **Contrôles.** La présence d'une phrase d'intention cesse de valoir réussite ; le verdict d'ISTO devient celui du test du
   lecteur et la réponse du porteur.
6. **Littéralité.** Seuls les contraintes et les interdits explicites se jugent à la lettre. Un ajout utile n'est pas une
   dérive ; une restriction non autorisée le reste.
7. **Études.** Le gabarit gagne, en tête, la réponse et sa recommandation, puis « ce qu'on peut faire, avec quelles données,
   pour quel usage », puis les bornes retenues avec leur alternative.
8. **Règles de cas.** Les 3 règles nées de refus se fondent dans la pièce « forme du livrable ». Un refus devient un cas de
   rejeu : l'usage manqué, une réponse qui échoue, des réponses acceptables. Toute règle ajoutée nomme une règle retirée.
9. **Cascade de produit.** Les membres divergent (section suivante) ; la correction commune est de mesurer son usage avant de
   la rendre bloquante.
10. **Rattachements.** Une exigence peut servir plusieurs tactiques ; seuls l'orphelin et la promesse non tenue se jugent.
11. **Coût.** Le cœur tient sur une page. La cascade et le tableau par phase passent en annexe de forge-conception.
12. **Intention vivante.** Un travail long montre d'abord un squelette du livrable ; chaque retour du porteur révise la
    capture.
13. **Relecture.** Sa profondeur suit l'enjeu : une passe avant remise sur les livrables à enjeu, rien de séparé ailleurs ; le
    plafond ne se relève plus sans un bilan de confirmation au-dessus de 1 sur 2.
14. **Indicateurs de conception.** Un cadrage léger avant d'agir, un bilan d'effet après usage réel ; plus de champ
    « non mesurée » exigé au départ.
15. **Script de relecture.** Les contrôles de consigne d'agent et de recalage passent aux hooks qui jugent les consignes ; la
    relecture ne confronte que l'usage et le livrable.
16. à 20. **Lisibilité.** Un guide d'une page en langage clair pour vous, séparé de l'historique ; les revues passées purgées ;
    la valeur de départ du Trio recalculée sur son dénominateur.

## Les évolutions proposées

Ces évolutions vont au-delà des corrections. Chacune s'appuie sur une pratique éprouvée ailleurs et vise un effet que vous pourrez constater.

| Évolution | Pratique éprouvée | Gain attendu chez vous | Proposée par |
|---|---|---|---|
| La capture en 4 pièces, dont 2 exemples de résultat réussi et un contre-exemple | Jobs to be done, critères d'acceptation | moins de reprises « ce n'est pas ce que je voulais » | Claude, Gemini |
| Le test du lecteur à l'aveugle, joué par le Trio sur les livrables à enjeu | test d'utilisabilité, parcours cognitif (cognitive walkthrough) | alertes confirmées plus d'une fois sur 2 | Claude, Gemini |
| Un squelette ou un extrait essayé avant la production complète | prototype jetable, maquette basse fidélité | l'écart vu après 10 minutes, pas après la livraison | les 3 |
| La réponse d'abord dans les études | rédaction « réponse en tête » (BLUF) | une étude lisible en 1 minute, décision comprise | Gemini |
| Rejouer un parcours courant de bout en bout pour un remplacement d'outil | test de scénario | aucune fonction de base oubliée (cas de la liste des conversations) | Codex |
| Comparer ISTO 2.1 et sa version allégée sur les mêmes demandes, jugées sans savoir laquelle | essai comparatif à l'aveugle | une décision fondée sur une mesure, pas sur un avis | Codex |
| Remplacer la cascade JSON par une carte d'impact d'une page | Impact Mapping | une cascade qu'un produit tient vraiment | Gemini |

## Les retraits

Un challenge qui n'ajoute que des règles reproduit le défaut n° 8. Voici ce qui sort du cœur d'ISTO.

| Ce qui sort | Pourquoi | Proposé par |
|---|---|---|
| S51 comme contrôle de présence de l'intention au bloc 1 | 71 sur 71 la portent, sans effet mesuré | les 3 |
| Les règles de cas de la relecture : ajout visible, document corrigé, 2 options, capacité ajoutée, et leurs contrôles lexicaux | remplacées par la pièce « forme du livrable » | les 3 |
| La relecture de chaque consigne d'agent et la boucle automatique de 2 passes | coût sans lien avec l'enjeu | Codex, Gemini |
| L'oracle bloquant à 20 règles et sa vue générée, hors d'une conception de produit | non adopté, il ne juge pas le sens | Gemini |
| La déclinaison ISTO obligatoire des 4 phases transverses (sécurité, données, exploitation, référencement) | ces phases ont leurs propres contrats | Gemini |
| Le rattachement unique d'une exigence | artefact de conformité | Claude |
| La phrase qui annonce la migration d'une cascade jamais faite | règle écrite et non tenue | Claude |

## Le désaccord entre les membres

Sur la cascade de produit, les 3 propositions diffèrent. Codex propose de migrer la cascade existante et de l'intégrer au
parcours de conception. Gemini propose de la remplacer par une fiche de 15 lignes ou une carte d'impact. Claude propose de
mesurer d'abord si elle apporte quelque chose que le référentiel d'exigences n'apporte pas.

La version corrigée retient la voie de mesure, et la carte d'impact comme forme cible si la mesure la justifie. C'est un choix
de Claude : il vous revient de le confirmer, avec la décision de la dernière section.

## La méthode du challenge

Claude a écrit et scellé sa réponse avant tout lancement. Le dossier comptait 6 fichiers : les 2 référentiels, le gabarit de
cascade, la cascade du Trio pour exemple, une fiche de 14 faits mesurés et la consigne. Codex et Gemini ont reçu le même
dossier et la même consigne, sans la réponse de Claude.

| Membre | Durée | Constats | Extraits retrouvés à la source | Note sur 100 |
|---|---|---|---|---|
| Claude | avant lancement | 18 | 20 sur 20 | 35 |
| Codex | 196 s | 17 | 22 sur 22 | 35 |
| Gemini | 271 s | 25 | 30 sur 30 | 24 |

Mesuré sur : `trio-etat.json`, `revelation-trio.json` et la ligne du journal d'arbitrage du poste, relus à 12:19, périmètre 1
demande, 2 tiers.

Les constats ont été étiquetés A, B, C au hasard ; Claude a arbitré sur le détail anonyme, puis lu la correspondance. 14 des
15 groupes trouvés par les seuls tiers ont été retenus. Parmi eux, la relecture littéraliste (n° 6), la partie « usages »
absente des études (n° 7) et le contrôleur fourre-tout (n° 15) : Claude ne les avait pas vus.

## Non mesuré

- Le taux de reprises pour écart d'intention, avant et après ISTO : aucun relevé n'existe, c'est le lot 1 de la version
  corrigée.
- Le temps que les sessions passent à remplir les sections d'intention, les cascades et les relectures.

## La décision qui vous revient

ISTO porte la loi transverse n° 7 du noyau : le changer est votre décision (D-308). Rien n'a été appliqué.

| Option | Déroulé | Coût | Exclut |
|---|---|---|---|
| a, recommandée | lot 1 (base mesurée, lecture seule), puis lot 2 : essai d'ISTO 3.0 sur 10 livrables à enjeu à côté d'ISTO 2.1 ; retraits au lot 3 si l'essai tient | simple × court pour le lot 1, puis un essai sur les 10 prochains livrables à enjeu | aucun retrait avant preuve |
| b | ISTO 3.0 appliqué d'un bloc, retraits compris | complexe × moyen | la comparaison mesurée |
| c | seul le lot 1 : mesurer, puis décider | simple × court | tout changement de méthode avant la mesure |
| d | garder ISTO 2.1 tel quel | aucun | les corrections du challenge |
- Les scripts et oracles cités n'ont pas été lus par Codex et Gemini, seulement leurs référentiels : leurs constats sur le code
  portent sur ce que les référentiels en disent.

---
role: étude des leviers qui améliorent ce que le Trio rend sur chaque demande ; recherche publiée, mesures du poste, constats des 3 membres arbitrés, plan et décisions à prendre
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Leviers de progrès du Trio — 20261222c

Écrite pour le porteur de la Factory, qui a demandé le 22/12/2026 : « Fais travailler en recherche approfondie Fable 5.2
avec le Trio pour améliorer par 100x les performances et la qualité des réponses du Trio sur chaque demande future. »

Le Trio désigne Claude, Codex et Gemini travaillant sur une même demande, chacun de son côté, puis confrontés à l'aveugle.
Il repose sur le skill `delegue-a-codex-et-gemini` de forge-agents, en version 1.24.0. Cette étude ne change rien au
skill : elle propose, vous décidez.

Cette version c remplace la version b du même jour sur 2 points. Elle corrige une erreur : les 2 retraits du Trio y
étaient dits « décidés », alors qu'ils sont proposés depuis le 18/12 et attendent une décision. Elle porte vos réponses
du 22/12/2026 : D-314 (b) et D-315 (b).

4 termes reviennent. Un geste est une action confiée à un tiers : relire, concevoir, produire une image, transcrire. Le
parcours est la suite de commandes qui lance, confronte, clôt et livre une demande. La porte des noms est le contrôle qui
refuse tout envoi portant un nom de client. C-2 est la contrainte « aucun nom ni secret chez un tiers ».

## L'essentiel

Un facteur 100 n'est ni atteignable ni mesurable. Les 3 membres le disent chacun de son côté, et aucune des 14 sources
consultées ne rapporte un facteur 10. Les gains publiés par l'ajout de modèles vont de -8,6 à +18,1 points de réussite.

Des gains forts restent à portée, parce que le Trio perd aujourd'hui l'essentiel de ce qu'il produit :

- 6 de vos 7 relectures au Trio n'ont jamais été closes. Leur apport à vos livrables n'est tracé nulle part.
- L'arbitrage retient presque tout : 32 groupes de constats sur 33. Rien ne dit si un constat retenu était vrai.
- Aucun banc ne mesure ce que le Trio trouve de plus que Claude seul. Aucun gain ne peut donc être prouvé.

Le premier levier est une mesure, pas une fonction de plus : un banc de documents à défauts plantés. Il dira quel
attelage garder (Claude seul, Claude et un tiers, le Trio complet), à quel effort, et avec quelle consigne.

2 décisions vous revenaient : le périmètre de mise en œuvre (D-314) et le sort des images envoyées non lues aux tiers
(D-315). Vous avez répondu (b) aux 2 le 22/12/2026 : les lots 1 et 2 se construisent ensemble, et l'alerte actuelle
sur les images reste la règle.

## Le « 100x », jugé par les 3 membres

Chaque membre a jugé l'objectif de son côté, avant de lire les autres. Les 3 jugements concordent.

| Membre | Jugement | Gain atteignable selon lui |
|---|---|---|
| Claude | non atteignable ni mesurable tel quel | un rappel plus haut, non chiffrable avant le banc ; durée divisée par 2 ; clôture de 14 % (1 / 7) à 100 % |
| Codex | « mathématiquement impossible » sur un taux borné à 100 % dès que la référence dépasse 1 % | 7 fois sur la clôture seule ; un facteur 100 seulement sur un indicateur étroit, comme un taux de régression |
| Gemini | « PAS atteignable », ni même un facteur 10 | 7 fois sur la clôture, 2 à 3 fois sur la valeur vérifiée par minute et sur la latence |

Je propose de remplacer la cible « 100x » par 4 cibles que le bilan du Trio peut dire atteintes ou ratées :

1. le rappel au banc : la part des défauts plantés que le Trio retrouve, comparée à Claude seul ; valeur visée à fixer
   après la première mesure ;
2. les faux constats retenus et les régressions après correction, à ramener vers 0 ;
3. la clôture de vos demandes, de 14 % (1 / 7) à 100 % ;
4. la durée médiane d'une relecture, 351 s aujourd'hui, à diviser par 2 si la qualité tient.

## Méthode

La demande est une étude. Le Trio l'a traitée selon son mode opératoire, avec un ajout que cette étude recommande.

1. Claude (Fable 5.2) a mené la recherche : 10 requêtes sur le web et le relevé des 2 journaux du poste. 14 sources ont
   été consultées : 3 articles de 2026 lus en entier à la source, 11 par le résumé que la recherche en donne.
2. Claude a écrit et scellé sa réponse (10 constats) avant tout lancement.
3. Codex et Gemini ont reçu le même dossier : le skill, sa cascade d'intention, son contrat, les mesures et les faits
   publiés. Codex a rendu 11 constats en 223 s, Gemini 12 en 237 s. Tous leurs extraits ont été retrouvés à la source.
4. La confrontation a étiqueté les 3 réponses A, B, C au hasard. Elle a rendu 38 groupes, ramenés à 23 après fusion des
   mêmes défauts vus sous des titres différents.
5. Ajout de ce jour : un arbitre Claude neuf, sans le fil de cette session, a jugé à la source les 10 constats les plus
   disputés. Il ne savait pas qui se cachait sous A, B et C.
6. Claude a arbitré, puis clos la demande au journal d'arbitrage du poste.

Mesuré sur : `trio-etat.json`, le journal d'arbitrage du poste et la sortie de l'arbitre neuf, relus à 08:16, périmètre
38 groupes, 23 après fusion.

Les tiers n'ont aucun accès au web dans le Trio. La recherche publiée est donc celle de Claude ; Codex et Gemini l'ont
contestée et complétée de mémoire, par 6 sources de plus.

Une erreur de ma part est à signaler. Le fichier de mesures remis aux tiers disait « 6 gestes de conception le 20/12,
5 PASS et 1 FAIL ». Le journal recompté dit 3 conceptions, toutes de Codex et toutes en PASS, et 3 relectures de Gemini
lancées hors du parcours, dont 1 en échec au délai. L'arbitre neuf a vu l'incohérence des totaux. Les constats touchés
sont corrigés ci-dessous.

Une seconde erreur a été vue après la remise de la version b. Le même fichier disait les 2 retraits du Trio « décidés ».
Le registre des travaux dit autre chose : la fusion des recettes y est une candidature du 18/12, sans décision, et la
sortie de la transcription n'y figure pas. Les 3 membres ont donc repris un fait faux, que cette version corrige.

## La recherche publiée

Cette section résume les 10 faits publiés qui portent sur le travail à plusieurs modèles, chacun avec sa source et sa limite.

| N° | Fait mesuré | Source | Limite |
|---|---|---|---|
| F1 | Un modèle fort qui relit un modèle moins exact : +18,1 points. L'inverse : -8,6 points, 3 corrections pour 13 régressions | [arXiv 2607.21656](https://arxiv.org/abs/2607.21656), atelier de KDD 2026 | une paire de modèles, du code, le relecteur réécrit sans arbitrage |
| F2 | Une relecture du même modèle plus une d'un autre modèle : 56,7 % des erreurs plantées retrouvées, contre 42,7 % pour 2 relectures du même modèle | [arXiv 2610.01471](https://arxiv.org/abs/2610.01471), prépublication | un seul modèle auteur, non relue par des pairs |
| F3 | Sélection par un juge distinct : 0,810 de taux de victoire ; synthèse des réponses en une seule : 0,179 | [arXiv 2603.20324](https://arxiv.org/abs/2603.20324) | juges automatiques, 42 tâches |
| F4 | Agréger plusieurs sorties du meilleur modèle bat souvent le mélange de modèles | [arXiv 2502.00674](https://arxiv.org/abs/2502.00674), TMLR | dépend de la qualité de chaque modèle |
| F5 | Le débat entre agents ne bat pas de façon fiable un agent seul | [arXiv 2502.08788](https://arxiv.org/abs/2502.08788), [arXiv 2311.17371](https://arxiv.org/abs/2311.17371) | bancs de questions fermées |
| F6 | Un modèle accepte plus souvent un argument présenté comme objection à sa réponse, même faux s'il est détaillé | [arXiv 2509.16533](https://arxiv.org/abs/2509.16533), EMNLP 2025 | effets non chiffrés ici |
| F7 | Un modèle juge préfère ses propres textes quand il les reconnaît | [arXiv 2404.13076](https://arxiv.org/abs/2404.13076), NeurIPS 2024 | modèles de 2024 |
| F8 | Des relecteurs spécialisés par angle : commentaires génériques de 60 % à 29 %, 2,2 fois plus de bons commentaires | [arXiv 2401.04259](https://arxiv.org/abs/2401.04259) | comparé à un relecteur unique, sur des articles scientifiques |
| F9 | 2 modèles qui se trompent tous deux donnent la même mauvaise réponse dans 60 % des cas, sur un jeu de données | [arXiv 2506.07962](https://arxiv.org/abs/2506.07962), ICML 2025 | questions à choix |
| F10 | La recherche à plusieurs agents bat l'agent seul de 90,2 % sur une évaluation interne, pour 15 fois les jetons | [anthropic.com](https://www.anthropic.com/engineering/multi-agent-research-system), 2025 | agents du même fournisseur, avec accès au web |

Bases des parts du tableau : F1, n = 116 tâches de code ; F2, n = 150 erreurs plantées dans 30 documents ; F3, n = 42 tâches ;
F8, base : les commentaires jugés par des lecteurs humains de l'étude ; F9, base : les questions où les 2 modèles se trompent ;
F10, base : une évaluation interne dont la taille n'est pas publiée. Le tableau cite 11 des 14 sources consultées ; les 3
autres (arXiv 2509.05396, 2311.08596 et 2503.13657) appuient F5, F6 et F10 sans fait de plus.

Les 3 leçons qui pèsent sur le Trio :

- Le sens de la relecture compte. Un relecteur moins exact que l'auteur peut dégrader le livrable si ses corrections
  passent sans filtre (F1). Dans le Trio, ce filtre est l'arbitrage de Claude.
- Un second modèle aide, à condition d'être fort (F2). Un troisième regard n'a de valeur prouvée nulle part.
- Celui qui a écrit juge mal les objections à son texte (F6, F7). C'est la situation de Claude à chaque arbitrage.

Sources ajoutées de mémoire par les tiers, à rouvrir avant tout usage : arXiv 2306.05685 (biais de position et de
longueur des juges), 2306.02561 (classement par paires puis fusion), 2310.01798 (l'auto-correction sans retour externe
dégrade), 2203.11171 (plusieurs passes du même modèle), 2305.14325 (débat structuré), 2406.04692 (synthèse en couches).
Je reconnais les 6 identifiants ; seul 2310.01798 a été rouvert ce jour.

## Les journaux du Trio

Les 2 journaux du poste disent comment le Trio a servi entre le 16/12 et le 20/12/2026.

| Mesure | Valeur | Lecture |
|---|---|---|
| Vos relectures au Trio | 7 lancées, 1 close | 6 relectures du 18/12 n'ont ni arbitrage écrit ni livraison |
| Constats retenus à la relecture close | 32 groupes sur 33 | l'arbitrage ne filtre presque rien |
| Constats de Claude seul retenus | 8 sur 8 | l'auteur ne s'écarte jamais lui-même |
| Durée d'une relecture | 351 s de médiane, de 196 s à 473 s | toujours à l'effort le plus haut, jamais mesuré plus bas |
| Gestes sans objet dit | 12 lignes sur 26 | près de la moitié de l'usage échappe au bilan |
| Gestes d'image et de transcription | 0 | 2 gestes sur 4 ne servent pas |
| Conceptions | 3 le 20/12, lancées hors du parcours | aucune n'entre dans vos indicateurs |
| Taille du skill | 14 769 lignes, dont environ 7 200 de recettes | 2 retraits proposés le 18/12 par les 3 membres ne sont ni décidés ni faits |

Mesuré sur : journal des gestes et journal d'arbitrage du poste, relus à 08:16, périmètre 26 gestes du 16/12 au 20/12.

## Les leviers, dans l'ordre proposé

La colonne « Vu par » compte les membres qui ont trouvé le défaut chacun de son côté. Le coût se lit en complexité
(simple, moyen, complexe) × durée (court, moyen, long), l'échelle des études du pilot ; il ne se chiffre pas en jours.
Repère mesuré : le lot du 18/12, 14 changements du même skill, a été construit et fusionné le jour même.

| N° | Levier | Gain pour vous | Vu par | Nature | Coût |
|---|---|---|---|---|---|
| L1 | Un banc de 12 documents à défauts plantés, avec des zones saines pièges | la preuve chiffrée de ce que le Trio trouve de plus que Claude seul, et à quel prix | 3 | ajout | moyen × moyen |
| L2 | Toute demande finit close ou abandonnée avec un motif | chaque relecture laisse une trace de ce que votre livrable a pris | 3 | ajout | simple × court |
| L3 | Un arbitre Claude neuf pour les constats graves et majeurs, et une preuve exigée pour retenir comme pour écarter | moins de faux constats et de régressions dans vos livrables | 3 | remplacement | moyen × court |
| L4 | L'objet de la demande devient obligatoire, et tout geste passe par le parcours | un bilan qui voit tout l'usage | 2, Claude et Gemini | retrait | simple × court |
| L5 | Les images ne partent plus non lues chez un tiers | la contrainte « aucun nom chez un tiers » tient sans exception | 1, Codex | remplacement | simple × court |
| L6 | En conception : rubrique scellée avant de voir les variantes, aucun PASS sans oracle de design joué | un classement des variantes qui vaut mesure | 3 | remplacement | simple × court |
| L7 | Pour une étude : Claude monte un dossier de sources daté, un tiers vérifie les affirmations décisives, l'autre cherche les contre-exemples | des tiers utiles sur les questions, sans web ni risque sur les noms | 3 | ajout | simple × court |
| L8 | Un angle par relecteur, à l'essai sur le banc | plus de défauts distincts pour la même durée, si le banc le confirme | 3 | remplacement | simple × court |
| L9 | L'effort moyen contre l'effort haut, et 1 tiers contre 2, mesurés sur le banc | une relecture plus courte à qualité tenue, ou la preuve que l'effort haut se justifie | 3 | remplacement | simple × moyen |
| L10 | Les 2 retraits proposés le 18/12, puis un budget : aucun ajout sans retrait égal ou gain prouvé au banc | un skill qui se fait évoluer en minutes | 3 | retrait | moyen × moyen |

Mesuré sur : `arbitrage.json` et `confrontation.json` de la demande, relus à 08:16, périmètre 20 groupes retenus sur 23.

### L1. Le banc, avant tout le reste

Le Trio compte des constats retenus et appliqués, jamais des constats vrais. Le banc plante des défauts connus dans
12 documents en français tirés de vos types de livrables, pseudonymisés. Il joue 6 attelages sur les mêmes entrées :
Claude seul, Claude en 2 passes, Claude et Codex, Claude et Gemini, le Trio, le Trio avec arbitre neuf.

Il mesure 4 choses : le rappel, les faux constats, les régressions après correction, la durée. Les leviers L3, L8 et
L9 s'y décident. Seuil proposé : le Trio complet reste la voie par défaut s'il retrouve au moins 10 points de rappel de
plus que Claude et un seul tiers. Sinon, un seul tiers suffit, et la relecture va plus vite.

### L2. La clôture, levier le moins cher

La cible de la cascade est « toute demande du porteur lancée est close ». La mesure est de 1 sur 7. Je propose que le
parcours refuse une nouvelle demande tant qu'une demande de moins de 7 jours n'est ni close ni abandonnée avec un motif.
Gemini ajoute 2 allégements que je retiens : retirer le champ de livraison en double du fichier d'arbitrage, et écrire au
journal la durée de l'arbitrage, qu'aucun journal ne porte.

### L3. L'arbitrage, éprouvé ce jour

Les 3 membres voient le même défaut : Claude arbitre les objections à son propre texte, et retient 97 % de ce qu'on lui
présente (32 / 33). Gemini en donne la cause : le contrat exige une preuve pour écarter un constat, aucune pour le retenir.

L'essai de ce jour le confirme. Sur 10 constats disputés, l'arbitre neuf en a jugé 4 fondés, 5 fondés avec un remède
non établi, et 1 infondé. Avant son retour, je comptais retenir ce dernier en le déclassant. Je comptais aussi proposer
un plafond de 12 constats par relecteur. L'arbitre a montré que 3 fois 12 font 36, plus que les 33 groupes observés :
ce plafond ne retirait rien.

Un essai n'est pas une mesure. Le banc dira si l'arbitre neuf retient moins de faux constats que l'auteur, à rappel
égal. Son coût observé : 146 s et un agent de plus.

### L5. Les images non lues

Le contrat du lanceur écrit qu'« une image binaire part non lue », avec une alerte. La contrainte C-2 de la cascade
exige que rien ne parte sans porte des noms vérifiée. Codex est seul à l'avoir vu ; l'arbitre neuf le confirme et le
juge grave. Aucune fuite n'est documentée. La décision D-315 vous revient, parce qu'elle touche une règle de sécurité
que vous avez posée.

### L7. Les études, sans ouvrir le web aux tiers

J'avais proposé un geste « chercher », où chaque tiers interroge le web. L'arbitre neuf l'écarte pour l'instant : rien
n'établit que les abonnements le permettent en ligne de commande, et une requête écrite par un tiers est une sortie que
la porte des noms ne voit pas. La voie de Codex est mieux fondée, et c'est celle de cette étude : Claude monte le
dossier de sources, les tiers le vérifient et le contestent.

## Propositions écartées

6 propositions des membres ne sont pas retenues, chacune sur une preuve relue à la source.

| Proposition | De | Décision | Preuve |
|---|---|---|---|
| Une passe de réparation des maquettes sur les oracles de design | Gemini, jugée grave | écartée pour l'instant, remontée à vous | les 3 conceptions du 20/12 sont en PASS ; la cause « faute de boucle de réparation » n'est établie par aucun fait ; lire d'abord les causes des 9 échecs d'avant le 18/12 |
| Retirer le doublement du délai à la relance | Codex | écartée | 23 gestes de relecture au journal (vos 7 demandes, 4 autres et 3 gestes isolés), tous au premier essai : aucune relance n'a eu lieu |
| Remplacer « accords et désaccords » par une sélection entre 3 réponses complètes | Gemini | écartée | le skill ne fusionne pas les réponses, l'arbitrage tranche déjà groupe par groupe ; F3 mesure autre chose |
| Un plafond de 12 constats par relecteur | Claude et Gemini | retirée du levier L8 | 36 constats possibles pour 33 groupes observés |
| Un geste de recherche sur le web chez les tiers | Claude et Gemini | reportée | voir L7 |
| Clore les constats mineurs en lot | Gemini | retirée du levier L2 | gonflerait un taux de rétention déjà à 97 % (32 / 33) |

4 constats que les tiers jugeaient graves sont retenus à une gravité moindre : le jugement des variantes par Claude, la
recherche des tiers, le compte des conceptions et la consigne commune. Chacun reste dans les leviers ci-dessus.

## Le Trio observé sur cette demande

Cette demande est elle-même un passage au Trio. Elle en montre 4 traits.

- Les tiers ont apporté ce que Claude n'avait pas : 10 groupes retenus viennent d'eux seuls, dont les images non lues
  (Codex) et la preuve à sens unique de l'arbitrage (Gemini).
- Les 3 membres convergent, chacun de son côté, sur 8 leviers sur 10. La confrontation automatique ne comptait aucun
  groupe vu par 3 et 2 vus par 2 : elle rapproche par titres. Après fusion à l'arbitrage : 6 groupes vus par 3, 5 par 2.
- L'auteur seul aurait retenu davantage. L'arbitre neuf a changé 3 de mes décisions.
- Le dossier que Claude prépare est un point faible : mon erreur de compte y est entrée et a nourri 2 constats des tiers.

## Plan proposé

Les leviers se rangent en 3 lots et une série de retraits, la mesure en premier.

| Lot | Contenu | Condition |
|---|---|---|
| 1, mesurer et fermer | L1, L2, L4, la règle L7 écrite dans le mode opératoire, et L5 si vous répondez 315a ou 315c | aucune ; c'est le lot que je recommande de lancer |
| 2, juger juste | L3 et L6 | L3 après les premiers résultats du banc |
| 3, régler | L8 et L9, décidés sur les chiffres du banc | le banc joué une fois sur les 6 attelages |
| Retraits | L10 : transcription sortie du Trio, recettes fondues | proposés avant tout ajout des lots 2 et 3 ; avec D-314 (b), le lot 2 entre avant eux, et leur décision reste à prendre |

Le bilan prévu au 18/01/2027 se tiendrait sur vos demandes closes, et sur le banc s'il a été joué d'ici là. Je ne
promets pas cette date : elle dépend du moment où le lot 1 est lancé.

## Les décisions qui vous reviennent

2 choix relèvent de vous : l'un engage du travail dans forge-agents, l'autre touche une règle de sécurité.

> **D-314 — Quel périmètre de mise en œuvre retenez-vous pour les leviers de progrès du Trio ?**

| Option | Ce qui se passe |
|---|---|
| (a) le lot 1 seul, mesure d'abord | forge-agents construit le banc, la clôture obligatoire et l'objet obligatoire ; dès ce lot, le parcours refuse une nouvelle demande tant qu'une demande de moins de 7 jours n'est ni close ni abandonnée avec un motif ; les lots 2 et 3 se décident sur les chiffres du banc |
| (b) les lots 1 et 2 ensemble | l'arbitre neuf et la rubrique scellée entrent sans attendre le banc ; leur effet se mesure après coup |
| (c) rien avant le bilan du 18/01/2027 | le Trio reste en 1.24.0 ; le bilan se tiendra sans banc, sur vos seules demandes closes |

Recommandation : (a). Les 3 membres placent le banc ou la clôture en tête, et tout le reste se prouve sur le banc.

Votre réponse du 22/12/2026 : (b), les lots 1 et 2 ensemble.

> **D-315 — Une image jointe à un dossier peut-elle encore partir chez Codex ou Gemini sans que la porte des noms l'ait lue ?**

| Option | Ce qui se passe |
|---|---|
| (a) non, jamais | appliqué dès le lot 1, sans attendre le banc : toute image est retirée de l'envoi et listée ; Claude la regarde seul ; les tiers relisent sans les figures |
| (b) oui, avec l'alerte actuelle | rien ne change ; un nom visible sur une capture peut partir chez un tiers |
| (c) non en relecture, oui en conception sur brief sans nom | les captures d'un dossier relu ne partent plus ; un brief de conception garde ses images de référence |

Recommandation : (a). La contrainte C-2 ne prévoit pas d'exception, et aucun de vos gestes mesurés n'a eu besoin d'une
image.

Votre réponse du 22/12/2026 : (b), l'alerte actuelle reste la règle.

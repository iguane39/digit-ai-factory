---
role: challenge du Trio par le Trio en 3 boucles, sous la méthode ISTO ; cascade de l'intention du Trio, constats arbitrés, changements faits et décisions à prendre
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Challenge ISTO du Trio en 3 boucles — 20261218a

Écrite pour le porteur de la Factory, qui a demandé le 18/12/2026 : « Boucle 3 fois sur le challenge du Trio par le Trio pour
améliorer drastiquement son fonctionnement. Prends de la hauteur sur les intentions de son fonctionnement et la méthode ISTO
qui va avec. »

Le Trio désigne le travail commun de Claude, Codex et Gemini sur une même demande. Il repose sur le skill
`delegue-a-codex-et-gemini` de forge-agents. ISTO (Intention, Stratégie, Tactique, Opération) est la méthode du pilot qui
descend de l'intention du demandeur jusqu'au code, puis remonte de chaque opération à l'intention (`references/INTENTION.md`).

## Ce qui change pour vous

Les 3 challenges précédents cherchaient des bugs et en ont corrigé 89 ; le skill est passé de 2 043 à 14 293 lignes en 4
jours. Celui-ci a posé une autre question : le Trio vous rend-il un meilleur livrable que Claude seul ? Avant ce jour, rien ne
permettait de le dire. Le Trio mesurait que ses agents avaient répondu, jamais l'effet sur votre livrable.

Le Trio a maintenant une intention écrite, 5 stratégies mesurables et une commande qui les lit (`trio.mjs bilan`). Une
relecture se mène en 2 commandes au lieu de 4 commandes recopiées, et se clôt au journal : les 3 boucles de ce jour sont les 3
premières demandes closes de l'histoire du Trio. Plus aucun envoi ne part vers Codex ou Gemini quand la porte des noms n'a
rien pu juger. Le contrat que Claude relit à chaque usage passe de 561 à 265 lignes, et `SKILL.md` de 158 à 134.

La conception a rendu ses premières maquettes réelles ce matin : sur un brief fictif, les variantes de Gemini puis de Codex
ont été jugées meilleures que celle de Claude. Aucune de vos vraies demandes n'a encore traversé le Trio instrumenté : la
preuve que le Trio sert votre intention reste à faire, sur les 10 prochaines.

3 décisions vous reviennent : valider l'intention reformulée (D-305), le sort de l'annexe `projet/` (D-306), et la
transcription de réunions avec des clients par Gemini (D-307).

## L'intention du Trio, et sa cascade

Vos mots, cités de 4 consignes : « lorsque je parle du Trio, j'évoque l'utilisation de Claude, Gemini & Codex pour
travailler ensemble sur mes demandes » (05/12) ; « C'est bien l'objectif du challenge du Trio », sur la version corrigée
d'un document (TF-3133) ; « Ne faire travailler les autres LLMs que s'ils sont configurés sur le poste » (23/11) ;
« Pourquoi tu utilises les APIs alors que j'ai mes comptes Google & Codex connectés ? » (RP-231).

Les 3 membres ont reconstruit la même reformulation, chacun de son côté. Sur vos demandes, vous recevez un livrable meilleur
que celui de Claude seul, parce que Codex et Gemini y ont travaillé. Des défauts que Claude ne voit pas sont trouvés et
corrigés ; des variantes qu'il n'aurait pas eues sont proposées. Le gain se paie sur vos abonnements, sans dépense, sans nom
de client chez un tiers, et pour un coût en temps qui ne l'efface pas.

| Stratégie | Effet chez vous | Indicateur | Valeur au 18/12 |
|---|---|---|---|
| STR-1 meilleur livrable | le livrable intègre des défauts trouvés par les seuls tiers | demandes livrées avec un apport des seuls tiers appliqué et l'oracle en PASS ÷ demandes closes | non mesurée : aucune de vos demandes close |
| STR-2 plus de choix | des variantes utilisables, au nombre demandé | conceptions au compte atteint et aux oracles PASS ÷ conceptions lancées | 0 sur 9 ; variante d'un tiers retenue 1 fois sur 1 |
| STR-3 coût proportionné | une demande se clôt dans le tour, en 2 commandes | demandes de relecture closes ÷ demandes de relecture abouties | 3 sur 3 ce jour, toutes des challenges du Trio |
| STR-4 jugement juste | Claude n'écarte pas sans preuve | écarts sans preuve ÷ écarts ; graves remontés ÷ graves écartés | 3 constats des tiers écartés sur 72, preuves écrites ci-dessous |
| STR-5 évolution prouvée | chaque évolution bouge un indicateur | propositions dont l'effet est confirmé au rejeu ÷ propositions mises en œuvre | non mesurée |

Mesuré sur : le journal des gestes et le journal d'arbitrage du poste, relus à 13:33, périmètre 115 gestes et 3 demandes closes.

La cascade complète, au format commun du pilot, est dans `references/CASCADE.json` du skill : 5 contraintes (abonnement seul,
aucun nom chez un tiers, configuré ou rien, Claude pilote, vos décisions réservées) et 3 non-objectifs, dont la transcription
de réunion, qui ne fait travailler qu'un tiers. `oracle-cascade-isto` la juge verte sur toutes ses règles sauf I2, votre
validation de l'intention, qui fait l'objet de D-305.

## Méthode

Chaque boucle a suivi le parcours du Trio. Claude écrit et scelle sa réponse avant tout lancement, `trio.mjs` lance Codex et
Gemini sur la même consigne et le même dossier, `confronter.mjs` étiquette les constats A, B, C au hasard. Claude arbitre sur
le détail anonyme, puis lit la correspondance. Chaque boucle a été close au journal d'arbitrage du poste, vide avant ce matin.

| Boucle | Question posée | Dossier | Codex | Gemini | Constats | Retenus | Graves retenus |
|---|---|---|---|---|---|---|---|
| 1 | le Trio sert-il l'intention ? | skill 1.19.0, journal réel, 3 revues, faits mesurés | 411 s, 7 constats | 307 s, 12 constats | 26 | 26 | 8 |
| 2 | que retirer, et le lot 1 sert-il ? | skill 1.19.0, cascade, consigne du lot 1, 2 skills appelants | 701 s, 14 constats | 485 s en 2 essais, 15 constats | 35 | 32 | 4 |
| 3 | le test rétro tient-il de bout en bout ? | skill 1.20.0, consignes des lots 2a et 2b | 503 s, 12 constats | 724 s, 12 constats | 29 | 28 | 4 |

Mesuré sur : `trio-etat.json`, `revelation-trio.json` et le journal d'arbitrage du poste, relus à 13:33, périmètre 3 boucles.

Chaque membre a noté de son côté l'adéquation du Trio à votre intention, sur 100. Les notes montent de boucle en boucle :

| Boucle | Claude | Codex | Gemini |
|---|---|---|---|
| 1, sur la 1.19.0 | 45 | 54 | 48 |
| 2, sur la 1.19.0 et le lot 1 | 60 | 56 | 58 |
| 3, sur la 1.20.0 et les lots 2a et 2b | 70 | 64 | 71 |

Le lanceur a retrouvé dans le dossier presque tous les extraits cités par les tiers : 83 sur 85 à la boucle 1, 92 sur 93 à la
boucle 2, 88 sur 88 à la boucle 3.

## Boucle 1 — l'intention avant le code

Les 3 membres ont reconstruit la cascade chacun de son côté, puis joué le test rétro. Leurs conclusions convergent, sous des
titres différents :

- Le Trio mesurait ses gestes, jamais l'effet sur le livrable : un PASS au journal dit qu'un agent a répondu et cité juste,
  pas que votre livrable a changé. Le journal d'arbitrage n'avait aucune ligne.
- La conception par Codex et Gemini n'avait jamais abouti en usage réel : 7 gestes sur 7 en FAIL, prouvés corrigés par des
  recettes à faux agents seulement.
- Les 3 challenges précédents étaient additifs : 89 propositions, aucun retrait.
- Une relecture coûtait 9 gestes à Claude, dont 4 commandes recopiées ; aucune demande n'était close.
- Le journal mêlait vos demandes, les bancs et les challenges du Trio : 44 lignes sur 102 sans demande.

Codex a trouvé seul un défaut de sécurité : sans annexe, une table des noms absente du poste laissait partir l'envoi
(`lanceur.md:128` en 1.19.0, « l'envoi part et le dit »). Gemini a chiffré le coût de l'annexe complète (3 propositions sur 25,
sous son propre seuil) et celui des recettes (7 027 lignes pour 5 894 de produit).

| Constat jugé grave | Source | Décision | Preuve |
|---|---|---|---|
| Aucun indicateur de l'effet sur le livrable | C, et X sous un autre titre | retenu grave | `confronter.mjs --bilan` : « aucune ligne d'arbitrage dans le journal » |
| Conception jamais aboutie en réel | C, G | retenu grave | journal : 7 FAIL sur 7 |
| L'unité de mesure doit être la demande livrée | X | retenu grave | le journal s'arrête au verdict du geste |
| Table des noms absente : l'envoi part | X | retenu grave | `lanceur.md:128` et `agent-tiers.mjs` vers la ligne 644, en 1.19.0 |
| Auto-inflation par challenges additifs | G, C | retenu grave | 2 043 puis 14 293 lignes ; 0 retrait en 89 propositions |
| Transcription prouvée sur banc seulement | G | retenu grave | 14 lignes `transcrire` du 16/12, de 09:23 à 09:31, toutes du banc |
| Parcours de 9 gestes jamais clos | G, C, X | reclassé majeur | un coût, sans dommage sur le livrable |
| Annexe complète sous son seuil | G, X | reclassé majeur | 3 sur 25 ; la revue datée du 2027-01-16 existe |

La colonne « Source » utilise C pour Claude, X pour Codex et G pour Gemini.

## Boucle 2 — soustraire et prouver

La boucle 2 a rangé chaque script, option et règle sous une tactique de la cascade, et cherché ce qui ne remonte à rien. Les
3 membres convergent sur 3 retraits : `lanceur.md` réécrit en contrat court, la chaîne de transcription sortie du Trio, les 7
fichiers de recette fondus. Ils estiment le retrait possible entre 5 000 et 8 000 lignes sur 14 293.

Le test rétro de la consigne du lot 1 a trouvé ses failles avant le code. Un indicateur d'apport des tiers pouvait monter sur
une correction trouvée par Claude seul. Le taux de clôture comptait des demandes qui ne se clôturent jamais. Le défaut
`porteur` de l'objet aurait fait entrer bancs et challenges dans vos chiffres.

Un fait mesuré pèse sur toute la mesure de STR-1. `confronter.mjs` a compté 0 accord (« vu par 2 ») aux 3 boucles, alors que
les membres se recoupaient sur au moins 7 constats à chaque fois. Le rapprochement par ressemblance de titres ne voit pas
l'accord quand on raisonne au niveau de l'intention ; l'« apport propre » des tiers est donc surestimé tant que Claude ne
fond pas les doublons à l'arbitrage (lot 2a, changement 1).

| Constat jugé grave | Source | Décision | Preuve |
|---|---|---|---|
| L'apport propre des tiers est faussé par le regroupement par titres | C | retenu grave | « vu par 2 » à 0 aux 3 boucles |
| Le bilan peut créditer le Trio d'une correction de Claude seul | X | retenu grave | formule d'`apport_livre` de la consigne du lot 1 |
| Des fichiers que la porte n'a pas lus partent quand même | X | retenu grave | porte en PARTIEL sur un binaire ou un fichier de plus de 5 Mo |
| `apport_livre` sans lien aux constats des tiers, livraison déclarée avant la correction | G | retenu grave | la clôture se joue avant la correction du livrable |
| Fondre les 7 recettes | G | reclassé majeur | un coût de maintenance, sans dommage sur le livrable |
| Sortir la chaîne de transcription | G | reclassé majeur | non-objectif N-3, sans dommage |
| Taux de clôture et objet par défaut | G | reclassé majeur | corrigés par le lot 2a |
| Indicateur de conception qui compte des pages cassées | G | reclassé majeur | corrigé par le lot 2a |
| Retirer l'annexe `projet/` complète | G | écarté, remonté à vous | c'est votre décision D-295 (b) ; son coût est réel : D-306 |

2 autres constats de Gemini, majeurs, ont été écartés. Supprimer `references/historique.md` : il porte vos mots que la cascade
cite, et un retrait muet effacerait la chaîne (règle H2 d'ISTO). Retirer `mesurer-fidelite.mjs` : il sert la mesure sur voix
réelles que votre décision D-301 (b) attend.

## Boucle 3 — le test rétro de bout en bout

La boucle 3 a remonté chaque opération de la 1.20.0 et des lots 2a et 2b jusqu'à l'intention, puis redescendu chaque stratégie
jusqu'à son indicateur. Codex et Gemini concluent tous deux que STR-1 à STR-4 ne seront réalisées que partiellement après les
lots, et STR-5 pas du tout. Codex : « Le Trio sert partiellement l'intention du porteur », avec « un gain sur les livrables
encore à établir sur ses demandes ».

Les constats ont surtout corrigé la consigne du lot 2a avant son départ : 14 changements au lieu de 10. La livraison lit les
groupes fondus ; une preuve d'écart compte au moins 15 caractères ; la gravité déclarée par un tiers se garde quand Claude la
déclasse. Les oracles de design jugent toute page ressortie, et le choix de variante se trace. Codex a ajouté une contrainte
oubliée : un fichier que la porte des noms ne peut pas lire doit être retiré de l'envoi, pas seulement compté.

| Constat jugé grave | Source | Décision | Preuve |
|---|---|---|---|
| Aucune de vos demandes n'a traversé le Trio instrumenté | C | écarté | extrait introuvable (ligne 33 citée, titre à la ligne 43) ; le fait se mesure au journal et entre dans cette revue comme mesure |
| Retirer de l'envoi ce que la porte n'a pas lu | X | retenu grave | porte en PARTIEL en 1.20.0 ; lot 2a, changement 13 |
| Objet `non_dit` sans mise à jour de `SKILL.md` ni des skills appelants | G | retenu grave | le bilan de vos demandes resterait vide ; lot 2a et fusion |
| `livrer` sans les groupes fondus | G | retenu grave | lot 2a, changements 3 et 4 |
| Le choix de variante n'a aucune opération | G | retenu grave | STR-2 promettait une mesure sans outil ; lot 2a, changement 4 |
| Oracles de design contournés par les retours anticipés | G | reclassé majeur | la page sort en PARTIEL et Claude la juge avant usage ; lot 2a, changement 8 |
| Indicateur STR-4 figé à 0 | G | reclassé majeur | lot 2a, changements 2 et 5 |

Votre journal a écarté un constat de Claude, pas des tiers : sur les 72 constats que Codex et Gemini ont portés en 3 boucles, 3
ont été écartés, tous de Gemini à la boucle 2, avec leur preuve ci-dessus.

## La conception, éprouvée en réel

Le 18/12 de 09:27 à 09:38, le Trio a conçu la page d'accueil d'un service fictif de réservation de salles municipales. C'est le
premier geste `concevoir` réel à rendre des maquettes. Codex a rendu au délai (632 s pour 600 accordées), sans oracle de design
joué et avec 3 fichiers de ses propres tests ressortis comme livrables. Gemini a rendu en 525 s, avec 1 bloquant de rendu.
La variante de Claude passe les oracles de design après 3 corrections.

Notées sous étiquettes A, B, C sur la couverture des 3 besoins du brief, la direction propre au lecteur et les oracles, la
variante de Gemini arrive première : planning de la semaine, formulaire en 3 étapes, recherche d'une réservation, salles
illustrées. Celle de Codex est deuxième. Celle de Claude est troisième : elle laissait l'étape de réservation à l'état
d'emplacement. Claude reconnaissait sa variante, et la rubrique a été fixée après avoir vu les captures, contre la règle du
skill : le classement vaut indice, pas mesure. C'est tout de même le premier fait réel en faveur de STR-2.

## Ce qui a été fait

Tout est dans forge-agents, publié sur `main` à 13:56 (`ee9b4ec`), sous le mandat permanent d'écriture et de publication des forges. La version corrigée du Trio
est le skill lui-même, en 1.21.0.

| Commit | Contenu | Stratégie servie | Vérification |
|---|---|---|---|
| `835791d` | la garde des formules de nommage laisse passer Codex, Gemini et Antigravity ; « avis de Claude » reste refusé | C-2, TAC-1 | cas TF-3107 étendu ; défaut vécu à la boucle 2 |
| `36040d5` | 1.20.0 : parcours en 2 commandes, `clore`, `bilan`, `--objet`, porte des noms fermée | STR-1 à STR-4, C-2 | self-test 95 PASS, 0 FAIL ; preuve du rouge : 0 sur 5 au départ |
| `955af20` | la cascade ISTO du Trio, `references/CASCADE.json` 1.1.0 | STR-5 | `oracle-cascade-isto` : tout vert sauf I2 |
| `1b94a0a` | 1.21.0 : contrat de 250 lignes, `references/transcription.md`, banc de bac à sable retiré | TAC-5, N-3 | self-test 95 PASS, 0 FAIL |
| `ee9b4ec` | fusion des 2 lots | tous | self-test 95 PASS, 0 FAIL en 22 min, recettes filles toutes vertes |

Le lot 2a (14 changements, consigne corrigée par les boucles 2 et 3) est en construction : fusion des doublons à l'arbitrage,
preuve d'écart, `trio.mjs livrer`, bilan aligné sur la cascade, objet explicite, oracles de design sur toute page, compte
attendu des variantes, retrait de l'envoi de ce que la porte n'a pas lu. Il porte aussi TF-3275, décidé au registre (« A20 »).

Le skill fait 14 769 lignes après fusion, contre 14 293 avant : la lecture de Claude a baissé, pas le volume. `SKILL.md` et
`lanceur.md` passent de 719 à 399 lignes ; les recettes ont gagné les cas des nouveaux comportements.

## Ce qui reste, et le plan des 30 prochains jours

Les 2 retraits lourds que les 3 membres demandent ne sont pas faits ce jour. La fusion des 7 recettes retirerait environ 2 500
lignes et ramènerait le self-test, qui a pris de 22 à 60 minutes ce jour, vers quelques minutes (TF-3296). La sortie de la chaîne de transcription dans un skill à part en retirerait environ 2 300 ; des produits l'appellent par son chemin, et une publication de version stable de la
Factory tournait ce jour. Je recommande une campagne de forge-agents pour les 2, dans cet ordre, après la fusion du lot 2a.

Le plan de mesure, tiré des plans de Codex et de Gemini :

| Mesure | Sur quoi | Seuil fixé avant | Si atteint | Si raté |
|---|---|---|---|---|
| `apport_livre` (STR-1) | vos 10 prochaines relectures au Trio | au moins 1 sur 3 livrée avec un apport des seuls tiers | le Trio reste la voie par défaut des documents | le Trio se réserve aux livrables à fort enjeu |
| `conception_utilisable` (STR-2) | vos 3 à 5 prochaines conceptions | au moins 2 sur 3 au compte et aux oracles PASS | `concevoir` reste | les règles injectées et le délai repassent à l'essai |
| `cloture` (STR-3) | les mêmes relectures | toutes closes, livrées à 80 % | le parcours tient | le parcours se reprend |
| `graves_remontes` (STR-4) | les graves des tiers écartés ou déclassés | 100 % remontés avec leur preuve | l'arbitrage tient | un arbitre Claude neuf s'essaie sur les graves disputés |
| part de l'annexe dans les constats retenus | 5 relectures à annexe | 1 sur 5, votre seuil de D-295 (b) | l'annexe reste | D-306 se rejoue |

Bilan au 2027-01-18 par `trio.mjs bilan --objet porteur`, présenté avec la revue datée de l'annexe.

## Les décisions qui vous reviennent

> **D-305 — Validez-vous l'intention reformulée du Trio : un livrable meilleur que celui de Claude seul grâce à Codex et Gemini, sur vos abonnements, sans dépense ni nom de client chez un tiers, pour un coût en temps qui n'efface pas le gain ?**

| Option | Ce qui se passe |
|---|---|
| (a) validée telle quelle | la cascade passe I2, `SKILL.md` retire « à valider », toute évolution du Trio se juge sur ces 5 stratégies |
| (b) validée avec une précision que vous donnez | la reformulation change, puis la cascade se rejoue |
| (c) refusée | les 3 boucles ont reconstruit une intention fausse : tout le plan ci-dessus se reprend depuis vos mots |

Recommandation : (a). Les 3 membres l'ont reconstruite à l'identique, chacun de son côté, depuis vos 4 consignes.

> **D-306 — L'annexe projet/ complète de la relecture du Trio reste-t-elle la règle (D-295 (b)) jusqu'à sa revue du 2027-01-16, ou passe-t-on dès maintenant à une vue ciblée par défaut ?**

| Option | Ce qui se passe |
|---|---|
| (a) la règle reste jusqu'au 2027-01-16 | rien ne change ; la revue datée tranche sur 5 relectures réelles |
| (b) vue ciblée par défaut dès maintenant | 5 à 20 fichiers choisis au même commit, annexe complète sur motif ; environ 60 s de moins par relecture |
| (c) retrait de l'annexe | environ 800 lignes et 2 options retirées ; les 5 faits que l'annexe avait établis le 16/12 n'auraient pas été vus |

Recommandation : (a). La mesure du 2027-01-16 porte sur vos demandes ; les 3 sur 25 de ce jour portent sur le Trio lui-même.

> **D-307 — Les enregistrements de réunions avec des clients peuvent-ils être transcrits par Gemini sur votre abonnement, alors que la porte des noms ne peut pas entendre les noms prononcés ?**

| Option | Ce qui se passe |
|---|---|
| (a) oui, sous la porte du contexte écrit (état actuel) | les noms prononcés partent chez Gemini ; le contexte écrit seul est contrôlé |
| (b) non pour les clients : voie locale ou réunion interne seulement | aucune voix de client chez un tiers ; une réunion client se transcrit hors du Trio |
| (c) oui, avec un accord écrit du client par réunion | la transcription reste possible, la décision passe au client |

Recommandation : (b) par défaut, (c) quand le client l'accepte. La contrainte « aucun nom de client chez un tiers » ne peut
pas se vérifier sur un audio ; RP-231 visait l'abonnement plutôt que la clé, pas l'envoi du contenu.

Réponse recommandée : 305a, 306a, 307b

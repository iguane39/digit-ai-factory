## 0. Synthèse d'ouverture

Une décision neuve vous est demandée, la 326. Un nom de dépôt privé de Produit-68 est lisible dans 7 fichiers publics du pilot depuis le 07/12. J'en ai fait entrer 4 ce jour avec les lots, sans le voir.

La recette du registre est de nouveau verte. Elle était rouge depuis mon ingestion de l'après-midi, que je n'avais pas contrôlée sur ce point : une autre session du pilot l'a vu. La cause est reprise et envoyée.

2 lots de Produit-68 sont ingérés : l'un attendait au sas depuis 18:02, l'autre y est arrivé à 22:16. La vague B attend toujours 2 tours de travail réels.

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 23/12/2026, de 21:27 à 22:29, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, sans agent.

Demande : aucune de votre part depuis « A1, A2, A3 ». Le tour répond au message d'une autre session du pilot, dans ses mots : « La recette todo/self-test.mjs reste rouge sur 1 cas : la page du registre affiche « [object Object] » dans la carte de TF-3393 ».

Usage (relayé) : la session du diagnostic veut une recette du registre verte ; vous lisez ensuite un registre dont la page passe son contrôle, et des lots sans nom à protéger.

## 2. Verdict en une ligne

Recette du registre rejouée à 64 PASS et 0 FAIL ; 2 lots ingérés ; 5 enregistrements envoyés, de `dc2c29fd` à `db0a036c` ; la recette entière du pilot n'est pas rejouée.

## 3. Décisions attendues de l'humain

Les 3 bloquants qui retiennent la suite :

- Le retrait d'un nom de dépôt privé de 7 fichiers publics attend votre réponse à la décision 326 ; sans réponse, les 7 fichiers le gardent.
- La vague B attend 5 tours de travail réels au pilot depuis le 23/12/2026 ; 3 sont relevés à 22:28.
- Les réglages des décisions 303, 304, 323, 324 et 325 attendent vos réponses ; sans réponse, rien ne change.

Ce tour pose 1 décision neuve, la 326. Les 5 autres restent ouvertes : les décisions 303 et 304, posées le 18/12, et les décisions 323, 324 et 325, posées ce jour par 2 autres sessions du pilot. Elles sont reposées telles que la dernière synthèse du pilot les écrit. Chaque tableau se lit par ligne : une option, ce qui se passe si vous la choisissez, son coût et son retour arrière. Répondez par exemple « 326a, 324c ».

> **D-326 — Le nom de dépôt privé que Produit-68 écrit dans ses lots de retours, publié dans 7 fichiers suivis du pilot depuis le 07/12/2026, est-il un nom à protéger ?**
>
> - **De quoi s'agit-il** : un nom de 5 lettres, celui d'un dépôt privé où la session de Produit-68 lance ses agents. Il se lit dans le retour RX-8 du [lot du 23/12](input/00-retours/Produit-68%20-%20RETOURS%20-%2020261223a.md), entre « lancés dans » et « lisent ». Je ne l'écris pas ici : cette synthèse est enregistrée dans un dépôt public.
> - **Le problème** : ce nom n'est dans aucune des 2 tables de noms, donc aucune porte ne l'arrête. `git grep -i` le trouve dans 7 fichiers suivis du pilot depuis le 07/12. J'en ai fait entrer 4 ce jour avec les lots, sans le voir. Les 3 dossiers du poste qui portent ce nom sont des arbres de dépôts privés.
> - **Pourquoi vous** : doctrine, vous seul savez si ce nom désigne une identité à protéger. Le 17/10, vous aviez fait protéger le sigle par lequel 2 produits se nommaient.
> - **Recommandation : (a)** — les dépôts qui portent ce nom sont privés, le produit est pseudonymisé, et la substitution tient en une commande éprouvée le 17/10. Source consultée : la fiche de décision du sujet lié, dans [le registre des travaux](todo/TODO.jsonl), et [le lot du 23/12](input/00-retours/Produit-68%20-%20RETOURS%20-%2020261223a.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Le protéger dans l'arbre courant | Le nom et sa variante entrent à la table des produits du canal confidentiel ; `todo/anonymiser-suivis.mjs` met un pseudonyme à leur place dans les 7 fichiers suivis ; l'histoire déjà envoyée ne change pas, comme pour les noms de tiers le 28/11 | Simple × court : 1 commande, 7 fichiers, 2 recettes à rejouer | Possible : retirer l'entrée de la table ; les fichiers réécrits gardent le pseudonyme |
| (b) Ne pas le protéger | Le nom est tenu pour un nom de code sans lien public avec le client ; les 7 fichiers le gardent, les lots suivants aussi | Nul | Possible : choisir l'autre option plus tard ; chaque lot entré d'ici là allonge l'histoire |

> **Sans réponse** : (b) pour les 7 fichiers, qui gardent le nom ; dans un lot neuf, je continue d'y mettre son rôle à la place, à la réception.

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

Le tour a mesuré la cause du rouge avant d'y toucher, l'a reprise dans les 2 générateurs de page du registre, puis a traité les 2 lots trouvés au sas.

- **Cause mesurée avant d'y toucher, et différente de celle du signalement.** La page ne rend aucun objet : aucun des 2 générateurs ne lit le champ de la classe à créer. Les 3 mentions refusées par L11 (la règle du contrôle de page sur les littéraux de langage) sont des textes du registre qui citent « [object Object] ». Ce sont le contenu d'un retour ingéré ce jour, puis le titre et le contenu du sujet qui signalait le rouge. L'émetteur des pages met en code les littéraux cités ; sa liste n'avait pas celui-là.
  - preuve : contrôle de page joué sur `todo/TODO.html` avant la reprise, 3 mentions en L11 ; recherche du champ dans les 2 générateurs, 0 ligne.
- **Littéral ajouté à la liste des 2 générateurs.** La page courante et la page des sujets clos le rendent en code, dans un titre comme dans un contenu.
  - preuve : `node todo/generer-page.test.mjs` rend 6 PASS et 2 FAIL avant le code, 8 PASS et 0 FAIL après ; enregistrement `dc2c29fd`.
- **Bornes de l'émetteur alignées sur celles du contrôle de page.** Sondé sur une page jetable, le contrôle refusait 6 autres textes que l'émetteur laissait nus : un littéral ou un motif entre crochets, un marqueur qui porte une espace, un marqueur collé à un mot. Aucun n'est au registre aujourd'hui ; le premier aurait rougi la recette de la même façon.
  - preuve : sonde de 11 textes sur le générateur d'avant la reprise, 7 laissés nus, exit 1 et 6 constats ; après, 0 laissé nu et exit 0. La recette rend 7 PASS et 3 FAIL avant le code, 10 PASS et 0 FAIL après. Sur le registre réel, la page courante sort identique à l'octet près. La page des sujets clos passe de 67 à 69 citations en code. Enregistrement `a12c2839`.
- **Page du registre rejugée, recette du registre rejouée en entier.** Le cas rouge du signalement est vert.
  - preuve : `node todo/self-test.mjs` rend 64 PASS et 0 FAIL, de 21:45 à 21:58, contre 63 PASS et 1 FAIL au signalement. Le contrôle de page rend exit 0 sur la page de 2 636 sujets, de 22:04 à 22:10. Le sujet entré ensuite, le 2 637e, est jugé sur une page jetable : exit 0.
- **Sujet du signalement clos sur sa cause mesurée, `node todo/oracle-todo.mjs` à PASS.** Il est décidé sous la règle des décisions, qui laisse à la session un correctif d'outillage sans dépense ni geste irréversible. Sa clôture dit ce qui reste à faire.
  - preuve : sujet TF-3423, enregistrements `828b5cc9` et `d7f5dd2b`.
- **2 lots de Produit-68 trouvés au sas, accueillis et ingérés.** Le premier y attendait depuis 18:02 ; je ne l'avais pas vu à 18:22. Il porte 1 retour : la recette entière exigée de chaque agent ne tient pas quand une vague d'agents partage le poste. Le rapprochement le dit proche d'un sujet clos le 12/11. Le second est arrivé à 22:16, pendant la rédaction : 1 retour pour la forge de tests, sur un audit qui écrit dans l'arbre qu'il juge.
  - preuve : accueils à 21:55 et 22:24, 0 refus ; 2 candidatures, TF-3424 et TF-3426 ; `node oracles/oracle-boite-entree.mjs` PASS ; le sas est vide à 22:28.
- **Identifiant technique du second lot vérifié avant l'envoi.** L'ingestion le donnait à qualifier ; il est déjà dans 6 fichiers suivis de `digit-ai-forge-tests`, dépôt public.
  - preuve : `git grep` dans la forge de tests ; `gh repo view` rend PUBLIC.
- **Nom de dépôt privé mesuré, écarté du premier lot, inscrit au registre.** Ce lot portait une variante de 13 caractères de ce nom : son rôle a pris sa place avant l'enregistrement, avec 1 ligne d'annotation. Le nom court est déjà dans 7 fichiers suivis et 8 lignes ; aucune des 13 forges ne le porte, ni le second lot.
  - preuve : `git grep -i` sur le pilot et les 13 forges. La sonde de l'anonymiseur de l'accueil laisse ce nom et réécrit bien celui du produit. `gh repo view` rend PRIVATE pour les 3 dossiers du poste. Premier enregistrement `ffdbb298` du 07/12 ; sujet TF-3425 et sa fiche de décision.
- **Compte des produits vérifié après ces 2 ingestions.** L'autre session l'avait repris par son générateur ; il reste juste.
  - preuve : `node references/generer-compte-produits.mjs` rend « conforme, 40 produits connus du registre ».
- **Capture de cette reprise enregistrée avant toute écriture, et entièrement déduite.** La demande vient d'une autre session : aucune pièce ne cite vos mots. J'ai avancé sans votre accord parce que votre « A1 » demandait un registre vert et que la reprise est réversible.
  - preuve : capture C-fef9d922-3, enregistrée à 21:40, ordre « à l'heure ».
- **Envoi vérifié.** Les 5 enregistrements sont sur la branche principale du dépôt.
  - preuve : envois `14919c73..828b5cc9` à 22:07, `828b5cc9..d7f5dd2b` à 22:17 et `cee6a2e9..db0a036c` à 22:26, sous le GO permanent du pilot. `git rev-list --left-right --count HEAD...origin/main` rend `0 0` à 22:28.
- **Session d'origine prévenue.** Elle sait que la cause diffère de celle qu'elle avait notée, qu'un lot est ingéré et qu'une décision neuve est à reposer.
  - preuve : message envoyé à 22:12, reçu par sa boîte ; son texte suit.

```text
Information de la session « Version d'ISTO », sans demande : la recette du registre est de nouveau verte et TF-3423 est clos, sur une cause différente de celle de son titre (publié à 22:07 le 23/12, tête 828b5cc9).
1. Cause mesurée : la page ne rend aucun objet, et aucun des 2 générateurs ne lit classe_a_creer. Les 3 mentions que L11 refusait sont des textes du registre qui citent « [object Object] » : le contenu de TF-3393, puis le titre et le contenu de TF-3423. L'émetteur escLit mettait en code null, None ou undefined, pas ce littéral. Repris dans todo/generer-page.mjs et todo/generer-archive.mjs (dc2c29fd), puis bornes alignées sur celles de check_html (a12c2839) : un littéral entre crochets, un marqueur à espace ou collé à un mot rougissaient aussi, sondé sur une page jetable. todo/self-test.mjs : 64 PASS, 0 FAIL ; todo/generer-page.test.mjs : 10 PASS.
2. Le cliquet de todo/generer-page.test.mjs montera de 6 à 10 cas à votre prochaine recette entière : hausse attendue.
3. Un lot de Produit-68 attendait au sas depuis 18:02 : accueilli et ingéré (TF-3424, la recette entière exigée de chaque agent d'une vague ; proche de TF-2462). Le sas est vide, le compte de references/PRODUITS.md est conforme à 40.
4. Décision neuve D-326, à reposer dans vos restitutions tant qu'elle est ouverte : un nom de dépôt privé de Produit-68, absent des tables de noms, est lisible dans 7 fichiers suivis depuis le 07/12 (TF-3425, fiche de décision au registre). Il ne s'écrit dans aucun fichier suivi d'ici la réponse.
5. Ma synthèse prend l'indice h de output/04-plans. Rien à répondre.
```

Mesuré sur : les 2 générateurs de page, leurs 2 recettes, le registre des travaux et l'arbre suivi du pilot, relus à 22:28, périmètre 11 textes sondés, 10 cas, 64 cas et 7 fichiers.

## 5. Non traité — avec son motif

- **Le nom de dépôt dans les 7 fichiers déjà suivis** — motif : dependance_bloc_3, il attend votre réponse à la décision 326.
- **La recette entière du pilot sur ces 2 reprises** — motif : hors_perimetre, elle dure 104 minutes ; les recettes des fichiers touchés sont rejouées, et le compte de cas de la recette rapide y montera de 6 à 10.
- **La suite que proposait le sujet clos, sur la classe à créer** — motif : hors_perimetre, 16 retours du jour sont entrés sans classe et attendent leur tri ; action A-2.
- **La vague B** — motif : dependance_externe, 3 tours de travail réels sur 5 ; action A-3.
- **La barrière contre le retour des noms de tiers** — motif : hors_perimetre, elle attend votre « A1 » ; action A-1.
- **Le tri des 33 candidatures** — motif : hors_perimetre, il attend votre « A2 » ; action A-2.

## 6. Écarts à la lettre

- Aucun message de vous n'ouvre ce tour : j'ai agi sur le signalement d'une autre session, puis sur 2 lots du sas que votre « A1 » couvrait.
- J'ai clos un sujet créé par une autre session, sur une cause différente de celle de son titre.
- J'ai changé 1 mention dans le lot d'un produit avant de l'enregistrer, sans réponse déjà rendue pour ce type de nom : le produit garde son original.
- L'alignement des bornes va plus loin que le rouge signalé : il couvre 6 textes sondés qu'aucun sujet ne cite encore.
- Le message de l'enregistrement `a12c2839` dit « 5 textes » : la sonde en comptait 6, en 5 constats. Le sujet clos porte le compte juste.
- Cette synthèse a été déposée une première fois à 22:20 (enregistrement `cee6a2e9`) : elle disait le sas vide et 1 lot ingéré. Le second lot est arrivé à 22:16 ; je l'ai reprise avant de vous l'afficher.

## 7. Risques

- **Le nom de dépôt reste lisible dans 7 fichiers publics et dans l'histoire du dépôt.** Il tombe sur le client de Produit-68.
  - signal : `git grep -i` le trouve encore.
  - parade : votre réponse à la décision 326 ; d'ici là, son rôle prend sa place dans chaque lot neuf.
- **Une ingestion peut rougir une recette que mes contrôles d'après-midi ne jouaient pas.** Il tombe sur les autres sessions du pilot, qui héritent d'une recette rouge.
  - signal : un rouge à la recette du registre ou au compte des produits.
  - parade : je rejoue désormais 4 contrôles après chaque ingestion, dont la recette rapide de la page et le compte des produits.
- **Un nom de dépôt cité par un lot n'est vu par aucun relevé de l'accueil.** Il tombe sur le produit suivant qui nommera un dépôt privé.
  - signal : un nom de dépôt entre accents graves dans la ligne de contexte d'un lot.
  - parade : je cherche chaque nom de dépôt cité, à la réception ; la barrière est proposée dans le sujet TF-3425.
- **Les 2 reprises n'ont pas passé la recette entière.** Il tombe sur le pilot : un effet de bord hors des recettes rejouées ne serait vu qu'à la prochaine.
  - signal : un rouge neuf à cette recette.
  - parade : les 2 générateurs ne sont appelés que par les vues du registre, et la page réelle sort identique à l'octet près.

## 8. Prochaines actions

Ordre : A-1 d'abord, parce qu'un lot peut arriver à tout moment ; A-2 ensuite, parce que 33 retours attendent leur tri ; A-3 attend 2 tours.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Faire refuser par l'accueil un lot dont un nom relevé n'est ni mis sous un rôle ni déclaré faux positif, et le dire dans le gabarit des lots | à lancer | TF-3401 | auto_ia | hors_mandat : correction d'un sujet du registre, hors du signalement traité | `todo/accueillir-lot.mjs`, `todo/noms-de-personnes.mjs`, `gabarits/RETOURS-FORGES.md` | si rien n'est fait : le prochain lot de ce produit ramène des noms de tiers si la session ne les voit pas |
| A-2 | Trier les 33 candidatures sous la règle des décisions : créer les classes proposées par 16 retours, lire les 8 récidives, router chaque sujet | à lancer | TF-3367 | auto_ia | hors_mandat : tri du registre, que le mot « TODO » lance en entier | `node todo/journaliser.mjs --fichier <evenements.json>` | si rien n'est fait : les producteurs attendent une suite à leurs retours |
| A-3 | Relever les 2 tours de travail réels qui manquent, reprendre ce qu'ils montrent, puis lancer la vague B | à lancer | TF-3358 | auto_ia | dependance_externe : 2 tours de travail réels de plus au pilot ; reprise : relevé à chaque tour de travail de cette session | `node scripts/capture.mjs --tours --derniers 10` | si rien n'est fait : le fil et le test du lecteur en 5 étapes n'arrivent pas |

## 9. Traces

- Signalement : message de la session du diagnostic SWOT, reçu à 21:27.
- Reprise : `todo/generer-page.mjs`, `todo/generer-archive.mjs`, `todo/generer-page.test.mjs`, enregistrements `dc2c29fd` et `a12c2839`.
- Lots accueillis : `input/00-retours/Produit-68 - RETOURS - 20261223g.md`, le lot d'indice h du même produit, et leurs compagnons.
- Registre des travaux : TF-3423 clos, TF-3424, TF-3425 et TF-3426 créés, enregistrements `828b5cc9`, `d7f5dd2b` et `db0a036c` ; registre des décisions : D-326.
- Capture du tour : C-fef9d922-3, dossier d'utilisateur du poste.
- Mémoire de la session : 2 notes, sur les contrôles à rejouer après une ingestion et sur un nom de dépôt cité par un lot.
- Restitution précédente : `output/04-plans/Digit-AI - Synthese Mandat - Reprise des citations de la capture - 20261223g.md`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Page du registre et lot du sas - 20261223h.md`.

Réponse recommandée : 326a, 324c, 325b, 323a, 303a, 304a, A1, A2

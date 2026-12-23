---
destinataire: humain
---

# Synthèse Mandat — Correction de la restitution des actions 1 à 10 (23/12/2026)

## 0. Synthèse d'ouverture

Une cause écrite dans ma restitution de 21:20 était fausse. La page du registre n'affichait aucun objet : elle laissait passer tel quel un texte qu'un sujet du registre cite. Une autre session du pilot a repris la page et clos le sujet que j'avais inscrit ; la recette de la page passe, rejouée à 22:12. Vos décisions et vos actions de 21:20 ne changent pas. Une décision s'y ajoute, la 326, posée ce soir par cette autre session ; les 6 sont reposées ici en entier.

## 1. En-tête d'identification

Tour de correction, mené au pilot `digit-ai-factory`, le 23/12/2026, de 22:10 à 22:29, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, sans agent.

Demande : aucune demande neuve de votre part. Le tour suit le message d'une autre session du pilot, reçu à 22:10 : elle a clos le sujet TF-3423 sur une autre cause que celle de son titre.

Usage (déduit) : vous lisez la restitution de 21:20 sans sa phrase fausse, et vous voyez la décision posée depuis.

## 2. Verdict en une ligne

1 cause fausse rectifiée dans la restitution de 21:20 ; recette de la page du registre rejouée à 22:12 : 10 PASS, 0 FAIL.

## 3. Décisions attendues de l'humain

Les 6 bloquants qui retiennent la suite :

- Le remplacement d'un nom de dépôt privé dans 7 fichiers suivis attend votre réponse à la décision 326 ; sans réponse, les fichiers le gardent.
- La création du script de la revue de soi attend votre réponse à la décision 324 ; sans réponse, rien n'est créé.
- Les 3 corrections du contrôle de fin de tour attendent votre réponse à la décision 325 ; sans réponse, il refuse comme aujourd'hui.
- La lecture en clair d'une clé non secrète et le retrait des copies anciennes de votre compte attendent vos réponses aux décisions 303 et 304, posées le 18/12.
- Le réglage par défaut du Trio attend votre réponse à la décision 323, posée ce jour par une autre session ; sans réponse, le Trio complet reste la voie par défaut.
- Les 15 autres actions du diagnostic attendent votre choix, par leur identifiant ; sans réponse, elles restent en candidat.

Ce tour ne pose aucune décision. La décision 326, posée ce soir par une autre session du pilot, est reposée mot pour mot depuis sa synthèse : le « je » y désigne cette session. Les décisions 324, 325, 323, 303 et 304 sont reposées en entier, telles qu'à 21:20. Répondez par exemple « 326a, 324c, 325b, 323a, 303a, 304a ».

Chaque tableau d'options se lit ligne par ligne : l'option, ce qui se passe si vous la retenez, son coût et son retour arrière. La ligne « Sans réponse » dit ce qui s'applique d'ici là.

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

Ce tour a relu une cause à la source, rejoué une recette et rectifié la restitution de 21:20.

- Cause du dernier défaut de la recette entière relue au registre : le contenu du sujet TF-3393 cite le texte « [object Object] », et la page du registre ne mettait pas cette citation en code. La page ne rend aucun objet, contrairement à ce que j'écrivais à 21:20.
  - preuve : lecture du registre à 22:12 ; j'avais déduit la cause du type d'un champ de ce sujet, sans lire le texte que le contrôle refusait.
- Page du registre reprise par une autre session du pilot ; sa recette est rejouée par ma session.
  - preuve : `node todo/generer-page.test.mjs` à 22:12 : 10 PASS, 0 FAIL ; enregistrements `dc2c29fd` et `a12c2839` ; le sujet TF-3423 porte la cause juste au registre.
- Leçon inscrite à la mémoire de la session : lire le texte fautif à l'endroit que le contrôle nomme avant d'écrire une cause au registre.
  - preuve : note de mémoire du poste, mise à jour dans ce tour.

## 5. Non traité — avec son motif

- La phrase fausse de la synthèse du mandat à l'indice f, dernière ligne de son bloc 5 — motif : borne_atteinte, une synthèse enregistrée ne se réécrit pas en place ; cette synthèse la rectifie, et la clôture de TF-3423 au registre porte la cause juste.
- La recette entière du registre, que l'autre session dit revenue au vert — motif : borne_atteinte, elle dure 11 minutes ; la recette de la page, seule en cause, est rejouée.

## 8. Prochaines actions

Aucune action neuve : les actions de la restitution de 21:20 gardent leurs sélecteurs, et A1 et A2 y restent recommandées.

## 9. Traces

- Synthèse rectifiée : `output/04-plans/Digit-AI - Synthese Mandat - Actions 1 a 10 du SWOT de la Factory - 20261223f.md`.
- Sujet clos : TF-3423 dans `todo/TODO.jsonl` ; décision 326 dans `decisions/REGISTRE.jsonl`, sujet TF-3425.
- Synthèse de l'autre session : `output/04-plans/Digit-AI - Synthese Mandat - Page du registre et lot du sas - 20261223h.md`.
- Cette synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Correction des actions 1 a 10 du SWOT - 20261223i.md`.

Réponse recommandée : 326a, 324c, 325b, 323a, 303a, 304a

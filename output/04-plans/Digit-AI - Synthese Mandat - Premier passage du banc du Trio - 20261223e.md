---
role: synthèse du mandat « premier passage du banc du Trio », joué le 23/12/2026 ; résultats, décision D-323 posée, action A-4 passée à une autre session
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

Le banc du Trio a été joué en entier : 12 documents à défauts plantés, relus par 6 façons de composer la relecture, de Claude seul au trio complet avec un arbitre. Le résultat ne permet pas de dire que le Trio complet vaut mieux que Claude avec un seul tiers, parce que le banc est trop facile : Claude seul y retrouve déjà 56 défauts sur 60. Il vous revient de choisir entre durcir le banc avant de décider, ce que je recommande, et passer dès maintenant à Claude avec Gemini. L'ingestion des lots de retours, votre seconde demande, est menée par votre autre session ouverte sur le pilot.

Livré : [Note - Premier passage du banc du Trio](output/03-etudes/Digit-AI%20-%20Note%20-%20Premier%20passage%20du%20banc%20du%20Trio%20-%2020261223c.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Note - Premier passage du banc du Trio - 20261223c.md)

## 1. En-tête d'identification

Mandat de mesure sur le skill `delegue-a-codex-et-gemini` 1.25.0 de la forge `digit-ai-forge-agents`, le 23/12/2026, de 15:06 à 17:57, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 20 agents Claude pour le banc, 1 agent `relecteur` pour la note, Codex et Gemini sur 12 tirages réels.

Demande, dans vos mots : « A3, A4 »

Usage : le porteur lit les chiffres du banc pour régler le lot 3 du Trio, et sait que les retours du sas sont entrés au registre.

## 2. Verdict en une ligne

Banc joué sur 6 attelages et 12 cas, 0 rapprochement douteux restant : de 56 à 58 défauts plantés retrouvés sur 60 selon l'attelage, écart du Trio sur le meilleur attelage à un tiers de -1,7 point pour un seuil de 10 ; note CONFORME au lanceur de `quality-oracles` (6 PASS).

## 3. Décisions attendues de l'humain

Répondez par exemple « 323a ». La décision 323 naît de ce mandat ; les décisions 303 et 304, posées le 18/12 et encore sans réponse, sont reposées en entier à sa suite.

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
> - **Le problème** : chez Produit-81, le 17/12, le contrôle de ces copies a rendu PASS sur 4 pages que le socle des forges refuse, avec 20 échecs bloquants sur la seule page d'accueil. Une session ne sait pas laquelle des 2 versions elle appelle.
> - **Pourquoi vous** : irreversible, ces skills vivent dans votre compte, et les retirer est un geste que vous seul pouvez faire.
> - **Recommandation : (a)** — les versions des forges sont à jour et jugées ; les copies du compte ne le sont plus. Source consultée : la fiche de décision du sujet lié, dans [le registre des travaux](todo/TODO.jsonl), et [le lot du 17/12](input/00-retours/Produit-81%20-%20RETOURS%20-%2020261217f.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Retirer les copies du compte | `digit-ai-page-html` et `digit-ai-fiches-html` quittent le compte, et la charte Client-A 1.3.0 y prend la place de la version passée ; les sessions n'ont plus que les versions des forges | Non chiffré par la fiche | Non dit par la fiche |
| (b) Ne rien changer | Les 2 versions coexistent, et une session peut encore juger une page avec le contrôle de 155 lignes | Nul | Possible : choisir l'autre option plus tard |

> **Sans réponse** : (b), les 2 versions coexistent.

## 4. Traité — avec sa preuve

Le banc s'est joué dans un dossier de travail hors de tout dépôt, sur la version installée à 12:55. Les chiffres viennent du bilan du banc, relu à 17:50.

- Relectures de Claude : 24 passes écrites par 5 agents et scellées par le banc ; les 2 attelages sans tiers rendent « complet » sur 12 cas.
- Tirages réels : 12 demandes à Codex et à Gemini, de 15:12 à 16:37, toutes revenues avec un retour arbitrable.
- Arbitrages et avis : 36 arbitrages et 12 avis d'arbitre neuf écrits par 8 agents ; les 4 attelages à tiers rendent « complet » sur 12 cas.
- Rapprochement avec la vérité du banc : 46 rapprochements douteux au premier passage de la notation, 0 après 40 décisions motivées d'un agent juge.
- Résultat : Claude seul 56 défauts plantés retrouvés sur 60, Claude en 2 passes 57, Claude et Codex 57, Claude et Gemini 58, le Trio 57, le Trio avec arbitre neuf 57. Durée médiane d'un cas : 50 secondes pour Claude seul, 411,5 pour le Trio.
- Faits nets : sur 40 constats revus par le juge, 12 sont sans fondement, dont 11 de Codex et 0 de Gemini ; les relecteurs ont relevé 7 vrais défauts que personne n'avait plantés, dont 4 que Claude n'avait pas vus ; l'arbitre neuf écarte 6 faux constats, la session 9.
- Note de résultats relue par un agent qui ne l'avait pas écrite : 0 chiffre faux sur les chiffres vérifiables, 5 conclusions qui dépassaient les chiffres, reprises une à une avant la remise, dont celle sur l'arbitre neuf.
- Registre : 3 constats du banc entrent en candidats, TF-3406 à TF-3408.

Test du lecteur : réussi après 8 correction(s). Un agent relecteur, qui ne recevait que la note et ses 3 fichiers de mesures, a jugé que la décision se prend avec la note seule ; ses 5 conclusions trop fortes et ses 3 manques sont repris, sans second passage du test.

Mesuré sur : `bilan.json` du dossier de travail du banc, relu à 17:50, périmètre 12 cas et 6 attelages.

## 5. Non traité — avec son motif

- L'accueil et l'ingestion des lots du sas — motif : hors_mandat, la session « Version d'ISTO » du pilot les mène depuis 15:10 sur votre réponse à sa propre restitution ; mon agent a été arrêté à 15:07, avant toute écriture.

## 6. Écarts à la lettre

- Votre « A4 » n'est pas exécuté par cette session, pour ne pas ingérer 2 fois les mêmes lots.
- 34 fichiers d'arbitrage sur 36 ont été remis en forme par un script avant d'être acceptés par le banc : 129 champs en trop retirés des groupes fondus dans un autre, sans changer aucune décision.
- Les agents de relecture ont enchaîné 4 à 6 documents chacun, au lieu d'un agent neuf par document : la durée de Claude est celle que l'agent déclare, pas une mesure indépendante.

## 7. Risques

- Lire ce passage comme une preuve que Codex est inutile serait aller trop loin : Codex ajoute 3 des 4 vrais défauts non plantés que Claude avait manqués.
- Le dossier de travail du banc vit hors dépôt, sous un dossier temporaire du disque. Le bilan complet et les 40 décisions sont copiés dans le fichier de mesures posé à côté de la note ; les relectures, les arbitrages et les corrigés, eux, ne le sont pas.

## 8. Prochaines actions

Ordre : A-5 seule, parce qu'elle attend votre réponse à D-323.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-5 | Appliquer votre choix sur la voie par défaut : durcir le corpus et rejouer le banc sur 2 tirages, ou régler le skill sur Claude et Gemini | à lancer | TF-3406 | auto_ia | dependance_bloc_3 : attend votre réponse à D-323 | `references/banc/` et `references/modeles-tiers.json` du skill, puis `node scripts/banc.mjs` | si rien n'est fait : le lot 3 du Trio se règle sans mesure qui départage |

## 9. Traces

- Note de résultats : `output/03-etudes/Digit-AI - Note - Premier passage du banc du Trio - 20261223c.md`, et son fichier de mesures `.md.mesures.json`.
- Dossier de travail du banc : `C:\tmp\banc-trio-20261223` (`bilan.json`, `bilan.md`, `decisions.json`, `noter-2.json`, `tirage.log`).
- Décision D-323 : `decisions/REGISTRE.jsonl`.
- Candidats : TF-3406 à TF-3408 de `todo/TODO.jsonl`.
- Capture de la demande : C-e90f4895-1.
- Message de la session « Version d'ISTO » reçu à 15:07, réponse envoyée à 15:08.

Réponse recommandée : 323a, 303a, 304a

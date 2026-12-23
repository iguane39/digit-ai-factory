---
role: synthèse du mandat de construction des lots 1 et 2 des leviers de progrès du Trio, version 1.25.0 du skill publiée et installée
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

Les lots 1 et 2 du Trio sont construits, publiés et installés sur ce poste : vos prochaines demandes au trio de modèles, Claude, Codex et Gemini, passent par la version neuve. Une relecture que vous lancez doit désormais finir close ou abandonnée avec un motif, un arbitre neuf juge les constats graves et majeurs, et un banc de documents à défauts plantés existe pour mesurer ce que le Trio apporte. Ce banc n'a pas encore été joué en entier : aucun gain n'est donc chiffré à ce stade. Une seule chose vous revient, dire si je lance ce premier passage du banc, qui consomme une part notable de vos abonnements.

## 1. En-tête d'identification

Mandat de construction sur la forge `digit-ai-forge-agents` (skill `delegue-a-codex-et-gemini`, de 1.24.0 à 1.25.0), le 23/12/2026, de 09:28 à 13:01, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 4 agents `constructeur` et 3 agents `campagne`.

Demande, dans vos mots : « Lance la construction »

Usage (déduit) : le porteur lance ses prochaines demandes au Trio sur une version qui mesure, clôt et arbitre mieux.

## 2. Verdict en une ligne

Version 1.25.0 publiée au commit `3dfc8a7` et installée : recette complète du skill à 100 PASS et 0 FAIL, 7 sous-recettes passées en entier, 6 sujets sur 6 passés à « corrigé » au registre.

## 3. Décisions attendues de l'humain

Aucune décision neuve ne naît de ce mandat : votre choix du 22/12 sur le périmètre (les lots 1 et 2 ensemble) a été exécuté en entier. Les décisions 303 et 304, posées le 18/12 et encore sans réponse, sont reposées ici en entier ; répondez par exemple « 303a ».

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

Les 6 sujets décidés le 22/12 ont été construits par 6 agents en parallèle, de 09:28 à 11:14, puis fusionnés par un septième. Chaque agent a constaté ses cas rouges sur le code d'avant.

- L'objet d'une demande est obligatoire, un seul tiers peut passer par le parcours complet, et le journal dit d'où vient chaque geste. Les 3 skills qui appellent le Trio suivent. Preuve : sous-recette de lancement à 132 PASS, 0 FAIL.
- Une relecture que vous lancez finit close ou abandonnée avec un motif ; sinon la suivante est refusée pendant 7 jours. Preuve : au poste, les 3 relectures ouvertes de ce matin sont abandonnées avec leur motif, et le bilan rend 1 clôture et 3 abandons sur 4 demandes, 0 ouverte.
- Le banc à défauts plantés existe : 12 documents, 60 défauts plantés, 24 pièges, 6 attelages à comparer. Preuve : sa vérification rend PASS, sa recette 25 PASS, 0 FAIL ; un essai réel sur 1 document a fait retrouver à Codex les 5 défauts plantés.
- Une étude reçoit un dossier de sources daté, et chaque tiers un angle de relecture tiré au hasard. Preuve : sous-recette du parcours à 107 PASS, 0 FAIL.
- Un arbitre neuf juge les constats graves et majeurs ; retenir un constat exige une preuve, comme l'écarter ; un désaccord avec l'arbitre est motivé et compté. Preuve : une clôture sans avis ni preuve, acceptée hier, est refusée ; sous-recette de confrontation à 50 PASS, 0 FAIL.
- En conception, la rubrique de notation est scellée avant le premier agent, et une page sans oracle de design joué ne sort plus en PASS. Preuve : sous-recette des verdicts à 95 PASS, 0 FAIL.
- Fusion : 6 fusions, 17 adaptations entre lots, un échec de la première recette complète réparé à la cause (le self-test imposait un faux parc à ses sous-recettes), puis rejouée par la session de 12:37 à 12:53 : 100 PASS, 0 FAIL.
- Publication et installation : la branche principale de la forge est au commit `3dfc8a7`, 0 commit d'écart avec le distant ; 5 skills remis à niveau au poste, et le contrôle des skills installés rend PASS.
- Registre : les 6 sujets sont clos avec leurs gains constatés, 4 constats faits en passant entrent en candidats, et 4 usages d'empreinte neufs sont déclarés au registre des empreintes, dont le contrôle rend PASS.

Mesuré sur : sortie de `self-test.mjs --exiger tout` sur `c90ec98`, relue à 12:54, périmètre 7 sous-recettes.

## 5. Non traité — avec son motif

- Le premier passage du banc sur ses 6 attelages — motif : decision, il consomme vos abonnements de Codex et de Gemini sur 12 tirages réels et une soixantaine de passages d'agents Claude ; je le lance sur votre accord.
- Le lot 3 (angles prescrits, effort moyen contre haut, 1 tiers contre 2) et les 2 retraits du 18/12 — motif : hors_mandat, votre décision du 22/12 porte sur les lots 1 et 2, et le lot 3 se règle sur les chiffres du banc.

## 6. Écarts à la lettre

- Les 3 relectures ouvertes de ce matin sont abandonnées, pas closes : leur dossier de travail n'a pas été retrouvé, et leurs retours avaient déjà servi au projet de référentiel du matin. Le motif écrit au journal le dit.
- L'installation au poste s'est faite sans rejouer les suites des dépôts consommateurs : aucun des 5 skills remis à niveau n'est lu par ces suites.
- Le retrait des arbres de travail de la campagne a aussi retiré 7 arbres plus anciens de la même forge, tous propres et déjà publiés. Leurs commits et leurs branches restent.

## 7. Risques

- Toute commande du Trio lancée sans dire son objet est maintenant refusée. Les 2 autres sessions ouvertes sur ce poste, si elles relancent une commande apprise avant 12:55, recevront ce refus, qui nomme les 4 valeurs admises.
- Le journal d'arbitrage porte désormais 2 textes libres courts : le motif d'une dérogation à l'arbitre et celui d'un désaccord. Ils sont bornés et sans chemin, mais rien ne vérifie qu'ils ne nomment pas un client.
- La session du 22/12 qui a préparé ces lots n'a laissé aucune transcription sur ce poste. Si l'autre poste porte un début de construction non publié, il fait doublon et se jette.

## 8. Prochaines actions

Ordre : A-3 d'abord, parce que tout réglage du lot 3 attend ses chiffres ; A-4 ensuite, parce que des producteurs croient leurs retours lus.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-3 | Jouer le banc une première fois sur ses 6 attelages, revoir les constats douteux, et vous rendre le rappel, les faux constats et la durée par attelage | à lancer | TF-3310 | auto_ia | gate_gouvernance : campagne d'une soixantaine de passages d'agents sur vos abonnements, lancée sur votre accord | `node scripts/banc.mjs preparer`, puis `lancer --attelage` pour chacun, puis `noter` et `bilan` | si rien n'est fait : aucun gain du Trio n'est prouvé, et le lot 3 reste sans mesure |
| A-4 | Accueillir et ingérer les 14 lots de retours du sas d'arrivée, que le relevé d'ouverture dit en retard | à lancer | TF-0908 | auto_ia | hors_mandat : le tour exécutait la construction du Trio | `node todo/accueillir-lot.mjs`, puis `node todo/ingerer-lot.mjs` sur le fichier compagnon de chaque lot | si rien n'est fait : les lots continuent de vieillir sans être lus |

## 9. Traces

- Version publiée : `digit-ai-forge-agents`, commit `3dfc8a7`, 19 commits depuis `a0909d6`.
- Sujets : TF-3310 à TF-3315 de `todo/TODO.jsonl`, corrigés ; candidats TF-3363 à TF-3366.
- Recette complète : `C:\Users\iguan\AppData\Local\Temp\claude\s\716604562532\scratchpad\selftest-c90ec98.log`.
- Empreintes : `references/EMPREINTES.md`, 4 lignes du 23/12/2026.
- Étude d'origine : `output/03-etudes/Digit-AI - Etude - Leviers de progres du Trio - 20261222c.md`.
- Mode d'emploi du banc : `references/banc.md` du skill ; arbitre neuf : `references/lanceur.md`, section « Arbitre neuf ».

Réponse recommandée : 303a, 304a, A3, A4

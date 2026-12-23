## 0. Synthèse d'ouverture

Vos 3 actions sont jouées. Les 20 lots du sas sont au registre, soit 31 retours en candidats, et le sas est vide. 7 défauts d'outillage sont inscrits ; le 8e l'était déjà. La vague A tient sur ses 3 premiers tours réels : 3 sessions du pilot ont enregistré leur capture avant d'écrire. Il en faut 5 avant la vague B.

Un fait hors de vos 3 actions : des noms de tiers d'un client étaient publiés dans 13 lots d'un produit. Votre réponse 247a du 28/11 les couvrait déjà : je les ai retirés de l'arbre courant. La barrière qui empêche leur retour reste à poser.

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 23/12/2026, de 15:05 à 16:27, heure de Paris relevée par `date` ; le début est l'heure de votre message, gardé par le hook de réception. Session pilote Claude Fable 5.2, sans agent.

Demande, dans vos mots : « A1, A2, A3 »

Usage (déduit) : le porteur veut que les retours des producteurs entrent au registre, que la vague A soit éprouvée avant la vague B, et que les défauts vus en passant soient inscrits pour être décidés.

## 2. Verdict en une ligne

A1 et A3 faits, A2 relevé à 3 tours réels sur 5 ; registre des travaux et boîte d'entrée à PASS ; 13 lots publiés repris sous votre réponse 247a ; aucun lot refusé.

## 3. Décisions attendues de l'humain

Aucune décision neuve. Le seul bloquant qui retient la suite est daté :

- depuis le 23/12/2026, la vague B attend 5 tours de travail réels au pilot, et 3 sont relevés à 16:20.

Les décisions 303 et 304, posées le 18/12, restent ouvertes : votre message ne les citait pas. Elles sont reposées ici en entier depuis leur fiche du registre des travaux. Répondez par exemple « 303a ».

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

Le tour a enregistré sa capture, vidé le sas, repris des noms de tiers déjà publiés, inscrit les défauts et relevé les tours réels de la vague A.

**La capture du tour**

- **Capture enregistrée avant toute écriture.** C'est le premier tour réel de la vague A dans cette session : le rappel du hook est arrivé avec votre message, et la commande a rendu « à l'heure ».
  - preuve : capture C-fef9d922-1, enregistrée 1 min 16 s après votre message ; `node scripts/capture.mjs --tours`.

**A1, les lots du sas**

- **Sas partagé avant d'y toucher.** Une autre session du pilot avait reçu de vous la même action et venait de lancer un agent pour elle. Sur mon annonce, elle l'a arrêté à 15:11, avant toute écriture, et m'a laissé le sas.
  - preuve : son message reçu dans ce tour ; aucune ligne d'ingestion d'une autre session au registre.
- **Lots accueillis et ingérés, sans refus.** Le sas portait 17 lots, le plus ancien depuis 125 h. 2 étaient des remises en double, déjà ingérées le 21/12 : l'accueil les a retirées. Les 15 autres sont entrés à 15:17. 5 lots sont arrivés pendant le tour et sont entrés à 15:50. Total : 20 lots.
  - preuve : sorties de `node todo/accueillir-lot.mjs` et de `node todo/ingerer-lot.mjs`, après une répétition sur une copie du registre ; enregistrements `9598d882` et `3ea33c72`.
- **Retours entrés au registre en candidats.** Ils sont 31, de TF-3367 à TF-3393 et de TF-3402 à TF-3405. Par producteur : 17 de Produit-12, 6 de Produit-68, 5 de Produit-81, 3 de Produit-94. Par cible : 14 pour le pilot, 7 pour forge-tests, 6 pour `digit-ai-page-html`, 3 pour forge-audit, 1 pour forge-conception. 14 proposent une classe à créer et 8 sont marqués récidives.
  - preuve : compte relu dans `todo/TODO.jsonl` à 16:23.
- **Registre et boîte d'entrée verts.** La boîte d'entrée était en FAIL sur le sas oublié ; elle rend PASS, et le sas est vide.
  - preuve : `node todo/oracle-todo.mjs` rend PASS ; `node oracles/oracle-boite-entree.mjs` rend PASS à 16:00.
- **Tout est envoyé.** La porte d'identité a refusé 1 envoi, son relevé du compte ayant dépassé 20 s ; rejoué, il est passé.
  - preuve : envois `9bb66252..9598d882` et `9598d882..3ea33c72` ; `git rev-list --left-right --count HEAD...origin/main` rend `0 0` à 16:08.

**Les noms de tiers d'un client**

- **6 lots neufs de Produit-12 repris avant leur enregistrement.** Ils nommaient des tiers du cabinet que ce produit sert : un particulier et une société dans les titres de 4 documents, un regroupement de dossiers, 3 propriétaires dont 2 avec leur adresse. 29 remplacements par un rôle, avec une ligne d'annotation en tête de chaque lot.
  - preuve : relevé de l'accueil, qui ne nomme plus qu'une forme, un faux positif ; recherche des formes dans les lots, 0 reste.
- **13 lots déjà publiés repris sous votre réponse 247a.** Ces lots datent du 25/11 et du 16 au 18/12. Ils portaient des noms de même nature : les 2 des titres de documents, 2 personnes nommées en entier, un locataire, 2 sociétés, un nom de dossier et 2 regroupements. Ils portaient aussi l'adresse de la boîte du cabinet, qui révèle son nom. 58 remplacements par un rôle ; aucun fichier compagnon ne portait de nom. L'histoire git les garde, comme votre réponse le prévoit.
  - preuve : `git grep` sur les 11 formes, 0 fichier suivi ; le relevé `todo/noms-de-personnes.mjs`, joué sur les 191 fichiers suivis de ce producteur, ne rend plus que 2 faux positifs.
- **Récidive inscrite au registre, avec ce qui reste.** C'est le retour du sujet que votre réponse du 28/11 avait clos. Depuis, l'accueil nomme ces formes sans refuser le lot, et 12 lots les ont gardées les 16, 18 et 21/12. Le sujet est décidé par votre réponse et reste en cours.
  - preuve : sujet TF-3401 de `todo/TODO.jsonl`, récidive de TF-2911.
- **Décision 322 réservée par erreur, puis retirée.** Je l'avais réservée avant de lire que la même question était tranchée depuis le 28/11.
  - preuve : lignes du 23/12 de `decisions/REGISTRE.jsonl`, réservation puis retrait avec son motif.

**A3, les défauts d'outillage**

- **7 sujets inscrits en candidats.** Ils vont de TF-3394 à TF-3400 : un numéro de décision déjà affiché par un autre poste, un lien lu comme un pourcentage, une ligne de relecture attribuée à une autre session, un agent de lecture seule compté comme une écriture, et 3 défauts de la recette entière. Le 8e, l'identifiant de relecture déjà pris, était inscrit depuis le 22/12.
  - preuve : `node todo/journaliser.mjs` rend PASS avant et après ; enregistrement `4decc5ad` ; sujet TF-3329 pour le 8e.

**A2, les tours réels de la vague A**

- **3 tours de travail relevés, 3 captures à l'heure.** Depuis 13:11, 3 sessions du pilot ont reçu le rappel, et chacune a enregistré sa capture avant sa première écriture, 48 s, 1 min 16 s et 6 min 23 s après votre message. Aucune capture n'est entièrement déduite. La vague B attend 2 tours de plus.
  - preuve : `node scripts/capture.mjs --tours` et `--releve` à 16:20.
- **Enseignement de ces 3 tours.** Vos 3 messages étaient des sélecteurs d'actions. Chaque capture ne cite donc qu'une pièce sur 4 : vos mots ne portent pas l'usage, que la restitution précédente décrivait. Le rattachement d'une capture à celle qui la précède, prévu par le texte validé, n'a pas encore servi : aucune capture n'existait avant ces tours.
  - preuve : les 3 captures relues par `node scripts/capture.mjs --lire`.

Mesuré sur : le registre des travaux, le registre des décisions et les 3 captures du poste, relus à 16:23, périmètre 31 candidatures, 8 sujets inscrits et 3 tours.

## 5. Non traité — avec son motif

- **La vague B** — motif : dependance_externe, le texte validé la fait partir après 5 tours de travail réels, et 3 sont relevés ; action A-3.
- **La barrière contre le retour des noms de tiers** — motif : hors_perimetre, vos 3 actions ne la portaient pas, et la recette de l'accueil dépasse 5 minutes sous la charge du poste ; action A-1.
- **Le tri des 31 candidatures** — motif : hors_perimetre, votre action demandait leur entrée au registre ; action A-2.

## 6. Écarts à la lettre

- Vous aviez retenu « les 17 lots ». 15 sont entrés, 2 étaient des doubles, et 5 de plus sont arrivés pendant le tour : 20 lots.
- Vous aviez retenu « 8 défauts ». 7 sont inscrits : le 8e l'était déjà.
- Vous aviez retenu « puis lancer la vague B ». Elle n'est pas lancée : 3 tours réels sur 5.
- J'ai modifié 13 lots déjà ingérés, hors de vos 3 actions. Seuls leurs textes changent, sous votre réponse du 28/11 ; leurs fichiers compagnons sont intacts.

## 7. Risques

- **Les noms de tiers reviennent au prochain accueil.** Il tombe sur vous : le produit réécrit les mêmes titres dans chaque lot, 6 fois ce 23/12, et l'histoire d'un dépôt public ne s'efface pas.
  - signal : la ligne « NOMS DE PERSONNES À QUALIFIER » de l'accueil, que 3 enregistrements ont laissé passer les 16, 18 et 21/12.
  - parade : l'action A-1, qui fait refuser le lot par l'accueil.
- **Ces noms restent dans l'histoire publiée.** Il tombe sur le client du produit : les lots du 25/11 et du 16 au 18/12 se lisent encore dans les anciens enregistrements.
  - signal : aucun, l'histoire ne change pas.
  - parade : aucune sous votre réponse du 28/11, qui laisse l'histoire inchangée ; la réécrire resterait votre décision.
- **3 sessions écrivent le même registre.** Il tombe sur les numéros : 2 sessions peuvent prendre le même identifiant.
  - signal : `node todo/oracle-todo.mjs` en FAIL sur un identifiant pris 2 fois.
  - parade : chaque session relit le dernier identifiant avant d'écrire ; aucun doublon ce jour.

## 8. Prochaines actions

Ordre : A-1 d'abord, parce qu'un lot du même produit peut arriver ce soir ; A-2 ensuite, parce que 31 retours attendent leur tri ; A-3 attend 2 tours.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Faire refuser par l'accueil un lot dont un nom relevé n'est ni remplacé par un rôle ni déclaré faux positif, et le dire dans le gabarit des lots | à lancer | TF-3401 | auto_ia | hors_mandat : correction d'un sujet du registre, hors de vos 3 actions | `todo/accueillir-lot.mjs`, `todo/noms-de-personnes.mjs`, `gabarits/RETOURS-FORGES.md` | si rien n'est fait : le prochain lot de ce produit republie des noms de tiers si la session ne les voit pas |
| A-2 | Trier les 31 candidatures sous la règle des décisions : créer les 14 classes proposées, lire les 8 récidives, router chaque sujet | à lancer | TF-3367 | auto_ia | hors_mandat : tri du registre, que le mot « TODO » lance en entier | `node todo/journaliser.mjs --fichier <evenements.json>` | si rien n'est fait : les producteurs attendent une suite à leurs retours |
| A-3 | Relever les 2 tours de travail réels qui manquent, reprendre ce qu'ils montrent, puis lancer la vague B | à lancer | TF-3358 | auto_ia | dependance_externe : 2 tours de travail réels de plus au pilot ; reprise : relevé à chaque tour de travail de cette session | `node scripts/capture.mjs --tours --derniers 10` | si rien n'est fait : le fil et le test du lecteur en 5 étapes n'arrivent pas |

## 9. Traces

- Capture du tour : C-fef9d922-1, dossier d'utilisateur du poste.
- Lots : 20 lots sous `input/00-retours/`, datés du 21 au 23/12/2026.
- Enregistrements publiés : `9598d882`, `4decc5ad`, `3ea33c72`.
- Registre des travaux : TF-3367 à TF-3393 et TF-3402 à TF-3405 pour les lots, TF-3394 à TF-3400 pour les défauts, TF-3401 pour les noms de tiers.
- Registre des décisions : réservation puis retrait de la décision 322, `decisions/REGISTRE.jsonl`.
- Réponse appliquée : D-247, votre réponse du 28/11/2026, et son premier sujet TF-2911.
- Vague A : TF-3357 en cours, 3 tours réels relevés ; vague B : TF-3358.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Retours du sas et vague A - 20261223d.md`.

Réponse recommandée : 303a, 304a, A1, A2

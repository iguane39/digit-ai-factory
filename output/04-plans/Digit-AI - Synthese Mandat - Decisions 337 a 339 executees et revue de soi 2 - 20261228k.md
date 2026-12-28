---
destinataire: humain
---

# Synthèse Mandat — Décisions 337, 338 et 339 exécutées, revue de soi d'essai 2 jouée (28/12/2026)

## 0. Synthèse d'ouverture

Vos 3 réponses sont exécutées, et la revue de soi d'essai 2 sur 4 est jouée. Son relevé montre désormais 3 grandeurs gardiennes, sans seuil : 29 % de tours refusés, 21,2 % de récidives, 183 sujets de faux positif sur 90 jours.

L'étude demandée par « 338a » déplace la question. Le contrôle le plus nommé est le juge des restitutions, que vos réponses ont déjà modifié 2 fois en décembre. Il pèse au plus 4,1 % des sujets créés. Une décision vous est posée sur la forme à retenir. La consigne de retrait de « 339b » est écrite pour le tour de modèle de la 4e revue d'essai.

Livré : [Étude — Règle à l'origine d'un sujet du registre](output/03-etudes/Digit-AI%20-%20Étude%20-%20Règle%20à%20l%20origine%20d%20un%20sujet%20du%20registre%20-%2020261228d.md) (c:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Règle à l origine d un sujet du registre - 20261228d.md)

## 1. En-tête d'identification

Restitution du mandat mené au pilot `digit-ai-factory`, le 28/12/2026, de 11:26 à 12:04, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, avec 1 agent relecteur pour le test du lecteur.

Demande, dans vos mots : « 337a, 338a, 339b ».

Usage : le porteur a tranché les 3 décisions posées sur la revue de soi ; il attend que chaque réponse soit exécutée et que la revue d'essai due ce lundi soit jouée.

Suite de la restitution de 09:43, qui posait ces 3 décisions et annonçait la revue de soi d'essai 2 au départ de ce message.

Capture et fil enregistrés à 11:27, avant la première écriture du tour.

## 2. Verdict en une ligne

3 décisions exécutées sur 3 : recette du script 64 PASS sur 64, revue d'essai 2 jouée avec 2 candidats inscrits, contrôle du registre PASS, test du lecteur réussi après 11 corrections.

## 3. Décisions attendues de l'humain

Les 2 bloquants qui retiennent la suite :

- La forme sous laquelle la revue de soi nommera un contrôle attend votre réponse à la décision 344. Sans elle, la revue ne nomme aucun contrôle, et le sujet reste en cours.
- Les revues d'essai 3 et 4 attendent leur lundi, le 04/01 et le 11/01/2027. Aucune réponse de votre part n'est nécessaire.

Ce tour pose 1 décision. Le tableau d'options se lit ligne par ligne : l'option, ce qui se passe si vous la retenez, son coût et son retour arrière. La ligne « Sans réponse » dit ce qui s'applique d'ici là.

> **D-344 — Sous quelle forme la revue de soi nomme-t-elle le contrôle qui a produit le plus de sujets ? (TF-3509)**
>
> - **De quoi s'agit-il** : la suite de l'étude que votre réponse « 338a » demandait, sur la revue de soi hebdomadaire du pilot, le script `scripts/revue-de-soi.mjs`.
> - **Le problème** : le registre ne note pas quel contrôle a produit un sujet. Le titre le dit pour 28 sujets de faux positif sur 62. Parmi eux, le premier est `oracle-document-imprime`, 6 sujets tous corrigés. Toutes classes, c'est le juge des restitutions, de 1,2 % à 4,1 % des sujets créés.
> - **Pourquoi vous** : arbitrage. Vous choisissez si la revue doit proposer d'elle-même de modifier ou de retirer un contrôle, sur une mesure qui pèse au plus 4,1 % des sujets.
> - **Recommandation : (a)** — le script sait compter des titres, pas juger un contrôle ; le tour de modèle le peut, et il porte déjà le retrait depuis « 339b ». Source consultée : [l'étude de la règle à l'origine d'un sujet](output/03-etudes/Digit-AI%20-%20Étude%20-%20Règle%20à%20l%20origine%20d%20un%20sujet%20du%20registre%20-%2020261228d.md), sections « La mesure » et « Les formes possibles ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Le script nomme, le tour de modèle propose | Chaque relevé nomme le contrôle le plus cité au titre des faux positifs sur 30 jours, et le plus cité au titre toutes classes sur 90 jours, avec la part des titres lus. Aucun candidat n'en naît. Le tour de modèle de la 4e revue d'essai propose de le modifier ou de le retirer | Simple × court | Possible : retirer ces 2 lignes du relevé |
| (b) Le script nomme et inscrit | Comme (a), et la revue inscrit un candidat « modifier ou retirer » quand un même contrôle reste premier 2 relevés de suite. Ce jour, il viserait un contrôle dont les 6 sujets sont corrigés, ou le juge des restitutions, déjà modifié 2 fois en décembre | Moyen × court | Possible : retirer la règle de la table |
| (c) Ne rien ajouter | La revue ne nomme aucun contrôle. L'étude reste au dossier | Nul | Sans objet |

> **Sans réponse** : (c), rien n'est ajouté ; le sujet reste en cours au registre.

D'autres sessions du pilot ont posé aujourd'hui leurs propres décisions, qu'elles affichent en entier dans leur restitution. Cette restitution ne les repose pas.

## 4. Traité — avec sa preuve

**Décision 337, option (a) : les grandeurs gardiennes**

- Le relevé et le journal de la revue de soi portent 3 grandeurs, lues sans seuil : tours refusés, récidives, sujets de classe « oracle-faux-positif ». Chacune montre son écart au relevé d'avant et à la base du 23/12.
  - preuve : `scripts/revue-de-soi.mjs` en version 1.1.0, constante `GARDIENNES` et fonction `grandeursGardiennes` ; enregistrement `483c43ba`.
- Aucun arrêt, aucune reconduite ni aucun candidat n'en dépend.
  - preuve : cas « gardiennes — sans seuil » de `scripts/revue-de-soi.test.mjs` : 99,9 % de tours refusés, 100 % de récidives et 12 faux positifs rendent le même bilan que 0, sans pause ni arrêt. Aucune règle de la table ne lit le capteur ajouté.
- Recette du script : 64 cas PASS sur 64, contre 54 avant ce tour.
  - preuve : `node scripts/revue-de-soi.test.mjs`, code de sortie 0, rejouée à 11:55.
- Valeurs du relevé du jour : 29 % de tours refusés, soit 280 sur 965, contre 30,1 % le 23/12 ; 21,2 % de récidives, soit 122 sur 575, contre 26,5 % ; 183 sujets de faux positif sur 90 jours, contre 192.
  - preuve : champ `gardiennes` de la dernière ligne de `todo/observabilite/revue-de-soi-<poste>.jsonl`.
- La décision du 22/02/2027 sur la planification lira ces grandeurs.
  - preuve : champ `revue_commande` du sujet TF-3348, mis à jour ce jour.

**Décision 338, option (a) : l'étude courte**

- L'étude définit « la règle qui a produit un sujet » : le contrôle dont le verdict est à l'origine du sujet, nommé au fichier, ou au numéro de règle quand le fichier en porte plusieurs.
  - preuve : `output/03-etudes/Digit-AI - Étude - Règle à l origine d un sujet du registre - 20261228d.md`, section « La définition proposée ».
- Aucun champ du registre ne porte cette règle. Le titre la nomme pour 28 sujets de faux positif sur 62 en 30 jours, répartis sur 25 contrôles.
  - preuve : script `m-regle-echantillon.mjs`, gardé avec ses relevés dans le fichier `.mesures.json` voisin de l'étude.
- Toutes classes, le contrôle le plus nommé est le juge des restitutions, compté sur ses 2 fichiers : de 1,2 % à 4,1 % des sujets créés selon la fenêtre et le champ lu.
  - preuve : scripts `m-regle.mjs` et `m-regle-juge.mjs` du même fichier, rejoués sur 30 et sur 90 jours.
- La revue de soi n'a pas changé sur ce point : sa table garde ses 6 règles.
  - preuve : `git diff --stat` ne touche pas `references/REVUE-DE-SOI.json` ; le relevé du jour cite la table 1.0.0 du 24/12.
- Contrôle d'écriture de l'étude : PASS.
  - preuve : `node oracles/oracle-ecriture.mjs` sur le fichier de l'étude, code de sortie 0.

**Décision 339, option (b) : le retrait porté par le tour de modèle**

- La consigne est écrite là où la session de la 4e revue d'essai la lira : le tour de modèle propose au moins un retrait, nommé avec sa mesure et inscrit en candidat, ou écrit pourquoi aucun ne tient.
  - preuve : champ `revue_commande` du sujet TF-3346, revue datée au 11/01/2027.
- Le script ne change pas pour cette décision.
  - preuve : aucune règle de retrait dans `references/REVUE-DE-SOI.json`, inchangé.

**Revue de soi d'essai 2 sur 4**

- Jouée le 28/12 de 11:34 à 11:35, sans appel de modèle : 9 capteurs lus en 62,4 s, 10 signaux, 9 candidats.
  - preuve : `node scripts/revue-de-soi.mjs --sortie <fichier du dossier de travail>`, code de sortie 0 ; ligne de rang 2 au journal du poste.
- 2 candidats inscrits, TF-3516 et TF-3517 : les outils `jq` et `osv-scanner`, attendus par 2 forges et absents du chemin du poste. 7 autres candidats sont retenus par une clé déjà au registre, et 1 signal reste à confirmer au relevé suivant.
  - preuve : 1 création par numéro dans `todo/TODO.jsonl` ; `node scripts/revue-de-soi.mjs --etat` rend « 2 revue(s) jouée(s) sur les 4 d'essai ».

**Registre et dépôt**

- Les 3 candidatures sont décidées, puis portées à leur état du jour : TF-3508 clos sur ses gains constatés, TF-3509 en cours dans l'attente de la décision 344, TF-3510 en cours jusqu'au 11/01/2027.
  - preuve : `node todo/journaliser.mjs`, verdict PASS avant et PASS après, à 11:42 puis à 11:57.
- Enregistrements `483c43ba` et `e138d065`, présents au dépôt distant à 12:03.
  - preuve : `git rev-list --count origin/main..HEAD` rend 0 après `git fetch`.

Test du lecteur : réussi après 11 corrections, 7 au premier envoi et 4 au second, sur l'étude, le script et le relevé. Au suivi du fil, le relecteur a compté 2 promesses qu'il ne pouvait pas vérifier, 3 éléments sans ligne et 4 liens rompus. Tous sont repris, sauf 1 élément sans ligne : un essai du relevé, qui n'a servi qu'à contrôler les reprises. Consigné sous RI-20261228-03 et RI-20261228-04.

## 5. Non traité — avec son motif

- Les 2 lignes du relevé qui nommeraient un contrôle — motif : dependance_bloc_3, elles attendent votre réponse à la décision 344.
- L'installation de `jq` et de `osv-scanner` sur le poste — motif : hors_mandat, la revue les inscrit en candidats de votre ressort, à trancher à la revue hebdomadaire.
- La cause de la baisse des 3 grandeurs depuis le 23/12 — motif : hors_mandat, l'option (a) les lit sans les expliquer.
- Le lot de retours arrivé ce matin au sas des entrants — motif : hors_mandat, il relève de l'accueil du pilot, pas de vos 3 réponses.

## 6. Écarts à la lettre

Vous avez écrit « 337a », dont l'option dit « chaque relevé montre les 3 grandeurs » → le script joue pour cela un 9e capteur, `scripts/relever-usages.mjs` → pourquoi : la part des tours refusés ne se lit dans aucun des 8 capteurs d'avant.

- L'écart au relevé d'avant ne se lit pas encore : la revue du 24/12 ne portait pas ces grandeurs. Le relevé le dit, et l'écart se lira le 04/01/2027.
- Le relevé compte les sujets créés de 2 façons : 575 par date de demande pour les grandeurs, comme la base du 23/12, et 586 par horodatage pour la ligne du registre. Une phrase du relevé le dit.
- Ajout de ma part : une date de demande dans le futur ne compte dans aucune fenêtre.
- Ajout de ma part : la décision 344, que « 338a » annonçait par « la revue ne change pas avant votre lecture ».
- L'étude est nommée « Étude », pas « Note » : le catalogue des documents ne connaît pas de note de ce type.
- Les enregistrements portent aussi des lignes d'autres sessions du pilot, écrites dans les 2 mêmes registres et pas encore enregistrées.
- Le test du lecteur a pris 3 envois au lieu de 2 : ma consigne ne demandait pas le bloc de comptes que l'outil de consignation exige.
- Le second enregistrement reprend une phrase de l'étude, après le dernier passage du relecteur.
- Mon envoi de 12:03 a aussi porté 2 enregistrements d'une autre session du pilot, déjà présents dans le dépôt local.

## 7. Risques

- La part des tours refusés dépend d'un capteur qui lit les transcriptions du poste.
  - signal : la grandeur affichée « non lue » au relevé ;
  - parade : la revue continue, et les 2 autres grandeurs se lisent au registre.
- Les 3 grandeurs baissent depuis le 23/12 sans que la revue y soit pour quelque chose.
  - signal : une lecture du 22/02/2027 qui porterait cette baisse au crédit de la revue ;
  - parade : le relevé écrit sous le tableau qu'elles bougent pour des raisons que la revue ne commande pas.

## 8. Prochaines actions

Ordre : A-3 d'abord, parce qu'elle suit votre réponse à la décision 344 ; A-4 part seule le lundi 04/01/2027.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-3 | Appliquer votre réponse à la décision 344 et la consigner | à lancer | TF-3509 | auto_ia | dependance_bloc_3 : le sujet attend la réponse | `node todo/journaliser.mjs --fichier <événements>` | si rien n'est fait : l'étude reste sans suite et le sujet en cours |
| A-4 | Jouer la revue de soi d'essai 3 sur 4 | à lancer | TF-3346 | auto_ia | programmée, départ : l'ouverture d'une session du pilot le lundi 04/01/2027, qui l'annonce due | `node scripts/revue-de-soi.mjs --sortie <fichier du dossier de travail>` | si rien n'est fait : la série d'essai s'arrête à 2, et l'écart entre 2 relevés ne se lit pas |

## 9. Traces

- Script et recette : `scripts/revue-de-soi.mjs`, `scripts/revue-de-soi.test.mjs`.
- Étude : `C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Règle à l origine d un sujet du registre - 20261228d.md`, et son fichier `.mesures.json` voisin.
- Journal de la revue : `todo/observabilite/revue-de-soi-<poste>.jsonl`, ligne de rang 2.
- Registre : `todo/TODO.jsonl`, sujets TF-3346, TF-3348, TF-3508, TF-3509, TF-3510, TF-3516 et TF-3517 ; `decisions/REGISTRE.jsonl`, décisions 337 à 339 et 344.
- Capture et fil du tour : `node scripts/capture.mjs --lire C-e197f46e-2`.
- Enregistrements : `483c43ba` et `e138d065` ; cette synthèse part dans l'enregistrement suivant.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Decisions 337 a 339 executees et revue de soi 2 - 20261228k.md`.

Réponse recommandée : 344a

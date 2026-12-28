# Synthèse Mandat — Décision 344 exécutée : la revue de soi nomme le contrôle le plus cité (28/12/2026)

## 0. Synthèse d'ouverture

Votre réponse « 344a » est exécutée. Le relevé de la revue de soi nomme désormais 2 contrôles, comptés au titre des sujets du registre, et aucun candidat n'en naît. Un contrôle y est un fichier, ou une règle numérotée quand le titre la cite.

Joué à blanc sur le registre du jour, il nomme le contrôle des documents imprimés parmi les faux positifs de 30 jours, avec 6 sujets. Toutes classes sur 90 jours, il nomme le juge des restitutions, avec 36 sujets. Le premier relevé réel à porter ces 2 lignes sera celui du lundi 04/01/2027. La proposition de modifier ou de retirer un contrôle reste au tour de modèle de la 4e revue d'essai, dont la consigne est complétée.

## 1. En-tête d'identification

Restitution du mandat mené au pilot `digit-ai-factory`, le 28/12/2026, de 13:52 à 14:08, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, avec 1 agent relecteur pour le test du lecteur.

Demande, dans vos mots : « 344a ».

Usage : le porteur a tranché la décision 344 par l'option (a) ; il attend que la revue de soi nomme le contrôle le plus cité, sans qu'un candidat en naisse.

Suite de la restitution de 12:04, qui posait la décision 344 après l'étude « Règle à l'origine d'un sujet du registre ». Cette étude est au dossier `output/03-etudes`, sous l'indice 20261228d.

Capture et fil enregistrés à 13:53, avant la première écriture du tour.

## 2. Verdict en une ligne

Décision 344 exécutée par son option (a) : recette du script 73 PASS sur 73, relevé à blanc à 6 sujets comme l'étude et à 36 contre 35, contrôle du registre PASS.

## 3. Décisions attendues de l'humain

Aucune décision n'est attendue de vous dans ce tour.

Le seul bloquant est une échéance : les revues d'essai 3 et 4 attendent leur lundi, le 04/01 et le 11/01/2027.

D'autres sessions du pilot ont posé aujourd'hui leurs propres décisions, qu'elles affichent en entier dans leur restitution. Cette restitution ne les repose pas.

## 4. Traité — avec sa preuve

**Décision 344, option (a) : le script nomme, le tour de modèle propose**

- Le relevé de la revue de soi porte une section de 2 lignes, « Contrôle le plus nommé au titre des sujets ». Chaque ligne donne le contrôle, son nombre de sujets, ses égalités et la part des titres lus.
  - preuve : `scripts/revue-de-soi.mjs` en version 1.2.0, constante `CONTROLES` et fonction `controlesNommes` ; enregistrement `708bb5ad`.
- La lecture est celle de l'étude, figée dans le script. Le motif lit dans le titre un nom de fichier commençant par « oracle- », « hook- », « run- » ou « lib- », ou une règle numérotée. Les 2 fichiers du juge des restitutions, `hook-restitution` et `oracle-synthese`, comptent pour 1 contrôle.
  - preuve : cas « contrôles — vert » de `scripts/revue-de-soi.test.mjs` : 2 fichiers du juge dans un même titre comptent 1 fois.
- Chaque ligne du journal du poste portera les mêmes comptes, dans un champ `controles`.
  - preuve : champ `controles` de la ligne construite par la fonction `revue` du script ; les cas de la recette le lisent.
- Le script n'appelle toujours aucun modèle, et aucun contrôle bloquant n'est ajouté.
  - preuve : l'enregistrement `708bb5ad` ne touche que le script et sa recette ; aucun hook, aucun oracle ni aucune règle ne change.
- Aucun candidat, aucun signal ni aucune garde n'en dépend.
  - preuve : cas « contrôles — sans candidat » de la recette : 12 sujets sur 12 qui nomment le même contrôle rendent le même bilan, les mêmes gardes et les mêmes signaux qu'aucun titre lu. La table garde ses 6 règles : `git diff --stat` ne touche pas `references/REVUE-DE-SOI.json`.
- Recette du script : 73 cas PASS sur 73, contre 64 avant ce tour.
  - preuve : `node scripts/revue-de-soi.test.mjs`, code de sortie 0.
- Relevé joué à blanc sur le registre réel, sans rien écrire : parmi les faux positifs de 30 jours, `oracle-document-imprime`, 6 sujets, 28 titres lus sur 62. Ce sont les comptes de l'étude.
  - preuve : `node scripts/revue-de-soi.mjs --essai --sortie <fichier du dossier de travail>`, code de sortie 0, relevé de 53 lignes.
- Même relevé, toutes classes sur 90 jours : le juge des restitutions, 36 sujets, 373 titres lus sur 1 956. L'étude du matin comptait 35 sujets sur 1 946 : 10 sujets ont été créés depuis.
  - preuve : même commande, ligne 49 du relevé.

**Le tour de modèle de la 4e revue d'essai**

- Sa consigne lui demande de lire ces 2 lignes, puis de proposer de modifier ou de retirer le contrôle nommé, ou d'écrire pourquoi il n'y a pas lieu. Il lit d'abord l'état des sujets qui nomment ce contrôle.
  - preuve : champ `revue_commande` du sujet TF-3346, mis à jour ce jour.
- La décision du 22/02/2027 sur la planification lira cette proposition.
  - preuve : champ `revue_commande` du sujet TF-3348, mis à jour ce jour.

**Registre et dépôt**

- Le sujet TF-3509 passe à son état de clôture au registre, avec ses gains constatés et ce qui n'est pas encore obtenu.
  - preuve : `node todo/journaliser.mjs`, verdict PASS avant et PASS après, à 13:57.
- Votre réponse est consignée au registre des décisions.
  - preuve : ligne de réponse de la décision 344 dans `decisions/REGISTRE.jsonl`, lettre (a).
- Enregistrements `708bb5ad` et `e522a857`, présents au dépôt distant à 14:03.
  - preuve : `git rev-list --count origin/main..HEAD` rend 0 après `git fetch`.

Test du lecteur : réussi après 5 corrections, 2 au premier envoi et 3 au second, toutes sur cette restitution. Au suivi du fil, le relecteur n'a compté aucune promesse non tenue ni aucun élément sans ligne, et 3 liens rompus, tous repris. Consigné sous RI-20261228-13 et RI-20261228-14.

## 5. Non traité — avec son motif

- Une revue de soi réelle portant les 2 lignes au journal du poste — motif : hors_mandat, la 3e revue d'essai est due le lundi 04/01/2027, et une revue jouée avant fausserait la cadence de la série.
- La proposition de modifier ou de retirer un contrôle — motif : hors_mandat, l'option (a) la confie au tour de modèle de la 4e revue d'essai, le 11/01/2027.
- Un champ du registre qui nommerait le contrôle à la création d'un sujet — motif : hors_mandat, l'étude l'écarte pour une grandeur qui pèse au plus 4,1 % des sujets.

## 6. Écarts à la lettre

Vous avez écrit « 344a », dont l'option dit « Aucun candidat n'en naît » → le relevé écrit cette phrase dans son dernier paragraphe, pas sous les 2 lignes → pourquoi : la recette du script borne le relevé à 60 lignes, une page.

- Une ligne peut nommer une règle numérotée, par exemple S8, plutôt qu'un fichier. L'étude définit le contrôle à ce grain, et son motif lit les règles numérotées S et R.
- Ajout de ma part : quand plusieurs contrôles ont le même compte, la ligne nomme le premier par ordre alphabétique et dit le nombre d'égalités.
- Ajout de ma part : la consigne du sujet TF-3348 lit aussi ces 2 lignes, pour la décision du 22/02/2027.
- La seconde ligne rend 36 sujets, pas les 35 de l'étude : le registre a grandi de 10 sujets entre 11:00 et 13:58.
- L'enregistrement du registre ne porte que mes 3 lignes. Une ligne d'une autre session, écrite dans le même fichier, reste à enregistrer par elle.

## 7. Risques

- Le motif ne lit qu'une partie des titres : 28 sur 62 pour les faux positifs.
  - signal : une part des titres lus qui baisse d'un relevé au suivant ;
  - parade : chaque ligne affiche cette part, et le tour de modèle lit l'état des sujets avant de proposer.
- Un titre peut nommer un contrôle que le sujet demande d'étendre, pas de corriger.
  - signal : un premier contrôle dont les sujets sont tous clos, comme `oracle-document-imprime` ce jour ;
  - parade : le relevé écrit qu'un titre ne prouve pas l'origine du sujet, et aucun candidat ne naît du compte.

## 8. Prochaines actions

Ordre : A-4 part seule le lundi 04/01/2027 ; aucune autre action n'est ouverte par ce tour. L'action A-3 de la restitution de 12:04 est faite : c'est ce tour.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-4 | Jouer la revue de soi d'essai 3 sur 4, la première à porter les 2 lignes | à lancer | TF-3346 | auto_ia | programmée, départ : l'ouverture d'une session du pilot le lundi 04/01/2027, qui l'annonce due | `node scripts/revue-de-soi.mjs --sortie <fichier du dossier de travail>` | si rien n'est fait : la série d'essai s'arrête à 2, et aucun relevé du journal ne nomme de contrôle |

## 9. Traces

- Script et recette : `scripts/revue-de-soi.mjs`, `scripts/revue-de-soi.test.mjs`.
- Étude de référence : `output/03-etudes/Digit-AI - Étude - Règle à l origine d un sujet du registre - 20261228d.md`.
- Registre : `todo/TODO.jsonl`, sujets TF-3346, TF-3348 et TF-3509 ; `decisions/REGISTRE.jsonl`, décision 344.
- Capture et fil du tour : `node scripts/capture.mjs --lire C-e197f46e-3`.
- Enregistrements : `708bb5ad` et `e522a857` ; cette synthèse part dans l'enregistrement suivant.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Decision 344 executee et controle le plus nomme - 20261228n.md`.

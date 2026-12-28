---
destinataire: humain
---

# Synthèse Mandat — Note « personnage joueur » vérifiée, 3 candidatures inscrites (28/12/2026)

## 0. Synthèse d'ouverture

La note du 27/12 se trompe sur son point de départ. La revue de soi qu'elle croit proposée est décidée depuis le 24/12 et en service ; sa première revue a tourné ce jour-là. Ses 3 ajouts restent recevables, et aucun n'est déjà tenu en entier : 3 candidatures sont inscrites au registre, rattachées à la revue de soi, et les 2 fichiers sont rangés.

Une réserve pèse sur le premier ajout. Les 3 grandeurs à faire baisser ont baissé du 23/12 au 28/12, alors que la revue n'a joué qu'une fois. Le critère « au moins une baisse » de la note serait donc tenu sans elle. Rien n'est appliqué dans ce tour. Vous répondez aux 3 décisions par les sélecteurs de la dernière ligne.

## 1. En-tête d'identification

Restitution du mandat mené au pilot `digit-ai-factory`, le 28/12/2026, de 09:21 à 09:43, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, sans agent.

Demande, dans vos mots : « Exécute ce prompt avec ces fichiers », suivie du prompt de vérification de la note de cadrage du 27/12/2026 et de ses 2 fichiers joints.

Usage : le porteur décide, pour chacun des 3 ajouts proposés à la revue de soi, s'il le retient, à partir d'un constat vérifié sur le dépôt.

Capture et fil enregistrés à 09:29, avant la première écriture du tour.

## 2. Verdict en une ligne

3 besoins vérifiés : 0 déjà couvert, 2 couverts en partie, 1 absent ; 3 candidatures inscrites, contrôle du registre PASS.

## 3. Décisions attendues de l'humain

Les 2 bloquants qui retiennent la suite :

- Les 3 candidatures attendent vos 3 réponses ci-dessous. Sans réponse, elles restent candidates et la revue de soi ne change pas.
- La revue de soi d'essai 2 sur 4, due ce lundi, attend votre prochain message ou la prochaine session du pilot : votre critère de sortie borne ce tour à 3 candidatures. Sans elle, la série des 4 revues d'essai prend du retard.

Ce tour pose 3 décisions, une par candidature. Aucune autre décision du pilot n'attend : vos réponses de ce matin ont fermé les décisions 330 à 336. Chaque tableau d'options se lit ligne par ligne : l'option, ce qui se passe si vous la retenez, son coût et son retour arrière. La ligne « Sans réponse » dit ce qui s'applique d'ici là. Une recommandation accompagne chaque question parce que le format l'exige ; elle ne vaut pas choix.

> **D-337 — Sur quelles grandeurs juge-t-on la revue de soi, en plus de la part de ses candidats retenus ? (TF-3508)**
>
> - **De quoi s'agit-il** : la façon de juger la revue de soi hebdomadaire du pilot, le script `scripts/revue-de-soi.mjs`, en service depuis le 24/12 et à l'essai sur 4 revues.
> - **Le problème** : ses 2 mesures de succès comptent ses candidats, pas ce qu'elle observe. La note propose 3 grandeurs à faire baisser. Du 23/12 au 28/12 elles ont baissé sans elle : les tours refusés passent de 30,1 à 29,3 %, les récidives de 26,5 à 21,7 %.
> - **Pourquoi vous** : arbitrage. Vous avez validé les bornes de l'étude de la revue de soi par votre réponse « 324c », et vous seul fixez un seuil de reconduite.
> - **Recommandation : (a)** — ces grandeurs bougent pour des raisons que la revue ne commande pas ; les lire sans seuil informe votre décision du 22/02/2027 sans arrêter la revue sur un bruit. Source consultée : [l'étude de la revue de soi](output/03-etudes/Digit-AI%20-%20Étude%20-%20Revue%20de%20soi%20hebdomadaire%20de%20la%20Factory%20-%2020261223d.md), ligne « Seuil d'arrêt », et les mesures rejouées ce jour.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Des grandeurs gardiennes, lues à chaque revue, sans seuil | Chaque relevé montre les 3 grandeurs, leur écart à la revue d'avant et à la base du 23/12. Votre décision du 22/02/2027 les lit. Aucun arrêt ni reconduite n'en dépend | Simple × court | Possible : retirer ces lignes du relevé |
| (b) Un critère de reconduite chiffré, dont vous fixez le seuil | La revue n'est reconduite le 22/02/2027 que si une grandeur a baissé du seuil fixé. Il faut d'abord figer définition et fenêtre, et dire comment séparer son effet d'une variation venue d'ailleurs | Moyen × moyen | Possible : revenir au seul seuil d'arrêt de l'étude |
| (c) Ne rien ajouter | La revue reste jugée sur la part des sujets nés d'elle et sur la part de ses candidats tranchés retenus, 1 sur 2 au moins | Nul | Sans objet |

> **Sans réponse** : (c), rien n'est ajouté ; le sujet reste candidat au registre.

> **D-338 — La revue de soi doit-elle nommer d'abord la règle qui a produit le plus de sujets, et proposer en premier de la modifier ou de la retirer ? (TF-3509)**
>
> - **De quoi s'agit-il** : l'ordre des propositions de la revue de soi, fixé par sa table de règles `references/REVUE-DE-SOI.json`.
> - **Le problème** : la revue tire ses candidats de seuils franchis, et sa règle la plus proche recommande d'instruire une barrière, donc un ajout. Mais le registre ne dit pas quelle règle a produit un sujet. La classe de défaut la plus fréquente, 183 sujets sur 90 jours, réunit beaucoup de contrôles et n'en désigne aucun.
> - **Pourquoi vous** : arbitrage. Vous choisissez si la revue doit d'abord questionner les règles existantes, et ce que « la règle » désigne.
> - **Recommandation : (a)** — sans définition de « la règle », la question fermée n'a pas de réponse rejouable, et la revue nommerait une classe à la place d'une règle. Source consultée : [la table des règles de la revue de soi](references/REVUE-DE-SOI.json), 6 règles lues ce jour, et la recherche de doublon sur le registre et son archive.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Instruire d'abord la mesure | Une étude courte définit « la règle qui a produit un sujet », dit la donnée qui la désigne, la mesure sur 30 jours et propose la forme. La revue ne change pas avant votre lecture | Simple × court | Sans objet : rien n'est modifié |
| (b) L'ajouter maintenant, sur les données déjà relevées | Chaque revue nomme la classe la plus fréquente et la règle de refus la plus citée, et sa première proposition porte sur elles. La classe ne désigne aucun contrôle précis : la proposition restera large | Moyen × moyen | Possible : retirer la règle de la table |
| (c) Ne rien ajouter | La revue garde ses 6 règles ; sa règle des récidives continue de recommander une barrière | Nul | Sans objet |

> **Sans réponse** : (c), rien n'est ajouté ; le sujet reste candidat au registre.

> **D-339 — La revue de soi doit-elle proposer au moins un retrait à chaque revue, comme l'œil critique le fait déjà ? (TF-3510)**
>
> - **De quoi s'agit-il** : la revue de soi du pilot, `scripts/revue-de-soi.mjs`, qui inscrit 5 candidats au plus par revue à partir de règles écrites, sans appel de modèle.
> - **Le problème** : elle ne propose aucun retrait, alors que l'œil critique y est tenu depuis le 29/10. Mais un script sans modèle ne trouve un retrait que par une source mécanique. Celle de l'œil critique a relevé 911 contrôles et 0 sans appelant le 29/10.
> - **Pourquoi vous** : arbitrage. Vous choisissez qui porte l'obligation : le script hebdomadaire, le tour de modèle, ou l'œil critique seul.
> - **Recommandation : (b)** — proposer un retrait demande de lire et de juger ; le tour de modèle le peut, une règle écrite rendrait surtout un motif d'absence. Source consultée : [la fiche du 29/10 sur l'œil critique](output/03-etudes/Digit-AI%20-%20Fiche%20-%20Oeil%20critique%20ce%20qu%20il%20fait%20et%20ne%20fait%20pas%20-%2020261029b.md), préconisation 2, et les gains constatés du sujet qui l'a construite.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Une règle écrite de retrait dans le script | Chaque relevé porte un retrait tiré d'une source mécanique, ou le motif de son absence. D'après la mesure du 29/10, le motif d'absence sera fréquent | Moyen × court | Possible : retirer la règle de la table |
| (b) L'obligation portée par le tour de modèle | Le script ne change pas. Le tour de modèle joué à la main à la 4e revue d'essai propose un retrait ou dit pourquoi aucun ne tient. Votre décision du 22/02/2027 lit ce qu'il a trouvé | Simple × court | Possible : retirer la consigne du tour |
| (c) Laisser le retrait à l'œil critique | L'œil critique, hebdomadaire depuis le 23/12, reste seul tenu de proposer une suppression. La revue de soi ne change pas | Nul | Sans objet |

> **Sans réponse** : (c), rien n'est ajouté ; le sujet reste candidat au registre.

## 4. Traité — avec sa preuve

Ce tour a vérifié la note contre le dépôt, rendu le constat des 3 besoins, inscrit les candidatures et rangé les 2 fichiers. Les écarts de la note viennent d'abord.

**Écarts de la note**

- La revue de soi n'est plus une proposition. L'action 15 du diagnostic (ACT-15) est décidée, construite et à l'essai.
  - preuve : sujet TF-3346 de `todo/TODO.jsonl`, statut `en_cours`. Réponse « 324c » consignée le 24/12 dans `decisions/REGISTRE.jsonl`. `scripts/revue-de-soi.mjs` est dans l'enregistrement `2d855915`, celui que la note dit avoir lu (`git merge-base --is-ancestor 4c152239 2d855915`). Première revue jouée le 24/12 à 15:45, journal `todo/observabilite/revue-de-soi-<poste>.jsonl`.
- Le registre des décisions porte les réponses, contrairement à ce qu'écrit la section 6 de la note.
  - preuve : 104 lignes de type `reponse` dans `decisions/REGISTRE.jsonl`, lettres comprises, comptées ce jour.
- La mesure de succès de la revue ne récompense pas le seul volume. Une seconde mesure existe : 1 candidat tranché sur 2 retenu, avec arrêt en dessous. Le plafond est de 5 candidats par revue ; « 30 sujets par mois » dépasse ce que 5 lundis permettent, soit 25.
  - preuve : étude 20261223d, lignes « Critère de succès » et « Seuil d'arrêt » ; `scripts/revue-de-soi.mjs`, constante `BORNES`.
- Une étape lit désormais les relevés ensemble : la revue de soi joue 8 capteurs à chaque revue.
  - preuve : 8 entrées de capteur dans `scripts/revue-de-soi.mjs`, comptées par `grep`.
- La préconisation 2 du 29/10 a un statut : construite le jour même pour l'œil critique, et toujours écrite dans sa version 1.6.5.
  - preuve : sujet TF-2021, clos le 29/10 sur la réponse « 95b » ; `SKILL.md` du skill `oeil-critique`, étape 4 : « La liste porte au moins une suppression proposée ».
- Le 4e point de la note dit l'action 16 (ACT-16) suffisante pour tenir à jour la liste des mécanismes. Cette action n'est pas décidée.
  - preuve : sujet TF-3347, statut `candidat`, sans décision.

**Statuts demandés**

- Action 15 : décidée le 23/12 pour son étude, puis le 24/12 pour sa construction ; en service, revue d'essai 1 sur 4 jouée.
  - preuve : 7 événements du sujet TF-3346, relus ce jour.
- Action 16 : candidate, non décidée. Action 17 (ACT-17), la planification du lundi : candidate, décision datée au 22/02/2027.
  - preuve : sujets TF-3347 et TF-3348, statut `candidat` ; champ `revue_le` du second à 2027-02-22.
- Règle anti-inflation : adoptée le 26/10 par votre réponse « 70a ». Son sujet est décidé et attend un autre sujet ; 2 de ses plafonds sont déjà cités par le code.
  - preuve : sujet TF-1950, statut `decide`, en attente de TF-1948 ; `oracles/hook-ouverture.mjs` ligne 1409 et `scripts/recopier-heritage.test.mjs` ligne 279.

**Mesures rejouées le 28/12**

- M-05 (part des tours refusés au moins une fois en fin de tour) : 29,3 %, soit 280 tours sur 956 en 30 jours. Elle valait 30,1 % le 23/12.
  - preuve : `node scripts/relever-usages.mjs --jours 30 --json`, le capteur versionné qui a repris le script jetable du diagnostic ; ses définitions sont proches, pas identiques. Second regard : 302 refus sur 2 385 fins de tour jugées, 12,7 %, par `node scripts/mesurer-refus-fin-de-tour.mjs --depuis 2026-11-28 --json`.
- M-32 (part des récidives parmi les créations de sujets) : 21,7 %, soit 122 créations sur 563 en 30 jours. Elle valait 26,5 % le 23/12.
  - preuve : script `m-registre.mjs` du fichier `.mesures.json` voisin du diagnostic 20261223e, rejoué sur `todo/TODO.jsonl` au jour 2026-12-28 ; recoupé par un second compte écrit à part, 122 sur 563.
- M-33 (classe de défaut la plus fréquente sur 90 jours) : « oracle-faux-positif » reste première, 183 sujets, contre 192 le 23/12.
  - preuve : même script, clé `classes_90j` ; second compte à part, 183.

**Constat des 3 besoins**

Le tableau se lit ligne par ligne : le besoin, son état, la preuve, et la candidature créée.

| Besoin | État | Preuve | Candidature |
|---|---|---|---|
| Contre-mesure de succès | Couvert en partie : la revue relève déjà les refus de fin de tour et les récidives, sous d'autres définitions ; aucune grandeur n'entre dans son jugement, et le compte « oracle-faux-positif » manque | `scripts/revue-de-soi.mjs`, capteurs `refus-fin-de-tour` et `recidives`, constante `BORNES` | TF-3508 |
| Question du script | Absent : aucune des 6 règles ne classe les règles de la Factory par les sujets produits ; 0 sujet au registre ni à l'archive | `references/REVUE-DE-SOI.json` ; recherche sur `todo/TODO.jsonl` et `todo/TODO-ARCHIVE.jsonl` | TF-3509 |
| Retrait obligatoire | Couvert en partie : tenu pour l'œil critique depuis le 29/10, absent de la revue de soi | sujet TF-2021 ; skill `oeil-critique` 1.6.5, étape 4 | TF-3510 |

**Inscriptions et rangement**

- Candidatures inscrites en `candidat`, une par besoin non couvert, rattachées au sujet de la revue de soi. Chacune porte le besoin, ses invariants, ses critères d'acceptation et sa fiche de décision ; aucune ne fixe la solution.
  - preuve : `node todo/journaliser.mjs`, verdict PASS avant et PASS après, 3 créations puis 3 notes. Chaque numéro, de TF-3508 à TF-3510, n'a qu'une création au registre.
- Aucun des 3 besoins ne demande un contrôle bloquant de plus : chacun tient dans le relevé ou les propositions de la revue.
  - preuve : critère d'acceptation « rien ne bloque un tour ni une publication », écrit dans chaque candidature.
- Fichiers joints rangés sous leur nom d'origine. La note rejoint les candidatures traitées, son schéma les entrants HTML.
  - preuve : empreintes SHA-256 identiques avant et après le déplacement, et version enregistrée identique à la copie de travail (`git show HEAD:<fichier>` comparé par `diff`). Index des 5 dossiers régénérés par `node scripts/readme-dossiers.mjs`.
- Enregistrement `67bd0f99`, 9 fichiers, présent au dépôt distant à 09:42.
  - preuve : `git merge-base --is-ancestor 67bd0f99 origin/main` après `git fetch`, 0 d'avance et 0 de retard.

Test du lecteur : sans objet, ce tour écrit au registre et range 2 fichiers, il ne remet pas de livrable.

## 5. Non traité — avec son motif

- La revue de soi d'essai 2 sur 4, due ce lundi — motif : borne_atteinte, votre critère de sortie borne ce tour à 3 candidatures, et elle en inscrirait jusqu'à 5 autres ; l'action A-1 la joue à votre prochain message.
- La cause de la baisse des 3 grandeurs entre le 23/12 et le 28/12 — motif : hors_mandat, la consigne demandait leur valeur du jour, pas leur explication.
- L'extension de l'action 16 à la liste des 15 mécanismes, 4e point de la note — motif : hors_mandat, votre prompt ne retient que 3 besoins.
- Le fichier d'archive resté à la racine des entrants — motif : hors_mandat, il n'est pas joint à cette demande et relève d'une autre session du pilot.

## 6. Écarts à la lettre

Vous avez écrit « par la voie ordinaire du pilot » → les candidatures sont inscrites par l'écrivain du registre, sans fichier de candidature ingéré → pourquoi : l'ingestion ne pose ni fiche de décision ni nature « opportunité ».

- « tu poses les questions, tu ne tranches pas » : chaque décision porte une recommandation, que le format des décisions exige. Aucune candidature n'a changé de statut.
- Les 2 fichiers ne sont plus côte à côte : les README rangent par type, la note avec les candidatures, le schéma avec les entrants HTML. Chaque candidature cite les 2 emplacements.
- Ajout de ma part : une note au registre sur chaque candidature, qui dit le numéro de sa décision.
- La première inscription a été annulée par l'outil : une autre session du pilot venait de prendre le même numéro de sujet. Rejouée 34 secondes plus tard sous les numéros libres suivants.
- L'enregistrement porte aussi 1 sujet et 10 lignes de décision d'autres sessions du pilot, écrits dans les 2 mêmes fichiers et pas encore enregistrés.
- Mon envoi de 09:42 a été refusé : une autre session du pilot envoyait au même instant, et son envoi a porté mon enregistrement.
- M-05 est rejouée par le capteur versionné, pas par le script jetable du 23/12 : c'est sa commande depuis le 23/12.

## 7. Risques

- Retenir un critère de reconduite chiffré sans méthode pour isoler l'effet de la revue.
  - signal : les 3 grandeurs baissent ou montent d'une semaine à l'autre sans qu'aucun candidat de la revue les vise ;
  - parade : la première option de la décision 337, ou le critère d'acceptation 3 de sa candidature.
- 2 sessions du pilot écrivent au registre en même temps ce matin.
  - signal : un numéro de sujet pris 2 fois ;
  - parade : unicité vérifiée après l'écriture, 1 création par numéro.

## 8. Prochaines actions

Ordre : A-1 d'abord, parce qu'elle est due ce lundi et part sans sélecteur ; A-2 suit vos réponses.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Jouer la revue de soi d'essai 2 sur 4 et inscrire ses candidats | à lancer | TF-3346 | auto_ia | programmée, départ : votre prochain message dans cette session, ou l'ouverture de la prochaine session du pilot ; dans ce tour, votre critère de sortie borne les candidatures à 3 | `node scripts/revue-de-soi.mjs --sortie <fichier du dossier de travail>` | si rien n'est fait : la série des 4 revues d'essai s'arrête à 1, et votre décision du 22/02/2027 se prend sur moins de mesures |
| A-2 | Consigner vos réponses aux décisions 337 à 339 sur les 3 candidatures | à lancer | TF-3508 à TF-3510 | auto_ia | dependance_bloc_3 : chaque candidature attend sa réponse | `node todo/journaliser.mjs --fichier <événements>` | si rien n'est fait : les 3 sujets restent candidats sans suite |

## 9. Traces

- Registre : `todo/TODO.jsonl`, sujets TF-3508, TF-3509 et TF-3510 ; `decisions/REGISTRE.jsonl`, décisions 337 à 339.
- Note rangée : `C:\dev\digit-ai-factory\input\01-candidatures\old\2026-12\Digit-AI - Note Factory - Grille personnage joueur - 20261227a.md`.
- Schéma rangé, sous son nom d'origine, dans le dossier `C:\dev\digit-ai-factory\input\02-entrants-html\`.
- Capture et fil du tour : `node scripts/capture.mjs --lire`, capture `C-e197f46e-1`.
- Enregistrement : `67bd0f99`, au dépôt distant ; cette synthèse part dans l'enregistrement suivant.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Note personnage joueur verifiee - 20261228c.md`.

Réponse recommandée : 337a, 338a, 339b

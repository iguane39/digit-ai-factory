---
destinataire: humain
---

# Synthèse Mandat — variante A en service dans la consigne, outil du banc corrigé (28/12/2026)

## 0. Synthèse d'ouverture

Les 8 lignes sont en tête de la consigne de restitution, et l'outil du banc lit tout le poste. Un point change la portée de l'essai : seules les sessions du pilot lisent ces lignes aujourd'hui. Vos produits lisent une version publiée de la Factory, et 105 des 122 refus des 14 derniers jours viennent d'eux. La publication de cette version est déjà devant vous : c'est la décision D-352, qu'une autre session a posée à 16:33. Une réponse positive y porterait aussi ces 8 lignes chez vos produits.

- 350a : la consigne passe en version 2.85.0. Je n'ai changé aucune règle du contrôle de fin de tour : dans son fichier, seul le numéro de version du rappel bouge.
- Mesures de départ, du 14/12 au 28/12 : 122 refus sur 979 fins de tour, soit 12,5 % ; 932 mots de médiane pour un tour qui a écrit.
- Échéance : le 11/01/2027, les 2 mesures sont rejouées et les lignes restent ou sortent.
- A10 : l'extraction par défaut rend 490 refus, tous ceux que les transcriptions du poste gardent. Avant, elle ne lisait que le pilot et en rendait 80.

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 28/12/2026, de 16:46 à 18:33, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, sans agent de production ; 1 agent `relecteur` pour le test du lecteur.

Usage : vous mettez la variante A en service et faites corriger l'outil du banc, « 350a, A10 ».

## 2. Verdict en une ligne

Consigne en version 2.85.0 et outil du banc en 1.1.0 : 6 recettes rendent 0 échec, dont celle du hook de fin de tour à 94 cas verts sur 94 ; la recette du hook d'ouverture, lancée à 18:00, tourne encore sans échec à ce stade.

## 3. Décisions attendues

Rien n'attend de décision de votre part dans ce mandat.

3 décisions ont été réservées ce jour par d'autres sessions du poste, encore ouvertes : D-352 sur la publication de la version stable, D-353 sur le modèle du rôle vérificateur de la flotte, D-354 sur le cockpit des produits. Leurs restitutions les posent avec leurs options ; ce mandat ne les demande pas. D-352 touche l'essai : tant qu'aucune version n'est publiée, il ne mesure que le pilot.

## 4. Traité

- **350a, la consigne.** `gabarits/RESTITUTION.md` s'ouvre par les 8 lignes « Avant d'écrire le message ». La sixième renvoie à la section des exemptions au lieu d'en citer 3. L'historique des versions, le rappel d'ouverture de session et le rappel du contrôle de fin de tour citent la version 2.85.0 : j'ai vérifié que les 3 numéros s'accordent.
- **350a, les produits.** La table d'héritage passe en 1.107.0, avec la note qui dit aux produits ce qui change. Leurs sessions lisent la version stable `stable-20261223a`, publiée le 23/12 : elles ne recevront les 8 lignes qu'à la prochaine version publiée.
- **350a, la mesure des refus.** Le script existant `scripts/mesurer-refus-fin-de-tour.mjs` lit les transcriptions de tout le poste. Du 14/12 au 28/12 : 122 refus sur 979 fins de tour jugées, dont 78 de tours qui avaient écrit et 118 pour bloc absent ; 17 au pilot, 105 chez les produits.
- **350a, la mesure de longueur.** Aucun script ne la rendait. J'ai écrit `scripts/mesurer-longueur-fins-de-tour.mjs`, avec 5 cas de recette à réponse connue. Sur la même période : 313 mots de médiane sur 1 003 tours, 932 mots sur les 434 tours qui ont écrit.
- **350a, le critère de retrait.** Pilot et produits se lisent à part, chacun contre sa base du tableau ci-dessous. Les lignes sortent si le taux de refus ne baisse pas, ou si la médiane des tours qui ont écrit dépasse le seuil, soit la base plus 20 %. Pour le pilot, l'échéance est le 11/01/2027. Pour les produits, l'essai ne commence qu'à la publication de la version stable : leur échéance tombe 14 jours après elle. Le sujet TF-1552 du registre porte les 2 échéances, les bases et les 2 commandes. Le retrait tient en un commit : la consigne est enregistrée à part de l'outil du banc.

| Mesure de départ, du 14/12 au 28/12 | Pilot | Produits |
|---|---|---|
| Refus sur fins de tour jugées | 17 sur 324, soit 5,2 % | 105 sur 655, soit 16,0 % |
| Médiane d'un tour qui a écrit | 727 mots | 1 019 mots |
| Seuil de longueur, base plus 20 % | 872 mots | 1 223 mots |

- **A10, l'outil du banc.** `oracles/banc-restitutions/restitutions.mjs` passe en 1.1.0 : sans dossier donné, il lit tous les dossiers de projets de tous les profils. Sa recette gagne un cas à double sens : 12 cas verts, 0 échec. Rejoué sur le poste, il rend 490 refus de 350 dossiers. Ce compte couvre toutes les transcriptions gardées, sans borne de date ; les 122 refus de la mesure de départ n'en sont que les 14 derniers jours. Le sujet TF-3528 est corrigé au registre.
- **Un défaut trouvé en passant.** La consigne titre « les CINQ seules exemptions » et son tableau en compte 8. La fiche de D-350 disait 5, sur la foi du titre : c'était faux. Le défaut est inscrit en candidat sous TF-3535.

Test du lecteur : réussi après 8 correction(s). Un agent `relecteur` a lu cette synthèse à l'aveugle et a pu décider avec elle. Il relève 4 défauts, corrigés : une action de publication qui contredisait « rien n'attend de décision », l'échéance des produits non dite, le compte de 490 refus non relié aux 122, et une phrase sur les règles du contrôle plus large que le fait. Au suivi du fil il relève 1 promesse non tenue, 1 élément orphelin et 3 liens faibles : les bases sont maintenant séparées entre pilot et produits, l'échéance des produits est au registre, la consigne s'enregistre à part, et le fil révisé porte le candidat TF-3535. La recette du hook de fin de tour, dont je n'avais pas lu le verdict à l'enregistrement, rend 94 cas verts sur 94.

Mesuré sur : les transcriptions des 350 dossiers de projets du poste, relues à 17:52, périmètre 979 fins de tour jugées.

## 5. Non traité

- **La publication d'une version stable** — motif : decision_humaine, D-352, posée par une autre session ; je ne la double pas d'une action.
- **Le verdict de la recette du hook d'ouverture** — motif : hors_perimetre de ce tour, elle tourne depuis 18:00 sur un poste chargé par 5 sessions, sans échec à ce stade ; le seul changement de ce fichier est le numéro de version de son rappel.
- **Le banc de l'autre poste** — motif : hors_perimetre de cette session, ses transcriptions sont sur l'autre poste.

## 6. Écarts à la lettre

- L'option (a) de D-350 comparait les refus au journal des hooks du pilot, 21 sur 189. J'ai pris le script de mesure qui existait déjà : il lit tout le poste et se rejoue. La base devient 122 sur 979.
- L'option (a) disait « alignée sur les 5 exemptions ». La consigne en compte 8 : la sixième ligne renvoie à leur section sans en donner le nombre.
- Le seuil de longueur porte sur les tours qui ont écrit, ceux que les 8 lignes visent ; la médiane de tous les tours est relevée à côté.
- J'ai enregistré la consigne sans avoir lu le verdict de la recette du hook de fin de tour. Elle a fini à 18:13, après 62 minutes ; je l'ai lue après l'envoi : 94 verts sur 94. La recette du hook d'ouverture n'a pas fini ; la recette hébergée du dépôt la rejouera.

## 8. Prochaines actions

Aucune action à lancer de ce mandat. L'échéance du 11/01/2027 est au registre, sous TF-1552 : la session qui la lit rejoue les 2 mesures.

## 9. Traces

- Consigne : `gabarits/RESTITUTION.md` 2.85.0, `gabarits/RESTITUTION-HISTORIQUE.md`, `gabarits/HERITAGE.json` 1.107.0.
- Rappels : `oracles/hook-ouverture.mjs` et `oracles/hook-restitution.mjs`, numéro de version seul.
- Outil du banc : `oracles/banc-restitutions/restitutions.mjs` 1.1.0 et sa recette.
- Mesure de longueur : `scripts/mesurer-longueur-fins-de-tour.mjs` et sa recette.
- Recettes jouées : banc des restitutions 12 verts, longueur des fins de tour 5, relevé d'héritage 58, recopie d'héritage 30, gates 11, hook de fin de tour 94 ; 0 échec.
- Registre : TF-1552 en attente d'échéance au 11/01/2027, TF-3528 corrigé, TF-3535 créé.
- Capture et fil : C-3bc32d27-4, fil révisé 1 fois, par `scripts/capture.mjs`.
- Enregistrement de la consigne : `17990cbd` sur `main`, à part, qui se défait seul par `git revert`. L'outil du banc, le script de mesure, le registre et cette synthèse sont dans `d4a41d1f`. Les 2 sont sur `origin/main`, vérifié par `git branch -r --contains`.

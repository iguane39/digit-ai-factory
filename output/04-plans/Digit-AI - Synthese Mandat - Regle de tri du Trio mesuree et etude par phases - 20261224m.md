---
role: synthèse de clôture du mandat « 329a, A8, A7 » du 24/12/2026 : règle de tri du Trio publiée en 1.27.0 et mesurée au banc, étude du fonctionnement par phases remise, décision D-330 posée
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

Vos 3 réponses sont exécutées. Le Trio complet reste la voie par défaut. La règle de tri est en place et mesurée : le tri ne perd plus aucun vrai défaut, là où il en écartait 23 le matin. Elle a un coût : le tri ne filtre presque plus, et 5 faux constats de plus passent à chaque série de 12 relectures, tous marqués sous réserve. L'étude du fonctionnement par phases est remise ; il vous revient de choisir le fonctionnement du Trio, et je recommande la relecture finale armée de votre demande d'origine.

Livré : [Étude - Fonctionnement du Trio par phases](output/03-etudes/Digit-AI%20-%20Étude%20-%20Fonctionnement%20du%20Trio%20par%20phases%20-%2020261224j.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Fonctionnement du Trio par phases - 20261224j.md)

Livré : [Note - Mesure de la règle de tri du Trio](output/03-etudes/Digit-AI%20-%20Note%20-%20Mesure%20de%20la%20règle%20de%20tri%20du%20Trio%20-%2020261224l.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Note - Mesure de la règle de tri du Trio - 20261224l.md)

## 1. En-tête d'identification

Mandat sur le Trio, clos, au pilot `digit-ai-factory` et dans la forge `digit-ai-forge-agents` (skill `delegue-a-codex-et-gemini` 1.27.0), le 24/12/2026 à 21:36, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 1 agent `constructeur` et 8 agents `claude` arbitres, finis ; 3 agents de relevé, 9 agents `relecteur` juges, 3 agents `claude` de tri et 1 agent `relecteur` pour le test du lecteur, finis ; Codex et Gemini sur 9 demandes réelles.

Demande, dans vos mots : « 329a, A8, A7 »

Usage : le porteur lit l'étude pour décider du fonctionnement du Trio, et reçoit ensuite la règle de tri mesurée.

## 2. Verdict en une ligne

Règle de tri mesurée sur 8 tris des mêmes relectures : 0 vrai défaut écarté contre 23 sur 12 tris le matin, 53,5 défauts retenus sur 60 contre 51,6, et 11,75 faux constats retenus par tri contre 6,5 ; étude remise, CONFORME au lanceur de `quality-oracles`, 12 points de son contrat sur 13 tenus.

## 3. Décisions attendues de l'humain

Répondez par exemple « 330a ».

> **D-330 — Quel fonctionnement retenez-vous pour le Trio : la relecture finale armée de votre demande d'origine, le fonctionnement actuel, ou la confrontation des 3 modèles à chaque phase ?**
>
> - **De quoi s'agit-il** : la façon dont Claude, Codex et Gemini travaillent ensemble sur une demande, réglée par le skill `delegue-a-codex-et-gemini`.
> - **Le problème** : le fonctionnement que vous décrivez n'existe pas. Sur 3 essais, il n'arrive jamais seul premier et double les demandes aux tiers. Le fonctionnement actuel ne garantit pas que les tiers lisent votre demande d'origine.
> - **Pourquoi vous** : doctrine. Vous avez défini le Trio et décrit le fonctionnement attendu ; le changer ou l'écarter vous revient.
> - **Recommandation : (a)** — elle garde la confrontation qui gagne aux essais et lui ajoute vos mots, pour un travail court. Source consultée : [l'étude](output/03-etudes/Digit-AI%20-%20Étude%20-%20Fonctionnement%20du%20Trio%20par%20phases%20-%2020261224j.md), sections « Les essais » et « Les fonctionnements comparés ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Relecture finale armée | Toute relecture joint votre demande d'origine et la capture d'ISTO ; les tiers tiennent le test du lecteur | Simple × court, dans le skill | Possible : retirer la pièce jointe |
| (b) Fonctionnement actuel | Rien ne change | Aucun | Sans objet |
| (c) Fonctionnement décrit, tel quel | Les 3 modèles produisent et se consolident à chaque phase, puis ISTO | Complexe × long ; 4 confrontations au lieu de 1 pour votre chaîne de 3 phases et ISTO | Possible : revenir à une confrontation |

> **Sans réponse** : le fonctionnement actuel reste en place.

## 4. Traité — avec sa preuve

- Décision 329 : votre réponse (a) est au registre des décisions, ligne 428. Le skill ne change pas.
- Existence : 23 passages du skill installé vérifiés à la ligne par un script ; les mots « phase », « cadrage », « consolid » et « postulat » y font 0 occurrence sur 8 fichiers. Le journal compte 207 gestes de tiers ; aucune demande n'y enchaîne une conception puis une relecture.
- Essais : 3 sujets, 9 demandes aux tiers et 1 relance de Gemini, toutes par `trio.mjs`. 6 jugements de phase et 3 classements finaux par 9 agents neufs, à l'aveugle, sur une rubrique scellée avant toute production.
- Classements finaux, sur 50 : au sujet 1, fonctionnement actuel 48, décrit 44, Claude seul 37 ; au sujet 2, 45, 31 et 35 ; au sujet 3, 48 pour l'actuel et 48 pour le texte commun aux 2 autres façons.
- Jugements de phase : la production de Claude est retenue 4 fois sur 6, celle de Gemini 1 fois, celle de Codex 1 fois.
- Les 9 qualités que vous attendez d'ISTO : 2 n'ont aucun contrôle, 7 un contrôle partiel ; chacune est reliée à son fichier dans l'étude.
- Étude : 2 356 mots hors tableaux pour 2 500 permis ; `oracle-ecriture` PASS ; lanceur d'oracles CONFORME.
- Règle de tri, version 1.27.0 : un tri qui écarte un constat doit dire son motif, démenti par la source ou hors de la consigne ; un constat dont les faits tiennent se garde sous réserve. 13 cas de recette neufs, rouges sur le code d'avant et verts sur le neuf ; recette entière du skill à 100 PASS, 0 FAIL en 91 minutes. Publiée à `30b7a80`, envoi relu par `git rev-list` à `0 0`, installée sur les 2 profils du poste.
- Mesure de la règle : 2 copies du dossier du banc, 96 tris écrits par 8 agents et acceptés par le banc sans retouche, 0 rapprochement douteux. Le tri écarte 1 constat sur 908 groupes jugés.
- Réserve : Claude y range 18,4 constats par tri, dont 11,9 vrais défauts pour 5,1 faux. La liste sans réserve porte 41,6 vrais défauts et 6,6 faux, contre 51,6 et 6,5 le matin.
- Note de mesure : `oracle-ecriture` PASS, lanceur d'oracles CONFORME (4 PASS, 3 SKIP, 0 échec).
- Registre : le sujet TF-3451 est clos sur ses gains constatés ; le sujet TF-3484, sur le réglage de la réserve, entre en candidat. `journaliser` rend le registre PASS après les 2 écritures.

Test du lecteur : réussi après 6 correction(s). Un agent relecteur, qui ne recevait que votre demande et l'étude, a pris la décision avec le document seul ; ses 6 défauts majeurs de lecture sont repris, sans second passage. La note de mesure n'a pas eu de test du lecteur.

Mesuré sur : sorties du lanceur et clés des tirages du dossier des essais, relues à 19:32, périmètre 3 sujets, 9 demandes et 9 jugements ; notes des 5 dossiers du banc, relues à 21:32, périmètre 20 tris de 12 documents.

## 5. Non traité — avec son motif

- La relecture de l'étude par Codex et Gemini — motif : hors_perimetre, la relecture `b8be44828489` de la session `a1fe9a04`, ouverte le 23/12, bloque toute demande neuve lancée pour vous jusqu'au 30/12 ; je ne clos pas le travail d'une autre session. C'est le point du contrat de l'étude qui n'est pas tenu.

## 6. Écarts à la lettre

- Le prompt de l'étude prévoit que j'écrive ma version à chaque phase. Sur 2 sujets, mon cadrage a été retenu : mon texte de phase 2 est alors celui que j'avais écrit seul, et le classement final du sujet 3 ne porte que sur 2 textes.
- Le tri des 3 relectures a été confié à 3 agents Claude, sans l'arbitre neuf que le skill prévoit. L'étude le dit dans ses limites.
- Les essais ont tourné avant l'installation de la règle de tri : ils sont tous sous la version 1.26.1.
- L'agent `constructeur` a travaillé 3 heures 42 pour une borne de 90 minutes : le poste était saturé, et je l'ai laissé finir son seul sujet.

## 7. Risques

- La règle de tri laisse passer 5 faux constats de plus par série de 12 relectures. Signal : une correction de trop dans un livrable relu par le Trio. Parade : un constat sous réserve est listé à part et n'est pas appliqué d'office ; la règle se retire par un retour à la version 1.26.1, sur votre mot.
- La réserve ne sépare pas le vrai du faux : 7 constats sous réserve sur 10 visent un vrai défaut. Signal : une liste sous réserve longue dans une restitution. Parade : l'action A-11.
- 3 essais ne font pas une mesure : un seul juge par classement, des textes d'une page. Signal : un essai rejoué qui inverse un rang. Parade : l'étude dit ce qu'il faudrait pour une mesure, 12 sujets et 2 juges.
- L'écart entre les options (a) et (b) n'est pas mesuré à part. Signal : votre lecture de la section « Recommandation ». Parade : l'option (a) se retire par un réglage.

## 8. Prochaines actions

Ordre : A-10 d'abord, parce qu'elle applique votre réponse ; A-11 ensuite, parce qu'elle règle un coût mesuré ce soir.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-10 | Appliquer votre choix sur le fonctionnement du Trio : pour (a), joindre la demande d'origine et la capture d'ISTO à toute relecture | à lancer | neuve | auto_ia | dependance_bloc_3 : attend votre réponse à D-330 | `scripts/trio.mjs` du skill | si rien n'est fait : les tiers relisent un livrable sans vos mots |
| A-11 | Régler la réserve du tri : la borner aux constats dont un fait reste à vérifier, puis mesurer de nouveau au banc, corrections comprises | à lancer | TF-3484 | auto_ia | gate_gouvernance : le sujet est un candidat du registre, qui attend votre mot | `scripts/confronter.mjs` du skill | si rien n'est fait : 18 constats sur 70 restent sous réserve à chaque série, sans séparer le vrai du faux |

## 9. Traces

- Étude : `output/03-etudes/Digit-AI - Étude - Fonctionnement du Trio par phases - 20261224j.md`.
- Dossier des essais, hors dépôt : `C:\tmp\essais-phases`.
- Décisions 329 et 330 : `decisions/REGISTRE.jsonl`. Registre : TF-3451 et TF-3484 de `todo/TODO.jsonl`.
- Forge `digit-ai-forge-agents`, `main` publié à `30b7a80` : commits `9625a88`, `8c865dd`, `30b7a80`.
- Note de mesure : `output/03-etudes/Digit-AI - Note - Mesure de la règle de tri du Trio - 20261224l.md`, et son fichier de mesures `.md.mesures.json`.
- Copies du banc pour la mesure : `C:\tmp\banc-trio-20261224c-n1` et `C:\tmp\banc-trio-20261224c-n2`.

Réponse recommandée : 330a, A11

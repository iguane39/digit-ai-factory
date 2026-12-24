---
role: synthèse du mandat « 329a, A8, A7 » au 24/12/2026 à 20:21 : étude du fonctionnement du Trio par phases remise avec ses 3 essais, décision D-330 posée, règle de tri encore en construction
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

L'étude que vous avez demandée est écrite. Le fonctionnement par phases que vous décrivez n'existe pas dans le Trio : il ne connaît qu'une confrontation par demande. Sur 3 essais réels, ce fonctionnement n'arrive jamais seul premier et double les demandes à Codex et à Gemini. La relecture finale par les 2 tiers, elle, ne fait jamais perdre. Il vous revient de choisir entre 3 fonctionnements ; je recommande de garder une seule confrontation, en fin de parcours, et d'y joindre toujours votre demande d'origine. La règle de tri est encore en construction, sur un poste resté saturé toute la soirée.

Livré : [Étude - Fonctionnement du Trio par phases](output/03-etudes/Digit-AI%20-%20Étude%20-%20Fonctionnement%20du%20Trio%20par%20phases%20-%2020261224j.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Fonctionnement du Trio par phases - 20261224j.md)

## 1. En-tête d'identification

Mandat sur le Trio, au pilot `digit-ai-factory` et dans la forge `digit-ai-forge-agents` (skill `delegue-a-codex-et-gemini` 1.26.1), le 24/12/2026 à 20:21, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 1 agent `constructeur` en cours ; 3 agents de relevé, 9 agents `relecteur` juges, 3 agents `claude` de tri et 1 agent `relecteur` pour le test du lecteur, finis ; Codex et Gemini sur 9 demandes réelles.

Demande, dans vos mots : « 329a, A8, A7 »

Usage : le porteur lit l'étude pour décider du fonctionnement du Trio, et reçoit ensuite la règle de tri mesurée.

## 2. Verdict en une ligne

Étude remise, CONFORME au lanceur de `quality-oracles` (5 PASS, 2 SKIP, 0 échec) : sur 3 essais, le fonctionnement actuel est premier 2 fois et premier ex æquo 1 fois, le fonctionnement décrit jamais seul premier ; 12 points du contrat de l'étude sur 13 sont tenus.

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
- Règle de tri : l'agent `constructeur` a fini le premier chantier, celui du fichier d'arbitrage, et joue la recette entière du skill.
- Registre : le sujet TF-3451 passe à « décidé », sur votre réponse « A8 ».

Test du lecteur : réussi après 6 correction(s). Un agent relecteur, qui ne recevait que votre demande et l'étude, a pris la décision avec le document seul ; ses 6 défauts majeurs de lecture sont repris, sans second passage.

Mesuré sur : sorties du lanceur et clés des tirages du dossier des essais, relues à 19:32, périmètre 3 sujets, 9 demandes et 9 jugements.

## 5. Non traité — avec son motif

- La relecture de l'étude par Codex et Gemini — motif : hors_perimetre, la relecture `b8be44828489` de la session `a1fe9a04`, ouverte le 23/12, bloque toute demande neuve lancée pour vous jusqu'au 30/12 ; je ne clos pas le travail d'une autre session. C'est le point du contrat de l'étude qui n'est pas tenu.

## 6. Écarts à la lettre

- Le prompt de l'étude prévoit que j'écrive ma version à chaque phase. Sur 2 sujets, mon cadrage a été retenu : mon texte de phase 2 est alors celui que j'avais écrit seul, et le classement final du sujet 3 ne porte que sur 2 textes.
- Le tri des 3 relectures a été confié à 3 agents Claude, sans l'arbitre neuf que le skill prévoit. L'étude le dit dans ses limites.
- Les essais ont commencé avant l'installation de la règle de tri, qui n'est pas finie : ils tournent tous sous la version 1.26.1.

## 7. Risques

- 3 essais ne font pas une mesure : un seul juge par classement, des textes d'une page. Signal : un essai rejoué qui inverse un rang. Parade : l'étude dit ce qu'il faudrait pour une mesure, 12 sujets et 2 juges.
- L'écart entre les options (a) et (b) n'est pas mesuré à part. Signal : votre lecture de la section « Recommandation ». Parade : l'option (a) se retire par un réglage.

## 8. Prochaines actions

Ordre : A-8 d'abord, parce que l'agent construit déjà ; A-10 ensuite, parce qu'elle attend votre réponse.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-8 | Finir la règle de tri : recette entière, publication, installation, puis mesure au banc sur les mêmes relectures | en cours (agent constructeur depuis 17:35) | TF-3451 | auto_ia | dependance_externe : la recette entière du skill dure sur un poste saturé ; reprise : notification de fin de la tâche de l'agent | `C:\tmp\tri\fa`, branche `tri-dementi` | si rien n'est fait : le tri continue d'écarter 1,9 vrai défaut par 12 relectures |
| A-10 | Appliquer votre choix sur le fonctionnement du Trio : pour (a), joindre la demande d'origine et la capture d'ISTO à toute relecture | à lancer | neuve | auto_ia | dependance_bloc_3 : attend votre réponse à D-330 | `scripts/trio.mjs` du skill | si rien n'est fait : les tiers relisent un livrable sans vos mots |

## 9. Traces

- Étude : `output/03-etudes/Digit-AI - Étude - Fonctionnement du Trio par phases - 20261224j.md`.
- Dossier des essais, hors dépôt : `C:\tmp\essais-phases`.
- Décisions 329 et 330 : `decisions/REGISTRE.jsonl`. Registre : TF-3451 de `todo/TODO.jsonl`.
- Copie de la forge en cours de travail : `C:\tmp\tri\fa`.

Réponse recommandée : 330a

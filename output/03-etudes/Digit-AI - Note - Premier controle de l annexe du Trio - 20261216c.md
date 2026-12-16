---
role: premier contrôle de l'annexe projet du Trio après sa construction (TF-3253, action A3 de l'étude 20261216b)
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Premier contrôle de l'annexe du Trio — 20261216c

Écrite pour le porteur de la Factory, qui a demandé le 16/12/2026 « A1 & A3 » : construire l'annexe projet du Trio, puis confronter le verdict de l'étude `20261216b` aux relectures faites avec elle. L'annexe est le dossier `projet/` que Codex et Gemini reçoivent en plus du dossier choisi : les fichiers suivis d'un dépôt à un commit figé, filtrés et contrôlés.

## Ce qui change pour vous

L'annexe est en service depuis la version 1.16.0 du skill `delegue-a-codex-et-gemini`, publiée sur forge-agents. Le premier contrôle donne un résultat partagé. Les 2 tiers s'en servent pour vérifier : 5 fichiers de l'annexe cités par Codex, 18 par Gemini. Mais elle n'a fourni qu'un constat sur 9, sous le seuil de 1 sur 5 que l'étude fixait pour garder le profil.

Le contrôle a aussi trouvé un défaut de la 1.16.0. Le Trio ne peut plus relire un code qui manipule des secrets : l'oracle des secrets refuse ses faux jetons de recette. Le sujet est inscrit au registre (TF-3256). La revue du 2027-01-16 reste le juge du verdict, sur des relectures ordinaires.

## Méthode

Le sujet est une revue de code ordinaire, hors du Trio : le commit `3f81f80` de forge-agents, qui range au skill `oeil-critique` les messages d'une autre session parmi les injections. L'entrée porte le diff, le `SKILL.md` et `extraire.mjs` au commit, 3 fichiers et 67 Ko. La même consigne a été jouée 2 fois par `trio.mjs` 1.16.0 : sans annexe, puis avec l'annexe de forge-agents au commit `3f81f80`, 1 615 fichiers et 19 103 Ko.

Claude a écrit et scellé sa propre revue à 13:49:54, avant les 2 relectures (3 constats). `confronter.mjs` a regroupé les constats de chaque relecture sous des étiquettes tirées au hasard.

Un premier sujet, le commit `90c64d7` (masque des secrets d'`oeil-critique`), a été joué sans annexe avec la version 1.15. Avec la 1.16.0, l'envoi est refusé avant tout lancement : 15 constats de l'oracle des secrets dans 7 fichiers, dont les 2 de l'entrée. Ce refus a fait changer de sujet.

## Mesures

| Mesure | Codex, sans | Codex, avec | Gemini, sans | Gemini, avec |
|---|---|---|---|---|
| Durée | 137 s | 232 s | 238 s | 304 s |
| Extraits vérifiés | 8 sur 8 | 14 sur 14 | 11 sur 12 | 30 sur 30 |
| Constats | 5 | 5 | 9 | 8 |
| Constats graves | 0 | 0 | 0 | 1 |
| Fichiers de l'annexe cités | sans objet | 5 | sans objet | 18 |
| Constats posés sur l'annexe | sans objet | 0 | sans objet | 1 |

Mesuré sur : sorties de `trio.mjs` et journal des gestes `~/.digit-ai/agents-tiers-journal.jsonl`, relus à 14:02, périmètre 4 relectures.

Sans annexe, la confrontation compte 10 groupes ; avec annexe, 9 groupes. Le délai calculé reste le même dans les 2 cas, 417 s : l'annexe n'entre pas dans son calcul.

## Apports de l'annexe

- Un constat vrai, posé sur l'annexe par Gemini : `versions-livrees.json` annonce `oeil-critique` 1.6.1 au commit `3f81f80`, alors que le `SKILL.md` passe en 1.6.2. Recompté par `git show 3f81f80:versions-livrees.json`, ligne 94. L'agent qui a construit la 1.16.0 avait trouvé le même écart par l'oracle de quality-oracles.
- Un grave vu par les 2 tiers avec l'annexe, et par aucun sans elle : quand l'en-tête d'un message d'une autre session et son corps arrivent en 2 blocs, le corps reste compté comme humain (`extraire.mjs:107`). Codex l'a rejoué en mémoire. Le défaut est dans un fichier de l'entrée : l'écart peut venir du contexte ou du hasard d'un essai unique.
- Les vérifications de prémisses : 23 fichiers de l'annexe cités au total, sans faux défaut « fichier absent ».

## Limites du contrôle

Un essai unique, sur un sujet dont les défauts vivent surtout dans un fichier. Un tiers qui cite un fichier de l'annexe ne dit pas s'il a changé son constat. La revue du 2027-01-16 lira toutes les relectures faites avec l'annexe d'ici là, avec le seuil de l'étude : au moins 1 constat retenu sur 5 venu de l'annexe, sans relecture coupée au délai.

## Suites inscrites

- TF-3256, candidat : le faux positif de l'oracle des secrets sur les relectures de code de sécurité. Deux voies à instruire, une liste de chemins acceptés par appel ou une forme factice reconnue par l'oracle.
- TF-3253 : revue datée du 2027-01-16, inscrite avec sa commande au registre.
- Les constats de la revue du commit `3f81f80` concernent `oeil-critique` : la confrontation avec annexe en propose 1 grave et 5 majeurs ; les 3 vus par les 3 membres, Claude compris, ouvrent la liste. Ils sont inscrits pour ce skill (TF-3257), sans arbitrage ici.

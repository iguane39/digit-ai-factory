---
role: synthèse de la revue L99 du prompt « le Trio travaille-t-il par phases consolidées ? » ; prompt réécrit livré, décision D-328 posée
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

Votre prompt est réécrit et prêt à lancer. La revue répond déjà à votre première question : non, le Trio ne travaille pas par phases aujourd'hui. Il confronte Claude, Codex et Gemini une seule fois par demande, et dans la plupart des cas Claude écrit seul avant que les 2 autres relisent. Le prompt réécrit fait juger vos 4 points un par un, avec preuve, et finit sur une décision. Il vous reste un choix avant de le lancer : y ajouter ou non un essai réel du fonctionnement que vous décrivez.

Livré : [Prompt - Fonctionnement du Trio par phases](output/04-plans/Digit-AI%20-%20Prompt%20-%20Fonctionnement%20du%20Trio%20par%20phases%20-%2020261224a.md) (C:\dev\digit-ai-factory\output\04-plans\Digit-AI - Prompt - Fonctionnement du Trio par phases - 20261224a.md) · [Revue - Prompt Trio par phases passé au crible L99](output/03-etudes/Digit-AI%20-%20Revue%20-%20Prompt%20Trio%20par%20phases%20pass%C3%A9%20au%20crible%20L99%20-%2020261224a.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Revue - Prompt Trio par phases passé au crible L99 - 20261224a.md)

## 1. En-tête d'identification

Revue de prompt au pilot `digit-ai-factory`, le 24/12/2026, de 09:49 à 10:22, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 6 agents `relecteur` et 2 agents `verificateur`.

Demande, dans vos mots : « Améliore ce prompt »

Usage : le porteur lance le prompt amélioré pour faire étudier le fonctionnement du Trio par phases, puis décide du fonctionnement à garder.

## 2. Verdict en une ligne

Prompt réécrit noté 90 sur 100 par 2 relecteurs aveugles à la passe 3, contre 32 pour le texte soumis ; journal de la boucle à PASS, revue et prompt CONFORMES au lanceur de `quality-oracles`.

## 3. Décisions attendues de l'humain

Répondez par exemple « 328a ». Une seule décision naît de cette revue, D-328 ; la décision 327, posée ce matin par la session du diagnostic SWOT et encore sans réponse, est reposée en entier à sa suite.

> **D-328 — Le prompt de l'étude « Fonctionnement du Trio par phases » doit-il faire jouer un essai réel du fonctionnement décrit, que votre demande ne nommait pas ?**
>
> - **De quoi s'agit-il** : un paragraphe du prompt réécrit, dans `output/04-plans/Digit-AI - Prompt - Fonctionnement du Trio par phases - 20261224a.md`. Il fait produire une note d'une page de 3 façons, par Claude seul, par le Trio actuel et par le fonctionnement que vous décrivez, puis les fait classer à l'aveugle.
> - **Le problème** : sans essai, la pertinence se juge sur des mesures qui portent toutes sur un Trio à une seule confrontation. Avec l'essai, l'étude consomme 3 demandes de plus à Codex et à Gemini sur vos abonnements, et ajoute à son livrable une section que vous n'avez pas demandée.
> - **Pourquoi vous** : arbitrage, votre demande dit « Etudie », sans dire si l'étude peut jouer le fonctionnement pour de vrai.
> - **Recommandation : (a)** — un seul essai ne prouve rien, mais c'est le seul fait que l'étude aura sur le fonctionnement que vous décrivez. Source consultée : [le prompt et son bloc d'essai](output/04-plans/Digit-AI%20-%20Prompt%20-%20Fonctionnement%20du%20Trio%20par%20phases%20-%2020261224a.md), section « Le bloc de l'essai ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Ajouter l'essai borné à 1 sujet | Le bloc de l'essai entre dans le prompt avant son lancement ; l'étude compare 3 notes et dit qu'un essai n'est pas une mesure | Simple × court : 3 demandes au Trio prévues, 6 au plus | Possible : l'essai ne change rien au skill |
| (b) Ajouter l'essai, porté à 3 sujets | Je réécris le bloc pour 3 sujets ; l'étude y gagne un début de mesure, pour 9 demandes au Trio prévues | Moyen × moyen | Possible : même raison |
| (c) Ne pas ajouter l'essai | Le prompt se lance tel qu'il est livré ; l'étude dit ce qu'un essai devrait comparer, sans le jouer | Nul | Possible : choisir une autre option plus tard |

> **Sans réponse** : (c), le prompt se lance sans l'essai.

> **D-327 — La tâche planifiée de l'essai nocturne de la version stable n'a rien joué sa première nuit, le poste étant fermé à 03:00 : garde-t-on son réglage, rattrape-t-on l'essai à l'ouverture du poste, ou réveille-t-on le poste à 03:00 quand il est branché ?**
>
> - **De quoi s'agit-il** : la tâche planifiée DigitAI-EssaiNocturneVersionStable de ce poste, posée le 23/12/2026 par scripts/installer-essai-nocturne.mjs : chaque nuit à 03:00, elle joue en essai la porte de la version stable, sans rien publier.
> - **Le problème** : la première nuit, aucun essai : le poste était fermé depuis 22:29, en veille, branché, et le planificateur a refusé la tâche à 03:41. Posée au réglage le plus sûr, elle ne réveille pas le poste et ne se rattrape pas : elle ne joue que si le poste est ouvert et éveillé à 03:00. La preuve attendue, 7 essais nocturnes au 31/12/2026, n'est pas atteignable ainsi.
> - **Pourquoi vous** : arbitrage : c'est votre poste ; un réveil la nuit ou une longue charge à l'ouverture changent son usage.
> - **Recommandation : (c)** — c'est la seule option qui garde l'essai la nuit, hors de vos sessions ; son doute est technique et se lève en une nuit, sans rien coûter au jour. Source consultée : la fiche de décision du sujet lié, dans [le registre des travaux](todo/TODO.jsonl) ; elle cite node scripts/installer-essai-nocturne.mjs --etat du 24/12/2026 ; journal système du poste, veille moderne du 23/12 à 22:29 au 24/12 à 09:36 ; réglages d'alimentation lus par powercfg le 24/12/2026.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Garder le réglage | la tâche ne joue que les nuits où le poste reste ouvert, éveillé et branché à 03:00 ; aucun essai la première nuit ; la preuve des 7 essais au 31/12/2026 n'est pas atteinte | Non chiffré par la fiche | Non dit par la fiche |
| (b) Rattraper l'essai à l'ouverture du poste | l'essai manqué de la nuit se joue quand vous rouvrez le poste, branché : 70 à 100 minutes de charge en début de journée, pendant vos sessions ; une recette sensible à la charge peut en sortir rouge | Non chiffré par la fiche | Non dit par la fiche |
| (c) Réveiller le poste à 03:00 quand il est branché | le planificateur réveille le poste pour l'essai, puis le poste se rendort : 70 à 100 minutes d'activité la nuit, ventilation possible ; sur batterie, Windows ne réveille pas le poste ; non prouvé capot fermé, la première nuit le dit | Non chiffré par la fiche | Non dit par la fiche |

> **Sans réponse** : (a), le réglage actuel reste en place.

## 4. Traité — avec sa preuve

La revue a suivi la méthode L99 (une grille d'analyse de prompt en 8 couches), puis 3 passes de relecture à l'aveugle. Les mesures portent sur la version 1.25.1 du skill du Trio, relevée à 09:51.

- Note de départ de votre texte : 32 sur 100, sans défaut bloquant, avec 10 défauts majeurs. Le plus lourd : aucun critère ne disait comment juger qu'un fonctionnement est pertinent.
- Existence mesurée dès la revue : les mots « phase », « cadrage » et « consolid » ont 0 occurrence dans 5 fichiers du skill ; 50 des 53 demandes du journal sont des relectures à une seule confrontation ; ISTO, en version 3.1.1, est appliqué par la session Claude, pas par Codex ni Gemini.
- Passe 1 : notes de 78 et 81, 6 défauts majeurs, tous tenus au recompte à la source. Parmi eux, une relecture restée ouverte par une autre session, qui aurait fait refuser l'étude à son lancement.
- Passe 2 : les 2 relecteurs préfèrent la version reprise, notée 86 et 90 contre 67 et 70 pour la précédente ; 1 défaut majeur restant.
- Passe 3 : les 2 relecteurs préfèrent la version reprise, notée 90 et 90 contre 86 et 86 ; arrêt à la borne.
- Prompt livré : 2 281 mots sans l'essai, qui tient dans un bloc de 301 mots à part.

Test du lecteur : sans objet, la revue n'a pas été relue par un tiers ; c'est le prompt qui l'a été, 6 fois, à l'aveugle.

Mesuré sur : journal de la boucle `.boucle.json` posé à côté de la revue, relu à 10:20, périmètre 3 passes et 6 relectures.

## 5. Non traité — avec son motif

- L'étude elle-même — motif : hors_mandat, « Améliore ce prompt » demande le prompt, pas son exécution ; elle se lance sur votre réponse à D-328.

## 6. Écarts à la lettre

- Le prompt réécrit s'écarte de votre texte à 6 endroits, listés à la fin du chapitre 8 de la revue. Les 5 premiers changent la façon de faire l'étude ; par exemple, « existence et/ou la pertinence » devient les 2, toujours. Le sixième est l'essai, posé en décision.
- Un défaut majeur ancien, resté ouvert à l'arrêt de la boucle, et 2 défauts mineurs ont été repris après la dernière relecture. La sortie de l'essai dans un bloc à part vient après elle aussi. La note de 90 vaut donc pour la version qui portait l'essai, sans ces retouches.

## 7. Risques

- Une relecture d'objet porteur, lancée le 23/12 par la session du diagnostic SWOT, est encore ouverte : tant qu'elle n'est ni close ni abandonnée, l'étude ne pourra pas faire relire ses conclusions par Codex et Gemini. Le prompt le détecte à son étape 0 et vous le dit, sans toucher à la demande d'une autre session.
- Cette revue est enregistrée au pilot, mais pas encore publiée : le contrôle de publication refuse l'envoi à cause de fichiers en cours de travail d'une autre session, qui portent un nom de produit à ne pas publier. Je n'y touche pas ; je l'ai signalé à cette session, et je renvoie dès que l'arbre passe.
- Le prompt décrit l'état du 24/12. Son étape 0 remesure tout, mais un skill qui change entre-temps peut rendre une commande fausse.

## 8. Prochaines actions

Ordre : A-7 d'abord, parce qu'elle n'attend que votre lettre ; A-5 en parallèle, parce qu'elle court déjà.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-7 | Lancer l'étude « Fonctionnement du Trio par phases » avec le prompt livré, essai compris ou non selon votre réponse | à lancer | D-328 | auto_ia | dependance_bloc_3 : attend votre réponse à D-328 | `output/04-plans/Digit-AI - Prompt - Fonctionnement du Trio par phases - 20261224a.md` | si rien n'est fait : votre question sur la pertinence reste sans réponse |
| A-5 | Durcir le corpus du banc du Trio, puis le rejouer sur 2 tirages et vous rendre les chiffres | en cours (agent constructeur du lot banc-durci) | TF-3406 | auto_ia | dependance_externe : attend le corpus neuf | `node scripts/banc.mjs` sur la branche `banc-durci` | si rien n'est fait : la voie par défaut du Trio se règle sans mesure qui départage |

## 9. Traces

- Revue : `output/03-etudes/Digit-AI - Revue - Prompt Trio par phases passé au crible L99 - 20261224a.md`, et son journal `.boucle.json`.
- Prompt : `output/04-plans/Digit-AI - Prompt - Fonctionnement du Trio par phases - 20261224a.md`.
- Décision D-328 : `decisions/REGISTRE.jsonl`.
- Capture de la demande : C-e90f4895-2.
- Votre réponse « 323a », donnée dans la session « Version d'ISTO » : ligne 420 de `decisions/REGISTRE.jsonl`, enregistrement `a39c20f5`.

Réponse recommandée : 328a, 327c, A7

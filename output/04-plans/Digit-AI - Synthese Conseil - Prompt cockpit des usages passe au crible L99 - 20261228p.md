---
role: synthèse de la revue L99 du prompt « étude d'opportunité d'un cockpit de suivi des usages des produits » ; prompt réécrit livré, action de lancement proposée
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

Votre prompt est réécrit et prêt à lancer. La revue a trouvé 2 choses que votre texte ignorait. L'étude de ce matin compte 1 produit sur 40 qui relève son usage, chiffre repris et non mesuré dans ce tour : un cockpit montrerait surtout des écrans vides, et l'étude doit le dire élément par élément. Et 4 études ont déjà traité des morceaux du sujet, dont celle de ce matin sur l'usage en service. Le prompt réécrit garde vos 15 éléments, fait compter pour chacun la source qui existe, et compare 3 formes de cockpit. Aucune décision ne vous est demandée sur le prompt ; l'étude part sur votre réponse « A1 ».

Livré : [Prompt - Cockpit des usages des produits](output/04-plans/Digit-AI%20-%20Prompt%20-%20Cockpit%20des%20usages%20des%20produits%20-%2020261228o.md) (C:\dev\digit-ai-factory\output\04-plans\Digit-AI - Prompt - Cockpit des usages des produits - 20261228o.md) · [Revue - Prompt cockpit des usages passé au crible L99](output/03-etudes/Digit-AI%20-%20Revue%20-%20Prompt%20cockpit%20des%20usages%20pass%C3%A9%20au%20crible%20L99%20-%2020261228k.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Revue - Prompt cockpit des usages passé au crible L99 - 20261228k.md)

## 1. En-tête d'identification

Revue de prompt au pilot `digit-ai-factory`, le 28/12/2026, de 13:57 à 14:46, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 6 agents `relecteur` et 2 agents `verificateur`.

Demande, dans vos mots : « Améliore le prompt : Lance une étude d'opportunités sur la construction d'un cockpit permettant de suivre les usages des produits sur lesquels je travaille avec la Factory »

Usage : vous lancez le prompt amélioré pour faire écrire l'étude, puis vous décidez de construire ou non le cockpit.

## 2. Verdict en une ligne

Prompt réécrit noté 86,5 sur 100 par 2 relecteurs aveugles à la passe 3, contre 27 pour le texte soumis ; journal de la boucle à PASS, revue et prompt à PASS aux oracles de forme et d'écriture.

## 3. Décisions attendues de l'humain

Cette revue ne pose aucune décision. Une décision posée ce matin par une autre session reste sans réponse ; elle est reposée en entier. Répondez par exemple « 348b ». Une seconde, la décision 350, a été réservée à 14:40 par une autre session encore au travail : ses options ne sont pas encore écrites, cette session vous la posera.

> **D-348 — À chaque phase du Trio, les 3 modèles doivent-ils aussi critiquer les productions des autres avant la consolidation ?**
>
> - **De quoi s'agit-il** : la commande `trio.mjs phases` du skill `delegue-a-codex-et-gemini`, livrée ce jour en version 1.28.0 pour votre « 330c ».
> - **Le problème** : vous avez écrit « A chaque étape, le Trio se challenge ». La version livrée le tient par 3 productions séparées et un juge sans contexte, comme les essais de l'étude. Codex et Gemini ne relisent le travail qu'à la phase finale. La décision 330 comptait 8 demandes aux tiers pour votre chaîne ; la critique croisée à chaque phase en demande 14.
> - **Pourquoi vous** : doctrine. Vous avez défini le Trio, et la lecture de vos mots change la durée de chaque demande.
> - **Recommandation : (b)** — vos mots disent « à chaque étape », et votre « 330c » les garde tels quels. À l'essai, une question s'est perdue à la consolidation, faute de relecture à cette étape. Source consultée : [l'étude du fonctionnement par phases](output/03-etudes/Digit-AI%20-%20Étude%20-%20Fonctionnement%20du%20Trio%20par%20phases%20-%2020261224j.md), sections « Les essais » et « Les fonctionnements comparés ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Garder la version livrée | À chaque phase : 3 productions séparées, un juge sans contexte, une consolidation. Les tiers ne relisent le travail qu'à la phase finale | Aucun travail ; 8 demandes aux tiers pour votre chaîne de 3 phases et la phase finale | Sans objet |
| (b) Ajouter la critique croisée à chaque phase | Avant la consolidation, chacun des 3 relit à charge les productions des 2 autres, sous lettres. Le juge et Claude lisent ces critiques avant de consolider | Moyen × moyen à construire. À l'usage : 14 demandes au lieu de 8, et environ 4 minutes d'attente de plus par phase, estimé depuis l'essai | Possible : une option de la commande la retire |
| (c) L'ajouter à la seule phase de conception | Les phases d'avant gardent le juge seul. La dernière production est relue à charge par les 3 avant sa consolidation | Moyen × moyen à construire ; 10 demandes au lieu de 8 | Possible : une option de la commande la retire |

> **Sans réponse** : (a), la version livrée reste en place.

## 4. Traité — avec sa preuve

La revue a suivi la méthode L99 (une grille d'analyse de prompt en 8 couches), puis 3 passes de relecture à l'aveugle.

- Note de départ de votre texte : 27 sur 100, sans défaut bloquant, avec 9 défauts majeurs. Les 2 plus lourds : les données d'usage sont supposées exister, et l'existant est ignoré.
- Existant relevé à 14:00 : 4 études voisines sous `output/03-etudes/`, le sujet TF-3505 du registre des travaux « en cours », et le format commun de relevé d'usage `gabarits/RELEVE-USAGE.md`, posé ce matin. Ce format exclut le nom d'un utilisateur, alors que vous demandez « qui se connecte » : le prompt fait comparer 3 niveaux d'affichage et vous laisse le choix.
- Passe 1 : notes de 79 et 76, 8 défauts majeurs, tous tenus au recompte par commande.
- Passe 2 : les 2 relecteurs préfèrent la version reprise, notée 77 et 85 contre 50 et 38 pour la précédente ; 5 défauts majeurs.
- Passe 3 : les 2 relecteurs préfèrent la version reprise, notée 86 et 87 contre 74 et 76 ; 3 défauts majeurs, arrêt à la borne de 3 passes.
- Prompt livré : 2 044 mots, avec 3 retouches qui visent ces 3 défauts.
- Suggestion de saisie de Claude Code 2.1.358 mesurée en tâche de fond, comme le relevé d'ouverture le demandait : PASS, 6 reprises des sélecteurs sur 6 essais.

Test du lecteur : sans objet, la revue n'a pas été relue par un tiers ; c'est le prompt qui l'a été, 6 fois, à l'aveugle.

Mesuré sur : journal de la boucle `.boucle.json` posé à côté de la revue, relu à 14:27, périmètre 3 passes et 6 relectures.

## 5. Non traité — avec son motif

- L'étude elle-même — motif : hors_mandat, « Améliore le prompt » demande le prompt, pas son exécution ; elle se lance sur votre réponse « A1 ».
- Les autres signalements du relevé d'ouverture (revue hebdomadaire due, lot au sas, revues datées) — motif : hors_mandat, ils relèvent d'un tour de traitement des retours et des travaux.

## 6. Écarts à la lettre

- Le prompt réécrit s'écarte de votre texte à 8 endroits, listés à la fin du chapitre 8 de la revue. Tous changent la façon de faire l'étude ; par exemple, « Pourrait y venir aussi » devient un élément exigé, et un seuil de 60 jours dit quand un produit est à l'arrêt. Aucun n'ajoute un contenu au cockpit.
- Les 3 retouches finales n'ont pas été relues à l'aveugle. La note de 86,5 vaut pour la version d'avant ces retouches.

## 7. Risques

- Le prompt décrit l'état du 28/12/2026. Son étape 0 remesure tout, mais un outil du pilot qui change entre-temps peut rendre une commande fausse.
- L'étude dépend du sujet TF-3505 : tant que peu de produits relèvent leur usage, toute forme de cockpit affichera peu. L'étude doit le chiffrer, elle ne peut pas le corriger.

## 8. Prochaines actions

Ordre : A-1 seule, parce qu'elle n'attend que votre réponse.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Lancer l'étude « Cockpit des usages des produits » avec le prompt livré | à lancer | `neuve` | auto_ia | gate_gouvernance : vos mots demandent d'améliorer le prompt avant de lancer l'étude | `output/04-plans/Digit-AI - Prompt - Cockpit des usages des produits - 20261228o.md` | si rien n'est fait : la question du cockpit reste sans étude |

## 9. Traces

- Revue : `output/03-etudes/Digit-AI - Revue - Prompt cockpit des usages passé au crible L99 - 20261228k.md`, et son journal `.boucle.json`.
- Prompt : `output/04-plans/Digit-AI - Prompt - Cockpit des usages des produits - 20261228o.md`.
- Capture de la demande : message M-c8ac8d16-1, enregistrée par `scripts/capture.mjs`.
- Mesure de la suggestion de saisie : `todo/observabilite/suggestion-saisie-Dell-XPS-16.jsonl`.

Réponse recommandée : A1, 348b

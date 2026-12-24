---
role: synthèse du mandat « réponses 328b et 327b » : prompt de l'étude du Trio par phases livré avec 3 essais, réponse 327b transmise à la session qui l'exécute
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

Le prompt de l'étude porte maintenant les essais sur 3 sujets, comme vous l'avez choisi : il est prêt à coller dans une session neuve. Les essais consommeront 9 demandes à Codex et à Gemini sur vos abonnements, 12 au plus. Votre seconde réponse, sur l'essai nocturne de la version stable, revient à la session qui avait posé la question : je l'ai prévenue, je n'y touche pas. Il vous reste à dire si je lance l'étude moi-même.

Livré : [Prompt - Fonctionnement du Trio par phases](output/04-plans/Digit-AI%20-%20Prompt%20-%20Fonctionnement%20du%20Trio%20par%20phases%20-%2020261224c.md) (C:\dev\digit-ai-factory\output\04-plans\Digit-AI - Prompt - Fonctionnement du Trio par phases - 20261224c.md)

## 1. En-tête d'identification

Mandat au pilot `digit-ai-factory`, le 24/12/2026, de 10:51 à 11:00, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 1 agent `verificateur`.

Demande, dans vos mots : « 328b, 327b, »

Usage : le porteur lance le prompt de l'étude avec un essai porté à 3 sujets ; la session qui a posé la décision 327 applique le rattrapage de l'essai nocturne à l'ouverture du poste.

## 2. Verdict en une ligne

Prompt 20261224c CONFORME au lanceur de `quality-oracles` (4 PASS) et PASS à `oracle-ecriture` ; retouche vérifiée par un agent tiers : 0 défaut créé.

## 3. Décisions attendues de l'humain

Rien n'attend de décision dans ce mandat : vos réponses aux décisions 328 et 327 sont consignées au registre des décisions du pilot.

## 4. Traité — avec sa preuve

Les 2 réponses sont traitées chacune à sa place.

- Réponse 328b : le bloc de l'essai est réécrit pour 3 sujets de genres différents, une note de décision, une consigne d'agent et une synthèse de travaux. Chaque sujet est produit de 3 façons et classé à l'aveugle par un agent neuf.
- Comptes de l'essai : par sujet, 1 relecture et 2 conceptions, soit 9 demandes au Trio prévues et 12 au plus, toutes d'objet « challenge », qui ne bloque aucune de vos demandes.
- Le reste du prompt est accordé : l'étape 0, la liste des sections et le point 6 du contrat parlent des 3 essais. Longueur : 2 734 mots.
- Vérification : un agent qui n'avait pas écrit la retouche a comparé les 2 versions et lu le code du skill. Il confirme les comptes, et qu'une même rubrique peut servir aux 6 conceptions.
- La version 20261224a du prompt, sans essai, est rangée sous `old` par l'outil de renommage du pilot.
- Réponse 327b : transmise à 10:52 à la session du diagnostic SWOT, qui a posé la décision et tient le script de l'essai nocturne.

Test du lecteur : sans objet, la retouche d'un prompt déjà relu 6 fois à l'aveugle a été vérifiée, pas relue par un lecteur neuf.

## 5. Non traité — avec son motif

- Le rattrapage de l'essai nocturne à l'ouverture du poste — motif : hors_mandat, la décision 327 et son script appartiennent à la session du diagnostic SWOT, qui l'exécute.
- Le lancement de l'étude — motif : hors_mandat, votre message répond aux 2 décisions et ne nomme pas l'action A-7.

## 6. Écarts à la lettre

- La note de 90 sur 100 vaut pour la version à 1 essai. Le passage à 3 sujets est vérifié, pas noté à l'aveugle.

## 8. Prochaines actions

Ordre : A-7 d'abord, parce que le prompt est prêt ; A-5 court déjà en fond.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-7 | Lancer l'étude « Fonctionnement du Trio par phases » avec le prompt 20261224c, dans cette session | à lancer | D-328 | auto_ia | hors_mandat : votre message ne nomme pas cette action ; elle consomme 9 à 12 demandes au Trio | `output/04-plans/Digit-AI - Prompt - Fonctionnement du Trio par phases - 20261224c.md` | si rien n'est fait : votre question sur la pertinence reste sans réponse |
| A-5 | Durcir le corpus du banc du Trio, puis le rejouer sur 2 tirages et vous rendre les chiffres | en cours (agent constructeur du lot banc-durci) | TF-3406 | auto_ia | dependance_externe : attend le corpus neuf | `node scripts/banc.mjs` sur la branche `banc-durci` | si rien n'est fait : la voie par défaut du Trio se règle sans mesure qui départage |

## 9. Traces

- Prompt : `output/04-plans/Digit-AI - Prompt - Fonctionnement du Trio par phases - 20261224c.md` ; version précédente sous `output/04-plans/old/`.
- Revue d'origine : `output/03-etudes/Digit-AI - Revue - Prompt Trio par phases passé au crible L99 - 20261224a.md`.
- Réponses du porteur : `decisions/REGISTRE.jsonl`, lignes 425 et 426.
- Capture de la demande : C-e90f4895-3.

Réponse recommandée : A7

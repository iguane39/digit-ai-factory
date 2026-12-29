---
role: synthèse du mandat « 354 : O4 sur Railway, projet à part, A3 » : projet digit-ai-cockpit créé et installé, brief du premier run déposé, défaut de Gemini inscrit
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

Le projet du cockpit existe : un dépôt local à part, nommé digit-ai-cockpit, installé par la Factory, avec son premier enregistrement. Il porte votre décision, le brief du premier run et l'étude du 28/12/2026. Rien n'est encore construit ni créé sur Railway : l'application naît du run, qui s'ouvre chez le projet et attend votre accord. Le défaut de Gemini est inscrit au registre des travaux. Une chose reste en suspens au pilot : mes 4 fichiers modifiés ne sont pas enregistrés. La garde d'avant-enregistrement altère en ce moment le code qu'elle enregistre ; votre « 356a » de 11:27 la fait réparer par une autre session.

Brief du run : PROMPT-PRODUIT.md (C:\dev\digit-ai-cockpit\PROMPT-PRODUIT.md)

## 1. En-tête d'identification

Mandat au pilot `digit-ai-factory`, le 29/12/2026, de 11:22 à 11:33, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, sans agent.

Demande, dans vos mots : « 354 : 04 déployé sur Railway avec des connecteurs permettant aux produits d'y envoyer leurs informations. Crée un projet autonome à part qui servira cet usage. + A3 »

Lecture retenue : « 04 » désigne O4 (l'application hébergée alimentée par les produits), cinquième option de l'étude.

Usage : vous ouvrez une session dans le projet pour lancer le run qui construit le cockpit.

## 2. Verdict en une ligne

Projet créé et enregistré chez lui : 8 contrôles d'installation verts sur 9, brief PASS aux oracles d'écriture et de forme ; au pilot, 4 fichiers écrits et vérifiés, 0 enregistré.

## 3. Décisions attendues de l'humain

Inventaire des bloquants, 2 entrées :

- La construction du cockpit est arrêtée avant sa première étape. Pour la lever : votre accord sur la démarche du run, par « A4 » ou en ouvrant vous-même la session. Sans réponse : le projet reste un socle vide.
- L'enregistrement des 4 fichiers du pilot est arrêté. Pour le lever : rien de votre part, votre « 356a » est donné et une autre session l'exécute. Sans cela : les fichiers restent sur ce poste, intacts.

Aucune décision neuve dans ce tour. Votre réponse d'aujourd'hui sur le cockpit est consignée au registre, mot pour mot.

## 4. Traité — avec sa preuve

- Projet : dossier `C:\dev\digit-ai-cockpit` créé, installateur de la Factory joué de 11:24 à 11:25. Le socle compte 40 éléments posés ; le dépôt git est local, sans dépôt distant.
- Socle d'ouverture posé par `scripts/ouvrir-run.mjs` : README, `.env.example` et 9 fiches sous `docs/projet/`. Le run lui-même n'est pas ouvert.
- Brief du premier run écrit dans `PROMPT-PRODUIT.md` : votre décision citée, les 15 éléments de l'étude, 4 pistes de connecteurs à instruire, 7 contraintes. Oracle d'écriture PASS, `check_markdown.py` PASS après 2 corrections.
- Étude 20261228t copiée dans `input/` du projet, index régénéré.
- Premier enregistrement du projet : commit `51ff1bf`, arbre propre.
- Railway, lecture seule : `railway whoami` rend le code 0 à 11:23, une session est ouverte sur le poste. Aucune commande de création n'a été lancée.
- Pilot : `digit-ai-cockpit` déclaré produit de l'écosystème dans `scripts/lib-parc.mjs`, pour que l'ouverture du poste ne le prenne pas pour une forge. Test `lib-parc.test.mjs` : 7 PASS, 0 FAIL.
- A3 : sujet TF-3543 inscrit par `todo/journaliser.mjs`, oracle du registre PASS avant et après. Il porte les faits : 2 essais en échec sur 2, outil `read_file` refusé en mode sans interaction, 3 pistes de correction.
- Décision 354 : réponse libre consignée au registre des décisions, contrôle des numéros PASS.

Mesuré sur : `C:\dev\digit-ai-cockpit`, relu à 11:29, périmètre 9 contrôles d'installation et 2 oracles du brief.

## 5. Non traité — avec son motif

- L'application du cockpit et son déploiement sur Railway — motif : garde_fou, un run vit chez le produit et commence par votre accord sur sa démarche. Créer un service Railway est une dépense : elle attend votre GO sur le dossier de mise en production.
- L'enregistrement des 4 fichiers du pilot — motif : garde_fou, la garde d'avant-enregistrement réécrit en ce moment un nom déclaré public dans chaque fichier enregistré. Mon commit d'essai a cassé `scripts/lib-parc.mjs` ; je l'ai défait avant tout envoi, les fichiers de travail sont intacts.
- L'action A-2 du tour précédent, la page générée — motif : hors_mandat, vous avez écarté l'option O2 (la page générée au pilot).

## 6. Écarts à la lettre

- « Crée un projet » : le projet est créé, l'application ne l'est pas. Ce tour ne livre aucun écran.
- Le nom `digit-ai-cockpit` est mon choix, sur le modèle de `digit-ai-marketing` et `digit-ai-prospection`. Il se change d'un renommage tant que rien n'est publié.
- Le run n'est pas ouvert au ledger : les forges mobilisées se déclarent dans la session du projet.

## 7. Risques

- L'installateur finit sur « INSTALLATION INCOMPLÈTE » : 17 défauts du poste, tous dans d'autres arbres de travail, déjà présents hier. Le contrôle de conformité du projet rend FAIL sur les fiches de `docs/projet/` non remplies et l'absence d'ouverture de run : c'est l'état attendu avant la première étape.
- Le socle pose un `robots.txt` et un `llms.txt` ouverts aux moteurs. Le cockpit affichera les vrais noms des produits : le brief demande une authentification dès le staging, le run devra fermer ces 2 fichiers.
- Le coût mensuel de Railway n'est pas estimé.
- Le pilot porte 12 enregistrements non envoyés, ceux d'une autre session, retenus par la même garde.

## 8. Prochaines actions

Ordre : A-4 d'abord, parce que rien ne se construit sans elle ; A-5 suit la réparation en cours et ne vous demande rien.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-4 | Lancer chez `digit-ai-cockpit` l'étape de conception du run par une session sans intervention, jusqu'aux exigences scellées, sans rien créer sur Railway | à lancer | `neuve` | auto_ia | garde_fou : l'accueil d'un run exige votre accord explicite sur sa démarche | `claude -p` dans `C:\dev\digit-ai-cockpit`, brief `PROMPT-PRODUIT.md` ; ou vous ouvrez vous-même la session et écrivez « Lance le run décrit par PROMPT-PRODUIT.md » | si rien n'est fait : le projet reste un socle vide |
| A-5 | Enregistrer et envoyer au pilot les 4 fichiers de ce tour et cette synthèse | à lancer | `TF-3539` | auto_ia | garde_fou : la garde d'avant-enregistrement altère le code tant que la décision 356 (a) n'est pas exécutée | index à part, puis `git push origin main` ; reprise : au prochain tour de cette session, après relecture de `git status` | si rien n'est fait : la déclaration du projet et le sujet TF-3543 ne vivent que sur ce poste |

## 9. Traces

- Projet : `C:\dev\digit-ai-cockpit`, commit `51ff1bf`.
- Brief : `C:\dev\digit-ai-cockpit\PROMPT-PRODUIT.md`.
- Sortie de l'installateur : `C:\Users\iguan\AppData\Local\Temp\claude\s\949869526082\scratchpad\install.txt`.
- Décision 354 : `decisions/REGISTRE.jsonl`, ligne de réponse du 29/12/2026.
- Sujet TF-3543 : `todo/TODO.jsonl`.
- Capture de la demande : message M-c8ac8d16-3, suite de C-c8ac8d16-2.

Réponse recommandée : A4

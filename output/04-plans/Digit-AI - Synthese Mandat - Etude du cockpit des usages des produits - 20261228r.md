---
role: synthèse du mandat « A1, 348b » : étude d'opportunité du cockpit des usages des produits écrite et testée, décision D-354 posée
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

L'étude du cockpit est écrite. Sa réponse : oui, un cockpit peut se construire dès maintenant, mais il montrera d'abord les suites des produits, et très peu leur usage. Sur vos 15 éléments, 6 se lisent aujourd'hui chez les produits, 2 en partie, et 7 n'ont presque aucune source : ce qui est utilisé, par qui, pour quoi, comment, et ce qui casse. Aucun des 45 produits du poste ne tient de relevé d'usage au format commun. L'étude recommande une page générée au pilot à partir des fichiers existants, sans hébergement ni dépense. Il vous reste à décider de la construire. Votre « 348b » était déjà enregistré, et une autre session l'exécute : je n'ai pas refait son travail.

Livré : [Étude - Cockpit des usages des produits](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Cockpit%20des%20usages%20des%20produits%20-%2020261228t.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Cockpit des usages des produits - 20261228t.md)

## 1. En-tête d'identification

Mandat au pilot `digit-ai-factory`, le 28/12/2026, de 15:59 à 17:59, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 2 agents `explorateur`, 1 agent de recherche, 1 agent `relecteur`, et Codex pour le test du lecteur.

Demande, dans vos mots : « A1, 348b »

Usage : vous lisez l'étude pour décider de construire ou non le cockpit, et par quoi commencer.

## 2. Verdict en une ligne

Étude remise : PASS à l'oracle des études, PASS aux oracles de forme et d'écriture, aucun nom réel relevé, test du lecteur réussi après 10 corrections par 2 lecteurs sur 3, Gemini étant en échec.

## 3. Décisions attendues de l'humain

Répondez par exemple « 354a ». Une décision naît de l'étude. 2 autres, les décisions 352 et 353, ont été réservées cet après-midi par 2 sessions encore au travail : leurs options ne sont pas encore écrites, ces sessions vous les poseront.

> **D-354 — Construit-on le cockpit des produits sous la forme d'une page générée au pilot, l'option O2 (la page générée) de l'étude du 28/12/2026 ?**
>
> - **De quoi s'agit-il** : un générateur au pilot, qui lit les fichiers des produits du poste et écrit une page HTML hors des dépôts, ouverte dans un navigateur. Il n'existe pas encore.
> - **Le problème** : aujourd'hui, aucune page ne liste les 45 produits ; la page du registre affiche 2 711 sujets sans filtre par produit. La page montrerait dès le premier jour la liste, l'état, les améliorations et les fonctionnalités prévues. Ses cases d'usage resteraient vides chez 44 produits sur 45.
> - **Pourquoi vous** : produit et doctrine. C'est un objet durable de la Factory, et l'étude pose 2 hypothèses que vous seul validez : le seuil de 60 jours qui dit un produit à l'arrêt, et le compte de 45 produits.
> - **Recommandation : (a)** — c'est la seule forme qui affiche quelque chose au premier jour, sans service ni dépense, et le vide qu'elle montre pousse chaque produit à tenir son relevé. Source consultée : [l'étude du cockpit](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Cockpit%20des%20usages%20des%20produits%20-%2020261228t.md), sections « 4. Options » et « 5. Verdict ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Construire la page générée (O2) | Un sujet entre au registre et se construit au pilot : liste des produits, état, améliorations, fonctionnalités, cases d'usage vides là où rien n'est mesuré. Les 2 hypothèses sont validées telles quelles | Moyen × moyen ; aucun service | Possible : la page est un fichier du poste, elle se supprime |
| (b) Construire d'abord l'état déclaré par produit | Chaque produit déclare son état dans un fichier commun avant que la page ne soit écrite ; la règle des 60 jours n'est jamais affichée | Moyen × long : une pièce de plus à hériter par chaque produit | Possible : la pièce se retire de l'héritage |
| (c) Attendre la revue du 19/01/2027 | Rien n'est construit ; on recompte à cette date les produits qui tiennent un relevé d'usage | Nul | Possible : choisir (a) ou (b) plus tard |

> **Sans réponse** : (c), rien n'est construit avant la revue du 19/01/2027.

## 4. Traité — avec sa preuve

- A1, l'étude : écrite au gabarit des études, 4387 mots. Les 10 points du contrat du prompt sont joués ; le point 10 est tenu à 2 lecteurs sur 3.
- Parc mesuré entre 16:06 et 16:27 par un script de lecture seule : 54 dossiers de produits, 45 pseudonymes distincts, 0 relevé d'usage au format commun, 35 ledgers, 20 fichiers d'exigences, 13 fichiers de travaux.
- État des 45 produits sous la règle du prompt : 1 en service, 31 en construction, 7 à l'arrêt, 6 non mesurés. La règle sous-compte le service, et l'étude le dit : le produit de courrier sert chaque jour et sort « en construction ».
- Lecture du code de 8 produits par un agent : 5 ont une session d'authentification, aucun un journal de connexion ; 3 portent une source d'usage ; aucun un suivi d'erreurs.
- Existant du pilot : 4 études voisines et 6 outils examinés, chacun avec sa citation ; aucune page ne liste les produits.
- État de l'art : 8 sources datées, ouvertes par un agent de recherche et non rouvertes par la session.
- 348b : la réponse (b) était au registre des décisions depuis 14:38, consignée par la session qui a posé la décision. Un arbre de travail `trio-critique` du dépôt du skill porte 8 fichiers modifiés à 17:57.

Test du lecteur : réussi après 10 corrections. Un relecteur Claude et Codex l'ont joué ; tous deux ont su décider et retiennent la page générée. Les contrôles ont été rejoués après les corrections.

Mesuré sur : `output/03-etudes/Digit-AI - Étude - Cockpit des usages des produits - 20261228t.md`, rejugée à 17:57, périmètre 4 contrôles du contrat.

## 5. Non traité — avec son motif

- La construction de la critique croisée du Trio (348b) — motif : hors_mandat de cette session, une autre session l'exécute dans son arbre de travail ; la refaire ici ferait le travail 2 fois.
- La relecture de l'étude par Gemini — motif : borne_atteinte, 2 essais refusés sur une permission de lecture ; le défaut est à remonter au skill du Trio.

## 6. Écarts à la lettre

- Le prompt demandait le test du lecteur par le Trio entier. Il a été joué par 2 de ses 3 membres.
- L'étude est sortie sous l'indice t, et non s : une autre session avait pris l'indice s entre la lecture et l'écriture.
- Le script de mesure ne voit pas le relevé du produit de courrier, rangé sous un nom propre. Le compte « 1 relevé sous sa forme propre » vient de la lecture de code, pas du script.

## 7. Risques

- Les comptes « sur 45 » par recherche de mots majorent : l'étude les marque « motif » et s'appuie sur la lecture de 8 produits.
- Les exécutions hébergées n'ont été lues que pour 4 dépôts distants sur 11 : le nombre de produits en service est un plancher.
- Les produits du second poste ne sont pas lisibles d'ici : l'étude les écrit « non mesurés d'ici », et aucun de ses comptes n'est celui du parc entier.
- 16 dossiers ne sont pas dans la table des pseudonymes : ils ne se regroupent pas, et 45 majore le parc.

## 8. Prochaines actions

Ordre : A-2 d'abord, parce qu'elle n'attend que votre lettre ; A-3 ensuite, parce qu'elle ne dépend de rien.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-2 | Inscrire au registre le sujet « page du cockpit » et le construire, selon votre réponse | à lancer | `neuve` | auto_ia | dependance_bloc_3 : attend votre réponse à D-354 | `node todo/journaliser.mjs` | si rien n'est fait : l'étude reste sans suite |
| A-3 | Remonter au skill du Trio l'échec de Gemini sur une relecture d'étude | à lancer | `neuve` | auto_ia | garde_fou : le registre des travaux porte en ce moment les lignes non enregistrées d'une autre session | `node todo/journaliser.mjs` ; reprise : au prochain tour de cette session, après relecture de `git status` | si rien n'est fait : le prochain test du lecteur se jouera encore à 2 |

## 9. Traces

- Étude : `output/03-etudes/Digit-AI - Étude - Cockpit des usages des produits - 20261228t.md`.
- Prompt exécuté : `output/04-plans/Digit-AI - Prompt - Cockpit des usages des produits - 20261228o.md`.
- Test du lecteur : RI-20261228-20, consigné par `scripts/relecture-intention.mjs`.
- Décision D-354 : `decisions/REGISTRE.jsonl`.
- Capture de la demande : message M-c8ac8d16-2, suite de C-c8ac8d16-1.

Réponse recommandée : 354a, A3

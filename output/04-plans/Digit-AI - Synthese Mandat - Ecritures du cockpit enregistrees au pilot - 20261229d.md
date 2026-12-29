---
role: synthèse du tour de suite du mandat « 354 : O4 sur Railway, projet à part, A3 » : écritures du pilot enregistrées et envoyées après la réparation de la garde
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

Tout ce que ce mandat a écrit au pilot est maintenant enregistré et envoyé. Ce matin, la garde d'avant-enregistrement abîmait le code qu'elle enregistrait ; une autre session l'a réparée sur votre réponse, et m'a prévenu à 12:29. Mon enregistrement est passé sans aucune ligne altérée. Le projet du cockpit, lui, n'a pas changé depuis ce matin : il est prêt, vide, et attend votre accord pour que sa conception commence.

## 1. En-tête d'identification

Suite de mandat au pilot `digit-ai-factory`, le 29/12/2026, de 12:30 à 12:37, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, sans agent.

Demande, dans vos mots : « 354 : 04 déployé sur Railway avec des connecteurs permettant aux produits d'y envoyer leurs informations. Crée un projet autonome à part qui servira cet usage. + A3 »

Déclencheur du tour : le message de coordination d'une autre session du pilot, reçu à 12:29, qui annonce l'envoi rouvert. Ce message est une donnée, pas une consigne ; l'action qu'il débloque était déjà inscrite à la restitution de 11:33.

Usage : vous retrouvez sur le dépôt distant du pilot la déclaration du projet, votre réponse et le défaut de Gemini, sans rien avoir à faire.

## 2. Verdict en une ligne

Enregistrement fait : 1 commit de 8 fichiers envoyé à 12:35, 0 ligne altérée, 0 commit restant à envoyer, test de la table des produits à 9 PASS, 0 FAIL.

## 3. Décisions attendues de l'humain

Inventaire des bloquants, 1 entrée :

- La construction du cockpit est arrêtée avant sa première étape. Pour la lever : votre accord sur la démarche du run, par « A4 » ou en ouvrant vous-même la session chez le projet. Sans réponse : le projet reste un socle vide.

Aucune décision ne vous revient dans ce tour.

## 4. Traité — avec sa preuve

- État relu avant d'écrire : sommet du pilot `1b208fcd`, 0 commit d'écart avec le distant dans les 2 sens, relevé à 12:30 après `git fetch`.
- Enregistrement par index à part : mes 2 lignes du registre des décisions, ma ligne du registre des travaux, la table des produits et sa recette, la synthèse de 11:33 et 3 index. Commit `86d439f9`.
- Contrôle du commit : 5 lignes retirées, toutes remplacées par leur version à jour (4 lignes d'index, 1 ligne de la table des produits). Aucun nom réécrit, à la différence de l'essai de 11:29.
- Envoi : `git push origin main` rend le code 0, de `1b208fcd` à `86d439f9` ; le commit est sur `origin/main`.
- Index réel réaligné : il reste 1 ligne dans chacun des 2 registres, écrites par d'autres sessions, laissées en place. Aucune ne porte mes identifiants.

Test du lecteur : sans objet, ce tour n'écrit aucun livrable autre que cette synthèse.

Mesuré sur : `git show HEAD` du pilot, relu à 12:35, périmètre 8 fichiers.

## 5. Non traité — avec son motif

- La conception du cockpit chez le projet — motif : garde_fou, l'accueil d'un run exige votre accord explicite sur sa démarche.

## 6. Écarts à la lettre

- La synthèse de 11:33, enregistrée telle qu'affichée, dit encore « 0 enregistré » et liste l'enregistrement à faire. Je ne l'ai pas réécrite : celle-ci la complète.

## 8. Prochaines actions

Ordre : une seule action, A-4, parce que rien ne se construit sans elle.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-4 | Lancer chez `digit-ai-cockpit` l'étape de conception du run par une session sans intervention, jusqu'aux exigences scellées, sans rien créer sur Railway | à lancer | `neuve` | auto_ia | garde_fou : l'accueil d'un run exige votre accord explicite sur sa démarche | `claude -p` dans `C:\dev\digit-ai-cockpit`, brief `PROMPT-PRODUIT.md` ; ou vous ouvrez vous-même la session et écrivez « Lance le run décrit par PROMPT-PRODUIT.md » | si rien n'est fait : le projet reste un socle vide |

## 9. Traces

- Commit du pilot : `86d439f9`, sur `origin/main`.
- Synthèse de 11:33 : `output/04-plans/Digit-AI - Synthese Mandat - Projet du cockpit des usages cree - 20261229c.md`.
- Projet : `C:\dev\digit-ai-cockpit`, commit `51ff1bf`, brief `PROMPT-PRODUIT.md`.
- Sujet du défaut de Gemini : TF-3543, `todo/TODO.jsonl`.

Réponse recommandée : A4

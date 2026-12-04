---
destinataire: humain
---

# Synthèse Mandat — retours et TODOs du 03/12/2026, seconde passe

## 0. Synthèse d'ouverture

Vos réponses 265a et 266a sont exécutées : plus aucun sujet du registre n'attend le travail de la session. Une donnée client ne peut plus entrer en production sans retour arrière, sauvegarde et verdict de sécurité, même quand votre ordre écrit a ouvert la production sans dossier. Le gabarit de restitution que chaque session recharge perd 44 % de son poids sans changer une règle. Un client absent de la table des noms protégés devient désormais une décision proposée à la fin du tour. Les rendus de pages ne restent plus pendus quand le navigateur démarre mal, et les forges ne se remplissent plus de fichiers de contrôle non suivis. Sur la copie servie de Produit-82, la navigation diffère de la maquette sur 5 écrans : le travail est confié au produit. Une question vous revient, D-267 : le banc du mode boucle de L99 (le skill qui passe un prompt au crible en boucle) n'a pas tenu le critère de 3 réglages en essai.

Livré : [Synthèse de la seconde passe du 03/12](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2003-12%20seconde%20passe%20-%2020261203b.md)

## 1. En-tête d'identification

Exécution de vos réponses « 265a, 266a » du 03/12/2026, suite de la demande « Traite les retours et TODOs ». Dépôts touchés : le pilot `digit-ai-factory`, `digit-ai-forge-agents` ; Produit-82 lu sur une copie jetable, sans écriture, et un lot de travaux déposé dans sa boîte d'entrée. Période : 03/12/2026 de 15:23 à 19:55, heure de Paris, puis dépôt de cette synthèse le 04/12/2026 à 07:38 après la veille du poste. Session pilote Claude Opus 5.5, avec 6 agents de campagne (Sonnet 5.5) et 1 constructeur (Opus 5.5).

Intention : appliquer la règle choisie pour le GO sans dossier, puis traiter les 11 sujets restants et le contrôle de navigation de Produit-82.

Test rétro : la file « travail de la session » est vide ; chaque sujet clos porte sa recette rejouée ; les 3 réglages qui n'ont pas tenu leur critère vous sont posés avec leurs mesures.

## 2. Verdict

9 sujets clos en corrigé dans ce passage (TF-3042, TF-2470, TF-2947, TF-1947, TF-2241, TF-2349, TF-2521, TF-2957, et TF-2796 passé en attente de ses produits) ; 3 mesurés et posés en D-267 ; 1 sujet neuf confié à Produit-82 (TF-3045) ; file « travail de la session » de 11 à 0 ; `oracle-todo` PASS après chaque écriture ; pilot et forge-agents publiés, 0 commit d'avance mesuré par `git rev-list`.

## 3. Décisions attendues

> **D-267 — Que fait-on des 3 réglages en essai du mode boucle de L99 dont le banc du 03/12 n'a pas tenu le critère : registre des affirmations, vérification sur le diff et fiche des prémisses ?**
>
> - **De quoi s'agit-il** : 3 réglages du skill qui corrige un prompt en boucle, en essai depuis le 16/11 faute de mesure. Le registre des affirmations fait prouver au correcteur chaque phrase qu'il ajoute. La vérification sur le diff fait juger au vérificateur chaque phrase modifiée. La fiche des prémisses donne aux relecteurs les faits d'environnement déjà vérifiés.
> - **Le problème** : le banc joué aujourd'hui, 1 prompt et 4 relecteurs, ne tient aucun des 3 critères. Le bras de test compte 4 défauts graves contre 3 au témoin, au lieu de 2 de moins ; la fiche réduit les appels d'outil de 29,7 %, sous les 40 % visés, mais les appels d'exploration de 41,9 %, sans perdre un défaut majeur.
> - **Pourquoi vous** : retirer ou garder une règle en essai est un arbitrage sur une mesure faible, où un défaut d'écart reste dans le bruit.
> - **Recommandation : (a)** — le registre coûte 2,3 fois les jetons du témoin pour aucun gain ; la fiche, elle, aide les relecteurs qui n'ont pas de commande. Source consultée : rapport du constructeur et relevé `banc-l99-20261203.json` du 03/12/2026.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) *(recommandée)* Retirer le registre et la vérification sur le diff, garder la fiche avec un critère sur les appels d'exploration | 2 règles en essai retirées de boucle.md et de l'oracle de boucle ; la fiche passe au défaut avec son critère corrigé | Simple × court | Possible : les règles restent dans l'historique du dépôt |
| (b) Ajuster les 3 et rejouer un second banc | Les 2 premiers visent la contradiction avec un texte resté en place ; second banc de 3 à 5 prompts | Complexe × long, environ 2 millions de jetons | Sans objet |
| (c) Tout laisser en essai | Rien ne change ; les 3 sujets restent ouverts | Nul | Sans objet |

> **Sans réponse** : (c), tout laisser en essai.

Décisions encore ouvertes, rappelées :
- D-231 (21/11), confier dès maintenant à Codex et à Antigravity le code borné : sans réponse.
- D-246 (26/11), confier au dépôt marketing la remise de ses jetons : sans réponse.
- D-258 (01/12), envoyer sur GitHub la recopie de l'héritage du pilot dans 3 produits : sans réponse.

## 4. Traité

- **TF-3042, GO de production sans dossier (D-265 (a))** : section 4 quater et ligne M-25 d'`ETAPE-MEP.md`, règle TM19 d'`oracle-trace-mutation-mep` (pilot `4b72033f`). Une donnée client déclarée sans retour arrière, sauvegarde et verdict websec rend FAIL ; une production vide ouverte par votre ordre consigné rend PASS. Rejoué par la session : self-test 111/111, contre 83 cas avant. Classe `go-production-sans-dossier-mep`, référentiel 1.81.0.
- **A-4, navigation de Produit-82** : le juge neuf joué sur une copie servie du produit (12 pages), puis démontée ; le produit est inchangé (`git status` identique).
  - aucune entrée inerte : le badge du retour d'origine n'y est plus ;
  - 5 écrans sur 6 portent des entrées voulues mais non déclarées face à la maquette, et la page Consommation n'est liée depuis aucun des 6 écrans lus ;
  - suite confiée au produit en TF-3045, par un lot de travaux déposé dans sa boîte d'entrée.
- **TF-1947, gabarit de restitution allégé** (pilot `c4cf91eb`, `9190fc43`, contrat d'héritage 1.86.0) : de 234 017 à 129 920 octets, l'historique déplacé mot pour mot vers `gabarits/RESTITUTION-HISTORIQUE.md`. Rejoué par la session : taille et `oracle-coherence-restitution` PASS 2.75.0. Le taux de refus de fin de tour devient mesurable : 14,2 % puis 14,1 % des fins de tour jugées.
- **TF-2349, client absent de la table des noms protégés** : règle S178 (client hors table, avertissante) d'`oracle-synthese` (pilot `305b07d9`). Mesurée sur 32 journaux de produits : 5 entrées touchées, 0 hors classe. Rejoué par la session : tranche S178 du self-test sans échec. Le gabarit cite S178.
- **TF-2957, rendu pendu sous charge** (forge-agents `80b24b6`) : pilote et navigateur fermés dans tous les cas, démarrage borné, SKIP motivé au lieu d'un blocage. Recette du cycle de vie 1 sur 6 avant, 6 sur 6 après.
- **TF-2521, fichiers de contrôle à la racine des forges** (forge-agents `2d36865`, quality-oracles 2.51.0) : rejoué par la session sur une forge jetable, aucun fichier non suivi après l'écriture d'un `.md`.
- **TF-2241, relecteur dédié du mode boucle** (forge-agents `cc6e34d`) : contexte de départ de 17 783 jetons contre 57 267, la règle passe au défaut.
- **TF-2470, TF-2947, TF-2796** : Produit-02 publié depuis le 23/11, 0 commit d'avance mesuré, sujet clos ; la réservation de décision ne traîne plus (`--prochain` en 390 ms) ; les 2 dossiers du Drive restants attendent leurs produits, absents de ce poste.
- **Skills** : forge-agents publié puis propagé au poste par `bootstrap.mjs --pull`, rejeu PASS.

Relecture d'intention : sans objet, ce passage exécute les 2 réponses du porteur, et la dérive relevée par RI-20261203-02 portait sur le périmètre que D-266 (a) a tranché.

## 5. Non traité

Aucun sujet « travail de la session » ne reste. Mesuré sur : `todo/TODO.md`, relue à 19:50, périmètre 0.

## 6. Écarts à la lettre

- TF-2242 et TF-2581 ont été joués dans le même bras du banc : leurs effets ne se séparent pas.
- Le banc n'est pas celui du 15/11, introuvable dans une entrée lisible : il est reconstitué sur une passe de la boucle du 14/11, et coûte environ 1,6 million de jetons de contexte, 7 % au-delà du budget fixé au constructeur.
- La recette entière du pilot a été jouée par un agent sur un arbre jetable : 316 recettes vertes, 3 en défaut, déjà rouges avant ou aléatoires.

## 7. Risques

- `oracles/baseline-recettes.json` porte depuis plus de 48 heures les modifications d'une autre session ; `bootstrap.mjs --pull` le déclare en défaut, et les comptes neufs (111 cas pour l'oracle de MEP, 442 pour `oracle-synthese`) n'y sont pas inscrits.
- Le gabarit de restitution n'a que 80 octets de marge sous sa cible, sans contrôle qui l'y retienne.
- S178 avertit sans bloquer, et un nom que la session n'écrit nulle part au ledger reste invisible.

## 8. Prochaines actions

Ordre : la donnée de référence partagée d'abord, puis la marge du gabarit, puis les suites de produits.

| # | Action | Qui | Type | Motif | Si rien n'est fait |
|---|---|---|---|---|---|
| A-1 (neuve) | Inscrire à `oracles/baseline-recettes.json` les comptes neufs, une fois enregistré le travail de l'autre session sur ce fichier | session suivante | auto_ia | garde_fou : fichier modifié par une autre session vivante ; reprise : à l'ouverture suivante | le cliquet des recettes compte en retard |
| A-2 (neuve) | Proposer au registre un cliquet de taille du gabarit de restitution | session suivante | auto_ia | borne_atteinte : passage de plus de 4 heures | le gabarit reprend son poids règle après règle |
| A-3 (neuve) | Traiter TF-3045, déposé dans `input/00-travaux/pilot - TRAVAUX - 20261203a.md` du produit : déclarer les écarts de navigation ou mettre la maquette à jour, et lier la page Consommation | Produit-82, à son prochain run | manuelle_dev | decision : un run chez un produit autonome ne s'ouvre que sur votre demande | la critique de Produit-82 reste en FAIL sur 5 écrans |

Réponse recommandée : 267a

## 9. Traces

- Registre : `todo/TODO.jsonl`, TF-1947, TF-2236, TF-2241, TF-2242, TF-2349, TF-2470, TF-2521, TF-2581, TF-2796, TF-2947, TF-2957, TF-3042, TF-3043, TF-3045 ; `todo/CLASSES.json` 1.81.0 ; `decisions/REGISTRE.jsonl`, D-267.
- Commits publiés : pilot `4b72033f`, `3d5dd0a0`, `c4cf91eb`, `9190fc43`, `305b07d9`, `00c6c67d` ; forge-agents `379cb3d`, `cc6e34d`, `2d36865`, `80b24b6`.
- Lot de travaux : `pilot - TRAVAUX - 20261203a` dans la boîte d'entrée de Produit-82.

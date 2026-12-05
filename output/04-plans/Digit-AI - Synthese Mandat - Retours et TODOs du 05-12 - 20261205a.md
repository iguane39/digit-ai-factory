---
destinataire: humain
---

# Synthèse Mandat — retours et TODOs du 05/12/2026

## 0. Synthèse d'ouverture

Votre demande « Traite tous les TODOs & retours du projet » est exécutée jusqu'à ce qui ne relève plus de la session : 19 lots de retours sont ingérés, 164 sujets triés, 133 clos par cette session avec leur recette rejouée, et le pilot et 7 forges sont publiés. Une commande qui crée ou déploie chez un hébergeur ne part plus sans votre accord écrit, et une décision encore ouverte vous est reposée en entier, avec ses options et le lien vers son fichier. Un déploiement ne part plus d'un arbre de travail partagé, les recettes de forge-tests jouent 7 familles de gestes en navigateur, et la critique de design ne rend plus ses faux échecs de saisie, de colonnes et de bascule de thème. Au pilot, une heure UTC présentée comme heure de Paris est accusée, un numéro de décision déjà pris est refusé par les 2 écrivains du ledger, et un compte rendu Word sort à la marque. Il reste 12 sujets corrigés en partie, chacun avec son reste écrit au registre, et 1 sujet traité par une autre session. Huit décisions vous attendent ci-dessous, dont quatre neuves.

Livré : [Synthèse des retours et TODOs du 05/12](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2005-12%20-%2020261205a.md)

## 1. En-tête d'identification

- **Quoi** : synthèse de votre demande « Traite tous les TODOs & retours du projet » du 05/12/2026, exécutée avec le skill `todo`.
- **Sur quoi** : le pilot `digit-ai-factory` et 8 forges (tests, agents, design, audit, ops, development, seo-geo), poste Dell-XPS-16 ; 2 lots de travaux déposés chez les dépôts marketing et prospection.
- **Quand** : 05/12/2026, de 08:59 à 23:40, heure relevée par `date`.
- **Qui** : Claude Opus 5.5, session pilote ; 24 agents `campagne` (Sonnet 5.5) et 2 `constructeur` (Opus 5.5, pour 8 gestes de test neufs en navigateur et pour des fiches de compétence sourcées sur le web) ; escalade de modèle : aucune.
- **Intention** : vider la boîte et faire avancer tout le registre, en exécutant ce qui ne vous revient pas.
- **Test rétro** : la mesure `etat-file.mjs` rend 0 sujet pour la session ; chaque sujet clos porte sa recette rejouée par la session ; ce qui reste vous est posé ou porte son motif.

## 2. Verdict

- Boîte : 19 lots accueillis et ingérés en 3 passes, `oracle-boite-entree` PASS, 0 défaut à 23:33.
- Tri : 164 sujets triés sous R-58 (la règle des décisions humaines) en 3 passes (138, 22 et 4) ; 3 constats d'agents inscrits en plus ; 8 décisions vous sont posées, 5 sujets portent une fiche de décision.
- Clos : 137 sujets passés en corrigé au registre le 05/12, dont 4 par d'autres sessions du pilot (TF-3056 à TF-3059), et 2 écartés ; `oracle-todo` PASS après chaque écriture.
- Publication : pilot (à 23:09, puis avec cette synthèse), forge-agents, forge-design, forge-tests, forge-audit, forge-ops, forge-development et forge-seo-geo publiés, 0 commit d'avance vérifié par `git rev-list` ; skills propagés au poste, `oracle-skills` PASS.
- Test rétro : non tenu en entier ; `etat-file.mjs` rend 13 à 23:33 (12 sujets en cours avec leur reste, 1 candidat d'une autre session), au lieu de 0.

## 3. Décisions attendues

Ces décisions portent sur le déroulé des runs, la publication de vidéos, la remontée des frictions des produits, les secrets entre postes, le mode boucle du skill qui corrige un prompt, la charte du dépôt marketing, l'envoi de l'héritage chez 3 produits et le partage du code avec les agents tiers ; chacune dit pourquoi elle vous revient selon la règle des décisions humaines du projet, qui vous réserve la dépense, la publication, le geste irréversible, la doctrine, l'arbitrage et ce qui s'écrit chez un produit.

> **D-268 — Le run d'animation de réseau publie-t-il désormais des vidéos sur LinkedIn, maintenant que le skill clip-de-presentation produit des MP4 jugés ?**
>
> - **De quoi s'agit-il** : le run qui anime chaque semaine la présence de Digit-AI sur LinkedIn publie aujourd'hui des textes seulement ; son mode opératoire, `references/RUN-RESEAU.md`, exclut la vidéo au motif qu'aucun outil ne la produit.
> - **Le problème** : depuis le 10/11, `clip-de-presentation` produit des vidéos jugées par `oracle-clip`, et le dépôt marketing porte 28 de ces vidéos. Vous avez demandé le 12/11 de les publier. Cette question, posée en D-221 le 16/11, n'a reçu aucune réponse : D-221 est remplacée par D-268. Artefacts de D-221 : aucun artefact.
> - **Pourquoi vous** : c'est une publication sur un réseau, que la règle des publications de `REGLES-PROJET.md` réserve à votre accord, et une règle du run ; la doctrine qui la régit est `references/RUN-RESEAU.md`, section des exclusions.
> - **Recommandation : (a)** — c'est votre demande du 12/11, et les clips passent déjà leur oracle. Sources consultées : [RUN-RESEAU.md, section des exclusions](references/RUN-RESEAU.md), la doctrine qui tranche, et [Synthèse des retours et TODOs du 16/11](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2016-11%20-%2020261116a.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Rouvrir | un clip jugé PASS entre au run, avec le même accord par semaine que les textes | un lot au pilot | rétablir l'exclusion |
| (b) Vidéo au cas par cas | chaque clip se publie sur un accord nommé, hors du rythme du run | un lot au pilot | rétablir l'exclusion |
| (c) Garder l'exclusion | le motif est réécrit pour dire le choix | une ligne | trancher à tout moment |

> **Sans réponse** : les clips restent hors du run.

> **D-270 — La revue des goulots devient-elle une étape de tout run, et une recommandation sur une décision réversible s'applique-t-elle d'elle-même après un délai sans réponse ?**
>
> - **De quoi s'agit-il** : deux propositions d'un produit sur le déroulé de tout run de la Factory : mesurer à chaque vague où le temps se perd, et appliquer d'office une recommandation réversible restée sans réponse (TF-3002 et TF-2998).
> - **Le problème** : le 01/12, une vague verte n'est partie en recette qu'en fin de run, et 1 h 05 de chemin critique ont attendu des décisions réversibles ; aucune étape ne mesure où le temps se perd.
> - **Pourquoi vous** : une étape nouvelle de tout run et une application sans réponse sont de la doctrine.
> - **Recommandation : (b)** — la revue des goulots se mesure sans rien vous retirer ; l'application d'office touche votre décision. Source consultée : [registre des sujets](todo/TODO.jsonl) (TF-2998 et TF-3002).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Les deux | revue des goulots à chaque vague, à l'ouverture et à la clôture ; recommandation appliquée après le délai sur une décision réversible | une campagne au pilot et au gabarit de produit | retirer l'étape et la règle |
| (b) La revue seule | l'étape entre au run ; les décisions attendent votre réponse | un lot au pilot | retirer l'étape |
| (c) Ni l'une ni l'autre | rien ne change | nul | trancher à tout moment |

> **Sans réponse** : les deux sujets restent candidats.

> **D-272 — Faut-il retenir comme friction à remonter un tour qui compte au moins deux refus du hook de fin de tour, ou un échec d'oracle suivi d'un motif ?**
>
> - **De quoi s'agit-il** : la ligne « rien à remonter » des restitutions des produits, que le hook de fin de tour accepte par `lib-frictions.mjs`.
> - **Le problème** : l'outil écarte par construction les refus du hook et les échecs d'oracle ; le journal du pilot compte 227 frictions, dont 63 refus et 92 échecs d'oracle, et aucune n'est retenue. Un produit a ainsi dit 2 fois « rien à remonter » après un refus bloquant.
> - **Pourquoi vous** : séparer un faux positif d'oracle d'un brouillon corrigé est un arbitrage sur le seuil de 90 % que vous avez fixé en D-172 (b).
> - **Recommandation : (c)** — la session déclare le faux positif, et le hook compare au journal : rien ne se rouvre à l'aveugle. Source consultée : [registre des sujets](todo/TODO.jsonl) (TF-2867).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Retenir, en avertissement | ces tours deviennent des frictions, faux positifs mesurés | un lot au pilot | retirer la règle |
| (b) Ne rien changer | les refus et échecs restent écartés | nul | trancher à tout moment |
| (c) Faux positif déclaré | la restitution porte « faux positif d'oracle : oui ou non », comparé au journal | un lot au pilot | retirer la ligne |

> **Sans réponse** : les refus et échecs d'oracle restent écartés des frictions.

> **D-269 — Les fichiers d'environnement d'un produit suivent-ils d'un poste à l'autre par un coffre fusionné à l'ouverture, au lieu d'une ressaisie sur chaque poste ?**
>
> - **De quoi s'agit-il** : la manière dont les fichiers de secrets d'un produit passent d'un poste de travail à l'autre, par un coffre fusionné à l'ouverture de session plutôt que par une ressaisie, `scripts/fusionner-env.mjs`.
> - **Le problème** : aucun ; je l'ai réservée par erreur ce matin, avant de lire que vous l'aviez tranchée en D-223 (a) le 21/11. La fusion automatique existe depuis le 21/11 ; la règle R-64 la cite désormais.
> - **Pourquoi vous** : revenir ou non sur une doctrine de sécurité que vous avez tranchée est votre arbitrage.
> - **Recommandation : (a)** — c'est votre réponse à D-223. Source consultée : [Synthèse des retours et TODOs du 16/11](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2016-11%20-%2020261116a.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Confirmer D-223 (a) | le numéro se ferme, rien ne change | nul | sans objet |
| (b) Revenir sur D-223 | la fusion automatique se désarme | un lot au pilot | la réarmer |

> **Sans réponse** : rien ne change, le numéro reste ouvert au registre.

> **D-267 — Que fait-on des 3 réglages en essai du mode boucle de L99 dont le banc du 03/12 n'a pas tenu le critère : registre des affirmations, vérification sur le diff et fiche des prémisses ?**
>
> - **De quoi s'agit-il** : 3 réglages en essai depuis le 16/11 du skill qui corrige un prompt en boucle avec des relecteurs aveugles, `prompt-analyzer-l99` : faire prouver chaque affirmation, vérifier sur le seul diff, et poser une fiche des prémisses avant la boucle.
> - **Le problème** : le banc du 03/12 ne tient aucun des 3 critères ; le registre coûte 2,3 fois les jetons du témoin sans gain, la fiche réduit les appels d'exploration de 41,9 % (mesure rapportée par la synthèse du 03/12, non rejouée ici).
> - **Pourquoi vous** : retirer ou garder une règle en essai est un arbitrage sur une mesure faible.
> - **Recommandation : (a)** — le registre ne rapporte rien, la fiche aide. Source consultée : [Synthèse de la seconde passe du 03/12](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2003-12%20seconde%20passe%20-%2020261203b.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Retirer 2 règles, garder la fiche | registre et vérification sur le diff retirés ; la fiche passe au défaut | simple, court | les règles restent dans l'historique |
| (b) Ajuster et rejouer un banc | second banc de 3 à 5 prompts | une soirée de banc sur l'abonnement Claude, sans facturation à l'usage | sans objet |
| (c) Tout laisser en essai | rien ne change | nul | sans objet |

> **Sans réponse** : les 3 réglages restent en essai.

> **D-246 — Confie-t-on au dépôt marketing de Digit-AI la remise de ses jetons de pages HTML sur la charte du socle (Montserrat et Inter, tranchée en D-5), au lieu de Roboto et DM Sans ?**
>
> - **De quoi s'agit-il** : les jetons de couleurs et de polices des pages HTML du dossier de marque, `donnees/marque/tokens.css` du dépôt `digit-ai-marketing`.
> - **Le problème** : ce fichier porte encore Roboto et DM Sans, alors que le socle est passé à Montserrat et Inter le 23/09.
> - **Pourquoi vous** : la correction s'écrit chez un produit, sans mandat d'écriture de la session.
> - **Recommandation : (a)** — le produit garde la main, et le correctif est mécanique. Source consultée : [Synthèse des retours et TODOs du 26-11](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2026-11%20-%2020261127a.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Lot de travaux | la session dépose un lot dans la boîte du produit | 1 lot, aucun commit chez le produit | le produit l'écarte |
| (b) Mandat d'écriture | la session régénère les jetons chez le produit | 1 commit chez le produit | revenir au commit précédent |
| (c) Rien | rien n'est fait | aucun | sans objet |

> **Sans réponse** : les pages du dossier de marque sortent en Roboto et DM Sans.

> **D-258 — Envoie-t-on sur GitHub la recopie de l'héritage du pilot enregistrée dans les 3 produits Produit-78, Produit-83 et digit-ai-prospection ?**
>
> - **De quoi s'agit-il** : la copie à jour des règles, hooks et gabarits du pilot, recopiée chez 3 produits par `recopier-heritage.mjs` et déjà enregistrée dans leur dépôt local, mais pas encore envoyée sur GitHub.
> - **Le problème** : l'envoi chez un produit exige votre accord à chaque envoi ; ces 3 recopies attendent depuis le 01/12.
> - **Pourquoi vous** : publier chez un produit est un geste que la règle des publications de `REGLES-PROJET.md` vous réserve.
> - **Recommandation : (a)** — les recopies sont des copies conformes déjà jugées. Source consultée : [Synthèse du conseiller Fable 5.2](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Conseiller%20Fable%205.2%20contre%20plan%20impose%20-%2020261201b.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Envoyer les 3 | les 3 dépôts reçoivent leur héritage à jour | 3 envois | revenir au commit précédent chez chacun |
| (b) Un par un | vous nommez le produit à chaque envoi | 1 à 3 envois | idem |
| (c) Ne pas envoyer | les recopies restent locales | nul | sans objet |

> **Sans réponse** : les 3 produits gardent un héritage à jour sur ce poste seulement.

> **D-231 — Faut-il confier dès maintenant à Codex et à Antigravity le code borné ?**
>
> - **De quoi s'agit-il** : confier ou non aux agents tiers Codex et Antigravity, en plus de Claude, des tâches de code bornées (un fichier, une recette), selon la matrice de l'étude du 21/11 et par le lanceur `agent-tiers.mjs`.
> - **Le problème** : l'essai du 21/11 donne Claude plus rapide et seul sans défaut grave ; Codex a échoué au premier essai sur des fichiers accentués. Un essai par case est une indication, pas une capacité.
> - **Pourquoi vous** : c'est un arbitrage sur une mesure faible ; les 2 outils tournent déjà sur ce poste.
> - **Recommandation : (b)** — la mesure ne montre aucun gain qui justifie de déplacer le travail. Source consultée : [Étude du plan multi-agents](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Plan%20multi-agents%20Claude%20Codex%20Antigravity%20-%2020261121r.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Confier maintenant | le code borné part à Codex et Antigravity selon la matrice | aucun coût nouveau | revenir à Claude seul |
| (b) Attendre une mesure | Claude garde le code ; un banc de plusieurs tâches par case précède tout transfert | un banc | sans objet |
| (c) Jamais | Claude seul pour le code | nul | trancher à tout moment |

> **Sans réponse** : Claude garde le code borné.


## 4. Traité

Chaque ligne cite la recette que la session a rejouée elle-même avant la clôture ; les mesures des agents sont dites comme telles.

- **Boîte et tri** :
  - 19 lots accueillis et ingérés (matin 9, soir 6, nuit 4) ; dans 4 lots d'un même produit, les noms de 2 à 3 correspondants remplacés avant ingestion, contrôlés par `noms-de-personnes.mjs` ;
  - 3 tris sous R-58 : 149 sujets décidés en lots d'agents, 1 écarté comme doublon, 2 laissés à une décision déjà posée chez leur produit, 9 confiés à un produit, à l'autre poste ou à vous ; 2 lots de travaux déposés chez les dépôts marketing et prospection ;
  - 3 classes créées au référentiel 1.83.0, fondées par TF-3076, TF-3077 et TF-3081.
- **Pilot**, 11 lots fusionnés et rejoués, publié :
  - secrets et gardes (p1a, p1b) : `hook-fichiers-env` 310 PASS en fin de journée (244 avant la campagne), `hook-gestes-distants` 272, `hook-gardes-commande` 122, `ranger-secret` 74 ;
  - restitution, lots, indices, oracles d'écriture (p2a, p2b, p3a) : hook de lexique 43, `oracle-lot-retours` 119, `allouer-indice` 63, script du relecteur 129, `hook-lecons` 94 ;
  - reprise, héritage, boussole (p3b) : `oracle-reprise` 43, `boussole` 60, `recopier-heritage` 30 ;
  - résolution du pilot, avancement, espaces insécables, vue du modèle de données (p4) : `resoudre-pilot` 15/15, `avancement` 8, `compter-insecables` 8, `generer-vues` 17 ;
  - heure UTC accusée par S84, `ledger.py` qui refuse un D-N déjà posé, recherche des fichiers d'environnement sans lecture admise (p5) : `oracle-synthese` 478/478, `ledger.test` 110, `hook-restitution` 86/86 ;
  - sortie gardée par l'outil de lancement (p6) : `processus-par-pid` 11 PASS ;
  - contrat d'héritage monté à 1.87.0 puis 1.88.0, ses 3 recettes rejouées (`hooks-factory` 68/68, `recopier-heritage` 30, `relever-heritage` 57) ;
  - recette entière jouée par la session dans un arbre neuf sur l'état fusionné : 325 oracles sur 328 verts ; le rouge de temps du hook des fiches d'agent repasse seul (7 cas verts), les 2 rouges d'environnement (copie installée de 6 skills, index des livrables) sont levés après la propagation, et la recette qui ne nommait pas son cas rouge le nomme (`d065eabc`).
- **forge-tests** (ft1, ft2) : 7 familles de gestes en navigateur prouvées au banc, la 8e par un test ; recette entière rejouée 2 fois, 13 sections OK, « S-01 TENU » (verdict global de la recette de forge-tests) ; publiée.
- **forge-agents** (fa1 à fa8) :
  - délégation à Codex et Gemini sans nom réel, et une relecture qui n'a rien lu rend FAIL : self-test du skill 61 PASS ;
  - socle des pages : 10 faux positifs retirés, conteneur défilant nommé et police chargée dits, réponse mise en forme hors du contrôle des colonnes trop étroites : banc 1 164 cas sur 1 164 ;
  - compte rendu Word à la marque (`digit-ai-docx` 1.2.0) : self-test PASS ;
  - `ledger.mjs` à parité avec `ledger.py` pour les D-N déjà posés : self-test de la forge 175 PASS ;
  - 3 experts admis et 7 corpus complétés de sources datées ;
  - agrégateur quality-oracles 968 contrôles PASS sur l'état final ; publiée, skills propagés.
- **forge-design** (fd, fd2, fd3, fd4) : SA4 et SA6 (bornes et touches des champs de saisie), DP4 (pieds de colonnes d'un document imprimé), L2 (largeur des colonnes de texte) et l'oracle des bascules de thème ne rendent plus leurs faux échecs, vrais positifs gardés rouges ; la critique tient sous 8 lanceurs (mesure de l'agent : 15 rendus en SKIP sur 24 avant, 0 après) ; recette entière rejouée par la session : « Tout vert — 103 oracles, 225 règles verrouillées » ; publiée.
- **forge-audit** (fau) : recette entière 17 étapes sur 17 vertes ; publiée.
- **forge-ops** (fops) : un déploiement part d'un commit nommé, jamais d'un arbre modifié ; recette entière 951 cas verts ; publiée.
- **forge-development** (fdev) : une pile Docker aux ports, noms ou volumes fixes est refusée ; 887 tests verts ; publiée.
- **forge-seo-geo** : export Search Console sans conversion en dates, `oracle-ecriture` PASS, autotest 31/31 ; publiée.
- **Registre** : 13 clôtures oubliées en journée rattrapées le soir (lots moi, p2b, p4), avec la recette entière du pilot pour preuve ; 27 arbres de travail de campagne retirés, branches gardées.
- Artefacts de D-221 : aucun artefact — sort : sans objet.
- Relecture d'intention : sert (consigne commune des agents, RI-20261205-01, gravité mineure ; fin de tour : sert, RI-20261205-07, gravité mineure, 1 écart de nature choix humain sur les sujets laissés à un produit ou à vous)

## 5. Non traité

Mesuré sur : `etat-file.mjs`, relu à 23:33, périmètre la file du pilot ; reste 13.
- TF-2812 et TF-2813, textes de site et prompts de run — motif : corrigés en partie au lot p2b, reste écrit au registre.
- TF-3019, constats d'audit — motif : 3 constats sur 4 corrigés, le 4e écrit au registre.
- TF-2747, TF-2748 et TF-2749, compétences à créer ou compléter — motif : hors de la borne du lot fa3, la liste écrite au registre.
- TF-3020, agent délégué et jetons rangés — motif : corrigé en partie, reste écrit au registre.
- TF-3034, droits par rôle en navigateur — motif : corrigé en partie au lot ft2, reste écrit au registre.
- TF-3000 et TF-3011 — motif : corrigés en partie, reste écrit au registre.
- TF-3065, vue du modèle de données — motif : le générateur nomme le remède, la source reste au produit.
- TF-3067, largeur de table — motif : polices mesurées et dites, la cause de l'écart de 249 px n'est pas établie.
- TF-3060, outil de remplissage de PDF — motif : une autre session du pilot le traite avec son lot sur les harnais.

## 7. Risques

- Les mêmes noms de correspondants reviennent dans chaque lot d'un même produit (4 lots aujourd'hui) : l'accueil les signale sans les remplacer. Parade : remplacement manuel à chaque accueil ; une table locale hors des dépôts publics, lue à l'accueil, est à inscrire au registre.
- La référence des comptes de recette du pilot n'inscrit pas les 59 hausses vues dans l'arbre neuf. Parade : elle s'inscrit au prochain passage de la recette entière dans l'arbre principal.

## 8. Prochaines actions

| # | Action | Statut | Identifiant | Acteur | Motif | Chemin | Si rien n'est fait |
|---|---|---|---|---|---|---|---|
| A-7 | Reprendre les 12 sujets en cours à partir de leur reste écrit au registre | à lancer | neuve | auto_ia | borne_atteinte : passe du 05/12 close à 23:40 ; programmée, départ : prochaine demande « TODO » | `todo/TODO.jsonl` | les restes attendent la prochaine passe |

## 9. Traces

- Lots : `input/00-retours/` (Produit-12, Produit-82, digit-ai-marketing, du 03 au 05/12).
- Pilot : fusions `68f281c8`, `b6ee0274`, `7c99d6df`, `3d6b99a5`, `5bf4d326`, `7668420a`, `0febe774`, `0a0d49d0`, `df43fed8`, registre `8118acd8` et `ff8b872c`, tous publiés.
- Forges : forge-tests `b2d165d` ; forge-audit `c7344e2` ; forge-ops `ae0da7f` ; forge-development `25b47bd` ; forge-design `23661d5` ; forge-seo-geo `cf58032` ; forge-agents `17a8ca8` ; tous publiés.
- Consignes et rapports d'agents : dossier temporaire de la session, `campagne/` et `agent-<lot>/`.

Réponse recommandée : 268a, 270b, 272c, 269a, 267a, 246a, 258a, 231b

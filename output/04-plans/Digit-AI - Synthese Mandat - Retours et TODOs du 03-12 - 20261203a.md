---
destinataire: humain
---

# Synthèse Mandat — retours et TODOs du 03/12/2026

## 0. Synthèse d'ouverture

Les 3 lots arrivés depuis hier soir sont au registre, et 5 sujets sont corrigés et publiés. Une connexion Azure, Google Cloud, AWS, Kubernetes ou GitHub en ligne de commande ne peut plus changer le compte de tout le poste : la session vous demande d'abord si elle vaut pour ce projet ou pour tout le poste. La critique d'un écran refuse désormais une entrée de navigation qui n'est pas un lien, ou que la maquette n'a pas. Les agents de la flotte ne reçoivent plus la consigne d'écrire au journal du run, que leur contrat leur interdit. Les produits .NET ont enfin leurs tests joués par l'audit de tests, et une recette qui ne se rejoue pas sur la même base est attrapée. Deux questions vous reviennent. D-265 : un ordre écrit de mise en production vaut-il GO quand le dossier de mise en production n'existe pas ? D-266 : je poursuis sur les 11 sujets restants, que le relecteur d'intention juge dus ?

Livré : [Synthèse des retours et TODOs du 03/12](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2003-12%20-%2020261203a.md)

## 1. En-tête d'identification

Exécution de votre demande « Traite les retours et TODOs » du 03/12/2026. Dépôts touchés : le pilot `digit-ai-factory`, `digit-ai-forge-design`, `digit-ai-forge-agents` et `digit-ai-forge-tests`. Période : 03/12/2026 de 11:47 à 15:05, heure de Paris. Session pilote Claude Opus 5.5, avec 5 agents de campagne (Sonnet 5.5), dont un arrêté de lui-même sur un travail déjà tenu par une autre session, et 1 relecteur d'intention (Haiku 5.5).

Intention : vider la boîte des retours et faire avancer le registre, en exécutant tout ce qui ne vous revient pas.

Test rétro : la boîte est vide ; chaque sujet traité est corrigé avec une recette rejouée par la session, ou posé en décision quand il touche à la doctrine du GO ; chaque sujet laissé porte son motif ; les 4 dépôts touchés sont publiés.

## 2. Verdict

3 lots accueillis et ingérés, juge de forme PASS sur les 3 ; 5 sujets clos en corrigé (TF-3043, TF-3044, TF-2620, TF-2222, TF-2438), recettes rejouées par la session ; TF-3042 posé en D-265, le périmètre restant en D-266 ; sujets « travail de la session » ramenés de 16 à 11, dont 2 clos par une autre session ; `oracle-todo` PASS après chaque écriture, `oracle-boite-entree` PASS ; 4 dépôts publiés, 0 commit d'avance mesuré par `git rev-list`.

## 3. Décisions attendues

> **D-265 — Un ordre écrit du porteur de mettre en production, sans dossier de MEP, vaut-il GO pour l'infrastructure vide, le dossier minimal (retour arrière, sauvegarde, websec) s'assemblant avant toute donnée client ?**
>
> - **De quoi s'agit-il** : un retour de Produit-82 sur l'étape de mise en production. Le 02/12, vous avez écrit chez ce produit « Déploie le même serveur sur un environnement de prod » alors que son dossier de mise en production n'existait pas. La session a traité l'ordre comme un GO, consigné l'écart dans le journal du produit et déployé une infrastructure vide, sans jouer les 24 contrôles de l'étape.
> - **Le problème** : la doctrine de l'étape place votre GO sur le dossier de mise en production, et ne dit ni si un ordre direct en tient lieu, ni ce qui doit être assemblé avant le premier geste.
> - **Pourquoi vous** : le GO de production reste un geste humain, et la règle à écrire est de la doctrine.
> - **Recommandation : (a)** — votre ordre écrit est déjà une décision humaine ; le risque tient aux données client, que le contrôle proposé arrête. Source consultée : le lot `input/00-retours/Produit-82 - RETOURS - 20261202e.md` et `ETAPE-MEP.md`, relus le 03/12/2026.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) *(recommandée)* L'ordre écrit vaut GO pour l'infrastructure vide | Règle écrite à l'étape MEP ; le dossier minimal (retour arrière, sauvegarde, websec) s'assemble avant toute donnée client ; un contrôle refuse une donnée client en production tant qu'il manque | Simple × court | Possible : la règle se retire, le contrôle se désarme |
| (b) Un ordre écrit ne vaut jamais GO | La session assemble d'abord le dossier, puis vous pose le GO sur lui, même pour une infrastructure vide | Simple × court | Possible |
| (c) Ne rien écrire | Chaque session tranche au cas par cas, comme le 02/12 | Nul | Sans objet |

> **Sans réponse** : (c), ne rien écrire.

> **D-266 — Poursuit-on ce passage sur les 11 sujets « travail de la session » restants et sur le contrôle de fidélité de Produit-82, que la relecture d'intention juge dus ?**
>
> - **De quoi s'agit-il** : le relecteur qui compare ce passage à votre demande « Traite les retours et TODOs » juge, après une passe de correction, que les 11 sujets laissés au bloc 5 et le contrôle de fidélité des 6 écrans de Produit-82 (action A-4) auraient dû être traités dans ce tour.
> - **Le problème** : le tour dure déjà plus de 3 heures ; 4 de ces sujets forment un seul chantier, 2 attendent une lenteur qui ne s'est pas reproduite, 2 se jouent chez des produits.
> - **Pourquoi vous** : c'est un arbitrage de périmètre sur votre demande.
> - **Recommandation : (a)** — la plupart des 11 ont un geste possible ; une copie servie de Produit-82 a déjà été montée aujourd'hui par l'autre session. Source consultée : relectures RI-20261203-01 et RI-20261203-02 du 03/12/2026.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) *(recommandée)* Poursuivre maintenant | La session reprend les 11 sujets, en commençant par le chantier de L99 (le skill qui passe un prompt au crible en boucle), et joue A-4 sur une copie servie de Produit-82 | Complexe × long, plusieurs heures d'agents | Sans objet |
| (b) Au prochain passage | Les 11 sujets restent à leur place, repris par le prochain « Traite les retours et TODOs » | Nul aujourd'hui | Sans objet |
| (c) Accepter ce périmètre | Les motifs du bloc 5 valent réponse ; A-4 reste au produit | Nul | Possible |

> **Sans réponse** : (b), au prochain passage.

Décisions encore ouvertes, rappelées :
- D-231 (21/11), confier dès maintenant à Codex et à Antigravity le code borné : sans réponse.
- D-246 (26/11), confier au dépôt marketing la remise de ses jetons : sans réponse.
- D-258 (01/12), envoyer sur GitHub la recopie de l'héritage du pilot dans 3 produits : sans réponse.

## 4. Traité

- **Boîte des retours** : 3 lots accueillis et ingérés, 2 de Produit-82 (TF-3042, TF-3043) et 1 de Produit-90 (TF-3044). Les 3 identifiants techniques signalés à l'ingestion sont des noms de variables publics des fournisseurs : rien à protéger.
- **TF-3044, connexion d'un CLI à session globale**, décidé par votre consigne reçue chez Produit-90 : « Remonte ce principe à la Factory, générique aux différentes connexions, type Azure, GCP.... en laissant le choix à l'utilisateur quand il demande ce type de connexion. »
  - `references/INTEGRATIONS-FOURNISSEURS.md` porte la table de 5 CLI et de leur variable de configuration, et la question fermée : (a) local au projet, (b) tout le poste.
  - Le hook `oracles/hook-connexion-cli.mjs` arrête 10 commandes de connexion tant que la portée n'est pas tranchée ; les lectures passent. Les produits l'héritent par le contrat d'héritage 1.85.0.
  - Rejoué par la session : recette 112 PASS sur 112 ; `az login --tenant` refusé avec la question, `az account show` laissé passer. Pilot `947bb44f`.
- **TF-3043, navigation servie comparée à la maquette** (forge-design `2c7d083`, `219677f`) :
  - le juge neuf `oracle-navigation-servie` refuse une entrée qui n'est pas un lien vers une page (NS1) et une entrée servie absente de la maquette (NS3) ; `run-oracles-design` le joue ;
  - rejoué par la session : fixture rouge FAIL avec 5 écarts, verte PASS ; sur la même paire, le juge de fidélité rendait PASS ;
  - inscrit au registre de quality-oracles (forge-agents `bd02789`), dont le self-test était tombé à 1 échec sans cette inscription : PASS, 929 contrôles.
- **TF-2620, consigne d'écriture au journal du run** (forge-agents `92db511`, pilot `134b907d`) : le compilateur des définitions d'agent accepte `ledger: rapport`, et les 7 agents de la flotte le déclarent. Rejoué : 7 définitions recompilées sur 7 sans la phrase, recette de la flotte 42 PASS sur 42.
- **TF-2222, tests d'un back .NET** (forge-tests `ffa5454`) : l'audit de tests joue `dotnet test`, nomme un test rouge et rend SKIP quand `dotnet` manque. 30 tests neufs ; cas réels joués sur dotnet 10.0.404.
- **TF-2438, recette qui ne se rejoue pas** (forge-tests `cbe4915`) : le pan `rejeu` joue 2 fois sur la même base la recette qu'un produit déclare ; le cas du 10/11 est reproduit en fixture et rend FAIL. 23 tests neufs ; la convention des recettes du pilot cite ce pan.
  - Rejoué par la session pour TF-2222 et TF-2438 : les 4 suites touchées, exit 0, 1 cas réel sauté.
- **Classes de défaut** : `navigation-servie-non-comparee-a-la-maquette` et `connexion-cli-a-portee-poste-sans-choix`, référentiel 1.80.0.
- **Coordination** : TF-3040 et TF-3041, décidés par votre « A9 & A10 », sont tenus par une autre session du pilot, après partage du travail par message ; elle les a clos au registre (commit `53714cad`).

Relecture d'intention : dérive, après 1 passe de correction. La première relecture (RI-20261203-01) relevait 14 sujets sans traitement : 3 de plus sont corrigés depuis. La seconde (RI-20261203-02) juge encore que les 11 restants auraient dû être traités, et que la session pouvait jouer elle-même l'action A-4 sur une copie servie du produit. Je vous le pose en D-266 plutôt que de prolonger un tour de plus de 3 heures.

## 5. Non traité

Les 11 sujets « travail de la session » restants, chacun avec son motif. Mesuré sur : `todo/TODO.md`, relue à 15:02, périmètre 11.
- TF-2947 et TF-2957 — motif : correction partielle publiée le 01/12 ; ils attendent une nouvelle occurrence de leur lenteur pour en nommer la cause, et elle ne s'est pas reproduite ici (réservation de D-265 en quelques secondes).
- TF-2581, TF-2242, TF-2236 et TF-2241 — motif : ils forment un seul chantier du mode boucle de L99, à reprendre d'un tenant.
- TF-2470 et TF-2796 — motif : ils se jouent chez des produits, Produit-02 et le Drive des produits, sans mandat d'écriture déclaré ce jour.
- TF-2521 — motif : sa source est dans quality-oracles, qu'une autre session modifiait pendant ce passage.
- TF-2349 et TF-1947 — motif : chantiers de doctrine en cours, sans geste nouveau possible sans eux.

## 6. Écarts à la lettre

- TF-3041 : avant de voir que l'autre session le tenait, j'ai passé le sujet en « attente produit » et déposé un lot de travaux chez Produit-82 par l'outil prévu pour cela. Le lot a été retiré une minute après, sans commit chez le produit, et le registre rectifié.
- La recette entière du pilot n'a pas rendu de verdict pour TF-3044 : l'agent l'a lancée 2 fois, interrompue sans résultat. Les recettes ciblées des fichiers touchés et de leurs consommateurs sont vertes, hors 4 rouges déjà présents sur le commit d'avant.
- Le lot de Produit-90 est sorti de l'accueil sous le nom « Produit-90 » : le nom du produit restait accolé au pseudonyme du client. La porte des noms l'a arrêté au commit ; je l'ai renommé, puis j'ai consigné sa nouvelle empreinte au registre.

## 7. Risques

- Le registre des décisions sur disque, déjà indexé à l'ouverture de la session, portait D-258 avec les noms réels de 2 produits. Ces produits ne sont pas déclarés de l'écosystème, et le pilot est public. J'ai rétabli la version enregistrée avant le commit ; l'outil qui a réécrit la ligne n'est pas identifié.
- Le hook de connexion ne peut pas vérifier que le marqueur « poste » suit une vraie réponse de votre part : il le dit dans ce qu'il ne juge pas.
- La recette entière de forge-tests est rouge avant comme après ce passage, pour 2 causes antérieures : 3 bloquants au banc vert, et des fichiers de fixture réécrits par la recette.

## 8. Prochaines actions

Ordre : le risque de publication d'abord, puis les preuves manquantes de corrections publiées, puis les compléments.

| # | Action | Qui | Type | Motif | Si rien n'est fait |
|---|---|---|---|---|---|
| A-1 (neuve) | Chercher l'outil qui a remis des noms réels dans `decisions/REGISTRE.jsonl` et celui qui a gardé un nom de produit à l'accueil, et les proposer au registre | session suivante | auto_ia | borne_atteinte : passage de plus de 3 heures, causes non cherchées | un prochain commit peut publier un nom réel |
| A-2 (neuve) | Jouer la recette entière du pilot, environ 109 minutes, et inscrire la recette du hook de connexion à `oracles/baseline-recettes.json` | session suivante | auto_ia | garde_fou : la recette réécrit `oracles/baseline-recettes.json`, qui porte des modifications non enregistrées d'une autre session vivante ; 2 passages dans un arbre séparé interrompus sans verdict ; reprise : à l'ouverture de la session suivante, arbre séparé | une régression ailleurs dans le pilot resterait invisible |
| A-3 (neuve) | Proposer au registre les 2 causes de la recette rouge de forge-tests | session suivante | auto_ia | borne_atteinte | la recette de forge-tests reste rouge et ne prouve plus rien |
| A-4 (neuve) | Rejouer `--fidele-a` sur les 6 écrans de la composition de Produit-82 | Produit-82, à son prochain run | manuelle_dev | decision : un run chez un produit autonome ne s'ouvre que sur votre demande | le juge neuf ne protège Produit-82 qu'à sa prochaine critique |

Réponse recommandée : 265a, 266a

## 9. Traces

- Lots : `input/00-retours/Produit-82 - RETOURS - 20261202e.md`, `input/00-retours/Produit-82 - RETOURS - 20261203a.md`, `input/00-retours/Produit-90 - RETOURS - 20261203a.md`.
- Registre : `todo/TODO.jsonl`, TF-2222, TF-2438, TF-2620, TF-3041 à TF-3044 ; `todo/CLASSES.json` 1.80.0 ; `decisions/REGISTRE.jsonl`, D-265.
- Commits publiés : pilot `947bb44f`, `f72bb528`, `3a92b79d`, `134b907d` et celui de cette synthèse ; forge-design `2c7d083`, `219677f` ; forge-agents `92db511`, `bd02789` ; forge-tests `ffa5454`, `cbe4915`.
- Relectures d'intention : RI-20261203-01 et sa suite.

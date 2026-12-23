---
role: diagnostic de la Factory et de ses 13 forges, rendu en SWOT croisé avec la liste de ses actions opérationnelles, ses mesures et le tableau « 100 fois » par usage
destinataire: humain
lecteur: porteur de la Factory, qui choisit les actions à lancer et leur ordre
sources_de_verite: [todo/TODO.jsonl, decisions/REGISTRE.jsonl, transcriptions des 2 profils du poste, journal du canal stable du poste, documentation de Claude Code lue le 23/12/2026, relevés du mandat rangés dans le fichier voisin .mesures.json]
verifie_le: 2026-12-23
---

# SWOT Actions de la Factory — diagnostic — 20261223e

Écrit pour le porteur de la Factory, qui a demandé le 22/12/2026 « une analyse approfondie de la Factory et ses forges », rendue en « SWOT Actions », pour la rendre « 100x plus rapide et 100x meilleure qualité dans ses usages au quotidien ». Le diagnostic mesure d'abord, puis il croise et propose. Il ne met en œuvre aucune action de sa liste.

Les identifiants se lisent ainsi. `S1`, `W1`, `O1` et `T1` numérotent une force, une faiblesse, une opportunité et une menace. `SO.1`, `WO.1`, `ST.1` et `WT.1` numérotent une stratégie, nommée par les 2 familles qu'elle croise. `ACT-01` désigne une action de la section 3, et `M-01` une mesure du tableau de la section 7. `TF-1552` désigne un sujet du registre du pilot (`todo/TODO.jsonl`), `D-291` une décision posée au porteur, et `R-58` une règle de `REGLES-PROJET.md`.

Ce document permet de choisir les actions à lancer et leur ordre. Il sert 3 usages. Choisir les actions demande la section 3, ses scores et ses dépendances. Suivre le « 100 fois » demande les sections 4 et 7, et le fichier voisin `.mesures.json` pour rejouer la base. Instruire le mécanisme d'auto-amélioration demande la stratégie WO.1 de la section 2, et la section 6.

## 1. Décisions ouvertes par ce diagnostic

Vous choisissez parmi 25 actions classées par valeur ; je recommande ACT-01, ACT-02 et ACT-04, puis la revue de soi, ACT-15 et ACT-17. Le « 100 fois » n'est atteint nulle part : le facteur estimé va de 1 à 20. Une décision posée attend 82 minutes en médiane, 9,5 fois un tour (M-23) ; la Factory propose peu d'elle-même : 2,2 % des sujets (source : M-29).

## 2. Matrice SWOT croisée

La matrice se lit en croisant une colonne, un facteur interne, avec une ligne, un facteur externe. Chaque entrée cite entre parenthèses les mesures de la section 7 qui la fondent. Chaque stratégie cite les entrées qu'elle croise, de part et d'autre du signe « × ». La matrice montre 7 entrées au plus par famille : S8, S9, W8 à W12, O7 et T8, que des stratégies citent aussi, sont en section 9. Exemple : WO.1 croise les faiblesses W1 et W8 avec l'opportunité O1.

| Facteurs internes → · Facteurs externes ↓ | **Forces (S)**<br>S1 — Un sujet du registre est corrigé en 1 jour médian (M-31). <br>S2 — La boucle crée 17 sujets par jour et en corrige 16 (M-27). <br>S3 — Chaque fin de tour passe un contrôle exécuté (M-06, M-46). <br>S4 — 15 mécanismes d'observation de soi existent déjà (M-37). <br>S5 — Les 14 dépôts se publient ensemble en version stable (M-20, M-45). <br>S6 — Chaque agent laisse une fiche d'exécution mesurée (M-22). <br>S7 — 43 produits instrumentés alimentent la Factory en faits (M-47). | **Faiblesses (W)**<br>W1 — La Factory propose peu d'elle-même : 2,2 % des sujets (M-29, M-30, M-36, M-37). <br>W2 — Un tour sur 3 est refusé en fin de tour (M-05, M-06). <br>W3 — Une demande sur 4 est reprise par le porteur (M-24, M-25). <br>W4 — Une décision attend 82 minutes, 9,5 tours ; le message suivant, 9,8 minutes (M-03, M-04, M-23). <br>W5 — Un sujet créé sur 4 est une récidive (M-32, M-33). <br>W6 — La preuve se tait : recette hébergée rouge, forges sans preuve datée (M-42, M-43). <br>W7 — 3 capteurs sur 6 tombent ou sautent une grosse transcription (M-44). |
|---|---|---|
| **Opportunités (O)**<br>O1 — Claude Code lance une tâche par cadence, appel distant ou événement (M-48). <br>O2 — `claude plugin eval` mesure un skill contre une base sans lui (M-49). <br>O3 — 2e relecture par un autre modèle : 56,7 % des erreurs retrouvées, contre 42,7 % (M-50). <br>O4 — Une cible chiffrée rend un script 13,6 fois plus rapide, contre 5,2 (M-51). <br>O5 — Un canal pousse un résultat de recette hébergée dans une session (M-58). <br>O6 — Une session locale se poursuit depuis le téléphone ou le navigateur (M-61). | **Stratégies S-O**<br>SO.1 — Planifier chaque semaine les mécanismes d'observation qui existent déjà (S4 × O1). <br>SO.2 — Mesurer chaque skill livré contre une base sans lui (S3 × O2). <br>SO.3 — Écrire toute demande d'optimisation avec sa base mesurée et sa cible chiffrée (S6 × O4). <br>SO.4 — Faire relire par un second modèle les livrables remis au porteur (S9 × O3). <br>SO.5 — Router chaque tour vers le modèle le moins lent qui tient la qualité (S6 × O7). | **Stratégies W-O**<br>WO.1 — Tenir chaque semaine une revue de soi planifiée, qui inscrit ses candidats et prépare ses propositions aux produits (W1, W8, W10, W11, W12 × O1, O3). <br>WO.2 — Rendre chaque décision répondable à distance, et appliquer à l'échéance celles qui sont réversibles (W4 × O6). <br>WO.3 — Faire remonter à la session tout échec de preuve, hébergée ou de forge (W6 × O5). <br>WO.4 — Faire relire tout oracle neuf par un second modèle, puis le jouer sur le parc réel (W5 × O3). |
| **Menaces (T)**<br>T1 — Le quota d'abonnement est partagé par tout ce qui tourne (M-53). <br>T2 — 13,4 % des skills tiers portent un défaut critique (M-52). <br>T3 — Tâches planifiées et canaux sont en aperçu, donc changeants (M-48, M-58). <br>T4 — Une transcription de session atteint 1 551 Mo (M-44). <br>T5 — Un utilisateur final refuse un livrable que les oracles acceptent (M-57). <br>T6 — Un modèle ou un agent tiers cesse d'être servi (M-54, M-55). <br>T7 — L'accès d'un client refuse la voie automatique (M-56). | **Stratégies S-T**<br>ST.1 — Borner par un budget relevé tout ce qui tourne sans le porteur (S6 × T1). <br>ST.2 — Juger tout skill tiers par les oracles avant de l'admettre (S3 × T2). <br>ST.3 — Écrire chaque tâche planifiée comme un script du pilot, rejouable à la main (S5 × T3). | **Stratégies W-T**<br>WT.1 — Réduire les refus de fin de tour, que le quota fait payer 2 fois (W2 × T1). <br>WT.2 — Lire les transcriptions en flux dans chaque capteur (W7 × T4). <br>WT.3 — Faire entrer la parole de l'utilisateur final dans les retours (W3 × T5). <br>WT.4 — Étendre la veille planifiée au droit et à la sécurité (W1 × T8). |

La faiblesse que vous avez déclarée est W1, et la mesure la confirme en la précisant. Sur 30 jours, 11 sujets sur 501 viennent d'un mécanisme par lequel la Factory s'observe, contre 339 d'un retour de produit (M-28, M-29). Encore ces 11 sujets sont-ils nés d'une demande : l'œil critique et la veille attendent que vous les lanciez. Le neuf est rare, 19 sujets sur 501, et près de la moitié du neuf vient d'une de vos demandes (M-30). La mesure nuance un point : les mécanismes existent, 15 sont relevés, mais aucun ne se déclenche seul pour écrire un sujet (M-37).

La stratégie WO.1 décrit le mécanisme par lequel la Factory trouve elle-même ses améliorations, ses nouvelles fonctionnalités et celles des produits. Ses 5 éléments :

- Son déclencheur est une cadence, chaque lundi, portée par une tâche planifiée du poste. Deux événements le lancent aussi : une version stable publiée, et un seuil franchi, comme 3 échecs de suite de la recette hébergée ou une revue due. Une demande du porteur ne le déclenche jamais.
- Il lit le registre (origines, récidives, âge des sujets ouverts), les preuves datées des 14 dépôts, les capteurs d'usage et de refus, les fiches d'agents, les journaux des produits et les échéances de revue. Il lit aussi les gestes que les produits répètent à la main, la documentation et le journal des versions de Claude Code.
- Il rend des candidats au registre, chacun avec sa mesure, et un lot de propositions par produit concerné, à remettre. Parmi eux, des fonctionnalités nouvelles par forge, tirées de ces gestes répétés et des fonctions que la plateforme vient d'ouvrir. Il rend aussi les fiches des dépôts régénérées et un relevé daté.
- Sa mesure de succès est la part des sujets nés de lui, 2,2 % au départ (source : M-29), et la part de ses candidats que vous retenez. Sa revue se tient à 30 jours ; seuil proposé pour le reconduire : 1 candidat retenu sur 2.
- Son garde-fou : il propose et n'applique rien. Tout candidat attend une décision, et dépense, publication, irréversible, doctrine, arbitrage et produit restent au porteur (R-58). Il tourne sous un plafond de jetons, que vous fixez en décidant ACT-17.

WO.2 ne contredit pas ce garde-fou. Appliquer une décision à son échéance est la règle R-68, que vous avez décidée le 06/12/2026 (source : `REGLES-PROJET.md`) ; elle ne vaut que pour une décision déclarée réversible quand elle est posée.

Faiblesses et menaces sans stratégie :

- W9 — acceptée, sans action : sa cause n'est pas mesurée, le constat entre au registre à part.
- T6 — acceptée, sans action : le lanceur du Trio travaille sans le membre absent, et le référentiel des modèles date chaque retrait.
- T7 — acceptée, sans action : la porte appartient au client, et le garde-fou est consigné au retour du produit.

## 3. Liste des actions opérationnelles

Chaque ligne est une action, classée par valeur décroissante. La colonne « Score » applique valeur = gain × preuve ÷ effort ; une action déjà au registre garde le score de son sujet, que le registre a tronqué à 6 pour TF-3310. La colonne « Registre » dit `neuve` pour une action inscrite en candidat par ce diagnostic, ou le sujet qui la porte déjà. La marque « auto-amélioration » signale les 7 actions du mécanisme de WO.1. L'ordre par valeur n'est pas l'ordre de lancement, donné sous le tableau. Aucune action n'est lancée : vous choisissez. Exemple : ACT-01 répare 3 capteurs ; son score vaut 4 × 5 ÷ 1, soit 20, et elle s'exécute sous mandat.

| Identifiant | Action | Type | Cible | Stratégie et mesures | Gain attendu | Effort | Score | Qui décide | Dépendances et preuve de fin | Registre |
|---|---|---|---|---|---|---|---|---|---|---|
| ACT-01 | Lire en flux les transcriptions dans `relever-flotte.mjs`, `relever-contexte-sessions.mjs` et `mesurer-refus-fin-de-tour.mjs`, et nommer tout fichier sauté | correction | pilot | WT.2 ; M-44 | capteurs au relevé complet : de 3 sur 6 à 6 sur 6, facteur 2, mesuré | simple × court | gain 4 × preuve 5 ÷ effort 1 = 20 | s'exécute sous mandat | aucune ; les 3 scripts rendent exit 0 sur une transcription de plus de 512 Mo, recette à l'appui | neuve |
| ACT-02 | Faire relever par `oracles/hook-ouverture.mjs` le dernier verdict de la recette hébergée, et proposer un candidat après 3 échecs de suite | amélioration | pilot | WO.3 ; M-42 | échecs hébergés suivis d'un sujet : de 0 sur 215 à 1 candidat sous 24 heures, estimé | simple × court | gain 4 × preuve 5 ÷ effort 1 = 20 | s'exécute sous mandat | `gh` connecté ; un candidat naît d'un échec simulé dans la recette du hook | neuve |
| ACT-03 | Reconduire chaque semaine l'œil critique, skill `oeil-critique`, après la série de 4 exécutions close le 16/12/2026 | amélioration | pilot | WO.1, auto-amélioration ; M-40 | exécutions : de 1 à 4 par 30 jours, facteur 4, estimé ; gardien : part de ses sujets écartés | simple × court | gain 4 × preuve 4 ÷ effort 1 = 16 | le porteur : dépense, coût d'une exécution non relevé | ACT-17 pour la cadence, sinon un lancement à la main ; 4 repères datés à 7 jours d'écart | neuve |
| ACT-04 | Tenir les 2 revues dues de `references/PARALLELISME-CLAUDE-CODE.md` et `references/JETON-ABONNEMENT.md`, sur la documentation lue le jour même | correction | pilot | SO.1 ; M-39, M-48 | revues de référentiel dues : de 2 à 0, mesuré | simple × court | gain 3 × preuve 5 ÷ effort 1 = 15 | s'exécute sous mandat | aucune ; `verifie_le` au jour de la revue dans les 2 fichiers | neuve |
| ACT-05 | Relever par produit, avec `scripts/mesurer-refus-fin-de-tour.mjs`, les refus sans écriture restés après D-291 (b), et nommer les héritages en retard | correction | pilot | WT.1 ; M-06, M-64 | refus sans écriture : de 19,8 par semaine à 0, mesuré au départ ; gardien : reprises par demande (M-24) | simple × court | gain 3 × preuve 4 ÷ effort 1 = 12 | s'exécute sous mandat | ACT-01 ; 0 refus sans écriture sur 7 jours au relevé | neuve |
| ACT-06 | Jouer chaque nuit `scripts/publier-version-stable.mjs --essai` par une tâche planifiée du poste, et n'appeler le porteur que sur porte verte | optimisation | pilot | ST.3 ; M-20 | porte suivie en session : de 197 minutes à 10, facteur 20, estimé ; gardien : échecs au cliquet de la porte | simple × court | gain 3 × preuve 4 ÷ effort 1 = 12 | le porteur : arbitrage | aucune ; 7 essais nocturnes datés au journal du canal stable | neuve |
| ACT-07 | Faire relever par `bootstrap.mjs` les outils qu'une forge attend et que le poste n'a pas, et le dire à l'ouverture | amélioration | pilot et 4 forges | WO.3 ; M-69 | outils absents dits à l'ouverture : de 0 sur 5 à 5 sur 5, mesuré | simple × court | gain 3 × preuve 4 ÷ effort 1 = 12 | s'exécute sous mandat | aucune ; l'ouverture nomme `jq`, `semgrep`, `zap`, `osv-scanner` et `conftest` | neuve |
| ACT-08 | Rejouer chaque semaine, par un script du pilot, la preuve propre des 13 forges, et déposer un verdict daté par dépôt | nouvelle fonctionnalité | pilot et 13 forges | WO.3 ; M-43 | forges à preuve de moins de 7 jours : de 1 sur 13 à 13 sur 13, mesuré | moyen × moyen | gain 4 × preuve 5 ÷ effort 2 = 10 | s'exécute sous mandat | ACT-17 pour la cadence ; 13 verdicts datés au relevé | neuve |
| ACT-09 | Verser au pilot le relevé des usages de ce diagnostic en capteur `scripts/relever-usages.mjs`, avec la durée jusqu'au résultat accepté et sa recette | nouvelle fonctionnalité | pilot | SO.3, auto-amélioration ; M-02, M-03, M-05 | usages mesurés par un capteur versionné : de 0 à 12, mesuré | moyen × court | gain 4 × preuve 5 ÷ effort 2 = 10 | s'exécute sous mandat | le fichier voisin `.mesures.json` ; le capteur rend les 12 usages sur 30 jours et la durée de la demande au résultat accepté, recette verte | neuve |
| ACT-10 | Écrire dans `references/RUN-MANDAT.md` qu'une demande d'optimisation porte sa base mesurée, sa cible chiffrée et son gardien de qualité | amélioration | pilot | SO.3 ; M-51, M-59 | gain obtenu par une demande : de 5,2 fois à 13,6, facteur 2,6, mesuré sur 1 essai | simple × court | gain 3 × preuve 3 ÷ effort 1 = 9 | le porteur : doctrine | TF-3328 ; la règle écrite, et 1 mandat d'optimisation qui la suit | neuve |
| ACT-11 | Faire proposer `--reversible` par `scripts/reserver-decision.mjs` pour toute décision dont le retour arrière est écrit « possible » | optimisation | pilot | WO.2 ; M-23 | décisions appliquées à l'échéance : de 0 sur 73 à 1 sur 4, estimé ; gardien : décisions appliquées puis renversées | simple × court | gain 3 × preuve 3 ÷ effort 1 = 9 | s'exécute sous mandat | aucune ; 1 décision appliquée à son échéance au registre des décisions | neuve |
| ACT-12 | Jouer `oracle-scan-agentdef.mjs` sur les skills tiers déjà essayés, dans `digit-ai-forge-agents-security`, puis instruire l'armement de R-33 ter | amélioration | digit-ai-forge-agents-security | ST.2 ; M-52 | skills tiers scannés avant admission : départ non mesuré, visée 1 verdict par skill essayé | simple × court | gain 3 × preuve 3 ÷ effort 1 = 9 | le porteur : doctrine | aucune ; un relevé des verdicts, puis une décision posée sur l'armement | neuve |
| ACT-13 | Ramener au vert `.github/workflows/recette-pilot.yml`, ou réduire la recette hébergée à ce qu'un hôte hébergé peut jouer | correction | pilot | WO.3 ; M-42 | succès de la recette hébergée : de 0 sur 215 à 9 sur 10, estimé | complexe × moyen | gain 5 × preuve 5 ÷ effort 3 = 8,3 | s'exécute sous mandat | aucune ; 10 succès de suite à `gh run list` | neuve |
| ACT-14 | Faire jouer par `write-an-oracle` tout oracle neuf sur le parc réel, relu par un second modèle, avant sa publication | amélioration | digit-ai-forge-agents | WO.4 ; M-32, M-33 | sujets « oracle-faux-positif » : de 192 à 96 par 90 jours, facteur 2, estimé | moyen × moyen | gain 4 × preuve 4 ÷ effort 2 = 8 | s'exécute sous mandat | ACT-21 pour la relecture ; la recette du skill refuse un oracle sans relevé de parc | neuve |
| ACT-15 | Créer `scripts/revue-de-soi.mjs` au pilot : il joue les capteurs, lit registre, preuves et échéances, et rend les candidats de la semaine | nouvelle fonctionnalité | pilot | WO.1, auto-amélioration ; M-29, M-37 | sujets nés sans demande : de 11 à 40 par 30 jours, facteur 3,6, estimé ; gardien : part de ces candidats écartés | moyen × moyen | gain 5 × preuve 3 ÷ effort 2 = 7,5 | étude d'opportunité | ACT-01, ACT-09 ; une recette à double sens et un premier relevé daté | neuve |
| ACT-16 | Régénérer par script les 14 fiches de `fiches/` depuis les comptes réels des dépôts, et dater chacune | correction | pilot | WO.1 ; M-43 | fiches à jour : de 1 sur 14 à 14 sur 14, mesuré | simple × moyen | gain 3 × preuve 5 ÷ effort 2 = 7,5 | s'exécute sous mandat | aucune ; 14 fiches datées du jour, comptes égaux à ceux du dépôt | neuve |
| ACT-17 | Planifier chaque lundi la revue de soi par une tâche planifiée du poste, sous un budget de jetons relevé au journal des coûts | nouvelle fonctionnalité | pilot | SO.1, ST.1, ST.3, auto-amélioration ; M-38, M-48, M-53 | exécutions sans demande : de 0 à 4 par 30 jours, estimé | moyen × court | gain 4 × preuve 3 ÷ effort 2 = 6 | le porteur : dépense | ACT-04, ACT-15 ; 2 exécutions datées et leur coût au journal des coûts | neuve |
| ACT-18 | Préparer chaque semaine, sous `output/06-travaux-confies/`, le lot des propositions aux produits nées de la revue de soi | nouvelle fonctionnalité | les produits | WO.1, auto-amélioration ; M-36 | sujets adressés à un produit et clos : de 6 sur 49 à 1 sur 2, estimé | moyen × moyen | gain 4 × preuve 3 ÷ effort 2 = 6 | le porteur : produit | ACT-15 ; un lot daté, son accusé de réception au journal du produit, puis l'effet mesuré chez lui | neuve |
| ACT-19 | Lire chaque semaine le journal des versions de Claude Code, le droit et la sécurité, et inscrire les faits datés sous `veille/` | amélioration | pilot | WT.4, SO.1, auto-amélioration ; M-41, M-63 | âge du dernier fait de veille : de 64 jours à 7, facteur 9, estimé | simple × moyen | gain 3 × preuve 4 ÷ effort 2 = 6 | le porteur : dépense | ACT-17 ; 4 dépôts datés sous `veille/` en 30 jours | neuve |
| ACT-20 | Ajouter au gabarit du lot de retours une rubrique qui cite mot pour mot le jugement de l'utilisateur final | amélioration | pilot | WT.3 ; M-57 | lots portant la parole d'un utilisateur final : départ non mesuré, visée 1 rubrique par lot | simple × court | gain 3 × preuve 2 ÷ effort 1 = 6 | étude d'opportunité | aucune ; le contrôle de remise d'un lot juge la rubrique | neuve |
| ACT-21 | Construire dans `delegue-a-codex-et-gemini` le banc à défauts plantés, et mesurer ce qu'un second modèle trouve de plus | amélioration | digit-ai-forge-agents | SO.4 ; M-50 | erreurs retrouvées : de 42,7 % à 56,7 % selon la prépublication, à mesurer ici | complexe × moyen | gain 5 × preuve 4 ÷ effort 3 = 6 | déjà décidé au registre | aucune ; un banc versionné et sa première mesure | TF-3310 |
| ACT-22 | Essayer Remote Control sur une session du pilot, pour répondre à une décision depuis le téléphone | nouvelle fonctionnalité | pilot | WO.2 ; M-23, M-61 | latence d'une décision : de 82 minutes à 41, facteur 2, estimé ; gardien : décisions renversées | moyen × court | gain 3 × preuve 2 ÷ effort 2 = 3 | étude d'opportunité | aucune ; 5 décisions répondues à distance, latence relevée | neuve |
| ACT-23 | Essayer `claude plugin eval` sur 1 skill de `digit-ai-forge-agents`, contre une base sans ce skill | nouvelle fonctionnalité | digit-ai-forge-agents | SO.2 ; M-49 | skills dont l'effet est mesuré : de 0 sur 40 à 1 sur 40, mesuré | moyen × court | gain 3 × preuve 2 ÷ effort 2 = 3 | étude d'opportunité | aucune ; un rapport d'évaluation daté, base comprise | neuve |
| ACT-24 | Essayer chez 1 produit volontaire le routage des tours mécaniques vers Sonnet 5.5, et mesurer durée, refus et reprises | optimisation | les produits | SO.5 ; M-11, M-26, M-62 | durée d'un tour de construction : départ 10,6 minutes, facteur à mesurer par l'essai ; gardien : refus et reprises | moyen × court | gain 3 × preuve 2 ÷ effort 2 = 3 | étude d'opportunité | ACT-09 ; durée et refus comparés sur 2 semaines | neuve |
| ACT-25 | Reprendre sous `oracles/banc-restitutions/` la boucle de proposition d'octobre, sur les refus extraits des 2 postes | amélioration | pilot | WO.1, WT.1, auto-amélioration ; M-05, M-65 | banc : de 27 refus à plus de 349, mesuré ; premier essai sans gagnant | complexe × moyen | gain 4 × preuve 2 ÷ effort 3 = 2,7 | le porteur : dépense, environ 64 exécutions de modèle | la réponse à la décision du 17/10/2026 ; une mesure sur plus de 100 cas tenus à l'écart | TF-1552 |

Ordre de lancement conseillé, en 3 vagues, selon les dépendances :

1. Réparer la mesure et la preuve, sous mandat : ACT-01, ACT-02, ACT-04, ACT-07, ACT-11, ACT-13 et ACT-16 ; puis ACT-05, qui attend ACT-01, et ACT-09.
2. Donner à la Factory son mécanisme : l'étude d'opportunité de ACT-15, puis votre décision sur ACT-17, qui ouvre ACT-03, ACT-08, ACT-18 et ACT-19. ACT-25 attend votre réponse à la décision du 17/10/2026.
3. Trancher la doctrine et essayer ce qui reste à prouver : ACT-06, ACT-10, ACT-12, ACT-14, ACT-20, ACT-21, ACT-22, ACT-23 et ACT-24.

Le mécanisme arrive en vague 2, et non en tête du tableau, parce que son score compte l'effort et la preuve : il est neuf, donc moins prouvé qu'une réparation.

Une action déjà décidée reste hors de la liste : le projet de référentiel ISTO 3.2, qui capture l'usage du résultat à la réception d'une demande. Vous l'avez décidé le 23/12/2026 par D-320 (a), et il vise les reprises de W3.

## 4. Tableau « 100 fois », usage par usage

Le tableau garde votre cible telle quelle : la durée et le taux de défaut de chaque usage, divisés par 100. Il dit 3 choses. La cible n'est tenue sur aucun usage. Les actions n'accélèrent pas le calcul d'un tour : elles retirent de l'attente, des refus et des angles morts. Enfin le tour n'est qu'une moitié du cycle : après un tour médian de 8,6 minutes, la session attend son message suivant 9,8 minutes (M-03, M-04). Une décision posée attend 82 minutes (M-23). Approcher le « 100 fois » sur la vitesse demande donc de calculer plus vite et de décider moins souvent, à l'échéance.

Le tableau se lit ligne par ligne : le départ mesuré sur 30 jours, la cible, le facteur attendu des actions de la section 3, puis le verdict. Un facteur « estimé » est une hypothèse ; un facteur « mesuré » vient d'une décision déjà prise, que l'action nommée prolonge. La vitesse est la durée médiane d'un tour, de la demande à la fin de la réponse. La qualité est la part des tours refusés au moins une fois par le contrôle de fin de tour : ce contrôle juge la forme d'une restitution, et le fond se lit aux reprises (M-24, M-25). « Hors d'atteinte » se lit « hors d'atteinte par les actions de cette liste ». Exemple : « Publier une version stable » part de 197 minutes de porte, pour une cible de 118 secondes ; ACT-06 donne un facteur estimé de 20, d'où « approchée, facteur 20 ».

| Usage | Occurrences sur 30 jours | Départ | Cible « 100 fois » | Facteur attendu des actions | Verdict | Où part le temps |
|---|---|---|---|---|---|---|
| Ouvrir une session | 293 sessions (M-01) | Vitesse : 1,4 s de hooks d'ouverture (M-08)<br>Qualité : non mesuré, capteur manquant : le verdict du hook d'ouverture n'est pas journalisé par session | Vitesse : 0,014 s<br>Qualité : sans objet | Vitesse : 1, estimé<br>Qualité : — | Vitesse : hors d'atteinte<br>Qualité : non mesurable, capteur à créer | 69 548 jetons relus à la première réponse (M-09) ; aucune action ne vise l'ouverture, qui n'est pas un goulot |
| Poser une question courte | 150 tours (M-12) | Vitesse : 0,6 min<br>Qualité : 26,0 % de tours refusés | Vitesse : 0,4 s<br>Qualité : 0,26 % | Vitesse : 1, estimé<br>Qualité : 2,2, mesuré depuis le 17/12 par D-291 (b), que ACT-05 prolonge (M-64) | Vitesse : hors d'atteinte<br>Qualité : approchée, facteur 2,2 | attente de l'humain ensuite : 2,3 min ; ACT-05 vise les refus restants |
| Obtenir une réponse longue sans écriture | 103 tours (M-13) | Vitesse : 1,1 min<br>Qualité : 22,3 % de tours refusés | Vitesse : 0,7 s<br>Qualité : 0,22 % | Vitesse : 1, estimé<br>Qualité : 2,2, mesuré depuis le 17/12 par D-291 (b), que ACT-05 prolonge (M-64) | Vitesse : hors d'atteinte<br>Qualité : approchée, facteur 2,2 | 95 % du tour dans les outils ; ACT-05 vise les refus restants |
| Construire chez un produit | 612 tours (M-11) | Vitesse : 10,6 min<br>Qualité : 33,3 % de tours refusés | Vitesse : 6,4 s<br>Qualité : 0,33 % | Vitesse : 1, estimé, avant l'essai de ACT-24<br>Qualité : 1, estimé | Vitesse : hors d'atteinte<br>Qualité : hors d'atteinte | outils 55 % du tour ; attente de l'humain ensuite : 13,4 min, 1,3 fois le tour |
| Faire évoluer la Factory au pilot | 99 tours (M-14) | Vitesse : 30,3 min<br>Qualité : 19,2 % de tours refusés | Vitesse : 18 s<br>Qualité : 0,19 % | Vitesse : 1, estimé<br>Qualité : 1, estimé | Vitesse : hors d'atteinte<br>Qualité : hors d'atteinte | outils 61 % du tour ; attente de l'humain ensuite : 16,4 min |
| Lancer une campagne d'agents | 57 tours, 736 agents (M-15, M-22) | Vitesse : 114 min<br>Qualité : 35,1 % de tours refusés | Vitesse : 68 s<br>Qualité : 0,35 % | Vitesse : 1, estimé<br>Qualité : 1, estimé | Vitesse : hors d'atteinte<br>Qualité : hors d'atteinte | un agent dure 21,7 min en médiane ; attente de l'humain ensuite : 37,5 min |
| Faire réécrire un prompt | 21 tours (M-16) | Vitesse : 31,2 min<br>Qualité : 23,8 % de tours refusés | Vitesse : 19 s<br>Qualité : 0,24 % | Vitesse : 1, estimé<br>Qualité : 1, estimé | Vitesse : hors d'atteinte<br>Qualité : hors d'atteinte | 81 % du tour hors des outils : la relecture aveugle par agents |
| Faire produire une étude ou un document | 12 tours (M-17) | Vitesse : 27,5 min<br>Qualité : 16,7 % de tours refusés | Vitesse : 17 s<br>Qualité : 0,17 % | Vitesse : 1, estimé<br>Qualité : 1, estimé | Vitesse : hors d'atteinte<br>Qualité : hors d'atteinte | attente de l'humain ensuite : 6,6 min |
| Traiter les retours et le registre | 10 tours, 412 lots (M-18, M-35) | Vitesse : 237,9 min<br>Qualité : 70,0 % de tours refusés | Vitesse : 143 s<br>Qualité : 0,70 % | Vitesse : 1, estimé<br>Qualité : 1, estimé | Vitesse : hors d'atteinte<br>Qualité : hors d'atteinte | 285 appels d'outil par tour en médiane ; ACT-15 prépare le tri avant la session |
| Publier une version stable | 4 publications, 11 passages de porte (M-20) | Vitesse : 197 min de porte<br>Qualité : 63,6 % de passages rouges | Vitesse : 118 s<br>Qualité : 0,64 % | Vitesse : 20, estimé (ACT-06)<br>Qualité : 3, estimé (ACT-06) | Vitesse : approchée, facteur 20<br>Qualité : approchée, facteur 3 | la porte joue la recette entière du pilot ; ACT-06 la sort de la session |
| Trier une veille | 8 tours (M-19) | Vitesse : 8,0 min<br>Qualité : 37,5 % de tours refusés | Vitesse : 4,8 s<br>Qualité : 0,38 % | Vitesse : 1, estimé<br>Qualité : 1, estimé | Vitesse : hors d'atteinte<br>Qualité : hors d'atteinte | le tri attend une demande : dernier dépôt de veille vieux de 64 jours (M-41) |
| Trancher une décision posée | 214 messages du porteur, 73 décisions au pilot (M-66, M-23) | Vitesse : 82 min de latence<br>Qualité : non mesuré, capteur manquant : les décisions renversées après application ne sont pas comptées | Vitesse : 49 s<br>Qualité : sans objet | Vitesse : 2, estimé (ACT-11, ACT-22)<br>Qualité : — | Vitesse : approchée, facteur 2<br>Qualité : non mesurable, capteur à créer | l'attente de l'humain entre 2 tours vaut 9,8 min en médiane (M-04) |

## 5. Grille des 14 dépôts

La grille applique les mêmes colonnes à chaque dépôt. Une preuve se lit, elle ne se rejoue pas : « non rejouée depuis » donne la date du dernier verdict lisible, et « aucune preuve datée » dit qu'aucune trace n'en porte. Les comptes de sujets viennent du registre, les commits de `git rev-list --count`, le 23/12/2026. Exemple : `digit-ai-forge-design` compte 48 commits en 30 jours, et sa dernière preuve lisible date du 12/10/2026.

| Dépôt | Rôle déclaré | Dernière preuve exécutée | Commits sur 30 et 90 jours | Sujets ouverts | Récidives sur 90 jours | Ce qui ne tourne pas sur ce poste |
|---|---|---|---|---|---|---|
| digit-ai-factory (pilot) | orchestrateur des forges (fiche du 19/08/2026) | porte de version stable du 18/12/2026 : 1 échec admis au cliquet, 2 recettes instables ; recette hébergée en échec le 22/12/2026 | 554 et 2 000 | 112 | 264 | 2 capteurs sur une transcription de plus de 512 Mo ; un capteur coupé à 60 s à l'ouverture (TF-3255) |
| digit-ai-forge-conception | transformer un entrant flou en exigences vérifiables | non rejouée depuis le 19/08/2026 (fiche) | 8 et 37 | 2 | 6 | rien de relevé |
| digit-ai-forge-design | design d'applications web, de sites et d'applications mobiles | non rejouée depuis le 12/10/2026 (rapport « PASS, exit 0 ») | 48 et 150 | 2 | 54 | rien de relevé |
| digit-ai-forge-development | construire un produit sous double gate, code et design | non rejouée depuis le 05/12/2026 (recette hébergée `double-gate`, succès) | 5 et 28 | 0 | 8 | `mypy` absent du chemin, lancé par `uv run` |
| digit-ai-forge-tests | audit des tests d'un produit | non rejouée depuis le 19/08/2026 (fiche) | 35 et 129 | 3 | 35 | `semgrep` absent ; 70 fichiers non suivis depuis le 15/10/2026 |
| digit-ai-forge-agents | fabrique d'agents, atelier des oracles et des experts | recette de `quality-oracles` jouée par ce diagnostic le 23/12/2026 : PASS, 1 066 contrôles | 318 et 670 | 34 | 155 | `jq` absent : 4 gates de file échoueraient à l'ouverture d'un ticket |
| digit-ai-forge-seo-geo | référencement classique et par les moteurs génératifs | non rejouée depuis le 19/08/2026 (fiche) | 23 et 31 | 1 | 1 | rien de relevé |
| digit-ai-forge-organization | conventions : elle propose, le pilot décide | non rejouée depuis le 17/08/2026 (verdicts voisins des documents) | 0 et 14 | 0 | 2 | rien de relevé |
| digit-ai-forge-audit | audit et remédiation d'un produit | recette hébergée `auditcore-ci` : succès le 18/12/2026, 19 succès sur 20 | 23 et 80 | 3 | 24 | `conftest` absent, joué par Docker |
| digit-ai-forge-ops | outiller la mise en production, sans décider | non rejouée depuis le 19/08/2026 (fiche) ; dernier verdict de document le 16/12/2026 | 7 et 49 | 1 | 6 | rien de relevé |
| digit-ai-forge-data | lignage, qualité et restitution des données | non rejouée depuis le 19/08/2026 (fiche) | 1 et 10 | 1 | 0 | 2 contrôles en attente de `pyarrow` ou d'une image Postgres |
| digit-ai-forge-agents-security | contrôle des agents et de leurs appels d'outils | non rejouée depuis le 19/08/2026 (fiche) | 1 et 11 | 0 | 1 | rien de relevé |
| digit-ai-forge-observability | veille de l'écosystème entre les runs | non rejouée depuis le 19/08/2026 (fiche) ; dernier relevé de récidives le 21/12/2026 | 0 et 2 | 2 | 1 | aucun planificateur interne, selon son `README.md` |
| digit-ai-forge-websec | sécurité du produit web livré | non rejouée depuis le 19/08/2026 (fiche) | 3 et 33 | 2 | 10 | `zap` et `osv-scanner` absents |

La grille montre 2 dépôts qui portent l'activité, le pilot et la forge d'agents : 872 commits sur 1 026 en 30 jours (source : la grille ci-dessus). Elle montre aussi que la porte de version stable installe les 14 dépôts sans rejouer la recette d'aucune forge (M-45). Une forge peut donc changer et entrer dans une version sans verdict daté. Les défauts propres aux forges sont repris par ACT-07, ACT-08, ACT-14 et ACT-16 ; les autres actions visent le pilot, qui porte 112 des 152 sujets ouverts.

## 6. Boucle d'amélioration et mécanismes existants

Cette section décrit la boucle telle qu'elle tourne, puis les mécanismes par lesquels la Factory s'observe déjà, puis ce qui leur manque. Les 2 tableaux se lisent ligne par ligne. Exemple pour le premier : 339 des 501 sujets des 30 derniers jours viennent d'un retour de produit, soit 67,7 % (source : M-28).

La boucle est rapide et elle regarde derrière elle. Un sujet est corrigé en 1 jour médian, et 474 l'ont été en 30 jours (M-27, M-31). Mais 67,7 % des sujets de ces 30 jours viennent d'un retour de produit, et 26,5 % répètent une classe déjà connue (source : M-28, M-32). La classe la plus fréquente est « oracle-faux-positif » : un contrôle de la Factory qui refuse à tort (M-33).

| Origine des sujets | Depuis l'origine | Du 23/11 au 23/12/2026 |
|---|---|---|
| Retour d'un produit | 1 522, soit 59,9 % | 339, soit 67,7 % |
| Constat d'un agent ou d'une campagne | 472, soit 18,6 % | 62, soit 12,4 % |
| Constat d'une session du pilot | 220, soit 8,7 % | 42, soit 8,4 % |
| Demande du porteur | 195, soit 7,7 % | 26, soit 5,2 % |
| Veille | 56, soit 2,2 % | 5, soit 1,0 % |
| Audit | 31, soit 1,2 % | 3, soit 0,6 % |
| Œil critique | 24, soit 0,9 % | 6, soit 1,2 % |
| Observabilité | 2, soit 0,1 % | 0 |
| Non classé | 18, soit 0,7 % | 18, soit 3,6 % |

Ce classement lit les champs `demandeur` et `source` par motifs : il est approché. Les retours consignés chez les produits et jamais mis en lot ne sont pas mesurés. Le capteur manque : 177 retours sur 3 013 portent le champ qui les relie à leur lot (source : M-68).

Les mécanismes existent, et aucun ne ferme la boucle seul. Le tableau donne, pour chacun, ce qui le déclenche, ce qu'il rend et sa dernière exécution. Exemple : la revue hebdomadaire part d'un rappel à l'ouverture, rend un dossier de décisions, et n'a plus été tenue depuis le 02/11/2026.

| Mécanisme | Déclencheur | Rendu | Dernière exécution | Écrit seul au registre |
|---|---|---|---|---|
| Œil critique (skill `oeil-critique`) | demande du porteur | une liste de modifications, des pistes inscrites par la session | 16/12/2026 | non : 24 sujets nés par la session |
| Vérifications du lundi (`.github/workflows/verifications-lundi.yml`) | cadence, le lundi | un rapport hébergé, une alerte | 21/12/2026 | non |
| Revue hebdomadaire (`todo/revue-hebdo.mjs`) | rappel à l'ouverture | un dossier de décisions | 02/11/2026 | non |
| Revues datées (`todo/revues-datees.mjs`) | échéance relevée à l'ouverture | un rappel « revue due » | 4 revues dues | non |
| Récidives (`todo/generer-recidives.mjs`) | ouverture, 7 jours | une vue et un relevé | 21/12/2026 | non |
| Test du lecteur (`scripts/relecture-intention.mjs`) | fin de tour | un verdict au journal | 23/12/2026 | non |
| Frictions (`oracles/lib-frictions.mjs`) | fin de tour | un journal de frictions | 23/12/2026 | non |
| Leçons (`oracles/hook-lecons.mjs`) | avant un outil | un rappel dans la session | 23/12/2026 | non |
| Indicateurs d'agents (`scripts/indicateurs-agents.mjs`) | ouverture | une page, une ligne d'alerte | 22/12/2026 | non |
| Relevé de flotte (`scripts/relever-flotte.mjs`) | fin de campagne | un journal de flotte | 15/12/2026 | non |
| Veille (`veille/MODE-VEILLE.md`, skill `tri-de-sujets`) | demande du porteur | un dossier, des candidats | 20/10/2026 | non : 56 sujets nés par la session |
| Premier coup juste (`scripts/premier-coup-juste.mjs`) | aucun, revue prévue le 19/01/2027 | un taux par mois | sur commande | non |
| Revue des goulots (`scripts/revue-goulots.mjs`) | réservation d'une décision | une liste de goulots | sur commande | non |
| Refus de fin de tour (`scripts/mesurer-refus-fin-de-tour.mjs`) | sur commande | un relevé | sur commande | non |
| Boucle de proposition (`oracles/banc-restitutions/`) | campagne décidée | des variantes mesurées | 17/10/2026 | non : en attente (TF-1552) |

Ce qui manque entre ces mécanismes et la capacité que vous décrivez tient en 6 points.

1. Aucun déclencheur sans demande n'aboutit à un sujet. 10 mécanismes partent d'un événement ou d'une cadence, et aucun n'écrit au registre ; les 2 qui font naître des sujets attendent votre demande (M-37).
2. Rien ne relie les relevés. Chaque capteur rend sa sortie, et aucune étape ne les lit ensemble pour en tirer une proposition.
3. Les capteurs ne mesurent pas l'usage, et 3 sur 6 tombent ou se taisent sur une grosse transcription (M-44). La base de ce diagnostic a dû être relevée par un script du mandat.
4. Le dehors n'est lu que sur demande. Le dernier dépôt de veille a 64 jours, et 2 revues de référentiels de plateforme sont dues depuis novembre (M-39, M-41).
5. Une boucle de proposition a été éprouvée en octobre sur la consigne de fin de tour : 4 propositions, aucune au-dessus de la consigne en place. Sa suite attend une réponse depuis le 17/10/2026 (M-65).
6. Rien ne cherche les fonctionnalités nouvelles. Les sujets de nature « opportunité » sont 19 sur 501 en 30 jours, et aucun mécanisme ne lit les gestes que les produits répètent à la main (M-30).

Vers les produits, la Factory pousse 3 choses sans qu'ils le demandent. L'héritage se remet à niveau à l'ouverture d'une session chez le produit. Les travaux confiés se déposent par lot : 49 sujets sur 2 540 s'adressent à un produit, et 6 sont clos (source : M-36). Le passage d'ISTO 3.0 sur le parc, le 22/12/2026, a trouvé 51 corrections sur 12 produits ; elles se transmettent par un prompt que le porteur colle chez chaque produit, selon D-313 (a). Aucune de ces 3 voies ne part d'une cadence.

## 7. Tableau des mesures

Chaque mesure porte sa valeur, son unité, sa date et sa source. « Relevé du mandat » désigne un script de ce diagnostic, rangé avec ses sorties dans le fichier voisin `.mesures.json` ; les mesures tirées des transcriptions ne valent que pour ce poste. Exemple : M-04 vaut 9,8 minutes d'attente médiane, relevées le 23/12/2026 sur 723 attentes.

| Identifiant | Mesure | Valeur | Unité | Date | Source |
|---|---|---|---|---|---|
| M-01 | Sessions ouvertes avec au moins un message humain | 293 | sessions sur 30 jours | 23/12/2026 | relevé du mandat `m-usages`, transcriptions des 2 profils du poste |
| M-02 | Tours humains | 1 075, médiane 39 par jour actif | tours sur 30 jours | 23/12/2026 | relevé du mandat `m-usages` |
| M-03 | Durée d'un tour | médiane 8,6 ; 9e décile 86,7 | minutes | 23/12/2026 | relevé du mandat `m-usages` |
| M-04 | Attente de l'humain entre 2 tours d'une session | médiane 9,8 ; 9e décile 116,9 | minutes | 23/12/2026 | relevé du mandat `m-usages` corrigé, 723 attentes de moins de 12 heures |
| M-05 | Tours refusés au moins une fois en fin de tour | 30,1 (324 sur 1 075) | % | 23/12/2026 | relevé du mandat `m-usages` |
| M-06 | Refus de fin de tour | 349, soit 14,2 % de 2 458 fins de tour jugées ; règles S1 331, S4 320 | refus sur 30,3 jours | 23/12/2026 | `node scripts/mesurer-refus-fin-de-tour.mjs --depuis 2026-11-23` |
| M-07 | Part d'un tour passée dans les outils, puis dans les hooks | 48,6 puis 2,6 | % | 23/12/2026 | relevé du mandat `m-usages` |
| M-08 | Hooks d'ouverture d'une session | médiane 1,4 ; 9e décile 24,3 ; maximum 73,1 | secondes | 23/12/2026 | relevé du mandat `m-usages`, 190 sessions |
| M-09 | Contexte relu à la première réponse | médiane 69 548 | jetons | 23/12/2026 | relevé du mandat `m-usages`, 291 sessions |
| M-10 | Hook de fin de tour | médiane 5,3 ; 9e décile 28,3 | secondes | 23/12/2026 | relevé du mandat `m-usages`, 2 743 exécutions |
| M-11 | Usage « construire chez un produit » | 612 tours ; médiane 10,6 min ; 33,3 % refusés ; attente ensuite 13,4 min | tours sur 30 jours | 23/12/2026 | relevé du mandat `m-usages` |
| M-12 | Usage « question courte » | 150 tours ; médiane 0,6 min ; 26,0 % refusés | tours sur 30 jours | 23/12/2026 | relevé du mandat `m-usages` |
| M-13 | Usage « réponse longue sans écriture » | 103 tours ; médiane 1,1 min ; 22,3 % refusés | tours sur 30 jours | 23/12/2026 | relevé du mandat `m-usages` |
| M-14 | Usage « faire évoluer la Factory au pilot » | 99 tours ; médiane 30,3 min ; 19,2 % refusés | tours sur 30 jours | 23/12/2026 | relevé du mandat `m-usages` |
| M-15 | Usage « campagne d'agents », 3 agents ou plus | 57 tours ; médiane 114 min ; 35,1 % refusés | tours sur 30 jours | 23/12/2026 | relevé du mandat `m-usages` |
| M-16 | Usage « réécrire un prompt » | 21 tours ; médiane 31,2 min ; 23,8 % refusés | tours sur 30 jours | 23/12/2026 | relevé du mandat `m-usages` |
| M-17 | Usage « étude ou document au pilot » | 12 tours ; médiane 27,5 min ; 16,7 % refusés | tours sur 30 jours | 23/12/2026 | relevé du mandat `m-usages` |
| M-18 | Usage « traiter les retours et le registre » | 10 tours ; médiane 237,9 min ; 70,0 % refusés | tours sur 30 jours | 23/12/2026 | relevé du mandat `m-usages` |
| M-19 | Usage « trier une veille » | 8 tours ; médiane 8,0 min ; 37,5 % refusés | tours sur 30 jours | 23/12/2026 | relevé du mandat `m-usages` |
| M-20 | Version stable | 4 publications, 7 portes rouges ; porte du 18/12 : 11 810 s | passages sur 30 jours | 23/12/2026 | journal et rapport de publication du canal stable du poste |
| M-21 | Runs ouverts chez les produits | 15 dans 3 produits, dernier le 01/12/2026 ; 140 depuis l'origine | runs sur 30 jours | 23/12/2026 | relevé du mandat `m-parc`, 29 journaux de produit |
| M-22 | Agents lancés | 736 fiches ; durée médiane 1 299 s | agents sur 30 jours | 23/12/2026 | `node scripts/indicateurs-agents.mjs --jours 30` |
| M-23 | Décisions tranchées au pilot | 73 ; latence médiane 82 min ; 0 appliquée à l'échéance | décisions sur 30 jours | 23/12/2026 | `node scripts/revue-goulots.mjs . --depuis 2026-11-23T00:00:00Z` |
| M-24 | Reprises par demande | 28,3 (43 sur 152) | % du 08/12 au 16/12 | 16/12/2026 | repère de l'œil critique, `todo/oeil-critique-Dell-XPS-16.json` |
| M-25 | Premier coup juste de décembre | 72,7 (22 remis, 6 repris) ; borne basse 50,0 | % | 23/12/2026 | `node scripts/premier-coup-juste.mjs` |
| M-26 | Réponses servies par Opus 5.5, puis à l'effort « high » | 95,8 puis 95,8 | % de 99 288 réponses | 23/12/2026 | relevé du mandat `m-usages` |
| M-27 | Sujets du registre | 2 540 ; 501 créés et 474 corrigés en 30 jours | sujets | 23/12/2026 | relevé du mandat `m-registre` sur `todo/TODO.jsonl` |
| M-28 | Sujets nés d'un retour de produit | 59,9 depuis l'origine ; 67,7 sur 30 jours (339 sur 501) | %, classement approché | 23/12/2026 | relevé du mandat `m-registre` |
| M-29 | Sujets nés de l'œil critique, de la veille ou de l'observabilité | 3,2 depuis l'origine (82) ; 2,2 sur 30 jours (11 sur 501) | %, classement approché | 23/12/2026 | relevé du mandat `m-registre` |
| M-30 | Sujets de nature « opportunité » | 101 sur 2 540 ; 19 sur 501 en 30 jours ; 49 sur 101 demandés par le porteur | sujets | 23/12/2026 | relevé du mandat `m-registre` |
| M-31 | Délai de la création à la correction | médiane 1 ; 9e décile 13 | jours | 23/12/2026 | relevé du mandat `m-registre`, 2 341 sujets corrigés |
| M-32 | Récidives parmi les créations | 26,5 sur 30 jours (133 sur 501) ; 33,2 depuis l'origine | % | 23/12/2026 | relevé du mandat `m-registre` |
| M-33 | Classe la plus fréquente sur 90 jours | « oracle-faux-positif », 192 | sujets | 23/12/2026 | relevé du mandat `m-registre` |
| M-34 | Sujets ouverts | 152 ; âge médian 35,5 jours ; 112 visent le pilot | sujets | 23/12/2026 | relevé du mandat `m-registre` |
| M-35 | Lots de retours ingérés | 412 en 30 jours ; 13 au sas d'arrivée, le plus ancien du 28/09/2026 | lots | 23/12/2026 | `todo/TODO.jsonl`, `input/00-retours/_arrivee/` |
| M-36 | Sujets adressés à un produit | 49 sur 2 540 ; 6 clos | sujets | 23/12/2026 | champ `destinataire_produit` de `todo/TODO.jsonl` |
| M-37 | Mécanismes d'observation relevés | 15 ; 0 se déclenche sans demande et écrit seul au registre | mécanismes | 23/12/2026 | relevé d'agent sur le code du pilot, 5 dates recomptées |
| M-38 | Tâches planifiées qui lancent la Factory | 0 sur 297 au poste ; 1 cadence hébergée, le lundi | tâches | 23/12/2026 | `schtasks /query`, `.github/workflows/verifications-lundi.yml` |
| M-39 | Revues dues et non tenues | revue hebdomadaire depuis le 02/11/2026, soit 51 jours ; 4 revues de sujets ; 2 revues de référentiels | revues | 23/12/2026 | `todo/observabilite/revues-hebdo.jsonl`, relevé d'ouverture, en-têtes des 2 référentiels |
| M-40 | Œil critique | dernière exécution le 16/12/2026 ; 24 sujets nés de lui ; 1 tour en 30 jours | exécutions | 23/12/2026 | repère du poste, relevé du mandat `m-registre` |
| M-41 | Âge du dernier dépôt de veille | 64 | jours | 23/12/2026 | `git log -1 --format=%cs -- veille/`, dépôt du 20/10/2026 |
| M-42 | Recette hébergée du pilot | 0 succès sur 400 exécutions du 29/10 au 22/12/2026 ; 215 échecs sur 215 en 30 jours | exécutions | 23/12/2026 | `gh run list --workflow recette-pilot.yml --limit 400` |
| M-43 | Forges à preuve propre de moins de 7 jours | 1 sur 13 à l'ouverture, par sa recette hébergée ; 13 fiches sur 14 datées du 19/08/2026 | forges | 23/12/2026 | grille de la section 5 |
| M-44 | Capteurs nommés par le mandat | 6 ; 2 tombent, 1 saute le fichier en silence ; plus grosse transcription : 1 551 Mo | capteurs | 23/12/2026 | sorties d'erreur de 2 scripts, code du troisième |
| M-45 | Porte de version stable | 2 étapes, installabilité puis recette du pilot ; 0 recette de forge rejouée | étapes | 23/12/2026 | en-tête de `scripts/publier-version-stable.mjs` |
| M-46 | Contrôles du pilot | 103 fichiers d'oracle, 233 recettes, 35 commandes de hook | fichiers | 23/12/2026 | `git ls-files`, `.claude/settings.json` |
| M-47 | Parc des produits | 43 instrumentés ; 14 journaux actifs ; 4 292 événements ; 812 retours consignés | produits sur 30 jours | 23/12/2026 | relevé du mandat `m-parc` |
| M-48 | Tâches planifiées de Claude Code | 3 déclencheurs : cadence, API, événement GitHub ; aperçu de recherche ; 100 exécutions planifiées par heure | déclencheurs | 23/12/2026 | `https://code.claude.com/docs/en/routines.md`, lue le 23/12/2026 |
| M-49 | Évaluation de plugin | `claude plugin eval` compare à une base sans plugin | commande | 23/12/2026 | `https://code.claude.com/docs/en/plugin-evals.md`, lue le 23/12/2026 |
| M-50 | Erreurs plantées retrouvées par 2 relectures | 56,7 avec une relecture du même modèle et une d'un autre ; 42,7 avec 2 relectures du même modèle | % | 22/12/2026 | étude « Leviers de progrès du Trio » 20261222c, ligne 97 (prépublication arXiv 2610.01471) |
| M-51 | Gain d'un script selon la demande | 13,6 avec une cible chiffrée ; 5,2 sans | facteur | 22/12/2026 | note « Essai du prompt ambitieux » 20261222j, lignes 15 et 16 |
| M-52 | Skills tiers à défaut critique | 13,4 (534 sur 3 984) | % | 05/02/2026 | Snyk, cité par l'étude des packs de skills tiers du 19/10/2026, ligne 130 |
| M-53 | Quota d'abonnement | fenêtre de 5 heures et plafond hebdomadaire, partagés ; les tâches planifiées y puisent | quota | 23/12/2026 | étude du jeton d'abonnement du 19/10/2026, ligne 114 ; page des tâches planifiées lue le 23/12/2026 |
| M-54 | Agent tiers refusé | Gemini CLI, code de retour 1 en 3 s | essai | 21/11/2026 | étude « Essais de Codex et Gemini » 20261121e, ligne 22 |
| M-55 | Modèle retiré | `claude-sonnet-5`, plus servi depuis le 02/10/2026 | modèle | 02/10/2026 | `references/MODELES-EN-SERVICE.json`, ligne 25 |
| M-56 | Accès refusé chez un client | connexion par code refusée par l'accès conditionnel | accès | 15/12/2026 | lot remis par Produit-84 le 15/12/2026, indice b, ligne 37 |
| M-57 | Livrable refusé par un utilisateur final | 6 brouillons sur 107 citent une loi, jugés protocolaires | brouillons | 18/12/2026 | lot remis par Produit-12 le 18/12/2026, ligne 20 |
| M-58 | Canaux de Claude Code | poussent un résultat de recette hébergée dans une session ouverte ; aperçu de recherche | fonction | 23/12/2026 | `https://code.claude.com/docs/en/channels.md`, lue le 23/12/2026 |
| M-59 | Cible « 100x » sur un composant | jugée « ni atteignable ni mesurable » ; 4 cibles mesurables proposées | cibles | 22/12/2026 | étude « Leviers de progrès du Trio » 20261222c, lignes 26 et 52 |
| M-60 | Trio de modèles | verdict PRÊT ; 56 skills copiés chez Codex et Antigravity | état | 23/12/2026 | `agent-tiers.mjs etat`, sortie de `node bootstrap.mjs --pull` |
| M-61 | Pilotage à distance | une session locale se poursuit depuis le téléphone ou le navigateur | fonction | 23/12/2026 | index de la documentation de Claude Code, ligne 34, lu le 23/12/2026 |
| M-62 | Modèles servis aux sous-agents | Sonnet 5.5 depuis le 03/10/2026 ; Haiku 5.5 depuis le 29/10/2026 | modèles | 30/11/2026 | `references/MODELES-EN-SERVICE.json`, lignes 25 et 30 |
| M-63 | Règlement européen sur l'IA | obligations de transparence de l'article 50 | texte | 11/09/2026 | étude d'opportunité « communication marketing » du 11/09/2026, ligne 250 |
| M-64 | Refus sans écriture, avant puis après D-291 (b) | 42,6 avant le 17/12 ; 19,8 après, soit 17 refus sur 49 | refus par semaine | 23/12/2026 | `node scripts/mesurer-refus-fin-de-tour.mjs`, 2 fenêtres |
| M-65 | Boucle de proposition d'octobre | 4 propositions, aucune au-dessus de la consigne (6 sur 12) ; suite en attente depuis 67 jours | jours | 23/12/2026 | synthèse de mandat 20261017e, sujet TF-1552 |
| M-66 | Messages du porteur qui sont un sélecteur ou un accord | 19,9 (214 sur 1 075) | % | 23/12/2026 | relevé du mandat `m-usages` |
| M-67 | Durée cumulée des tours | 1 139,9 | heures sur 30 jours | 23/12/2026 | relevé du mandat `m-usages` |
| M-68 | Retours de produit reliés à leur lot par un champ | 177 sur 3 013 | retours | 23/12/2026 | relevé du mandat `m-retours`, 37 produits |
| M-69 | Outils qu'une forge attend et que le poste n'a pas | 5 : `jq`, `semgrep`, `zap`, `osv-scanner`, `conftest` | outils | 23/12/2026 | `command -v` sur le poste ; attente relevée dans les fichiers des forges d'agents, de tests, de sécurité web et d'audit |

## 8. Bornes et limites

Cette section dit ce qui n'a pas été mesuré, ce qui ne vaut que pour ce poste, et chaque borne retenue avec l'alternative écartée.

Non mesuré :

- La durée de la demande au résultat accepté. Le relevé mesure un tour, pas la chaîne des tours d'une même demande ; le capteur manque, et ACT-09 le porte.
- Les ouvertures de session en défaut, et les décisions renversées après application : les 2 capteurs manquent.
- Les retours de produit jamais mis en lot (M-68), et l'effet de chaque skill sur un résultat (ACT-23).
- L'autre poste. Ses transcriptions n'ont pas été lues ; seuls le registre et les dépôts, partagés, le couvrent.

Ce qui ne vaut que pour ce poste : les mesures M-01 à M-19, M-26, M-64, M-66 et M-67, tirées des transcriptions de ses 2 profils. Les sessions sans message humain, 376 en 30 jours, sont écartées : ce sont des bancs et des relectures lancés par script.

Classements approchés. L'usage d'un tour se déduit du début du message, des skills appelés et des outils du tour. L'origine d'un sujet se déduit de 2 champs de texte. Un tour « refusé » l'est par le contrôle de fin de tour, qui juge la forme d'une restitution : ce taux n'est pas un taux d'erreur de fond. Les reprises par demande (M-24) et le premier coup juste (M-25) mesurent le fond, sur le pilot seul.

Les 3 faits du mandat, remesurés. Le registre porte 2 540 sujets, contre 2 538 la veille ; la part des retours de produit reste 59,9 %, et celle de l'auto-observation 3,2 % (source : M-27, M-28 et M-29). La dernière revue d'écosystème date toujours du 19/08/2026, et 13 fiches sur 14 portent cette date. La cible « 100x » reste jugée « ni atteignable ni mesurable » sur un composant (M-59).

Bornes retenues :

- 30 jours pour les usages, du 23/11 au 23/12/2026. Alternative écartée : une fenêtre de 90 jours, qui mêlerait davantage de régimes ; la règle des refus de fin de tour a changé le 16/12/2026 (source : la décision D-291 (b)).
- 7 jours pour dire une preuve fraîche. Alternative écartée : un seuil de 30 jours, qui aurait masqué qu'une forge change sans verdict rejoué.
- 7 entrées au plus par famille dans la matrice. Alternatives écartées : 3 entrées par case comme l'image, ce qui aurait laissé hors matrice 4 des 7 faiblesses mesurées ; ou tout montrer, ce qui noie les entrées lourdes. Le surplus est en section 9.
- Aucune recette de dépôt rejouée, sauf celle de l'oracle né pour ce diagnostic, `oracle-swot-croise.mjs`, que la recette de `quality-oracles` a jouée. Alternative écartée : rejouer les 14 recettes, soit plus de 3 heures pour le seul pilot (M-20) et des écritures dans les forges.
- Un seul poste pour les transcriptions, sessions sans message humain écartées. Alternative écartée : lire aussi l'autre poste, dont les transcriptions ne sont pas sur celui-ci.
- Une cadence hebdomadaire pour la revue de soi. Alternative écartée : une cadence quotidienne, qui puiserait 7 fois plus dans le quota partagé (M-53) sans que les décisions suivent.
- 25 actions. Alternative écartée : une liste de 5 actions, qui aurait laissé plus de 10 stratégies sans action.

Un facteur « estimé » est une hypothèse écrite, pas une mesure : il se vérifie par la preuve de fin de son action. Le « 100 fois » demanderait autre chose que ces actions. Sur la vitesse, il faudrait réduire le tour, 8,6 minutes, et l'attente qui le suit, 9,8 minutes, puis décider moins souvent et à l'échéance : une décision attend 82 minutes. Sur la qualité, il faudrait mesurer le fond, usage par usage, avant de viser un facteur.

La liste porte peu de fonctionnalités nouvelles propres à une forge : 17 actions sur 25 visent le seul pilot. Le diagnostic a lu des signaux internes, pas les gestes des produits ; le mécanisme de WO.1 est fait pour les trouver.

## 9. Entrées hors matrice

Ces entrées pèsent moins sur un usage quotidien que celles de la matrice. Elles gardent leur numéro, leurs mesures et, pour les faiblesses et les menaces, leur stratégie ou leur acceptation en section 2.

- S8 — Une session s'ouvre en 1,4 seconde médiane (M-08)
- S9 — Le Trio de modèles est configuré sur le poste (M-60)
- W8 — La revue hebdomadaire n'est plus tenue depuis 51 jours (M-39)
- W9 — Le run en 7 étapes ne s'ouvre plus depuis le 01/12 (M-21, M-11)
- W10 — 152 sujets restent ouverts, âge médian 35,5 jours (M-34)
- W11 — 13 fiches de dépôt sur 14 datent du 19/08 (M-43)
- W12 — La boucle de proposition d'octobre attend une réponse depuis 67 jours (M-65)
- O7 — Sonnet 5.5 et Haiku 5.5 servent les sous-agents depuis octobre (M-62)
- T8 — Le règlement européen sur l'IA impose la transparence (M-63)

## 10. Historique du document

Le tableau donne les versions de la plus récente à la plus ancienne. Exemple : l'indice e remplace l'indice a, déplacé dans `old/`.

| Version | Date | Ce qui change |
|---|---|---|
| 20261223e | 23/12/2026 | 2 corrections. 1) L'attente de l'humain passe de 45 à 9,8 minutes en médiane, car le relevé la comptait depuis la fin du tour d'avant ; W4, ACT-22 et les sections 1, 4, 7 et 8 suivent (M-04, M-23). 2) L'opportunité O3 passe de « 2 modèles différents » à une relecture d'un autre modèle ajoutée à celle du même, car la prépublication compare ces 2 cas (M-50). Les identifiants, l'ordre et les scores ne changent pas. |
| 20261223a | 23/12/2026 | Première version. |

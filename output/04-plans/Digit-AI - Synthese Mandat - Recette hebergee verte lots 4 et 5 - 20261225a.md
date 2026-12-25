---
destinataire: humain
---

# Synthèse Mandat — Recette hébergée, lots 4 et 5 fusionnés (25/12/2026)

## 0. Synthèse d'ouverture

La recette hébergée du pilot est verte : 357 recettes sur 357 à 01:04. C'est sa première exécution verte depuis le 13/10/2026, après 520 échecs de suite ; les 2 suivantes sont vertes aussi. Votre action 7 est finie. Une autre session a fusionné sa campagne à 23:40. J'ai alors reporté le lot 4, qui attendait cette fusion. J'ai aussi corrigé une recette qu'elle faisait tomber sur la machine hébergée.

Les actions 5 et 6 n'ont pas bougé depuis ma restitution de 23:03. Sur le poste, 2 outils sur 5 tournent, et le générateur des pages d'étude est corrigé. 5 décisions vous attendent, dont 2 posées par d'autres sessions. La dernière porte sur la publication d'une version stable : elle donnerait aussi aux produits ce que ce tour a changé pour eux. Un fait neuf pèse sur la décision 333 : l'essai nocturne de cette nuit a échoué à 03:33, faute de réseau à la sortie de veille du poste. Vous répondez par les sélecteurs de la dernière ligne.

## 1. En-tête d'identification

Restitution de la suite du tour mené au pilot `digit-ai-factory`, du 24/12/2026 à 23:41 au 25/12/2026 à 03:43, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 1 agent relecteur, pour le test du lecteur.

Demande, dans vos mots : « 327c, 328a, A5, A6, A7 », reçue le 24/12 à 17:24. Ce segment finit l'action 7. Il s'est ouvert à 23:41 sur le message d'une autre session, qui annonçait sa fusion. Le poste a été en veille au moins 68 minutes, jusqu'à 03:33.

Usage (déduit) : vous savez si la recette hébergée est redevenue un contrôle qui signale, puis vous tranchez 5 décisions par leur lettre.

## 2. Verdict en une ligne

Recette hébergée verte à 01:04 : 357 recettes sur 357, puis 64 PASS au self-test du registre. 520 exécutions en échec l'avaient précédée depuis le 13/10/2026. Les 2 exécutions suivantes, finies à 02:34 et à 03:11, sont vertes aussi.

## 3. Décisions attendues de l'humain

Les 5 bloquants qui retiennent la suite :

- Les 3 outils que le poste ne fait pas tourner, semgrep, ZAP et conftest, attendent votre réponse à la décision 331. Sans elle, 3 contrôles de forge restent dégradés ou muets sur ce poste.
- Les 8 pages d'étude de septembre attendent votre réponse à la décision 332. Sans elle, elles restent telles quelles, en échec au contrôle des filtres.
- Le réglage de l'essai nocturne attend votre réponse à la décision 333. Sans elle, le rattrapage à l'ouverture reste en place. 2 essais ont joué depuis qu'elle est posée. Le premier est vert à 01:55, en 164 minutes. Le second échoue à 03:33 en 15 secondes, faute de réseau à la sortie de veille.
- Le fonctionnement du Trio attend votre réponse à la décision 330, posée le 24/12 à 19:33 par une autre session. Sans elle, le fonctionnement actuel reste en place.
- La version stable qui donnerait ISTO 3.2 aux produits attend votre réponse à la décision 334. ISTO est la méthode qui mène de l'intention d'une demande à ses opérations. Une autre session a posé cette décision le 24/12 à 23:41 ; sans réponse, rien n'est publié.

Ce segment ne pose aucune décision nouvelle. Les décisions 331, 332 et 333 sont reposées mot pour mot depuis [ma restitution de 23:03](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Actions%205%206%20et%207%20executees%20-%2020261224n.md). La décision 330 l'est depuis [la synthèse de la session qui l'a posée](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Regle%20de%20tri%20du%20Trio%20mesuree%20et%20etude%20par%20phases%20-%2020261224m.md). La décision 334 l'est depuis [la synthèse de sa session](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20ISTO%203.2%20vague%20B%20appliquee%20au%20pilot%20-%2020261225b.md), déposée à 02:15 ; dans ses options, « je » désigne la session qui exécutera votre réponse. Répondez par exemple « 331b, 332a, 333c, 330a, 334a ».

Chaque tableau d'options se lit ligne par ligne : l'option, ce qui se passe si vous la retenez, son coût et son retour arrière. La ligne « Sans réponse » dit ce qui s'applique d'ici là.

> **D-331 — Autorisez-vous les images Docker de semgrep, de ZAP et de conftest sur ce poste, seule voie qui reste pour ces 3 outils sous son contrôle d'application ?**
>
> - **De quoi s'agit-il** : les 3 outils que le poste ne fait pas tourner après l'action 5, inscrits à `references/OUTILS-ATTENDUS.json`. `semgrep` sert l'analyse statique de 2 forges, ZAP le balayage dynamique de la forge de sécurité web, `conftest` un profil de la forge d'audit.
> - **Le problème** : le contrôle d'application du poste refuse les lanceurs de `semgrep`. Il a accepté `conftest` de 17:58 à 18:10 au moins, puis le refuse à chaque lancement depuis 22:47, pour le même fichier. ZAP en natif demande un installateur avec élévation, pour une forme que son contrôle n'admet qu'en mode actif. Chaque forge prescrit une image Docker de repli. Le moteur Docker du poste ne répondait pas à 17:50.
> - **Pourquoi vous** : arbitrage. Votre décision du 16/12 sur les exécutables du poste a laissé les conteneurs à décider, et un moteur Docker en marche change l'usage de votre poste.
> - **Recommandation : (b)** — c'est la seule voie qui reste pour finir l'action 5, et chaque image est déjà le repli que sa forge prescrit. Source consultée : [le référentiel des outils attendus](references/OUTILS-ATTENDUS.json), champs « installation » et « repli » des 3 outils.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Laisser les 3 outils absents | Rien ne change et l'ouverture le dit. L'analyse statique juge sur ses seules règles intégrées, le balayage dynamique rend « SKIP », le profil de la forge d'audit ne se rejoue pas | Aucun | Sans objet |
| (b) Autoriser les 3 images | Je démarre le moteur Docker, tire `semgrep/semgrep:1.140.0`, l'image de ZAP par son empreinte et `openpolicyagent/conftest`, puis rejoue les fixtures des 3 contrôles. Le moteur doit tourner quand ils jouent ; son démarrage sur ce poste reste à mesurer | Simple × court ; 1,4 Go pour `semgrep`, taille des 2 autres images non mesurée | Possible : retirer les 3 images |
| (c) Autoriser l'image de `semgrep` seule | Le contrôle attendu par 2 forges retrouve sa couverture ; ZAP et `conftest` restent absents | Simple × court ; 1,4 Go | Possible : retirer l'image |

> **Sans réponse** : rien ne s'installe par conteneur, et les 3 outils restent absents.

> **D-332 — Régénère-t-on les 8 pages d'étude de septembre 2026, alors que 5 d'entre elles échoueraient ensuite au contrôle de forme qu'elles passent aujourd'hui ?**
>
> - **De quoi s'agit-il** : les 8 pages du dossier `output/03-etudes/2026-09/`, écrites par `scripts/generer-page-etude.mjs` avant sa correction de ce jour. Votre action 6 demandait de régénérer « les 6 pages » ; elles sont 9 avec celle du 23/12, déjà régénérée.
> - **Le problème** : ces 8 pages échouent au contrôle des filtres de tableau. Régénérées en essai, les 8 le passent. Mais la règle du budget de 250 mots par section, datée du 06/12, apparaît alors sur les 8 : 5 pages passent de PASS à FAIL à `check_html.py`. 5 échouent aussi à la critique de rendu, pour des défauts qu'elles portaient déjà.
> - **Pourquoi vous** : arbitrage. 2 contrôles se contredisent sur des livrables remis en septembre, et la lettre de votre action demandait de les régénérer.
> - **Recommandation : (a)** — régénérer échange un contrôle rouge contre un autre sur 5 pages, et raccourcir leurs sections changerait le texte d'études déjà remises. Source consultée : [la revue de lecture des pages](output/03-etudes/REVUE.md), tableau de l'essai du 24/12/2026.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Laisser les 8 pages telles quelles | Elles gardent leur échec au contrôle des filtres. Le générateur corrigé sert les pages à venir | Aucun | Possible : choisir (b) plus tard, l'essai reste sur sa branche |
| (b) Régénérer les 8 pages telles que l'essai les rend | Filtres : 8 PASS. `check_html.py` : 8 FAIL, dont 5 de plus qu'aujourd'hui. Critique de rendu : 3 PASS, 5 FAIL | Simple × court : fusionner l'essai | Possible : revenir à l'enregistrement d'avant |
| (c) Régénérer et raccourcir les sections trop longues | Les 8 pages passent les 2 contrôles ; le texte de 39 sections d'études remises change | Moyen × moyen : 39 sections à réécrire dans 8 études | Possible : revenir à l'enregistrement d'avant |

> **Sans réponse** : les 8 pages restent telles quelles.

> **D-333 — L'essai nocturne passe-t-il au réveil du poste à 03:00, comme le dit le « 327c » de votre message de 17:24, la décision 327 portant déjà « 327b », exécutée ?**
>
> - **De quoi s'agit-il** : la tâche planifiée du poste que pose `scripts/installer-essai-nocturne.mjs`. Chaque nuit à 03:00, elle joue en essai la porte de la version stable, sans rien publier.
> - **Le problème** : votre message de 17:24 dit « 327c », le réveil du poste. La décision 327 porte « 327b » depuis 10:50, le rattrapage à l'ouverture, en service depuis 15:44. Fait neuf : le premier rattrapage, parti à 17:22, a été coupé à sa borne de 180 minutes, sans verdict. Le poste portait alors 2 sessions.
> - **Pourquoi vous** : arbitrage. C'est votre poste, et vos 2 messages du jour se contredisent sur ce réglage.
> - **Recommandation : (c)** — l'essai sort de vos sessions dès que le réveil marche, et le filet d'aujourd'hui reste si le réveil échoue capot fermé. Source consultée : [le lanceur de l'essai nocturne](scripts/lancer-essai-nocturne.mjs), borne de 180 minutes, et le journal du canal stable, essai du 24/12 à 20:25.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Garder le rattrapage à l'ouverture | Rien ne change. L'essai manqué se joue à votre déverrouillage, pendant vos sessions | Aucun travail. À l'usage : 70 à 100 minutes de charge poste libre, plus de 180 minutes poste chargé ce 24/12 | Sans objet |
| (b) Passer au réveil du poste à 03:00, branché | Le planificateur réveille le poste pour l'essai, et le rattrapage est retiré. Non prouvé capot fermé : la première nuit le dira | Simple × court : une option de l'installateur et sa recette. À l'usage : 70 à 100 minutes d'activité la nuit | Possible : reposer la tâche avec son réglage de ce jour |
| (c) Réveil à 03:00, et rattrapage si la nuit n'a rien joué | L'essai tourne la nuit quand le réveil marche ; sinon il se joue à votre déverrouillage, comme aujourd'hui | Simple × court : le même code | Possible : reposer la tâche avec son réglage de ce jour |

> **Sans réponse** : le rattrapage à l'ouverture reste en place ; prochain départ le 25/12/2026 à 03:00, ou à votre déverrouillage suivant.

> **D-330 — Quel fonctionnement retenez-vous pour le Trio : la relecture finale armée de votre demande d'origine, le fonctionnement actuel, ou la confrontation des 3 modèles à chaque phase ?**
>
> - **De quoi s'agit-il** : la façon dont Claude, Codex et Gemini travaillent ensemble sur une demande, réglée par le skill `delegue-a-codex-et-gemini`.
> - **Le problème** : le fonctionnement que vous décrivez n'existe pas. Sur 3 essais, il n'arrive jamais seul premier et double les demandes aux tiers. Le fonctionnement actuel ne garantit pas que les tiers lisent votre demande d'origine.
> - **Pourquoi vous** : doctrine. Vous avez défini le Trio et décrit le fonctionnement attendu ; le changer ou l'écarter vous revient.
> - **Recommandation : (a)** — elle garde la confrontation qui gagne aux essais et lui ajoute vos mots, pour un travail court. Source consultée : [l'étude](output/03-etudes/Digit-AI%20-%20Étude%20-%20Fonctionnement%20du%20Trio%20par%20phases%20-%2020261224j.md), sections « Les essais » et « Les fonctionnements comparés ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Relecture finale armée | Toute relecture joint votre demande d'origine et la capture d'ISTO ; les tiers tiennent le test du lecteur | Simple × court, dans le skill | Possible : retirer la pièce jointe |
| (b) Fonctionnement actuel | Rien ne change | Aucun | Sans objet |
| (c) Fonctionnement décrit, tel quel | Les 3 modèles produisent et se consolident à chaque phase, puis ISTO | Complexe × long ; 4 confrontations au lieu de 1 pour votre chaîne de 3 phases et ISTO | Possible : revenir à une confrontation |

> **Sans réponse** : le fonctionnement actuel reste en place.

> **D-334 — Publiez-vous maintenant une version stable du pilot, qui donne ISTO 3.2 aux produits ?**
> - **De quoi s'agit-il** : la version stable est l'état du pilot que les produits suivent. Un produit hérite du texte `references/INTENTION.md` et de ses contrôles à sa première ouverture après cette publication.
> - **Le problème** : la version 3.2 n'a tourné que sur 2 rejeux et sur 2 restitutions de cette nuit. Sa passe de relecteur dépasse d'au moins un quart le seuil que le projet lui fixe. Publiée, elle se jouerait à chaque livrable de chaque produit.
> - **Pourquoi vous** : le projet que vous avez validé dit que cette version stable attend votre accord. C'est une publication vers les 40 produits connus du registre.
> - **Recommandation : (a)** — la vague A s'est éprouvée sur 5 tours réels avant la vague B, et le relevé vous dira ce que la version 3.2 relève et ce qu'elle pèse avant d'engager les produits. Source consultée : [Note sur les rejeux de la vague B](output/03-etudes/Digit-AI%20-%20Note%20-%20Rejeux%20de%20la%20vague%20B%20d%20ISTO%203.2%20-%2020261224o.md)

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) | J'applique la version 3.2 au pilot sur 5 tours réels. Je relève les captures, les ruptures du fil et le poids des passes, puis je vous repose cette décision avec ce relevé. | Les produits attendent quelques jours de plus ; 1 relevé à lire. | Sans objet : rien n'est publié. |
| (b) | Je joue la porte de la version stable, puis je la publie. Chaque produit hérite à sa première ouverture. | 70 à 100 minutes de recette, durée de la dernière porte ; ensuite 1 passe de relecteur par livrable chez chaque produit. | Une version stable de retour, que le projet prévoit ; les passes déjà jouées ne se reprennent pas. |
| (c) | Rien n'est publié avant la revue à 30 jours que le texte prévoit, le 23/01/2027. Vous décidez alors avec le relevé du mois. | Les produits attendent 1 mois. | Sans objet : rien n'est publié. |

> **Sans réponse** : la troisième option s'applique. Rien n'est publié avant la revue du 23/01/2027, et la version 3.2 reste au pilot seul.

## 4. Traité — avec sa preuve

Ce segment a reporté le lot 4, corrigé une recette que la fusion de l'autre session faisait tomber, et lu 5 exécutions hébergées. Chaque puce dit ce qui est fait ; sa sous-puce en donne la preuve.

- Lot 4 reporté sur la branche principale après la fusion de l'autre session, et envoyé à 23:54.
  - preuve : 1 conflit, dans la recette de la flotte, résolu en gardant les 2 blocs de cas. Rejoué après le report : hooks hérités 78 sur 78, flotte 99 PASS, tranche de l'ouverture 7 PASS avec un répertoire personnel vide. Recopie et relevé d'héritage : 30 et 58 PASS. Enregistrement `cc332dcd`.
- Les 3 recettes du lot 4 sont vertes sous Linux.
  - preuve : rouges à l'exécution de 22:39, vertes à celle de `cc332dcd`, finie à 00:23 : hooks hérités 78 sur 78, flotte 99 PASS, ouverture verte. Il y restait 1 recette en défaut sur 357, entrée avec la fusion de l'autre session.
- Lot 5 : la recette du hook de réception tient le texte de son rappel, plus le chemin du poste.
  - preuve : sur la machine hébergée, 2 cas à 729 et 731 caractères pour une borne de 700. Le pilot y vit sous un chemin de 68 caractères. Reproduit sur le poste depuis un arbre sous un chemin de 105 caractères : 3 cas en échec avant, 0 après. Recette à 67 PASS, contre 66. Enregistrement `8840dae5`.
- Recette hébergée verte : 357 recettes sur 357 au premier pas du flux, et son second pas joué pour la première fois de la série.
  - preuve : exécution de `8840dae5`, finie à 01:04, conclusion « success ». Premier pas : 357 recettes jouées et vertes, 330 recettes sur 330 avec un cas rouge joué, 6 entrées nommées hors mesure. Second pas, le self-test du registre : 64 PASS et 0 FAIL.
- Cette exécution est la première verte depuis le 13/10/2026.
  - preuve : `gh run list --created`, recompté à 01:20 : 520 exécutions en échec de suite depuis la dernière verte, créée le 13/10/2026 à 21:27. Dans chacune des 520, le premier pas échouait et le second était sauté, lu par l'API de GitHub.
- Les 2 exécutions suivantes sont vertes aussi : ce sont les 2 premières des 10 que l'action A-17 compte.
  - preuve : exécutions de `561b36f3`, finie à 02:34, et de `a57ef2ee`, finie à 03:11, conclusion « success ». Chacune rend 357 recettes sur 357, puis 64 PASS au second pas.
- Le manifeste d'héritage dit aux produits ce que le lanceur du lot 4 change pour eux.
  - preuve : `gabarits/HERITAGE.json` 1.106.0, note d'évolution en tête ; hors de Windows, le lanceur attend son entrée au lieu de la lire vide.
- Registre des travaux à jour : le sujet de la recette hébergée est clos, avec 1 classe neuve et 2 candidats, TF-3500 et TF-3503. Le sujet du diagnostic du 23/12, TF-3344, garde la mesure de tenue du vert. Le sujet de l'essai nocturne, TF-3337, porte les 2 essais de la nuit.
  - preuve : `todo/journaliser.mjs`, contrôle du registre PASS avant et après chaque écriture ; enregistrements `61b3ce8e`, `51b65b94`, `38962b2b`, `235b13e7` et `3b130d40`.
- Clôture : l'arbre du lot 4 est retiré, sa branche supprimée, l'arbre de simulation du lot 5 aussi.
  - preuve : relevé joué sans retrait d'abord, 1 arbre nommé et retirable. De mes arbres, `git worktree list` ne porte plus que celui de l'essai des 8 pages, gardé pour la décision 332.

Test du lecteur : réussi après 3 corrections, par 1 agent relecteur en 3 envois et 130 secondes de relecture. Le suivi du fil a relevé 1 promesse sans ligne, 2 éléments sans ligne et 1 lien rompu, tous corrigés. Son rejeu les dit levés et relève 1 écart de compte, corrigé aussi. Les compléments écrits après 01:45 n'ont pas été relus.

## 5. Non traité — avec son motif

- `semgrep`, `conftest` et ZAP — motif : dependance_bloc_3, le poste refuse les 2 premiers et ZAP ne s'installe pas sous la forme utile. La décision 331 ouvre ou ferme la voie des conteneurs.
- Les 8 pages d'étude de septembre — motif : dependance_bloc_3, 5 d'entre elles échoueraient ensuite à un contrôle qu'elles passent ; la décision 332 tranche.
- Votre « 327c » — motif : dependance_bloc_3, la décision 327 porte « 327b », exécutée ; la décision 333 repose la question avec la mesure du premier rattrapage.
- 2 autres fichiers lisent leur entrée comme le lanceur d'avant — motif : borne_atteinte, ce poste ne juge pas leur remède sous Linux ; candidat TF-3500.
- Le contrôle du sens rouge prend une déclaration de cas non joués pour un cas rouge joué — motif : hors_mandat, candidat TF-3486, inscrit avant ce segment.
- Le second pas du flux passe 8 min 20 s sur 2 contrôles de la page du registre — motif : hors_mandat ; candidat TF-3503.
- Le lanceur de l'essai nocturne part avant le réseau à la sortie de veille — motif : hors_mandat, l'action A-18 en propose le remède ; sujet TF-3337.
- Les actions A-11 et A-12 — motif : hors_mandat, votre message ne les reprenait pas ; elles restent à lancer.

## 6. Écarts à la lettre

Vous avez écrit « 327c, 328a » → je n'ai changé aucune des 2 décisions → pourquoi : elles portent votre « b » de 10:50, déjà exécuté.

- « 327c » vous est reposé en décision 333, avec la mesure du premier rattrapage.
- « 328a » demandait 1 essai au lieu de 3 dans l'étude du Trio. Une autre session a remis cette étude à 20:22, avec ses 3 essais. Il ne reste rien à changer, et rien ne vous est demandé.

Ma restitution de 23:03 laissait l'action A-15 « à lancer » → je l'ai jouée sans votre sélecteur → pourquoi : elle finit l'action 7, que vous aviez lancée.

- Sa seule dépendance est tombée à 23:40, avec la fusion de l'autre session.
- Ajout de ma part : le lot 5, sur une recette de l'autre session. Sa fusion venait de la faire tomber sur la machine hébergée, et l'action 7 visait une recette verte. J'ai prévenu cette session.
- Mes 2 envois ont emporté 2 enregistrements d'autres sessions, déjà sur la branche principale et pas encore envoyés. À l'inverse, le candidat TF-3503 est parti à 02:17 avec l'envoi d'une autre session.
- Le fil de ce segment est enregistré à 23:42, en retard sur la première écriture du tour. La règle du fil est entrée au pilot à 23:40, avec la fusion. Je l'ai révisé 7 fois, de 00:32 à 03:40, à chaque élément ajouté et après le test du lecteur.
- Cette synthèse est partie une première fois à 01:45. Je l'ai complétée ensuite : les 2 exécutions suivantes, le candidat TF-3503 et les essais de la nuit. La décision 334 y est reprise de la synthèse de sa session.
- Ajouts de ma part : les actions A-17 et A-18. Le sujet de la recette hébergée est clos sur sa première exécution verte. La tenue du vert n'est constatée que sur 2 envois de plus ; A-17 la mesure sur 10.

## 7. Risques

- Le lanceur corrigé attend maintenant son entrée sous Linux et macOS, comme il le faisait déjà sous Windows.
  - signal : un hook qui ne rend pas la main chez un produit ouvert hors de Windows, si son appelant ne ferme pas l'entrée ;
  - parade : revenir à l'enregistrement d'avant ; la copie des produits ne change qu'à la prochaine version stable, que la décision 334 retient.
- La recette hébergée peut repasser au rouge sans arrêter aucun envoi : elle l'a été 520 fois de suite.
  - signal : la ligne d'ouverture du pilot qui dit son dernier verdict, en place depuis le 23/12 ;
  - parade : après 3 échecs de suite, cette ligne ouvre un candidat au registre ; l'action A-17 mesure la tenue du vert.
- Le fil et le test du lecteur d'ISTO 3.2 se jouent depuis 23:40 à chaque tour du pilot.
  - signal : un tour qui s'allonge d'une passe de relecteur ; celle de ce segment est rendue au bloc 4 ;
  - parade : l'option (a) de la décision 334 mesure ce poids sur 5 tours avant d'engager les produits.
- L'essai nocturne échoue quand il part à la sortie de veille, avant le réseau.
  - signal : une ligne « erreur » de quelques secondes au journal du canal stable, comme celle de 03:33 ;
  - parade : le rattrapage laisse une seconde tentative dans la nuit, au déverrouillage ; l'action A-18 pose le remède.

## 8. Prochaines actions

Ordre : A-16 d'abord, parce qu'elle exécute vos réponses aux décisions. Elle part avec vos lettres, sans sélecteur à donner. A-18 protège les essais nocturnes que A-13 comptera. A-12 solde 3 mesures dues ; A-11 peut partir, la fusion qu'elle attendait est faite. A-9, A-10, A-13 et A-14 partent à leur date, A-17 après 10 envois.

Le tableau garde les sélecteurs de la restitution de 23:03 : A-15 est rendue au bloc 4, A-17 et A-18 sont neuves. Il se lit ligne par ligne. Chaque ligne dit le sélecteur, ce que l'action change, son statut et son sujet au registre. Elle dit ensuite qui la porte, ce qui la retient, où elle se joue et ce que coûte de ne pas la faire.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-9 | Lire le 30/12/2026 la preuve de fin de l'action 5 | à lancer | TF-3336 | auto_ia | borne_atteinte : la fenêtre de 7 jours se ferme le 30/12/2026 | `node scripts/mesurer-refus-fin-de-tour.mjs --depuis 2026-12-23 --par-produit --bascule-regle 2026-12-18T18:20:00.000Z` | si rien n'est fait : l'effet de votre décision du 16/12 chez les produits reste non constaté |
| A-10 | Tenir le 30/12/2026 la 2e exécution hebdomadaire de l'œil critique | à lancer | TF-3334 | auto_ia | borne_atteinte : une exécution par semaine ; l'ouverture du pilot le dira à la session | skill `oeil-critique` | si rien n'est fait : la série de 4 repères s'interrompt |
| A-11 | Accepter aussi un titre de bloc en gras suivi du contenu de son bloc, comme votre décision 325 le dit sans réserve | à lancer | TF-3421 | auto_ia | hors_mandat : votre message ne la reprenait pas ; la fusion qu'elle attendait est faite depuis 23:40, votre sélecteur la lance | `oracles/oracle-synthese.mjs` | si rien n'est fait : 1 refus de plus sur les 53 rejoués reste refusé |
| A-12 | Jouer les 3 autres mesures datées dues que la première revue de soi a inscrites, et consigner leur date | à lancer | TF-3459 à TF-3461 | auto_ia | hors_mandat : ces candidats relèvent du traitement du registre ; votre sélecteur les fait prendre sans l'attendre | `node todo/revues-datees.mjs`, puis la mesure écrite à chaque sujet | si rien n'est fait : 3 mesures promises restent dues, depuis 11 à 17 jours |
| A-13 | Lire le 31/12/2026 les 7 essais nocturnes et la mesure sur 7 jours des refus de fin de tour | à lancer | TF-3337 et TF-3421 | auto_ia | borne_atteinte : 7 nuits et 7 jours sont nécessaires ; l'ouverture du pilot dira ces 2 revues dues à la session | `node scripts/installer-essai-nocturne.mjs --etat` ; `node scripts/mesurer-refus-fin-de-tour.mjs --depuis 2026-12-24` | si rien n'est fait : vos décisions 325 et 327 restent sans preuve de fin |
| A-14 | Jouer les revues de soi d'essai 2 à 4, puis le tour de modèle à la main | à lancer | TF-3346 | auto_ia | borne_atteinte : une revue par semaine ; l'ouverture du pilot la dira due à la session, la prochaine le lundi 28/12/2026 | `node scripts/revue-de-soi.mjs` | si rien n'est fait : la série des 4 revues d'essai s'arrête à 1, et la décision du 22/02/2027 se prend sans mesure |
| A-16 | Exécuter vos réponses aux décisions 331, 332 et 333 : les images des 3 outils, les 8 pages, le réglage de l'essai nocturne | à lancer | TF-3462, TF-3415 et TF-3337 | auto_ia | dependance_bloc_3 : chaque geste attend la lettre de sa décision | `docker pull` des 3 images ; branche `swot-a6` ; `scripts/installer-essai-nocturne.mjs` | si rien n'est fait : 3 outils restent absents, et l'essai nocturne garde un rattrapage coupé à sa première mesure |
| A-17 | Lire les 10 exécutions hébergées qui suivent la première verte et dire si 9 au moins sont vertes | à lancer | TF-3344 | auto_ia | borne_atteinte : 10 envois sur la branche principale sont nécessaires, 2 sont lus et verts ; d'ici là, l'ouverture du pilot dit le dernier verdict à chaque session | `gh run list --workflow recette-pilot.yml --limit 10` | si rien n'est fait : le gain visé par le diagnostic du 23/12, 9 exécutions vertes sur 10, reste non constaté |
| A-18 | Faire attendre le réseau au lanceur de l'essai nocturne, pendant une durée bornée, avant de lancer la porte | à lancer | TF-3337 | auto_ia | hors_mandat : votre message ne portait que la lettre du réglage ; votre sélecteur la lance | `scripts/lancer-essai-nocturne.mjs` et sa recette | si rien n'est fait : chaque nuit où le poste sort de veille sans réseau perd 1 de ses 2 tentatives |

## 9. Traces

- Lot 4 : `gabarits/hooks-factory.mjs`, `oracles/hook-flotte.mjs`, `oracles/hook-ouverture.test.mjs`, leurs 2 recettes et `gabarits/HERITAGE.json` ; enregistrement `cc332dcd`.
- Lot 5 : `oracles/hook-lexique.test.mjs` ; enregistrement `8840dae5`.
- Exécutions hébergées lues : celles de `b2257263`, de `cc332dcd`, de `8840dae5`, de `561b36f3` et de `a57ef2ee`, par `gh run view` ; pas des 521 exécutions de la série, par `gh api`.
- Registre : `todo/TODO.jsonl`, `todo/CLASSES.json` ; fil enregistré `F-a1fe9a04-1`, 7 lignes en vigueur.
- Essai nocturne : `C:\dev\_stable\journal.jsonl`, et le journal système du poste pour la veille.
- Test du lecteur : `todo/relectures-intention.jsonl`.
- Restitution précédente : `output/04-plans/Digit-AI - Synthese Mandat - Actions 5 6 et 7 executees - 20261224n.md`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Recette hebergee verte lots 4 et 5 - 20261225a.md`.

Réponse recommandée : 331b, 332a, 333c, 330a, 334a, A11, A12, A18

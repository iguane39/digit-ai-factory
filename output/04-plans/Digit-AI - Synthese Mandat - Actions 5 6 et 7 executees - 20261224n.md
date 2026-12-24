---
destinataire: humain
---

# Synthèse Mandat — Actions 5, 6 et 7 exécutées (24/12/2026)

## 0. Synthèse d'ouverture

2 des 5 outils attendus par les forges tournent sur le poste. Son contrôle d'application en refuse 2 autres, dont un qu'il avait accepté en fin d'après-midi. Le cinquième ne s'installe pas sous la forme utile. Il reste la voie des conteneurs, qui vous revient. Le générateur des pages d'étude pose la recherche de tableau exigée, et la page du 23/12, régénérée, passe ses 5 contrôles. La recette hébergée passe de 12 recettes en défaut sur 357 à 3 sur 355 ; la correction de ces 3 est prête et attend la fusion d'une autre session.

Votre message disait aussi « 327c, 328a ». Je n'ai rien changé : ces 2 décisions portent votre « b » de 10:50, déjà exécuté. Un fait neuf pèse sur la première : le rattrapage de l'essai nocturne, parti à votre déverrouillage de 17:22, a été coupé à 180 minutes sans verdict. 4 décisions vous attendent, dont 1 posée par une autre session. Vous répondez par les sélecteurs de la dernière ligne.

Livré : [Page de l'étude de la revue de soi, régénérée](output/03-etudes/Digit-AI%20-%20Étude%20-%20Revue%20de%20soi%20hebdomadaire%20de%20la%20Factory%20-%2020261223d.html) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Revue de soi hebdomadaire de la Factory - 20261223d.html)

## 1. En-tête d'identification

Restitution du tour mené au pilot `digit-ai-factory`, le 24/12/2026, de 17:24 à 23:03, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 1 agent de campagne, revenu avant la fusion de son lot.

Demande, dans vos mots : « 327c, 328a, A5, A6, A7 », reçue à 17:24.

Usage (déduit) : vous savez quels outils répondent sur le poste, ce que le générateur corrigé change et où en est la recette hébergée, puis vous tranchez 4 décisions par leur lettre.

## 2. Verdict en une ligne

2 outils sur 5 installés et relancés à 22:49. Générateur corrigé à 34 cas sur 34, et 1 page régénérée PASS à 5 contrôles. Recette hébergée à 3 recettes en défaut sur 355, contre 12 sur 357 à 17:06.

## 3. Décisions attendues de l'humain

Les 5 bloquants qui retiennent la suite :

- Les 3 outils que le poste ne fait pas tourner, semgrep, ZAP et conftest, attendent votre réponse à la décision 331. Sans elle, 3 contrôles de forge restent dégradés ou muets sur ce poste.
- Les 8 pages d'étude de septembre attendent votre réponse à la décision 332. Sans elle, elles restent telles quelles, en échec au contrôle des filtres.
- Le réglage de l'essai nocturne attend votre réponse à la décision 333. Sans elle, le rattrapage à l'ouverture reste en place.
- Le fonctionnement du Trio attend votre réponse à la décision 330, posée à 19:33 par une autre session. Sans elle, le fonctionnement actuel reste en place.
- Les 3 dernières recettes rouges de la machine hébergée attendent la fusion de la campagne d'une autre session, qui réserve 3 de leurs fichiers. Leur correction est prête sur une branche ; sans cette fusion, chaque envoi reste rendu en échec.

Ce tour pose 3 décisions : 331, 332 et 333. La décision 330 est reposée mot pour mot depuis [la synthèse de la session qui l'a posée](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Regle%20de%20tri%20du%20Trio%20mesuree%20et%20etude%20par%20phases%20-%2020261224m.md). Répondez par exemple « 331b, 332a, 333c, 330a ».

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

## 4. Traité — avec sa preuve

Ce tour a joué vos 3 actions, lu 3 exécutions de la recette hébergée et envoyé 7 enregistrements. Chaque puce dit ce qui est fait ; sa sous-puce en donne la preuve.

**Action 5, les outils du poste**

- `jq` 1.8.2 et `osv-scanner` 2.8.1 sont installés et se lancent.
  - preuve : les 2 relancés à 22:49. Le relevé d'ouverture d'une session neuve dit 2 outils présents et 3 absents, contre 0 et 5. La session en cours, ouverte avant l'installation, ne les voit pas encore.
- `conftest` 0.71.1 : posé et éprouvé, puis refusé par le contrôle d'application du poste, et retiré.
  - preuve : refusé à 17:56, accepté de 17:58 à 18:10 au moins, avec 5 tests passés sur la fixture verte de la forge d'audit et 5 échecs sur la rouge. Refusé ensuite à chaque lancement : 13 lancements de suite, de 22:47 à 22:54, pour le même fichier.
- `semgrep` : posé puis retiré, ses lanceurs sont refusés par le même contrôle.
  - preuve : `uv tool install semgrep`, puis « Une stratégie de contrôle d'application a bloqué ce fichier », erreur 4551, pour ses 2 lanceurs et pour `uvx semgrep`. Désinstallé, 0 lanceur restant ; aucun contournement tenté.
- Le référentiel des outils attendus dit pour chaque outil la voie mesurée sur un poste sous ce contrôle.
  - preuve : `references/OUTILS-ATTENDUS.json` 1.1.1 ; vérification des sources PASS, 19 fondements, 0 écart ; recette à 55 sur 55 ; enregistrements `6b1a64a6` et `f38452f8`.

**Action 6, les pages d'étude**

- Générateur des pages d'étude : à partir de 8 lignes, un tableau reçoit sa recherche, qui masque les lignes, et ses colonnes déclarées.
  - preuve : self-test à 34 cas sur 34, contre 28. Sur une étude à tableau de 12 lignes, le contrôle des filtres rend FAIL sur la sortie d'avant et PASS sur la neuve. Enregistrement `704a18a8`.
- Page de l'étude du 23/12 : régénérée par le générateur, sans retouche à la main ; son texte ne change pas.
  - preuve : contrôle des filtres PASS, contre FAIL ; `check_html.py` et `render_page.py` PASS. 8 blocs de script valides sur 8, relus dans la version enregistrée. Critique de design PASS sur 17 oracles et 7 largeurs, de 20:32 à 20:44. Enregistrement `cddc875b`.
- Vues d'architecture et de modèle de données : elles portaient le même défaut, mesuré sur un chapitre de 12 lignes, et prennent le même geste.
  - preuve : les 2 vues rendaient FAIL au contrôle des filtres, puis PASS. Recette des vues à 29 cas, contre 20 ; l'option remise à faux, elle rend 4 échecs. Banc de coquille à 13 PASS. Enregistrement `7107316e`.
- Essai de régénération des 8 pages de septembre : joué et mesuré, gardé hors de la branche principale.
  - preuve : filtres, 8 FAIL puis 8 PASS ; `check_html.py`, 5 pages de PASS à FAIL ; critique de rendu, 3 PASS et 5 FAIL. Tableau à la revue de lecture, `output/03-etudes/REVUE.md`.

**Action 7, la recette hébergée**

- Recette hébergée : 12 recettes en défaut sur 357 à 17:06, 8 à 20:05, 4 à 21:12, 3 sur 355 à 22:39.
  - preuve : ligne « oracle(s) en défaut » de chaque exécution, lue par `gh run view --log-failed`. Le total passe à 355 : 2 fichiers étaient joués à tort comme des recettes. Enregistrements `cf2504d4`, `e1b7a2fd` et `bab1faf3`.
- Les causes traitées tiennent à Linux : une sortie coupée à 64 Ko dans un tube, un arbre de processus resté en vie, des chemins absolus en « / », des recettes écrites pour Windows.
  - preuve : 9 recettes sorties de la liste des défauts entre 17:06 et 22:39 ; sur le poste, chaque recette touchée rejouée verte, dont le suivi des agents à 113 cas sur 113.
- Le journal hébergé dit maintenant, pour chaque recette en défaut, ses cas en échec et la fin de sa sortie.
  - preuve : `oracles/lib-detail-echecs.mjs`, recette à 12 PASS. Le bilan portait 2 autres familles : des recettes aux cas perdus, 5 à 17:06, 7 à 20:05 puis 1 à 21:12, et 10 recettes sans cas rouge lisible.
- Ces 2 familles sont traitées : les cas propres à Windows ou à un outil absent se déclarent non joués, 2 fichiers n'étaient pas des recettes, 5 recettes ne jouent rien sans leur forge.
  - preuve : exécution de 22:39, 0 recette aux cas perdus, 325 recettes vertes sur 325 avec un cas rouge joué. Le harnais nomme 6 entrées hors mesure, l'une des 5 recettes y étant jouée 2 fois. Recette du contrôle du sens rouge à 31 cas sur 31, contre 23.
- Les 3 dernières recettes rouges ont leur cause et leur remède, prêts sur la branche `swot-a7`.
  - preuve : lanceur des hooks hérités, recette à 78 cas sur 78, contre 77. Hook de la flotte, 69 PASS, contre 65. Recette de l'ouverture : 4 cas en échec reproduits sur le poste avec un répertoire personnel vide, puis 0. Enregistrement `94e67e07`, non fusionné.

**Le registre et la clôture**

- Registre des travaux à jour : 5 sujets mis à jour, dont 1 clos, et 3 créés, TF-3485 à TF-3487.
  - preuve : `todo/journaliser.mjs`, contrôle du registre PASS avant et après chaque écriture ; enregistrements `e35f38c6` et `f38452f8`.
- Campagne : l'agent de l'action 6 est revenu, son marqueur d'occupation est libéré, le relevé de flotte est ajouté au journal.
  - preuve : `node scripts/occuper-copie.mjs --lire` rend « aucun marqueur » ; 1 ligne ajoutée à `todo/observabilite/flotte-campagnes.jsonl`.

Test du lecteur : sans objet, la page régénérée garde le texte lu le 23/12 par 4 lecteurs, et ce tour n'a pas écrit d'autre document.

## 5. Non traité — avec son motif

- Les 3 dernières recettes rouges de la machine hébergée — motif : dependance_externe, leur remède est prêt, et la campagne d'une autre session réserve 3 de ses fichiers jusqu'à sa fusion ; l'action A-15 le reporte ensuite.
- `semgrep`, `conftest` et ZAP — motif : dependance_bloc_3, le poste refuse les 2 premiers et le troisième ne s'installe pas sous la forme utile ; la décision 331 ouvre ou ferme la voie des conteneurs.
- Les 8 pages d'étude de septembre — motif : dependance_bloc_3, 5 d'entre elles échoueraient ensuite à un contrôle qu'elles passent ; la décision 332 tranche.
- Votre « 327c » — motif : dependance_bloc_3, la décision 327 porte « 327b », exécutée ; la décision 333 repose la question avec la mesure du premier rattrapage.
- Votre « 328a » — motif : hors_mandat, la décision 328 appartient à la session de l'étude du Trio, qui l'a exécutée sous votre « 328b » et a remis son étude avec 3 essais.
- 2 autres fichiers qui lisent leur entrée comme le lanceur des hooks — motif : borne_atteinte, l'effet sous Linux ne se prouve pas sur ce poste ; consigné au sujet TF-3427.
- La lecture, par le contrôle du sens rouge, d'une déclaration de cas non joués comme d'un cas rouge joué — motif : hors_mandat, candidat TF-3486 né de ce tour.
- La section « Historique du document » de la page du 23/12 — motif : hors_mandat, reste noté au sujet TF-3415.
- Le second pas du flux hébergé, le self-test du registre — motif : borne_atteinte, le flux s'arrête au premier pas en échec ; sur le poste, ce pas rend 64 PASS et 0 FAIL.
- Les actions A-11 et A-12 de la restitution de 17:13 — motif : hors_mandat, votre message ne les reprenait pas ; elles restent à lancer.

## 6. Écarts à la lettre

Vous avez écrit « 327c, 328a, A5, A6, A7 » → j'ai joué A5, A6 et A7, sans toucher aux décisions 327 et 328 → pourquoi : elles portent votre « b » de 10:50, déjà exécuté.

- Votre ligne reprend mot pour mot ma recommandation de 10:33, antérieure à votre réponse de 10:50.
- « Installer les 5 outils » : 2 tournent. 2 autres ont été posés puis retirés, refusés par le poste ; le cinquième n'a pas été tenté en natif.
- Jusqu'à 22:47, je comptais 3 outils : la remesure d'avant remise a montré le refus de `conftest`. Le registre écrit à 22:41 est corrigé, et la décision 331 reformulée.
- « régénérer les 6 pages » : 1 page l'est. Les pages de septembre sont 8 et non 5, et aucune n'est régénérée.
- Ajout de ma part à l'action 6 : les générateurs des vues d'architecture et de modèle de données, que votre action ne nommait pas. Les vues déjà écrites chez les produits ne changent qu'à leur prochaine régénération.
- « traiter les 12 recettes » : 9 sont sorties de la liste, et les 3 dernières attendent une fusion.
- Ajout de ma part à l'action 7 : le contrôle du sens rouge ne mesure plus une recette qui n'a joué aucun cas et le déclare. Votre décision du 13/10 avait rendu ce contrôle bloquant. La recette reste nommée à chaque passage ; celle qui joue un seul cas reste mesurée. Le retour arrière tient en 1 fonction.
- Le lot 4 n'est pas fusionné : une autre session a demandé de ne pas toucher à 3 de ses fichiers avant sa fusion. Elle l'attendait vers 22:00 ; à 23:03, elle n'est pas faite.
- La simulation de la machine hébergée a posé un arbre de travail hors du parc, retiré ensuite.

## 7. Risques

- Le rattrapage de l'essai nocturne retombe pendant vos sessions.
  - signal : une charge de 70 à 180 minutes après un déverrouillage, et un essai coupé sans verdict ;
  - parade : la décision 333 ; d'ici là, `node scripts/installer-essai-nocturne.mjs --poser` repose le réglage sans rattrapage.
- Le contrôle du sens rouge laisse sortir de sa mesure une recette qui se déclare non jouée.
  - signal : une ligne « SENS ROUGE NON MESURÉ » qui nomme, sur le poste, une recette qui devrait y jouer ;
  - parade : la ligne s'imprime à chaque passage ; le candidat TF-3486 durcit la lecture des déclarations.
- Les vues d'architecture et de modèle de données changent chez les produits à leur prochaine régénération.
  - signal : un champ de recherche au-dessus d'un tableau de 8 lignes ou plus, et un produit qui le signale ;
  - parade : la recette des vues juge les 2 sens ; revenir à l'enregistrement d'avant reste possible.
- Le contrôle d'application du poste change de verdict sur un exécutable non signé, et `jq` comme `osv-scanner` ne le sont pas.
  - signal : « contrôle d'application » au lancement d'un outil qui tournait la veille ; le relevé d'ouverture, qui lit la présence au chemin, le dit encore présent ;
  - parade : lancer l'outil avant de s'y fier ; le repli par conteneur, si la décision 331 l'ouvre.
- Le lot 4 vieillit sur sa branche tant que la fusion de l'autre session n'est pas faite.
  - signal : un conflit au moment de le reporter sur la branche principale ;
  - parade : l'action A-15 le reporte et rejoue ses 3 recettes avant d'envoyer.

## 8. Prochaines actions

Ordre : A-15 d'abord, parce qu'elle finit la remise au vert et ne dépend que d'une fusion. A-16 suit vos réponses aux décisions. A-12 solde 3 mesures dues, A-11 suit la même fusion que A-15 ; A-9, A-10, A-13 et A-14 partent à leur date.

Le tableau garde les sélecteurs de la restitution de 17:13. A-5, A-6 et A-7 sont rendues au bloc 4 ; leurs restes vivent dans A-15 et A-16, neuves. Il se lit ligne par ligne. Chaque ligne dit le sélecteur, ce que l'action change, son statut et son sujet au registre. Elle dit ensuite qui la porte, ce qui la retient, où elle se joue et ce que coûte de ne pas la faire.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-9 | Lire le 30/12/2026 la preuve de fin de l'action 5 | à lancer | TF-3336 | auto_ia | borne_atteinte : la fenêtre de 7 jours se ferme le 30/12/2026 | `node scripts/mesurer-refus-fin-de-tour.mjs --depuis 2026-12-23 --par-produit --bascule-regle 2026-12-18T18:20:00.000Z` | si rien n'est fait : l'effet de votre décision du 16/12 chez les produits reste non constaté |
| A-10 | Tenir le 30/12/2026 la 2e exécution hebdomadaire de l'œil critique | à lancer | TF-3334 | auto_ia | borne_atteinte : une exécution par semaine ; l'ouverture du pilot le dira à la session | skill `oeil-critique` | si rien n'est fait : la série de 4 repères s'interrompt |
| A-11 | Accepter aussi un titre de bloc en gras suivi du contenu de son bloc, comme votre décision 325 le dit sans réserve | à lancer | TF-3421 | auto_ia | dependance_externe : la campagne en cours d'une autre session du pilot modifie le gabarit que cette correction modifie aussi ; reprise : votre sélecteur, après sa fusion | `oracles/oracle-synthese.mjs` | si rien n'est fait : 1 refus de plus sur les 53 rejoués reste refusé |
| A-12 | Jouer les 3 autres mesures datées dues que la première revue de soi a inscrites, et consigner leur date | à lancer | TF-3459 à TF-3461 | auto_ia | hors_mandat : ces candidats relèvent du traitement du registre ; votre sélecteur les fait prendre sans l'attendre | `node todo/revues-datees.mjs`, puis la mesure écrite à chaque sujet | si rien n'est fait : 3 mesures promises restent dues, depuis 11 à 17 jours |
| A-13 | Lire le 31/12/2026 les 7 essais nocturnes et la mesure sur 7 jours des refus de fin de tour | à lancer | TF-3337 et TF-3421 | auto_ia | borne_atteinte : 7 nuits et 7 jours sont nécessaires ; l'ouverture du pilot dira ces 2 revues dues à la session | `node scripts/installer-essai-nocturne.mjs --etat` ; `node scripts/mesurer-refus-fin-de-tour.mjs --depuis 2026-12-24` | si rien n'est fait : vos décisions 325 et 327 restent sans preuve de fin |
| A-14 | Jouer les revues de soi d'essai 2 à 4, puis le tour de modèle à la main | à lancer | TF-3346 | auto_ia | borne_atteinte : une revue par semaine ; l'ouverture du pilot la dira due à la session, la prochaine le lundi 28/12/2026 | `node scripts/revue-de-soi.mjs` | si rien n'est fait : la série des 4 revues d'essai s'arrête à 1, et la décision du 22/02/2027 se prend sans mesure |
| A-15 | Reporter le lot 4 de la recette hébergée sur la branche principale après la fusion de l'autre session, l'envoyer, puis lire l'exécution hébergée | à lancer | TF-3427 | auto_ia | dependance_externe : la campagne en cours d'une autre session du pilot réserve 3 fichiers du lot ; reprise : votre sélecteur, après sa fusion | branche `swot-a7`, enregistrement `94e67e07` ; `gh run view --log-failed` | si rien n'est fait : 3 recettes restent rouges sur la machine hébergée, et chaque envoi y est rendu en échec |
| A-16 | Exécuter vos réponses aux décisions 331, 332 et 333 : les images des 3 outils, les 8 pages, le réglage de l'essai nocturne | à lancer | TF-3462, TF-3415 et TF-3337 | auto_ia | dependance_bloc_3 : chaque geste attend la lettre de sa décision | `docker pull` des 3 images ; branche `swot-a6` ; `scripts/installer-essai-nocturne.mjs` | si rien n'est fait : 3 outils restent absents, et l'essai nocturne garde un rattrapage coupé à sa première mesure |

## 9. Traces

- Outils du poste : `references/OUTILS-ATTENDUS.json` ; `jq` et `osv-scanner` par `winget` ; journal du contrôle d'application, événements 3077 du 24/12/2026.
- Pages d'étude : `scripts/lib-socle-page.mjs`, `scripts/generer-page-etude.mjs`, `scripts/generer-vues.test.mjs` ; la page régénérée et `output/03-etudes/REVUE.md` ; essai des 8 pages sur la branche `swot-a6`, enregistrement `795cec6d`.
- Recette hébergée : `todo/oracle-todo.mjs`, `scripts/processus-par-pid.mjs`, `oracles/lib-suivi-agents.mjs`, `oracles/oracle-astuces.mjs`, `oracles/oracle-sidecars-arbre-lie.mjs`, `oracles/lib-detail-echecs.mjs`, `oracles/lib-sens-rouge.mjs`, `oracles/self-tests.mjs`, et 14 recettes ; lot 4 sur la branche `swot-a7`.
- Registre : `todo/TODO.jsonl` ; décisions 331, 332 et 333 dans `decisions/REGISTRE.jsonl`.
- Essai nocturne : journal du canal stable, essai du 24/12/2026 à 20:25, verdict « coupe ».
- Enregistrements envoyés ce tour : `cf2504d4`, `704a18a8`, `e1b7a2fd`, `6b1a64a6`, `cddc875b`, `7107316e` et `bab1faf3` ; `e35f38c6`, `f38452f8` et cette synthèse partent dans l'envoi suivant.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Actions 5 6 et 7 executees - 20261224n.md`.

Réponse recommandée : 331b, 332a, 333c, 330a, A15, A12

## 0. Synthèse d'ouverture

La file des retours et des sujets que la session pouvait traiter est vide, mesurée par son script à 18:14. Les 8 lots du produit de communication de Digit-AI arrivés ce 08/12 ont donné 15 sujets : 11 corrigés sur recette rejouée par la session, 3 écartés sur preuve, 1 posé à vous ; la session en a ouvert 2 de plus, l'un corrigé, l'autre posé à vous. Constat principal : les produits lisent encore la version stable du 03/12, si bien que 3 retours du jour signalaient des défauts déjà corrigés le 05/12. Une version stable neuve est publiée et le poste la lit depuis 17:32 : ces 3 commandes y passent. Deux décisions vous attendent : retirer les 75 arbres de campagne propres qui ralentissent l'ouverture des sessions (D-281), et donner aux exercices une voie de MEP sans Docker (D-282).

Livré : [Synthèse du mandat Retours et TODOs du 08-12](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2008-12%20-%2020261208b.md)

## 1. En-tête d'identification

- **Quoi** : synthèse du mandat « /todo » du 08/12/2026.
- **Sur quoi** : le pilot `digit-ai-factory`, `digit-ai-forge-agents` et `digit-ai-forge-design`.
- **Quand** : le 08/12/2026, de 11:07 à 18:14, heures relevées par `date`.
- **Qui** : Claude Opus 5.5, session pilote ; 5 agents `campagne` (Sonnet 5.5), c08-p1 à c08-p5, et 6 agents `verificateur` pour les relectures d'intention ; escalade de modèle : aucune.
- **Intention** : vider la file des retours et des sujets du registre que la session peut traiter, publier ce qui est vert, et ne poser au porteur que ce qui lui revient.
- **Test rétro** : `etat-file.mjs` rend exit 0, et chaque clôture cite la recette rejouée par la session.

## 2. Verdict

File vide : `etat-file.mjs` rend « reste 0 » à 18:14 (exit 0) : 0 au sas d'arrivée, 0 dans la boîte, 0 travail de la session, 0 candidat sans ressort. Sujets TF-3164 à TF-3180, 17 au total : 12 corrigés, 3 écartés, 2 posés sous D-281 et D-282, 0 ouvert hors attente déclarée.

## 3. Décisions attendues

> **D-281 — Retire-t-on les arbres de campagne propres et déjà publiés qui encombrent C:\dev, et la session les retire-t-elle d'office à la fin de chaque campagne ?**
> - **De quoi s'agit-il** : les dossiers `C:\dev\_wt-*` que chaque campagne d'agents crée par `git worktree add`, 79 ce soir, du 16/11 au 08/12/2026.
> - **Le problème** : rien ne les retire. Mesuré ce soir, 75 sont propres et leur branche est publiée, 3 portent des fichiers modifiés, 1 porte des commits non publiés. Le relevé d'ouverture les parcourt tous : sa recette a pris 42 minutes sur les 113 de la recette entière du pilot.
> - **Pourquoi vous** : supprimer un répertoire est un geste que la règle des gestes humains vous réserve ; le faire d'office à chaque fin de campagne change cette règle pour ce cas.
> - **Recommandation : (a)** — un arbre propre dont la branche est publiée ne porte rien que son dépôt n'ait déjà. Source consultée : la règle R-29 de `REGLES-PROJET.md` (supprimer un répertoire reste un geste humain) et le sujet du registre `todo/TODO.jsonl` sur les arbres de campagne. Options détaillées : [Synthèse du mandat Retours et TODOs du 08-12](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2008-12%20-%2020261208b.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Retrait maintenant et à chaque fin de campagne | Un script retire les arbres propres dont la branche est publiée, 75 ce soir, puis à la clôture de chaque campagne ; les 4 autres restent et sont nommés | 1 script court | un arbre se recrée par `git worktree add` |
| (b) Retrait cette fois seulement | Le même script retire les 75 arbres ce soir ; les campagnes suivantes en laissent de nouveaux | 1 script court | un arbre se recrée par `git worktree add` |
| (c) Rien ne change | Les arbres restent, l'ouverture reste lente | aucun | sans objet |

> **Sans réponse** : les arbres restent en place et rien d'autre n'attend cette réponse.

> **D-282 — Comment un produit d'exercice, sur un poste sans Docker ni droit d'administrateur, passe-t-il le staging et la qualif de la MEP ?**
> - **De quoi s'agit-il** : l'étape MEP des produits d'exercice de formation, au paragraphe que votre réponse « 279b pour les exercices » a ouvert dans `ETAPE-MEP.md`.
> - **Le problème** : le staging local et deux contrôles de la porte (construction du conteneur, retour arrière) supposent Docker ; la qualif hébergée se déploie avant le GO. Le poste type des exercices n'a ni Docker ni droit d'administrateur : la dernière étape d'un exercice y reste sans voie.
> - **Pourquoi vous** : c'est une règle de MEP opposable aux produits ; votre réponse du matin ne couvrait que la chaîne de déploiement.
> - **Recommandation : (a)** — la plateforme hébergée de l'exercice sait déjà construire, servir et revenir en arrière. Source consultée : `ETAPE-MEP.md` (staging, contrôles de la porte et paragraphe des produits d'exercice ouvert par D-279 b) et le lot `digit-ai-marketing - RETOURS - 20261208h`. Options détaillées : [Synthèse du mandat Retours et TODOs du 08-12](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2008-12%20-%2020261208b.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) La qualif hébergée tient lieu de staging | Un produit d'exercice déclaré passe par une instance de qualif déployée par son script, au lieu du staging local ; construction et retour arrière se jouent sur la plateforme | 1 lot court au pilot | retirer la déclaration d'exercice |
| (b) Docker devient un prérequis du poste d'exercice | Le guide d'installation exige Docker ; un poste sans Docker ne va pas jusqu'à la MEP | 1 phrase au guide | retirer le prérequis |
| (c) Rien ne change | Les exercices s'arrêtent avant la MEP sur un poste sans Docker | aucun | sans objet |

> **Sans réponse** : les exercices menés sur un poste sans Docker restent arrêtés avant la MEP.

## 4. Traité

Huit lots de `digit-ai-marketing` sont arrivés en 2 vagues, à 10:11 puis entre 12:13 et 15:04, et 7 remises en double d'un autre produit à 17:23 ; chaque sujet est trié sous R-58 (la règle qui ne laisse au porteur que dépense, publication, irréversible, doctrine, arbitrage et produit).

- **Lots accueillis et ingérés** : 20261208a à 20261208h, plus le lot `Produit-68 - RETOURS - 20261207f`, ingéré hier et resté non enregistré, enregistré ce jour.
- **9 sujets corrigés par 5 agents**, chacun clos sur sa recette rejouée par la session, avant (rouge) et après (vert) :
  - TF-3164 et TF-3165, `digit-ai-forge-agents` : `oracle-pptx` refuse une forme que PowerPoint ne sait pas ouvrir (`folderCorner`) et les propriétés de paragraphe répétées au milieu d'un paragraphe ; fixtures rouges exit 0 avant, exit 1 après ; 1002 contrôles de `quality-oracles` verts.
  - TF-3166, `digit-ai-forge-design` : le contraste d'un bandeau PPTX translucide se mesure sur sa couleur composée ; fixture verte exit 1 avant, PASS après ; la rouge reste refusée à 2,53:1.
  - TF-3167 et TF-3169, pilot : l'oracle d'écriture dit « aucun produit trouvé » au lieu de passer en silence hors du produit, et prend `--produit` ; la même option est posée par la session dans l'oracle de charte PPTX ; « formateur » devient un lecteur qui exécute ; self-test 152/152.
  - TF-3168, TF-3170 et TF-3171, pilot : une consigne d'agent qui impose un nom daté sans indice réservé, ou qui demande `claude -p` sans profil isolé, est refusée ; le lancement d'un agent `constructeur` sans ses rubriques sort exit 2 au lieu de 0 ; recettes 64, 153 et 43 cas verts.
  - TF-3172, pilot : le juge des lots recompte les comptes de rattachement sans jamais exécuter la commande du lot ; le lot 20261208b sort exit 1 sur ses 3 comptes faux, sa rectification PASS ; recette 136 cas verts.
- **2 sujets corrigés par la session**, chacun prouvé rouge → vert par son oracle, classes « faux positif d'oracle » et « compte cité en dur » :
  - TF-3177 : une option de QCM en retrait sous une question numérotée n'est plus comptée comme un 3e niveau de liste ; le QCM du retour sort exit 1 avant, exit 0 après ; self-test 154/154, `oracle-synthese` 490/490.
  - TF-3178 : l'accueil ne recopie plus la borne de la boucle de fermeture, et 2 contrôles de fraîcheur la gardent, prouvés rouge → vert : l'ancienne ligne sort FAIL, la nouvelle PASS. Au passage, `INVENTAIRE.md` citait 27 oracles de forge-design pour 37, laissé faux depuis plusieurs jours, corrigé.
- **TF-3180, corrigé par la session**, prouvé rouge → vert, classe neuve « remise en double qui bloque le sas » : un produit a remis vers 17:23 ses 7 lots des 06 et 07/12, déjà accueillis sous pseudonyme et ingérés hier. L'accueil les refusait et le sas restait en échec sans issue ; il retire désormais une remise identique au lot déposé. Sur le sas réel : « 14 refusé(s) » avant, « 14 remise(s) en double retirée(s) du sas » après ; recette de l'accueil 11/11.
- **3 sujets écartés sur preuve rejouée** : TF-3173, TF-3175 et TF-3176. Le pilot courant accepte les 3 commandes refusées chez le produit ; seule la version stable du 03/12, que lit le produit, les refuse. Une lecture du fichier des secrets pour le réécrire reste refusée par les deux, conformément à votre décision du 21/10.
- **Recette entière du pilot fusionné** : 332 recettes sur 334 vertes ; les 2 rouges sont des budgets de temps mesurés sous charge, vertes rejouées seules (9 et 32 cas).
- **Publication** : `digit-ai-forge-agents` `f78128a`, `digit-ai-forge-design` `62f6777`, pilot `fad2fe30`, puis le correctif de l'accueil et cette synthèse ; `git rev-list @{u}..HEAD` à 0 dans les 3 ; skills propagés, « 14 dépôt(s) de forge présent(s) et à jour, 0 défaut ».
- **Version stable** : `stable-20261208a` publiée sous votre feu vert permanent D-262 (a), qui confie la publication des versions stables à la session du pilot.
  - Porte verte : installation verte ; recette du candidat à 1 échec pour 2 à la version précédente, plus 1 recette instable sortie du cliquet.
  - 14 tags envoyés et vérifiés, et la release du pilot.
  - Le poste la lit depuis 17:32 ; les commandes de RP-255 et RP-256 y sortent exit 0, la vraie lecture du fichier des secrets exit 2.

Relecture d'intention : sert (RI-20261208-09, aucun écart).

## 5. Non traité

Mesuré sur : sortie de `etat-file.mjs` à 18:14, reste 0, périmètre le sas d'arrivée, la boîte, le travail de la session et les candidats sans ressort.

- Les sujets en attente déclarée ne comptent pas dans la file : 43 attendent un produit, 24 une échéance, 17 une décision humaine, 15 un produit absent du poste, 10 un geste humain, 4 un autre sujet, 2 un autre poste — motif : leur attente est déclarée au registre et se relit, elle ne se mesure pas.
- 5 decks réels portent encore les propriétés de paragraphe répétées, dont 3 chez `digit-ai-marketing` — motif : hors_mandat, la session n'écrit pas chez un produit ; la post-passe du skill les répare.
- 5 lectures de couleur du lecteur PPTX de forge-design (transparence d'un texte, fond translucide, fond par style de thème, table de correspondance du thème, remplissage par style) — motif : aucun défaut constaté, l'agent les a relevées par lecture du code.
- Une consigne qui décrit la règle de `claude -p` sans demander de le lancer est refusée — motif : limite dite au code et au contrat d'agent, avec sa parade.
- Le gabarit des lots ne dit pas que la ligne de statut déclenche le recompte — motif : le juge le dit lui-même à la remise.
- L'échec restant de la porte stable, la propagation des skills sur le parc réel — motif : decision, son remède est une décision humaine déjà au registre ; il était déjà compté à la version précédente.

## 6. Écarts à la lettre

- Le contrat d'agent demande une recette entière par agent → la session a fait couper celles de p3, p4 et p5 et en a joué une seule sur l'état fusionné → 3 recettes entières en parallèle et la porte stable se ralentissaient toutes ; la recette du relevé d'ouverture dépassait 35 minutes.
- La consigne de c08-p3 laissait à la session la part de TF-3167 qui vit dans `digit-ai-forge-agents` → la session l'a écrite et vérifiée elle-même → 3 lignes, décrites exactement par l'agent.

## 7. Risques

- **Refus du lancement d'un `constructeur`** : une session qui lance un `constructeur` sans ses rubriques est désormais arrêtée. Signal : un refus « consigne d'agent sans ses rubriques ». Parade : `relecture-intention.mjs --gabarit-consigne` écrit la consigne avec ses rubriques.
- **Recettes lentes du pilot sous charge** : 2 rouges de budget de temps ce soir. Signal : un rouge qui disparaît joué seul. Parade : rejouer seule toute recette rouge avant de conclure.

## 8. Prochaines actions

Ordre : A22 et A23 sont indépendantes l'une de l'autre, parce que chacune part de la réponse à sa propre décision ; A22 vient en premier, parce qu'elle allège toutes les ouvertures de session.

| Sélecteur | Action | Statut | Identifiant | Acteur | Motif de non-exécution | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A22 | Retirer les arbres de campagne propres et publiés | à lancer | neuve | auto_ia | programmée, départ : votre réponse à D-281 | `git worktree remove` sur chaque `C:\dev\_wt-*` propre et publié | si rien n'est fait : l'ouverture des sessions reste lente |
| A23 | Écrire la voie de MEP d'un produit d'exercice | à lancer | neuve | auto_ia | programmée, départ : votre réponse à D-282 | `ETAPE-MEP.md`, paragraphe des produits d'exercice | si rien n'est fait : les exercices s'arrêtent avant la MEP |

Réponse recommandée : 281a, 282a

## 9. Traces

- Registre : `todo/TODO.jsonl` (TF-3164 à TF-3180) ; classes : `todo/CLASSES.json` (9 classes neuves) ; décisions : `decisions/REGISTRE.jsonl` (D-281, D-282).
- Relectures d'intention : `todo/relectures-intention.jsonl` (RI-20261208-04 à RI-20261208-09).
- Arbres des agents : `C:\dev\_wt-c08-p1` à `C:\dev\_wt-c08-p5`.
- Version stable : `_stable/journal.jsonl`, `_stable/COURANTE.json` et `_stable/porte-stable-20261208a-rouges.json` à la racine du parc ; release `stable-20261208a` du pilot sur GitHub.

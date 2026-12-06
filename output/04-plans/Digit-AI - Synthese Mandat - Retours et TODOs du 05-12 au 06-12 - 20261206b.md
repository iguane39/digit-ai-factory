## 0. Synthèse d'ouverture

Les retours et les sujets du registre que la session pouvait traiter le sont : la file de la session est vide, mesurée par son script. Les 14 sujets entamés le 05/12 ont été repris à partir de leur reste écrit et sont clos, sauf deux qui attendent un produit ou votre décision. 6 forges et le pilot sont publiés, chacun après sa recette rejouée par la session. 3 défauts nés des lots du jour ont été trouvés par la recette entière du pilot et réparés le soir même. Il reste 3 candidats ouverts par l'autre session du pilot, qui les trie, et une décision qui vous revient : la lecture de la clause d'adoption de la fiche des prémisses de la relecture en boucle.

Livré : [Synthèse du mandat Retours et TODOs du 05-12 au 06-12](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2005-12%20au%2006-12%20-%2020261206b.md)

## 1. En-tête d'identification

- **Quoi** : synthèse du mandat « Traite tous les TODOs & retours du projet » (05/12/2026) et de vos actions « A12 & A13 » (06/12/2026).
- **Sur quoi** : le pilot `digit-ai-factory`, forge-agents, forge-tests, forge-audit, forge-design, forge-seo-geo et forge-ops.
- **Quand** : du 05/12/2026 au 06/12/2026, clos à 23:35, heure relevée par `date`.
- **Qui** : Claude Opus 5.5, session pilote ; agents `campagne` et `redacteur` (Sonnet 5.5), 1 agent `constructeur` (Opus 5.5) pour le banc de la relecture en boucle ; escalade de modèle : aucune.
- **Intention** : vider la file des retours et des sujets du registre que la session peut traiter, publier ce qui est vert, et ne poser au porteur que ce qui lui revient.
- **Test rétro** : `etat-file.mjs` ne compte plus aucun sujet de la session, et chaque clôture cite la recette rejouée par la session.

## 2. Verdict

File de la session vide : `etat-file.mjs` rend « reste 3 » à 23:35, 0 dans la boîte, 0 travail de la session, 3 candidats de l'autre session.

## 3. Décisions attendues

> **D-278 — Comment lire la clause « sans perdre un majeur du témoin » pour adopter la fiche des prémisses de la relecture en boucle ?**
> - **De quoi s'agit-il** : la relecture en boucle d'un prompt lance des relecteurs aveugles ; une fiche des faits du poste, relevée une fois, leur évite de revérifier les mêmes prémisses (`fiche_premisses` du mode boucle de `prompt-analyzer-l99`).
> - **Le problème** : au troisième banc, 24 relecteurs, la fiche baisse les appels d'outil de 53,8 %, rapporté par l'agent (critère : 40 %, non mesuré par la session). À la lettre, 11 défauts majeurs ne sont vus que sans fiche ; le hasard seul en fait perdre 10,7, et deux groupes sans fiche comparés entre eux en perdent déjà 6. Une perte est systématique : le livrable déjà existant du premier prompt est vu bloquant par 4 relecteurs sans fiche sur 4, par aucun avec fiche.
> - **Pourquoi vous** : la clause est une règle d'adoption que vous avez posée ; choisir sa lecture change la doctrine de la relecture.
> - **Recommandation : (c)** — la perte du bruit est mesurée et la perte réelle a une cause nommée : la fiche ne relève que les noms que le prompt cite, pas l'existence de ce qu'il va écrire. Source consultée : [Étude des relecteurs à angle distinct](output/03-etudes/Digit-AI%20-%20Étude%20-%20Relecteurs%20a%20angle%20distinct%20-%2020261122b.md)

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Lecture à la lettre | La fiche se retire ; les relecteurs revérifient tout à chaque passe | aucun travail ; 27,6 appels par relecteur au lieu de 12,8 | rejouer le réglage, qui reste écrit |
| (b) Lecture contre le bruit | La fiche s'adopte telle quelle, active par défaut | 1 lot court ; le livrable déjà existant peut échapper aux relecteurs | la désactiver d'une ligne |
| (c) Contre le bruit, avec une garde | La fiche relève aussi si le livrable demandé existe déjà, puis un quatrième banc contrôle le premier prompt avant l'adoption | 1 lot et un banc d'environ 1 million de jetons sur l'abonnement | la désactiver d'une ligne |

> **Sans réponse** : la fiche reste en essai, désactivée par défaut, et rien d'autre n'attend cette réponse.

## 4. Traité

- **Vos réponses du 06/12** : les 8 réponses du matin exécutées ou closes, dont la règle de fermer sans question une décision posée par erreur ; D-277 (a) mise en œuvre, une vague verte part en recette hébergée sous la porte de mise en production.
- **Reprise A-12, sujets clos sur recette rejouée** : TF-2812, TF-2998, TF-2747, TF-2813, TF-3019, TF-3101, TF-2749, TF-3034, TF-3011, TF-3103, TF-3104, TF-2748, TF-3000 et TF-3105 ; `oracle-todo` PASS à chaque écriture.
- **Recettes rejouées par la session avant chaque publication** :
  - forge-agents : agrégateur des oracles 969 contrôles PASS, auto-test 175 PASS, routage des experts 42/42 ;
  - forge-tests : S-01 TENU, banc rouge 31/31, banc vert 0 bloquant, pytest 2774 passés ;
  - forge-audit : 17 étapes sur 17 ; forge-design : 103 oracles, 225 règles, tout vert ;
  - forge-seo-geo : 384/384 ; forge-ops : 971 PASS, 0 FAIL.
- **Contrat d'héritage** monté à 1.89.0, 1.90.0 puis 1.91.0 : recette hébergée par vague, budget de mots par section, voie des jetons, pièges Windows, carte du code ignorée par git ; recopie 30 et relevé 57 PASS.
- **Défauts trouvés par la session et réparés** :
  - un build de banc périmé de quatre mois faussait la recette de forge-tests (3 refus faux) ; la préparation des bancs et la recette le refusent désormais ;
  - la recette entière du pilot rendait 7 contrôles en défaut après les lots du jour (coquille du socle, chemin d'outil en dur, date figée) ; les 7 sont levés un à un ;
  - deux corps de corpus d'experts contredisaient leur propre révision ; ils la suivent.
- **Troisième banc de la relecture en boucle** : 24 relecteurs, 2 083 508 jetons sur l'abonnement, rangement contre-mesuré par un classeur aveugle ; résultat posé en D-278.
- Relecture d'intention : sert, après 1 passe d'un vérificateur aveugle sur la demande et ce livrable.

## 5. Non traité

Mesuré sur : sortie de `etat-file.mjs` à 23:35, reste 3, périmètre la boîte, le travail de la session et les candidats sans ressort.
- TF-3060, TF-3093, TF-3094 — motif : candidats ouverts par l'autre session du pilot, qui les trie ; ses sessions sont au repos, je ne les trie pas à sa place.
- TF-2236 — motif : attend D-278.
- TF-3067 — motif : attente du produit, qui seul a la page et la largeur d'écran en cause.
- TF-3065, TF-3020 — motif : attente du produit pour leur re-mesure.

## 8. Prochaines actions

| # | Action | Statut | Identifiant | Acteur | Motif | Chemin | Si rien n'est fait |
|---|---|---|---|---|---|---|---|
| A-21 | Trier les 3 candidats restants à la prochaine ouverture de l'autre session du pilot | à lancer | TF-3060 | auto_ia | dependance_externe : candidats de l'autre session | `todo/TODO.jsonl` | 3 sujets restent sans ressort |

## 9. Traces

- Pilot : publié jusqu'au commit de réparation de la recette ; registre `todo/TODO.jsonl`, classes `todo/CLASSES.json` 1.88.0, contrat `gabarits/HERITAGE.json` 1.91.0.
- Forges publiées : forge-agents `163f59f`, forge-tests `7485c1d`, forge-audit `0545476`, forge-design `6503d78`, forge-seo-geo `d7f314a`, forge-ops `43fdf5d`.
- Points d'étape et journaux de recette : dossier temporaire de la session.

Réponse recommandée : 278c

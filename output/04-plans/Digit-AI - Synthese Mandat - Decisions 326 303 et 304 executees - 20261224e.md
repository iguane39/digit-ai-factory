## Guide — Retirer 2 skills de page de votre compte claude.ai

Source officielle : `https://support.claude.com/fr/articles/12512180-getting-started-with-skills-on-claude-ai`, section « Supprimer les compétences personnalisées », lue le 24/12/2026. Les libellés sont vérifiés par recherche exacte dans le texte brut (`curl`, HTTP 200), le 24/12/2026.

1. Ouvrir la liste de vos compétences.
   - Dans le navigateur, ouvrir `https://claude.ai/customize/skills/yours`.
   - Résultat attendu : la liste s'affiche, avec `digit-ai-page-html` et `digit-ai-fiches-html`.
2. Supprimer `digit-ai-page-html`.
   - Cliquer sur la compétence pour afficher ses détails.
   - La désactiver par le bouton bascule, en haut à droite.
   - Cliquer sur le bouton « ... », à côté du bouton bascule, puis sur « Supprimer ».
   - Cliquer sur « Supprimer » dans l'invite de confirmation.
   - Résultat attendu : la compétence a quitté la liste.
3. Supprimer `digit-ai-fiches-html`.
   - Cliquer sur la compétence pour afficher ses détails.
   - La désactiver par le bouton bascule, en haut à droite.
   - Cliquer sur le bouton « ... », à côté du bouton bascule, puis sur « Supprimer ».
   - Cliquer sur « Supprimer » dans l'invite de confirmation.
   - Résultat attendu : la compétence a quitté la liste.
4. Vérifier sur le poste, 10 minutes plus tard.
   - Dans un terminal, lancer `claude plugin list`.
   - Résultat attendu : ni `digit-ai-page-html@synced` ni `digit-ai-fiches-html@synced` n'y figurent.

Retour arrière : la page d'aide dit qu'une compétence supprimée se rajoute en renvoyant son fichier. Les versions à jour vivent dans `digit-ai-forge-agents`.

## 0. Synthèse d'ouverture

Un geste vous reste : supprimer 2 skills de page dans votre compte claude.ai, par le guide ci-dessus. Le client refuse que je le fasse ; je les ai désactivés sur ce poste.

Vos 6 réponses sont enregistrées. J'ai exécuté 3 décisions. Le nom de dépôt privé a quitté l'arbre courant (326). Une liste fermée de 5 clés se lit en clair (303). Le retrait du compte est appliqué sur ce poste seulement (304). Les 3 autres sont prises par les sessions qui les avaient posées : 324 et 325 par celle du diagnostic, 323 par celle du Trio.

2 fautes de ce tour ont touché les autres sessions. J'ai inscrit le nom à la table 33 minutes avant d'enregistrer son retrait : tout envoi du pilot a été refusé de 10:02 à 10:39. Un de mes enregistrements est sorti avec 2 recettes illisibles, restées 7 minutes au plus sur le dépôt : le contrôle d'enregistrement avait changé un mot du code en pseudonyme. Les 2 sont réparées, et la cause de la seconde est levée.

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 24/12/2026, de 09:43 à 12:08, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, avec 1 agent de lecture d'une page web.

Demande, dans vos mots : « 326a, 324c, 325b, 323a, 303a, 304a ».

Usage : vous tranchez les 6 décisions ouvertes du pilot ; vous retrouvez chaque option appliquée, ou ce qu'il vous reste à faire de votre main.

## 2. Verdict en une ligne

3 décisions exécutées sur 6, dont 1 attend votre geste ; les 3 autres sont en cours dans 2 autres sessions du pilot ; 7 enregistrements envoyés au pilot, de `a39c20f5` à `96118c8c`, et 2 au canal confidentiel ; la recette entière du pilot n'est pas rejouée.

## 3. Décisions attendues de l'humain

Rien n'attend de décision ; les 4 bloquants qui retiennent la suite :

- La suppression de 2 skills dans votre compte attend votre geste ; d'ici là, ils restent chargés hors de ce poste.
- Les décisions 324 et 325 sont en cours dans la session du diagnostic, chacune dans un arbre lié.
- La décision 323 est prise par la session du Trio, qui la joue après sa revue en cours.
- La vague B attend la fusion des 2 lots de la session du diagnostic, qui reprennent 3 de ses fichiers.

## 4. Traité — avec sa preuve

Le tour a enregistré vos 6 réponses, réparti les décisions entre les 3 sessions du pilot, puis exécuté les 3 qui me revenaient.

- **Réponses enregistrées et réparties.** Le contrôle de réception a écrit les 6 lignes de réponse au registre des décisions. Les 2 autres sessions du pilot ont repris les décisions qu'elles avaient posées, et l'ont confirmé à cette session.
  - preuve : enregistrement `a39c20f5`, parti à 09:49. Au registre des travaux, la session du diagnostic a passé les sujets TF-3346 et TF-3421 en cours.
- **Décision 326 : le nom de dépôt privé a quitté l'arbre courant.** Il est inscrit à la table du canal confidentiel, rattaché à Produit-68. Son entrée est bornée : mot entier, casse exacte, parce que ce nom est aussi un mot courant. Les 7 fichiers suivis portent le pseudonyme à sa place. L'histoire ne change pas.
  - preuve : `git grep -i` rend 0 fichier, contre 7. La porte de publication, jouée avec une table du seul terme, rend FAIL et 8 constats bloquants avant, PASS et 0 bloquant après. 1 079 antériorités restent au passif. Recette des frictions à 70/70. Enregistrements `5e8e6293` au pilot, `e5f9e1b` au canal.
- **Extensions de la table envoyées au canal.** La table du poste portait 14 entrées, 7 rattachements et 7 pseudonymes que le canal n'avait jamais reçus, depuis le 26/11. Ils sont partis avec l'inscription.
  - preuve : table de 97 à 112 entrées ; oracle du canal à PASS ; le sujet TF-3429 porte la barrière qui manque.
- **Décision 303 : une liste fermée de 5 clés se lit en clair.** `node scripts/env-masque.mjs <fichier> --valeur <CLE>` rend la valeur de `NODE_PATH`, `PATH`, `PORT`, `NODE_ENV` ou `LOG_LEVEL`. Toute autre clé est refusée. La voie est bornée 3 fois : par la liste, par le nom de la clé, par la forme de la valeur. La garde ne change pas ; son message de refus nomme cette voie.
  - preuve : recette de l'outil à 64 PASS et 0 FAIL, contre 48. 5 barrières retirées une à une : 1 cas en échec à chaque retrait. Recette de la garde à 369 PASS et 0 FAIL, dont 3 cas neufs. Enregistrements `a8f18fe2` et `ac49e698`.
- **Décision 304 : retrait mesuré, appliqué sur ce poste seulement.** Le client refuse de retirer un skill synchronisé depuis votre compte. Il sait le désactiver sur le poste : les 2 skills de page le sont. La charte Client-A passée ne figure plus au dossier synchronisé : ce volet de l'option est déjà tenu.
  - preuve : `claude plugin uninstall digit-ai-page-html@synced` rend exit 1, avec « cannot be uninstalled here ». `claude plugin disable` rend exit 0 pour les 2 ; `claude plugin list` les dit « disabled ». Le sujet TF-3291 attend votre geste.
- **Défaut trouvé à l'enregistrement : un nom de produit changeait un mot du code.** Le nom de Produit-94, 4 lettres en capitales, était inscrit en chaîne simple depuis mon ingestion du 23/12. Le contrôle d'enregistrement substituait donc ce mot, écrit en minuscules dans le code, par le pseudonyme. 3 fichiers en sont sortis illisibles : 2 recettes de mon enregistrement de ce matin, et le script d'une page d'étude du 23/12. L'entrée de table est passée en forme bornée. Mes 2 recettes ont retrouvé leur texte. La session du diagnostic a repris sa page.
  - preuve : essai d'anonymisation sur tout le dépôt, 0 fichier à réécrire contre 12. Recettes rejouées à 64 PASS et 369 PASS ; versions enregistrées relues par `node --check`. Canal `ad96e88`, pilot `ac49e698` ; sujet TF-3428.
- **4 lots arrivés au sas pendant le tour, accueillis et ingérés.** Produit-68 porte 2 retours pour la forge de tests. Produit-94 a remis 2 lots, de 1 retour chacun pour le pilot : un geste distant destructif posé en action passe le préjugement sans décision ; la garde des fichiers d'environnement laisse lire un fichier dont le nom arrive au script en argument. Produit-81 n'en porte aucun.
  - preuve : accueils à 11:29 et 11:55, 0 refus ; sujets TF-3431 à TF-3434 ; contrôles d'après ingestion verts ; sas vide à 12:05 ; enregistrements `19ec2746` et `96118c8c`.
- **Vague A prouvée sur des tours réels.** 7 messages gardés dans 3 sessions, 6 tours de travail jugés, 6 captures à l'heure. Le projet validé en demandait 5.
  - preuve : `node scripts/capture.mjs --releve`, joué à 11:25 ; sujet TF-3357, fermé sur ces comptes.
- **Registre à jour.** 3 sujets fermés sur leur preuve, 1 en attente de votre geste, 3 constats inscrits en candidats : TF-3428, TF-3429 et TF-3430.
  - preuve : `node todo/oracle-todo.mjs` PASS ; enregistrements `52aa3725` et `19ec2746`.
- **Capture enregistrée avant toute écriture.** Son usage cite vos mots ; ses 3 autres pièces sont déduites.
  - preuve : capture C-fef9d922-4, à 09:44, ordre « à l'heure ».
- **Envois vérifiés.** Les 7 enregistrements du pilot et les 2 du canal sont sur leur dépôt distant.
  - preuve : `git rev-list --left-right --count HEAD...origin/main` rend `0 0` au pilot et au canal, à 12:05.

Mesuré sur : le registre des travaux, celui des décisions, les 2 dépôts et les sorties des recettes, relus à 12:05, périmètre 6 décisions, 7 fichiers, 4 lots et 7 tours.

## 5. Non traité — avec son motif

- **La suppression des 2 skills dans votre compte** — motif : dependance_externe, le client refuse ce retrait ; action A-1 et guide en tête.
- **Les décisions 324, 325 et 323** — motif : dependance_externe, elles sont exécutées par les 2 sessions qui les avaient posées.
- **La vague B** — motif : dependance_externe, elle part après la fusion de 2 lots d'une autre session ; action A-5.
- **Les 3 barrières des constats du tour** — motif : hors_perimetre, elles attendent votre choix ; actions A-2 à A-4.
- **La barrière des noms de tiers et le tri des 37 candidatures** — motif : hors_perimetre, vous ne les avez pas retenus dans votre réponse.
- **La recette entière du pilot** — motif : hors_perimetre, elle dure 104 minutes sur un poste que 2 autres sessions chargent ; les recettes des fichiers touchés sont rejouées.

## 6. Écarts à la lettre

- Vous m'avez donné 6 lettres ; j'en ai exécuté 3. Les 3 autres sont exécutées par les sessions qui avaient posé ces décisions, à leur demande.
- L'option retenue pour 304 disait « retirer du compte » : je n'ai pu que désactiver sur ce poste.
- L'option retenue pour 326 ne parlait pas des extensions en attente de la table : elles vivaient dans le même fichier, je les ai envoyées avec l'inscription.
- J'ai changé l'entrée de table d'un autre produit, Produit-94, sans décision : c'est le remède retenu le 04/11 pour un nom homonyme, et chaque enregistrement abîmait du code.
- J'ai renommé 2 titres de la doctrine des fichiers d'environnement, que le juge d'écriture refusait.
- Le sujet TF-3428 dit « 10 minutes » pour l'envoi des 2 recettes illisibles : c'est une estimation ; la mesure donne 7 minutes au plus.

## 7. Risques

- **Un second poste a pu donner les pseudonymes 88 à 94 à d'autres produits.** Il tombe sur le prochain lot ingéré depuis ce poste-là.
  - signal : un conflit sur la table à sa prochaine synchronisation du canal.
  - parade : `scripts/fusionner-tables-confidentielles.mjs` ; la barrière est l'action A-3.
- **Le prochain produit au nom homonyme abîmera du code de la même façon.** Il tombe sur la session qui enregistre.
  - signal : `node todo/anonymiser-suivis.mjs --essai` annonce au moins 1 fichier à réécrire.
  - parade : je joue cet essai après chaque ingestion qui inscrit un produit ; la barrière est l'action A-2.
- **Les 2 skills de page restent chargés hors de ce poste.** Il tombe sur une session d'un autre poste, ou sur le site.
  - signal : `claude plugin list` les liste encore sur l'autre poste.
  - parade : votre geste, par le guide.
- **Les 3 décisions confiées aux autres sessions ne sont pas sous mes yeux.** Il tombe sur vous, si l'une s'arrête sans le dire.
  - signal : les sujets TF-3346, TF-3421 et TF-3406 restent sans mouvement au registre.
  - parade : je relis le registre à mon prochain tour.

## 8. Prochaines actions

Ordre : A-1 d'abord, parce que les copies restent chargées ailleurs ; A-2 ensuite, parce que le défaut abîme du code en silence ; A-3 et A-4 après ; A-5 part seule à la fusion.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Supprimer `digit-ai-page-html` et `digit-ai-fiches-html` des compétences de votre compte claude.ai | à lancer | TF-3291 | manuelle_utilisateur | acces : identité de la session, `claude plugin uninstall digit-ai-page-html@synced` rend exit 1, « cannot be uninstalled here » ; API de la plateforme, aucune clé d'API dans la session (test de `ANTHROPIC_API_KEY`, exit 1), et la page d'aide dit la synchronisation à sens unique ; automatisation du dépôt, aucun script n'écrit dans les compétences du compte (`git grep`, exit 1 dans `digit-ai-forge-agents`, 2 mentions en commentaire au pilot) | guide en tête ; source : `https://support.claude.com/fr/articles/12512180-getting-started-with-skills-on-claude-ai`, lue le 24/12/2026 | si rien n'est fait : une session d'un autre poste juge encore une page avec l'ancien contrôle |
| A-2 | Faire inscrire en forme bornée, à l'ingestion, un produit dont le nom vit déjà dans le dépôt sous une autre casse | à lancer | TF-3428 | auto_ia | hors_mandat : constat du tour, hors des 6 décisions | `todo/anonymiser-entrant.mjs` | si rien n'est fait : le prochain nom homonyme change du code à chaque enregistrement |
| A-3 | Faire enregistrer et envoyer le canal confidentiel quand une ingestion étend la table | à lancer | TF-3429 | auto_ia | hors_mandat : constat du tour, hors des 6 décisions | `todo/ingerer-lot.mjs`, `scripts/lib-confidentiel.mjs` | si rien n'est fait : 2 postes donnent le même pseudonyme à 2 produits |
| A-4 | Faire relever par l'accueil un nom de dépôt privé cité par un lot | à lancer | TF-3430 | auto_ia | hors_mandat : reste déclaré de la décision 326 | `todo/accueillir-lot.mjs` | si rien n'est fait : un nom jamais inscrit traverse l'accueil, comme celui de Produit-68 pendant 17 jours |
| A-5 | Lancer la vague B d'ISTO 3.2 après la fusion des lots des décisions 325 et 324 | à lancer | TF-3358 | auto_ia | dependance_externe : fusion de 2 lots d'une autre session du pilot ; reprise : à l'avis de fusion de cette session, ou au prochain tour de celle-ci | projet validé le 23/12, tableau « La mise en œuvre » | si rien n'est fait : le fil et le test du lecteur en 5 étapes n'arrivent pas |

## 9. Traces

- Demande : votre message du 24/12/2026 à 09:43.
- Nom de dépôt privé, décision 326 : table du canal confidentiel, 7 fichiers suivis du pilot, enregistrements `5e8e6293` et `e5f9e1b`.
- Lecture en clair, décision 303 : `scripts/env-masque.mjs`, `references/CLES-ENV-LISIBLES.json`, `references/FICHIERS-ENV.md`, `oracles/hook-fichiers-env.mjs`, enregistrements `a8f18fe2` et `ac49e698`.
- Skills du compte, décision 304 : réglages du poste, clé des plugins activés ; sujet TF-3291.
- Défaut du nom homonyme : canal `ad96e88`, sujet TF-3428.
- Lots accueillis : 4 lots du 24/12/2026 sous `input/00-retours/`, enregistrements `19ec2746` et `96118c8c`.
- Registre des travaux : enregistrements `52aa3725`, `19ec2746` et `96118c8c` ; registre des décisions : `a39c20f5`.
- Capture du tour : C-fef9d922-4, dossier d'utilisateur du poste.
- Mémoire de la session : 3 notes reprises, sur les contrôles d'après ingestion, l'ordre d'une inscription à la table et le nom de dépôt cité par un lot.
- Restitution précédente : `output/04-plans/Digit-AI - Synthese Mandat - Page du registre et lot du sas - 20261223h.md`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Decisions 326 303 et 304 executees - 20261224e.md`.

Réponse recommandée : A2, A3, A4

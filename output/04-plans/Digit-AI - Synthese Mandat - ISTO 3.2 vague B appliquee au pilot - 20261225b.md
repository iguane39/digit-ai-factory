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

ISTO 3.2 est appliqué au pilot et à la forge de conception. Une demande reçoit son fil, le tableau qui la relie à ce qui est livré. Un relecteur suit ce fil dans les 2 sens avant la remise. Tout ce qui est neuf avertit, rien ne refuse.

2 de vos 3 conditions de publication sont tenues. Chaque contrôle neuf a son cas rouge et son cas vert. Les 2 demandes réelles rejouées ont fait relever les 4 défauts introduits exprès.

La condition de la recette entière est tenue sur la recette hébergée, pas à la lettre sur le poste. Hébergée, la recette de l'état publié est verte : 357 recettes sur 357, contre 3 en défaut avant la fusion. Une autre session y a d'abord corrigé 1 défaut de la vague B, que le poste ne voit pas. Sur le poste, il reste 1 défaut sur 357 : un budget de temps qui cède sous charge, avec le code du départ aussi.

J'ai publié le 24/12 à 23:40, avant ces 2 verdicts, sur des recettes rejouées une à une. Mon dernier envoi de code, le 25/12 à 02:17, a sa recette hébergée verte : je l'ai lue à 03:35.

1 décision vous revient, et 1 fait est à connaître. Le fait : une passe de relecteur coûte au moins un quart de plus que le seuil du projet. La décision : la version stable, qui donnera ce texte aux produits, attend votre accord. Je recommande d'éprouver d'abord la 3.2 sur 5 tours réels au pilot.

J'ai mal lu une ligne du projet en lançant un lot : il a fait l'inverse de ce que vous aviez validé. 2 lots de reprise l'ont défait ; rien de faux n'a atteint la branche principale.

Pendant le tour, 12 lots sont arrivés au sas. Ils sont accueillis et ingérés : 31 sujets neufs attendent le tri. Le retrait des 2 compétences de votre compte reste votre geste ; elles y sont encore le 25/12 à 01:09.

Livré : [Note sur les rejeux de la vague B](output/03-etudes/Digit-AI%20-%20Note%20-%20Rejeux%20de%20la%20vague%20B%20d%20ISTO%203.2%20-%2020261224o.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory` et la forge `digit-ai-forge-conception`, du 24/12/2026 à 15:44 au 25/12/2026 à 02:12, heure de Paris relevée par `date`. Restitution complétée le 25/12/2026 à 03:53, après une veille du poste. Session pilote Claude Fable 5.2 ; 12 agents de campagne, 7 `campagne` sur Sonnet 5.5 et 5 `constructeur` sur Opus 5.5 ; 1 explorateur ; 6 relecteurs.

Demande, dans vos mots : « A1, A2, A3, A4, A5 », du 24/12/2026 à 12:47. Ce tour exécute l'action A-5 : « Lancer la vague B d'ISTO 3.2 après la fusion des lots des décisions 325 et 324 ». Cette fusion était sur la branche principale à 15:45, enregistrement `4c152239` ; la campagne en est partie.

Usage (déduit) : vous retrouvez ISTO 3.2 appliqué au pilot et à la forge de conception, vous vous en servez dans vos sessions sans y penser, puis vous décidez de la version stable.

## 2. Verdict en une ligne

12 lots réunis et envoyés (`b2257263` au pilot, `106b64d` à la forge de conception) ; recette hébergée de l'état publié : verte, 357 recettes sur 357 ; recette entière du poste : 357 recettes, 1 défaut, un budget de temps déjà au bord au départ ; 2 rejeux, 4 défauts introduits relevés sur 4 ; premier envoi d'un relecteur : 76 356 jetons en médiane pour un seuil de 60 000 ; version stable non publiée.

## 3. Décisions attendues de l'humain

1 décision vous revient, et les 2 bloquants qui retiennent une suite sont datés du 24/12/2026 :

- Le retrait des 2 compétences de votre compte attend votre geste ; d'ici là, elles restent chargées hors de ce poste.
- La publication d'une version stable attend votre réponse à la décision qui suit ; d'ici là, aucun produit ne reçoit ISTO 3.2.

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

4 autres décisions du pilot attendent votre réponse : les décisions 330 à 333. Elles ne sont pas de ce tour : 2 autres sessions les ont posées le 24/12. [La restitution de la recette hébergée](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Recette%20hebergee%20verte%20lots%204%20et%205%20-%2020261225a.md) les porte toutes en entier, et y repose la décision 334.

## 4. Traité — avec sa preuve

La campagne a tourné en 3 temps : 5 lots, puis 6, puis 1 lot de relais, réunis sur une branche d'intégration et jugés ensemble par la recette entière. Chaque lot a écrit ses cas de recette avant son correctif. La session a relu chaque rapport, puis repris ce que la relecture montrait.

- **Le référentiel dit la version 3.2.0, mot pour mot du projet validé.** Ses contrôles et leurs seuils ont leur fichier, `references/ISTO-OUTILLAGE.md`. La loi n° 7 du noyau, la règle de la cascade et 8 renvois suivent.
  - preuve : contrôle du noyau PASS sur l'état réuni, 6 132 octets pour un plafond de 6 144 ; lot du texte, 4 enregistrements.
- **Une capture enregistre son fil et ses révisions datées.** La commande de capture passe en 1.1.0. Elle garde aussi le jugement d'un tour à sa première lecture.
  - preuve : recette de la capture, 37 cas avant, 53 après ; les 4 tours non jugés de décembre sont rattrapés, et le relevé du mois dit 10 captures à l'heure sur 11 tours de travail, seuil tenu.
- **Le rappel de réception nomme le fil et la commande qui l'enregistre.** Il tient en 653 caractères sur ce poste ; sa longueur suit celle du chemin du pilot.
  - preuve : recette du rappel, 61 cas avant, 66 après, dont 1 cas joué de bout en bout ; 10 échecs vus avant le correctif.
- **La fin de tour avertit d'une capture ou d'un fil absents ou tardifs.** Le gabarit de restitution passe en 2.84.0. La règle avertit, elle ne refuse jamais.
  - preuve : banc du juge 533 cas sur 533, hook de fin de tour 94 sur 94 ; les 2 tranches rejouées sur l'état réuni, aucun échec ; les 3 porteurs de la version citent 2.84.0.
- **Le test du lecteur se joue en 2 envois, et chaque passe garde l'identifiant de son relecteur.** Le premier envoi essaie l'usage, le second suit le fil dans les 2 sens et rend 3 comptes.
  - preuve : 3 cas neufs vus rouges puis verts pour l'identifiant ; recette du relecteur à 73 cas sur l'état réuni.
- **Les 3 relectures à verdict et leur référentiel des règles sont retirés, comme le projet le range au tableau de ce qui sort.** Un appel ancien reçoit un refus d'usage qui dit le retrait. Les 234 lignes d'avant restent lues au registre.
  - preuve : 66 cas sans objet retirés avec leur motif, recette de 133 à 70 cas ; relevé du registre réel identique avant et après, 382 relectures.
- **Le lancement d'un agent qui écrit avertit quand sa consigne ne recopie ni l'usage ni sa ligne du fil.** L'avertissement ne vaut que sous un référentiel en 3.2 : un produit resté en 3.1.1 n'entend rien. Le contrat d'agent décrit ces 2 rubriques, et la section « La part de cette campagne dans la demande » en sort.
  - preuve : recette du hook de lancement, 65 cas avant, 95 après ; 3 cas de la garde vus rouges avant elle.
- **Le fil d'un produit s'écrit dans sa capture, et se lit d'une seule façon.** L'ouverture avertit d'une capture sans fil. La forge de conception lit le champ `fil` d'une exigence et avertit dans 3 cas.
  - preuve : lecture commune, 24 cas, dont 12 formes que la lecture d'avant disait sans fil ; recette de la forge de conception, 23 oracles et 64 règles, verte.
- **Le relevé mensuel compte le fil et son coût, avec les 3 seuils du projet.** Le coût d'une passe se lit par course : la fiche d'un agent repris est cumulative.
  - preuve : recette du relevé, 33 cas avant, 65 après ; 4 cas du coût par course vus rouges, 220 000 jetons lus pour 148 000.
- **Les renvois du code suivent le texte.** La famille de la cascade d'un produit dit la version 3.2.0 et le rôle de fil.
  - preuve : 3 recettes, de 12 à 15 cas, de 23 à 25 et de 33 à 35.
- **Le contrat d'héritage dit ce qui change pour un produit, et ce qui ne change pas.** Ses 2 notes couvrent la vague B.
  - preuve : recettes de l'héritage, 30 et 58 cas, vertes ; contrat en 1.105.0.
- **La recette entière du soir a trouvé 3 défauts sur 358 recettes, 1 de plus qu'au départ.** 2 venaient de mes barrières du matin : leur drapeau de banc, écrit en clair, les faisait jouer par le harnais comme des recettes. Ils étaient là au départ de la campagne ; une autre session les a levés pendant ma recette. Le troisième n'y était pas : un budget de temps, 300 ms pour le hook des fiches d'agents, où ma garde de version ajoutait 20 ms d'import. Elle vit maintenant dans une bibliothèque sans dépendance.
  - preuve : recette entière du 24/12/2026, de 20:46 à 23:08, sur l'état gelé `defc7938`. Critère de découverte du harnais rejoué sur une copie du départ, 2 fichiers retenus, et sur l'état réuni, 0. Import du hook de lancement à 31 ms contre 32 au départ, sur 15 lancements alternés. 20 recettes ou tranches rejouées seules sur l'état réuni, vertes.
- **Rejouée sur l'état fusionné, la recette entière du poste compte 1 défaut sur 357 recettes : le même budget de temps.** Il est rouge dans la recette entière, et vert à 299 ms rejoué seul 2 minutes plus tard. Au calme, il tient avec 75 ms de marge, sur le code du départ comme sur celui de la campagne. Sous la charge d'une recette entière, il est au bord pour les 2. Les 2 défauts venus de mes barrières du matin ont disparu.
  - preuve : recette entière du 24/12/2026 à 23:48 au 25/12/2026 à 01:54, sur l'état fusionné `b2257263` : 357 recettes, 1 en défaut. Budget mesuré le 25/12 à 01:55 en 10 tours alternés : médianes de 224,5 ms au départ, 221,5 ms à la fusion et 221,5 ms sur la branche principale. Sous charge, le 24/12, en 4 tours alternés : 294 ms au départ, 299 ms à la fusion. 5 hausses du cliquet enregistrées, `b1531018`.
- **La recette hébergée a relevé 1 défaut de la vague B, que le poste ne voit pas.** Le rappel de réception cite le chemin du pilot. Sous le chemin de 68 caractères de la machine hébergée, il fait 729 caractères pour une borne de 700. Une autre session a corrigé la recette dans la nuit : sa borne suit le chemin au-delà de 36 caractères. Le texte du rappel n'a pas changé.
  - preuve : journaux de 3 exécutions hébergées, lus le 25/12/2026 à 00:35. Avant la fusion : 3 recettes en défaut sur 355. À la fusion : 4 sur 357. Après le lot suivant de l'autre session : 1 sur 357. Après son correctif `8840dae5`, exécution finie à 01:04 : 357 recettes sur 357, vertes, et le contrôle du registre des travaux vert.
- **La recette hébergée de mon dernier envoi de code est verte.** Cet envoi portait les 5 hausses du cliquet, mesurées sur le poste. Avant de l'envoyer, j'ai comparé chaque compte à celui du dernier journal hébergé.
  - preuve : exécution hébergée de l'enregistrement `a57ef2ee`, finie le 25/12/2026 à 03:11 et lue à 03:35 : 357 recettes sur 357, cliquet tenu, contrôle du registre des travaux vert.
- **2 demandes réelles rejouées de la capture à la remise.** Les 4 défauts introduits exprès sont relevés, levés à la correction, et comptés au registre à part des passes réelles.
  - preuve : 6 passes consignées, le relevé du registre compte 6 lignes de rejeu, 2 tests du lecteur, 4 passes du fil et 44 ruptures ; la note livrée donne le détail et le coût de chaque passe.
- **Les rejeux ont trouvé un manque réel dans un livrable du matin.** Le mode opératoire ne disait pas ce que la mesure d'une forme bornée ne voit pas. La phrase y est.
  - preuve : `references/TODO-FORGE.md`, 1 phrase ajoutée ; le troisième envoi du relecteur le relevait.
- **La forge de conception est envoyée, et son skill installé sur le poste.** Le skill des exigences passe en 1.16.0.
  - preuve : envoi `f7ce3a6..106b64d` ; contrôle des skills FAIL avant l'installation sur 2 fichiers, PASS après.
- **12 lots accueillis et ingérés au fil du tour.** 9 viennent de Produit-68, 2 de Produit-94, 1 de Produit-12. Dans ce dernier, 2 noms de tiers d'un cabinet sont remplacés par leur rôle avant l'accueil. Aucun dépôt privé relevé.
  - preuve : 31 sujets entrés en candidat ; à chacun des 7 accueils, contrôle du registre PASS, boîte d'entrée PASS, 40 produits ; sas vide le 25/12/2026 à 02:12.
- **Les 13 arbres de travail de la campagne sont retirés.** 12 étaient au pilot, 1 à la forge de conception. Chacun était propre, et son contenu publié.
  - preuve : relevé puis retrait par l'outil du pilot, le 25/12/2026 à 02:00 : 13 retirés, 0 échec, 0 gardé.
- **Registre à jour.** Le sujet de la vague B est clos avec ses recettes et ses limites. 9 restes sont inscrits, dont la décision de publication.
  - preuve : 12 événements écrits ; contrôle du registre PASS, rejoué le 25/12/2026 à 03:49.
- **Capture enregistrée avant toute écriture, fil enregistré en retard puis révisé.** La commande du fil naît de ce tour : le fil date de 20:48. Il se rattache à la capture de votre message de 12:47, dont celle de ce tour est la suite ; l'outil mesure donc son retard sur l'écriture de 12:59. Sa révision de 23:55 dépasse la page de 78 signes, et l'outil le dit.
  - preuve : capture C-fef9d922-7 à 15:46, ordre « à l'heure » ; fil F-fef9d922-1, 5 lignes en vigueur, 1 révision.

Test du lecteur : réussi après 3 corrections

Le résultat ci-dessus est celui de la note livrée. Le premier relecteur a échoué à décider avec elle : elle se disait preuve du critère entier et n'en couvrait qu'une condition. 3 corrections plus tard, un relecteur neuf tient cette condition pour remplie.

Cette restitution a passé le même test, en 2 envois. Au premier, le relecteur accomplit l'usage et relève 3 défauts, corrigés : la condition de la recette entière dite tenue, le nombre de décisions, un sélecteur à 2 sens. Au second, il suit le fil dans les 2 sens : 2 promesses non tenues, 9 orphelins, 5 liens qui ne tiennent pas.

Le fil est révisé en conséquence : 3 lignes révisées, 2 lignes ajoutées pour la publication et pour les suites de vos autres actions. 1 promesse reste non tenue : la recette entière sans rouge de plus, pour les 2 raisons dites en tête. 1 lien vise l'outil lui-même : la commande de capture dit « citée » une pièce dont un seul mot vient de vous. C'est inscrit au registre.

Après les verdicts des 2 recettes, un relecteur neuf a rejoué le premier envoi sur le texte mis à jour. Il accomplit l'usage : à votre place, il retiendrait l'option (a). Ses 2 réserves sont levées dans le texte : ce que j'ai écrit dans les rejeux, et la condition de lancement de la vague B.

Mesuré sur : les rapports des 12 lots, les journaux de recette de la branche d'intégration, les sorties des 2 recettes entières et les journaux de 3 exécutions hébergées, relus à 02:11, périmètre 12 lots, 358 puis 357 recettes et 11 contrôles neufs ou étendus.

## 5. Non traité — avec son motif

- **La version stable** — motif : dependance_bloc_3, elle attend votre réponse à la décision du bloc 3.
- **Le retrait des 2 compétences de votre compte** — motif : dependance_externe, le client refuse ce retrait et aucun outil de navigateur n'est ouvert à cette session ; action A-1 et guide en tête.
- **L'allègement de la passe du relecteur** — motif : hors_mandat, le projet vous rend cette décision au seuil ; inscrit au registre.
- **Le sort de l'indicateur de qualité des agents** — motif : hors_mandat, son écrivain est sorti avec les relectures à verdict ; inscrit au registre.
- **Le faux positif du contrôle des calculs sur le gabarit de restitution** — motif : hors_perimetre, il vit dans `digit-ai-forge-agents` ; inscrit au registre.
- **Le tri des 31 sujets entrés des lots** — motif : hors_perimetre, le tri des candidatures n'est pas dans votre réponse.
- **Les 2 restes des barrières du matin** — motif : hors_mandat, sans réponse de votre part ; actions A-6 et A-7.
- **Le budget de temps du hook des fiches, au bord de sa limite** — motif : hors_mandat, la recette qui le juge ne se retouche pas pour passer, et alléger le hook est un travail à part ; inscrit au registre.
- **Les décisions 330 à 333** — motif : hors_perimetre, 2 autres sessions les tiennent et la restitution de la recette hébergée les porte en entier.

## 6. Écarts à la lettre

- **J'ai lu « partent » à l'envers.** Le projet dit que les 3 relectures à verdict « partent avec leur référentiel de règles ». J'ai écrit au lot du test du lecteur de les envoyer avec ce référentiel. Il l'a fait, en signalant le doute. Un lot a défait cet enregistrement, un autre a fait le retrait qui était dû. Part perdue : 1 enregistrement fait puis défait ; le retrait a pris 2 lots de plus, 177 minutes d'agent.
- **4 arbres de travail de la campagne ont été retirés par le nettoyage d'une autre session, à 15:57.** Je n'avais pas posé leur marqueur d'occupation. Aucun agent n'avait encore écrit ; les arbres ont été recréés et marqués à 16:00.
- **3 lots ont atteint leur borne de 90 minutes.** Le poste portait 3 sessions, et 2 recettes ont duré de 38 à 58 minutes. Un lot a rendu un correctif prêt mais non enregistré ; je l'ai posé et rejoué. Un sujet restait à faire ; je l'ai pris.
- **J'ai publié avant que la recette entière soit rejouée.** Le projet demandait une recette entière sans rouge de plus qu'au départ. Celle du soir en compte 3, dont 2 déjà là au départ. J'ai corrigé, rejoué seules les 20 recettes ou tranches touchées, puis fusionné et envoyé. La recette entière dure plus de 2 heures sur ce poste chargé. Rejouée sur l'état fusionné, elle a rendu son verdict le 25/12 à 01:54. Rien n'y demande d'annuler la fusion.
- **Je n'ai pas lu la recette hébergée après mon envoi de 23:40.** Elle a fini le 25/12 à 00:19, avec 1 recette rouge de plus, venue de la vague B. Une autre session l'a lue, a corrigé la recette et me l'a signalé. J'ai relu les 3 journaux à 00:35.
- **J'ai accepté une baisse au cliquet des recettes.** La recette du relecteur passe de 124 à 73 cas : ce sont les cas des 3 relectures retirées. C'est un geste écrit, dit ici.
- **J'ai accueilli et ingéré 12 lots, hors de l'action A-5 :** c'est votre mandat permanent du 23/12 sur les lots du sas.
- **Cette restitution s'affiche plusieurs fois, et je l'ai complétée après sa remise.** Un message d'une autre session, reçu après la remise de 03:38, rouvre le tour ; le juge de fin de tour exige alors la restitution entière. Cette version ajoute 4 faits relevés depuis : la recette hébergée de mon dernier envoi de code, ce défaut d'affichage, la tâche de nuit et 2 lignes de registre. Le défaut est inscrit au registre.
- **10 gestes hors des règles de saisie, sans dommage.** 5 sont de la session, comptés dans sa transcription : 3 commandes `node -e` ou `node -p`, et 2 fichiers écrits par un bloc de texte collé dans une commande, vérifiés après coup. 5 agents en ont déclaré 1 chacun.
- **Le projet estimait la campagne à une journée de session.** Mesuré aux fiches des 17 agents de la campagne : 730 minutes cumulées, 313 millions de jetons traités, relectures de cache comprises.

## 7. Risques

- **Le seuil de coût d'une passe ne sera pas tenu.** Les 4 premiers envois mesurés vont de 72 327 à 78 068 jetons, pour 60 000. Le relevé du mois, qui compte aussi les envois de reprise, dit 103 264 jetons en médiane sur 8 passes.
  - signal : la ligne du seuil au relevé mensuel, qui dira « non tenu » à 20 livrables testés.
  - parade : la décision vous revient alors ; l'action A-10 l'avance, en mesurant une passe allégée.
- **Le fil n'a encore que 2 passes réelles, toutes 2 de cette nuit.** La restitution d'une autre session y a 5 ruptures relevées, celle-ci 16. Les autres comptes viennent des 2 rejeux : leurs demandes sont réelles, mais j'y ai introduit moi-même les défauts à trouver.
  - signal : la ligne des passes du fil au relevé mensuel, qui compte 1 livrable testé le 25/12 à 02:11.
  - parade : les 5 tours réels que la décision du bloc 3 propose.
- **Une vue de cascade déjà générée chez un produit dira « en écart ».** Son texte généré a changé.
  - signal : `generer-vue-cascade --verifier` chez ce produit, après une version stable.
  - parade : la régénérer ; aucun contrôle ne l'impose.
- **L'avertissement de fin de tour donne sa commande en chemin relatif.** Elle marche au pilot, pas chez un produit.
  - signal : un produit sous 3.2 qui suit l'avertissement et reçoit « fichier introuvable ».
  - parade : inscrit au registre, à corriger avant toute version stable.
- **Le budget de temps du hook des fiches reste au bord de sa limite : il a rougi les 2 recettes entières de la nuit.** Au calme, il tient à 222 ms en médiane. Sous la charge d'une recette entière, il mesure 299 ms rejoué seul, pour 300. Le code du départ se comporte de même.
  - signal : la recette des fiches d'agents rouge sur son cas de budget, à une recette entière.
  - parade : inscrit au registre ; le code d'avant la campagne le dépasse aussi sous charge.
- **Le poste ne voit pas un défaut qui dépend du chemin ou du système.** La recette hébergée en a relevé 1 cette nuit. Elle est verte depuis le 25/12 à 01:04.
  - signal : une exécution hébergée rouge après un envoi.
  - parade : lire son journal après chaque envoi de code ; fait pour l'envoi de 02:17, pas pour celui de 23:40.
- **La tâche de nuit joue la porte de version stable sur l'état publié, qui porte maintenant la vague B.** Son dernier vert, le 25/12 à 01:55, jugeait un candidat parti à 23:11, avant la fusion. Il ne dit rien de la version 3.2 d'ISTO.
  - signal : un appel « porte verte » de la tâche de nuit, sur un candidat construit après le 24/12 à 23:40.
  - parade : cette tâche joue la porte en essai et ne publie rien ; publier ce candidat revient à l'option (b) de la décision du bloc 3.
- **Un sigle de 4 lettres d'un produit privé figure dans 7 fichiers du pilot.** Il sert de préfixe à son hôte de test ; les tables de noms ne le connaissent pas.
  - signal : aucun à l'accueil ; je l'ai vu en lisant le lot du 24/12 à 21:19.
  - parade : inscrit au registre, avec le sujet du même défaut qui attend votre décision depuis le 17/10.

## 8. Prochaines actions

Les sélecteurs gardent leur numéro de la restitution précédente. A-1, A-6 et A-7 y étaient déjà ; A-8, A-9 et A-10 sont neuves. A-5, la vague B, est faite et sort du tableau. Les 6 actions attendent votre mot.

Ordre : A-1 d'abord, parce que les copies restent chargées ailleurs ; A-8 suit votre réponse à la décision ; A-9 et A-10 avant toute version stable, parce qu'elles touchent ce que les produits recevront ; A-6 avant A-7, parce qu'elle protège du code.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Supprimer `digit-ai-page-html` et `digit-ai-fiches-html` des compétences de votre compte claude.ai | à lancer | TF-3291 | manuelle_utilisateur | acces : identité de la session, `claude plugin uninstall digit-ai-page-html@synced` rend exit 1 le 24/12 à 14:47, « cannot be uninstalled here » ; API de la plateforme, aucune clé d'API dans la session (test de `ANTHROPIC_API_KEY`, exit 1) ; automatisation du dépôt, aucun script n'ouvre la page des compétences (`git grep`, exit 1) ; navigateur, aucun outil de navigation n'est ouvert à cette session ; re-mesuré le 25/12 à 01:09, les 2 compétences sont encore listées | guide en tête ; source : `https://support.claude.com/fr/articles/12512180-getting-started-with-skills-on-claude-ai`, lue le 24/12/2026 | si rien n'est fait : une session d'un autre poste juge encore une page avec l'ancien contrôle |
| A-6 | Laisser en place, dans du code, une forme bornée collée à un souligné, et la rendre aux refus | à lancer | TF-3447 | auto_ia | hors_mandat : constat du matin, sans réponse de votre part | `todo/anonymiser-entrant.mjs` | si rien n'est fait : un nom borné réécrit un identifiant de code au premier enregistrement qui le porte |
| A-7 | Compter en défaut, à l'ouverture du poste, une table du canal étendue et non envoyée | à lancer | TF-3446 | auto_ia | hors_mandat : reste du matin, sans réponse de votre part | `bootstrap.mjs` | si rien n'est fait : une table étendue par une fiche d'agent reste sur un poste qui n'ingère pas |
| A-8 | Appliquer la version 3.2 au pilot sur 5 tours réels, puis vous rendre le relevé des captures, des ruptures et du coût | à lancer | TF-3496 | auto_ia | dependance_bloc_3 : votre réponse à la décision de publication | `node scripts/premier-coup-juste.mjs --depuis 2026-12` | si rien n'est fait : la version stable se décide sans mesure sur un tour réel |
| A-9 | Corriger la commande que donne l'avertissement de fin de tour, pour qu'elle marche chez un produit | à lancer | TF-3495 | auto_ia | hors_mandat : constat d'un agent de la campagne | `oracles/oracle-synthese.mjs` | si rien n'est fait : un produit sous 3.2 reçoit un remède qui échoue |
| A-10 | Alléger la passe du relecteur, en lui donnant ses pièces dans la consigne, et la mesurer sur les 2 rejeux | à lancer | TF-3492 | auto_ia | hors_mandat : le projet vous rend cette décision quand le seuil n'est pas tenu | `scripts/relecture-intention.mjs` | si rien n'est fait : chaque passe coûte un quart de plus que le seuil, sans mesure d'une autre forme |

## 9. Traces

- Texte et outillage : `references/INTENTION.md`, `references/ISTO-OUTILLAGE.md`, `references/RELECTURE-INTENTION.md`, `gabarits/RESTITUTION.md`, `gabarits/HERITAGE.json`, `gabarits/AGENT-CAMPAGNE.md`, `gabarits/CAPTURE-PRODUIT.md`.
- Commandes : `scripts/capture.mjs`, `scripts/relecture-intention.mjs`, `scripts/premier-coup-juste.mjs`.
- Contrôles : `oracles/hook-lexique.mjs`, `oracles/hook-flotte.mjs`, `oracles/hook-restitution.mjs`, `oracles/oracle-synthese.mjs`, `oracles/hook-ouverture.mjs`, `oracles/lib-fil-capture.mjs`, `oracles/lib-referentiel-isto.mjs`, `oracles/oracle-cascade-isto.mjs`.
- Retiré : `references/RELECTURE-INTENTION-REGLES.json`.
- Pilot : fusion `b2257263` sur la branche principale, 53 enregistrements en avance rapide le 24/12/2026 à 23:38, départ `41e90cb9`, envoi vérifié à 23:40.
- Recettes entières du poste : états `defc7938` et `b2257263` ; leurs comptes sont au registre des travaux, sujet TF-3358.
- Recette hébergée : exécutions 51675512945, 51680003453 et 51681879420 du dépôt du pilot, avant la fusion, à la fusion et après ; exécution 51686323361, verte, sur le correctif `8840dae5` d'une autre session.
- Recette hébergée de mon dernier envoi de code : exécution 51700394612, verte, sur l'enregistrement `a57ef2ee`.
- Envois d'après la remise : `26ca6c55`, 2 lignes de registre, puis cette synthèse complétée ; ils ne portent ni code ni recette, et leurs exécutions hébergées ne sont pas lues.
- Forge de conception : `oracles/oracle-tracabilite.mjs` 1.6.0, envoi `f7ce3a6..106b64d`.
- Lots : 12 lots et leurs sidecars sous `input/00-retours/`, enregistrements `41e90cb9`, `59249fc2`, `55fb7b9a`, `f1006f41`, `b1c4f6fb`, `dcfac5a2` et `da457694`.
- Registre des travaux : TF-3358 clos ; TF-3492 à TF-3499 et TF-3504 inscrits ; 31 sujets entrés des lots.
- Registre des tests du lecteur : `todo/relectures-intention.jsonl`, 8 lignes du 24/12/2026, de RI-20261224-02 à RI-20261224-09 ; 3 lignes du 25/12/2026 pour cette restitution, de RI-20261225-04 à RI-20261225-06.
- Capture du tour : C-fef9d922-7 et son fil, dossier d'utilisateur du poste.
- Note livrée : `output/03-etudes/Digit-AI - Note - Rejeux de la vague B d ISTO 3.2 - 20261224o.md`.
- Projet validé : `output/03-etudes/Digit-AI - Proposition - ISTO 3.2 projet de referentiel - 20261223b.md`.
- Restitution précédente : `output/04-plans/Digit-AI - Synthese Mandat - Trois barrieres d ingestion posees et six lots ingeres - 20261224g.md`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - ISTO 3.2 vague B appliquee au pilot - 20261225b.md`.

Réponse recommandée : 334a, A6, A7, A9, A10

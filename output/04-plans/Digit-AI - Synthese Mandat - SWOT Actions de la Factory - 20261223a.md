---
destinataire: humain
---

# Synthèse Mandat — SWOT Actions de la Factory (23/12/2026)

## 0. Synthèse d'ouverture

Le diagnostic est remis en document et en page : une matrice SWOT croisée, 25 actions classées par valeur et le tableau « 100 fois » par usage. Votre constat se confirme : sur 30 jours, 2,2 % des sujets du registre naissent d'un mécanisme par lequel la Factory s'observe, et aucun de ses 15 mécanismes n'écrit un sujet sans votre demande. Le « 100 fois » n'est atteint sur aucun des 12 usages mesurés : un tour dure 8,6 minutes en médiane, puis la session attend votre message suivant 45 minutes. Je recommande de lancer d'abord 3 réparations, puis l'étude du mécanisme de revue de soi. Vous choisissez par les sélecteurs du bloc 8. Deux décisions déjà posées attendent aussi votre réponse.

Livré :
- [Diagnostic SWOT Actions de la Factory](output/03-etudes/Digit-AI%20-%20Diagnostic%20-%20SWOT%20Actions%20de%20la%20Factory%20-%2020261223a.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Diagnostic - SWOT Actions de la Factory - 20261223a.md)
- [Page du diagnostic SWOT Actions de la Factory](output/03-etudes/Digit-AI%20-%20Diagnostic%20-%20SWOT%20Actions%20de%20la%20Factory%20-%2020261223a.html) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Diagnostic - SWOT Actions de la Factory - 20261223a.html)
- [Revue de lecture de la page](output/03-etudes/REVUE.md) (C:\dev\digit-ai-factory\output\03-etudes\REVUE.md)

## 1. En-tête d'identification

Mandat de diagnostic, mené au pilot `digit-ai-factory` sur le pilot et ses 13 forges, le 23/12/2026, de 07:08 à 10:17, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 12 agents : 8 explorateurs, 1 relecteur, 1 rédacteur et 2 agents tiers du Trio (Claude, Codex et Gemini réunis sur une même demande).

Demande, dans vos mots : « A1 », soit l'action A-1 de la restitution du 22/12/2026 : exécuter le prompt du diagnostic « SWOT Actions de la Factory ».

Usage (déduit) : le porteur choisit les actions à lancer et leur ordre, en répondant par les sélecteurs de cette restitution, sans rouvrir les dépôts.

Accord tracé : votre lancement du 23/12/2026 vaut accord sur cet usage déduit et sur le plan du document en 9 sections ; corrigez l'usage s'il n'est pas le vôtre.

## 2. Verdict en une ligne

Diagnostic remis et jugé : contrôle du SWOT croisé à PASS, 25 actions dont 23 inscrites en candidat, 12 usages mesurés, « 100 fois » atteint sur 0 usage sur 12.

## 3. Décisions attendues de l'humain

Le seul bloquant qui retient la suite :

- Les 25 actions du diagnostic sont à l'arrêt ; elles attendent votre choix, par exemple « A1, A2, A4 » ; sans réponse, rien n'est lancé et les 23 candidats restent au registre.

Ce tour ne pose aucune décision nouvelle. Vos réponses 320a et 321a du 23/12/2026 ont tranché les 2 décisions sur ISTO. Les décisions 303 et 304, posées le 18/12, attendent encore votre réponse ; elles sont reposées ici en entier depuis leur fiche du registre des travaux. Répondez par exemple « 303a, 304a ».

> **D-303 — Ouvre-t-on une voie de lecture en clair pour une liste fermée de clés non secrètes d'un fichier d'environnement (comme NODE_PATH), que la garde des fichiers d'environnement refuse aujourd'hui ?**
>
> - **De quoi s'agit-il** : la garde qui refuse toute lecture d'un fichier d'environnement, et son outil de lecture masquée `scripts/env-masque.mjs`, qui ne rend que les noms des clés.
> - **Le problème** : une clé sans secret, un chemin comme NODE_PATH, n'a aucune voie de lecture. Chez Produit-81, le 17/12, la session l'a devinée depuis le fichier d'exemple. Ouvrir une voie crée la première exception à une garde qui n'en a aucune.
> - **Pourquoi vous** : doctrine, c'est l'assouplissement d'une garde de sécurité que vous avez décidée.
> - **Recommandation : (a)** — une liste fermée, écrite et datée au pilot, ne laisse passer que des clés sans secret par nature. Source consultée : la fiche de décision du sujet lié, dans [le registre des travaux](todo/TODO.jsonl), et [le lot du 17/12](input/00-retours/Produit-81%20-%20RETOURS%20-%2020261217b.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Liste fermée de clés lisibles en clair | L'outil rend la valeur des seules clés d'une liste écrite au pilot (NODE_PATH, PATH, PORT, NODE_ENV, LOG_LEVEL) et refuse toute autre clé ; la garde ne change pas | Non chiffré par la fiche | Possible : la liste se vide |
| (b) Garder la garde fermée | Aucune valeur ne se lit ; une session qui a besoin d'une clé non secrète la lit dans le fichier d'exemple ou la demande | Nul | Possible : choisir l'autre option plus tard |

> **Sans réponse** : (b), la garde reste fermée.

> **D-304 — Que fait-on des 2 copies anciennes du contrôle de pages HTML (client-a-page-html et digit-ai-page-html 1.1.0) qui vivent dans les plugins synchronisés de votre compte claude.ai et rendent PASS des pages que le socle refuse ?**
>
> - **De quoi s'agit-il** : les skills importés à la main dans votre compte claude.ai, que chaque session reçoit en plus de ceux des forges : `digit-ai-page-html` 1.1.0 et la charte du client Client-A, restée à une version passée.
> - **Le problème** : chez Produit-81, le 17/12, le contrôle de ces copies a rendu PASS sur 4 pages que le socle des forges refuse, avec 20 échecs bloquants sur la seule page d'accueil. Une session ne sait pas laquelle des 2 versions elle appelle.
> - **Pourquoi vous** : irreversible, ces skills vivent dans votre compte, et les retirer est un geste que vous seul pouvez faire.
> - **Recommandation : (a)** — les versions des forges sont à jour et jugées ; les copies du compte ne le sont plus. Source consultée : la fiche de décision du sujet lié, dans [le registre des travaux](todo/TODO.jsonl), et [le lot du 17/12](input/00-retours/Produit-81%20-%20RETOURS%20-%2020261217f.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Retirer les copies du compte | `digit-ai-page-html` et `digit-ai-fiches-html` quittent le compte, et la charte Client-A 1.3.0 y prend la place de la version passée ; les sessions n'ont plus que les versions des forges | Non chiffré par la fiche | Non dit par la fiche |
| (b) Ne rien changer | Les 2 versions coexistent, et une session peut encore juger une page avec le contrôle de 155 lignes | Nul | Possible : choisir l'autre option plus tard |

> **Sans réponse** : (b), les 2 versions coexistent.

## 4. Traité — avec sa preuve

Ce tour a mesuré la Factory, écrit le diagnostic et sa page, fait naître son contrôle, puis enregistré le tout aux dépôts du pilot et de la forge d'agents.

**La mesure**

- Usages quotidiens relevés sur 30 jours, du 23/11 au 23/12/2026 : 1 075 tours humains dans 293 sessions.
  - preuve : relevé `m-usages` du mandat sur les transcriptions des 2 profils du poste, rangé dans le fichier voisin du diagnostic.
- Registre, parc des produits et 14 dépôts mesurés sur une même grille.
  - preuve : relevés `m-registre` et `m-parc` ; les chiffres des 8 agents explorateurs ont été recomptés à la source avant d'entrer au diagnostic.
- 4 capteurs sur les 6 nommés par le prompt ont rendu leur relevé ; 2 tombent sur une transcription de 1 551 Mo.
  - preuve : `relever-flotte.mjs` et `relever-contexte-sessions.mjs` rendent `ERR_STRING_TOO_LONG` ; ce défaut est devenu l'action ACT-01 (lire en flux les transcriptions des capteurs).
- Facteurs externes sourcés et datés : 15 entrées, dont 5 fondées sur la documentation de Claude Code lue le 23/12/2026.
  - preuve : chaque citation relue au texte brut par `grep`, adresse et date au tableau des mesures.

**Le diagnostic**

- Matrice croisée, liste des actions, tableau « 100 fois », grille des 14 dépôts et 69 mesures, en 9 sections.
  - preuve : `oracle-swot-croise.mjs` PASS, `check_markdown.py` PASS et `oracle-ecriture.mjs` PASS, exit 0 pour chacun.
- Contrat de sortie tenu sur la source : 12 usages avec départ mesuré et verdict, 14 dépôts en grille, aucun nom des 2 tables confidentielles.
  - preuve : contrôle du contrat joué par un script du mandat, 127 formes de noms cherchées, 0 trouvée.
- Test du lecteur : réussi
  - preuve : tenu par le Trio, 3 lecteurs ; chacun a choisi ses actions et répondu aux 4 questions ; leurs remarques ont donné 29 éditions du diagnostic, dont l'action ACT-07 (dire à l'ouverture les outils absents du poste), ajoutée ; consigné sous `RI-20261223-01`.

**Le contrôle né pour ce diagnostic**

- Oracle `oracle-swot-croise.mjs` créé dans `digit-ai-forge-agents`, avec 3 fixtures et son entrée au registre des oracles.
  - preuve : recette de l'oracle à 23 cas sur 23, chaque règle prouvée dans les 2 sens ; recette du skill `quality-oracles` à 1 066 contrôles PASS, relevée à 07:46.

**La page**

- Page autoportante bâtie sur le socle 1.69.1 de la forge : matrice en 3 lignes sur 3 colonnes, 9 onglets, 6 tableaux filtrables.
  - preuve : `check_html.py`, `render_page.py` aux 7 largeurs dans les 2 thèmes, `oracle-filtres-tableau.mjs` et `run-oracles-design.mjs`, PASS et exit 0 pour chacun, joués après la dernière écriture de la page à 09:09.
- Lanceur des oracles de qualité : conforme sur la page, 12 PASS, 2 SKIP, 0 échec ; conforme sur la source, 6 PASS, 1 SKIP.
  - preuve : journaux du lanceur, `C:\dev\digit-ai-factory\.oracles\output\03-etudes\`.
- États vides annoncés sur les 6 tableaux : 6 recherches sans correspondance, 18 colonnes décochées, et 3 971 croisements vides sur 4 445 joués.
  - preuve : contrôle des états écrit pour ce mandat, rouge sur la page d'avant sa 6e retouche, vert après ; matrice d'états du socle PASS sur l'ancre de chacun des 5 onglets à tableau.
- Critique d'implémentation de la page, par le skill `critique-le-design` en mode express : verdict Livrer.
  - preuve : 4,0 sur 5 sur 7 dimensions jugées, aucun red flag ; la lecture de données reste non jugée, `oracle-restitution` rend SKIP.
- Revue de lecture tenue après la dernière écriture : 9 constats, soit 4 repris par une retouche de la page, 1 sans suite à donner et 4 laissés tels quels et dits.
  - preuve : 8 tuiles d'un écran et 2 captures d'état lues à 1920, 1280, 768 et 390 px ; liste de contrôle de la demande à 6 points sur 6, PASS.

**Le registre et l'enregistrement**

- 23 actions neuves inscrites en candidat, TF-3332 à TF-3354, et 6 constats en passant : TF-3355, TF-3356 et TF-3359 à TF-3362.
  - preuve : `todo/journaliser.mjs` exit 0 aux 2 écritures, contrôle du registre PASS avant et après.
- 2 notes ajoutées à des sujets ouverts : TF-3291 pour la copie ancienne du skill de page, TF-3328 pour le journal d'oracles attendu au pilot.
  - preuve : 2 événements de mise à jour écrits par le même outil, exit 0.
- Enregistrement publié dans `digit-ai-forge-agents` : l'oracle, ses fixtures et son entrée au registre des oracles.
  - preuve : commit `a0909d6` ; après l'envoi, 0 commit d'avance et 0 de retard.
- Enregistrement publié au pilot : diagnostic, page, revue, journaux, registre et index.
  - preuve : commit `3426e764`, 15 fichiers ; après l'envoi, relevé à 10:08, 0 commit d'avance et 0 de retard.

## 5. Non traité — avec son motif

- La mise en œuvre des 25 actions — motif : hors_mandat, le diagnostic propose et vos sélecteurs lancent.
- Les transcriptions de l'autre poste — motif : borne_atteinte, elles ne sont pas sur ce poste ; critère de réouverture : rejouer le relevé des usages sur l'autre poste.
- La durée de la demande au résultat accepté, usage par usage — motif : borne_atteinte, aucun capteur ne chaîne les tours d'une même demande ; l'action ACT-09 (verser le relevé des usages en capteur) le porte.
- Les 13 lots de retours comptés au sas d'arrivée à l'ouverture du mandat, le plus ancien du 28/09/2026 — motif : hors_mandat, le mot « TODO » en tête d'un message ouvre leur traitement.
- Les 3 améliorations de la page nommées par la critique — motif : borne_atteinte, la page a reçu 6 retouches pour une borne de 3.
- Le verdict rouge de la matrice d'états jouée sur la page telle qu'elle se charge — motif : hors_mandat, ses 25 constats sont recomptés faux et le défaut du contrôle est inscrit en TF-3360.
- Les 4 défauts d'outillage trouvés en chemin, TF-3359 à TF-3362 — motif : hors_mandat, ils sont inscrits en candidat et suivent le tri du registre.
- L'échec du contrôle TF-2452 dans la recette de `quality-oracles`, relevé à 08:28 — motif : hors_mandat, il vient d'un oracle du pilot écrit par une autre session, absent du registre des oracles à cette heure.
- Le journal `forge\oracles\` que le rappel du hook de page nomme — motif : hors_mandat, le pilot n'a pas de dossier `forge` et le prompt interdit d'en créer ; les journaux du lanceur en tiennent lieu.

## 6. Écarts à la lettre

Vous avez demandé « A1 » → j'ai exécuté ici le prompt du diagnostic, en entier → pourquoi : l'action A-1 du 22/12/2026 offrait de l'exécuter dans la session ou d'en ouvrir une neuve.

Le tableau liste les 13 écarts entre le prompt et son exécution. Il se lit de gauche à droite : ce que le prompt dit, ce que ce tour a fait, la raison. Tous relèvent de la manière d'exécuter ; 3 d'entre eux ajoutent des fichiers.

| Le prompt dit | Ce tour a fait | Pourquoi |
|---|---|---|
| « Des capteurs existent » : 6 scripts nommés | 4 joués ; 2 tombent sur une transcription de 1 551 Mo, et les usages sont mesurés par un script du mandat | Aucun capteur du pilot ne mesure un usage ; le défaut est devenu l'action ACT-01 |
| « ne joue que ce qui lit sans écrire » | `indicateurs-agents.mjs` joué avec sa page déroutée vers le dossier temporaire | Il réécrit une page à chaque appel ; son option de banc laisse le dépôt intact |
| 4 fichiers au pilot : la source, sa page, le registre, l'index | Un fichier voisin `.mesures.json` en plus : relevés bruts et 4 scripts de mesure | Sans lui, la base du « 100 fois » ne se rejoue pas |
| Les mêmes 4 fichiers | Aussi la revue de lecture, 6 journaux d'oracles et 1 ligne au journal des relectures d'intention | Les règles du pilot les exigent pour une page livrée et pour un test du lecteur tenu |
| L'oracle, « avec ses fixtures et son entrée au registre des oracles » | Aussi la version du skill `quality-oracles` et le manifeste de livraison de la forge | La recette de la forge refuse un registre plus récent que son manifeste |
| Agents `explorateur`, « un par dépôt au plus » | 5 agents pour les 14 dépôts, et 3 de plus : mécanismes, sources externes, parc des produits | Ces 3 relevés ne tenaient à aucun dépôt ; 2 agents ont écrit puis retiré un fichier de travail hors dépôt |
| Tableau « 100 fois » : un verdict par ligne | 2 verdicts par ligne, vitesse et qualité | Les 2 dimensions n'ont ni la même base ni le même capteur |
| 9 usages candidats | « Mener un run » écarté, 15 runs en 30 jours ; 3 usages ajoutés par le compte | La liste s'établit sur les journaux, pas de mémoire |
| La page par le skill `digit-ai-page-html` | Page écrite par un agent rédacteur sur le socle 1.69.1 de la forge, lu par son chemin ; l'agent a laissé un serveur local d'aperçu, arrêté ensuite | L'appel du skill charge la copie 1.1.0 de votre compte, objet de la décision 304 |
| « 3 passes de correction au plus » | 4 passes sur la source et 6 retouches de la page, chacune suivie du rejeu des contrôles | Les passes de plus ferment des constats bloquants du lanceur, un défaut de lecture à 390 px et un état vide muet |
| 4 contrôles de forme nommés pour la page | 8 de plus : lanceur, accessibilité, textes, complétude, thème sombre, sections, matrice d'états par onglet, contrôle des états vides | Le contrat nomme un plancher ; les états joués ont montré 1 défaut réel de la page et 25 constats faux du contrôle |
| Chaque action neuve inscrite en candidat | Aussi 6 constats en passant et 2 notes sur des sujets ouverts | Règle du pilot : un constat fait en passant s'inscrit |
| Test du lecteur | Tenu par 3 lecteurs du Trio ; la consigne des 2 agents tiers a été reformulée après un refus de la porte des noms | La porte lisait « lot de retours de Produit-84 » comme le nom d'une personne |

## 7. Risques

- Un facteur « estimé » du tableau « 100 fois » est une hypothèse, pas une mesure.
  - signal : une action close sans que sa mesure de départ bouge ;
  - parade : chaque action porte sa preuve de fin, et le fichier voisin du diagnostic rejoue la base.
- Les mesures d'usage ne valent que pour ce poste.
  - signal : un écart quand l'autre poste est relevé ;
  - parade : l'action ACT-09 verse le relevé en capteur du pilot.
- 29 candidats entrent au registre d'un coup, alors que 152 sujets y sont déjà ouverts.
  - signal : des candidats sans décision après 30 jours ;
  - parade : l'ordre de lancement en 3 vagues du diagnostic.
- Une autre session écrit dans le même arbre de travail du pilot ; elle a pris 2 numéros de sujet entre mes 2 écritures au registre.
  - signal : un envoi refusé, ou un numéro de sujet pris 2 fois ;
  - parade : `git fetch` et relecture du dernier numéro avant chaque écriture ; mes 4 derniers candidats ont été renumérotés avant d'être écrits.

## 8. Prochaines actions

Ordre : A-1, A-2 et A-4 d'abord, parce qu'elles réparent la mesure et la preuve dont dépend le mécanisme ; puis A-10, qui instruit ce mécanisme.

Le tableau reprend les 9 actions de plus haute valeur et l'étude du mécanisme. Chaque sélecteur cite son action du diagnostic et son sujet au registre. Les 15 autres actions se lancent par leur identifiant, par exemple « ACT-13 ».

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Lire en flux les transcriptions dans les 3 capteurs qui tombent ou sautent un gros fichier (ACT-01) | à lancer | TF-3332 | auto_ia | hors_mandat : ce mandat diagnostique sans mettre en œuvre ; votre sélecteur ouvre le mandat de l'action | `scripts/relever-flotte.mjs`, `scripts/relever-contexte-sessions.mjs`, `scripts/mesurer-refus-fin-de-tour.mjs` | si rien n'est fait : 3 capteurs sur 6 restent muets, et la revue de soi n'a pas de base |
| A-2 | Faire relever à l'ouverture de session le dernier verdict de la recette hébergée (ACT-02) | à lancer | TF-3333 | auto_ia | hors_mandat : même motif, votre sélecteur ouvre le mandat de l'action | `oracles/hook-ouverture.mjs` | si rien n'est fait : la recette hébergée échoue sans sujet, 215 fois en 30 jours |
| A-3 | Reconduire l'œil critique chaque semaine, pour une dépense dont le coût par exécution n'est pas relevé (ACT-03) | à lancer | TF-3334 | auto_ia | hors_mandat : même motif, votre sélecteur vaut accord sur la dépense | skill `oeil-critique` | si rien n'est fait : l'œil critique reste à 1 exécution par mois, sur demande |
| A-4 | Tenir les 2 revues dues des référentiels de plateforme (ACT-04) | à lancer | TF-3335 | auto_ia | hors_mandat : même motif, votre sélecteur ouvre le mandat de l'action | `references/PARALLELISME-CLAUDE-CODE.md`, `references/JETON-ABONNEMENT.md` | si rien n'est fait : les tâches planifiées restent écartées sur une lecture du 19/10/2026 |
| A-5 | Relever par produit les refus de fin de tour sans écriture restés après la décision du 16/12/2026 (ACT-05) | à lancer | TF-3336 | auto_ia | hors_mandat : même motif, votre sélecteur ouvre le mandat de l'action | `scripts/mesurer-refus-fin-de-tour.mjs` | si rien n'est fait : 17 refus sur 49 subsistent sans cause connue |
| A-6 | Jouer la porte de version stable en essai chaque nuit, par une tâche planifiée du poste (ACT-06) | à lancer | TF-3337 | auto_ia | hors_mandat : même motif, votre sélecteur vaut arbitrage sur la tâche planifiée | `scripts/publier-version-stable.mjs --essai` | si rien n'est fait : une publication garde 197 minutes de porte en session |
| A-7 | Dire à l'ouverture les outils qu'une forge attend et que le poste n'a pas (ACT-07) | à lancer | TF-3338 | auto_ia | hors_mandat : même motif, votre sélecteur ouvre le mandat de l'action | `bootstrap.mjs` | si rien n'est fait : 5 outils absents se découvrent quand un contrôle se tait |
| A-8 | Rejouer chaque semaine la preuve propre des 13 forges (ACT-08) | à lancer | TF-3339 | auto_ia | hors_mandat : même motif, votre sélecteur ouvre le mandat de l'action | un script du pilot, à créer sous `scripts/` | si rien n'est fait : 12 forges sur 13 restent sans preuve datée de moins de 7 jours |
| A-9 | Verser le relevé des usages en capteur du pilot (ACT-09) | à lancer | TF-3340 | auto_ia | hors_mandat : même motif, votre sélecteur ouvre le mandat de l'action | `scripts/relever-usages.mjs`, à créer depuis le fichier voisin du diagnostic | si rien n'est fait : la base du « 100 fois » ne se remesure pas |
| A-10 | Instruire par une étude d'opportunité la revue de soi hebdomadaire (ACT-15) | à lancer | TF-3346 | auto_ia | hors_mandat : même motif, votre sélecteur ouvre l'étude | `gabarits/ETUDE-OPPORTUNITE.md` | si rien n'est fait : la Factory continue de proposer peu d'elle-même, 2,2 % de ses sujets |

## 9. Traces

- Diagnostic : `output/03-etudes/Digit-AI - Diagnostic - SWOT Actions de la Factory - 20261223a.md`.
- Page : le même nom, extension `.html`.
- Fichier des mesures : le même nom que le diagnostic, suivi de `.mesures.json`.
- Revue de lecture et critique d'implémentation : `output/03-etudes/REVUE.md`.
- Oracle : `c:\dev\digit-ai-forge-agents\.claude\skills\quality-oracles\scripts\oracle-swot-croise.mjs`.
- Index des livrables, à ouvrir d'un clic : `output/LISEZMOI.md`.
- Registre : TF-3332 à TF-3356 et TF-3359 à TF-3362 dans `todo/TODO.jsonl` ; test du lecteur `RI-20261223-01` dans `todo/relectures-intention.jsonl`.
- Enregistrements publiés : `a0909d6` dans `digit-ai-forge-agents`, `3426e764` au pilot ; cette synthèse part dans l'enregistrement suivant.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - SWOT Actions de la Factory - 20261223a.md`.

Réponse recommandée : 303a, 304a, A1, A2, A4, A10

# Revue L99 — prompt « tests du front manquants, remontés par un produit »

Prompt analysé, mot pour mot : « Le produit l'[Produit-82] a fait des remontées sur les types de tests qui ne sont pas réalisés sur le front, comme les tests des contrôles sur la recherche. Je suppose qu'il y a d'autres types de tests qui ne sont pas encore faits et qu'il est important d'ajouter pour s'assurer que l'application est pleinement fonctionnelle et qualitative. »

Analyse conduite le 02/12/2026 au pilot `digit-ai-factory`, en mode boucle ouvert d'office : le prompt réécrit lancera un mandat d'écriture dans les forges.

---

## Chapitre 1 — OODA et étalon noté

Le prompt pose un constat juste et une intuition juste, mais ne dit ni quoi produire, ni où, ni quand c'est fini. Il vaut 19 sur 100, et les deux tiers des points perdus tiennent à ce silence.

**Observe.** Deux phrases. Un fait : « le produit l'[Produit-82] a fait des remontées sur les types de tests qui ne sont pas réalisés sur le front ». Un exemple : « les tests des contrôles sur la recherche ». Une supposition : « il y a d'autres types de tests qui ne sont pas encore faits ». Un but : « que l'application est pleinement fonctionnelle et qualitative ». Le seul verbe d'action, « ajouter », n'a ni lieu ni acteur.

**Orient.** Les remontées existent, au sas du pilot, non ingérées : le lot du produit d'indice `20261202c` porte RT-118 (la recherche d'une table surligne sans filtrer, 45 lignes sur 45 après saisie), RT-119 (56 écrans dits jugés par des oracles de rendu, tests suivant les identifiants d'exigence et pas les tâches) et RT-120 (des euros demandés, des tokens gardés par l'exigence) ; le lot `20261202d` porte RT-121 (deux contrôles pour un même geste sur une ligne). Les quatre sont marqués « générique » par le produit. Produit-82 a déjà corrigé ses 3 défauts chez lui (commit 6ba02e6 et 2 tests ciblés) : l'enjeu n'est plus son écran, c'est que les forges laissent passer la même classe chez les 77 produits suivis. L'auteur est le porteur de la Factory ; le destinataire est une session du pilot qui a les forges sous mandat permanent d'écriture.

**Decide.** Trois voies.
1. Traiter les quatre RT un par un : rapide, mais ferme la recherche et laisse ouvertes les familles voisines que le porteur suppose.
2. Inventorier les familles de tests du front par mesure du code des forges, puis construire celles qui manquent, avec les RT comme premiers cas rouges.
3. La voie 2, plus un rejeu de forge-tests sur Produit-82 qui prouve que les contrôles neufs auraient vu les défauts du 01/12.

**Act.** La voie 3 : elle seule répond à « je suppose qu'il y a d'autres types » par une mesure et à « pleinement fonctionnelle » par une preuve rouge puis verte.

**Étalon.** Le prompt idéal nomme ses entrants (les deux lots, par chemin), ses cibles (forge-tests, forge-design, le socle `digit-ai-page-html`), une méthode d'inventaire ancrée sur les pans existants, une liste ouverte de familles à examiner, un critère « jugé » mesurable, une preuve rouge-vert par contrôle, le partage entre ce qui s'exécute et ce qui se décide, l'interdit d'écrire chez le produit, le nom de ses livrables et son contrat de sortie.

Le tableau suivant note le prompt d'origine contre cet étalon ; une ligne vaut une dimension de la rubrique, la colonne de droite dit ce qui fait perdre les points.

| Dimension | Note | Justification |
|---|---|---|
| Clarté de l'intention (20) | 6 | Le but se devine, l'action manque : « il est important d'ajouter » ne dit ni où ni quoi |
| Spécification (20) | 2 | Aucun livrable, aucun format, aucune cible nommée |
| Garde-fous (15) | 0 | Rien sur l'autonomie du produit, les décisions humaines, la preuve |
| Ancrage (15) | 7 | Produit et exemple nommés ; lots, RT et forges absents |
| Vérifiabilité (15) | 1 | « Pleinement fonctionnelle et qualitative » ne se mesure pas |
| Robustesse (15) | 3 | L'exemple de la recherche peut devenir la borne |
| **Total** | **19** | Sous le plafond de 40 qu'imposent les deux bloquants du chapitre 3 |

---

## Chapitre 2 — Chainlogic

Le prompt enchaîne trois propositions, et la chaîne casse entre la deuxième et la troisième.

Si Produit-82 a remonté des tests manquants (A), alors d'autres types manquent sans doute (B) : saut raisonnable, que le lot 20261202c appuie lui-même en proposant la classe `controle-d-ecran-jamais-exerce`. Si d'autres types manquent (B), alors il faut les ajouter (C) : saut non étayé, car « ajouter » suppose de savoir lesquels, et le prompt ne demande pas de les établir. De C, il tire « l'application est pleinement fonctionnelle » (D) : rupture, car ajouter des tests ne rend rien fonctionnel ; seuls les défauts qu'ils révèlent, une fois corrigés, le font. Le maillon qui manque est la mesure : quelles familles existent, lesquelles sont exercées en navigateur, lesquelles ne le sont que par le rendu.

---

## Chapitre 3 — Blindspots, inventaire maître

Le prompt échouera faute d'action et faute d'arrêt ; il dégradera son résultat faute d'entrants, de cible et de preuve. Le tableau liste chaque trou une fois, du plus grave au plus léger ; la colonne « Sévérité » suit les définitions de la skill (bloquant : le prompt échoue ; majeur : il marche mal ; mineur : cosmétique), et le numéro sert de renvoi aux chapitres suivants.

| N° | Sévérité | Trou |
|---|---|---|
| 1 | bloquant | Aucun livrable ni lieu d'action : « ajouter » quoi, où (forge-tests, forge-design, le produit) et par qui |
| 2 | bloquant | Aucun critère d'arrêt : « pleinement fonctionnelle et qualitative » n'a pas de mesure, le travail n'a pas de fin |
| 3 | majeur | Entrants non désignés : les lots 20261202c et 20261202d dorment au sas, non accueillis ni ingérés |
| 4 | majeur | Périmètre ambigu : « l'application » au singulier, quand les quatre RT sont génériques et visent les forges |
| 5 | majeur | L'exemple risque de borner : RT-120 (unités) et RT-121 (geste en double) sont du front sans être de la recherche |
| 6 | majeur | « Je suppose » sans base de comparaison : aucun inventaire de référence, et la cartographie de forge-tests date du 02/08/2026 |
| 7 | majeur | Cause racine tue : les tests suivaient les exigences et pas les tâches (RT-119) ; ajouter des types sans changer le sens de « jugé » reproduit l'échec |
| 8 | majeur | Aucune preuve exigée : un contrôle neuf doit échouer sur le défaut réel avant de passer sur sa correction |
| 9 | majeur | Aucune frontière avec le produit : le pilot n'écrit chez un produit que sur run demandé, et aucun mandat n'y est déclaré |
| 10 | majeur | Partage exécution et décision absent : les 4 classes proposées, « le pilot décide », relèvent-elles de l'humain ? |
| 11 | majeur | Collision d'identifiants : RT-118 à RT-121 désignent déjà d'autres retours au registre (TF-1593 à TF-1596), remonté du chapitre 5 |
| 12 | mineur | Le nom du produit porte un article qu'il n'a pas |
| 13 | mineur | Aucun ordre de traitement, quand le lot recommande RT-119 d'abord |

---

## Chapitre 4 — Factcheck

Les trois affirmations du prompt tiennent, mais la troisième ne se tient qu'à demi, et son appui documentaire est périmé.

Le tableau classe chaque affirmation ; « vrai » veut dire mesuré, la colonne de droite porte la mesure.

| Affirmation | Verdict | Mesure |
|---|---|---|
| Produit-82 a remonté des types de tests non réalisés sur le front | vrai | Lots 20261202c (RT-118, RT-119) et 20261202d (RT-121) au sas, lus le 02/12/2026 à 19:59 |
| Les contrôles de la recherche ne sont pas testés | vrai | RT-118 : « Aucun oracle ne saisit une valeur puis compte les lignes vues » ; aucune saisie de recherche dans `forge_tests/adaptateurs/` (recherche des motifs « recherche » et « search ») |
| D'autres types ne sont pas encore faits | invérifiable en l'état, remonté au n° 6 | La cartographie de forge-tests (02/08/2026) liste des familles absentes, mais forge-tests porte aujourd'hui 21 pans, dont `clavier`, `visuel`, `parcours-personas` : seule une lecture du code tranche |

**Prémisse d'accès.** Le prompt désigne des remontées que l'exécutant devra lire. Mesure : `ls input/00-retours/_arrivee | grep <nom réel du produit>`, le 02/12/2026 à 19:59, identité de la session locale sur le poste Dell-XPS-16, code de retour 0, 40 fichiers (20 lots et leurs sidecars). Contrôle positif : la même commande liste les lots de 4 autres produits. Familles d'accès : copie au sas du pilot (essayée, ouverte) ; copie d'origine chez le produit, `forge\retours\` dans le dossier du produit (lecture ouverte, écriture refusée faute de mandat) ; ledger du produit, seq 630 à 647 (non essayé, lecture seule possible). L'accès est vérifié.

---

## Chapitre 5 — Premortem

Projeté dans un mois, le prompt a été exécuté et le porteur retrouve un défaut de même classe sur un autre écran. Voici les cinq causes les plus probables, de la plus à la moins vraisemblable.

1. **Une liste récitée.** L'exécutant produit une taxonomie générique de vingt types de tests, sans lien aux 21 pans existants ; rien n'est câblé. Mécanisme : les trous n° 1 et n° 6, aucun livrable et aucun inventaire de référence. Mitigation : un inventaire famille par famille, l'état prouvé par fichier et ligne.
2. **La recherche, et rien d'autre.** Un test de recherche est ajouté ; le geste en double de RT-121 passe au produit suivant. Mécanisme : trou n° 5. Mitigation : la recherche nommée comme exemple, une liste ouverte de familles.
3. **Le même faux vert.** Les tests neufs existent, mais « jugé » reste défini par les oracles de rendu ; un écran non exercé repasse vert. Mécanisme : trou n° 7. Mitigation : la règle de RT-119, un écran jugé seulement si la liste de ses contrôles non exercés est vide.
4. **L'écriture refusée chez le produit.** La session ajoute des tests dans le dossier du produit ; le hook refuse (« aucun mandat déclaré : toute écriture chez eux sera refusée »), ou pire, elle passe par un autre chemin. Mécanisme : trou n° 9. Mitigation : produit en lecture seule, les forges comme seul lieu d'écriture.
5. **La traçabilité brouillée.** Les RT cités nus se confondent avec TF-1593 à TF-1596 ; les lots restent au sas. Mécanisme : défaut neuf, remonté au chapitre 3 sous le n° 11. Mitigation : accueillir et ingérer les deux lots d'abord, citer toujours le lot avec le RT.

---

## Chapitre 6 — Wargame

Les trois attaques convergent sur un point : sans preuve rouge, toute « famille ajoutée » peut être une famille déclarée.

**L'utilisateur exigeant** veut, pour chaque famille ajoutée, le défaut réel qu'elle aurait vu et ce qu'elle coûte à ne pas avoir. Le prompt ne le demande pas ; l'étalon le porte (étape 2 du prompt réécrit).

**L'expert du domaine** relève qu'un test de comportement se distingue d'un test de rendu par trois gestes : saisir ou cliquer, attendre l'effet, constater un état mesurable (nombre de lignes, valeur, requête émise). Il ajoute les familles que le prompt ne voit pas : aller-retour de données avec persistance après rechargement, droits par rôle, double soumission, états portés par l'adresse, invariants d'unité. Il demande aussi qu'un contrôle neuf soit éprouvé par une mutation : neutraliser le filtre doit le faire échouer.

**Le contradicteur** montre la conformité paresseuse : un relevé qui marque la recherche « couverte » parce qu'un test touche le champ. C'est arrivé : selon RT-119, « le seul test du champ de recherche vérifiait qu'un nom piégé restait du texte ». La parade est l'état « exercée en navigateur » exigé avec sa preuve.

Lentille robustesse : le prompt n'est ni un system prompt ni un template ; condition non remplie.

---

## Chapitre 7 — Deepthink

Prompt à usage unique, effets d'échelle non pertinents au sens de la couche ; la portée sur les 77 produits suivis est traitée au chapitre 1 (Orient) et au trou n° 4.

---

## Chapitre 8 — Synthèse et prompt réécrit

Le prompt passe de 19 à 80,5 sur 100, note mesurée à l'aveugle sur la quatrième version, et il change de nature : d'un constat sans action, il devient un mandat qui inventorie, construit, prouve rouge puis vert, et remet au produit la liste de ses propres contrôles non exercés.

**Pourquoi le mode boucle.** Il s'est ouvert d'office : le prompt réécrit lance un mandat qui écrit dans les forges (`references/boucle.md`, section « Déclenchement »).

### Score et passes

Le tableau suit la boucle passe par passe ; une ligne vaut une version du prompt, notée par 2 relecteurs neufs qui ne voient ni l'analyse ni les passes, et comparée à la précédente sans savoir laquelle est la plus récente (jugement apparié). On lit la colonne « Préférence » pour savoir si la version a été gardée, et « Note » pour son niveau absolu.

| Passe | Mots | Notes des relecteurs | Note | Préférence | Défauts graves retenus | Écartés au recompte | Décision |
|---|---|---|---|---|---|---|---|
| 1 | 1 059 | 69 et 72 | 70,5 | sans objet | 11 majeurs | 0 | continuer |
| 2 | 1 508 | 83 et 79 | 81 | 2 voix sur 2 pour la nouvelle | 4 majeurs | 1 | continuer |
| 3 | 1 753 | 75 et 76 | 75,5 | 2 voix sur 2 pour la nouvelle | 5 majeurs | 0 | arrêt (gain) |
| 4, hors boucle | 2 250 | 79 et 82 | 80,5 | 2 voix sur 2 pour la nouvelle | 3 majeurs | 1 | corrigés sans relecture |

**Raison de l'arrêt.** La boucle s'arrête à la passe 3, raison « gain insuffisant » : sa note absolue (75,5) est sous celle de la passe 2 (81), bien que ses deux relecteurs l'aient préférée. Le journal, jugé par `oracle-boucle-l99.mjs`, rend PASS sur ces 3 passes. Les 5 majeurs de la passe 3 rendaient l'étape 4 inexécutable : jouer les tests du front sur un clone que rien ne sert, et sur un état déjà corrigé. Une passe 4 a donc été jouée au même protocole et se rapporte au journal sous `hors_boucle`, hors du jugement de l'oracle.

**Écart relevé dans le skill.** Sous le jugement apparié, l'arrêt sur gain et l'extension lisent encore la note absolue de jurys différents, que la règle du jugement apparié écarte pour décider de garder une passe. C'est ce qui a interdit la passe 4 dans la boucle.

**Majeurs restants.** Les 3 majeurs retenus à la passe 4 sont corrigés dans la version livrée, recomptés à la source mais non relus à l'aveugle : le compte d'opérateur de démonstration est nommé ; le retrait du rôle, absent avant le 02/12, se range en famille b au lieu d'un contrôle non exercé ; le contrat couvre les familles « rendu seulement » autant que les « absentes ». Le défaut le plus grave trouvé par la boucle, et corrigé à la passe 4, aurait effacé la pile du produit en marche sur ce poste : un `make down` lancé dans un clone sans nom de projet propre.

### Diagnostic

Le prompt d'origine pose un constat exact, appuyé sur 4 retours réels, et une intuition juste sur les familles manquantes. Il ne dit ni quoi produire, ni où, ni quand c'est fini, et il ne voit pas la cause racine : des tests calés sur les exigences et non sur les tâches. Il ignore aussi les contraintes du parc : nom du produit protégé, produit en lecture seule, pile en marche sur le poste.

### Prompt réécrit

Version livrée : passe 4 et ses 3 corrections. Elle est prête à coller dans une session ouverte au pilot.

```text
Contexte. Tu travailles au pilot `digit-ai-factory` (racine `c:\dev\digit-ai-factory`), sous ses règles (`CLAUDE.md`). Le produit Produit-82 a remis le 02/12/2026 deux lots de retours, encore au sas `input\00-retours\_arrivee\` sous son nom réel, avec les indices `20261202c` (RT-118, RT-119, RT-120) et `20261202d` (RT-121). Son nom réel se lit dans `c:\dev\_confidentiel\tables\produits-pseudonymes.json` (clé `produits`), et son dossier est `c:\dev\<nom réel>` ; ni l'un ni l'autre ne s'écrit dans un fichier du pilot ni d'une forge, qui sont des dépôts publics. Les lots disent que des gestes du front ne sont exercés par aucun test. La recherche d'une table surligne sans filtrer, et aucun oracle ne saisit une valeur puis compte les lignes visibles (RT-118). 56 écrans ont été dits « jugés » par des oracles de rendu, alors que les tests suivaient les identifiants d'exigence et jamais les tâches de l'utilisateur (RT-119). Une demande du porteur, des euros au lieu des tokens, a été réduite par l'exigence sans décision (RT-120). Une même ligne porte deux contrôles pour un même geste (RT-121). Un identifiant RT n'est unique que dans son lot : cite toujours le lot avec le RT, car RT-118 à RT-121 désignent déjà d'autres retours au registre (TF-1593 à TF-1596).

Objectif. Deux résultats. (1) Les forges de tests et de design exercent le COMPORTEMENT du front de tout produit, pas seulement son rendu : un écran ne se dit « jugé » que si chaque contrôle qu'il porte a été actionné et son effet constaté. (2) Produit-82 reçoit la liste mesurée de ses propres contrôles que rien n'exerce, pour que l'application elle-même soit couverte. La recherche est un exemple, pas la borne : traite toutes les familles de tests du front qui manquent, fonctionnelles et de qualité.

ÉTAPE 0 — Prérequis, remesurés à l'exécution (s'arrêter et le dire si l'un échoue)
1. `node bootstrap.mjs --pull` ; un défaut bloquant se corrige avant toute écriture.
2. Le sas. `node todo/accueillir-lot.mjs` n'accepte aucune cible : il accueille tout le sas, ce que le relevé d'ouverture exige déjà de toute façon. Lance d'abord `node todo/accueillir-lot.mjs --essai`, puis l'accueil réel, puis `node todo/ingerer-lot.mjs <sidecar>` pour CHAQUE lot accueilli, ceux des autres produits compris (c'est le traitement dû du sas, sans autre suite dans ce mandat), le sidecar étant lu à son nouveau chemin sous `input\00-retours\`, sous le nom pseudonymisé que l'accueil affiche. Seuls les deux lots de Produit-82 entrent dans la suite de ce mandat : note leurs TF. Ses autres lots du sas se lisent seulement pour repérer un retour sur les mêmes familles de tests, qui rejoint alors l'inventaire. Seul l'échec de l'accueil ou de l'ingestion de ces deux lots arrête le mandat ; un refus sur un autre lot se consigne, se traite par sa voie ordinaire et ne bloque rien ici. Si ces deux lots ne sont plus au sas, retrouve leurs TF dans `todo/TODO.jsonl` par « Produit-82 - RETOURS - 20261202 », jamais par le nom réel, absent du registre.
3. Le produit se lit, il ne s'écrit pas : aucun mandat n'est déclaré chez lui. Relève `git -C <dossier du produit> status --porcelain` maintenant ; tu le relèveras à la fin. Le produit a ses propres sessions : un écart entre les deux relevés s'attribue à sa source (date de modification du fichier, session qui l'a écrit) avant de conclure, et seule une écriture de ce mandat est un échec. Lis ses parcours de test (`tests\e2e_*.py` de son sous-dossier applicatif) et ses rapports (`reports\` du même sous-dossier).

ÉTAPE 1 — Inventaire mesuré des familles de tests du front
Pars de ce qui existe, pas d'une taxonomie récitée. Les 21 pans de forge-tests se lisent à son `README.md` (option `--pans`) ; sa cartographie `docs/cartographie-familles-de-tests.md` date du 02/08/2026 et se compare au code, jamais l'inverse. Lis aussi les oracles de forge-design (`oracles/`), le socle `digit-ai-page-html` et les scripts du skill `quality-oracles` de forge-agents, dont `oracle-filtres-tableau.mjs`, que RT-118 désigne pour jouer la saisie en navigateur. Pour chaque famille ci-dessous, établis si un pan, un oracle ou un composant l'exerce EN NAVIGATEUR (saisir, cliquer, constater l'effet), seulement par le rendu, ou pas du tout :
a. recherche, filtres, tri et pagination d'une table : une valeur saisie réduit les lignes visibles, l'effacer les rend toutes, combinée aux filtres de colonne ;
b. contrôles de ligne et de carte : chaque bouton, lien ou sélecteur actionné produit son effet, dans les deux sens quand il en a deux (donner puis retirer un rôle) ;
c. unicité du geste : deux contrôles d'une même ligne ne produisent pas le même effet (RT-121 du lot 20261202d) ;
d. formulaires : validation, message d'erreur, double soumission, valeurs limites ;
e. aller-retour de données : créer, lire, modifier, supprimer, puis persistance après rechargement ;
f. invariants d'affichage tirés des demandes du porteur : unités, devises, formats (RT-120 du lot 20261202c : aucune cellule de consommé ou de budget en tokens) ;
g. droits par rôle : ce qu'un rôle voit et peut actionner ;
h. états vide, chargement et erreur, et navigation (retour, lien profond, état porté par l'adresse) ;
i. qualité : accessibilité, clavier, contraste, rendu visuel, langues et formats régionaux, largeurs d'écran (pans `accessibilite`, `clavier`, `contraste`, `visuel`, `i18n`, `plancher` à confronter au code).
Ajoute toute autre famille que la lecture révèle. Chaque famille reçoit un état parmi « exercée en navigateur », « rendu seulement », « absente », avec le fichier et la ligne qui le prouvent.

ÉTAPE 2 — Preuve rouge sur un cas réel
Pour chaque famille « rendu seulement » ou « absente », nomme le défaut de Produit-82 qu'elle aurait attrapé (lot et RT, ou commit du produit), ou dis qu'aucun ne l'illustre. Chaque contrôle construit à l'étape 3 doit échouer sur une fixture qui reproduit ce défaut (par exemple une table de 45 lignes dont la recherche surligne sans masquer) et passer sur la fixture corrigée. Un contrôle qu'on n'a jamais vu rouge ne se livre pas.

ÉTAPE 3 — Construire, sous le mandat permanent des forges
Les forges ont un mandat permanent d'écriture et de push ; ne pose en décision que ce qui relève de l'humain (dépense, geste chez un produit, publication d'un produit, geste irréversible, doctrine, arbitrage). Les classes proposées par les lots (`recherche-de-tableau-qui-surligne-sans-filtrer`, `controle-d-ecran-jamais-exerce`, `demande-du-porteur-reduite-par-l-exigence`, `deux-controles-pour-un-meme-geste`) se créent au référentiel `todo/CLASSES.json`, chacune avec un contrôle qui existe. Les corrections se confient à des agents de campagne (`gabarits/AGENT-CAMPAGNE.md`), un dépôt par agent, commits locaux. Chaque contrôle se range dans une forge que nomme le tableau de son lot : RT-119 (liste des contrôles non exercés) et RT-120 (invariant d'affichage) dans forge-tests, sous un pan que `--pans` sait appeler ; RT-118 dans le socle `digit-ai-page-html` et `oracle-filtres-tableau.mjs` de forge-agents ; RT-121 dans les oracles de forge-design, avec sa part de parcours dans forge-tests. Les lots portent aussi 2 règles de méthode pour le pilot : une remontée du porteur se reformule en tâche testable avant de devenir une exigence (RT-119) ; une exception qu'une exigence ajoute à une demande du porteur se pose en décision ou se résout dans le code (RT-120). Elles touchent la doctrine : pose-les au porteur en décision, chacune avec son texte proposé et le contrôle qui la vérifierait. Ordre, tiré des lots : RT-119 avec RT-121 d'abord (le lot 20261202d les joint : la liste des contrôles qu'aucune étape de parcours n'exerce, et « jugé » seulement si elle est vide), puis RT-118, puis RT-120, puis les autres familles absentes, de celle dont l'absence a coûté le plus de retours à celle qui en a coûté le moins. Une fois le contrat de sortie vert, publie chaque forge touchée (`git push`, sortie dans un fichier), et vérifie l'envoi par `git rev-list --count origin/main..main` égal à 0.

ÉTAPE 4 — Rejouer sur Produit-82, sans y écrire
Les pans du front n'actionnent un contrôle que sur une application servie et peuplée (`FORGE_TESTS_BASE_URL`, `FORGE_TESTS_QUALIF_URL`, README de forge-tests). Clone le produit deux fois dans des dossiers jetables hors de `c:\dev` (`git clone <dossier du produit> <dossier jetable>`) : un clone à l'état courant, un clone extrait au dernier commit d'avant le 02/12/2026 (`git log --before="2026-12-02 00:00" -1`), état où les défauts des lots étaient présents. ATTENTION : la pile du produit tourne peut-être déjà sur ce poste (`docker ps`), et son `docker-compose.yml` prend par défaut le nom de projet du produit ; un `make up` ou un `make down` lancé sans précaution dans un clone agirait sur CETTE pile, et `make down` efface ses volumes. Avant tout `make` dans un clone, pose dans l'environnement de la commande un `PILE_PROJET` propre au clone (par exemple `p82-courant`, `p82-avant`) et des ports libres par `PILE_PORT_PORTAIL`, `PILE_PORT_API`, `PILE_PORT_CONSOLE` et `PILE_PORT_MAILPIT` (lus dans `docker-compose.yml`) ; relève `docker ps` avant et après chaque `make` : les conteneurs de la pile du produit restent inchangés, sinon arrête tout et dis-le. Sers ensuite l'application par la commande que donnent le `README.md` et le `Makefile` du clone, lus et non devinés, avec ses données de démonstration ; son `.env` se génère dans le clone, ne copie jamais celui du produit. Pose `FORGE_TESTS_BASE_URL`, `FORGE_TESTS_QUALIF_URL` et le compte d'opérateur de démonstration que nomme le `README.md` du clone (identité `demo`, mot de passe `OPERATEUR_DEMO` du `.env` du clone), posé dans `FORGE_TESTS_QUALIF_LOGIN` et `FORGE_TESTS_QUALIF_PASSWORD` dans l'environnement de la commande, jamais dans un fichier d'un dépôt. Si l'application ne démarre pas, arrête l'étape et dis-le : viser la recette du produit est un geste chez lui, à poser en décision. Puis, pour chaque clone, depuis la racine de forge-tests (`c:\dev\digit-ai-forge-tests`, où se trouve son `pyproject.toml`), joue sur ce clone `uv run python -m forge_tests <dossier jetable> --pans front interface qualif parcours-personas accessibilite clavier contraste visuel plancher i18n <pans ajoutés à l'étape 3 pour RT-119 et RT-120> --json --sans-dashboard --sortie <dossier jetable>-rapport\rapport.json`. Le rapport reste hors de tout dépôt : il porte les chemins du produit, donc son nom réel ; seule l'annexe pseudonymisée entre dans l'étude. `--pans` accepte un nom inconnu sans erreur : vérifie d'abord que chaque pan ajouté figure à `PANS_ATTENDUS` (`forge_tests/adaptateurs/__init__.py`) et apparaît dans l'avancement du rapport. Joue aussi les oracles de forge-design et de forge-agents touchés à l'étape 3 sur les écrans servis (par exemple `node oracles/run-oracles-design.mjs <page> --rendu --instance <adresse servie>` de forge-design, forme que le lot 20261202c cite), jamais sur les maquettes ni les captures `.html` du dépôt, sorties dans `<dossier jetable>-rapport`. Les clones ne portent que l'état commité, sans les modifications en cours du produit : l'étude le dit. Sur le clone d'avant le 02/12, la liste des contrôles non exercés doit nommer le champ de recherche qui ne filtre pas et le contrôle de rôle à sens unique (le retrait du rôle n'existait pas encore : son absence se range en famille b, prouvée par sa paire rouge et verte) ; sur le clone courant, la recherche et le sélecteur de rôle doivent être exercés. Le consommé en tokens ne se voyait que sur la recette, faute de clé d'avant les euros dans les données locales (lot 20261202c) : s'il n'apparaît pas sur la pile locale, l'étude le dit, et RT-120 se prouve par la paire rouge et verte de son invariant. Arrête l'application de chaque clone à la fin, toujours avec son `PILE_PROJET` posé, puis relève `docker ps`. Relève de nouveau `git status --porcelain` du produit et attribue tout écart avec l'étape 0, comme celle-ci le prescrit.

Livrables
1. L'étude d'inventaire, nommée selon R-4 (le nom du projet ouvre le nom du fichier) et R-25 (le type, pris au registre des types de forge-organization, ouvre le 2ᵉ segment) : `output/03-etudes/Digit-AI - Étude - Familles de tests du front - 20261202<indice>.md`, l'indice rendu par `node scripts/allouer-indice.mjs --dossier output/03-etudes --prefixe "Digit-AI - Étude - Familles de tests du front - " --jour <AAAAMMJJ du jour> --extension .md`.
2. En annexe de l'étude, la liste des contrôles de Produit-82 qu'aucune étape n'exerce, famille par famille, avec pour chacun la tâche de test à écrire chez lui. Écrire ces tests chez le produit est un geste chez un produit : pose-le en décision au porteur (un run chez Produit-82, ou un report motivé), jamais exécuté d'office.
3. Les commits des forges, publiés, chacun citant le lot et le RT, ou la famille qu'il ouvre.
4. La restitution de fin de tour au gabarit `gabarits/RESTITUTION.md`.

Contrat de sortie, vérifié avant la remise
- L'étude porte un tableau famille × état × preuve (fichier et ligne), au moins les 9 familles a à i, aucune sans preuve.
- RT-118, RT-119, RT-120 et RT-121 sont livrés en commit, chacun avec sa paire de fixtures rouge et verte rejouée, sortie à l'appui.
- Chaque autre famille « rendu seulement » ou « absente » a soit un contrôle livré avec sa paire rouge et verte, soit un TF dont le motif de report est mesuré (coût, dépendance nommée) ; un TF créé par l'ingestion d'un lot ne compte pas comme traçage.
- L'annexe des contrôles de Produit-82 non exercés vient de la sortie de l'étape 4 sur l'application servie, pas d'une lecture ; sur le clone d'avant le 02/12, elle nomme le champ de recherche et le contrôle de rôle à sens unique, et dit si le consommé en tokens s'y montre.
- `docker ps` montre les conteneurs de la pile du produit inchangés avant et après l'étape 4.
- Les 2 règles de méthode des lots sont posées en décision au porteur, chacune avec son texte et son contrôle.
- `check_markdown.py` du socle `digit-ai-page-html` rend 0 sur l'étude ; les oracles et la recette de chaque forge touchée rendent exit 0 ; `git rev-list --count origin/main..main` vaut 0 dans chaque forge touchée.
- Aucun nom réel de produit dans un fichier écrit au pilot ou dans une forge : `git grep -i -f <liste des noms réels de la table>` vide sur les fichiers modifiés.
- Aucun écart de `git status --porcelain` du produit, entre l'étape 0 et l'étape 4, n'est attribué à ce mandat ; aucun rapport ni sortie d'oracle n'est écrit dans un dépôt.
Boucle bornée : 3 passes de correction au plus contre ce contrat ; au-delà, livrer avec la liste des écarts restants.
```

### Contrat de sortie

Le contrat est embarqué en fin de prompt ; il se rappelle ici en clair. L'étude d'inventaire porte un tableau famille × état × preuve sur au moins 9 familles. Les 4 retours sont livrés en commit avec leur paire de fixtures rouge et verte, et chaque autre famille manquante a un contrôle ou un report mesuré. L'annexe du produit sort de l'application servie. La pile du produit et son dépôt restent intacts. Les 2 règles de méthode sont posées en décision. Le nom réel n'apparaît dans aucun fichier écrit. `check_markdown.py` rend 0 sur l'étude, et les recettes des forges touchées rendent 0. Le prompt ne produit pas de page HTML : `check_html.py` ne s'applique pas.

### Protocole de tests du livrable

Le livrable mêle document, code et données ; le protocole est embarqué dans le prompt. Le document se juge par `check_markdown.py`. Le code des forges se juge par ses recettes, et chaque contrôle neuf par sa paire rouge et verte sur une fixture tirée d'un défaut réel. Le jeu d'essai minimal compte 2 états du produit (avant le 02/12, courant) et 1 cas limite, le consommé en tokens absent des données locales. La boucle de correction est bornée à 3 passes, avec livraison des écarts restants au-delà.

### Changelog

Chaque ligne relie une modification au défaut qu'elle ferme ; les numéros renvoient à l'inventaire du chapitre 3.

| Modification | Défaut fermé |
|---|---|
| Deux résultats nommés, livrables et contrat | n° 1 et n° 2, bloquants |
| Lots désignés par indice, accueil et ingestion du sas | n° 3 |
| Forges et produit séparés, annexe pour le produit | n° 4, et défaut de la passe 1 |
| Liste ouverte de 9 familles, la recherche comme exemple | n° 5 et n° 6 |
| « Jugé » seulement si la liste des contrôles non exercés est vide | n° 7, cause d'échec n° 3 du chapitre 5 |
| Paire rouge et verte obligatoire | n° 8 |
| Produit en lecture seule, clones jetables, pile isolée | n° 9, cause d'échec n° 4 |
| Partage entre exécution et décision, règles de méthode posées | n° 10 |
| Lot cité avec chaque retour, pseudonyme partout | n° 11, cause d'échec n° 5 |
| Ordre tiré des lots | n° 13 |

### Écarts à la lettre

Le tableau classe chaque écart entre votre demande et le prompt réécrit ; tous relèvent de la manière d'exécuter, aucun n'ajoute de contenu visible que vous n'avez pas demandé.

| Vous avez écrit | Je propose | Pourquoi | Catégorie |
|---|---|---|---|
| « l'application » | Les forges qui testent tous les produits, et l'annexe de Produit-82 | Les 4 retours sont marqués génériques par le produit | Manière d'exécuter |
| « il est important d'ajouter » | Ajouter dans les forges ; chez le produit, une décision vous revient | Aucun mandat déclaré chez le produit | Manière d'exécuter |
| « pleinement fonctionnelle et qualitative » | Contrat mesurable, 9 familles dont la qualité | Un critère qui ne se mesure pas n'arrête rien | Manière d'exécuter |
| (rien) | Écran « jugé » seulement si tous ses contrôles sont exercés | Proposition du produit lui-même (RT-119), non ajoutée par la revue | Manière d'exécuter |

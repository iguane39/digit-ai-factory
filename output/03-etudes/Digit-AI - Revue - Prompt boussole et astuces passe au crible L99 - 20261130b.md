# Digit-AI - Revue - Prompt boussole et astuces passé au crible L99 - 20261130b

Revue L99 du prompt du porteur du 30/11/2026 sur la boussole de l'utilisateur et une astuce « Le saviez-vous ? ». Lecteur visé : le porteur, qui valide le prompt réécrit avant son exécution en run de mandat au pilot. Mode : L99 boucle, ouvert d'office parce que le prompt réécrit lance un mandat qui écrit du code dans les hooks du pilot et des produits.

Cette version b porte les 3 passes de la boucle ; la version a, du même jour, a été liée aux points d'étape pendant que la boucle tournait.

Prompt analysé, mot pour mot :

> Concernant la boussole, n'affiche pas celle-ci à chaque restitution, mais uniquement si une nouvelle session est démarrée. Propose, de façon courte de type Le saviez-vous, une astuce, une fonctionnalité, un comportement de la Factory ou de ses forges en lien avec les utilisations précédentes de l'utilisateur avec Claude et la Factory, dans l'objectif d'améliorer son usage de Claude et de la Factory.

Mesures faites pour cette revue, le 30/11/2026 à 10:53, sur le poste Dell-XPS-16 :

- transcriptions des 2 profils (`~/.claude/projects` et `~/.claude-b/projects`) modifiées depuis le 22/11/2026 : 120 sessions, 1 045 réponses de plus de 200 caractères, 51 réponses qui portent « Boussole — » dans 40 sessions ; 23 sessions la montrent au seul premier tour, 10 la montrent pour la première fois après le premier tour, 11 la montrent plus d'une fois ; script jetable `compte2.mjs` du dossier temporaire de la session ;
- `node scripts/boussole.mjs` : 702 ms, démarrage de Node compris ;
- matcher du hook d'ouverture : `startup|resume` dans `.claude/settings.json` (ligne 6) et dans `gabarits/settings-produit.json` (ligne 6) ;
- `~/.digit-ai/progression.json` : lisible, 29 jalons datés.

---

## Chapitre 1 — OODA et étalon noté

Le prompt part d'un symptôme réel mais mal localisé : la boussole ne s'affiche pas à chaque restitution, elle s'affiche au mauvais moment dans 17 sessions sur 40. Il note 36 sur 100, plafonné par une prémisse fausse et par l'absence de toute règle de véracité pour l'astuce.

**Observe.** Le prompt porte 2 consignes. La première restreint l'affichage de la boussole : « uniquement si une nouvelle session est démarrée ». La seconde ajoute une astuce courte, « de type Le saviez-vous », choisie « en lien avec les utilisations précédentes de l'utilisateur ». Le but est dit : « améliorer son usage de Claude et de la Factory ». Aucune longueur, aucun emplacement, aucune fréquence pour l'astuce, aucune source pour les usages.

**Orient.** La boussole est née des lots L-01 à L-06 du 21/11/2026 (`references/BOUSSOLE.md`). Le relevé d'ouverture (`oracles/hook-ouverture.mjs`, hook asynchrone) la calcule ; la consigne de la reprendre « en tête de ta première réponse de la session » est écrite par `lignesReleve` de `scripts/boussole.mjs`, que le relevé appelle. Le hook du premier message (`consignePremierTour` de `oracles/hook-lexique.mjs`) répète la consigne. Le texte du gabarit de restitution ne mentionne pas la boussole. L'exécutant sera une session de mandat au pilot ; le lecteur final est tout utilisateur de la Factory, sur tous ses postes et dans tous ses produits.

**Decide.** 3 voies s'offrent.

1. Réécrire les consignes en texte : rapide, mais le modèle reste seul juge du « premier tour », ce qui produit déjà les 17 sessions fautives.
2. Rendre l'affichage déterministe : un hook décide de la session neuve, sert la boussole et l'astuce une fois, tire l'astuce d'un référentiel daté et prouvé. Plus long, vérifiable.
3. Laisser le modèle composer l'astuce à chaque session en lisant l'historique : coûteux, et rien n'empêche une fonctionnalité inventée.

**Act.** La voie 2 est retenue : la session neuve se décide par un hook synchrone, l'astuce vient d'un référentiel de données (loi 4 de la Factory : une donnée volatile est une donnée, pas du code), et sa sélection se calcule hors dépôt.

**Étalon.** Le prompt idéal pour cette intention :

- nomme le vrai défaut mesuré (boussole tardive ou répétée) et sa cause, pas « chaque restitution » ;
- définit « session neuve » face aux 4 sources d'ouverture de Claude Code (démarrage, reprise, `/clear`, compactage) ;
- fixe la fréquence, la longueur, la forme et l'emplacement de l'astuce ;
- exige qu'une astuce soit vraie le jour où elle s'affiche, avec sa preuve et sa date ;
- nomme les traces d'usage lues, leur budget de temps et ce qui ne doit jamais en sortir ;
- empêche la répétition d'une astuce, et laisse l'utilisateur les couper ;
- porte un contrat de sortie et des recettes, produits compris.

Le tableau qui suit note le prompt d'origine dimension par dimension ; la dernière colonne dit ce qui coûte les points.

| Dimension | Points | Note | Justification |
|---|---|---|---|
| Clarté de l'intention | 20 | 13 | Le but est dit ; « nouvelle session » et la fréquence de l'astuce ont 2 lectures chacune |
| Spécification | 20 | 6 | Ni longueur chiffrée, ni emplacement, ni fréquence, ni format de l'astuce |
| Garde-fous et contraintes | 15 | 3 | Rien sur la véracité, la confidentialité des usages, la répétition |
| Ancrage et contexte | 15 | 6 | La boussole est nommée ; aucun fichier, aucune source d'usage |
| Vérifiabilité de la sortie | 15 | 3 | « Court » n'est pas mesurable ; aucun critère d'acceptation |
| Robustesse | 15 | 5 | Une lecture littérale paresseuse passe (une consigne de plus, une astuce libre) |
| **Total** | **100** | **36** | Plafond de 40 atteint de toute façon par le bloquant n° 1 du Ch3 |

---

## Chapitre 2 — Chainlogic

Les 2 consignes ne forment pas une chaîne, mais elles se heurtent sur un point : selon la lecture, l'astuce recrée le bruit que la première consigne supprime.

Pas de chaîne logique interne au sens strict. Les collisions et dépendances sont les suivantes.

- **Collision de fréquence.** « N'affiche pas la boussole à chaque restitution » puis « Propose … une astuce » sans fréquence : lue « à chaque restitution », l'astuce remplace une ligne répétée par une autre ligne répétée.
- **Ordre implicite.** L'astuce dépend de la boussole : les 2 lisent les mêmes traces (jalons prouvés, skills appelés, forges mobilisées) et doivent sortir ensemble pour ne pas doubler la lecture des transcriptions.
- **Collision avec le hook de fin de tour.** Toute ligne ajoutée en tête de réponse passe par le juge de la restitution ; une astuce qui porte un chemin ou un identifiant nu avant le bloc 0 peut faire refuser la première réponse, que le lot L-05 cherche justement à faire passer du premier coup.

---

## Chapitre 3 — Blindspots, inventaire maître

Ce chapitre est la liste de référence des trous du prompt : 1 bloquant, 10 majeurs, 4 mineurs. Le tableau se lit par numéro ; la sévérité suit les définitions de la couche (bloquant : le résultat sera inexploitable ; majeur : il dégrade fortement ; mineur : marginal), et la colonne « Origine » dit quel chapitre l'a trouvé.

| N° | Défaut | Sévérité | Origine |
|---|---|---|---|
| 1 | Prémisse « à chaque restitution » fausse : la boussole sort dans 51 réponses sur 1 045 ; le vrai défaut est sa sortie tardive (10 sessions) ou répétée (11 sessions) sur 40. Un exécutant qui cherche une règle de restitution à retirer n'en trouvera pas | bloquant | Ch4 |
| 2 | « Nouvelle session » non définie : le matcher `startup|resume` sert aussi la reprise ; `/clear` et le compactage ne sont pas tranchés | majeur | Ch3 |
| 3 | Fréquence de l'astuce ambiguë : une fois par session neuve, ou à chaque restitution | majeur | Ch2 |
| 4 | Véracité non exigée : une astuce peut nommer une fonctionnalité absente ou retirée ; les versions de Claude Code et des forges bougent chaque semaine | majeur | Ch3 |
| 5 | Traces d'usage non nommées : transcriptions des 2 profils, progression, journaux de run, mobilisations ; aucune règle de sélection | majeur | Ch3 |
| 6 | Aucune mémoire des astuces déjà montrées : la même astuce peut revenir à chaque session | majeur | Ch3 |
| 7 | Confidentialité : le pilot et les 13 forges sont des dépôts publics ; un référentiel d'astuces nourri de l'usage y publierait des noms de produits | majeur | Ch3 |
| 8 | Critères de sortie absents : « court » non chiffré, forme et emplacement non posés, passage du juge de fin de tour non exigé | majeur | Ch3 |
| 9 | Aucun test : 3 recettes existantes à étendre (`scripts/boussole.test.mjs`, `oracles/hook-lexique.test.mjs`, `oracles/hook-ouverture.test.mjs`), aucun oracle pour le référentiel | majeur | Ch3 |
| 10 | Produits oubliés : la plupart des sessions vivent chez les produits, servies par `forge/hooks/factory.mjs` ; un changement au seul pilot ne les atteint pas forcément | majeur | Ch5 |
| 11 | Canal d'injection : le relevé d'ouverture est asynchrone et arrive parfois après le premier échange, ce qui explique les 10 sessions tardives ; une consigne de plus n'y change rien | majeur | Ch6 |
| 12 | Budget de temps : la boussole prend 702 ms ; une lecture d'historique de plus peut dépasser la limite d'ouverture de VS Code (60 s pour un hook synchrone) | mineur | Ch3 |
| 13 | Niveau de l'utilisateur ignoré : une astuce de débutant servie à un utilisateur de niveau 5 est du bruit | mineur | Ch3 |
| 14 | Aucune façon de couper les astuces (loi 3 de la Factory : une surface implicite s'écarte explicitement) | mineur | Ch6 |
| 15 | Libellé exact non fixé (« Le saviez-vous ? » avec ou sans point d'interrogation, emplacement) | mineur | Ch3 |

---

## Chapitre 4 — Factcheck

Le prompt affirme un fait vérifiable sur le comportement actuel, et ce fait est faux tel qu'écrit ; les 3 autres prémisses tiennent. Le tableau donne pour chaque prémisse son verdict et la mesure qui le fonde.

| Prémisse | Verdict | Mesure |
|---|---|---|
| La boussole s'affiche « à chaque restitution » | faux | 51 réponses sur 1 045 depuis le 22/11/2026 ; 40 sessions sur 120 la portent ; 17 la montrent hors du premier tour ou plusieurs fois (40 moins 23 au seul premier tour ; 10 tardives et 11 répétées se recouvrent). Remontée au Ch3, n° 1, bloquant |
| Une session neuve se distingue d'une reprise | vrai | Le hook SessionStart reçoit sa source (démarrage, reprise, `/clear`, compactage) ; `estPremierTour` de `oracles/hook-lexique.mjs` reconnaît une transcription sans réponse de l'assistant |
| Les usages précédents sont lisibles | vrai | `~/.digit-ai/progression.json` lu, 29 jalons ; la boussole lit déjà les transcriptions pour le jalon J-07 (appel d'un skill par sa formule), sous 400 ms |
| Les astuces peuvent porter sur Claude | invérifiable par avance | Les fonctionnalités de Claude Code changent avec sa version ; chaque astuce doit citer la page de documentation lue et la version relevée. Remontée au Ch3, n° 4 |

**Prémisse d'accès.** Les ressources que l'exécutant ouvrira sont locales : transcriptions, progression, registres du pilot. Appel en lecture seule le 30/11/2026 à 10:53, identité : utilisateur du poste Dell-XPS-16. Contrôle positif : `progression.json` lu avec ses 29 jalons, 120 transcriptions lues. Familles d'accès : fichiers locaux seulement, aucun service distant ; rien ne reste fermé.

---

## Chapitre 5 — Premortem

Le mandat a été exécuté et le porteur est déçu ; les 5 causes ci-dessous, de la plus à la moins probable, projettent les défauts du Ch3 en scénario.

1. **La boussole revient quand même.** L'exécutant cherche une règle « à chaque restitution », n'en trouve pas, et ajoute une phrase « seulement au premier tour » au relevé asynchrone. Les 10 sessions tardives restent tardives, puisque le relevé arrive après le premier échange. Mitigation : servir la boussole par le hook synchrone du premier message, et retirer la consigne du relevé (Ch3 n° 1 et 11).
2. **L'astuce ment.** Le modèle compose une astuce libre (« tapez `/factory-tips` ») qui n'existe pas ; le porteur essaie, échoue, et ne lit plus les astuces. Mitigation : référentiel daté, preuve qui résout, oracle qui refuse une astuce périmée (Ch3 n° 4).
3. **La même astuce tous les matins.** Sans mémoire, la première astuce éligible sort à chaque session ; au troisième jour, la ligne n'est plus lue. Mitigation : astuces vues dans la progression, synchronisées entre postes (Ch3 n° 6).
4. **La première réponse est refusée.** L'astuce porte un chemin avant le bloc 0 ; le juge de fin de tour refuse, et le premier tour retombe dans les 50 refus sur 76 que le lot L-05 avait mesurés. Mitigation : préjuger une première réponse type dans la recette (Ch3 n° 8).
5. **Rien ne change chez les produits.** Le code change au pilot, les produits gardent leur hook copié ; le porteur, qui travaille surtout chez eux, voit encore l'ancien comportement. Défaut neuf, remonté au Ch3 n° 10. Mitigation : mesurer le chemin d'appel chez un produit, et monter le contrat d'héritage si une copie change.

---

## Chapitre 6 — Wargame et lentille robustesse

Les 3 attaques confirment la voie déterministe et ajoutent 2 défauts : le canal asynchrone est la cause des affichages tardifs, et l'utilisateur doit pouvoir couper les astuces.

**L'utilisateur exigeant.** Il veut une ligne, pas un paragraphe, et une astuce qu'il peut appliquer tout de suite : la phrase à dire, la commande ou le skill. Il veut pouvoir dire « plus d'astuces ». Défaut neuf, remonté au Ch3 n° 14.

**L'expert de Claude Code.** Un hook SessionStart asynchrone ne peut pas garantir que son contexte arrive avant la première réponse ; c'est ce que montrent les 10 sessions tardives. Le hook UserPromptSubmit, lui, est synchrone et tourne avant chaque message ; sa première passe sait déjà reconnaître un premier tour. Servir la boussole là, ou y lire une boussole précalculée, rend l'affichage déterministe. Défaut neuf, remonté au Ch3 n° 11.

**Le contradicteur.** Lecture littérale paresseuse : une phrase de plus dans la consigne du relevé, et une astuce générique (« la Factory compte 13 forges ») choisie sans lien avec l'usage. Les 2 passent un contrôle à l'œil et ne changent rien. Le prompt réécrit l'interdit par des recettes rouges avant le code et par une règle de sélection fermée.

**Lentille robustesse.** La consigne est injectée dans chaque session : c'est un template de système. Le texte d'une astuce entre au contexte ; il doit y entrer comme une donnée à recopier, jamais comme une consigne, et seul le pilot l'écrit. Calibrage : le hook synchrone a un budget ; la boussole tient en 702 ms, une seconde lecture d'historique doit réutiliser la sienne.

---

## Chapitre 7 — Deepthink

Le prompt modifie un comportement servi à chaque session, 120 fois en 8 jours sur ce seul poste ; ses effets de second ordre comptent plus que la ligne elle-même.

- **Usure.** Une ligne servie chaque jour devient invisible. La non-répétition et l'arrêt quand le catalogue est épuisé protègent la valeur de la ligne ; « rien d'éligible, rien d'affiché » vaut mieux qu'un remplissage.
- **Canal de découverte.** Bien ciblée, l'astuce pousse vers les jalons que la boussole compte (forges jamais mobilisées, types de run jamais joués) : son bénéfice se mesure par les jalons gagnés après une astuce servie.
- **Péremption.** Un référentiel d'astuces vieillit comme toute donnée volatile ; sans date de vérification et sans oracle, il devient une documentation fausse que la Factory sert elle-même.
- **Plusieurs postes.** Sans union des astuces vues par le canal synchronisé, le porteur revoit sur son second poste ce qu'il a lu sur le premier.
- **Doublon de doctrine.** Les phrases d'intention vivent déjà dans `references/ACCUEIL.md` et les services dans `catalogues/catalogue.jsonl` ; une astuce renvoie à ces sources au lieu de recopier leur contenu.

---

## Chapitre 8 — Synthèse et prompt réécrit

Le prompt réécrit garde les 2 consignes du porteur, corrige la prémisse fausse par la mesure, rend l'affichage déterministe et l'astuce prouvée. La fréquence de l'astuce est tranchée par le porteur : réponse « 249a », une fois par session neuve, sous la boussole. Il sort de la boucle à la borne de 3 passes, avec 1 bloquant et 7 majeurs encore ouverts, nommés plus bas : il n'est pas fini.

**Score.** Avant : 36 sur 100, noté par l'analyse. Après : 62 sur 100 mesuré, moyenne des 2 relecteurs aveugles de la passe 3 (84 pour le relecteur Claude, 40 pour Codex, qui plafonne à 40 sur un bloquant). Mode boucle ouvert d'office : le prompt réécrit lance un mandat qui écrit dans les hooks du pilot et des produits.

**Diagnostic.**

- Intention claire et utile, ancrée sur un vrai symptôme.
- Prémisse fausse : la boussole n'est pas affichée à chaque restitution, elle l'est hors du premier tour dans 17 sessions sur 40, faute d'un canal synchrone.
- L'astuce n'avait ni source, ni preuve, ni mémoire, ni fréquence : telle quelle, elle aurait été générique ou fausse.

### Table des passes

Chaque passe a été notée par 2 relecteurs aveugles neufs, un agent Claude de type `relecteur` et Codex (modèle gpt-6.2-sol) ; dès la passe 2, chacun a lu les versions gardée et corrigée sans étiquette, dans un ordre alterné. La table se lit de haut en bas ; « graves » compte les bloquants et majeurs retenus après recompte à la source.

| Passe | Mots | Notes des relecteurs | Score mesuré | Graves retenus | Préférence appariée | Décision |
|---|---|---|---|---|---|---|
| 1 | 1 026 | 68 et 40 | 54 | 2 bloquants, 11 majeurs | sans objet | continuer |
| 2 | 1 490 | 84 et 81 | 82,5 | 8 majeurs | corrigée, 2 voix sur 2 | continuer |
| 3 | 1 837 | 84 et 40 | 62 | 1 bloquant, 7 majeurs | corrigée, 2 voix sur 2 | arrêter, borne |

Aucun défaut n'a été démenti au recompte. Chaque correction a été relue par un vérificateur avec contexte, qui a confirmé la clôture des 13 puis des 8 défauts de la passe précédente et classé chaque phrase ajoutée ; les phrases qui affirmaient un fait non établi ont été reformulées en mesure à faire. La passe 3 grossit de 79 % depuis la passe 1 : elle ajoute les replis, le verrou et la preuve à l'écran que les défauts exigeaient, sans retirer de spécification.

**Raison de l'arrêt.** La borne de 3 passes est atteinte. La note absolue baisse de 82,5 à 62 parce que Codex a trouvé un bloquant neuf ; le jugement apparié, lui, préfère la passe 3 à l'unanimité. Une extension à 5 passes n'a pas été ouverte : la dernière passe ne gagne pas en note mesurée.

### Défauts restants, à corriger avant l'exécution

Le prompt est livré avec ces 8 défauts graves ; chacun cite la phrase du prompt et la correction attendue.

| Sévérité | Phrase du prompt | Correction attendue |
|---|---|---|
| bloquant | « apiKeySource » vaut « none » dans la sortie --output-format json ; sinon, ne pas les lancer | Le contrôle lit la sortie du lancement qu'il autorise : vérifier avant le lancement que ANTHROPIC_API_KEY est absente de l'environnement, puis contrôler apiKeySource sur la première session |
| majeur | un hook SessionStart synchrone (5 s au plus, matcher startup|clear, …) écrit un marqueur | Déclarer le nom du hook dans NOMS de `gabarits/hooks-factory.mjs` ou étendre le hook « sessions », écrire le marqueur sous dossierUtilisateur(), l'effacer à la reprise ; recette jouée par le relais d'un produit de fixture |
| majeur | 1 et 1 dans le premier message texte qui suit le premier message humain | Amorcer le dossier jetable avec une progression de fixture qui rend une astuce éligible ; compter sur la réponse finale acceptée |
| majeur | un verrou de plus de 10 s est périmé et se reprend | Refaire la sélection sous le verrou ; recette de 2 sessions qui ne servent pas la même astuce |
| majeur | rien ne se publie tant qu'un pull n'a pas réussi | Prouver la fraîcheur par `git fetch` et l'écart à origin de chaque dépôt, pas par le seul code de retour |
| majeur | Cette mesure, faite une fois, fixe l'architecture de la partie A | Dire que la durée du hook UserPromptSubmit complet, sélection et écriture comprises, tranche le seuil de 2 s |
| majeur | Aucun fichier d'un produit n'est modifié | Couvrir la transition : le groupe SessionStart neuf n'arrive chez un produit qu'à son ouverture suivante ; sans marqueur, retomber sur la règle de la transcription |
| majeur | Amorce de 15 à 30 astuces | Exiger au moins une astuce jalon_absent par famille de jalons dans le catalogue livré |

### Prompt réécrit

Le prompt ci-dessous est la passe 3, prête à coller dans une session ouverte au pilot ; il embarque son contrat de sortie et ses recettes. Les défauts restants ci-dessus se corrigent avant son lancement.

```text
Mandat au pilot digit-ai-factory : boussole au seul premier tour d'une session neuve, et astuce « Le saviez-vous ? » tirée de l'usage de l'utilisateur.

Demande du porteur, mot pour mot (30/11/2026) : « Concernant la boussole, n'affiche pas celle-ci à chaque restitution, mais uniquement si une nouvelle session est démarrée. Propose, de façon courte de type Le saviez-vous, une astuce, une fonctionnalité, un comportement de la Factory ou de ses forges en lien avec les utilisations précédentes de l'utilisateur avec Claude et la Factory, dans l'objectif d'améliorer son usage de Claude et de la Factory. »

Cadre : run de mandat (references/RUN-MANDAT.md), doctrine de la boussole dans references/BOUSSOLE.md. Mandat permanent d'écriture et de push au pilot et dans les forges. Aucun fichier d'un produit n'est modifié : les produits appellent forge/hooks/factory.mjs, un relais qui délègue au hook du pilot ; ils reçoivent le changement par le pilot.

ACCÈS DISTANTS AUTORISÉS
Pendant le mandat seulement : node bootstrap.mjs --pull (git pull --ff-only du pilot et des forges), git push du pilot et des forges, et la lecture de la documentation publique de Claude Code (https://code.claude.com/docs) pour écrire les astuces du domaine claude ; les sessions claude -p de la preuve à l'écran, sur l'abonnement seulement (« apiKeySource » vaut « none » dans la sortie --output-format json ; sinon, ne pas les lancer). Le code livré, lui, n'émet aucun appel réseau.

ÉTAPE 0 — mesurer avant d'écrire
1. Fraîcheur d'abord (references/RUN-MANDAT.md) : jouer node bootstrap.mjs --pull et noter son code de retour. En échec, consigner la sortie et mesurer sur l'état local ; rien ne se publie tant qu'un pull n'a pas réussi.
2. Rejouer la mesure du défaut, par un script écrit avec l'outil Write, sur les transcriptions des 2 profils (~/.claude/projects et ~/.claude-b/projects) modifiées depuis le 22/11/2026. Le rang d'une réponse se calcule sur la transcription entière, avant tout filtre de longueur. Rendre en effectifs distincts : sessions, sessions avec boussole, sessions où elle apparaît pour la première fois après la première réponse, sessions où elle apparaît plus d'une fois, intersection des 2, et réponses refusées par le hook de fin de tour puis réécrites. Référence du 30/11/2026 à 10:53, rang calculé après filtre : 40 sessions avec boussole sur 120 sessions ayant au moins une réponse de plus de 200 caractères, dont 23 au seul premier tour, soit 17 hors de ce cas.
3. Lire les 3 textes qui prescrivent l'affichage aujourd'hui : lignesReleve de scripts/boussole.mjs (la consigne « Reprends ces lignes « Boussole — … » … », servie par oracles/hook-ouverture.mjs), consignePremierTour de oracles/hook-lexique.mjs, la section 1 de references/BOUSSOLE.md. Lire aussi le cas L-05 du self-test de oracles/hook-lexique.mjs (consignePremierTour, vers la ligne 802) et le compte « 104 PASS » qu'exige oracles/hook-lexique.test.mjs : tout cas ajouté au self-test met ce compte à jour. Puis le matcher SessionStart de .claude/settings.json et de gabarits/settings-produit.json (startup|resume, hook asynchrone).
4. Mesurer la durée de node scripts/boussole.mjs avec FORGE_UTILISATEUR_DIR pointé sur un dossier jetable, pour ne rien écrire dans la vraie progression (702 ms le 30/11/2026, mesure faite sans cette précaution), et celle du hook UserPromptSubmit au premier message, sous le même dossier jetable (délai accordé : 10 s). Cette mesure, faite une fois, fixe l'architecture de la partie A.
5. Vérifier au registre decisions/REGISTRE.jsonl la réponse du porteur à la décision n° 249 (fréquence de l'astuce) : « a », une fois par session neuve, sous la boussole, consignée le 30/11/2026.
6. Relever l'entrée JSON que les hooks SessionStart et UserPromptSubmit reçoivent après un démarrage, un /clear, une reprise et un compactage : dans les transcriptions existantes, ou par un hook de mesure temporaire posé dans .claude/settings.json du pilot et retiré avant l'enregistrement.

PARTIE A — la boussole sort une fois, au premier tour d'une session neuve
- Session neuve : démarrage ou /clear. Une reprise et un compactage n'affichent pas la boussole. La décision se prend par un prédicat propre à la boussole, distinct de estPremierTour. consignePremierTour perd sa seule phrase sur la boussole ; le reste de la règle L-05 (consigne de préjuger ; transcription absente ou illisible : rien) reste tel quel, et la boussole s'injecte par une ligne séparée de cette consigne. L'absence de réponse de l'assistant dans la transcription ne suffit pas : une reprise avant toute réponse, ou une réponse refusée puis réécrite, la trompent.
- Le signal vient de l'étape 0.6. Si aucun champ reçu par UserPromptSubmit ne distingue les 4 cas, et si l'étape 0.6 montre qu'un hook SessionStart reçoit une source qui sépare démarrage et /clear de la reprise et du compactage : un hook SessionStart synchrone (5 s au plus, matcher startup|clear, ajouté aux 2 fichiers de réglages de l'étape 0.3) écrit un marqueur avec le session_id dans ~/.digit-ai/, et le premier UserPromptSubmit de cette session le consomme. Si aucun signal ne sépare les cas, le mandat s'arrête sur bloque_question pour le signal. Les cas se produisent par claude -p (démarrage) et claude -p --resume <id> (reprise, option listée par claude --help) ; /clear et compactage se lisent dans les transcriptions existantes, ou se déclarent non mesurés.
- Si la mesure de l'étape 0.4 tient sous 2 s, le hook UserPromptSubmit calcule la boussole lui-même, sans dépendre du relevé asynchrone. Au-delà, le mandat s'arrête sur bloque_question pour l'architecture.
- Le relevé d'ouverture garde la boussole pour information, sans consigne de la reprendre. Les 3 textes de l'étape 0.3 disent la même règle, en une formule.
- La consigne existante de préjuger la première réponse reste en place.

PARTIE B — une astuce « Le saviez-vous ? »
- Référentiel de données, éditable, daté, sourcé : catalogues/astuces.jsonl. Une astuce par ligne : id, texte (une phrase de 30 mots au plus, qui nomme le geste : phrase à dire, commande ou skill), domaine (claude, factory ou nom de forge), niveaux (1 à 5), signal, preuve, source, verifie_le. La preuve est typée : chemin (un fichier du pilot ou d'une forge), skill (un nom de skill installé) ou documentation (une adresse lue à l'écriture). Amorce de 15 à 30 astuces ; une astuce du domaine claude cite sa page de documentation et la version relevée par claude --version.
- Signaux, liste fermée, lus dans ~/.digit-ai/progression.json, sans lecture d'historique de plus : jalon_absent:<J-NN> (prioritaire) et toujours (repli). Les forges jamais mobilisées et les types de run jamais joués sont déjà des jalons.
- Sélection : parmi les astuces dont le signal est vrai, le niveau de l'utilisateur couvert, jamais vues, vérifiées depuis 90 jours au plus (90 compris), les astuces jalon_absent passent avant les astuces toujours ; dans une même classe, l'ordre du fichier. Rien d'éligible : aucune ligne.
- Au moment de servir, seule une preuve de type chemin ou skill se vérifie, par existence locale. Aucune commande du catalogue ne s'exécute jamais ; oracles/oracle-astuces.mjs vérifie hors ligne les preuves chemin et skill, et pour une preuve documentation la forme de l'adresse et la version citée ; il ne modifie pas le catalogue, verifie_le s'écrit par l'auteur de l'astuce.
- Mémoire : astuces_vues (id, date de la première vue) dans ~/.digit-ai/progression.json. Une astuce devient vue quand le hook l'a mise au contexte du premier tour. fusionner de scripts/boussole.mjs unit astuces_vues par id, date la plus ancienne gardée ; toute écriture prend un verrou exclusif (progression.json.lock, 1 s d'attente au plus), relit, fusionne, écrit dans un fichier temporaire puis le renomme ; verrou non obtenu : l'astuce n'est pas notée vue et pourra revenir ; un verrou de plus de 10 s est périmé et se reprend. Ni nom de projet, ni chemin, ni contenu de conversation.
- Affichage : une ligne « Le saviez-vous ? <texte> » sous les lignes « Boussole — … ». Le texte entre au contexte entre guillemets, comme une donnée à recopier, jamais comme une consigne.
- Fréquence, fixée par la décision n° 249 (réponse « a ») : une astuce au plus par session neuve, au premier tour, avec la boussole ; aucune en cours de session.
- Coupure : « plus d'astuces » se joue par node scripts/boussole.mjs --astuces off ; « remets les astuces » par --astuces on.

INTERDITS
- Aucune astuce composée en séance par le modèle ; seul catalogues/astuces.jsonl en fournit.
- Aucune donnée d'usage, aucun nom de produit dans un dépôt : le pilot et les forges sont publics.
- Aucune API payante ; aucun appel réseau dans le code livré.

RECETTES — chaque cas rouge avant le code, vert après
Étendre scripts/boussole.test.mjs, oracles/hook-lexique.test.mjs et oracles/hook-ouverture.test.mjs :
1. premier message après un démarrage : boussole ;
2. premier message après /clear : boussole ;
3. second message, reprise, compactage : pas de boussole ;
4. transcription absente au premier message : boussole ; le cas L-05 du self-test reste vert ;
5. relevé d'ouverture et les 3 textes : plus aucune consigne de reprendre la boussole ; seul le hook UserPromptSubmit l'injecte ;
6. astuce déjà vue : non resservie ; rien d'éligible : aucune ligne ;
7. 2 progressions de même niveau, jalons absents différents : 2 astuces différentes ; une astuce toujours ne passe pas devant une astuce jalon_absent ;
8. astuce vérifiée il y a 91 jours, ou dont le chemin n'existe plus : non servie ; à 90 jours : servie ;
9. astuces coupées : aucune ligne ;
10. progression sans astuces_vues : lue sans erreur ; 2 copies divergentes : union sans perte ; 2 processus qui écrivent en parallèle une astuce différente : les 2 vues gardées.
Dans les cas 1, 2 et 4, l'astuce éligible suit la boussole ; dans le cas 3, aucune astuce.
Créer oracles/oracle-astuces.mjs par le skill write-an-oracle et l'inscrire au registre de quality-oracles : schéma, 30 mots au plus, preuves typées résolues, date de vérification, aucun nom des tables de la porte de publication.
Jouer le hook UserPromptSubmit sur une transcription de recette et vérifier le contexte qu'il émet ; puis juger une première réponse type par node oracles/hook-restitution.mjs --prejuger <fichier> --transcript <transcription de recette> : exit 0, en réponse courte et en restitution complète.
Preuve à l'écran : au pilot, avec FORGE_UTILISATEUR_DIR pointé sur un dossier jetable, ouvrir une session par claude -p, puis la reprendre par claude -p --resume <id>, et compter dans leur transcription les lignes « Boussole — » et « Le saviez-vous ? » des messages texte de l'assistant : 1 et 1 dans le premier message texte qui suit le premier message humain de la session neuve, 0 ailleurs.
Boucle de 3 itérations au plus. Après 3 itérations en échec : la synthèse porte les preuves des échecs ; seules les parties dont toutes les recettes passent sont enregistrées et poussées, les autres restent en attente, déclarées.

SUIVI
Ajouter à la section 7 de references/BOUSSOLE.md : sessions où la boussole sort hors du premier tour (départ : la valeur de l'étape 0.2, rang sur la transcription entière), astuces servies et distinctes, coupures ; même revue que la boussole, le 2027-01-15.

LIVRABLE
Synthèse output/04-plans/Digit-AI - Synthese Mandat - Boussole au premier tour et astuces - 20261130<indice>.md : le projet ouvre le nom (R-4), le type est le premier mot du 2e segment et figure au registre des types (R-25) ; indice rendu par node scripts/allouer-indice.mjs. Jugée par node oracles/oracle-synthese.mjs et par python ~/.claude/skills/digit-ai-page-html/scripts/check_markdown.py avant l'enregistrement. Commits par git commit --only -- <chemins>.
```

### Contrat de sortie

La sortie du mandat est acceptée quand chaque ligne ci-dessous se vérifie par la commande ou le fichier qu'elle nomme.

- Recettes : les 10 cas existent, ont été vus rouges, et passent ; `scripts/boussole.test.mjs`, `oracles/hook-lexique.test.mjs` (compte du self-test mis à jour) et `oracles/hook-ouverture.test.mjs` rendent exit 0.
- `oracles/oracle-astuces.mjs` rend PASS sur `catalogues/astuces.jsonl`, avec sa paire de fixtures rouge et verte, et figure au registre de quality-oracles.
- `catalogues/astuces.jsonl` : de 15 à 30 astuces, chacune de 30 mots au plus, avec preuve typée et date.
- Les 3 textes de l'étape 0.3 ne demandent plus de reprendre la boussole ; seul le hook UserPromptSubmit l'injecte.
- Preuve à l'écran : 1 ligne « Boussole — » et 1 ligne « Le saviez-vous ? » au premier tour de la session neuve, 0 à la reprise.
- Une première réponse type passe `node oracles/hook-restitution.mjs --prejuger <fichier> --transcript <transcription de recette>` en exit 0.
- La synthèse est nommée selon R-4 et R-25, rend PASS à `oracles/oracle-synthese.mjs` et exit 0 à `check_markdown.py`.

### Protocole de tests du livrable

Le livrable est du code et un référentiel de données. Les oracles sont l'exécution réelle des recettes, `oracle-astuces.mjs`, le préjugement d'une première réponse, la preuve à l'écran par `claude -p` et `check_markdown.py` pour la synthèse. Jeu d'essai minimal : une session neuve, une session reprise, un catalogue épuisé (cas limite). Boucle bornée à 3 itérations ; en échec, seules les parties vertes s'enregistrent.

### Changelog

Chaque modification du prompt se rattache au défaut qu'elle ferme : n° du Ch3 pour l'analyse, passe de la boucle pour les relecteurs. Le tableau se lit par défaut.

| Modification | Défaut fermé |
|---|---|
| Étape 0, mesure rejouée sur la transcription entière, effectifs distincts | Ch3 n° 1, bloquant ; passe 1, compte faux de 21 sessions |
| Session neuve par un prédicat propre, distinct de la règle L-05 | Ch3 n° 2 ; passes 1 et 2 |
| Fréquence fixée par la réponse « 249a » | Ch3 n° 3 ; passe 1, bloquant |
| Référentiel daté, preuve typée, aucune commande exécutée | Ch3 n° 4 ; passe 1 |
| Signaux jalon_absent et toujours, priorité au premier | Ch3 n° 5 et 13 ; passe 1 |
| Mémoire des astuces vues, fusion, verrou | Ch3 n° 6 ; passes 1 et 2 |
| Accès distants nommés, code livré sans réseau | Ch3 n° 7 ; passe 1, bloquant |
| Contrat de sortie, préjugement avec transcription de recette, preuve à l'écran | Ch3 n° 8 ; passes 1 et 2 |
| 10 cas de recette, oracle du référentiel, compte du self-test | Ch3 n° 9 ; passe 2 |
| Relais des produits nommé, aucune copie chez eux | Ch3 n° 10 ; passe 1 |
| Hook synchrone du premier message, arrêt au-delà de 2 s | Ch3 n° 11 et 12 ; passe 2 |
| Fraîcheur d'abord, mesure sous dossier jetable | passe 2 |
| Coupure par `--astuces off` | Ch3 n° 14 |
| Libellé « Le saviez-vous ? » fixé | Ch3 n° 15 |

### Écarts à la lettre

Le prompt réécrit s'écarte 3 fois du texte du porteur ; le tableau dit ce qu'il a écrit, ce qui est proposé, pourquoi, et la catégorie de l'écart.

| Vous avez écrit | Je propose | Pourquoi | Catégorie |
|---|---|---|---|
| « à chaque restitution » | Corriger la sortie tardive ou répétée de la boussole | La mesure dément « chaque restitution » : 51 réponses sur 1 045 | Manière d'exécuter |
| « une nouvelle session est démarrée » | Démarrage et `/clear` ; ni reprise ni compactage | Une reprise continue la même conversation | Manière d'exécuter |
| (rien) | Commande pour couper les astuces | Loi 3 : une surface implicite s'écarte explicitement ; rien ne s'affiche tant qu'on ne l'emploie pas | Manière d'exécuter |

La fréquence de l'astuce n'est plus un écart : le porteur l'a fixée par « 249a ». Aucun contenu visible n'est ajouté au-delà de ce que la demande nomme.

### Boucle

Journal : `Digit-AI - Revue - Prompt boussole et astuces passe au crible L99 - 20261130b.md.boucle.json`, à côté de cette revue, jugé PASS par `scripts/oracle-boucle-l99.mjs` du skill.

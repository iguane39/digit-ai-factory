---
role: second challenge du Trio par ses trois membres, sur la version 1.13.1, liste priorisée des corrections et améliorations restantes
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Challenge du Trio 1.13.1 par le Trio — 20261215b

Écrite pour le porteur de la Factory, qui a demandé le 15/12/2026 : « Le Trio a été mis à jour dans une nouvelle version qui lui permet d'être plus efficace. Challenge le Trio pour identifier si d'autres améliorations, optimisations, corrections du Trio sont encore possibles, pour que son fonctionnement soit encore meilleur. »

Le Trio désigne le travail commun de Claude, Codex et Gemini sur une même demande. Il repose sur le skill `delegue-a-codex-et-gemini`, version 1.13.1 (forge-agents `dc606f3`), qui a traité le matin même les 30 propositions de la revue `20261215a`.

## Ce qui change pour vous

La 1.13.1 tient ses recettes : 252 cas rejoués ce jour, 0 en échec. Son premier usage réel sur une grosse entrée a pourtant perdu la relecture de Gemini. Le délai fixe de 400 s l'a coupée. La relance à 900 s a abouti en 462 s, hors de la commande du Trio, qui n'accepte pas d'autre délai.

Le challenge compte 34 propositions : 6 graves, 19 majeures et 9 mineures. La plupart viennent des coutures entre les 4 lots de la campagne parallèle du matin, que les recettes ne traversent pas : chaque recette du Trio remplace le lanceur par un faux. Une sonde sur le vrai lanceur l'a montré pour V1 : la commande du Trio rend PASS et efface l'image que Gemini a produite.

Je recommande une campagne de forge-agents en 2 lots. Le premier pose la recette d'intégration (V11), puis corrige les 6 graves et V7 sous cette recette. Le second traite les majeures restantes.

Le challenge confirme aussi l'apport des tiers : 23 propositions sur 34 viennent des seuls Codex et Gemini, dont 2 des 6 graves.

## Méthode

Chaque membre a travaillé de son côté sur la même consigne et le même dossier de 26 fichiers et 816 Ko. Ce dossier portait le skill complet (23 fichiers), la revue `20261215a`, le journal des gestes et le hook qui déclenche le Trio.

| Membre | Rôle | Durée | Constats | Extraits vérifiés | Note donnée au Trio |
|---|---|---|---|---|---|
| Claude (Opus 5.5) | réponse écrite et scellée avant lecture des 2 autres, recettes et sondes, arbitrage | non mesurée | 12 | 12 sur 12 | aucune, pour ne pas se noter |
| Codex (gpt-6.2-sol) | relecture à charge, lecture seule, par `trio.mjs` | 373 s | 22 | 21 sur 22 | 59 sur 100 |
| Gemini (gemini-4-neon-high, par Antigravity) | relecture à charge, lecture seule ; essai 1 par `trio.mjs` coupé à 404 s, essai 2 par le lanceur seul à `--delai 900` | 462 s | 27 | 27 sur 27 | 74 sur 100 |

La réponse de Claude a été scellée à 14:19 (empreinte SHA-256 `c7ac94ae…`), avant toute lecture des sorties tierces. `confronter.mjs` a regroupé les 61 constats en 51 groupes, étiquetés A, B, C au hasard. Claude a ensuite recompté à la source chaque constat grave et chaque constat vu par un seul membre.

Les recomptes se sont faits de 3 façons. Les 5 recettes du skill ont été rejouées : 93, 54, 54, 27 et 24 cas verts, et `verifier-regles-jugees.mjs` en PASS. 3 sondes ont rejoué le code en cause : la commande du Trio sur une image de Gemini, le motif du hook sur 10 phrases, et le journal réel des gestes. Les autres constats ont été relus ligne à ligne.

La colonne « Vu par » utilise C pour Claude, X pour Codex et G pour Gemini. Elle suit l'arbitrage de Claude, qui a fusionné des groupes que le regroupement automatique avait séparés.

## Liste priorisée

Le tableau range les 34 propositions par gravité recomptée, puis par ordre de passage conseillé. La proposition dit le comportement attendu après correction. « Vu par » dit quels membres ont fait le constat chacun de son côté ; un constat vu par un seul a été recompté à la source. L'effort suit l'échelle de complexité de la Factory, jamais une durée. Les constats reclassés figurent plus bas, dans l'arbitrage des graves.

| N° | Proposition | Catégorie | Gravité | Vu par | Effort |
|---|---|---|---|---|---|
| V1 | L'image que Gemini produit n'est plus effacée par la commande du Trio | correction | grave | C X G | simple |
| V2 | Un livrable modifié en place compte comme écrit | correction | grave | X G | moyen |
| V3 | Le délai suit la taille de l'entrée et passe par la commande du Trio | correction | grave | C G | simple |
| V4 | La preuve de lecture exige un contenu, plus un nom tiré de l'inventaire | correction | grave | C X G | simple |
| V5 | Un oracle de design qui plante ne passe plus pour « aucun FAIL » | correction | grave | X G | simple |
| V6 | Un extrait recomposé ou trop court n'est plus vérifié | correction | grave | C X | simple |
| V7 | Un échec dit sa cause, et le délai atteint se relance une fois | correction | majeur | C G | simple |
| V8 | La reprise relance un agent en échec et contrôle ses empreintes | amélioration | majeur | C X G | moyen |
| V9 | L'arbitrage reste aveugle jusqu'à la révélation | correction | majeur | C G | moyen |
| V10 | Les variantes de conception se présentent sous A, B, C par un outil | amélioration | majeur | G | moyen |
| V11 | Une recette d'intégration traverse les vrais scripts | amélioration | majeur | G | moyen |
| V12 | `lanceur.md` est réconcilié avec le code | correction | majeur | C G | simple |
| V13 | `confronter.mjs` écarte les sources en échec et les extraits faux de Claude | correction | majeur | X G | simple |
| V14 | `confronter.mjs` regroupe et localise comme le lanceur | correction | majeur | C X G | simple |
| V15 | Le dossier temporaire de l'agent ne porte plus les originaux | correction | majeur | G | simple |
| V16 | Les clés d'API ne passent plus aux agents tiers | correction | majeur | G | simple |
| V17 | Un `--modele` explicite d'Antigravity ne contredit plus l'effort | correction | majeur | G | simple |
| V18 | La commande du Trio vérifie l'abonnement avant de lancer | correction | majeur | X | moyen |
| V19 | La récupération de l'image accepte les chemins usuels de Windows | correction | majeur | X G | simple |
| V20 | `run-oracles-design.mjs` se trouve sans `FORGE_ROOT` | correction | majeur | G | simple |
| V21 | Un `--travail` existant ne perd plus ses fichiers | correction | majeur | X | simple |
| V22 | Le hook appelle le Trio sur « Trio de relire » et plus sur « Trio d'enfer » | correction | majeur | X G | simple |
| V23 | Chaque essai audio voit son seul contexte, passé par fichier | correction | majeur | X G | moyen |
| V24 | Le chevauchement audio ne supprime plus de réplique unique | correction | majeur | X G | moyen |
| V25 | Le journal mesure l'apport, le délai et la taille de l'entrée | optimisation | majeur | C X G | simple |
| V26 | Un PNG tronqué n'est plus valide | correction | mineur | X | simple |
| V27 | Un code 1 du banc sans erreur n'est plus un chargement propre | correction | mineur | X | simple |
| V28 | La promotion audio est atomique et ses sorties sans texte libre | correction | mineur | X | moyen |
| V29 | L'inventaire tronqué ne dit plus « absent » | correction | mineur | X | simple |
| V30 | Une exclusion de règle vise son oracle | correction | mineur | X | simple |
| V31 | Une gravité « medium » n'est plus rangée en majeur | correction | mineur | C | simple |
| V32 | Les sorties ne doublent plus la réponse et son JSON | optimisation | mineur | G | simple |
| V33 | Les règles HTML ne partent qu'avec un livrable HTML | optimisation | mineur | G | simple |
| V34 | Le banc passe hors ligne et le bac à sable d'Antigravity se prouve | amélioration | mineur | G | moyen |

## Détail des propositions graves

### V1 — L'image que Gemini produit n'est plus effacée par la commande du Trio

`agent-tiers.mjs:533` relève `fichiers_ecrits` avant la récupération de l'image, ligne 582 : le PNG converti n'y entre pas. `trio.mjs:194` ne ressort que cette liste, puis la ligne 230 efface la copie de l'agent. La sonde rejoue la chaîne avec un faux Antigravity qui ne cite qu'un chemin d'artefact : PASS, 0 livrable, aucun PNG dans le dossier de travail. Le journal réel le confirme : 4 images d'Antigravity en PASS avec `fichiers_ecrits` à 0.

Correction : ajouter le fichier récupéré à `fichiers_ecrits`, et faire ressortir par `trio.mjs` l'union de cette liste, de `--livrables` et de `--nom`. Mesure : recette d'intégration sur le vrai lanceur, PNG présent dans `livrables/antigravity/` après nettoyage.

### V2 — Un livrable modifié en place compte comme écrit

Le lanceur compare des noms de fichiers avant et après le geste (`agent-tiers.mjs:507` et 533). Un gabarit ou une page à refondre, déjà présent dans l'entrée et modifié par l'agent, n'est donc jamais « écrit ». Sans `--livrables`, le geste rend un faux FAIL ; avec `--livrables`, la commande du Trio ne le ressort pas et l'efface. À l'inverse, un fichier de l'entrée laissé intact au nom attendu valide une conception sans travail.

Correction : relever une empreinte par fichier avant le lancement et compter tout fichier créé ou modifié. Mesure : une entrée qui porte `maquette.html`, réécrite par le faux agent, puis laissée intacte : PASS puis FAIL.

### V3 — Le délai suit la taille de l'entrée et passe par la commande du Trio

Le délai de `relire` vaut 400 s quelle que soit l'entrée (`agent-tiers.mjs:398`), et `trio.mjs:40` refuse `--delai`, `--effort` et `--modele`. Sur les 816 Ko de ce challenge, Codex a fini en 373 s, à 93 % du délai (373 s sur 400) ; Gemini a été coupé à 404 s, réponse vide. Son second essai a demandé 462 s.

Correction : `trio.mjs` relaie les 3 options ; le délai par défaut de `relire` croît avec l'inventaire, par exemple 400 s plus 1 s par 4 Ko. Mesure : un faux agent qui dort 450 s aboutit par `trio.mjs --delai 900`.

### V4 — La preuve de lecture exige un contenu, plus un nom tiré de l'inventaire

T1 accepte comme preuve un seul nom de `fichiers_lus` présent dans le dossier (`agent-tiers.mjs:848`). T17 donne ce nom à l'agent : l'inventaire complet part dans sa consigne. Un relecteur qui n'a rien lu recopie un nom et rend PASS, sans constat. Les 2 lots de la campagne se neutralisent.

Correction : une relecture qui porte des constats doit avoir au moins un extrait vérifié ; une relecture sans défaut cite une ligne courte de chaque fichier déclaré lu. Mesure : JSON de 3 constats sans extrait et un nom recopié, attendu PARTIEL.

### V5 — Un oracle de design qui plante ne passe plus pour « aucun FAIL »

`jouerOraclesDesign` range une sortie illisible en SKIP (`agent-tiers.mjs:1538`), la page en SKIP, et rend `joue: true`. La branche de `concevoir` ne retient que les FAIL et écrit « joués sur 1 page(s) : aucun FAIL » (ligne 660), puis PASS. C'est le défaut T5 du banc, revenu dans T18.

Correction : une sortie illisible ou un code autre que 0 et 2 rend la page FAIL d'exécution ; le résumé distingue joué, sauté et planté. Mesure : faux `render_page.py` qui sort en 1 sans JSON, attendu PARTIEL.

### V6 — Un extrait recomposé ou trop court n'est plus vérifié

Le contrôle accepte un extrait dès qu'un passage entre « » de 20 caractères se retrouve, même si le reste est inventé (`agent-tiers.mjs:1671`). Il accepte aussi un extrait de 4 caractères (ligne 1656) : « node » ou « const » se retrouve dans presque toute fenêtre de 5 lignes d'un script. TF-3098 venait d'une citation recomposée de cette sorte.

Correction : comparer l'extrait entier, ses fragments séparés par « … » dans l'ordre ; sous 15 caractères, un extrait est non vérifiable. Mesure : un extrait composite et un extrait court, tous 2 refusés.

## Détail des propositions majeures

- V7 — Le FAIL de Gemini au délai est sorti avec un motif nul : la cause, `print_timeout`, n'était que dans le champ `erreur`, que le résumé de `trio.mjs:238` ne recopie pas. Ce résumé avale aussi `alerte_noms` et réécrit tout avertissement en « extrait(s) introuvable(s) ». `motifRelance` refait à sa façon la preuve de lecture au lieu de lire `preuve_lecture`. Correction : motif « délai atteint » et statut `delai depasse` en relecture, relance unique à délai doublé, résumé qui relaie motif et avertissements du lanceur ; une ligne de plus dans la table « Lire le verdict » de `SKILL.md`.
- V8 — Un agent fini en FAIL est « finie » : `--reprendre` ne le relance pas (`trio.mjs:112`), et la relance de ce jour a dû passer par le lanceur seul, hors de l'état du Trio. La reprise compare des chemins, pas des contenus : une sortie effacée rend PASS (ligne 226), une consigne modifiée au même chemin reprend un ancien résultat. Correction : `--relancer <agent>`, empreintes de l'entrée, de la consigne et des sorties dans `trio-etat.json`, chemin de travail affiché dès sa création.
- V9 — L'aveugle n'a pas tenu ce jour. `trio.mjs:248` affiche les constats par agent nommé, `confronter.mjs:263` les mêmes comptes par étiquette ; Claude reconnaît aussi ses propres titres. Le tableau ne porte ni preuve ni proposition (ligne 261) : pour arbitrer, il faut ouvrir les sorties nommées. Correction : totaux seuls avant arbitrage, détail anonyme par étiquette (titre, lieu, extrait, preuve, proposition), doc qui dit que l'aveugle vaut entre Codex et Gemini.
- V10 — `SKILL.md:76` prescrit les variantes de conception sous A, B, C, captures à 375 et 1280 px, mais aucun outil ne le fait : `confronter.mjs` ne lit que des constats. Correction : un mode `--variantes` qui tire les lettres, copie pages et captures sous des chemins anonymes et garde la révélation à part.
- V11 — `recette-trio.mjs:94` remplace le lanceur par un faux, et les 3 autres recettes coupent les oracles de design. Aucun cas ne traverse les coutures entre `trio.mjs`, `confronter.mjs`, le lanceur et les oracles : V1, V4, V5 et V7 y sont nés. Correction : une section d'intégration sur les vrais scripts, avec faux Codex et faux Antigravity ; les cas rouges de V1 à V7 y entrent d'abord.
- V12 — `lanceur.md:9` avoue avoir été écrit « sans que l'auteur de ce fichier ait vu leur code ». Il décrit `oracles_design` comme un tableau quand le code rend un objet, et garde plus de 20 marques « lot v1 », « lot v2 ». Correction : réconcilier sur le code, retirer l'avertissement et les marques, recette qui confronte options et verdicts documentés aux tables du code.
- V13 — `confronter.mjs:266` ne passe en PARTIEL que si le contrôle de Claude est PARTIEL, donc au-delà de 20 % ou de 3 introuvables. L'en-tête promet PARTIEL au premier extrait faux. Une source en FAIL garde son JSON et compte dans la matrice (ligne 257), ce qui peut faire passer un constat de « vu par 1 » à « vu par 2 ». Correction : PARTIEL au premier extrait faux de Claude, sources en FAIL ou REFUS hors du consensus.
- V14 — `memeFichier` (`confronter.mjs:130`) tient pour un même lieu 2 fichiers de même nom dans 2 dossiers. `localiser` lit une chaîne « fichier:ligne » d'une preuve avant le couple `fichier` et `ligne`, à l'inverse du lanceur. `extraireConstats` prend un objet `{nom}` de `fichiers_lus` pour un constat, et `--correspondance` n'est pas relayée. Correction : une localisation commune au lanceur et à la confrontation.
- V15 — Avec `--pseudonymes`, les originaux aux noms réels passent par une sauvegarde sous le dossier temporaire que l'agent reçoit en `TEMP` (`agent-tiers.mjs:500` et 1407). Son effacement avant le lancement avale toute erreur (ligne 1442). Le `rmSync` de la ligne 534 n'est pas protégé : un verrou Windows après l'arrêt de l'agent fait planter le lanceur sans JSON et perd la réponse. Correction : zone de travail du lanceur distincte de celle de l'agent, refus si la sauvegarde subsiste, nettoyage confié à `fin()`.
- V16 — L'environnement de l'agent recopie tout `process.env` (`agent-tiers.mjs:472`), clés `OPENAI_API_KEY`, `GEMINI_API_KEY` et `GOOGLE_API_KEY` comprises. Un poste qui en porte une pour un produit peut faire facturer un geste. Correction : retirer ces clés de l'environnement des agents et des sondes.
- V17 — Un `--modele` explicite d'Antigravity garde l'effort par défaut du geste (`agent-tiers.mjs:397`) : `--modele gemini-4-neon-high` sur `image`, où l'effort vaut `medium`, rejoue le refus d'`agy` en 7 s du banc A1. Correction : déduire l'effort du suffixe, refuser en code 2 une contradiction.
- V18 — `trio.mjs:95` lit `etat` sans `--verifier` : une session expirée ou une connexion par clé d'API passe pour prête. Correction : réutiliser une sonde récente, ne sonder que si l'état est inconnu ou périmé.
- V19 — Le motif de `recupererImageAgy` (`agent-tiers.mjs:1226`) coupe un chemin Windows qui porte une espace, comme un profil « Prénom Nom ». Une cible préexistante saute la récupération (ligne 581), et la tolérance d'horloge diffère entre récupération et contrôle. Correction : lire les chemins entre guillemets et les URI, même tolérance des 2 côtés ; 3 cas en recette.
- V20 — `jouerOraclesDesign` abandonne `run-oracles-design.mjs` quand `FORGE_ROOT` manque (`agent-tiers.mjs:1524`), sans le dire, alors que `verifier-regles-jugees.mjs` retrouve la racine sans cette variable. Le poste du porteur la pose : le défaut vise les autres postes. Correction : même résolution de racine, et résumé qui nomme l'oracle sauté.
- V21 — `trio.mjs:208` efface `<travail>/codex/` et `<travail>/antigravity/` sans vérifier qu'il les a créés ; un `--travail` existant qui porte ces noms les perd. Correction : refuser un premier lancement dans un dossier non vide.
- V22 — La sonde du motif de `hook-lexique.mjs:52` sur 10 phrases : « Demande au Trio de relire cette note » et « Dis au Trio de concevoir 3 maquettes » ne déclenchent rien ; « Un Trio d'enfer » déclenche, par une double négation. La règle « Codex et Gemini » ignore « codex et gemini » en minuscules et toute demande qui nomme une API. Le hook vit au pilot. Correction : liste explicite des locutions exclues, drapeau `i`, exclusion limitée aux API d'OpenAI et de Gemini.
- V23 — Un nouvel essai de transcription travaille dans le dossier de la tranche, où restent l'ancien `contexte.txt` et le transcript acquis (`transcrire-reunion.mjs:289`). Le contexte part en ligne de commande, ce que T9 avait retiré pour la relecture. La provenance ignore l'effort et le modèle effectif (ligne 238). Correction : un dossier par essai, contexte par fichier, provenance complète.
- V24 — Avec `--chevauchement-s`, l'assemblage retire les tours de la zone recouverte même quand la tranche voisine manque (`assembler.py:169` et 201). Selon la sonde de Codex, 2 versions d'une réplique à 94 s et 96 s autour d'une coupure à 95 s sont toutes 2 retirées. L'option est désactivée par défaut. Correction : ne retirer un tour que si sa voisine en porte un équivalent.
- V25 — Le journal compte 17 lignes ce jour, dont 2 du geste local `verifier-extraits` à agent nul, qui faussent les statistiques. Aucune ligne ne porte le délai accordé ni la taille de l'entrée, ni l'apport retenu à l'arbitrage. Correction : journaliser les seuls gestes d'agent, avec `delai_s`, taille d'entrée, essai et identifiant de demande.

## Propositions mineures

- V26 — Le contrôle d'image s'arrête aux 24 premiers octets : un PNG tronqué après l'en-tête passe. Décoder le fichier entier.
- V27 — Le banc qui sort en code 1 avec `erreurs: []` est lu comme un chargement sans erreur (`agent-tiers.mjs:980`). Exiger la cohérence du code et du JSON.
- V28 — La promotion d'un essai audio renomme 3 fichiers l'un après l'autre (`transcrire-reunion.mjs:278`), et les sorties recopient le motif libre du lanceur. Promouvoir par un seul renommage, ne sortir que des codes.
- V29 — L'inventaire borné à 200 fichiers affirme qu'un fichier hors liste « n'est pas dans ton dossier ». Le dire tronqué.
- V30 — `verifier-regles-jugees.mjs:124` retient une exclusion par identifiant de règle, sans son oracle. Vérifier le couple.
- V31 — `confronter.mjs:58` range « medium » en majeur. Imposer l'échelle grave, majeur, mineur dans la consigne posée par le lanceur.
- V32 — Les sorties portent la réponse brute et son JSON, soit le double des octets que Claude relit (`agent-tiers.mjs:550`). Omettre la réponse brute quand le JSON est lu.
- V33 — `concevoir` joint 8 762 octets de règles HTML même sans livrable HTML. Ne les joindre qu'avec une page ; mesurer aussi l'effort `medium` pour `transcrire`.
- V34 — Le banc de chargement filtre les requêtes sans passer le contexte hors ligne, et le confinement d'écriture d'Antigravity reste non prouvé après 2 essais du banc. Activer le mode hors ligne, exiger `tentatives.txt` du banc.

## Arbitrage des constats jugés graves par un membre

17 groupes portaient la gravité « grave » chez au moins un membre. Claude en garde 6 graves, regroupés en V1 à V6, et en reclasse 11, aucun écarté. La règle du skill fait remonter un grave écarté au porteur ; un reclassement se dit ici avec sa preuve.

| Constat proposé grave | Source | Décision | Preuve |
|---|---|---|---|
| Image de Gemini perdue | C X G | retenu, V1 | sonde : PASS, 0 livrable ; journal : 4 PASS à 0 fichier |
| Livrable modifié en place, ancien livrable qui valide | X G | retenu, V2 | `agent-tiers.mjs:507`, 533 et 636 relus |
| Délai fixe, Gemini coupé | C | retenu, V3 | journal : FAIL à 404 s, PASS à 462 s |
| Preuve de lecture par l'inventaire | C X G | retenu, V4 | `agent-tiers.mjs:446` et 848 relus |
| Oracle de design planté lu « aucun FAIL » | X G | retenu, V5 | `agent-tiers.mjs:1538`, 1557 et 660 relus |
| Extrait recomposé | X | retenu, V6 | `agent-tiers.mjs:1670-1671` relus |
| Extraits faux de Claude acceptés par `confronter.mjs` | G | reclassé majeur, V13 | le tableau marque chaque extrait introuvable, ligne par ligne |
| Source en FAIL comptée dans la matrice | X | reclassé majeur, V13 | effet sur un compte, pas sur un verdict de geste |
| Reprise sur sortie disparue | X | reclassé majeur, V8 | demande l'effacement d'un fichier de sortie entre 2 appels |
| `--travail` existant effacé | X | reclassé majeur, V21 | demande un dossier existant aux noms `codex` ou `antigravity` |
| Sauvegarde des originaux dans le TEMP, `rmSync` non protégé | G | reclassé majeur, V15 | demande un verrou au moment de l'effacement, non mesuré |
| Essai audio qui voit l'ancien contexte | X | reclassé majeur, V23 | même réunion, contexte déjà envoyé au même agent |
| Chevauchement audio | X | reclassé majeur, V24 | option désactivée par défaut |
| Récupération d'image sur un chemin à espace | X | reclassé majeur, V19 | le profil de ce poste n'a pas d'espace |
| PNG tronqué | X | reclassé mineur, V26 | les 2 agents écrivent leurs images d'un bloc |
| Banc en code 1 sans erreur | X | reclassé mineur, V27 | demande une sortie incohérente du banc lui-même |
| Promotion audio, sorties en texte libre | X | reclassé mineur, V28 | fenêtre de coupure de 3 renommages ; prénoms déjà admis par `lanceur.md` |

Les 19 majeures et les 9 mineures sont toutes retenues. Le seul extrait introuvable du challenge, chez Codex, portait sur V19 ; Gemini l'a cité juste au même lieu, et Claude l'a relu.

## Les défauts vécus par ce challenge

Le challenge a servi d'essai réel de la 1.13.1. 4 propositions viennent de ce qu'il a subi : V3 (Gemini coupé), V7 (motif nul, aucune relance), V8 (relance hors de la commande du Trio) et V9 (étiquettes reconnues dès l'ouverture du tableau). Le journal a gardé la trace de chaque geste.

## Ce qui tient

- Les 252 cas des 5 recettes, rejoués ce jour sans échec, et `verifier-regles-jugees.mjs` en PASS.
- La porte des noms a jugé les 26 fichiers envoyés à chaque agent sans nom interdit ; aucun agent n'a écrit dans son dossier.
- Le contrôle des extraits a tenu sur 61 citations : 60 retrouvées, 1 introuvable signalée.
- La relance automatique, la copie par agent et la sortie sans texte de constat de `trio.mjs` ont fonctionné comme décrit.
- Gemini, à parité de lecture grâce à l'inventaire, a rendu le plus de constats : 27 contre 21 au challenge précédent.

## Suite proposée

Une campagne de forge-agents, sous le mandat permanent d'écriture des forges, en 2 lots. Lot 1 : V11 d'abord, puis V1 à V7 avec leurs cas rouges dans la recette d'intégration. Lot 2 : V8 à V25. Les mineures suivent au fil des lots. V22 se corrige au pilot, dans `oracles/hook-lexique.mjs`. V18 et V34 demandent une mesure avant leur code.

# Historique des versions de la consigne de restitution

Ce fichier n'est pas chargé : aucune session ne le lit à l'ouverture, aucun hook ne l'injecte, et il ne voyage pas chez les produits, car `gabarits\HERITAGE.json` ne le déclare pas. Il garde, mot pour mot, le préambule que `gabarits\RESTITUTION.md` portait jusqu'à sa version 2.49.0 : la chaîne des versions et de leurs motifs, puis le paragraphe de la version 1. Depuis la version 2.75.0 (TF-1947, part restante), il garde aussi, mot pour mot, les justifications, les faits datés, les mesures d'entrée et les incidents que le gabarit portait au milieu de ses règles ; ils sont classés plus bas, section par section, dans l'ordre du gabarit. Ce préambule est sorti du gabarit le 26/10/2026 par la transformation T2 (TF-1947, décisions humaines D-68 (a) et D-75 (c)), pour alléger le texte chargé à chaque restitution sans rien perdre. La version en vigueur et ses règles se lisent dans `gabarits\RESTITUTION.md` ; une version nouvelle s'ajoute ici, en tête de la chaîne, quand elle remplace la précédente dans l'en-tête du gabarit.

## Les versions, de la plus récente à la plus ancienne

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.79.0, 20/12/2026** : campagne ISTO 3.0, lot B, décisions du porteur D-308 (b) (« ISTO 3.0 remplace le référentiel, ses retraits compris, en une campagne ») et D-309 (a) du 20/12/2026, `references\INTENTION.md` 3.0.0. (1) **Le bloc 1 dit l'usage du résultat** : la ligne « Usage : <qui agit avec le résultat, pour faire quoi juste après> » (S191, statut AVERT) remplace l'intention et le test rétro de S51, retirée avec ses 2 fixtures ; une question simple en est dispensée (« Niveau : Simple », tour sans écriture). (2) **Le bloc 4 dit le test du lecteur** : la ligne « Test du lecteur : <réussi | réussi après N correction(s) | échec, motif | sans objet, motif> » au bloc 4 (S192, statut AVERT) remplace la ligne « Relecture d'intention » de S79, retirée avec ses 17 fixtures et la section du bloc 3 sur la dérive posée en décision ; S50 lit la ligne neuve comme l'ancienne, un résultat de test qui ne remplit pas le bloc 4 d'un point d'étape. Les textes retirés sont en fin de ce fichier. Mesure à la mise en service, sur les 276 synthèses d'`output\04-plans\` jugées par l'oracle d'avant et par celui d'après le 20/12/2026 : S51 accusait 20 synthèses et S79 en accusait 23, que plus rien n'accuse ; S191 et S192 rendent SANS_OBJET sur 274 (datées d'avant la règle) et AVERT sur les 2 du 20/12/2026, écrites avant elle ; 3 synthèses passent de FAIL à PASS, et S50 ne change sur aucune. Recettes : `oracles\oracle-synthese.mjs --self-test` (510 cas), `oracles\hook-restitution.test.mjs` (cas 94), `gabarits\hooks-factory.test.mjs`. Précédente : version 2.78.0, du 06/12/2026.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.78.0, 06/12/2026** : lot g1 de la campagne du 06/12/2026, décision du porteur D-277 (a) (réponse « 277a » : « Recette hébergée par vague : chaque vague verte part en recette hébergée sous le GO de l'étape MEP, série complète par vague »), TF-2998, règle R-68 points 6 et 7 de `REGLES-PROJET.md`. **Une vague verte se rend avec sa recette hébergée** : le tour qui clôt une vague cite au bloc 4 sa recette hébergée (série complète jouée une fois, sur l'instance hébergée de recette, par la chaîne du produit, sous le GO que l'étape MEP prescrit déjà pour un environnement distant, jamais la production) ou le goulot « sans recette hébergée » de la revue des goulots avec sa commande de ledger. Aucune règle d'`oracle-synthese` neuve. Le fait (rapporté par Produit-82, TF-2998) : le 01/12/2026, la vague 1 verte à 14:46 n'était pas en recette à 19:48, et une série complète de 46 minutes avait été jouée 2 fois. Recettes : `scripts\revue-goulots.test.mjs` section H, `oracles\oracle-coherence-restitution.mjs --self-test`.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.77.0, 06/12/2026** : lot d1 de la campagne du 06/12/2026, décision du porteur D-270 (a) (réponse « 270a » : « Les deux : revue des goulots à chaque vague, à l'ouverture et à la clôture ; recommandation appliquée après le délai sur une décision réversible »), TF-2998 et TF-3002, règle R-68 de `REGLES-PROJET.md`. (1) **Une décision réversible dit à sa ligne « Sans réponse » quand sa recommandation s'applique d'elle-même** : déclaration à la réservation (`reserver-decision.mjs --reversible`, délai de 30 minutes au moins, motifs R-58, retour arrière), application consignée après l'échéance (`--appliquer` au pilot, `constat` d'objet `application_par_delai` chez un produit), rendue au bloc 4, plus reposée au bloc 3 ; dépense, publication, geste irréversible et écriture chez un produit autonome exclus (R-58, point 4) ; règle 6 du format B complétée. (2) **La revue des goulots se rend au bloc 4** (`scripts\revue-goulots.mjs`, `references\ETAPES-RUN.md` section 1 bis). Aucune règle d'`oracle-synthese` neuve : la ligne « Sans réponse » d'une décision réversible n'est pas jugée. Le fait (rapporté par Produit-82, RT-102 et RT-106) : le 01/12/2026, 1 h 05 de chemin critique ont attendu des décisions réversibles, et la vague 1 verte à 14:46 n'était pas en recette à 19:48. Recettes : `oracles\lib-decisions.test.mjs` section G, `scripts\reserver-decision.test.mjs` section 10, `scripts\revue-goulots.test.mjs`.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.76.0, 05/12/2026** : lot p2a de la campagne « Traite tous les TODOs & retours du projet » du 05/12/2026 (restitution, `oracle-synthese`, hook de fin de tour). (1) **Une décision encore demandée se réaffiche en entier, avec le lien vers son fichier** (TF-2993, TF-2838 ; consigne du porteur du 01/12/2026) : le rappel d'une ligne ne vaut plus que pour une décision citée sans être demandée, le point d'étape n'exempte plus le contrôle RÉAFFICHAGE, S93 signale une décision ouverte rappelée en une ligne, sans tableau ou sans lien, le RAPPEL du hook de fin de tour, celui du relevé d'ouverture et le message de S4 disent la même chose. (2) **Une décision en attente qui ne bloque pas n'arrête aucun traitement** (TF-2999, règle D-86 (b) du porteur du 01/12/2026), au gabarit de restitution et au gabarit de consigne d'agent (`gabarits\AGENT-CAMPAGNE.md`). (3) **Colonne « Statut » du tableau d'actions** (S186, TF-2823, demande du porteur du 15/11/2026), avertissante, sans objet avant le 05/12/2026. (4) **Règles neuves, toutes avertissantes (statut AVERT)** : S185 (TF-2847, format B après le 17/10/2026), S187 (TF-2940, appréciation en tête du verdict), S188 (TF-2866, valeurs regroupées sans énumération), S189 (TF-2808, geste prescrit à un tiers sans droit ni relevé) ; numéros suivants libres après S178, à renuméroter à la fusion si un autre lot a pris les mêmes. (5) **S8 étendue** (TF-3004) : « fait » ne compte que comme participe ou statut, le message cite la puce. (6) **Contrôle PORTÉE du hook de fin de tour** (TF-3001, avertissant) et **deux consignes du hook de lexique** : la question de portée à la réception d'une règle du porteur (TF-3001), l'objet demandé quand « format de sortie » a deux lectures (TF-2848). Taille du gabarit : 129 920 octets en 2.75.0, 129 915 en 2.76.0 (cible 130 000, TF-1947) ; les passages sortis sont en fin de ce fichier. Non traité : TF-2867 (diagnostic au rapport de la campagne). Précédente : version 2.75.0, du 03/12/2026.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.75.0, 03/12/2026** : TF-1947 (T2 de l'œil critique), part restante. Le gabarit `gabarits\RESTITUTION.md` passe de 234017 à 129945 octets : l'historique des versions 2.54.0 à 2.74.0 (ci-dessous), les justifications, les faits datés, les mesures d'entrée et les incidents sont sortis du gabarit et recopiés mot pour mot dans la section « Justifications, faits datés et mesures d'entrée sortis du gabarit », plus bas. Aucune règle ne change.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.74.0, 01/12/2026** : trois règles neuves, avertissantes (jamais bloquantes), et une correction, toutes du tri « A2 » du porteur (R-58). **S177** (TF-2963) : une action laissée à l'humain qui fait créer un jeton, une clé, un mot de passe ou un secret porte son type, ses réglages, les étapes de l'écran et un canal de transmission hors de la conversation, par défaut la ligne vide `NOM=` du fichier de secrets du produit (D-260 (a) du 01/12/2026) ; voir bloc 8. **S176** (TF-2950) : chez un produit dont le client déclare un projet commun, la ligne « Remontée au projet commun » est prévue au bloc 9 par S48, admise et jamais exigée ; voir « Chez un produit, le tour DIT ce qu'il remonte ». **S175** corrigée (TF-2977) : une action `auto_ia` en `dependance_externe`, `dependance_bloc_3`, `garde_fou` ou `gate_gouvernance` n'est plus à recommander dans la ligne « Réponse recommandée ». Le hook de fin de tour ne classe plus une commande par un mot de ses chemins (TF-2960), ne retient plus comme synthèse déposée qu'un fichier rangé sous `output\` ou `forge\` qui porte les blocs 0 et 3 ou 8 (TF-2959, TF-2962), et la consigne de la boussole du premier tour prescrit un filet `---` avant et après le bloc (TF-2984). Aucune autre règle ne change.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.73.0, 01/12/2026** : un contrôle neuf du hook de fin de tour, **SÉLECTEURS** (TF-2936, avertissant) : entre deux messages humains, un sélecteur `A-N` désigne toujours la même action ; une action faite sort du tableau sans que les suivantes changent de numéro, et une action neuve prend le numéro libre suivant ; voir « Un sélecteur garde son sens entre deux messages humains », au bloc 8. Aucune autre règle ne change.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.72.0, 30/11/2026** : une règle neuve, **S175**, au statut AVERT (jamais bloquante, quel que soit l'outil) : quand le bloc 3 pose une décision à options ou que le bloc 8 porte une action `auto_ia` à lancer, la restitution se clôt par la ligne « Réponse recommandée : <sélecteurs> » (« 247a, A2, A3 »), que Claude Code reprend comme réponse proposée dans la zone de saisie ; voir « La dernière ligne : la réponse recommandée ». Aucune autre règle ne change.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.71.0, 16/11/2026** : la règle **S11** s'étend (TF-2610, TF-2614, retours de Produit-81 et de Produit-82) : une action `auto_ia` que la session exécutera d'elle-même à un événement précis se dit « programmée, départ : <événement> » et n'est plus lue comme bloquée ; `hors_mandat` ne couvre plus le lot restant d'un mandat qui dit « jusqu'à épuisement ». Une règle neuve, **S155** (TF-2642, avertissante) : une action `auto_ia` qui attend un autre agent porte son moyen de reprise, sinon elle est `manuelle_utilisateur` ; le numéro est le suivant libre (S145) plus 10. Un contrôle neuf du hook de fin de tour, **RÉAFFICHAGE** (TF-2672, avertissant) : le message final d'une demande repose en entier chaque décision ouverte posée pendant la session, au lieu du rappel d'une ligne, qui reste admis dans un point d'étape ; la réservation ne tient plus pour nouvelle une décision que la session a déjà posée. Aucune autre règle ne change.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.70.0, 16/11/2026** : la règle **S93** (décision posée sans réponse) vaut aussi au pilot (TF-2214) : le registre `decisions\REGISTRE.jsonl` porte désormais la réponse du porteur, écrite par `hook-lexique.mjs` quand il colle sa lettre au numéro (« 223a »), et S93 comme le relevé d'ouverture lisent ce registre. Aucune autre règle ne change.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.69.0, 14/11/2026** : la règle **S145** (TF-2410, entrée en service le 14/11/2026) est décrite ici (TF-2530) : une restitution nomme un rôle, pas une personne. Avertissante, hors de la liste des règles bloquantes du hook de fin de tour ; un faux positif se motive à l'appel de `--prejuger` (`--motif S145="<raison>"`). Mesure d'entrée : 455 synthèses d'`output\04-plans`, 0 fichier accusé après resserrement (le relevé brut de l'accueil des lots en rendait 11, dont 10 emphases de la forme « Verbe MAJUSCULE »). Aucune autre règle ne change.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.68.0, 12/11/2026** : une forme neuve reconnue par les deux juges, **S116**, le point de suivi des agents (D-209 (a) du porteur, prompt « Suivi des agents toutes les 15 minutes » 20261112g) : tant qu'un sous-agent tourne, le hook `suivi-agents` réveille la session toutes les 15 minutes ; elle écrit un message dont la première ligne est exactement « Suivi agents », puis une ligne mesurée par agent. `oracle-synthese` le rend PASS sur S116 seule ; le hook de fin de tour ne le juge pas si rien n'a été écrit depuis le dernier affichage. Le faux point (le motif sans ligne d'agent mesurée) est jugé comme tout autre texte. Mesure d'entrée : les 200 synthèses d'`output\04-plans\` rejouées le 12/11/2026 par le juge d'avant et celui d'après rendent 200 verdicts identiques.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.67.0, 12/11/2026** : une règle neuve du juge, **S135** (TF-2429), avertissante : chez un produit, une phrase qui promet un « lot de clôture » alors que `forge\ledger.jsonl` ne porte aucun run ouvert est signalée ; le numéro est le suivant libre (S125) plus 10. Mesure d'entrée : 4 messages sur 7 047 le disent sans run ouvert, tous sur la ligne « reste au produit » que S48 refuse déjà, aucun ailleurs.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.66.0, 10/11/2026** : cinq sujets de la campagne du 10/11 touchent la restitution (TF-2331, TF-2332, TF-2342, TF-2348, TF-2349). Une règle neuve du juge, **S125** (TF-2332) : une décision en citation qui propose « tout, une partie, rien » sur des défauts à corriger est refusée, parce que corriger est un geste d'agent ; le numéro est le suivant libre plus 10, comme S103 et S115 ; mesure d'entrée, 594 décisions en citation dans les 433 fichiers d'`output\04-plans\`, 0 accusée. Deux règles étendues : **S34** refuse aussi une action `manuelle_utilisateur` de relecture de fond quand le bloc 4 ne montre aucune relecture par un agent (TF-2331 ; la proposition nommait S13, qui juge l'exécutabilité d'une action et non son acteur, le défaut vit dans S34 : écart déclaré ; mesure d'entrée, 0 ligne sur les 433 fichiers) ; **S9** compte les mots de l'ouverture après le retrait de l'en-tête YAML et du titre, et son message nomme la lecture faite (TF-2342 : une synthèse de 72 mots était lue pour 0 dès que le titre portait « D-19 (a) »). Hors du juge, le hook de fin de tour (TF-2348) : un message d'une autre session ouvre un segment comme un message humain ; le repli du disque ne retient qu'un fichier dont le nom, ou le jeton date-indice, correspond au chemin disparu ; le journal dit `SANS_OBJET` quand la session n'a écrit aucune synthèse. Deux règles écrites sans juge, au bloc 3 : une revue corrige d'abord ses défauts sans arbitrage (TF-2332) ; un client absent de la table des noms interdits se pose en décision avec son pseudonyme proposé (TF-2349, descente `non_mecanisable` : un nom que la table ne contient pas ne se détecte pas).

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.65.0, 09/11/2026** : cinq retours traités le 09/11 (TF-2302, TF-2303, TF-2304, TF-2305, TF-2310), un hameçon de lexique corrigé (TF-2301) et un reste vérifié (TF-2214). Une règle neuve du juge, **S115** (TF-2304) : une action `manuelle_dev` ou `manuelle_utilisateur` dont la raison n'est pas un arbitrage (`decision`, `depense`, `irreversible`) et qui porte une commande d'un outil de plateforme distante que la session joue (az, gh, aws, gcloud, kubectl, terraform, les cmdlets Az et Graph) avertit quand le texte donne la même commande ailleurs sans aucun code de retour d'échec ; les commandes locales (git, node, npm) et celles d'une action « sur l'autre poste » sont écartées, parce que la mesure d'entrée sur les 394 synthèses d'`output\04-plans\` accusait 12 fichiers, tous des commandes à jouer sur un autre poste, et la règle resserrée n'en accuse aucun (29 de ces synthèses citent une commande de plateforme distante, 0 accusation) ; c'est la loi n° 5 (les quatre voies, chacune avec son code de retour) appliquée au geste que la restitution tend elle-même à l'humain. Le fait : le 09/11/2026, une session a proposé des gestes manuels (écrire à un tiers, passer par le portail) pour un accès qu'elle pouvait désigner elle-même, et ne l'a offert qu'après la demande de l'utilisateur. Le numéro est le suivant libre plus 10, comme S103, pour ne pas heurter une règle qu'une autre session ajoute le même jour ; la règle avertit et ne bloque pas, parce que la même commande peut être citée pour un autre motif qu'un essai. Trois règles étendues : **S68** lit aussi une absence de droit, de rôle ou d'attribution conclue d'un relevé d'attributions directes (`az role assignment list` sans `--include-groups`) et exige la lecture de l'héritage de groupe (TF-2302 : le 09/11/2026, un Contributor hérité d'un groupe a été conclu absent) ; **S48** lit « j'aurais dû » et « j'ai proposé une voie manuelle alors que je pouvais… » comme une correction du tour, donc « rien à remonter » n'y passe plus (TF-2305) ; **S13** compte une adresse http(s) comme localisateur, en accord avec S92 (TF-2310). Le préjugement (`--prejuger`) refuse un `--motif` sur **S48** et sur **FRICTIONS** tant que le texte ne cite aucun lot « <projet> - RETOURS - AAAAMMJJx » (TF-2303) : ces deux avertissements portent sur un fait, un retour consigné ou non, qu'une raison écrite ne consigne pas ; le 09/11/2026, un `--motif S48=…` avait éteint le signal et la remontée n'est venue qu'après deux relances du porteur ; le refus est rendu dans `motifs_refuses`, le motif d'une autre règle garde son effet. Hors du juge, le hameçon de lexique (`oracles\hook-lexique.mjs`) ne classe plus une demande en audit du produit sur une simple mention : le verbe de la demande doit porter l'audit, un identifiant comme `forge-audit`, une citation et une énumération d'idées ne comptent pas (TF-2301). *Vérifié, non livré* (TF-2214) : S93 ne s'étend pas au pilot, parce que `decisions\REGISTRE.jsonl` ne consigne que des réservations de numéro (184 lignes relues le 09/11/2026) et qu'une réponse du pilot se lit seulement dans le champ `decideur` du registre des tâches (83 décisions sur 119 posées depuis le 26/10/2026) et dans des transcriptions non versionnées (92 sur 119) ; lu au seul registre des tâches, un rappel se tromperait 23 fois sur 36. Le chaînon qui manque est un écrivain de la réponse, voir le rapport de la campagne.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.64.0, 06/11/2026** : une règle neuve du juge, **S104** (TF-2273), avertit d'une décision dont la ligne « Pourquoi vous » ne nomme aucun des six motifs de R-58 (dépense, publication, irréversible, doctrine, arbitrage, produit) : sans eux, la session exécute l'option recommandée et la rend pour information (le cas D-480 : des tests et un redéploiement local demandés d'office, posés en décision) ; mesure à l'entrée, 139 lignes sur 151 des 65 synthèses d'`output\04-plans\` nomment un motif. Avant, en 2.63.0 : sept retours traités le 06/11 (TF-2182, TF-2191, TF-2193, TF-2203, TF-2206, TF-2210, TF-2214). Trois règles neuves du juge : **S93** rappelle au bloc 3 toute décision posée au ledger d'un produit sans réponse nommée ; **S94** refuse un livrable déjà lié « Livré » puis réécrit en place, la version suivante prend l'indice suivant ; **S95** exige, pour une décision qui en remplace une autre, la liste des artefacts de la première et leur sort. S93 et S95 avertissent, S94 refuse (le porteur a demandé que la restitution refuse). Trois corrections du hook de fin de tour : une fiche qui déclare `gabarit:` en en-tête n'est plus prise pour la synthèse du tour (TF-2182) ; en mode non interactif (`claude -p`), un message d'attente ne clôt plus un tour dont des tâches d'arrière-plan ne sont pas revenues (TF-2193) ; `--prejuger` sort en 1 tant qu'un avertissement de forme des blocs 2, 3 et 8 subsiste (TF-2203, acquis de TF-2171, désormais verrouillé par la recette). *Mesure d'entrée du 06/11/2026* : sur 11 ledgers de produits du poste, 25 décisions sur 40 sont posées sans réponse nommée (la réponse n'est pas toujours consignée avec son numéro), d'où une fenêtre de 14 jours et un avertissement seulement pour S93 ; 0 synthèse sur 191 sous `output\04-plans\` ne déclare `gabarit:`.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.62.0, 05/11/2026** : une ligne « Remontée à la factory » ne se contourne plus par une autre formulation (TF-2137, TF-2156, retour RT-42 de Produit-84). **S48** refuse un motif « reste au produit, parce que <motif> » qui nomme un retour non écrit au ledger du produit : promis au futur (« le retour sera consigné avec A-2 »), ou cité par son `seq` alors que cette entrée n'est pas un retour. **S11** refuse `hors_mandat` sur une action `auto_ia` qui consigne un retour : l'écrire au ledger du produit est du ressort de toute session. **FRICTIONS** juge aussi « reste au produit » et « rien de neuf » après une friction du tour, sans retour consigné. *Mesure d'entrée du 05/11/2026* (585 transcriptions des deux profils du poste, relues une à une) : S48 refuse 2 des 78 lignes « reste au produit, parce que… » (le cas du 04/11, et un audit futur qui « remontera son propre lot de retours »), son premier jet en refusait une troisième à tort, un « entrée 67 » lu comme un numéro de ledger alors que les retours étaient les entrées 66 et 68, d'où la lecture du seul « seq N » ; S11 refuse 1 des 199 lignes distinctes `auto_ia` sous `hors_mandat` (le cas du 04/11), son premier jet en refusait 3, dont 2 à tort sur « allers-retours ».

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.61.0, 05/11/2026** : le préjugement rend le message de chaque avertissement, comme le hook de fin de tour, et son champ `affichable` ne vaut vrai que sans avertissement non motivé (TF-2171, retour RT-74 de Produit-64) : un avertissement se corrige avant l'affichage, ou la session écrit son motif à l'appel, `--prejuger <fichier> --motif <CODE>="<raison, trois mots au moins>"` (répétable), et l'exit 0 suit `affichable`. Le fait : le 05/11/2026, `--prejuger` a rendu `affichable: true` avec 17 avertissements en codes nus (S11 à S84) ; la session a affiché le texte, le porteur l'a refusé, et `oracle-synthese` rendait FAIL sur le même fichier.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.60.0, 05/11/2026** : chez un produit, « rien à remonter » après une friction du tour, une correction du porteur ou le refus d'un hook avant outil, exige un retour consigné au ledger du produit ; sans lui, la restitution reçoit l'avertissement **FRICTIONS** (TF-2141, décision humaine D-172 (b) du 04/11/2026, retour RT-43). Le hook de fin de tour relève ces frictions dans la transcription et les journalise dans `forge\frictions.jsonl`.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.59.0, 03/11/2026** : le bloc 0 se clôt par la ligne « À ouvrir : [<nom>](<adresse>) » dès qu'une action `manuelle_utilisateur` du bloc 8 porte une adresse http(s), pendant de la ligne « Livré : » (**S92**, avertissante, TF-2077, RT-32).

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.58.0, 02/11/2026** : décisions humaines D-130 (a) et D-131 (a) du 02/11/2026. Au-delà de 5 puces, le bloc 4 se groupe et se classe sans rien retirer (consigne, sans contrôle) ; un chiffre d'un gain écrit au registre dans le tour et absent de ses sorties s'affiche en avertissement sous la réponse (**GAINS**, jamais bloquant).

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.57.0, 02/11/2026** : le verrou « livré » juge la dernière ligne de mobilisation de la session qui restitue, plus la dernière ligne du fichier (**S85** et **S86**, TF-2045). Le 30/10/2026, une ligne écrite 2 minutes plus tard par une autre session d'un produit a fait passer une demande qui exigeait un rapport de tests.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.56.0, 30/10/2026** : le bloc 8 gagne une colonne « Action », qui dit ce que fait l'action en mots du lecteur (**S91**, avertissante). Retour humain du jour : « On ne sait pas ce que font A1, A2 & A3, recommence. Et remonte à la factory. »

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.55.0, 30/10/2026** : décisions humaines D-100 (a) et D-101 (b) du 29/10/2026, après l'œil critique du même jour. **S90**, avertissante : un chiffre de durée, de coût, de score, de volume ou de compte qu'aucune sortie du tour ne montre se relève, ou se dit non mesuré. La réponse courte passe de 150 à 250 mots, un brouillon dans le dossier temporaire n'est plus une écriture du tour, et une question courte qui pose une décision reste jugée.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.54.0, 29/10/2026** : six retours de produits sur la forme d'une restitution (TF-1979, TF-1981, TF-1982, TF-1984, TF-1985, TF-1987), tous avertissants. Deux règles neuves : **S88**, le champ « De quoi s'agit-il » d'une décision dit à quoi sert l'objet avant son nom interne, et une énumération de quatre identifiants en code ou plus se met en liste ; **S89**, un écart entre deux références git se cite avec `git diff --name-status`, jamais en « absent de ». Quatre règles étendues : S36 et S38 ne prennent plus pour un verdict une critique d'implémentation proposée en action ou en option, et refusent `hors_mandat` et `borne_atteinte` pour une critique ou un oracle jouable ; S68 couvre une ressource de plateforme déclarée supprimée sur un 200 au corps vide ; S48 n'admet « reste au produit » que si un run est ouvert au ledger, et lit une correction d'infrastructure comme une correction.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.53.0, 29/10/2026** : le bloc 0 se clôt par la ligne « Livré : » (TF-1973 et TF-2016, règle S87). Quand le tour a écrit un livrable destiné à l'utilisateur sous `output\`, la dernière ligne du bloc 0 le lie par son chemin relatif, pour qu'il l'ouvre d'un clic ; c'est la seule ligne du bloc 0 qui porte un chemin. Le hook de fin de tour l'avertit à son entrée (paragraphe sous le bloc 0). *Ajoutée ici le 29/10/2026 (TF-1979, TF-1981, TF-1982, TF-1984, TF-1985, TF-1987), quand la version 2.54.0 l'a remplacée dans l'en-tête du gabarit.*

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.52.0, 27/10/2026** : le verrou « livré » (T4, TF-1949, décisions humaines D-69 (a) et D-79 (c) du 26/10/2026). Chez un produit, une restitution qui déclare le produit livré, complet ou une clôture se juge contre la dernière demande tracée dans `forge\mobilisation.jsonl` : un livrable exigé d'une forge mobilisée qui manque bloque (S85), une trace absente avertit jusqu'au 2026-11-02 puis bloque (S86), et S72 avertit quand le verrou juge (section « Ce qui bloque »). Numérotée 2.51.0 sur ce poste, 2.52.0 à la fusion des deux postes du 27/10/2026. *Ajoutée ici le 29/10/2026 (TF-1973 et TF-2016), quand la version 2.53.0 l'a remplacée dans l'en-tête du gabarit.*

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.51.0, 26/10/2026** : deux changements du même jour. D'abord, une D-N se réserve aussi au registre commun du poste chez un produit (TF-1911, décision humaine D-83 (a) du 26/10/2026) : les arbres de travail d'un même dépôt partagent un registre rangé dans le dossier git commun, hors de tout arbre et jamais versionné, et le contrôle RÉSERVATION refuse une D-N dont le numéro y est déjà pris pour une autre question (section « Une D-N NOUVELLE s'inscrit au registre du produit »). Ensuite, la critique d'implémentation exigée d'office (TF-1913, décision humaine D-82 (a) du 26/10/2026). Un tour qui écrit un fichier servi (HTML, CSS, JS) sans verdict de critique daté après sa dernière écriture est averti jusqu'au 02/11/2026 inclus, puis refusé dès le 03/11/2026 par le hook de fin de tour (contrôle CRITIQUE, section « Ce qui bloque ») ; la session la joue d'elle-même, l'humain ne la valide jamais. *Ajoutée ici le 27/10/2026 (fusion des deux postes du 27/10/2026), quand la version 2.52.0 l'a remplacée dans l'en-tête du gabarit.*

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.50.0, 26/10/2026** : le compte rendu complet allégé (T2, TF-1947, décisions humaines D-68 (a) et D-75 (c) du 26/10/2026). Les neuf blocs restent ; le bloc 0 et les blocs 1, 3, 4, 5, 8 et 9 sont toujours présents, les blocs 2, 6 et 7 ne viennent que s'ils ont un contenu. Le hook de fin de tour ne bloque plus que sur deux motifs, un bloc toujours présent absent et une décision sans ses options, et sur les contrôles qui protègent un fait (section « Ce qui bloque ») ; toutes les autres règles avertissent. L'historique des versions est sorti de ce gabarit sans rien perdre, vers `gabarits\RESTITUTION-HISTORIQUE.md`, qui ne se charge pas et ne voyage pas chez les produits. *Ajoutée ici le 26/10/2026 (TF-1913), quand la version 2.51.0 l'a remplacée dans l'en-tête du gabarit.*

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.49.0, 26/10/2026** : la réponse courte vaut pour tout tour qui n'a rien écrit, quel que soit le nombre de commandes de lecture (décision humaine D-75 (c) du 26/10/2026, TF-1947). Un tour de travail est désormais un tour qui a ÉCRIT : un appel d'outil d'écriture, une écriture par commande hors du dossier temporaire, un commit, un push ou une autre commande à effet, un agent ou un outil connecté qui écrit ; le seuil de quatre commandes ne compte plus. Une réponse de 150 mots au plus, sans mot de verdict ni décision ou action posée, se rend alors sans restitution ; un « oui » à une question de complétude ou une affirmation d'exhaustivité y porte sa ligne « Mesuré sur » (COMPLÉTUDE, S82), refusée sinon sans restitution exigée. *Le fait* : du 19 au 26/10/2026, 28 des 85 refus réels du journal des hooks portaient sur des tours qui n'avaient rien écrit et avaient lancé de 4 à 19 commandes. Détail : `references\NIVEAUX.md`, section « Réponse courte sans écriture ». Précédente : **version 2.48.0, 21/10/2026** : une demande d'avis porte le lien du contenu à juger (TF-1936, retour Produit-79 RP-22, consigne de l'exploitant du 19/10/2026 : « Si un avis est demandé sur un contenu, le lien de celui-ci doit être affiché. »). Une action humaine du bloc 8 ou une option du bloc 3 qui demande de relire, valider, vérifier, approuver un contenu ou de dire s'il convient porte sur la même ligne son chemin, son adresse ou le bloc qui le montre ; « mon message de 21:45 » n'en tient pas lieu (**S83**). Et l'heure du bloc 1 se relève dans le tour, une durée non mesurée s'omet (TF-1938, retour Produit-79 RP-24, récidive de TF-1646) : une heure sans sortie d'horloge dans le tour, ou une durée qui n'est l'écart d'aucune paire de relevés, est signalée (**S84**, jugée sur la transcription par le hook de fin de tour et par `--prejuger`). Les deux contrôles sont avertissants jusqu'au 28/10/2026 puis bloquants, comme la RÉSERVATION. Précédente : **version 2.47.0, 18/10/2026** : une affirmation d'exhaustivité porte sa ligne « Mesuré sur » (TF-1866, retour Produit-02 RT-126 du 15/10/2026, décision humaine D-29 (a) du 18/10/2026 : « Dire "mesuré sur" pas "mesuré contre" »). « Tout le site est à jour », « entièrement », « rien oublié », « complet », « exhaustif », ou un « oui » qui répond à une question de complétude, s'accompagne de « Mesuré sur : <source de vérité>, relue à HH:MM, périmètre <n éléments> » ; une liste de contrôle écrite par l'auteur n'est pas une source de vérité (**S82** d'`oracle-synthese` et le contrôle COMPLÉTUDE du hook de fin de tour, bloquants). Et la réservation des numéros de décision vaut AUSSI au pilot (TF-1872, décision humaine D-32 (a) du 18/10/2026, « valable tous produits ») : registre `decisions\REGISTRE.jsonl`, outil `scripts\reserver-decision.mjs` (au pilot comme chez un produit), contrôle RÉSERVATION étendu au pilot, avertissant jusqu'au 25/10/2026 puis bloquant. Précédente : **version 2.46.0, 18/10/2026** : la boucle de correction de la relecture d'intention (décision humaine D-26 (a) du 18/10/2026, `references\RELECTURE-INTENTION.md`). La ligne du bloc 4 « Relecture d'intention » peut dire « sert après N passe(s) » (N vaut 1 ou 2) : une alerte levée par la correction n'est plus une décision au bloc 3 ; seul un écart qui demeure après 2 passes, ou qui relève d'un choix de l'humain, reste une « dérive » posée au bloc 3 (S79, qui accepte la forme nouvelle et refuse « sert après 3 passes »). Précédente : **version 2.45.0, 18/10/2026** : une D-N nouvelle s'inscrit au registre du produit avant d'être affichée (TF-1849, retour Produit-79 RP-12 du 15/10/2026, décision humaine D-25 (a) du 18/10/2026). Chez un produit, chaque D-N nouvelle du bloc 3 figure, avant l'affichage, dans une entrée `question_humain` du `forge\ledger.jsonl` ; le contrôle RÉSERVATION du hook de fin de tour la vérifie, avertissant jusqu'au 01/11/2026 puis bloquant (mesure d'entrée : 205 refus sur 225 restitutions rejouées). Précédente : **version 2.44.0, 18/10/2026** : une demande de détail l'emporte sur le rappel d'une ligne (S4, TF-1851, retour Produit-79 RP-14 du 16/10/2026). Quand le dernier message humain demande le détail d'une décision (« 51 détaille », « détaille D-51 », « détaille la 51 »), la restitution repose cette D-N en entier, texte exact, options et recommandation, ou la remplace par des décisions détaillées qui la citent, jamais en une ligne de rappel ; le hook de fin de tour le juge (contrôle DÉTAIL, bloquant). Précédente : **version 2.43.0, 18/10/2026** : une énumération est une liste, sur le Markdown comme sur le HTML (E-11 de `references\ECRITURE.md`, retour Produit-79 RP-10 du 17/10/2026, TF-1847). **S80** refuse « 1) … 2) … 3) » sur une même ligne, en paragraphe, en puce ou en cellule de tableau (bloquante : 9 accusations sur 274 synthèses d'`output\04-plans\`, aucune fausse). **S49** prescrit « Comment faire (b) : » suivi d'une liste numérotée sous le tableau des options, au lieu de la ligne en ligne. **S53** prescrit un guide à une sous-puce par geste et « Résultat attendu : … » en dernière sous-puce, dont **S81** (avertissante) juge la forme. **version 2.42.0, 18/10/2026** : la restitution d'un tour de travail porte au bloc 4 une ligne « Relecture d'intention : <sert | dérive | sans objet, motif> » — un relecteur compare le travail à la demande citée mot pour mot, et une dérive majeure devient une décision du bloc 3 (**S79**, essai de relecture d'intention sur tous les travaux, décision humaine D-23 (a) du 18/10/2026, du 2026-10-18 au 2026-11-01, revue le 2026-11-08, avertissante ; `references\RELECTURE-INTENTION.md`). Précédente : **version 2.41.0, 17/10/2026** : une décision du bloc 3 s'écrit au **format B** — trois lignes titrées « De quoi s'agit-il », « Le problème », « Pourquoi vous », la recommandation sourcée, puis le tableau « Option | Ce qui se passe | Coût | Retour arrière » aux options (a), (b), (c) et la ligne « Sans réponse » ; une décision se comprend et se tranche sans rien d'autre qu'elle-même (**S78**, décision humaine du 17/10/2026, avertissante). Précédente : **version 2.40.0, 15/10/2026** : chez un produit qui déclare un canal de reprise entre ses postes (`forge\REPRISE.json`), **S77** refuse une action `manuelle_utilisateur` qui demande un transport entre postes — la reprise se joue sans geste humain (TF-1736, R-64, avertissante). Précédente : **version 2.39.0, 15/10/2026** : une livraison à interface dit ses parcours joués dans un vrai navigateur sur l'adresse publique, ou les avoue non joués (**S75**, TF-1766) ; un chiffre rapporté par un agent se recompte à la source ou se dit non recompté (**S76**, TF-1802). Version 2.38.0, même jour : une livraison se déclare du côté de l'utilisateur (R-61). **S70**, un service déployé ou une page publiée se nomme par son adresse cliquable et le geste pour s'en servir au bloc 0 ou au verdict (TF-1708). **S71**, un verdict de livraison dit ce qu'un utilisateur peut faire du livrable à l'instant et ce qui manque pour un usage réel (TF-1709). **S72**, « livré » porte le compte des exigences de la fiche tenues, seuls les secrets restant à saisir (TF-1711). **S73**, la part traitée d'une sortie automatisée de tri ou de classement porte sa justesse mesurée hors du système, ou « justesse non mesurée » (TF-1694, R-63). **S74**, une version améliorée jugée sur son échantillon dit le contrôle de ses changements dans la population et son effet sur l'existant (TF-1695, R-63). Toutes avertissantes. **Le hook ne juge plus l'écran contre un document de `docs\projet\`**, et `--prejuger` relit le transcript de la session pour comparer le brouillon à la synthèse déposée, comme le hook (TF-1720, § Contrôle). Précédente : **version 2.37.0, 14/10/2026** : la remontée d'un produit devient jugée pour de bon. **S48** est désormais jouée au hook de fin de tour, qui la rendait sans objet à chaque tour faute de connaître le dossier du produit, et elle y devient BLOQUANTE (TF-1644). Elle juge aussi la vérité de « rien à remonter » : un tour qui corrige une erreur de la session nomme son lot, ou dit « reste au produit, parce que <motif> » (TF-1643). **S36** ne prend plus pour livrée une page citée comme source d'un prompt (TF-1653). **S69**, une heure d'en-tête postérieure au moment du jugement a été composée, pas relevée (TF-1646, avertissante). **Une restitution complète se préjuge avant d'être affichée**, par `--prejuger` du hook de fin de tour (TF-1647, TF-1666, § Contrôle). **Un message d'attente de 3 lignes n'est pas jugé tant qu'une tâche d'arrière-plan du tour n'est pas revenue** : la restitution vient avec son résultat (TF-1649, § Portée). **Une explication demandée se livre dans une fiche datée, que le bloc 4 cite** (TF-1641, E-16 d'`references\ECRITURE.md`). Trois règles de contenu d'un diagnostic, en revue : un dénombrement d'impact dit son filtre (TF-1648), une préconisation sur un défaut de parc nomme sa cause commune (TF-1650), un sigle se résout par sa source (TF-1651). Précédente : **version 2.36.0, 13/10/2026** : cinq règles neuves, toutes avertissantes, et un lieu de dépôt écrit pour la synthèse d'un produit. **S64**, un bloc présent porte au moins une ligne sous son titre (TF-1632) ; **S65**, un motif `acces` nomme au moins deux familles de voies automatiques essayées (TF-1514, R-29 point 4), et le hook signale une valeur dite « seulement en votre possession » quand un message humain de la session en porte une de forme secrète ; **S66**, une mesure invraisemblable se présente en anomalie, jamais en choix à valider (TF-1565) ; **S67**, une promesse de prévenir nomme un porteur qui survit à la session (TF-1579) ; **S68**, une information dite non mesurable ou introuvable cite l'essai du moyen disponible, lecture d'image ou plan du site (TF-1580). **Chez un produit, la synthèse s'écrit sous `output\`, au type admis `Note`** (TF-1510, § Contrôle). Précédente : **version 2.35.0, 12/10/2026** : **la clôture d'une étape de guide devient « Résultat attendu : … »** (TF-1608, TF-1545) : le porteur interdit la tournure « Ce que … » depuis le 15/09 (RT-15), et S53 l'imposait ; l'ancienne clôture reste lue pour ne pas accuser les restitutions déjà écrites, aucun message ne la prescrit plus. **S10 ne prend plus une durée mesurée pour un coût** (TF-1578) : seule une quantité en jours portée par un marqueur d'estimation est accusée, et l'exemple du gabarit passe en chiffres, l'écriture que EC-9 admet. Deux règles neuves, avertissantes, nées du même soir chez un produit : **S59**, un geste laissé à un humain ne renvoie pas à un autre message (TF-1607), et **S60**, un message envoyé au nom du commanditaire s'affiche en entier (TF-1606) ; et **une consigne du commanditaire vaut pour tous les livrables du tour, la restitution d'abord** (TF-1605, § 6, non mécanisée en général). Précédente : **version 2.34.0, 02/10/2026** : **deux règles nées de la campagne D-37 et restées non mécanisées reçoivent leur juge** (TF-1533). **S57** — un document tenu ouvert (TF-1503, § « Un document tenu ouvert… ») n'est plus accusé dès lors qu'il n'est posé ni en décision du bloc 3 ni compté bloquant au bloc 5 sous un motif de famille bloquante. **S58** — un garde-fou de plateforme documenté au bloc 4 ou au bloc 5 (`references\GARDE-FOUS-PLATEFORME.json`) et qu'aucune option du bloc 3 ne cite est accusé — le cas du 21/09/2026 (TF-1495, TF-1496). Les deux jugent la FORME de la déclaration, jamais sa justesse. Mesurées avant mise en service sur les 228 synthèses d'`output\04-plans\` : **0 déclenchement pour les deux** (169 et 228 SANS_OBJET respectivement, le registre des garde-fous datant du 01/10) — elles entrent avertissantes, hors de `BLOQUANTES` du hook. Précédente : **version 2.33.0, 01/10/2026** : **le bloc 3 ne porte que les décisions qui reviennent à l'humain** (R-58, décision humaine du 01/10/2026) ; les autres s'exécutent dans le tour et se rendent pour information, et une voie proposée se relit contre le processus du commanditaire étape par étape et acteur par acteur (réponse « 42a » du même jour). **Version 2.32.0, 01/10/2026** : **un paragraphe de prose s'écrit sur une seule ligne source** (TF-1494, lot Produit-03 du 29/09/2026). Le chat de l'extension VS Code rend chaque saut de ligne de la source : un paragraphe coupé à la main s'y affiche en colonne étroite. Un lecteur a renvoyé une restitution pour ce seul défaut, capture à l'appui. **S54** accuse un paragraphe de prose qui court sur plusieurs lignes source ; les listes, les tableaux, les citations et le code gardent leur forme (règle de forme transverse n° 9). Mesurée avant mise en service sur les 215 synthèses d'`output\04-plans\`, elle en accuse 91 (42,3 %), dont 41 des 49 restitutions à bloc 0 titré : elle entre avertissante, et le corpus n'est pas réécrit. **S44** cherche désormais le mot d'exclusivité dans la seule demande citée, jamais dans la prose de l'auteur (TF-1489, lot Produit-03 du 28/09/2026). Elle cesse d'accuser 11 synthèses du corpus : dans les 11, le mot était écrit par l'auteur. **Un feu vert dit ce qu'il ne vérifie pas**, et il repose sur les portes du jour (TF-1493, TF-1498, lots Produit-03 du 29/09 et du 30/09/2026). Le 28/09, un plan de production a été approuvé sur son seul compte, et sa date de début a été refusée à l'application. Le 30/09, trois avis de sécurité publiés dans la nuit ont arrêté une livraison que la qualification de la veille avait laissée passer. **S55** exige une ligne « Ne vérifie pas : … » là où le feu vert est donné, au verdict comme au guide de lancement (section du bloc 2). **S56** exige la sortie des portes qui jugent une base externe, datée du jour et chiffrée (section du guide). Mesurées avant mise en service : aucun déclenchement sur les 215 synthèses du pilot ; sur les 142 restitutions des produits du poste, S55 en accuse 10 et S56 9. Elles entrent avertissantes. **S42 mesure aussi le `forge\` des produits** (TF-1500, lot Produit-03 du 30/09/2026). Son sidecar compte 34 caractères au lieu de 26, une erreur de calcul : un chemin de livrable cité tient désormais en 116 caractères (section des traces). **Une option impossible le dit en `Exclusions`** (TF-1496, lot Produit-03 du 29/09/2026). Une option qu'une contrainte connue interdit cite cette contrainte, au lieu de se présenter comme plus chère (anatomie d'une décision, point 4) ; non mécanisé. **Un document tenu ouvert n'est plus un bloquant** (TF-1503, lot digit-ai-marketing du 30/09/2026). La nouvelle version sort à l'indice suivant, le bloc 4 dit que l'ancienne sera déplacée au tour suivant, et rien n'est demandé à l'humain (section du bloc 3) ; non mécanisé. Précédente : **version 2.31.0, 28/09/2026** : **une décision déjà posée et inchangée se rappelle en une ligne, elle ne se repose plus** (TF-1429, lot Produit-76 du 28/09/2026). **S4** ne connaissait que deux issues, des options étiquetées ou « aucune décision en attente » : un bloc 3 qui ne faisait que rappeler une décision restée sans réponse devait la reposer en entier, ou écrire une absence fausse. D'après le lot, le 25/09, « à décider : D-6, posée à 14:20 » a été refusé, et la même décision a été reposée mot pour mot dans 8 restitutions du jour. Une ligne « **D-N** : <son sujet>, posée le JJ/MM à HH:MM, inchangée », sans option ni question, est désormais comptée RAPPELÉE, pas redemandée ; le sujet tient en trois mots au moins, parce qu'un identifiant seul ne désigne rien (S15). Le bloc ne passe par cette voie que si tout ce qu'il porte est rappel : une décision NOUVELLE garde son choix fermé. Un refus de S4 sur une ligne qui a voulu rappeler nomme ce qui lui manque. Mesuré avant mise en service sur les 204 synthèses d'`output\04-plans\` : S4 n'y accusait aucun fichier, et aucun verdict ne change. Précédente : **version 2.30.0, 28/09/2026** : **les identifiants que prescrivent les gabarits du registre produit et du lot de retours sont reconnus, et « neuve » se déclare** (TF-1428, TF-1449, lots Produit-76 et Produit-78 du 28/09/2026). `TODO-PRODUIT.md` numérote les améliorations « A-01 », et le lot de retours numérote ses remontées « RT-2 ». **S14** retirait tout « A-N » comme un sélecteur, et `ID_STABLE` exige deux chiffres : le 25/09, « A-18 » en colonne Registre a été refusé, et le 28/09 une restitution de clôture a échoué à S14 et à S39 sur ses identifiants réels. **S14** reconnaît désormais l'identifiant du registre produit qualifié (« registre A-18 ») ou posé dans une colonne Registre hors de la cellule du sélecteur, et le numéro de remontée « RT-2 », que **S39** reconnaît aussi. Un « A-18 » nu reste un sélecteur ou un renvoi : l'admettre ferait satisfaire S14 par « après A-12 ». La mention « neuve » ne se lit plus dans la prose, où « un clone neuf » faisait passer une action sans identifiant. Mesuré avant mise en service sur les 1 274 actions du bloc 8 des 211 fichiers Markdown d'`output\04-plans\` : aucune ne bascule, dans un sens ni dans l'autre. Précédente : **version 2.29.0, 28/09/2026** : **une barre verticale dans une cellule de tableau s'échappe, et le juge nomme la coupure au lieu d'accuser la colonne voisine** (TF-1427, lot Produit-76 du 28/09/2026). Le 25/09, chez un produit, une action du bloc 8 citait `2>/dev/null || echo 0` dans une cellule. La ligne était coupée à l'affichage, et **S12** l'accusait d'être laissée à l'humain « sans raison d'impossibilité », parce qu'elle lisait la cellule voisine du motif. La barre échappée, `\|`, était découpée de même : seule une reformulation sans barre passait. *Un rouge mérité sous une cause fausse fait corriger ce qu'on nomme, et la vraie cause se cherche à la main.* **S18** compte désormais les cellules de chaque ligne des tableaux des blocs 3 et 8 contre l'en-tête de son tableau, et nomme la barre à échapper. Une colonne se lit dans la ligne telle que GFM la découpe, barre échappée comprise, et un refus de S11, S12 ou S21 sur une ligne coupée nomme la coupure. Taux d'accusation mesuré avant mise en service sur les 211 fichiers Markdown d'`output\04-plans\` : 0 ligne en trop, 2 lignes à une cellule de moins, dans 2 fichiers des 03 et 04/09 déjà en défaut sur d'autres règles. Précédente : **version 2.28.0, 27/09/2026** : **une action sur l'interface d'une plateforme tierce se décrit d'après sa documentation du jour, et elle se guide en tête** (D-24 (b), TF-1362, TF-1361 ; lot Produit-02 du 22/09/2026). Le 22/09, chez un produit, un parcours d'import nommait un bouton « Prévisualiser » quand l'écran offre « Aperçu », trois gestes d'accès à l'API prescrits de mémoire avaient été supprimés par la plateforme le 09/09, et la procédure a été redemandée cinq fois en 56 minutes tant que ses gestes vivaient en cellules de tableau — restitutions PASS. **S52** : une action du bloc 8 laissée à l'humain qui vise l'écran d'une plateforme de `gabarits\PLATEFORMES-TIERCES.json` cite sa source officielle et la date où elle a été lue. **S53** : laissée à `manuelle_utilisateur`, elle est guidée écran par écran dans une section « Guide » placée avant le bloc 0, chaque étape close par « ce que vous devez voir » ; le hook la rend bloquante quand le dernier message humain demande la procédure. Taux d'accusation mesuré sur les 195 restitutions à bloc 8 du pilot avant mise en service : **16 accusées (8,2 %)**, 17 actions, toutes réellement sur une interface (demande de fusion, éditeur, réglages, console) — **0 fausse accusation** ; non réécrites. Précédente : **version 2.27.0, 19/09/2026** : **un refus prouve qu'une porte est fermée, jamais qu'il n'y en a qu'une** (TF-1189, retour Produit-62 du 18/09/2026). **S25** cesse d'accepter la FORMULE. « Seule voie », « aucun autre chemin » ne tenaient lieu d'aucune mesure : quatre appels tous émis vers la MÊME famille de chemins, suivis de cette phrase, ont fait écrire un constat FAUX dans deux synthèses jugées PASS, porté jusqu'au verdict de bascule d'une qualification — le scope personnel rendait `200` là où l'espace de travail rendait `401`, et le rapport était partagé. Une incapacité d'accès porte désormais les codes de retour de DEUX FAMILLES de chemins au moins — un préfixe d'URL ou un scope distinct, pas une variante du même — ou cite la SOURCE qui établit qu'un seul chemin existe. *La règle jugeait la forme de la déclaration, jamais que les chemins aient été essayés ni qu'ils soient différents ; écrire la formule coûtait trois mots, faire la mesure coûtait un appel, et rien ne distinguait les deux.* Dès que la restitution cite des appels, ce sont eux qui font foi ; sans aucun appel cité, nommer deux chemins en prose reste recevable, comme depuis TF-0606. Taux d'accusation mesuré sur les 149 synthèses d'`output\04-plans\` avant mise en service : **0,0 %** — aucune incapacité déclarée dans le corpus, non réécrit. Précédente : **version 2.26.0, 17/09/2026** : **le bloc 1 DIT l'intention, et il dit si elle est servie** (TF-0791, retour humain du 01/09 resté à moitié exécuté pendant seize jours). **S51** — le bloc 1 porte l'INTENTION initiale de la demande, en une phrase, et le **test rétro** qui dit si le résultat la sert ou n'en sert que la lettre. Le fait qui la fonde : une étude conforme à sa définition et VERTE à tous ses contrôles a été refusée par son destinataire, sept questions de son retour sans réponse dans le texte. La loi transverse n° 7 en est née le 01/09 avec `references\INTENTION.md` et deux règles d'oracle — mais ces deux-là ne mordent que sur l'ÉTUDE, quand le retour disait « tous types de demande ». *Une règle écrite au noyau, au gabarit, et jouée nulle part ailleurs que sur un seul type de livrable décore.* La règle juge la PRÉSENCE des deux pièces, jamais leur justesse — aucun oracle ne peut voir si une intention est bien nommée. Taux d'accusation mesuré avant mise en service sur les 148 synthèses d'`output\04-plans\` : **94,6 %** (140 fichiers), et c'est attendu — le champ est né la veille, le corpus ne l'a jamais porté. AVERTISSANTE, donc, jusqu'à ce que le corpus ait tourné ; une règle bloquante ferait relire huit blocs à chaque restitution. Précédente : **version 2.25.0, 17/09/2026** : **le POINT D'ÉTAPE a enfin un juge, et un relais d'avancement n'est plus une restitution de plus** (TF-1182, session du pilot du 17/09 : quatre re-affichages complets d'une synthèse de 120 lignes en 45 minutes, et une forme du gabarit refusée par son propre juge). La forme déclarée au bloc 1 est RECONNUE — `oracle-synthese` n'en portait aucune occurrence depuis TF-0979, si bien qu'un point d'étape écrit à la lettre rendait S1 et S3 FAIL, les deux bloquantes, et qu'il fallait le déguiser en verdict, c'est-à-dire écrire le verdict partiel que la forme existe pour éviter. **S50** — le point d'étape paie sa forme : blocs 1, 4 et 8 PLEINS, faute de quoi la mention au bloc 1 serait une exemption déguisée en forme jugée ; avertissante, taux d'accusation mesuré à 0 % sur les 148 synthèses d'`output\04-plans\`. Et le **relais d'avancement** entre aux exemptions, borné par ce qui a BOUGÉ et jamais par la longueur : zéro écriture depuis le dernier affichage, moins de quatre commandes, plus les trois absences de TF-0990. *On juge un rendu, et un rendu porte du travail que personne n'a encore vu* — le trou de TF-0978 reste fermé, une seule écriture intercalée et le même message est jugé. Précédente : **2.24.0, 17/09/2026** : **une option qui commande un GESTE humain dit COMMENT le faire** (TF-1172, retour humain du 16/09 : « Tu dis ce qu'il faut faire, mais tu ne dis pas comment le faire simplement ? Du coup, on ne sait pas quoi faire. »). **S49** — une option portant un verbe de geste (se connecter, saisir, coller, installer, ouvrir un terminal, lancer une commande, valider un second facteur, publier soi-même) porte sur place la commande, le chemin, l'écran, ou une ligne « Comment faire : 1) … 2) … 3) … » ; le mode opératoire écrit soixante lignes plus bas au bloc 8 n'a pas servi, et la décision a dû être reposée. *S13 exige depuis le 22/08 qu'une ACTION humaine soit exécutable telle quelle ; le bloc 3, où le choix se fait, n'avait aucun symétrique.* Taux d'accusation mesuré avant mise en service sur les 148 synthèses d'`output\04-plans\` : 2,0 % (3 fichiers), corpus non réécrit ; avertissante. Précédente : **2.23.0, 17/09/2026** : **chez un produit, le tour DIT ce qu'il remonte à la factory** (TF-1166, décision humaine du 17/09 sur l'étude « revue hebdomadaire de l'existant »). **S48** — une ligne du bloc 9, « Remontée à la factory : rien à remonter » ou le lot remis nommé ; le silence médian des sources de retours est passé de 8 à 11 jours entre le 30/08 et le 17/09, et la décision du 30/08 sur l'obligation d'émettre était restée sans exécution. *Ce qui s'automatise est l'obligation, jamais le contenu du retour.* Portée : un produit, reconnu à son `forge\retours\` ; sans objet au pilot et dans une forge ; avertissante. Précédente : **2.22.0, 16/09/2026** : **la doctrine de restitution reprend les six retours qui la visaient**, et cinq d'entre eux portaient sur un VIDE du texte plutôt que sur une règle fausse. **Aucune exemption ne s'applique à un tour de travail** (TF-0978) — la jugeabilité est une propriété du TOUR, les exemptions sont des propriétés du MESSAGE, et un tour à trois commits et un `apply` irréversible a été restitué en 140 mots sous couvert de « réponse courte ». **Le POINT D'ÉTAPE existe** (TF-0979) : une forme JUGÉE pour un tour de travail dont le résultat n'est pas encore mesurable — blocs 1, 4 et 8 pleins, bloc 2 remplacé par « ce qui reste à mesurer, et par quoi » —, parce que le format le plus utile n'existait pas et que ce vide rendait l'exemption attirante. **L'exemption « rien de neuf » est implémentée** (TF-0990) : le texte l'annonçait depuis la v2.18.0, son juge l'ignorait, et un accusé de trois phrases était refusé sur quatre constats bloquants ; elle est désormais bornée par TROIS absences mécanisables — aucun verdict, aucune `D-N`, aucune `A-N` — et le trou symétrique se ferme, un message court qui pose une décision étant jugé. **S44** — un mot d'exclusivité dans la demande citée restreint le CONTENU du livrable, pas seulement sa cible (TF-0988 : 342 colonnes livrées là où 66 étaient demandées, bloc 6 muet, oracle PASS sur 41 règles). **S45** — quand un traitement est arrêté, le bloc 3 s'ouvre par l'INVENTAIRE DES BLOQUANTS, chacun énoncé sur place (TF-1127, retour humain : « sans avoir à fouiller dans un fichier quelque part ») ; taux d'accusation mesuré avant écriture sur les 207 documents du dépôt — S44 4,8 %, S45 7,7 % —, et le second déclencheur proposé pour S45, toute ligne `auto_ia` non exécutée, a été ÉCARTÉ parce qu'il aurait accusé la quasi-totalité du corpus. **Un secret se désigne par son empreinte** — cinq premiers caractères et longueur, relevés depuis l'exécution qui le porte (TF-0986). Précédente : **2.21.0, 11/09/2026** : **un mot de décision reçoit la PREUVE du geste, jamais la décision reposée** (TF-1019 — transcription d'une session de ce poste et journal des hooks, 11/09). **S-GESTE** — quand le dernier message humain n'est QUE des sélecteurs de décision (« 11a », « 11 a », « D-11 (a) », « D-11 a », « D11a », « 32b, 30a »), il TRANCHE : il n'attend plus une analyse mais la PREUVE EXÉCUTÉE, au bloc 4, du geste que l'option choisie commandait. Le fait du 11/09 : l'humain écrit « 11a » à 07:05:01Z puis de nouveau « 11a » à 07:07:39Z, et les deux messages de fin de tour (07:07:31Z, 07:09:32Z) sont la synthèse de la VEILLE REJOUÉE MOT POUR MOT — 3156 mots, même titre, même bloc 3 reposant D-11 — jugés PASS les deux fois ; le geste demandé, le push, n'est venu qu'à 09:10:08. *Une restitution conforme rejouée à l'identique est, par construction, conforme : `oracle-synthese` juge la FORME d'un message et n'a jamais regardé son rapport au message humain qui l'appelle ni au message final qui l'a précédé — il manquait la seule relation qui dit si quelque chose s'est passé.* Deux formes de non-geste sont donc refusées, BLOQUANTES l'une comme l'autre parce qu'elles laissent le lecteur croire qu'il n'a pas décidé : le message final IDENTIQUE au précédent (aux espaces près), et la même `D-N` REPOSÉE au bloc 3 — dans le message affiché comme dans la synthèse déposée. Le contrôle vit dans `oracles\hook-restitution.mjs` (`controlerGeste`), s'inscrit au journal des hooks sous `geste`, porte le rappel court « un mot de décision reçoit la PREUVE du geste au bloc 4, jamais la décision reposée », et sa reconnaissance est ANCRÉE sur le message humain ENTIER : un « 11a » noyé dans une phrase peut être une citation, une référence ou un chiffre, et la borne verte — dernier message humain « Traite toutes les actions », contrôle inapplicable — la prouve autant que la paire rouge/verte de `oraclesixtures\`. Précédente : **2.20.0, 08/09/2026** : **la forme datée est réservée aux études, et la doctrine est la source quand elle régit le mot** (TF-0923 — second paquet des six volets restés non joués). **S40** — un chemin de livrable cité sous `output\` n'emprunte pas le préfixe daté « AAAAMMJJ-… ». Deux nommages cohabitent chez le pilot et un seul est général : R-4 impose « `<Marque> - <Objet> - AAAAMMJJ<indice>.<ext>` » à tout livrable d'`output\` ; `output\03-etudes\` en est l'**exception écrite**, son préfixe daté faisant lire le dossier dans l'ordre chronologique (`gabarits\ETUDE-OPPORTUNITE.md`). Le fait du 07/09 (TF-0898) : onze livrables d'un mandat sont sortis en « 20260907-objet.ext » — la forme des études, recopiée hors des études, sur trois tours et quatre synthèses PASS. *L'exception s'était propagée par imitation parce que rien ne disait qu'elle en était une.* La règle lit les chemins CITÉS, pas le disque : une restitution qui annonce un livrable le nomme, et c'est là que la forme se voit. **S41** — une décision portant un mot que la doctrine du projet RÉGIT cite cette doctrine en source. S16 exige déjà une recommandation et LA source consultée ; elle ne regarde pas LAQUELLE. Le fait du 07/09 (TF-0902) : « garder ou supprimer la version remplacée » a été posé à l'humain, recommandation et source à l'appui — donc S16 PASS — alors que `REGLES-PROJET.md` règle 7 y répond depuis toujours : un livrable remplacé part sous `old\` du même dossier, versionné. *Une recommandation sans source est une opinion ; une source qui n'est pas celle qui TRANCHE est une opinion sourcée.* La règle ne juge pas la réponse — indécidable à la machine — elle juge que la doctrine a été ouverte là où elle régit le mot ; son vocabulaire est donc étroit et fermé, l'élargir rendrait la règle bavarde sur des décisions qu'aucun texte ne tranche. Précédente : **2.19.0, 08/09/2026** : **un test jouable s'exécute, et « remonté » n'est pas « traité »** (TF-0923 — deux des six volets d'oracle proposés le 08/09 et restés non joués). Le constat qui les fait naître est commun aux six : *la doctrine était écrite et opposable, et aucun contrôle ne la jouait — une règle que rien n'exécute décore.* **S38** — une action de TEST `auto_ia` n'est pas laissée non exécutée sous un motif d'**exemption** (`hors_mandat`, `borne_atteinte`). Le fait du 07/09 (TF-0905) : une réponse a PROPOSÉ trois niveaux de tests, tous jouables en lecture seule, sans en exécuter un seul. La règle 40 — « un test proposé s'exécute » — existait ; S11 ne vérifiait que la PRÉSENCE d'un motif, jamais sa légitimité. Or deux des six motifs de son vocabulaire déclarent un PÉRIMÈTRE que l'auteur écrit seul : ils satisfont S11 sans que rien n'ait été mesuré. *Les quatre autres — `dependance_bloc_3`, `gate_gouvernance`, `garde_fou`, `dependance_externe` — nomment un obstacle EXTÉRIEUR à l'auteur : un test qu'ils bloquent reste non exécuté sans faute, et la fixture verte le prouve.* **S39** — une remontée annoncée au bloc 4 porte son identifiant. Déposer un constat chez une autre forge est un geste réel, et le bloc 4 a raison de le dire ; mais SANS identifiant, le lecteur ne peut ni retrouver ce qui a été remonté ni savoir si quelqu'un l'a pris : la ligne se lit « traité » et vaut « **déposé, non traité** », c'est-à-dire un reste, qui appartient au bloc 5 avec son motif (S5). *La règle ne juge pas la remontée : elle juge sa traçabilité.* Les deux paires de fixtures ne diffèrent que d'un mot — le motif pour S38, l'identifiant pour S39 — seule forme qui prouve qu'une règle juge ce qu'elle prétend juger et non le reste de la ligne. Précédente : **2.18.0, 08/09/2026** : **le VERDICT affiché mesure ce que le fichier jugé mesure, et une restitution n'est pas un fil d'avancement** (TF-0918 — mandat de campagne du 08/09). Le fait : au cours d'un mandat long, sept campagnes rendaient leurs rapports l'une après l'autre, et à chacun le hook `Stop` exigeait une restitution. Quatre ont été affichées à la suite, chacune enrichie des chiffres du moment — « 3 rapports sur 7 » puis « 6 items clos », « design 4 commits » — **sans que le fichier déposé soit redéposé** : il portait toujours « 2 sur 7 » et « design 2 ». Décisions, options par défaut, tableau d'options, sélecteurs `A-N` et acteurs étaient identiques des deux côtés : les cinq propriétés de la v2.17.0 rendaient PASS à chaque tour. Retour humain, mot pour mot : « Le prompt de sortie ne respecte pas le format attendu par la Factory. » *Le sens est inversé par rapport à la v2.17.0 — l'écran était plus RICHE que la trace — et l'effet est pire : un écran appauvri prive le lecteur au moment où il lit, une trace périmée ment à tous ceux qui la reliront, et c'est elle qui est opposable.* Sixième propriété comparée : **les faits mesurés du bloc 2**, ses nombres, identifiants, empreintes, versions et dates retirés — S3 exige déjà qu'un verdict porte un fait mesurable, et ces faits-là ne s'abrègent pas, ils se recopient. **La règle de conduite qui en découle** : un tour qui n'apporte qu'un delta ne réaffiche pas une synthèse retouchée à la main — il MET À JOUR le fichier, le fait juger, et affiche celui-là. Et un tour qui n'apporte rien de neuf (une notification de tâche de fond, un rapport reçu et rien d'autre) relève des exemptions du §Portée : un accusé de réception bref, jamais une restitution complète de plus. Précédente : **2.17.0, 08/09/2026** : **le message AFFICHÉ est le fichier jugé, et un verdict rendu sans écrire un fichier est une restitution** (TF-0891, TF-0904 — lot d'un produit du 07/09). Deux faits du même jour, une seule cause : le gate ne voyait pas ce que le lecteur lisait. **(1)** Un fichier `output\` jugé PASS S1-S37 a été PARAPHRASÉ à l'écran — bloc 3 rendu en prose sans le tableau `Option | Coût | Ce qu'elle exclut` et sans option par défaut, bloc 8 avec « vous » et « IA » à la place des acteurs du vocabulaire gelé. Retour humain, mot pour mot : « Le prompt de sortie ne respecte pas le format attendu pour 3 & 8, pourquoi ? » *Un fichier PASS n'a protégé aucun lecteur* : les consignes générales de concision de l'assistant avaient primé sur R-44, malgré R-43. La comparaison affiché ↔ jugé du 30/08 ne regardait que deux propriétés du bloc 3 — elle ne pouvait rien voir. Elle en regarde désormais **cinq** : numéros de décision, options par défaut, **tableau des options**, **sélecteurs `A-N`** et **acteurs du vocabulaire gelé**, et l'écart est BLOQUANT. *La longueur n'est pas un motif de condensation : reproduire le bloc coûte moins qu'un aller-retour.* **(2)** Un tour du 07/09 a rendu un verdict de 450 mots en prose — « la proposition a-t-elle été testée ? peut-on garantir… » — avec UNE commande et ZÉRO écriture : hors du critère « tour de TRAVAIL » du hook, donc jamais jugé, alors que cette page régit *tout message de fin de traitement*. Le nombre d'outils mesure l'EFFORT, jamais la NATURE de ce qui est rendu. Le hook juge maintenant aussi **un message final portant un verdict, ou dépassant 150 mots**, et les seules exemptions sont écrites au §Portée. Précédente : **2.16.0, 02/09/2026** : **quatre règles tirées d'un lot de retours d'un produit, toutes mesurées le même jour sur des restitutions réelles** (TF-0766, TF-0775, TF-0779, TF-0767), toutes AVERTISSANTES à leur entrée comme la v2.5.0 le prescrit. **S34** — une action `manuelle_utilisateur` ne demande pas à l'humain de CRÉER, AJOUTER ou ÉCRIRE une ligne, une variable ou un fichier : c'est un geste d'agent (loi n° 5), ce qui reste à l'humain est la VALEUR (une session a demandé de coller un jeton sur une ligne « déjà présente » qui n'existait pas). **S35** — une preuve du bloc 4 est une sortie exécutée, jamais « préparé », « prêt à coller » ni « voir A-N » (des lignes « préparées » inexistantes ont été restituées deux heures plus tard). **S36** — une page HTML citée comme livrée porte un verdict de critique d'implémentation (forge-design) dans la restitution, au bloc 9 ou au bloc 4 : le routage « juger le rendu visuel » est écrit au CLAUDE.md de tout produit, et trois livraisons sont parties sans l'invoquer, revues « à l'œil » par la session auteur. **S37** — une correction restituée porte son contrôle rouge → vert ou nomme sa classe (une hauteur de ligne corrigée en cachant la période, une largeur corrigée pour les tableaux mais pas pour la prose : trois symptômes, aucune classe). Et le hook de fin de tour choisit le fichier jugé par son NOM parmi les fichiers marqués `destinataire: humain` (Synthese, Restitution) — une analyse destinée à l'humain avait été jugée à la place de la restitution du même tour ; le marqueur reste le repli, et il est désormais RÉSERVÉ aux restitutions : une analyse, une étude ou un rapport destinés à l'humain se marquent par leur propre frontmatter (`role:`), pas par celui-ci. Précédente : **2.15.0, 01/09/2026** : **un sélecteur NOMME SA FAMILLE**. Une restitution porte DEUX listes numérotées — les décisions du bloc 3, les actions du bloc 8 — et rien ne les distinguait : deux suites d'entiers, dans le même message, avec la même écriture. Retour humain du 01/09, mot pour mot : « Il y a un problème de numérotation entre les décisions et les prochaines actions. Tu confonds une fois l'un et une fois l'autre. Ici le 3 était pour les prochaines actions. » Une décision s'écrit désormais **`D-N`**, une action **`A-N`**, et le numéro NU (« 3. », « 3) ») cesse d'être admis des deux côtés. Règle neuve **S33** (symétrique de S30 au bloc 8), **S30 durcie**. Le même jour, et c'est la cause qui a laissé les dix versions précédentes sans effet : **le RAPPEL du hook `Stop` — ce que l'agent lit au moment où on lui refuse sa réponse et où il la réécrit — datait du 20/08 et dictait la v2.4.0**. Le hook refusait au nom de la v2.14 en prescrivant la v2.4 ; l'agent obéissait au texte qu'il avait sous les yeux. Corrigé dans `oracles\hook-restitution.mjs` et dans la ligne des gates de `oracles\hook-ouverture.mjs`. *Les trois porteurs de la forme — ce gabarit, son juge et ce que l'agent lit pour corriger — se mettent à jour ENSEMBLE, ou la doctrine ne s'applique pas.* Précédente : **2.14.0, 30/08/2026** : la décision s'écrit en **BLOC DE CITATION**, squelette **relevé à la source** dans le journal d'une session produit et non plus approché de mémoire — et `oracle-synthese`, qui en était AVEUGLE, sait désormais le lire : le rendu de référence passait pour « 1 décision sans numéro » quand il en porte deux. Le format demandé était refusé par le contrôle censé le faire respecter, ce qui poussait tout agent cherchant le vert vers la puce. Troisième et dernier retour du 30/08 : « le format de sortie n'est toujours pas bon, pourquoi ? ». Précédente : **2.13.0, 30/08/2026** : l'**anatomie complète d'une décision** — identifiant `D-N` continu dans la session, titre en QUESTION, recommandation et source AVANT le tableau, tableau à trois colonnes, ligne de repli pour finir — et **deux règles neuves l'arment** : **S31** (chaque option porte son coût et ce qu'elle exclut) et **S32** (chaque décision nomme son option par défaut), deux exigences écrites depuis le 13/08 et restées sans juge. **S30** admet la forme au tiret « D-5 — », qu'elle REFUSAIT. Précédente : **2.12.0, 30/08/2026** : la **forme par défaut du bloc 3 est le tableau d'options** (`Option` / `Coût` / `Exclusions`), les trois autres mises en page restant admises — retour humain du 30/08, « le nouveau prompt de résultat a ce format là, pourquoi n'est-il pas appliqué sur ce projet ? », deux restitutions conformes dont l'écart de forme s'est lu comme un écart de version. Précédente : **2.11.0, 28/08/2026** (règle **S30** : toute décision du bloc 3 porte un NUMÉRO, et les numéros sont distincts — retour humain du 28/08, « Il n'y a pas de numéro sur les décisions, je ne peux pas les sélectionner »). Précédente : **2.10.0, 23/08/2026** (règle **S21**, second volet de S12 : un motif `acces` ou `presence` porte la TRACE MESURÉE de la tentative — un code de réponse, un message d'erreur, une sortie de commande. Le destinataire a contesté sept lignes sur neuf d'un relevé, dont plusieurs par « pourquoi ce n'est pas déjà fait par l'IA ») — précédente : **2.9.0, 22/08/2026** (mandat humain « traite tous les todos et retours » : cinq retours de forme du 22/08 traités d'un coup, tous mesurés sur la même session — **S17** un renvoi nomme son sujet et jamais une position · **S18** les tableaux d'un même bloc portent le même en-tête · **S19** toute action dit ce qui se passe si elle n'est PAS faite, symétrique de S16 côté actions · **S20** le jargon des blocs 3 et 8 porte sa glose, référentiel `gabarits\JARGON-A-GLOSER.json` · et le **bloc 8 se rend en TABLEAU**, l'acteur étant une colonne et non une section. S'y ajoute la correction du faux négatif de S9 sur son propre titre) — précédente : **2.8.0, 22/08/2026** (règle **S16** : une décision porte sa RECOMMANDATION et la SOURCE consultée d'où elle sort — une question dont la réponse est dans un document déjà fourni ne se pose pas) — 2.7.0 du 22/08 (règle **S15** : une décision RAPPELLE SON SUJET avant ses options — 25 mots au moins, sans identifiant nu ; retour humain du 22/08 « je ne peux pas me rappeler TF-0469 et vue portefeuille ») — 2.6.1 du 22/08 (`hors_mandat` ajoute au vocabulaire de S11 le jour meme, cf. section du bloc 8) — 2.6.0 du 22/08 (TF-0457 à TF-0461, retour humain du 22/08 sur la forme des listes de tâches : le bloc 8 cesse d'être une liste d'étiquettes — une action `auto_ia` non exécutée porte son motif (**S11**), une action laissée à l'humain porte sa raison d'impossibilité IA (**S12**), elle est exécutable telle quelle (**S13**), et elle porte un identifiant stable (**S14**). Les quatre entrent en **AVERTISSANTES** au sens de la v2.5.0 : une action sans motif rend la liste moins utile, jamais illisible — et le doublon d'affichage qu'un blocage provoque coûterait plus que le défaut qu'il dénonce. Elles se durciront quand le corpus sera propre, comme la v2.0.0 l'a fait avant elles) — précédente : **2.5.0, 22/08/2026** (retour humain « le prompt de résultat s'affiche 2 fois » : un hook `Stop` juge APRÈS l'affichage, donc chaque refus laissait la version rejetée à l'écran et faisait relire huit blocs. Le gate reste, il devient **proportionné** : **bloquantes S1, S3, S4, S6** — la restitution est inutilisable sans elles ; **avertissantes S2, S5, S7, S8, S9, S10** — dites en une ligne sous la réponse, journalisées, jamais réécrites. Mesure qui a tranché : les trois refus en session réelle portaient tous sur S8, jamais sur la structure) — précédente : **2.4.0, 20/08/2026** (R-44 : l'oracle devient **BLOQUANT** par le hook `Stop` `oracles\hook-restitution.mjs` — tout message de fin de tour de travail est jugé avant d'être accepté ; décision humaine du 20/08 « à retravailler pour s'assurer que cela est bien exécuté », qui clôt le statut « informatif » de la v2.0.0) — précédente : 2.3.0 du 20/08 (TF-0407 : bloc 0 « synthèse d'ouverture », règle S9 ; TF-0408 : effort en complexité × durée, jamais en jours, règles S10/E8) — antérieure : 2.1.0 du 15/08 (TF-0249 : appelants nommés, synthèse EN FICHIER jugée avant affichage ; TF-0250 : oracle renommé `oracle-synthese`) — **v2.0.0 du 14/08 ADOPTÉE telle quelle par décision humaine du 14/08** (option (a) : les 8 blocs restent, l'oracle reste **informatif** et non bloquant tant qu'on ne l'a pas vu tenir sur plusieurs clôtures réelles). Il régit **tout message de fin de traitement**, quelle que soit la forge et quel que soit le projet : clôture de run, fin de campagne, fin de mandat, synthèse remise à l'humain, et le bloc final qu'une CLI ou une recette imprime au terminal.

## La version 1 et ses deux défauts

Version 1 (TF-0147, 13/08) cadrait la forme en 6 règles. Elle avait deux défauts que cette version corrige, et le second explique le premier :

- **elle n'était citée par aucun run** — ni au noyau, ni aux étapes, ni à l'accueil. Une
  convention qu'aucun run ne charge ne s'applique pas : elle décore ;
- **elle n'avait aucun contrôle exécuté** (« sa tenue se vérifie à la relecture »), alors que
  la loi transverse de l'écosystème dit qu'un ✓ sans oracle exécuté n'est pas un ✓. Une
  consigne de forme se contrôle mécaniquement — c'est même le seul genre de règle qui le peut
  entièrement.

## Justifications, faits datés et mesures d'entrée sortis du gabarit (version 2.75.0)

Chaque rubrique porte le titre de la règle ou de la section du gabarit d'où le texte a été retiré ; les règles elles-mêmes, leur numéro et leur statut restent dans `gabarits\RESTITUTION.md`. Les textes ci-dessous sont recopiés mot pour mot : ils ne prescrivent rien et ne servent pas à juger.

### Marquage du fichier de synthèse (TF-0331, 18/08)

Le marquage a été vérifié toléré par `oracle-synthese` (S1-S8 à l'époque, S1-S33 depuis la v2.15.0) sur une synthèse réelle PASS avant d'être prescrit ici.

### Bloc 0 — synthèse d'ouverture (TF-0407, TF-0408)

*Le retour qui a fait naître ce bloc est la mesure elle-même* : le destinataire unique des restitutions a dit qu'une partie ne lui parvenait pas, et une information remontée et non comprise a le même effet qu'une information tue, avec le coût de lecture en plus.

### Bloc 0 — effort jamais en jours (TF-0408)

(TF-0408, retour humain du 20/08 : « je croyais qu'on ne parlait plus de jours »)

### Bloc 0 — exemples de la ligne « Livré : » (S87)

, par exemple `Livré : [Produit - Guide - Lot 0](output/04-cadrages/Produit%20-%20Guide%20-%20Lot%200%20-%2020261029b.md)`

### Bloc 0 — chemin complet après chaque lien « Livré » (S87, TF-2782)

, consigne du porteur du 17/11/2026, mot pour mot : « Lorsque tu affiches les fichiers dans le chapitre 0, ajoute le chemin complet entre parenthèses juste après, tout le temps. »

Le chat de VS Code n'affiche que le nom lisible d'un lien, le chemin restait invisible.

### Bloc 0 — ligne « Livré : » (S87, TF-1973, TF-2016, TF-2782)

*Le fait* : deux demandes du porteur en neuf jours. Le 20/10/2026 (TF-1973) : « Le livrable construit doit être lié, avec son chemin complet, en fin de bloc 0 de la restitution ». Le 29/10/2026 (TF-2016), chez un produit : « le prompt de restituation doit afficher le ou les fichiers qu'elle a générés et qui sont attendus par l'utilisateur dans le chapitre 0, en fin de chapitre, comme par exemple ce fichier (…), idéalement avec son lien pour que l'utilisateur puisse le voir directement et l'ouvrir rapidement et facilement ». La restitution en cause écrivait `output/04-cadrages/<Produit> - Guide - Lot 0 … - 20261029b.md` et ne le nommait qu'aux blocs 8 et 9, sans lien ; `factory.mjs restitution --prejuger` la jugeait affichable. *Mesure à la mise en service* (source : les 522 transcriptions des deux profils du poste, 1 483 tours du 11/09 au 29/10/2026, rejouées en lecture seule avec la lecture du hook) : 881 tours écrivent ; 85 d'entre eux écrivent au moins un livrable sous `output\` hors synthèse, README et sidecars (9,6 % des tours qui écrivent) ; 78 sont accusés, 1 porte déjà la ligne liée, 6 n'ont pas de bloc 0 lisible (S1 les dit). Au pilot, 24 des 270 tours qui écrivent ont un livrable et 23 sont accusés. Les 78 accusations, relues par leur nom de fichier, visent des livrables réels : études, prompts, analyses L99, cadrages, notes, 4 pages HTML. Le taux est celui d'une règle neuve que personne n'applique encore. Sans l'exclusion des noms « synthèse » et « restitution » et des sidecars à double suffixe (`x.md.boucle.json`), 138 tours auraient été accusés au lieu de 78.

### Bloc 0 — ligne « À ouvrir : » (S92, TF-2077)

*Le fait* : le 14/10/2026 (TF-1708, S70), chez un produit, une adresse de service ne vivait qu'aux blocs 4 et 9 ; retour humain, mot pour mot : « L'URL n'est même pas fournie avec le prompt, ce n'est pas normal ».

### Bloc 3 — décision posée sans réponse (S93, TF-2214)

*Le fait* : D-48 (supprimer un réseau vide facturé en Europe du Nord), posée le 03/11/2026 à 21:24, n'a reçu ni réponse ni rappel ; les ressources qu'elle visait sont restées facturées deux jours.

### Renvois aux recettes (pointeurs d'essai, sans effet sur la règle)

Recette : `oracles\oracle-synthese.mjs --self-test` (six cas) et `oracles\hook-ouverture.test.mjs`.

Recette : `oracles\oracle-synthese.mjs --self-test` (cinq cas) et le cas 68 de `oracles\hook-restitution.test.mjs` (sceau posé au PASS, refus à la réécriture, remède).

Recette : `oracles\oracle-synthese.mjs --self-test` (sept cas).

Recette : `node oracles\oracle-synthese.mjs --self-test` (cas S145).

*Recette* : `scripts\reserver-decision.test.mjs`, section 9 (la fixture rouge : D-7 réservée dans un arbre, la réservation dans l'autre rend D-8).

Mesure d'entrée et bancs : `oracles\oracle-synthese.mjs --self-test`, quatre cas S78.

Recette : `node oracles\lib-selecteurs-actions.test.mjs`, et le cas 87 de `oracles\hook-restitution.test.mjs`.

Recette : `node oracles\oracle-synthese.mjs --self-test` (cas S175, sept sens).

### Bloc 0 — livrable lié puis réécrit (S94, TF-2191)

*Le fait* : l'étude 20261105b, liée « Livré », a été réécrite en place après trois remarques ; le porteur : « Pourquoi un nouveau fichier n'a pas été créé pour cette nouvelle version avec un indice c ? ».

### Bloc 0 — décision qui en remplace une autre (S95, TF-2206, TF-2210)

*Le fait* : D-49 (Docker du poste) a remplacé D-46 b (machine Azure) ; 11 ressources Azure, E-108 et E-109 et leurs contrôles de smoke sont restés, et une décision a été posée sur cette machine comme si elle servait ; le porteur a demandé lui-même la suppression.

### Bloc 3 — dépense d'IA (S165, TF-2773)

Le fait : « Tu devrais rappeler le modèle utilisé, le coût et fournir une estimation par rapport à des abaques, 2$/mois, ce n'est pas suffisant comme estimation » ; le prix repris d'un barème local était faux (3 et 15 au lieu de 2 et 10 USD par million de tokens) et le ratio de 4 caractères par token aussi (2,17 mesurés par `count_tokens`).

### Bloc 0 — « lot de clôture » (S135, TF-2429)

Mesure d'entrée du 12/11/2026 : 167 sessions de 26 produits, 7 047 messages d'assistant, 59 disent « lot de clôture », 4 le disent sans run ouvert, tous avant le 29/10 et tous sur la ligne « reste au produit », 0 hors de cette ligne : la règle couvre une forme qui n'est pas encore arrivée.

### Bloc 0 — un rôle, pas une personne (S145, TF-2410)

*Le fait* : le 09/11/2026, une réponse citait par leur nom des personnes relevées dans les attributions de rôle Azure d'un abonnement ; le porteur l'a corrigée (« un rôle, pas un nom ») et l'a consigné en préférence. Aucune règle écrite ne l'interdisait : TF-1676 autorise les noms réels dans le dépôt privé, et rien ne couvrait ce qui s'affiche à l'écran. *Mesure d'entrée du 14/11/2026* (455 synthèses d'`output\04-plans`, hors blocs de code) : le relevé brut de l'accueil rend 11 formes distinctes dans 11 fichiers (2,4 %), dont 10 emphases (« Rendre GESTE », « Statut ASSUMED », « Contrôle CRITIQUE ») et une boîte de service ; le prénom connu les écarte toutes, sauf la boîte, écartée par la liste des adresses de service. Reste 0 fichier sur 455 : ce que la règle voit se prouve par ses fixtures, pas par cette mesure.

### Renvois aux recettes du hook de fin de tour (pointeurs d'essai)

, recette `oracles\hook-restitution.test.mjs`, cas 65 à 68

— les deux sens sont au banc (`oracles\hook-restitution.test.mjs`)

(`oracles\hook-restitution.test.mjs`, cas 47)

### Trois corrections du hook de fin de tour, 06/11/2026 (TF-2182, TF-2193, TF-2203)

Le 05/11/2026, une fiche `gd-fiche-constat-precos` écrite pour « détaille A2 & A3 » faisait refuser la restitution, la fiche ne portant aucune action A-N.

Le 05/11/2026, 17 agents de lecture lancés en arrière-plan sous `-p` ont été coupés, deux relevés perdus.

### Guide avant le bloc 0 (TF-1361)

*Le fait* : le 22/09, la procédure a été redemandée cinq fois en 56 minutes tant qu'elle vivait en cellules de tableau, et plus une seule fois après le premier guide servi en tête.

### Guide : jamais d'écriture dans un fichier d'environnement (S103, TF-2190)

*Le fait* : le 05/11/2026, un guide faisait écrire deux lignes à la main, et le porteur a répondu : « Pourquoi les lignes dans le .env ne sont pas créées automatiquement, comme demandé par la Factory. Corrige. »

### Un geste laissé à un humain s'écrit sur place (S59, TF-1607)

*Le fait* : le 01/10/2026, chez un produit, une ligne d'action renvoyait à un message qui renvoyait lui-même à une relance antérieure, et le commanditaire a écrit « on ne s'en sort pas ». Mesurée avant mise en service, la règle n'accuse aucune des 237 synthèses du pilot, et 3 restitutions du produit sur 134, toutes du soir du 01/10.

### Un message envoyé au nom du commanditaire s'affiche en entier (S60, TF-1606)

*Le fait* : le même soir, la restitution décrivait le message réécrit pour l'exploitant (« 8 gestes, écran par écran ») sans l'afficher ; le commanditaire n'a pu ni le vérifier ni le reprendre. Mesurée avant mise en service, la règle n'accuse aucune synthèse du pilot, et 1 restitution du produit sur 134, celle de ce soir-là.

### Un guide de lancement porte la sortie des portes du jour (S56, TF-1498)

*Le fait* : le 30/09/2026, trois avis de sécurité publiés dans la nuit ont arrêté la livraison de production sur `npm audit`, alors que le même verrou avait passé la qualification la veille. Rejouées le matin même, les deux portes prenaient moins de 5 minutes.

Mesurée avant mise en service, la règle ne se déclenche sur aucune synthèse du pilot ; chez les produits du poste, elle accuse 9 des 10 restitutions concernées, la dixième étant celle écrite après l'incident.

### Neuf blocs ensuite (T2, TF-1947)

*Le fait* : le porteur juge les sept blocs toujours présents indispensables à la reprise de ses sessions parallèles, et les trois autres utiles seulement quand ils disent quelque chose (diagnostic d'œil critique 20261021a, §d-D3, retenu tel quel le 26/10/2026).

### Un titre suivi de rien est un bloc disparu (S64, TF-1632)

*Le fait* : le 12/10/2026, le banc de mutation a vidé le bloc 7 d'une restitution conforme sous son titre, et S1 l'a laissé passer.

; mesurée à la mise en service : 0 accusation sur les 239 documents d'`output\04-plans\` et sur 590 restitutions des produits du poste

### Exemples de format (blocs de code d'illustration)

Une étape :

```
1. Activer l'API dans la console.
   - Ouvrez la console, onglet « API et services ».
   - Cherchez « Analytics Data API ».
   - Cliquez sur « Activer ».
   - Résultat attendu : l'API apparaît dans la liste des API activées.
```

```
Comment faire (b) :

1. Ouvrir un terminal.
2. Coller `python forge\etapes\data\sonde.py --login`.
3. Saisir le code affiché dans l'écran « Connexion » du navigateur.
```

### Une énumération est une liste (S80, S81, TF-1847)

*Le fait* : le 17/10/2026, chez un produit, un guide de 4 étapes enchaînait chacune 3 à 6 gestes et son « Résultat attendu » dans un paragraphe, et une option portait « Comment faire : 1) … 2) … 3) … » sur une ligne de tableau. La restitution était jugée affichable, 0 bloquant, par `hook-restitution --prejuger`. Retour humain, mot pour mot : « J'ai déjà dit que lorsqu'il y avait des listes, il devait y avoir des puces et sous-puces affichées, ce qui n'est pas le cas ici. Corrige et remonte à la Factory pour correction et application systématique. » Le gabarit prescrivait lui-même la forme en ligne (S49) et ne demandait aucune sous-puce au guide (S53) ; E-11 n'avait de juge que pour HTML (L12, TF-1621, TF-1665) et PPTX (TF-1390). *Mesure à la mise en service* : S80 accuse 9 synthèses sur 274 d'`output\04-plans\` (3,3 %), toutes lues une à une, aucune fausse ; sur 202 autres Markdown du pilot, 2 accusés, vrais aussi (EC-12 d'`oracle-ecriture`, avertissement). Le seuil est de trois éléments, celui du retour : à deux, le même balayage accuse 20 fichiers de `output\04-plans\`. S81 n'a pas de mesure sur du réel : aucun des 274 documents ne porte de guide, elle reste avertissante tant que les restitutions des produits ne l'ont pas mesurée.

### Bloc 1 — pourquoi l'intention (TF-0791) et pourquoi l'heure

(94,6 % du corpus accusé à la mise en service, le champ datant de la veille)

*Pourquoi l'intention* (TF-0791) : une étude conforme à sa définition et verte à ses contrôles a été refusée par son destinataire le 01/09, sept questions de son retour restant sans réponse. La règle mordait sur les seules études d'opportunité ; le retour demandait « tous types de demande ».

*Pourquoi l'heure* : plusieurs traitements tombent le même jour — le 14/08 en a vu quatre pour un seul produit. Sans heure, deux synthèses du même jour ne s'ordonnent pas, et « le dernier état » devient une devinette. La durée, elle, est ce qui permet de dire si un traitement a été tronqué.

### Bloc 1 — une heure se relève (S69, TF-1646)

*Le fait* : le 12/10/2026, chez un produit, un en-tête annonçait « de 14h50 à 15h15 » quand l'horloge rendait 14:29 ; l'erreur, corrigée au bloc 6, a été déclarée sans rien à remonter. Rejouée à la mise en service sur les restitutions des produits du poste depuis le 17/09, chacune à l'heure de son message, la règle en accuse 57 sur 364 : le défaut n'est pas isolé, et des séries entières d'en-têtes avancent plus vite que l'horloge.

### Bloc 1 — l'heure passée se relève, une durée non mesurée s'omet (S84, TF-1938)

*Le fait* : le 20/10/2026, chez un produit, l'en-tête « Quand : 20/10/2026 19:52 heure de Paris, durée 4 min » a été composé sans aucune commande `date` dans le tour et affiché après 20:30 ; S69 ne refusait qu'une heure future, et `--prejuger` l'a jugé affichable. Mesure d'entrée, le 21/10/2026, sur les 714 restitutions des transcriptions du poste : 88 des 710 restitutions datées portent une heure sans relevé dans le tour, aucune ne correspondant à un relevé antérieur de la session, et 51 sont à plus de 5 minutes de l'heure réelle du message ; 51 des 180 durées ne sont l'écart d'aucune paire de relevés.

### Bloc 2 — un feu vert de production nomme ce qu'il ne vérifie pas (S55, TF-1493)

*Le fait* : le 28/09/2026, chez un produit, un feu vert fondé sur trois contrôles a fait approuver un plan de production sur son seul compte, 11 créations, 1 modification et 0 destruction. Le plan portait une date de début lisible, que la plateforme a refusée à l'application, et la livraison s'est arrêtée.

Mesurée avant mise en service, la règle ne se déclenche sur aucune des 215 synthèses d'`output\04-plans\` ; chez les produits du poste, 10 restitutions sur 142 la déclenchent, et les 10 sont accusées.

### Bloc 2 — un service déployé se nomme par son adresse (S70, TF-1708)

*Le fait* : le 14/10/2026, chez un produit, une restitution PASS sur 63 règles ne donnait l'adresse du service qu'au bloc 4 et aux traces ; le retour humain a été « L'URL n'est même pas fournie avec le prompt, ce n'est pas normal ».

### Bloc 2 — un verdict de livraison se mesure du côté de l'utilisateur (S71, S72, TF-1709, TF-1711)

*Le fait* : le 14/10/2026, « P4 close » et « le brief mené jusqu'au bout » annonçaient un service qui ne servait que des réponses de mock et rendait 401 au premier clic. Le run avait clos ses phases avec 10 exigences sur 35 non tenues ; l'humain a demandé « Comment est-ce qu'on peut considérer que le produit est fini et livré ? ». Mesurées à la mise en service, S70 à S72 n'accusent aucune des 241 synthèses d'`output\04-plans\`, et 3 des 15 restitutions écrites des produits du poste, celles que l'humain a contestées ce jour-là. Elles entrent avertissantes.

### Bloc 2 — une livraison à interface (S75, TF-1766)

*Le fait* : le 15/10/2026, une restitution annonçait 5 parcours de personas au vert ; les tests appelaient le portail par le réseau privé, et la première connexion humaine sur l'adresse publique a rendu « Application failed to respond ». Avertissante ; 0 accusation sur les 245 synthèses d'`output\04-plans\` à la mise en service.

### Bloc 3 — n'y entre que ce qui revient à l'humain (R-58)

Mesuré sur la première revue hebdomadaire : 6 décisions sur 7 n'avaient pas à être posées.

### Bloc 3 — des défauts sans arbitrage se corrigent dans le tour (S125, TF-2332)

Le fait : le 09/11/2026, la décision D-179 a coûté un aller-retour pour des défauts évidents, quatrième récidive de la classe `decision-posee-hors-du-ressort-humain` (TF-1550, TF-1572, TF-1693, TF-2273).

### Bloc 3 — un client absent de la table des noms interdits (TF-2349)

Le fait : le 28/09/2026, une propale a désigné son client par « le client » dans tous les fichiers suivis ; le 29/09, quand le porteur a demandé où elle était en nommant le client, aucune recherche par nom ni par pseudonyme ne la trouvait, et il a fallu recouper le dossier d'archive à la main.

### Bloc 3 — une voie proposée suit le processus du commanditaire (décision du 01/10/2026, « 42a »)

Le fait : le 01/10/2026, chez un produit, 7 retours humains en 4 heures, parce qu'une étape absente du processus avait été ajoutée 2 fois.

### Bloc 3 — inventaire des bloquants, citation du retour (TF-1127)

, retour humain du 13/09/2026, mot pour mot : « S'il y a des bloquants pour avancer, il faut les afficher pour que l'utilisateur puisse les traiter, et cela sans avoir à fouiller dans un fichier quelque part »

### Bloc 3 — quand un traitement est arrêté, l'inventaire des bloquants (TF-1127, S18, S45)

*Le défaut était de GABARIT, pas de rédaction* : un bloquant est simultanément un non-traité (bloc 5), une décision (bloc 3), une action à débloquer (bloc 8) et un risque s'il dure (bloc 7) — le gabarit GARANTISSAIT donc qu'il soit écrit quatre fois et jamais en entier. Mesuré sur une restitution jugée PASS : la production était arrêtée, les éléments qui la bloquaient étaient répartis entre trois blocs, et les trois valeurs réellement attendues n'apparaissaient nulle part en clair et rassemblées.

, et c'est ce piège qui a fait échouer la première écriture de la règle sur sa propre fixture verte

La première restitution qui a ouvert un inventaire l'a écrit en tableau et s'est fait refuser par S18 — *deux règles du même référentiel se contredisaient, et c'est la plus jeune qui avait tort.*

### Bloc 3 — un document tenu ouvert n'est pas un bloquant (S57, TF-1503)

*Le fait* : le 30/09, un renommage est resté en attente sur un CV ouvert, puis une décision a été posée sur un fichier de présentation resté ouvert. La réponse humaine, mot pour mot : « Ne pose plus la question sur les documents ouverts. Regénère dans tous les cas une nouvelle version et informe l'utilisateur que le document ouvert n'a pas pu être déplacé, qu'il le sera au prochain tour. »

### Bloc 3 — une décision déjà posée se rappelle (S4, TF-1429, TF-1851)

*Le fait, rapporté par le lot du produit* : le 25/09, la même décision a été reposée mot pour mot dans 8 restitutions du jour, et l'une d'elles portait 562 mots de décisions déjà posées autour d'un message de 142. S4 ne connaissait que le choix fermé ou « aucune décision en attente », et la seconde issue était fausse.

*Le fait* : le 16/10/2026, « 51 détaille » a reçu un rappel de D-51 en une ligne et un détail reporté au bloc 4, sans texte exact, options ni recommandation ; l'humain : « je demande de détailler 51 et ce n'est pas fait, pourquoi ? ». Une règle de forme (S4) l'emportait sur ce que l'humain venait de demander, et rien ne le voyait : S4 d'`oracle-synthese` ne lit que le texte jugé.

*Mesure à la mise en service* : sur les 265 phrases humaines distinctes citées « mot pour mot » dans les lots de `input\00-retours\` et au registre, la reconnaissance en retient 2, les deux messages du 16/10, et aucune des 263 autres ; ce sont les phrases que les lots citent, pas tous les messages des sessions.

### Bloc 3 — le message final repose en entier chaque décision ouverte (RÉAFFICHAGE, TF-2672)

, retour de factory-digit-ai-fr, demande du porteur mot pour mot : « Elles sont affichées une première fois, puis l'IA recommence à travailler, réaffiche des prompts de sortie, et lors du prompt final, les décisions ne sont jamais affichées complètement, je suis obligé de redemander à chaque fois le détail des décisions. »

*Le fait* : le 16/11/2026, D-229 et D-230 rappelées en une ligne, 34 occurrences dans le journal d'une session, sans affichage complet retrouvable.

### Bloc 3 — une D-N nouvelle s'inscrit au registre du produit avant d'être affichée (RÉSERVATION, TF-1849, TF-1911)

*Le fait* : le 15/10/2026, une synthèse d'un produit affichait D-37 à D-40 sans qu'aucune entrée `question_humain` ne les porte ; une autre session du même produit, qui avait lu ce registre, a pris D-37 à 8 minutes d'intervalle, et la renumérotation (D-37 → D-41) n'est venue qu'après la réponse humaine. *Où un produit consigne une décision posée* (relevé du 18/10/2026, lecture seule, 11 produits du poste) : `gabarits\` ne définit que le nom du type `question_humain` (`CONTRAT-INTERFACE.md` §3), jamais ses champs ; 6 produits sur 11 en portent des entrées, écrites de quatre façons (`question` en prose, `id` + `question`, `decisions` ou `decisions_posees` en objet, `porte_sur` + `resume`), et 5 n'en portent aucune.

*Mesure à la mise en service* (source : rejeu calculé le 18/10/2026 par `controlerReservation` de `oracles\hook-restitution.mjs`, en lecture seule ; population : les messages finaux des sessions de produits conservées à ce poste, rejoués avec le registre tel qu'il était à l'instant de l'affichage) : sur 225 restitutions de 4 produits qui posent une D-N nouvelle, 205 seraient refusées (91 %), 182 le seraient encore avec le registre d'aujourd'hui (81 %) ; un blocage immédiat refuserait la plupart des restitutions de chaque produit, y compris d'un produit qui inscrit déjà ses décisions (63 sur 68). Le contrôle est donc AVERTISSANT jusqu'au 01/11/2026, puis BLOQUANT ; l'échéance se remesure avant d'être tenue (`FORGE_RESERVATION_BLOQUANTE_DES` la déplace sans toucher au hook).

*Le fait* : les 18 et 19/10/2026, trois collisions mesurées chez un même produit (D-155, D-156, D-159), chacune entre arbres de travail d'un même dépôt : chaque arbre a son `forge\ledger.jsonl`, une réservation faite dans l'un était invisible des autres, et l'humain a répondu « 159a » à deux questions différentes.

### Bloc 3 — le même mécanisme vaut au pilot (RÉSERVATION, TF-1872)

*Le fait* : le 18/10/2026, deux sessions du pilot sur le même arbre ont posé D-24, D-25 et D-26 pour des questions différentes (synthèses 20261018j, k et l), puis D-27 une quatrième fois (20261018n) ; une réponse « 24a » ne dit plus à quelle question elle répond.

*Mesure à la mise en service* (source : rejeu calculé le 18/10/2026 par `controlerReservationPilot`, en lecture seule ; population : les 218 messages finaux des sessions du pilot conservées à ce poste, du 03/09 au 18/10/2026) : 75 posent une D-N nouvelle, et 63 (84 %) seraient refusées avec le registre tel qu'amorcé aujourd'hui, parce qu'aucune n'a pu réserver avant l'existence de la règle. Rejeu à part, dans l'ordre où elles ont été écrites, des 14 restitutions du 17 et du 18/10 qui posent une D-N nouvelle, en supposant que chaque auteur réserve : 4 sont refusées, trois pour un numéro déjà pris pour une autre question (D-24, D-25, D-26 et D-27 : les quatre collisions réelles du 18/10, aucun mot de sens en commun) et une pour la reformulation de D-1, D-2, D-3 et D-11 au format B du 17/10 (même décision, libellé réécrit, ressemblance 0,25 : refusée, levée par `--reformuler`). Un blocage immédiat refuserait donc la plupart des restitutions du pilot qui posent une décision, à des sessions ouvertes avant la règle et qui ne la connaissent pas : le contrôle est AVERTISSANT jusqu'au **25/10/2026**, puis BLOQUANT. *L'échéance du pilot*, choisie sur mesure : 7 jours ; la session la plus longue du pilot mesurée dure 107 h, le 90e centile 31 h et la médiane 2 h : au 25/10 toute session ouverte avant la règle a été rouverte, donc l'a lue (`FORGE_RESERVATION_PILOT_BLOQUANTE_DES` la déplace sans toucher au hook). L'échéance des produits reste le 01/11/2026.

### Bloc 3 — « Mesuré sur » : citation de la décision D-29 (a)

, mot pour mot : « Dire "mesuré sur" pas "mesuré contre" »

### Bloc 3 — une affirmation d'exhaustivité porte sa ligne « Mesuré sur » (S82, TF-1866)

*Le fait* : à la question « Est-ce que le reste du site a été mis à jour ? », une session produit répond « Oui » et dépose une restitution PASS « tout le site en ligne est à jour », sur un balayage de 273 pages qui ne cherchait que les anciennes formulations qu'elle avait elle-même listées ; la source de vérité avait changé le même jour et l'ancienne société restait nommée sur environ 290 pages. Aucune règle de forme ne voyait l'écart.

*Mesure à la mise en service* (source : rejeu calculé le 18/10/2026 par `lib-exhaustivite.mjs`, en lecture seule ; population : 715 messages finaux de plus de 150 mots des sessions du pilot et de 8 produits conservées à ce poste, et les 288 synthèses d'`output\04-plans\`) : 22 textes accusés (2,2 %), soit 19 messages sur 715 (2,7 %) et 3 synthèses sur 288 (1,0 %), lus un à un, aucun accusé à tort. La première version de la détection accusait 36 lignes dont 14 à tort (« tout geste », « presque tout », « tous deux », une virgule franchie, « parfaitement synchronisée », une règle citée…) : corrigées, puis figées en recette ; elle a été réglée sur ce même corpus, sans échantillon tenu à l'écart. Parmi les 903 messages humains de ces sessions, 8 posent une question de complétude et un seul reçoit un « oui » en ouverture, celui du 15/10 : refusé. Le refus ne touche donc pas la plupart des restitutions : il est BLOQUANT dès la mise en service.

### Bloc 3 — format B (S78, 17/10/2026)

*Le fait* : le 17/10/2026, une décision demandait « Ce sigle est-il un nom à protéger ? » sans dire de quel sigle il s'agissait, avec « tables », « substituer » et « porte » pour vocabulaire. Elle passait S4, S15, S16, S31 et S32. Question humaine, mot pour mot : « est-ce qu'en ayant uniquement ces informations je suis en capacité de comprendre et de décider quelque chose ? » La réponse était non, et le fait décisif manquait : le nom complet du projet était déjà masqué, pas son abréviation. Trois formats ont été montrés sur la même décision ; la réponse humaine a retenu le format B, « mais conserve les lettres (a,b,c...) pour les choix des décisions ».

### Bloc 3 — « De quoi s'agit-il » dit ce qu'est l'objet avant son nom interne (S88, TF-1979)

*Le fait* : le 20/10/2026, les mêmes décisions D-1 à D-3, au même format B, ont été écrites deux fois chez un produit. Retour de l'humain, mot pour mot : « Ces explications sont bien meilleures que celles précédentes. Prends cette base pour les futures explications et remonte ce point à la Factory pour généralisation. » S78 jugeait les deux versions conformes. Quatre différences, reprises aux règles 1, 2 et 5 ci-dessus

*Mesure à la mise en service* (29/10/2026, les 139 synthèses de `output\04-plans\`, relues à la main) : la règle s'applique à 46 d'entre elles, 5 sont accusées, 5 à raison (trois énumérations de 4 à 6 identifiants, deux champs ouverts par un chemin de fichier que rien n'explique).

### Bloc 3 — variantes de la recommandation (D-72 (b), D-80 (b))

Le texte qui suit reste comme historique de la variante, il ne s'applique plus.

**Variante : la recommandation scellée** (décision humaine D-72 (b) du 26/10/2026, skill `oeil-critique` 1.1.0). Quand l'adhésion de l'humain aux recommandations sert de mesure, une recommandation affichée avant les options mesure l'ancrage autant que sa justesse. La décision remplace alors sa ligne de recommandation par « > - **Recommandation scellée** : inscrite à HH:MM dans `<le journal du scellé>`, dévoilée après votre choix. Source consultée : `<le document>`. » La lettre recommandée n'apparaît nulle part ; les options vont de la moins à la plus engageante, et « Sans réponse » désigne le statu quo. Le scellé s'écrit avant l'affichage, et le choix s'y ajoute à la réponse : `oeil-critique/scripts/scelle.mjs` (forge-agents) tient les deux, et refuse une recommandation réécrite. Seul l'œil critique emploie cette variante ; toute autre décision garde la recommandation visible. S16 et S78 la jugent comme la forme de référence, ce que montre un rejeu du 26/10/2026 sur une décision ainsi écrite : S4, S15, S16, S30, S31, S32 et S78 PASS.

### Bloc 3 — une option qui commande un geste (S49, 17/09/2026)

*Le retour est la mesure, mot pour mot* : **« Tu dis ce qu'il faut faire, mais tu ne dis pas comment le faire simplement ? Du coup, on ne sait pas quoi faire. »** La décision en cause demandait par quel chemin rouvrir une connexion, avec trois options portant chacune son coût et ce qu'elle exclut — et le mode opératoire, ouvrir un terminal, coller la commande de connexion, saisir le code dans le navigateur, valider le second facteur, existait **soixante lignes plus bas**, dans une action du bloc 8. La restitution était jugée PASS sur 46 règles ; la décision n'a pas pu être tranchée et a dû être reposée au tour suivant.

**Le défaut est de gabarit.** Le bloc 3 exigeait d'une option son coût (S31), ce qu'elle exclut (S31), une recommandation sourcée (S16) et une ligne de repli (S32) — jamais comment l'exécuter. S13 exige qu'une ACTION laissée à l'humain soit exécutable telle quelle ; rien n'en tenait lieu pour une OPTION dont le choix commande un geste. *Le lecteur tranche au bloc 3 et ne va pas chercher le geste au bloc 8 : une option dont on ne sait pas exécuter la suite n'est pas un choix.*

Taux d'accusation mesuré avant mise en service sur les 148 synthèses d'`output\04-plans\` : **2,0 %** (3 fichiers).

### Bloc 3 — une question dont la réponse est dans les documents ne se pose pas (S16, 22/08/2026)

*Retour humain du 22/08, sur une décision qui demandait de nommer un rôle* : **« tu aurais dû être en capacité de déduire son nom du dossier que j'ai fourni, pourquoi ne l'as-tu pas fait ? Fais en sorte que les prochaines fois, ce genre de questions soit répondu par l'IA automatiquement, au moins préconisé a minima. »** Le nom était à la **première ligne** du dossier de mise en production, fourni deux jours plus tôt.

Le coût est **asymétrique**, et c'est ce qui rend la règle nécessaire : chercher coûte une seconde à l'agent, et ne pas chercher coûte au lecteur un aller-retour, plus la réouverture d'un document que l'agent avait déjà sous la main. C'est le même défaut que S13 corrige au bloc 8 — faire payer au lecteur un travail que l'agent pouvait faire — mais au bloc 3 il est le plus cher : **il transforme une lecture en arbitrage.**

### Bloc 3 — une décision se sélectionne (S30, 28/08/2026)

*Le retour est la mesure, mot pour mot* : **« Il n'y a pas de numéro sur les décisions, je ne peux pas les sélectionner. »** Et le plus instructif est ce qui l'a précédé : le destinataire avait déjà répondu **« 1b, 2a, 3a »** à une restitution portant trois décisions non numérotées, puis **« a »** à une autre. Il avait donc INVENTÉ la numérotation pour pouvoir répondre, l'ordre d'apparition faisant office de numéro tacite. Ça a marché deux fois ; la troisième, il a dit stop.

**Pourquoi S4 ne le voyait pas**, et c'est la même cécité que S15 corrige au niveau du sujet : S4 compte des OPTIONS étiquetées `(a)`, `(b)`, `(c)` — elle vérifie que le choix est fermé, jamais que la QUESTION est adressable. Un bloc à trois décisions parfaitement optionnées passe donc S4 et reste insélectionnable : « je prends (b) » ne dit pas laquelle.

**Ce que coûtait l'absence** : soit le lecteur numérote lui-même, et le risque d'un décalage est sur lui ; soit il rédige sa réponse en prose, c'est-à-dire exactement ce que le choix fermé du bloc 3 existe pour lui épargner. *Une décision qu'on ne peut pas désigner en deux caractères n'est pas un choix fermé, c'est un questionnaire.*

*Juger la typographie n'a jamais été le sujet ; désambiguïser deux listes numérotées l'est.* Ce qui a fait tomber la tolérance est écrit au bloc 8, section S33 : le lecteur a répondu « 3 » en désignant une ACTION, et le « 3 » a été lu comme la décision 3. Un bloc non numéroté se voit et coûte une prose ; deux blocs numérotés pareil ne se voient pas, et la mauvaise ligne est traitée en silence, avec l'air d'avoir obéi.

### Bloc 3 — pourquoi « une phrase » ne suffisait pas (S15, 22/08/2026)

*Le retour qui a fait naître cette règle est, là encore, la mesure elle-même.* Une heure après la livraison de S11 à S14, le destinataire des restitutions a écrit : **« dans tes prompts, rappelle le contexte des décisions à prendre, je ne peux pas me rappeler TF-0469 et vue portefeuille »**. Les deux exemples qu'il cite disent les deux moitiés du défaut :

- **un identifiant ne désigne rien** pour qui ne l'a pas écrit — `TF-0469` est le nom que la
  chose porte au registre, et le registre n'est pas dans la tête du lecteur ;
- **un titre court est une étiquette**, pas un sujet — « vue portefeuille » nomme sans rappeler.

La restitution incriminée portait deux décisions et passait **S4** : elle avait bien ses options étiquetées, leur coût, leur recommandation et son option par défaut. S4 compte des options, elle ne regarde jamais ce qu'elles arbitrent. C'était exactement le défaut que **S13** venait de corriger au bloc 8 — sauf qu'au bloc 3 il coûte plus cher : *une action mal écrite se re-demande, une **décision** mal écrite se tranche quand même, à l'aveugle.*

### Bloc 3 — une invraisemblance se présente en anomalie (S66, TF-1565)

*Le fait* (TF-1565) : le 29/09/2026, chez un produit, « date d'entrée = plus ancien fichier (83 dossiers sur 183 en 2022-05) » a été présenté comme l'un de dix choix à confirmer, et validé tel quel le lendemain. Le pic venait de la copie des fichiers à la reprise du portefeuille : les dates lues dans les baux le font disparaître, 5 entrées au plus sur un mois contre 84.

Avertissante ; 0 accusation à la mise en service sur les 239 documents d'`output\04-plans\` et les 590 restitutions des produits.

### Bloc 4 — au-delà de 5 puces (D-130 (a), TF-2055)

Mesuré le 02/11 : 99 synthèses sur 141 dépassaient 5 puces, 7 en médiane et jusqu'à 36.

### Bloc 4 — une explication demandée vit dans une fiche (E-16, TF-1641)

*Le fait* : le 12/10/2026, un porteur a dû demander 2 fois le fichier qu'il attendait, le contenu utile étant dispersé entre les blocs 4 et 8 de deux restitutions.

### Bloc 4 — un chiffre se relève dans le tour (S90, D-100 (a))

*Le fait* : l'œil critique du 29/10/2026 relève 9 chiffres affirmés sans mesure puis corrigés en 3 jours, dont « 15 minutes » reprises d'une note périmée pour 46 secondes mesurées, et un abonnement à 599 $ sorti d'une confusion.

; mesurée à la mise en service : 11 restitutions accusées sur 116 du poste depuis le 26/10, 21 chiffres

### Bloc 4 — un chiffre d'un gain écrit au registre (GAINS, D-131 (a), TF-2056)

Mesuré avant la mise en service sur 39 clôtures passées : 19 gains avertis sur 113, et 6 faux sur 25 signalements lus, presque tous un chiffre mesuré dans un tour antérieur de la même session.

### Bloc 4 — une part traitée dit sa justesse (S73, S74, TF-1694, TF-1695)

*Les faits*, chez un produit, le 14/10/2026 : 97 % de fichiers rangés valaient 63,3 % de dossiers justes sur 150 fichiers étiquetés à l'aveugle ; une version qui gagnait 2,7 points sans un faux sur l'échantillon comptait 4 faux sur 12 de ses changements relus dans la population. Avertissantes ; 0 accusation sur les 241 synthèses d'`output\04-plans\` à la mise en service.

### Bloc 4 — un chiffre rapporté par un agent se recompte à la source (S76, TF-1802)

*Le fait* : le 15/10/2026, un peuplement annoncé à 13 087 établissements reprenait le rapport de l'agent ; recompté en base, il en comptait 9 872, les cercles de collecte se chevauchant. Avertissante ; 1 accusation sur les 245 synthèses d'`output\04-plans\` à la mise en service, un compte de cas « rapport de l'agent » non rejoué.

### Bloc 4 — relecture d'intention (S79, D-23 (a))

*Le fait* : 71 restitutions sur 71 portent une intention écrite par leur auteur au bloc 1 ; c'est cette reformulation qui a laissé passer la restriction à LinkedIn d'une étude (étude `output\03-etudes\20261018-etude-opportunite-relecteur-d-intention-v2.md`).

Mesure à la mise en service sur les 275 synthèses d'`output\04-plans\` : 269 sans objet, 6 accusées, toutes du 18/10/2026, écrites avant la règle.

### Bloc 5 — une absence se prouve par l'essai du moyen disponible (S68, TF-1580)

*Les faits* : le 24/09/2026, un jour de collecte publié en tableaux image a été dit « non mesurable » ; le lendemain, les 4 images lues donnaient la ligne cherchée. Le 13/09, trois faits dits « introuvables sur le site » figuraient sur des pages listées par son plan. Avertissante ; mesurée à la mise en service : 0 accusation sur les 239 documents d'`output\04-plans\` et sur 590 restitutions des produits, après retrait du mot « capture », seule source d'une fausse accusation.

### Bloc 5 — un 200 au corps vide (S68 étendue, TF-1985)

*Le fait* : le 26/10/2026, `GET <projet>/_apis/serviceendpoint/endpoints/<id>` rendait 200 et `null` dans un projet Azure DevOps ; la session a conclu que la connexion n'existait plus et recommandé de remplacer le sujet de la règle fédérée. Le même appel dans le projet voisin la rendait vivante, 200 usages, succès du 21/10 : l'API est bornée par projet, et le remplacement aurait coupé 2 pipelines du bac à sable. Avertissante ; 0 accusation sur les 139 synthèses d'`output\04-plans\`.

### Bloc 5 — un écart entre deux références git (S89, TF-1984)

*Le fait* : le 21/10/2026, une fiche disait que `env/uat` contient 3 fichiers qui ne sont pas dans `main` ; sur les mêmes empreintes, `git diff --name-status` rend M pour les 3, ils existent des deux côtés avec un contenu différent. La préconisation changeait de nature : reporter 10 lignes de `infra/prd.tfvars`, non ajouter 3 fichiers. La fiche et la restitution avaient été jugées conformes. Avertissante ; 0 accusation sur les 139 synthèses d'`output\04-plans\`.

### Bloc 6 — écarts à la lettre (TF-0176)

(TF-0176, 13/08 : un seuil ajouté en silence a traversé une validation humaine, et le livrable a été refusé)

### Bloc 6 — une consigne du commanditaire vaut pour tous les livrables du tour (TF-1605)

*Le fait* : le 01/10/2026 vers 17h40, chez un produit, le commanditaire refuse un message qui renvoyait à « la relance demandée à 16h38 ». La session corrige le message et son contrôle, mais la restitution du même tour écrit encore « exécuter les 8 gestes du message publié à 17h41 ». Vers 18h00, il demande : « Pourquoi ça n'a pas été appliqué ? ».

### Bloc 8 — une demande d'avis porte le lien du contenu à juger (S83, TF-1936)

*Le fait* : le 19/10/2026, l'action A-11 « relire la semaine 2 et répondre « ok semaine 2 » » renvoyait au « guide de mon message de 21:45 », sans textes, sans photos, sans lien, dans deux restitutions jugées affichables. Mesure d'entrée, le 21/10/2026 : 30 restitutions accusées sur les 713 des transcriptions du poste, relues une à une et toutes de vraies demandes d'avis sans lien, 0 sur les 54 textes du banc des restitutions ; le verbe seul en accusait 151, la règle exige donc aussi un acteur humain et un contenu pour objet.

### Bloc 8 — un transport entre postes (S77, TF-1736)

Le 14/10/2026, le transport des entrants a été laissé à l'humain, « canal à choisir », alors que le dossier Drive de reprise les contenait déjà.

### Bloc 8 — la forme est un tableau unique (S18, TF-0508)

Le destinataire des restitutions l'a réclamé trois fois dans une seule session : « pourquoi tout n'est pas dans un seul tableau ? », puis « Revois complètement ta présentation », puis « tableau !! ». Trois phrases opposables en sortent :

Cinq mises en page pour le même contenu ont été mesurées dans une seule session, dont un bloc portant quatre formes de tableau distinctes. Le coût n'est pas esthétique : à chaque changement, le lecteur RÉAPPREND la mise en page avant de pouvoir lire, et il perd la comparaison avec le message précédent — ce qui **annule le bénéfice de S14**. Une liste dont les colonnes changent ne se compare pas, même avec des identifiants stables.

Ce n'était pas le cas avant le 22/08, et le trou était béant : un bloc 8 rendu en tableau donnait zéro action à S11-S14, qui répondaient « aucune action concernée ». **Une règle qui se désactive au moment où l'on adopte la forme demandée est pire qu'une règle absente** — elle récompense le changement de forme par un vert.

### Bloc 8 — la forme est un tableau unique : raisons des trois phrases (S18, TF-0508)

Découper en sections par acteur oblige le lecteur à scanner N listes et à recoller mentalement pour obtenir le total — exactement le coût que ce bloc existe pour supprimer.

, ce qui satisfait « tous les IAs en premier » sans casser la liste unique. Les deux exigences n'étaient jamais en tension : elles étaient compatibles depuis le début, et c'est la lecture « une section par acteur » qui était fautive

### Bloc 8 — une action dit ce qu'elle fait (S91)

*Le fait* : le 30/10/2026, 3 actions réduites à un motif (`borne_atteinte`) et un chemin ; retour humain, mot pour mot : « On ne sait pas ce que font A1, A2 & A3, recommence. Et remonte à la factory. » Le gabarit lui-même ne prévoyait aucune place pour le dire, alors que le retour du 22/08 réclamait déjà « plus de détails ».

### Bloc 8 — ce que chaque action doit porter (v2.5.0, S11, S12, S13, S14)

*Le retour humain qui a fait naître ces quatre règles est, comme pour le bloc 0, la mesure elle-même* : « la liste des tâches est trop longue, trop complexe, sans assez de détails sur les problèmes, les solutions possibles, menées par l'IA ou ne pouvant être traitées que par moi ». Instruit sur les fichiers, il ne demandait presque **rien de neuf** — la doctrine était écrite depuis la v2.0.0, et la loi transverse n° 5 dit depuis l'origine « l'IA fait, l'humain décide : la voie automatisée est le **défaut** ; l'action laissée à l'humain **se justifie** ». Ce qui manquait n'était pas la règle mais son **contrôle** : S6 ne testait que la PRÉSENCE d'un nom d'acteur. Mesuré le 22/08 sur les 13 synthèses à bloc 8 de `output\04-plans\` — 15 lignes `auto_ia` dont **9** renvoyées à un mandat humain sans que rien ne le dise, **6** `manuelle_dev` et **17** `manuelle_utilisateur` sans **aucune** justification d'attribution, et **0** action portant un identifiant stable.

*L'effet recherché n'est pas de gronder : c'est que neuf lignes qui disent toutes « donne-moi un mandat » se lisent comme **une** gate, et non comme neuf tâches.*

*Le lecteur tient 5 à 8 produits ; une ligne qui exige de rouvrir le projet lui fait payer le rechargement de contexte que la restitution était censée lui épargner.*

*Le fait* : le 01/12/2026, « Créer un jeton … puis me le coller », avec une seule adresse, a été jugé affichable par S13 (une adresse est un localisateur) ; le porteur a dû demander le type de jeton, puis les étapes.

*Sans identifiant, deux restitutions successives ne se comparent pas, et la même ligne se re-sert indéfiniment ; c'est le pendant, côté PRODUIT, de ce que TODO-FORGE tient depuis l'origine côté forge.*

**`hors_mandat` a été ajouté dans l'heure qui a suivi l'écriture de S11**, sur un cas réel, et l'anecdote vaut règle : trois lots de retours sont arrivés dans la boîte d'entrée pendant le mandat du 22/08 ; les ingérer est du ressort de l'IA, mais d'un autre mandat. Aucun des cinq motifs d'origine ne le disait — la seule issue était d'en choisir un faux, ou de taire la ligne, c'est-à-dire exactement ce que S11 existe pour empêcher. **Une règle qui force à mentir est une règle à corriger, pas à contourner.** C'est aussi le motif le plus facile à abuser : apposé sur une action que le mandat courant couvre, il contourne S11 au lieu de la satisfaire, et aucun oracle ne le voit — c'est déclaré en `non_juge` plutôt que passé sous silence.

### Bloc 8 — une action programmée, mandat « jusqu'à épuisement » (S11 étendue, TF-2614, TF-2610)

*Le fait* : le 12/11/2026, le porteur demande pourquoi A-47 et A-48, en attente de la fin d'un agent constructeur, ne sont pas exécutées automatiquement ; l'intitulé « Motif de non-exécution » se lisait comme un blocage ou un renvoi à lui.

*Le fait* : le 12/11/2026, sur le mandat « avancer sur toutes les actions urgentes et prioritaires traitables sans dépendance », la session s'est arrêtée après un premier lot et a classé le reste `auto_ia` sous `hors_mandat` ; le hook de restitution l'a accepté, le porteur a dû relancer.

### Bloc 8 — une action auto_ia qui attend un autre agent (S155, TF-2642)

*Le fait* : le 12/11/2026, un briefing écrit à 17:12 pour une session Codex ouverte par le dirigeant annonçait l'action « appliquer la proposition » ; Codex a fini à 17:53, la session n'a pas repris faute de surveillance, et le dirigeant a dû demander pourquoi. La file de tickets porte ce relais avec reçu, mais son routage ne prévoit pas l'échange de fond sur la communication.

### Bloc 8 — une action dit ce qu'il en coûte de ne pas la faire (S19, 22/08/2026)

*La demande humaine était SYMÉTRIQUE, et le référentiel n'en couvrait qu'une moitié.* Elle disait, mot pour mot : **« fournir des actions claires, les impacts de ces actions, les recos sur ces actions, des décisions claires, les impacts de ces décisions, les recos des décisions »**. Au bloc 3, S15 et S16 tenaient déjà le sujet, la recommandation et sa source. Au bloc 8, S11 à S14 tenaient le motif, la raison, l'exécutabilité et l'identifiant — et **aucune** n'exigeait la conséquence.

Or c'est cette colonne qui rend la liste **arbitrable** : une liste de restes sans conséquences est un inventaire, pas un outil de décision. Mesuré à l'usage la même session : les tableaux portant une colonne « si on ne fait rien » ont été acceptés, ceux qui ne la portaient pas ont été redemandés.

### Bloc 8 — asymétrie avec S16 (S19)

Une action n'offre pas toujours un choix, et l'imposer partout produirait du remplissage.

### Bloc 8 — une action se désigne aussi (S33, 01/09/2026)

*Le retour est la mesure, mot pour mot* : **« Il y a un problème de numérotation entre les décisions et les prochaines actions. Tu confonds une fois l'un et une fois l'autre. Ici le 3 était pour les prochaines actions. »** Le lecteur avait répondu « 3 » en désignant une action du bloc 8 ; la réponse a été lue comme la décision 3 du bloc 3.

**Pourquoi S30 ne pouvait pas le voir**, et c'est le même angle mort qu'elle corrigeait au bloc 3 huit jours plus tôt. S30 rend une décision SÉLECTIONNABLE — elle exige un numéro et sa distinction — mais **elle ne regarde qu'un seul bloc**. Or une restitution porte DEUX listes numérotées, et rien ne les distinguait. *Un numéro n'est un sélecteur que s'il désigne UNE chose* ; deux familles qui partagent leur numérotation en désignent deux, et le lecteur ne peut pas lever l'ambiguïté puisqu'il répond en deux caractères — c'est exactement ce que le choix fermé lui promet.

**Ce que coûte l'ambiguïté, et c'est plus cher que l'absence de numéro** : un bloc non numéroté se VOIT, et fait rédiger en prose (S30) ; deux blocs numérotés PAREIL ne se voient pas, et la mauvaise ligne est traitée en silence, avec l'air d'avoir obéi. Le défaut ne se découvre qu'au tour suivant, quand le lecteur constate qu'on a répondu à côté.

### Bloc 8 — un sélecteur nomme sa famille : retrait avant S14 (S33)

, sans quoi une action numérotée `A-10` et sans identifiant de registre satisferait S14 par la seule étiquette que S33 vient d'imposer — une règle satisfaite par une autre règle ne mesure plus rien

### Bloc 8 — un sélecteur garde son sens entre deux messages humains (SÉLECTEURS, TF-2936)

*Le fait.* Le 30/11/2026, la restitution de 19:52 portait A-1 (lire le rendu des instances de gabarit) et A-2 (corriger les 2 gabarits rouges). Le tour suivant, ouvert à 19:53 par la fin d'une tâche, a fait A-1, puis a renuméroté l'ancienne A-2 en A-1. La zone de saisie proposait encore « A1, A2 ». Le porteur, mot pour mot : « Pourquoi proposer A2 en plus de A1, alors qu'il n'y a pas de A2 ? Remonte Factory et fais A1. »

Mesure d'entrée du 01/12/2026, sur les transcriptions des deux profils du poste : 283 restitutions en suivent une autre sans message humain, et 129 d'entre elles changent le sens d'au moins un numéro. Sur leurs 222 changements, 213 ont une ressemblance sous 30 %, et 9 entre 30 et 40 %, dont environ la moitié sont la même action qui avance d'une étape.

### Bloc 8 — un renvoi nomme son sujet (S17, 22/08/2026)

*Fait mesuré sur pièce.* Une restitution renvoyait « préalable : ligne 8 (droit IAM) puis ligne 5 (merge) ». Réponse du lecteur, mot pour mot : **« Que veut dire ligne 8 (droit IAM) puis ligne 5 (merge). C'est incompréhensible. »** Les deux numéros avaient effectivement changé de sens entre deux messages, le tri par urgence ayant déplacé les lignes.

### Bloc 8 — un renvoi nomme son sujet (S17)

C'est le pendant, au niveau du **RENVOI**, de ce que S14 corrige au niveau de l'**ITEM** : S14 exige un identifiant stable *pour* l'action, mais rien n'interdisait de la **désigner** par sa position. **Un identifiant stable qui ne sert jamais à renvoyer ne sert à rien.** Un renvoi nomme donc

### Bloc 8 — le jargon porte sa glose (S20, 22/08/2026)

*Le retour est la mesure elle-même* : le lecteur a demandé DEUX FOIS l'explication du même point — « détaille 5 », puis « Explique 5 ». La première version employait « justificatif fédéré », « identité system-assigned », « UAMI », « constat H2 », « filet » sans les gloser ; la seconde, écrite sans aucun de ces termes, a été **acceptée immédiatement**.

Le raisonnement de S9 s'applique mot pour mot — *une information remontée et non comprise a le même effet qu'une information tue, avec le coût de lecture en plus* — mais **S9 ne juge que l'OUVERTURE**. Or c'est aux blocs qu'on EXÉCUTE que le coût est le plus élevé : un jargon au bloc 0 fait perdre le fil, **un jargon dans une action fait exécuter de travers, ou pas du tout**.

Une heuristique sur les sigles en majuscules aurait un taux de faux positifs rédhibitoire dans ce corpus, où la MAJUSCULE sert l'emphase — et un oracle qui crie sur « MESURE » et « AUCUNE » se fait désactiver dans la semaine.

### Bloc 8 — une impossibilité s'éprouve (S21, S65, 23/08/2026)

*La mesure tient dans la COMPARAISON de deux cas du même relevé, traités différemment le même jour.*

- **Cas honnête** — pour modifier une application d'authentification, l'appel a été **tenté et
  mesuré** : `HTTP 403 Authorization_RequestDenied`, puis vérification que le compte ne porte aucun
  rôle d'annuaire. L'attribution à l'humain était fondée, **et la trace le prouvait**.
- **Cas fautif** — pour une porte d'approbation bloquée depuis 26 heures, le blocage a été
  **affirmé** et le sujet renvoyé à l'humain… alors que la même classe de contrainte avait déjà été
  levée **deux fois le jour même**, avec l'accord du destinataire. Le motif était vrai ;
  **l'attribution était fausse.**

**S12 ne peut pas voir la différence** : elle lit un jeton de vocabulaire fermé, pas une tentative. Le destinataire a contesté **sept lignes sur neuf** de ce relevé, dont plusieurs par « pourquoi ce n'est pas déjà fait par l'IA ». Le coût d'une attribution non éprouvée n'est donc pas théorique : c'est un aller-retour, et la confiance dans la liste entière.

*Le fait* : le 01/10/2026, un secret à déposer dans un coffre a été laissé à l'humain après un seul refus, celui de l'identité de la session ; deux identités de service avaient le droit, et une pipeline du produit écrivait ce secret.

Avertissantes ; S65 mesurée à la mise en service : 64 documents sur 239 d'`output\04-plans\`, aucun depuis le 01/10, et 204 restitutions de produits sur 590, dont 12 sur les 78 d'octobre.

**Un piège payé en écrivant la règle, et il vaut d'être connu** : le motif destiné aux codes techniques (`ENOTFOUND` et sa famille) avait été mis dans la même expression que les mots français, avec le drapeau insensible à la casse. Il matchait alors le mot « ecran ». La règle rendait PASS sur une action sans aucune trace : **elle était morte en croyant vivre**, et c'est le pire état pour un contrôle — il rassure au lieu de juger. Codes et mots vivent désormais dans deux expressions séparées.

, et ce n'est pas un détail de style : c'est ce qui les rend **comptables** (« combien d'actions restent humaines par `acces` ? ») et ce qui les empêche d'être déclenchés par hasard par de la prose française — « décision », « accès », « présence », « dépense » portent leur accent et ne matchent aucun jeton

### Bloc 8 — portée volontairement étroite de S21

Ce sont les deux motifs qui affirment un **fait du monde**, donc les deux qui se mesurent.

, et exiger d'« essayer » une décision n'aurait aucun sens

### Bloc 8 — action sur l'écran d'une plateforme tierce (S52, S53, TF-1362, TF-1361)

Une interface tierce change sans prévenir, et un parcours écrit de mémoire se trompe d'une façon que rien ne voit : le 22/09/2026, un bouton « Prévisualiser » a été prescrit là où l'écran offre « Aperçu », et trois gestes d'accès supprimés par la plateforme le 09/09 ont été demandés quand même. S13 exigeait un libellé d'écran ; un libellé écrit de mémoire en est un.

L'aide d'une plateforme peut avoir un temps de retard ou une autre langue que l'écran : le 24/09/2026, « Administration → Règles → Compte » traduisait l'aide anglaise quand l'aide française du jour disait « Admin > Règlement > Compte » ; le 26/09, l'aide donnait « Outils » → « Règles » quand l'écran capturé le même jour montrait « Outils » → « Dépannage » → « Gestionnaire de règles ».

Le 29/09/2026, l'outil de lecture web résumée a rendu « limite de dépense mensuelle » là où le texte brut de la page dit « limite de dépense quotidienne de 20 € » : un mot changé inventait une règle de plateforme, et S52 ne l'aurait pas vu.

Avertissante à son entrée ; taux d'accusation mesuré à la mise en service : 8 fichiers sur 327 (2,4 %) des restitutions et études du pilot, S52 volet langue : 0 ;

Sur les restitutions du pilot, la moitié des lignes qui nomment une plateforme n'en visent aucune interface — une décision dont le motif dit « publier sur GitHub vous revient », une commande git : nommer ne suffit pas.

### Bloc 8 — plateforme tierce : ce qui se demande avant le dépôt (TF-1363, TF-1361)

— « il suppose une session ouverte dans le compte » a été lu « fermez la page »

### Bloc 9 — traces, critique d'implémentation (S36, TF-0775, TF-1653, TF-1981)

(TF-1653, 14/10/2026 : le 13/10, un prompt recopié au bloc 4 a été déplacé hors du bloc pour passer la règle)

*Le fait* : le 26/10/2026, une page livrée laissait la critique forge-design en A-1 `auto_ia` `hors_mandat` ; le mot suffisait à S36, `--prejuger` rendait la restitution affichable, et la critique jouée ensuite a trouvé 4 bloquants et 19 majeurs.

### Bloc 9 — un fichier servi écrit dans le tour porte la critique d'implémentation (CRITIQUE, TF-1913)

*Le fait* : le 18/10/2026, la refonte d'une page de produit a été proposée à la mise en ligne avec l'option « faire juger le rendu par la critique d'implémentation, puis envoyer » ; réponse humaine, mot pour mot : « Pourquoi la critique n'est pas déjà faite. Je ne dois pas avoir à la valider manuellement. Elle doit être faite automatiquement. » Jouée ensuite, la critique a trouvé 4 défauts réels que les captures et 147 contrôles du site ne voyaient pas : texte rogné par un masque (554 constats), contrôles désalignés d'une carte à l'autre (134), jours passés à 2,29:1, bouton sans intitulé. *Mesure à la mise en service* (source : les 287 transcriptions du poste, 1 139 tours du 05/09 au 26/10/2026, rejouées en lecture seule) : 784 tours écrivent, 30 écrivent un fichier servi, 18 sont accusés (2,3 % des tours qui écrivent) et 12 portent une critique jouée après leur dernière écriture ; aucun des 121 tours du pilot qui ont écrit n'écrit un fichier servi, et parmi les 73 `.html`, `.css` et `.js` suivis du pilot, 59 sont exclus et 14 sont des pages livrables (études, composition, veille). Les 18 accusations, relues par leur chemin, en comptent 4 discutables : trois instantanés « avant » écrits pour comparer, et un script collé dans la console du navigateur.

### Bloc 9 — un chemin de livrable cité tient en 116 caractères (S42, TF-1500)

2 mesures du 01/10/2026 ont fixé ce plafond. Le sidecar `.oracles\` + `.oracles-historique.jsonl` ajoute 34 caractères et non 26 : 7 sidecars suivis du pilot dépassaient 150, jusqu'à 154. Et la règle ne lisait pas `forge\` : 17 des 107 synthèses suivies des produits du poste dépassaient déjà l'ancien plafond. *Le fait* : le 30/09/2026, `git worktree add` dans le répertoire de session de l'agent, long de 138 caractères, a échoué 2 fois sur une synthèse de produit de 154 caractères. À 116 caractères, ce cas tient (138 + 116 = 254, sous 259). Un espace de travail plus profond ne se rattrape pas par le nom : il se crée sur un chemin court, ou avec `core.longpaths` déclaré. Mesurée avant mise en service, la règle accuse 24 synthèses de plus sur les 215 d'`output\04-plans\`, et 54 restitutions de produits sur 144 au lieu de 7.

### Bloc 9 — chez un produit, le tour dit ce qu'il remonte à la factory (S48, 17/09/2026)

*Le fait est une mesure, deux fois.* Le 30/08, le canal par lequel un produit remonte ses retours n'avait ni déclencheur ni transport : 7 sources sur 15 n'avaient émis qu'un seul jour, et le silence médian était de 8 jours. La décision posée alors est restée sans exécution. Le 17/09, le silence médian est de 11 jours, et 21 sources se taisent depuis plus de 7 jours.

— la mesure du 30/08 a montré que le CONTENU d'un retour reste un jugement de l'agent, et que seuls l'obligation et le transport s'automatisent

; 301 restitutions sur 305 en 30 jours ne la portaient pas, parce que ni ce gabarit ni le préjugement ne la nommaient

### Bloc 9 — un tour qui corrige une erreur de la session a quelque chose à remonter (S48, TF-1643)

*Le fait* : le 12/10/2026, dans une seule session, 3 tours ont corrigé une erreur de la session puis déclaré n'avoir rien à remonter, et la troisième erreur n'est remontée que sur question du porteur.

: mesuré à l'entrée sur les 277 restitutions de produits qui déclaraient « rien à remonter » depuis le 17/09, il en accuse 7, relues une à une : toutes des corrections de la session

### Bloc 9 — « reste au produit » suppose un run ouvert (S48, TF-1982)

*Le fait* : le 26/10/2026, une correction a été renvoyée au lot de clôture d'un run qui n'existait pas, et S48 a accepté la ligne.

### Bloc 9 — une correction d'infrastructure est une correction (S48, TF-1987)

*Le fait* : le 24/10/2026, un tour qui recréait un conteneur avec un volume (612 photos perdues à 7 % après 3 h lors d'un redémarrage de Docker) s'est clos sur « rien à remonter ».

### Bloc 9 — S48 jugée au hook : pourquoi elle rendait sans objet (TF-1644)

Le hook de fin de tour écrit le message dans un fichier temporaire avant de le juger : S48, qui reconnaît un produit en remontant depuis ce fichier, y rendait sans objet à chaque tour de chaque produit.

### Bloc 9 — S48 bloquante depuis le 14/10/2026, avertissante depuis le 26/10/2026 (TF-1644)

*Le fait* : le 12/10/2026, une ligne « Remontée à la factory : rien de neuf à remonter dans ce tour » ne tranchait pas ; ni la session ni le porteur n'ont vu l'échec, et le porteur a dû poser la question. La règle devient bloquante parce qu'un avertissement s'affiche à l'humain et jamais à l'agent : seul le refus fait réécrire la ligne.

: du 19 au 26/10/2026, elle a refusé 10 restitutions réelles où S1 ne tombait pas, chacune relancée en entier pour une ligne. Mesurée à l'entrée sur les restitutions des produits du poste, elle accuse 20 restitutions sur 364 depuis le 17/09 (12 muettes, 8 qui ne tranchent pas), et 7 sur 147 depuis le 01/10

### Bloc 9 — une friction du tour se consigne au ledger (FRICTIONS, TF-2141)

*Mesure d'entrée du 05/11/2026* (585 transcriptions des deux profils du poste, 657 restitutions de produits portant la ligne, du 01/10 au 05/11, rejouées sur la transcription telle qu'elle était à chaque message ; 25 restitutions de produits absents du disque exclues) : 411 disent « rien à remonter », 78 « reste au produit », 5 « rien de neuf » ; la forme ajoutée refuse 3 passages sur 2 tours (1 « reste au produit » après « encore une fois », 1 « rien de neuf » deux fois de suite après « Pourquoi est-ce que tu ne l'as pas vu directement ? »), relus un à un, 3 justes. Deux tours ne suffisent pas à armer le blocage, que la décision D-172 (b) conditionne à 90 % de refus justes : le contrôle reste avertissant.

; le second était, à la mesure, un brouillon corrigé dans le tour 12 fois sur 15

*Le fait* : la classe `remontee-declaree-nulle-apres-correction` a récidivé 5 fois en 23 jours sur 4 produits. Chaque correctif de formulation de S48 a été contourné par une autre formulation, et deux jours de suite c'est le porteur qui a déclenché la remontée. *Mesure d'entrée* (157 transcriptions de 15 produits, deux profils, du 01/10 au 04/11/2026) : 804 passages du hook, 347 lignes « rien à remonter », 28 tours accusés et relus un à un, 25 à raison et 3 à tort, soit 89,3 %. La décision exige 90 % pour bloquer : FRICTIONS est **avertissante**, et `--prejuger` la rend à la session avant l'affichage.

### Dernière ligne — la réponse recommandée (S175, TF-2977)

*À quoi elle sert.* Après chaque réponse, Claude Code propose en gris dans la zone de saisie la réponse que l'utilisateur taperait sans doute ; Tab l'accepte, dans le terminal comme dans VS Code. Le modèle de la session l'écrit sous une consigne fixe, lue dans le `claude.exe` de l'extension 2.1.332 : deviner ce que l'utilisateur taperait, en 2 à 12 mots, et reprendre l'option qu'il choisirait quand Claude en propose. Aucun réglage ni hook n'en fixe le texte, d'après la documentation de Claude Code (pages interactive-mode, vs-code et hooks, lues le 30/11/2026). Une dernière ligne qui donne la réponse toute faite est ce que ce modèle reprend le plus sûrement ; il peut encore se taire, après une erreur ou sur un sujet sensible.

*Le fait.* Le 30/11/2026, le porteur, mot pour mot : « Est-ce que tu peux les préremplir systématiquement avec la liste des décisions recommandées ainsi que les actions préconisées afin que l'utilisateur gagner du temps sur le prochain tour ? », puis « ajoute la ligne. Ne provoque par d'erreurs si un utilisateur passe par un autre outil que VS Code et que cette ligne ne peut pas être affichée. »

*Le fait* : le 30/11/2026, S175 a exigé « Réponse recommandée : A23 » pour une action en `dependance_externe`.

### Ce qui bloque (T2, T4)

*Le fait* : sur 10 produits clos ou publiés, 2 portaient leurs 4 livrables de forge.

*Le fait* : du 19 au 26/10/2026, le journal des hooks compte 85 refus réels au premier passage ; 66 portaient S1, S48 en a refusé 10 où S1 ne tombait pas, et S3 aucun.

### Règles de forme transverses — 5. un secret se désigne par son empreinte (TF-0986)

Écrire « secret, au coffre » ne permet de répondre à aucune des trois questions d'exploitation les plus courantes : les deux environnements partagent-ils cette clé, celle en place est-elle celle qui a été mise en circulation, une rotation a-t-elle pris effet. *La prudence tenait la moitié de la règle et laissait tomber la moitié UTILE.*

Deux corollaires font la valeur de la forme : la longueur détecte une clé tronquée par un copier-coller, et l'empreinte compare deux environnements sans rien divulguer. Le jour où la règle a été écrite, elle a montré que deux clés supposées identiques commençaient par `26f12…` et `54f1c…` — donc qu'une rotation faite d'un côté ne couvrait pas l'autre, ce que personne ne pouvait savoir.

### Règles de forme transverses — 6. un mot d'exclusivité (S44, TF-0988, TF-1489)

*Le fait* : « crée un nouveau fichier uniquement avec ces 66 colonnes en cible » a produit une page portant bien 66 lignes de champs, mais CONSERVANT un tableau de 276 colonnes écartées, une carte de chiffres et une légende — 342 colonnes affichées, soit exactement ce que la demande excluait ; le bloc 6 déclarait trois écarts et pas celui-là, et l'oracle rendait PASS sur 41 règles.

### Règles de forme transverses — 6. le mot d'exclusivité se cherche dans la demande citée (TF-1489)

: le 28/09, deux restitutions ont été refusées pour ce seul mot

### Règles de forme transverses — 7. un refus prouve qu'une porte est fermée (S25, TF-1189)

*Le fait* : quatre appels tous émis vers l'espace de travail, tous refusés en `401`, puis la phrase « il n'existe aucun autre chemin » ; le scope personnel rendait `200`, le rapport était partagé. Le constat faux est entré dans **deux synthèses jugées PASS** et a porté le verdict de bascule d'une qualification, jusqu'à ce que le commanditaire le démente d'une question. La formule coûtait trois mots, la mesure coûtait un appel, et le contrôle ne distinguait pas les deux.

### Règles de forme transverses — 9. un paragraphe de prose sur une seule ligne source (S54, TF-1494)

*La raison* : le chat de l'extension VS Code rend chaque saut de ligne de la source, si bien qu'un paragraphe coupé vers 100 caractères s'y affiche en colonne étroite au lieu d'occuper la largeur. *Le fait* : le 29/09/2026, un lecteur a renvoyé une restitution, capture à l'appui, parce que les textes de ses blocs 0 et 1 « s'affiche[nt] encore en colonne, sans prendre toute la ligne ». Les coupures de la capture tombaient exactement sur celles de la source.

Mesurée avant mise en service sur les 215 synthèses d'`output\04-plans\`, elle en accuse 91 (42,3 %), dont 41 des 49 restitutions à bloc 0 titré (83,7 %) : elle entre avertissante.

### Règles de forme transverses — 11. un dénombrement d'impact (TF-1648)

*Le fait* : le 13/10/2026, chez un produit, un relevé limité aux runs en échec d'un projet sur 3 a été restitué comme « 2 projets touchés » ; le relevé complet, 1 220 runs sur 3 projets, en comptait 4, dont 2 sauvés par la bascule de l'outil d'analyse. La restitution était PASS ; c'est l'humain qui a relevé l'écart, et une décision avait été posée sur le périmètre faux.

: un motif « N projets touchés sans périmètre » joué sur 734 documents (485 restitutions de produits et les synthèses d'`output\04-plans\`) ne trouve que 3 phrases, et la phrase fautive du 13/10 (« les deux pipelines qui ont échoué appartiennent à des projets… ») n'a pas cette forme : un contrôle par motif aurait manqué le cas qui l'a fait naître.

### Règles de forme transverses — 12. une préconisation sur un défaut de parc (TF-1650)

*Le fait* : le 13/10/2026, 6 pipelines portaient 6 copies du même réglage de l'outil d'analyse, et 2 versions de fiche n'ont proposé que 6 correctifs locaux alors qu'un gabarit partagé existait déjà ; le porteur a refusé la fiche, et 2 décisions ont été refaites.

### Règles de forme transverses — 13. un sigle se résout par sa source (TF-1651)

*Le fait* : le 13/10/2026, un préfixe de pipeline a été lu comme le sigle d'une plateforme du parc, alors que le dépôt réel appartenait à un autre produit ; 2 versions de fiche ont affirmé « aucun run de l'outil d'analyse » pour ce produit, qui en comptait 201. C'est E-10 d'`references\ECRITURE.md` vu de l'autre côté : un sigle porte son sens à son premier emploi, et ce sens se relève, il ne se devine pas.

### Ce que la restitution ne fait jamais

(étude personas du 13/08 : effet nul à négatif sur l'exactitude)

### Point d'étape (TF-0979, TF-1182, S50, TF-1579, S67)

**Le format le plus utile n'existait pas, et c'est ce vide qui rendait l'exemption attirante.** Le fait du 08/09/2026 : un déploiement lancé et en cours, dont le résultat conditionne le verdict du bloc 2, et rien à faire que d'attendre. Une restitution complète y est prématurée — son verdict serait partiel et son bloc 8 porterait une action « attendre ». Un accusé de réception y est faux — le tour a travaillé. La forme dégradée ci-dessus ne s'ouvre qu'aux sorties MACHINE. L'agent choisissait donc entre deux formes fausses, ce qui explique, sans l'excuser, le recours à l'exemption décrit au §Portée.

Pendant neuf jours la forme a vécu au gabarit sans une seule occurrence dans `oracles\oracle-synthese.mjs` : un point d'étape écrit à la lettre rendait S1 FAIL (« bloc 2 absent ») et S3 FAIL, les deux BLOQUANTES, et la seule issue était de le déguiser en verdict — c'est-à-dire d'écrire le verdict partiel que la forme existe pour éviter. *Une forme que le gabarit prescrit et que son juge refuse n'est pas une forme : c'est un piège, et il apprend à contourner.*

Taux d'accusation mesuré avant mise en service sur les 148 synthèses d'`output\04-plans\` : **0 %** pour S50 comme pour S3 — cinq y déclarent la forme, quatre portent malgré tout un verdict chiffré, et c'est cette mesure qui a fait admettre DEUX issues au bloc 2 plutôt qu'une seule.

*Le fait* : le point d'étape du 25/09/2026 promettait un avis à la première impression des campagnes. La session s'est close à 07:39 ; relue le 26/09, la veille avait tourné 8 relevés sur 18, tous à 0, puis s'était arrêtée sans avis, et le registre la disait toujours en cours. Avertissante ; mesurée à la mise en service : 0 accusation sur les 239 documents d'`output\04-plans\` et sur 590 restitutions des produits, après avoir borné la règle aux promesses portées par une mesure en cours (2 fausses accusations sans cette borne).

### Deux formes que le bloc 3 admet (TF-0568, TF-0572, TF-0573)

Avant le 24/08 une seule passait, la puce unique, soit un pavé de douze lignes au rendu ; les trois autres échouaient sur un chapeau vide ou tronqué. Mesuré : 1 forme sur 5 acceptée avant, 4 sur 5 après, la cinquième restant refusée à bon droit (chapeau de quatre mots). *Une règle qui n'admet qu'une mise en page ne juge plus le fond, elle impose une typographie* — et elle punit exactement le lecteur qui demande une présentation lisible.

### L'anatomie d'une décision (30/08/2026, v2.13.0)

*Le retour qui fait naître cette clause est le second du même jour, et il dit que la première version ne suffisait pas* : **« le prompt ne respecte toujours pas le format pour le chapitre 3 des décisions »**. La clause précédente prescrivait le tableau et laissait libre tout ce qui l'entoure — si bien que deux rendus pouvaient tous deux la respecter en ne se ressemblant pas. Prescrire la moitié d'une forme ne stabilise rien.

**Ce squelette n'est pas déduit : il est relevé à la source**, dans le journal de session d'un produit, sur le rendu que le destinataire a mis en regard trois fois. Les deux premières tentatives de l'écrire l'avaient approché de mémoire, et c'est ce qui a fait durer le sujet.

, et c'est le point qui manquait aux deux versions précédentes de cette section

Au rendu, chaque décision devient une carte encadrée avec son tableau détaché — ce qui la sépare visuellement de la suivante sans qu'aucun titre ne soit nécessaire. Une puce ne produit pas cet effet : elle aligne les décisions dans une même liste, où l'œil ne sait plus où l'une finit.

**Ce que cette forme a coûté avant d'être écrite, et il faut le savoir** : `oracle-synthese` en était AVEUGLE. Aucune ligne à chevron n'ouvrait une décision, si bien que le rendu de référence — deux décisions numérotées D-5 et D-6 — était jugé « **1 décision SANS NUMÉRO** ». Le format demandé était donc refusé par le contrôle censé le faire respecter, et tout agent cherchant le vert dérivait mécaniquement vers la puce. Corrigé le 30/08, avec une fixture qui joue la forme citée et vérifie que six règles la lisent.

— elle la refusait, et c'est un défaut qui a été payé pour être vu

*Le fait* : le 21/09/2026, chez un produit, un ordre de déploiement a été tranché sur son coût, et l'option retenue déployait sans authentification. Aucune des 2 options ne citait la stratégie de la souscription qui l'interdit, pourtant écrite en qualification depuis le 23/07 ; le 29/09, la livraison de production a été refusée par cette stratégie. Avant de poser les options d'un déploiement, relis donc

### La forme par défaut du bloc 3 est le tableau d'options (30/08/2026)

*Le retour qui fait naître cette clause est, une fois de plus, la mesure elle-même.* Le 30/08, le destinataire compare deux restitutions rendues à deux jours d'écart sur deux dépôts de l'écosystème : l'une pose ses options en **tableau** — une ligne par option, trois colonnes `Option` / `Coût` / `Exclusions` —, l'autre les pose en **puces filles**. Sa question, mot pour mot : *« le nouveau prompt de résultat a ce format là, pourquoi n'est-il pas appliqué sur ce projet ? »* Les deux étaient conformes, et c'est précisément le problème : **le lecteur a lu une différence de forme comme une différence de version.**

**Pourquoi il vaut quand même d'être écrit.** S18 dit le coût, et il est du même ordre : *à chaque changement, le lecteur RÉAPPREND la mise en page avant de pouvoir lire, et il perd la comparaison avec le message précédent.* S18 ne tenait cette cohérence qu'à l'INTÉRIEUR d'un document, et entre deux sessions il n'y avait rien du tout — chacune choisissait, et le parc rendait quatre formes du même bloc. Un défaut écrit ne garantit pas l'uniformité ; il la rend au moins **dérivable d'une source** au lieu du goût de la session.

Onze décisions issues d'une même enquête ne peuvent pas répéter onze fois leur contexte : le dossier devient illisible par sa longueur. Les supposer connues produit l'inverse — « aucune mise en contexte ». Le bloc 3 admet donc

Un dossier remis le 24/08 nommait ses objets par des codes créés dans la même session — V1 à V4 pour quatre contrôles, A1, B2, E2 pour les décisions. Réponse du destinataire, mot pour mot : « Rien compris à V1, V3, V4, de quoi parle-t-on ? »

Ni S15 ni S20 ne le voyaient. S15 interdit l'identifiant nu comme SUJET d'une décision, et vise ce que le lecteur ne peut pas connaître — un identifiant de registre écrit ailleurs et avant ; un code introduit dans le même message passe son test dès qu'une phrase de sujet l'accompagne. S20 glose depuis un référentiel fermé alimenté par les termes du métier : un code né du jour n'y est pas.

### Bloc 3 — pourquoi un défaut plutôt qu'une règle (TF-0568)

Une règle binaire refuserait les trois autres formes, et c'est exactement ce que TF-0568 a corrigé le 24/08 : un bloc 3 qui n'admet qu'une typographie ne juge plus le fond.

### Portée — où cette consigne s'applique (TF-0571, 24/08/2026)

La v1 de ce document le disait d'elle-même — « elle n'était citée par aucun run […] une convention qu'aucun run ne charge ne s'applique pas : elle décore » — et la v2 l'a corrigé POUR LES RUNS DU PILOT. Elle ne disait rien des sessions qui vivent chez le produit.

**Le fait qui ouvre cette section.** Une session de travail a passé cinq heures et onze décisions dans un dépôt produit, en rendant une dizaine de messages de fin de traitement à l'humain : aucun ne portait la structure en huit blocs, aucun ne portait de bloc 0, aucun n'a été ni jugé ni refusé. Il n'y avait ni doctrine chargée ni oracle armé. Le défaut n'a été découvert que par la contestation humaine, cinq heures plus tard.

**Mesure du 24/08 sur le parc, plus large que le retour** : sur les dix produits rangés sous le dossier client, CINQ portent un `forge\` — donc ont été instanciés — UN SEUL porte le hook de la factory, et ZÉRO portait le texte de cette consigne. La doctrine voyageait au mieux comme **un juge sans son code** : le hook refuse, et l'agent doit deviner les huit blocs.

Cette page a dit jusqu'au 01/09 que les pièces étaient « contrôlées par R-47 à chaque ingestion de lot », et c'était vrai jusqu'au 30/08 seulement : la redescente dépendait alors du trafic SORTANT de chaque produit — un produit qui consomme la doctrine sans jamais renvoyer de lot n'était jamais contrôlé, ce que le destinataire a décrit d'un mot, « assez aléatoire ».

**Ce que cette correction a coûté avant d'être écrite, et il vaut d'être su (01/09)** : la phrase périmée a été LUE et reprise pour argent comptant dans une restitution, qui a posé au destinataire une décision entière — « comment le texte à jour arrive-t-il chez les produits ? » — sur un mécanisme livré depuis deux jours. Trois produits relevés en version 2.10.0 le même jour ne prouvaient pas l'absence de mécanisme : ils prouvaient qu'aucune session n'y avait été ouverte depuis. *Une page de doctrine qui décrit un mécanisme remplacé fait poser des questions déjà répondues* — c'est le même défaut que le RAPPEL périmé du hook, à un jour d'intervalle, et la même parade : le texte, son juge et ce que l'agent lit se mettent à jour ensemble.

### Portée — comment elle arrive (TF-0571, 24/08/2026)

Le texte y est entré le 24/08 — il n'y était pas, c'est pourquoi il ne voyageait pas.

### Portée — un dépôt sans forge est hors doctrine

, pas après onze décisions

### Quels messages sont jugés, et les exemptions (TF-0904, TF-0978, TF-0990, TF-1182, TF-1649)

Cette page régit « tout message de fin de traitement ». Le hook, lui, ne jugeait qu'un sous-ensemble défini par le nombre d'outils appelés — **au moins une écriture, ou au moins quatre commandes**. *Le nombre d'outils mesure l'EFFORT, jamais la NATURE de ce qui est rendu*, et c'est la nature qui décide si un lecteur va agir sur le message. Le 07/09, un verdict de 450 mots rendu après UNE commande et ZÉRO écriture est donc sorti sans bloc 0, sans preuve, sans fichier — et sans qu'aucun mécanisme le refuse. Retour humain : « pourquoi le prompt ne suit pas la norme ? ».

*Le fait qui écrit cette phrase* : un tour portant trois commits, une purge de rétention avec neuf tests neufs, un défaut bloquant trouvé et corrigé, deux branches promues et un `apply` IRRÉVERSIBLE a été restitué en 140 mots de prose — aucun bloc, aucun fichier, aucun jugement — sous le couvert de l'exemption « réponse courte ». *L'incitation est perverse et CROÎT AVEC LA CHARGE* : plus le tour est lourd, plus la restitution complète coûte à écrire, et plus l'exemption est tentante. Ce n'est donc pas une règle à ajouter, c'est une PRÉCÉDENCE à rendre explicite — `jugeable` la tient déjà dans cet ordre, et le texte le disait dans une phrase d'ouverture que le tableau, seul élément à structure fermée de la section, faisait oublier.

Une notification de tâche de fond n'est pas un message humain : le segment ne se referme pas, et les trois lignes qui répercutent l'émission d'un agent se font juger avec les vingt écritures et la synthèse déposée une heure plus tôt — donc comparées à elle, donc refusées parce qu'elles ne la reprennent pas en entier. Mesuré le 17/09 : quatre re-affichages complets d'une synthèse de 120 lignes en 45 minutes, pour quatre relais.

*Le fait* : le 13/10, chez un produit, 2 messages d'attente rendus pendant qu'un relevé tournait en arrière-plan ont été refusés sur S1, S3, S4 et S6, soit 2 doublons pour 2 phrases. Le tour avait écrit, donc il était jugé, alors que sa restitution ne pouvait pas encore exister.

Le référentiel l'annonçait depuis la v2.18.0 et son juge ne l'implémentait pas : un accusé de trois phrases rendu sur une notification de tâche échue — dépôt inchangé, aucun contrôle rejoué, aucun verdict déplacé — a été REFUSÉ sur quatre constats bloquants, et la restitution complète écrite à la place faisait quatre-vingt-dix lignes pour dire qu'il ne s'était rien passé. *Une exemption écrite dans le référentiel et absente de son juge n'existe pas : c'est le juge qui fait la règle, et le texte devient trompeur pour qui le lit.* La forme est donc NORMALISÉE

C'est le trou que la v2.21.0 laissait ouvert, et il se ferme par la même écriture qui ouvre l'exemption.

Un hook `Stop` juge APRÈS l'affichage : tout refus laisse la version rejetée à l'écran et fait relire le message (v2.5.0). Mieux vaut manquer une prose de 140 mots que refuser une phrase de politesse — un gate qui accuse à tort s'apprend à contourner (motif que R-33 bis donne pour le verdict websec).

### Contrôle — est jugé : nombre de commandes de lecture (TF-0978)

: le seuil de quatre commandes faisait d'une question qui lit cinq fichiers un tour de travail

### Contrôle — trois bornes de domaine (22/08/2026)

. S19 refusait un tableau dont la dernière colonne s'appelait pourtant « si elle n'est pas faite » : 5 actions sur 5, et elle exigeait de recopier la locution dans chacune des cinq cellules. **Deux règles du même jour se contredisaient** — S18 prescrit le tableau, S19 le rendait impossible à satisfaire proprement. Une règle qui force à recopier cinq fois la même locution pousse au bruit, pas à la clarté

Elle balayait le document entier et mordait sur deux formes que ce gabarit PRESCRIT ailleurs : le bloc 6, dont la forme « vous avez demandé → j'ai fait → pourquoi » est littéralement imposée et dont la preuve est le POURQUOI, jamais un verdict d'oracle ; et le bloc 7, où « un travail fait deux fois » n'affirme rien. Les blocs 5, 6 et 7 parlent PAR CONSTRUCTION de ce qui n'a pas été fait, de ce qui a divergé et de ce qui pourrait casser : y chercher un ✓ sans preuve est une erreur de domaine.

### Contrôle — description du banc de l'oracle (TF-0681)

(compte tenu sur le disque du banc, pas recopié à la main — TF-0681 ; la fixture rouge échoue sur plusieurs dizaines de règles distinctes, et les règles nées après S29 portent chacune en plus leur propre paire, rouge ET verte)

### Contrôle — calibration mesurée d'une règle neuve (08/09/2026)

Les quatre règles du 08/09 ont été jouées sur les **95 synthèses** de `output\04-plans\`, toutes antérieures à leur écriture : S38 en accuse 3, S39 cinq, S40 aucune, S41 quatre. *Le premier jet de S38 en accusait 22*, et c'est la mesure qui l'a dit : le nom du dépôt frère `forge-tests` contient le mot « tests », donc « verser chez forge-tests la candidature d'un contrôle » — un dépôt chez un frère, où `hors_mandat` est le motif JUSTE — était lu comme un test esquivé. Même classe que le `\bPASS\b` qui matchait « passé » : **une frontière de mot ne sépare pas un nom composé de son composant**. La règle retire donc les noms de forge avant de mesurer et exige un VERBE D'EXÉCUTION — la règle 40 dit qu'un test proposé s'EXÉCUTE, elle ne dit rien d'un test qu'on mentionne. *Une règle qui accuse une synthèse sur quatre s'apprend à contourner (motif que R-33 bis donne pour le verdict websec) : le taux fait partie de la livraison, au même titre que la fixture rouge.* **S52 et S53 (27/09/2026)**, jouées sur les **195 restitutions à bloc 8** du pilot : 16 accusées chacune, 17 actions, toutes réellement sur une interface — 0 fausse accusation. Deux gestes réels échappent à la détection et c'est la limite assumée : un « ne supprimez pas » visant la page des branches, et un collage dans une session ouverte par son adresse, faute de marqueur d'écran. La reconnaissance d'une DEMANDE DE PROCÉDURE, qui rendait S53 bloquante au hook jusqu'à la v2.49.0 (contrôle PROCÉDURE, avertissant depuis la v2.50.0), reconnaît les cinq demandes réelles du 22/09 et aucun des quatre autres messages de la soirée ; rejouée sur les 130 messages humains distincts des sessions du poste, son premier jet en reconnaissait un à tort par le mot « descriptif », retiré depuis : 0 sur 130.

### Contrôle — préjuger, puis afficher (TF-1647, TF-1666)

*Le fait* : le 12/10/2026, chez un produit, 3 doublons dans une session ; rejouées sur fichier, ses 11 restitutions retrouvent exactement les 2 refus rejouables et aucune règle bloquante sur les 9 autres. Le 13/10, la consigne chargée en mémoire de session n'a pas empêché un doublon de plus : une consigne lue n'est pas un geste tenu.

### Contrôle — où, et sous quel nom (TF-1510)

(TF-1720 : le 14/10/2026, une restitution conforme a été refusée parce que l'écran avait été comparé à `docs\projet\COMPOSANTS-OPS.md`)

*Le fait* : le 28/09/2026, une synthèse de produit nommée sur le modèle du pilot a été refusée par R-25, puis renommée « Note Synthese Run » à la main.

### Contrôle — l'affiché est ce fichier (TF-0891)

*La longueur n'est jamais un motif de condensation* : le 07/09, un fichier PASS S1-S37 a été paraphrasé et le destinataire a demandé pourquoi le format n'était pas tenu — le fichier jugé n'avait protégé personne.

### Bloc 3 — textes remplacés par la version 2.76.0 : le rappel d'une ligne d'une décision encore demandée (TF-2993, TF-2838)

*Le fait* : le 28/10/2026, D-32 rappelée en une ligne dans 3 restitutions (19:12, 19:25, 20:25), options en 4 à 6 mots sans effet ; le porteur : « si on me donne des choix sans me rappeler ceux-ci, je n'ai pas le contexte suffisant pour pouvoir décider ». Le 01/12/2026, 7 décisions rappelées ainsi dans 4 restitutions de suite ; le porteur : « On me demande des décisions et je n'ai pas le détail des décisions qui s'est affiché il y a bien longtemps (...) Donc affiche le détail des décisions, avec les liens vers les fichiers pour que je puisse décider. »

*Texte de la version 2.75.0 (TF-1429, TF-1851), remplacé* :

**Une décision DÉJÀ POSÉE et restée sans réponse se RAPPELLE, elle ne se repose pas** (TF-1429, 28/09/2026) — dans un point d'étape et pour une décision d'une session antérieure ; au message final d'une demande, elle se REPOSE en entier (TF-2672, paragraphe suivant). Une ligne par décision, sans option ni question : « **D-N** : <son sujet, en trois mots au moins>, posée le JJ/MM à HH:MM, inchangée. » S4 la compte comme rappelée, pas comme redemandée, et le lecteur retrouve la décision à l'heure dite. Une ligne qui porte des options REPOSE la décision et se juge comme telle ; une décision NOUVELLE garde son choix fermé, même posée à côté d'un rappel. **Sauf si l'humain en demande le détail** (TF-1851, v2.44.0) : quand le dernier message humain demande le détail d'une D-N (« 51 détaille », « détaille D-51 », « détaille la 51 »…), le rappel d'une ligne ne répond pas. La restitution repose cette décision en entier, sa tête avec son point d'interrogation (le texte exact), ses options (a), (b), (c) et sa recommandation, ou la remplace par des décisions détaillées, une par point, qui la citent. *Juge* : le contrôle DÉTAIL de `oracles\hook-restitution.mjs`, seul à connaître le dernier message humain, bloquant jusqu'à la v2.49.0 et avertissant depuis la v2.50.0 (T2) ; une décision reposée sans ses options reste refusée par S4 ; `--prejuger` le joue aussi dès qu'il retrouve le transcript. Il ne se déclenche que pour une D-N que la conversation connaît (dans la réponse, le message précédent ou la synthèse déposée) : « étape 3 détaille » ou « TF-1851 détaille » ne désignent pas une décision. *Non jugé* : que le détail soit bon, « détaille » sans numéro, un tour que la portée du hook ne juge pas.

*Texte de la version 2.75.0 (TF-2672), remplacé* :

**Le message final d'une demande repose en entier chaque décision ouverte posée pendant la session** (TF-2672, v2.70.0, 16/11/2026). Au dernier message d'une demande, chaque décision restée ouverte et posée pendant la session se repose au format B complet : sa tête avec son point d'interrogation, ses options (a), (b), (c), sa recommandation. Une décision est ouverte quand un message de la session la pose et qu'aucun message humain ultérieur ne la nomme (« 1a », « décision D-1 », « détaille 1 »). Le rappel d'une ligne (TF-1429) reste admis dans un point d'étape (mention « point d'étape » au bloc 1) et pour une décision d'une session antérieure, pourvu qu'il cite la question exacte et le fichier qui porte ses options. Une décision reposée en entier n'est pas une décision nouvelle : S4 la juge sur ses options, et la réservation ne la compte pas pour nouvelle puisque la session l'a déjà posée à l'écran. *Juge* : le contrôle RÉAFFICHAGE de `oracles\hook-restitution.mjs` (hook de fin de tour et `--prejuger`), avertissant : il signale chaque décision ouverte que le message final rappelle en une ligne, cite sans ses options ou omet. *Non jugé* : une décision que le porteur a tranchée par un message qui ne la nomme pas, une décision d'une autre session, que le texte reposé soit celui de la première pose.

### Phrases sorties du gabarit par la version 2.76.0 pour tenir sa taille (TF-1947, aucune règle changée)

Bloc 3, réservation d'une D-N (TF-1849, TF-1872, TF-1911) :

- « *Au pilot* : jusqu'à la v2.46.0 il n'existait aucun registre des D-N et le contrôle se taisait ; depuis la v2.47.0 le pilot a le sien et la même règle s'y applique (paragraphe suivant). »
- « , amorcé le 18/10/2026 avec D-13 à D-33 relevées dans les synthèses d'`output\04-plans\` (D-1 à D-12 ne sont pas reprises : la numérotation a redémarré à D-1 le 15, le 16 et le 17/10) »
- « « Un registre commun par produit et par poste. La réservation s'écrit sous verrou dans un fichier partagé par tous les arbres de travail du même dépôt sur ce poste (rangé dans le dossier git commun, jamais versionné), et le contrôle de fin de tour refuse un numéro déjà pris là ; ne couvre pas deux postes différents. » »

### Passages sortis du gabarit par la version 2.76.0 pour tenir sa taille (TF-1947, aucune règle changée)

- Bloc 0, ligne « Livré : » (S87) — exemple : « , par exemple `Livré : [Produit - Guide - Lot 0](output/04-cadrages/Produit%20-%20Guide%20-%20Lot%200%20-%2020261029b.md) (C:\dev\produit\output\04-cadrages\Produit - Guide - Lot 0 - 20261029b.md)` »
- CRITIQUE (TF-1913) — décision mot pour mot : « Décision, mot pour mot : « Un tour qui a modifié un fichier servi (HTML, CSS, JS) sans verdict de critique daté du tour est signalé pendant 7 jours, puis refusé ; la session la joue d'elle-même, vous ne la validez jamais. » »
- CRITIQUE (TF-1913) — mesure : « : sur 198 lancements du point d'entrée relevés, 52 montrent leur PASS ou leur FAIL à l'écran, et la commande qui a abouti vaut critique jouée »
- S79 — seuil d'arrêt : « Le seuil d'arrêt de l'essai, fixé par `references\RELECTURE-INTENTION.md`, se lit au relevé d'ouverture. »
- RÉSERVATION (TF-1849) — décision du 18/10 : « (deux sessions qui écrivent au même instant restent hors périmètre, décision du 18/10 : « Ne règle pas deux sessions qui écrivent au même instant ») »
- Décision encore demandée — non jugé complet : « *Non jugé* : une décision tranchée par un message qui ne la nomme pas, que le lien mène au fichier voulu, que le texte reposé soit celui de la première pose. »

### Blocs 1, 3 et 4 — textes retirés par la version 2.79.0 : l'intention et le test rétro (S51), la relecture d'intention (S79) (D-308 (b) du 20/12/2026)

*Le fait* : la revue du Trio du 20/12/2026 (`output\03-etudes\Digit-AI - Revue - Challenge de la methode ISTO par le Trio - 20261220a.md`) relève l'intention de leur auteur dans 71 restitutions sur 71 (S51), sans effet mesuré, et une relecture d'intention qui jugeait le travail contre la lettre de la demande, à l'inverse du but d'ISTO (S79) ; le test d'ISTO 3.0 sur un produit en service (`output\03-etudes\Digit-AI - Etude - Test ISTO 3.0 sur Produit-12 - 20261220c.md`) propose le retrait de S79, que le test du lecteur remplace sur les travaux à enjeu. `references\INTENTION.md` 3.0.0 retire S51 et S79 (section « Les retraits par rapport à la version 2.1.0 ») ; la ligne « Usage » (S191) et la ligne « Test du lecteur » (S192) les remplacent. Comptes rapportés par la revue, non recomptés ici.

*Texte de la version 2.78.0, bloc 1 (S51), retiré* :

- **intention** — l'intention initiale de la demande, en une phrase, suivie du **test rétro** :
  le résultat répond-il à cette intention, et pas seulement à la lettre de la consigne ? Doctrine :
  `references\INTENTION.md` (loi transverse n° 7). Un écart s'écrit au bloc 6.
  Juge : **S51** d'`oracle-synthèse` depuis le 17/09/2026 — présence des DEUX pièces, avertissante à son entrée.

*Texte de la version 2.78.0, bloc 3 (S79), retiré*, sous le titre « Une dérive d'intention majeure se pose en décision (S79, 18/10/2026) » :

Quand la relecture d'intention du tour (bloc 4) conclut « dérive », le bloc 3 pose une décision qui la **nomme** : l'écart cité, la demande citée mot pour mot, la correction proposée. C'est une alerte à l'humain, jamais un blocage : le tour n'est pas arrêté, la restitution est rendue. S79 vérifie que le bloc 3 porte une décision `D-N` qui parle de l'intention ou de la dérive ; elle ne juge pas que la dérive soit réelle. **Depuis la v2.46.0 (boucle de correction, D-26 (a))**, seul un écart qui **demeure** ou qui **relève d'un choix de l'humain** devient cette décision : un écart qui sort de la demande est d'abord corrigé, puis relu (2 passes au plus), et la ligne du bloc 4 dit alors « sert après 1 passe » ou « sert après 2 passes » sans rien poser au bloc 3. Un écart de choix humain (une dépense, un périmètre à trancher, une publication, une décision déjà prise) est posé tout de suite, sans correction, même quand la boucle a levé les autres : la ligne dit « dérive » tant qu'il reste. L'état d'une chaîne se lit par `node scripts\relecture-intention.mjs --boucle <identifiant>`. Sa forme est celle de tout le bloc 3 (format B, S15 à S32, S78).

*Texte de la version 2.78.0, bloc 4 (S79), retiré* :

**Une restitution de tour de travail dit sa relecture d'intention** (D-23 (a) du 18/10/2026, règle **S79**, v2.42.0). Le dernier élément du bloc 4 est une ligne `Relecture d'intention : <sert | sert après N passe(s) | dérive | sans objet, motif>`. Un tour qui a écrit un fichier ou lancé une commande à effet est relu avant la restitution : `node scripts\relecture-intention.mjs --preparer fin-de-tour` (chez un produit, le script du pilot) écrit la demande humaine **mot pour mot depuis la transcription**, les décisions qui l'ont modifiée et les fichiers écrits (ceux du tour, ceux du dépôt modifiés depuis le dernier message humain et ceux que les sous-agents ont écrits) ; un `verificateur` (description « Relecture d'intention fin-de-tour ») rend un verdict, que `--consigner` enregistre. « sert » : la demande est tenue à la lettre comme à l'intention. « sert après N passe(s) » (N = 1 ou 2) : une alerte levée par la boucle de correction, sans rien poser à l'humain. « dérive » : écart majeur qui demeure après 2 passes ou qui relève d'un choix de l'humain, posé au bloc 3 (S79). « sans objet, <motif> » : le tour n'a rien écrit ni lancé (une question simple), ou la relecture n'a pas pu avoir lieu, et le motif le dit. Avertissante, comme toute règle neuve ; une restitution dont la date la plus récente du bloc 1 précède le 18/10/2026 est hors de portée (sans objet). NON JUGÉ : que la relecture ait eu lieu, que son verdict soit juste, que le motif d'un « sans objet » soit fondé.

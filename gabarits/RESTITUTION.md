# Consigne de restitution — le message de fin de traitement

**Marquage du fichier de synthèse (TF-0331, 18/08)** : la synthèse remise à l'humain naît avec `destinataire: humain` en frontmatter YAML. La localisation R-2/E9 ne juge que ce qui est MARQUÉ — sans porteur, la règle est un faux négatif volontaire : elle est livrée, prouvée à zéro faux positif, et ne voit rien. Cette consigne, elle, ne se marque PAS : c'est un référentiel normatif, pas un livrable.

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.79.0, 20/12/2026** : campagne ISTO 3.0, lot B (décisions du porteur D-308 (b) et D-309 (a) du 20/12/2026 : `references\INTENTION.md` 3.0.0 remplace la 2.1.0, ses retraits compris). Le bloc 1 d'un tour de travail porte la ligne « Usage » (S191, qui remplace l'intention et le test rétro de S51) ; le bloc 4 d'un tour qui a écrit un livrable porte la ligne « Test du lecteur » (S192, qui remplace la ligne « Relecture d'intention » de S79) ; les deux avertissent. Ce gabarit ne garde que ce qu'il prescrit, interdit ou admet ; l'historique des versions, les justifications, les faits datés, les mesures d'entrée, les incidents et les renvois aux recettes sont dans `gabarits\RESTITUTION-HISTORIQUE.md`, classés par règle ou par section, qui ne se charge pas et ne voyage pas chez les produits. Précédente : version 2.78.0, du 06/12/2026 (lot g1 : chaque vague verte part en recette hébergée, R-68 points 6 et 7).

**Règles que seule la chaîne des versions décrivait** (reprises sans changement de sens des versions 2.61.0 à 2.68.0) :

- **S104** (v2.64.0, TF-2273, avertissante) : une décision dont la ligne « Pourquoi vous » ne nomme aucun des six motifs de R-58 (voir « N'Y ENTRE QUE CE QUI REVIENT À L'HUMAIN ») est signalée : sans eux, la session exécute l'option recommandée et la rend pour information.
- **S115** (v2.65.0, TF-2304, avertissante) : une action `manuelle_dev` ou `manuelle_utilisateur` dont la raison n'est pas un arbitrage (`decision`, `depense`, `irreversible`) et qui porte une commande d'un outil de plateforme distante que la session joue (az, gh, aws, gcloud, kubectl, terraform, cmdlets Az et Graph) avertit quand le texte donne la même commande ailleurs sans aucun code de retour d'échec ; les commandes locales (git, node, npm) et celles d'une action « sur l'autre poste » sont écartées.
- **S68** étendue (v2.65.0, TF-2302) : une absence de droit, de rôle ou d'attribution conclue d'un relevé d'attributions directes (`az role assignment list` sans `--include-groups`) exige la lecture de l'héritage de groupe.
- **S48** étendue (v2.62.0, TF-2137 ; v2.65.0, TF-2305) : « j'aurais dû » et « j'ai proposé une voie manuelle alors que je pouvais… » se lisent comme une correction du tour, donc « rien à remonter » n'y passe plus ; un motif « reste au produit, parce que <motif> » qui nomme un retour non écrit au ledger du produit est refusé, promis au futur ou cité par son `seq` alors que cette entrée n'est pas un retour.
- **S11** étendue (v2.62.0, TF-2137) : `hors_mandat` est refusé sur une action `auto_ia` qui consigne un retour : l'écrire au ledger du produit est du ressort de toute session.
- **S13** étendue (v2.65.0, TF-2310) : une adresse http(s) compte comme localisateur, en accord avec S92.
- **S34** étendue (v2.66.0, TF-2331) : refuse aussi une action `manuelle_utilisateur` de relecture de fond quand le bloc 4 ne montre aucune relecture par un agent.
- **S9** étendue (v2.66.0, TF-2342) : compte les mots de l'ouverture après le retrait de l'en-tête YAML et du titre, et son message nomme la lecture faite.
- **Préjugement** (v2.61.0, TF-2171 ; v2.65.0, TF-2303) : `--prejuger` rend le message de chaque avertissement ; son champ `affichable` ne vaut vrai que sans avertissement non motivé, et l'exit 0 suit `affichable` ; un avertissement se corrige avant l'affichage, ou la session écrit son motif à l'appel, `--prejuger <fichier> --motif <CODE>="<raison, trois mots au moins>"` (répétable) ; un `--motif` sur S48 et sur FRICTIONS est refusé (`motifs_refuses`) tant que le texte ne cite aucun lot « <projet> - RETOURS - AAAAMMJJx », le motif d'une autre règle gardant son effet.
- **S116** (v2.68.0, D-209 (a)) : forme reconnue par les deux juges ; `oracle-synthese` la rend PASS sur S116 seule, le hook de fin de tour ne la juge pas si rien n'a été écrit depuis le dernier affichage, et le faux point (le motif sans ligne d'agent mesurée) est jugé comme tout autre texte.

- **S185** (v2.76.0, TF-2847, avertissante) : une restitution datée du 18/10/2026 ou après qui pose des options (a), (b) sans aucune décision en bloc de citation « > **D-N — … ?** », une tête « Décision N » ou une colonne « Exclut » sans « Ce qui se passe » est signalée ; S78, S30 et S31 ne changent pas.
- **S186** (v2.76.0, TF-2823, avertissante, demande du porteur du 15/11/2026 : « Dans le tableau des actions, ajoute un statut a lancer ou en cours ») : le tableau du bloc 8 porte une colonne « Statut » après « Action », de valeur `à lancer` ou `en cours` ; une action `en cours` nomme l'agent ou la commande qui la porte ; une action terminée se dit au bloc 4. Sans objet avant le 05/12/2026. *Non jugé* : que le statut soit vrai, un bloc 8 en puces.
- **S187** (v2.76.0, TF-2940, avertissante) : le bloc 2 ne s'ouvre pas par une appréciation (« très bon », « excellent », « satisfaisant ») ; S3 ne change pas.
- **S188** (v2.76.0, TF-2866, avertissante) : une action humaine qui regroupe des valeurs (« choisir les valeurs encore ouvertes ») les énumère en sous-puces ou donne le fichier qui les liste.
- **S189** (v2.76.0, TF-2808, avertissante) : un geste prescrit à un tiers (« cliquez sur Permit », « approuvez la demande ») dans un message à envoyer ou une action humaine cite le droit qui le permet et le relevé qui montre que ce tiers le détient.
- **S8** étendue (v2.76.0, TF-3004) : « fait » ne compte que précédé d'un auxiliaire (« est fait », « a fait ») ou seul comme statut ; le nom (« un fait », « du fait ») n'affirme rien, et le message cite la puce.
- **PORTÉE** (v2.76.0, TF-3001, hook de fin de tour, avertissant) : chez un produit, un message du porteur qui pose une règle suivi d'un « rien de neuf » à la ligne de remontée, sans retour consigné, est signalé : la portée de la règle (propre au produit ou générique, donc en lot dans le tour) se dit. Le hook de lexique la pose à la réception de la règle et demande l'objet quand « format de sortie » a deux lectures (TF-2848).

> **Règles de FORME uniquement, toutes binaires.** Aucune règle de jugement (« exigeant »,
> « satisfaisant », « de qualité ») : un persona ne remplace pas un oracle exécuté. La
> restitution **rapporte ce que les oracles ont mesuré, elle ne le proclame pas**.

## La structure, dans cet ordre

**0. Synthèse d'ouverture — en langage commanditaire (TF-0407, 20/08/2026).** Avant le bloc 1, un paragraphe de prose (≥ 20 mots) qui dit trois choses et rien d'autre : **l'état** (où en est-on), **ce que ça change** (la conséquence pour le lecteur), **ce qui est attendu de lui**. Sans identifiant nu, sans chemin de fichier, sans span de code, sans sha (seule exception : la ligne « Livré : » qui clôt le bloc, règle S87 ci-dessous) — un terme technique employé là porte sa glose d'une ligne. **On ordonne, on ne supprime jamais** : identifiants, preuves et chemins restent dans les blocs 1 à 8, intacts — une restitution agréable et invérifiable serait pire que l'état antérieur (doctrine RL-1/RL-7 des rapports, transposée ; contrôle : S9 d'`oracle-synthese`, double sens au self-test). **Et partout dans la restitution comme dans les études : l'effort ne se chiffre JAMAIS en jours** (TF-0408, retour humain du 20/08) — il parle en **complexité** (simple | moyen | complexe | très complexe) **× durée** (court | moyen | long | très long), l'échelle du rapport d'audit ; les FAITS mesurés (« 3 jours de production », « depuis 3 jours ») restent des faits, écrits en chiffres comme toute mesure : S10 n'accuse qu'une quantité en jours portée par un marqueur d'estimation (« coût : 3 j », « effort estimé à 2 jours », jours-hommes), jamais une durée passée sur une ligne qui nomme la colonne « Coût » (TF-1578, 12/10/2026). Contrôles : S10 ici, E8 aux études.

**Le bloc 0 se clôt par la ligne « Livré : » quand le tour a écrit un livrable pour l'utilisateur** (TF-1973 et TF-2016, règle **S87**, v2.53.0, 29/10/2026). Un livrable est un fichier que le tour a écrit par l'outil Write sous `output\`. La dernière ligne du bloc 0 le lie : `Livré : [<nom lisible>](<chemin relatif depuis la racine du dépôt, espaces encodés %20>)`. Plusieurs livrables font plusieurs liens, séparés par « · » sur la ligne ou en puces sous « Livré : ». **Le chemin complet du fichier suit chaque lien, entre parenthèses, une espace après, tout le temps** (TF-2782) : `Livré : [<nom lisible>](<chemin relatif, espaces en %20>) (<chemin complet>)`. Un chemin complet est un chemin absolu (lecteur, chemin réseau, racine POSIX ou dossier personnel) qui désigne le même fichier que le lien ; un chemin relatif, le chemin d'un autre fichier ou un commentaire entre parenthèses ne comptent pas. Le hook de fin de tour nomme chaque livrable lié sans son chemin complet (avertissement S87, champ `sans_chemin` du journal) ; `oracle-synthese` exempte ce chemin de S9 avec le lien. C'est l'exception explicite à l'interdit de chemin du bloc 0 : le texte du lien est le nom lisible, la cible est le chemin, et le reste du bloc 0 garde son interdit. Ne comptent pas comme livrables : les `README.md` et `LISEZMOI.md` régénérés, les sidecars `.oracles*` et `.jugement.json`, un fichier du dossier temporaire, et la synthèse déposée elle-même. Le contrôle compare les noms de fichier, après décodage de `%20`, sans égard aux séparateurs ni à la casse ; un lien vers un autre fichier ne couvre pas, et une cible qui porte des espaces non encodés n'est pas un lien. Le hook de fin de tour nomme chaque livrable non lié et donne la ligne à écrire ; `hook-restitution --prejuger` le dit avant l'affichage (`avertissements`, champ `livre`). Avertissante à son entrée, sans échéance armée ; le journal des hooks porte le champ `livre` (livrables, sans lien), qui mesure la période. `oracle-synthese` exempte cette ligne de S9 (nom de fichier, sha) et ne juge pas sa présence : elle se lit dans la transcription du tour, que seul le hook voit. *Non jugé* : un livrable produit par une commande (générateur, conversion, copie), l'écriture d'un sous-agent, un livrable écrit hors de `output\`, un Write qui réécrit un fichier déjà présent (la transcription ne dit pas s'il existait : faux positif accepté pendant l'avertissement), et le fait que le lien mène au fichier (la cible est comparée par son nom, jamais ouverte).

**Le bloc 0 se clôt aussi par la ligne « À ouvrir : » quand une action laissée à l'utilisateur porte une adresse http(s)** (TF-2077, règle **S92**, v2.59.0, 03/11/2026, RT-32 du produit de pilotage des coûts). C'est le pendant de la ligne « Livré : » (S87, TF-1973 et TF-2016 étendus) : dès qu'une action `manuelle_utilisateur` du bloc 8 porte l'adresse http(s) d'un service, d'une console ou d'une page que l'utilisateur ouvre lui-même, le bloc 0 se clôt par `À ouvrir : [<nom lisible>](<adresse>)`, par exemple `À ouvrir : [la console de publication](https://console.exemple.fr/publier)`. L'adresse ne doit pas vivre au seul bloc 8, en span de code, loin de l'endroit où le lecteur lit d'abord. Comme « Livré : », cette ligne est la seule autre du bloc 0 autorisée à porter une adresse : `oracle-synthese` l'exempte de S9 (nom de fichier, sha, span de code), le reste du bloc 0 gardant son interdit. Plusieurs services à ouvrir font plusieurs liens, séparés par « · » ou en puces sous la ligne. Contrairement à « Livré : », dont la présence se lit dans la transcription du tour, « À ouvrir : » se juge par `oracle-synthese` lui-même, avertissante : l'adresse vit dans le texte de la restitution, au bloc 8, que l'oracle lit. S70 couvre un service DÉPLOYÉ par le tour, annoncé au bloc 0 ou au verdict ; S92 couvre une adresse qu'une action laisse l'utilisateur ouvrir, qu'elle ait été déployée par le tour ou non. Une action qui vise l'interface d'une plateforme tierce de la liste (`gabarits\PLATEFORMES-TIERCES.json` : Google Ads, GitHub…) ne relève PAS de S92 mais de S52/S53, qui la font guider écran par écran en tête, là où son adresse est déjà surfacée. *Non jugé* : que l'adresse de la ligne soit celle du bloc 8, qu'elle réponde, qu'un seul lien suffise à plusieurs services ; une adresse portée par une action `auto_ia` ou `manuelle_dev`, ou écrite hors du bloc 8.

**Une décision posée sans réponse se repose au bloc 3** (TF-2214, règle **S93**, v2.63.0, 06/11/2026, retour RP-34 de Produit-86). Chez un produit, chaque décision D-N que `forge\ledger.jsonl` pose (entrée `question_humain`, depuis 14 jours au plus) sans qu'une entrée `reponse_humain` postérieure la nomme est reposée en entier au bloc 3, au format B, avec le lien vers son fichier (v2.76.0, TF-2993) : nommée sans ses options, ou rappelée en une ligne, elle est signalée. Le relevé d'ouverture de session (`oracles\hook-ouverture.mjs`) la signale aussi. Avertissante. Une réponse que le produit n'a pas consignée avec son numéro compte comme absente : le remède est de la consigner (`reponse_humain`). Au pilot (v2.70.0, 16/11/2026, TF-2214), la règle lit `decisions\REGISTRE.jsonl` : chaque D-N réservée depuis 14 jours au plus et depuis le 16/11/2026, sans entrée `reponse`, est reposée ; `hook-lexique.mjs` écrit cette entrée (numéro et lettres, jamais le texte du message) quand le message du porteur colle une lettre au numéro dans une session du pilot, et le relevé d'ouverture du pilot la signale. Une réponse sans lettre (« oui ») ne se consigne pas : la décision reste reposée jusqu'à la fin de sa fenêtre. Hors d'un produit et hors du pilot, la règle rend SANS_OBJET.

**Un livrable déjà lié « Livré » et réécrit prend l'indice suivant** (TF-2191, règle **S94**, v2.63.0, 06/11/2026, retour RT-50 de Produit-84). Quand une restitution PASS lie un livrable dans sa ligne « Livré : » (S87), le hook de fin de tour pose son sceau (`<fichier>.jugement.json`, `scripts\verifier-jugement.mjs --sceller`). Une restitution qui lie ensuite ce même fichier avec un contenu différent est refusée : la version modifiée est un nouveau fichier daté à l'indice suivant (règle 5 de `REGLES-PROJET.md`, `scripts\allouer-indice.mjs`), et c'est lui que « Livré : » lie ; la version déjà remise reste telle qu'elle a été. Bloquante. Un livrable lié avant la pose du sceau n'est pas jugé, et seuls les noms à indice (`<nom> - AAAAMMJJx.md|html|pdf`) se scellent.

**Une décision qui en remplace une autre liste les artefacts de la première et dit leur sort** (TF-2206 et TF-2210, règle **S95**, v2.63.0, 06/11/2026, retours RP-26 et RP-30 de Produit-86). Quand la restitution dit qu'une décision en remplace une autre (« D-49 remplace D-46 », « D-46 est remplacée par D-49 », « en remplacement de D-46 »), elle porte pour la décision remplacée une ligne `Artefacts de D-M : <liste>` où chaque artefact dit son sort (conservé, retiré, supprimé, archivé, transformé ou à décider), ou `Artefacts de D-M : aucun artefact`. Sans cette ligne, ce que la première décision a créé reste en place sans que personne le retire. Avertissante. Le champ `remplace` du ledger du produit, qui rend la substitution lisible par machine, est écrit par `gabarits\ledger.py` et `ledger.mjs` (côté gabarits produits). La règle ne juge pas que la liste soit complète, ni que le sort dit soit le bon.

**Une décision de dépense d'IA se chiffre par modèle, prix sourcé et daté, volume mesuré et scénarios** (TF-2773, règle **S165**, retour RS-44 de Produit-12, 22/11/2026). Quand « Pourquoi vous » porte `depense` et que la décision parle d'IA (modèle, tokens, API) et de coût, son texte nomme (1) le **modèle** utilisé, (2) son **prix unitaire** par million de tokens, (3) la **source** et la **date** de ce prix, (4) un **volume mesuré par l'API** (`count_tokens`), jamais déduit d'un ratio de caractères, et (5) une **table de scénarios** par modèle et par volume, deux lignes au moins. Avertissante à son entrée ; ne juge pas la justesse du prix, de la source ni du comptage.

**Un « lot de clôture » suppose un run qui se clora** (TF-2429, règle **S135**, v2.67.0, 12/11/2026). Chez un produit, une phrase qui renvoie des retours à un « lot de clôture » alors que `forge\ledger.jsonl` ne porte aucun `run_open` que nul `run_close` ne suit est signalée : un lot de clôture se compile à la clôture d'un run, et sans run ouvert aucune clôture ne viendra. Hors run, le tour remet son lot lui-même (D-191 (a)) : il le compile, joue `node forge/retours/oracle-lot.mjs "<lot>.md" --remettre` et le nomme à la ligne « Remontée à la factory ». La règle ne lit pas cette ligne (S48 la juge), ni ce qui est entre « », entre accents graves ou en bloc de code, ni une phrase qui nie la promesse (« pas », « plus », « jamais », « au lieu de », « sans »). Avertissante, hors de la liste des règles bloquantes du hook.

**Une restitution nomme un rôle, pas une personne** (TF-2410, règle **S145**, v2.69.0, 14/11/2026, retour de Produit-81, préférence du porteur du 09/11/2026). Le texte affiché ne nomme aucune personne : chaque forme que `todo\noms-de-personnes.mjs` relève à l'accueil des lots et qui désigne une personne connue de ce relevé est signalée — « Prénom NOM » ou « Prénom Nom » dont le prénom figure à sa liste fermée (`PRENOMS`), une civilité suivie d'un nom, une adresse électronique nominative. Le remède est le rôle (« la personne qui administre l'abonnement », « le titulaire du compte »). Ne sont pas lus : les blocs de code (la sortie d'une commande se cite telle quelle), les adresses de service (`noreply@`, `contact@`) et de documentation (`example.*`, `*.invalid`), un nom dont le prénom n'est pas à la liste fermée et sans civilité, un pseudonyme ou un identifiant de compte. Avertissante, hors de la liste des règles bloquantes du hook ; si la forme ne désigne aucune personne (nom de produit, personnage d'exemple), le faux positif se motive à l'appel de `--prejuger --motif S145="<raison>"`. Le numéro est le suivant libre (S135) plus 10, comme S103 et S115.

**Trois corrections du hook de fin de tour, le 06/11/2026** (`oracles\hook-restitution.mjs`). (1) *Une fiche n'est pas la synthèse* (TF-2182) : un fichier `.md` qui déclare `gabarit:` dans son en-tête est un document (une fiche E-16, un document de projet), jamais la restitution du tour ; AFFICHAGE ne la compare plus à l'écran. (2) *Un message d'attente n'est plus exempté en mode non interactif* (TF-2193) : sous `claude -p`, clore le tour termine la session et coupe les tâches d'arrière-plan non revenues ; l'exemption de TF-1649 ne s'applique plus, et le refus dit d'attendre au premier plan, de lancer les agents au premier plan et de leur faire écrire leur relevé dans un fichier. Le mode se lit au champ `entrypoint` de la transcription (`sdk-cli`) ; le refus est borné à 30 par session. (3) *Le préjugement sort en 1 tant qu'un avertissement subsiste* (TF-2203) : `--prejuger` rend un code non nul tant qu'un avertissement de forme des blocs 2, 3 et 8 reste sans motif (TF-2171 l'avait fait le 05/11/2026 ; la recette le verrouille par bloc). Le hook de fin de tour, lui, continue de dire ces avertissements sous la réponse sans refuser (TF-1947 vise moins de refus).

**Avant le bloc 0, un seul contenu est admis : le GUIDE (TF-1361, 27/09/2026).** Quand le message laisse à l'humain un geste sur l'écran d'une plateforme tierce (`manuelle_utilisateur`, S53), il s'ouvre sur une section `## Guide — <le geste à faire>` : la source officielle et la date où elle a été lue, puis des étapes numérotées (« 1. », « 2. »…), chacune en **sous-puces, une par geste**, close par « Résultat attendu : … » en **dernière** sous-puce (TF-1608, 12/10/2026 : le porteur interdit la tournure « Ce que … », RT-15 du 15/09 ; TF-1847, 18/10/2026 : E-11 et S81, voir « Une énumération est une liste » plus bas). Le bloc 0 vient ensuite, **titré** `## 0. Synthèse d'ouverture` — sans titre, il se confondrait avec le guide. Le guide n'est pas un résumé de la restitution : il ne porte que les gestes du lecteur, dans l'ordre où il les fera.

**Un guide ne fait jamais écrire l'humain dans un fichier d'environnement** (TF-2190, règle **S103**, 06/11/2026, RT-49 de Produit-84). Une étape de la section Guide qui dit « ajoutez la ligne `NOM=<le secret>` » au `.env`, ou « remplacez la valeur de `NOM` », est signalée. Le porteur donne le secret dans la conversation et la session le range avec `<valeur> | node forge/ranger-secret.mjs NOM` (D-167 (a), TF-2127) : le geste l'écrit dans le fichier ignoré par git et consigne au ledger son nom et son empreinte, jamais sa valeur. S103 ne lit que la section Guide et n'est pas dans `BLOQUANTES` du hook : elle avertit.

**Un geste laissé à un humain s'écrit sur place, il ne renvoie pas à un autre message** (TF-1607, règle **S59**, 12/10/2026). Une action `manuelle_*` du bloc 8 et une étape du guide donnent leurs gestes en entier. Elles ne désignent jamais un message, une demande ou une relance par son heure (« la demande de 16h38 ») ni par ce qu'il porte (« exécuter les 8 gestes du message publié à 17h41 »). Un renvoi à ce que la même restitution affiche reste admis : le guide, la décision du bloc 3, le message à coller « ci-dessous ». Elle entre avertissante.

**Un message envoyé au nom du commanditaire s'affiche en entier** (TF-1606, règle **S60**, 12/10/2026). Quand la restitution déclare un message, un courriel, une relance ou un commentaire envoyé, publié ou transmis à un tiers, elle en affiche le texte : dans un bloc de code, ou dans une citation d'au moins 20 mots qui n'est pas une décision. Les messages entre sessions, les messages d'enregistrement et les publications de dépôt n'en relèvent pas. Elle entre avertissante.

**Un guide de lancement porte la sortie des portes du jour** (TF-1498, règle **S56**, 01/10/2026). Quand la restitution remet un guide de lancement ou donne un feu vert de production, elle porte la sortie des portes qui jugent une base externe : audit des dépendances, scan d'image, base de vulnérabilités. Cette sortie est rejouée sur ce qui sera lancé, datée du jour de la restitution et chiffrée, par exemple « `npm audit` rejoué le 30/09 à 09h12 : 0 vulnérabilité élevée ». La sortie de la qualification de la veille ne vaut pas, parce que ces bases changent la nuit. Une chaîne sans porte de ce genre le déclare : « aucune porte de la chaîne ne juge une base externe ». Elle entre avertissante. Le rejeu des portes avant tout feu vert, et le juge de l'étape de mise en production, relèvent de `ETAPE-MEP.md`, porte M-10 et § 3 nonies.

Neuf blocs ensuite, numérotés de 1 à 9 (v2.50.0, T2, TF-1947). **Les blocs 1, 3, 4, 5, 8 et 9 sont toujours présents, comme le bloc 0, et aucun ne disparaît** : un bloc toujours présent sans contenu se réduit à **une ligne qui le dit** (« rien n'attend de décision », « aucun élément non traité »). C'est la loi transverse n° 3 — l'oubli n'existe pas : une section absente est indiscernable d'une section oubliée, et le lecteur ne peut pas faire la différence. **Les blocs 2, 6 et 7 ne viennent que s'ils ont un contenu** : un verdict, un écart à la lettre, un risque. Leur absence dit qu'il n'y en a pas, et n'est plus un défaut.

**Un titre suivi de rien est un bloc disparu** (TF-1632, règle **S64**, 13/10/2026). S1 voit le titre ; S64 exige au moins une ligne dessous, ou une suite sur la ligne du titre après « : » ou un tiret (« ## 7. Risques — aucun »). Avertissante.

**Une énumération est une liste, jamais une ligne** (TF-1847, règles **S80** et **S81**, E-11 de `references\ECRITURE.md`, 18/10/2026). Une énumération « 1) … 2) … 3) » ne tient pas sur une même ligne source, ni dans un paragraphe, ni dans une puce, ni dans une cellule de tableau : une ligne par élément, numérotée quand l'ordre compte, en puces et sous-puces, et placée sous le tableau quand elle sortait d'une cellule (**S80**, bloquante jusqu'à la v2.49.0, avertissante depuis la v2.50.0 : voir « Ce qui bloque »). Un guide s'écrit de même : chaque étape numérotée porte **une sous-puce par geste** (un écran, un champ, un bouton) et « Résultat attendu : … » en **dernière** sous-puce (**S81**, avertissante). S53 garde la présence du guide et de sa clôture, S81 en juge la forme.

Pour S80, le seuil est de trois éléments, celui du retour. S81 reste avertissante. *Non jugé* : un paragraphe qui énumère sans numéroter, un raisonnement coupé en puces à tort, le compte exact des gestes d'une étape (un vocabulaire fermé de verbes d'action et les enchaînements « puis », « ensuite », « → »).

### 1. En-tête d'identification

Sur une ligne ou deux, toujours les mêmes champs :

- **quoi** — la nature du traitement (run, campagne, mandat, audit, recette) ;
- **sur quoi** — le produit ou la forge, nommé ;
- **quand** — **date ET heure de fin, avec le fuseau**, plus la **durée** du traitement ;
- **qui** — l'agent ou la forge, avec sa version ou son commit ;
- **usage** — la ligne `Usage : <qui agit avec le résultat, pour faire quoi juste après>`, en puce, en paragraphe ou en champ « · usage : … » de la ligne d'en-tête ; une pièce déduite, qui ne vient pas des mots du demandeur, s'écrit `Usage (déduit) : …`. La demande citée dans les mots du demandeur reste permise et conseillée. Un écart à la lettre s'écrit au bloc 6.

**Un tour de travail dit qui agit avec son résultat, et pour faire quoi** (D-308 (b) du 20/12/2026, règle **S191**, v2.79.0, qui remplace S51). La ligne « Usage » est la première pièce de la capture de `references\INTENTION.md` (section 1) : un livrable réussit quand son destinataire peut faire ce pour quoi il l'a demandé, sans redemander, et la ligne dit quel geste ce résultat sert, par exemple « Usage : le porteur choisit les marchés à couvrir, sans écrire de code ». Sa valeur nomme un acteur et un geste en 4 mots au moins hors code ; l'étiquette seule, la valeur du gabarit recopiée entre chevrons et une déclaration de vide (« aucun ») ne comptent pas. L'intention et le test rétro que l'auteur écrivait lui-même (S51, retirée par la même décision) n'en tiennent pas lieu. Une question simple (`references\NIVEAUX.md`) en est dispensée : un texte qui s'ouvre sur « Niveau : Simple », et un tour où le hook ne relève aucune écriture. Collée sous la ligne d'en-tête sans ligne vide, la ligne ferait de l'en-tête un paragraphe coupé à la main (S54) : elle vient en puce, en paragraphe ou en champ de la ligne d'en-tête. Avertissante (statut AVERT), comme toute règle neuve ; une restitution dont la date la plus récente du bloc 1 précède le 20/12/2026 est hors de portée. *Non jugé* : que l'usage dit soit le vrai, qu'il soit celui de l'utilisateur quand il n'est pas le demandeur (section 1 : chaque partie prenante a sa ligne), qu'il ait été capturé avant le travail.

**Une heure d'en-tête se relève, elle ne se compose pas** (TF-1646, règle **S69**, v2.37.0). L'heure de fin et l'heure de début se lisent sur la sortie d'une commande `date` jouée dans le tour, dans la même commande que l'écriture du bloc 1 si la restitution s'écrit en fichier. La commande est `date` sans `TZ=` (ou `Get-Date` sous PowerShell) sur un poste réglé à l'heure de Paris : sous Git Bash de Windows, `TZ=Europe/Paris date` rend l'heure UTC sans message (mesuré le 05/12/2026 : 20:06 GMT quand `date` rendait 21:06, TF-3077). S69 refuse une heure du bloc 1 postérieure de plus de 10 minutes au moment du jugement : elle a été composée. Le fuseau est celui du poste, sauf « UTC » écrit après l'heure, décalage compris. Elle entre avertissante. Ce qu'elle ne voit pas : une heure inventée dans le passé, plausible.

**L'heure passée se relève aussi, et une durée non mesurée s'omet** (TF-1938, règle **S84**, v2.48.0, récidive de TF-1646). Une heure du bloc 1 s'écrit seulement si une sortie du TOUR a montré l'heure courante (`date`, `Get-Date`, un script qui l'imprime) ; une durée s'écrit seulement si elle est l'écart de deux relevés de la session, à 3 minutes ou 15 % près (seuil : cf. S84 dans `oracles\oracle-synthese.mjs`), sinon elle s'omet. Le hook de fin de tour lit ces relevés dans la transcription : est un relevé tout résultat d'outil ou pièce jointe de hook dont le texte porte l'heure locale de son propre horodatage, à une minute près. Contrôle **avertissant** : l'échéance du 28/10/2026, qui devait le rendre bloquant, est levée par la v2.50.0 (T2, voir « Ce qui bloque »). Ce qu'elle ne juge pas : sans transcription (`oracle-synthese` joué seul, `--prejuger` qui ne retrouve pas la session), elle rend SANS_OBJET et le dit, seule S69 jugeant alors l'heure ; une heure relevée puis mal recopiée n'est vue que si elle est décalée d'une ou deux heures pleines d'un relevé, sans relevé à moins de 15 minutes : l'UTC lue comme l'heure de Paris (TF-3077).

### 2. Verdict en une ligne

Ce que le lecteur retiendrait s'il ne lisait que ça. Un fait, pas une appréciation : *« recette S-01 TENU, 19/19 au banc rouge »*, jamais *« tout s'est bien passé »*. **Présent seulement s'il y a un verdict** (v2.50.0, T2) ; présent, il reste jugé, et un verdict sans fait mesuré reste refusé (S3).

**Un feu vert de production nomme ce qu'il ne vérifie pas** (TF-1493, règle **S55**, 01/10/2026). Quand le verdict donne un feu vert de mise en production, ou que la restitution remet un guide de lancement, une ligne « Ne vérifie pas : … » suit le feu vert, au verdict comme au guide. Elle nomme ce que les contrôles n'ont pas mesuré, par exemple « les valeurs que le plan envoie à la plateforme, ni leur validité à la date d'application ». *Un vert qui ne dit pas ce qu'il ne mesure pas se lit comme une absence de limite.* Le feu vert que l'agent attend de l'humain n'est pas concerné. Elle entre avertissante. La même ligne vaut pour tout critère de vérification écrit pour un humain, une procédure d'approbation ou une contre-lecture : ce gabarit ne juge que la restitution.

**Un service déployé se nomme par son adresse, là où le lecteur lit d'abord** (TF-1708, règle **S70**, R-61 point 4, v2.38.0). Quand le bloc 0 ou le verdict annonce un service, une application, une API ou une page déployée, mise en ligne ou publiée, ces deux blocs portent son adresse cliquable (`https://…`) et le geste pour s'en servir : le point d'accès, l'emplacement de la clé, la commande d'essai ou la page à ouvrir.

**Un verdict de livraison se mesure du côté de l'utilisateur** (TF-1709, TF-1711, règles **S71** et **S72**, R-61, v2.38.0). « Livré » veut dire toutes les exigences de la fiche implémentées et testées, seuls les secrets restant à saisir par l'administrateur, par un geste guidé unique. Le critère de sortie d'une phase tenu se dit « phase close », jamais « livré ». Quand le bloc 0 ou le verdict déclare un produit ou un service livré, fini, complet ou mené jusqu'au bout, ces deux blocs disent ce qu'un utilisateur peut en faire à l'instant et ce qui manque pour un usage réel, ou que rien ne manque (S71). Ils portent aussi le compte « N exigences sur M tenues », et ce qui reste quand le compte n'est pas plein (S72). Un run qui s'arrête avant le dit. Elles entrent avertissantes. *Non jugé* : que l'adresse réponde, que l'usage décrit soit vrai, que le compte soit juste. Depuis la v2.51.0 (T4, TF-1949), chez un produit qui trace ses demandes, le verrou « livré » juge les livrables sur fichiers (S85) et S72 n'y fait plus qu'avertir.

**Une livraison à interface dit que ses parcours ont été joués dans un vrai navigateur** (TF-1766, règle **S75**, R-61 point 3, 15/10/2026). Quand le bloc 0 ou le verdict déclare livré un produit à interface (portail, page, écran, formulaire), la restitution dit qu'un parcours a été joué dans un vrai navigateur, sur l'adresse publique, avec sa date et une saisie inattendue par formulaire. À défaut, elle l'avoue : « parcours non joué dans un navigateur ». Avertissante. *Non jugé* : que le parcours ait vraiment été joué.

### 3. Décisions attendues de l'humain

**N'Y ENTRE QUE CE QUI REVIENT À L'HUMAIN (R-58, décision humaine du 01/10/2026).** Avant d'écrire une décision, l'analyser : elle n'est posée que si elle porte un motif `depense`, `publication`, `irreversible`, `doctrine`, `arbitrage` (une préférence du porteur entre options réellement concurrentes) ou `produit` (écriture chez un produit autonome). Sinon la session exécute l'option recommandée dans le tour, la rend au bloc 4 ou l'annonce au bloc 8 en `auto_ia`, **pour information**, et l'humain y revient s'il le veut.

**DES DÉFAUTS SANS ARBITRAGE SE CORRIGENT DANS LE TOUR, ILS NE SE POSENT PAS EN DÉCISION (TF-2332, 10/11/2026).** Une revue qui trouve des défauts n'en fait pas une décision « corriger tout, une partie, ou rien » : elle corrige d'abord ceux qui n'appellent aucun arbitrage (une solution laissée dans un kit, des durées qui divergent, un pied de page), rend le résultat au bloc 4, et ne pose que ce qui revient à l'humain, par exemple le choix entre deux corrections incompatibles. Juge : S125 d'`oracle-synthese`, qui refuse une décision en citation dont le texte offre « tout, une partie, rien » sur des défauts à corriger.

**UN CLIENT ABSENT DE LA TABLE DES NOMS INTERDITS SE POSE EN DÉCISION, AVEC SON PSEUDONYME PROPOSÉ (TF-2349, 10/11/2026).** Quand le tour rencontre le nom d'un client que la table des noms interdits du canal confidentiel ne connaît pas, le bloc 3 pose une décision qui propose son pseudonyme (`Client-X` ou `Produit-NN`, avec la ligne à inscrire à la table), et le bloc 8 porte l'inscription au canal en `auto_ia` après l'accord, sauf canal absent du poste. Tant que l'accord manque, les fichiers suivis disent « le client », jamais son nom. Descente : S178 d'oracle-synthese, sur l'entrée du ledger qui dit le nom absent de la table.

**UNE VOIE PROPOSÉE SUIT LE PROCESSUS DU COMMANDITAIRE ÉTAPE PAR ÉTAPE, ET ACTEUR PAR ACTEUR (décision humaine du 01/10/2026, réponse « 42a »).** Quand l'humain a décrit un processus — qui fait quoi, et dans quel ordre —, chaque option se relit contre lui étape par étape : une option qui AJOUTE une étape qu'il ne contient pas (une demande en amont, une autorisation préalable, un script joué par la session à la place d'un étage de la chaîne) est exclue, comme celle qui confie une étape à un autre acteur. Quand un fait technique semble exiger une étape absente, mesurer d'abord les voies automatiques (loi n° 5), puis poser UNE décision qui porte la voie tenant le processus tel quel et son risque mesuré. Classe : `processus-du-commanditaire-reattribue` ; consigne de `oracles\hook-lexique.mjs` jouée sur le message humain qui décrit ou corrige un processus.

**QUAND UN TRAITEMENT EST ARRÊTÉ, LE BLOC S'OUVRE PAR L'INVENTAIRE DES BLOQUANTS** — avant toute décision (TF-1127, retour humain du 13/09/2026).

L'inventaire **se déclare par son libellé** — une ligne portant le mot « bloquant(s) », avant les décisions — et non par sa seule position : une puce d'inventaire posée en tête se lit sinon comme la première décision. Chaque bloquant porte **trois choses, sur place**, et il les porte **en liste, jamais en tableau** : le tableau du bloc 3 appartient aux OPTIONS d'une décision, et S18 refuse deux formes de tableau dans un même bloc. Une entrée, trois segments :

- **ce qui est bloqué** — le travail à l'arrêt, nommé ;
- **ce qu'il faut fournir ou décider** pour le lever ;
- **ce qui se passe si rien n'est fourni.**


**Un bloquant qui renvoie à un fichier, à une section ou à un autre bloc pour être compris n'est PAS énoncé** : le renvoi est le défaut même que le retour dénonce. La règle **S45** le tient — si le bloc 5 porte un motif de la famille bloquante (`garde_fou`, `dependance_bloc_3`, `dependance_externe`, `gate_gouvernance`) ou si le bloc 8 porte une ligne `auto_ia` non exécutée, alors le bloc 3 ouvre par un inventaire d'au moins autant d'entrées, dont aucune ne contient de chemin de fichier ni de renvoi à une autre section.

**Un document tenu ouvert n'est pas un bloquant, et il ne devient jamais une question** (TF-1503, décision humaine du 30/09/2026 remontée par un produit). La version antérieure d'un livrable est parfois tenue ouverte par une application, un traitement de texte ou un logiciel de présentation, et ne peut pas partir sous `old\`. La nouvelle version sort quand même, à l'indice suivant, et la restitution le dit au bloc 4, avec sa preuve : « l'ancienne version, tenue ouverte, n'a pas pu être déplacée ; elle le sera au tour suivant ». Ce déplacement différé n'entre ni dans les décisions du bloc 3, ni dans l'inventaire des bloquants, ni au bloc 5 sous un motif de la famille bloquante, qui déclencherait S45. Rien n'est bloqué : la nouvelle version est livrée. Au bloc 8, il s'écrit en `auto_ia`, motif `dependance_externe` avec l'application nommée, et il se rejoue à l'ouverture du tour suivant. Aucune action `manuelle_utilisateur` ne demande de fermer le document, et l'application de l'utilisateur n'est jamais quittée ni tuée. La consignation du déplacement en attente, et sa tolérance par `oracle-conformite-projet`, relèvent de la règle 7 de `REGLES-PROJET.md`. *Mécanisé par S57 depuis la v2.34.0 (TF-1533, 02/10/2026)* : la forme de la déclaration est jugée — ni posée en décision du bloc 3, ni comptée bloquante au bloc 5 — jamais la justesse du verrouillage lui-même.

**En tête, jamais en fin.** Chaque décision est présentée en **choix fermé** — l'humain tranche, il ne rédige pas :

- **un SÉLECTEUR `D-N`, distinct des autres** (règle **S30**, v2.11.0, durcie en v2.15.0) —
  c'est par lui que l'humain répond, et sans lui il numérote de tête ou rédige en prose. Le `D`
  n'est pas décoratif : le bloc 8 numérote lui aussi, et un entier nu n'appartient à aucune des
  deux listes (voir S33 au bloc 8) ;
  - **le RAPPEL DU SUJET — au moins 25 mots, sans identifiant nu** (règle **S15**, v2.7.0), écrit
    depuis la v2.41.0 en trois lignes titrées : « De quoi s'agit-il », « Le problème », « Pourquoi
    vous » (format B, **S78**) ;
  - **la RECOMMANDATION, et la SOURCE consultée d'où elle sort** — ou la déclaration qu'aucune
    source disponible ne répond (règle **S16**, v2.8.0) ;
  - les options `(a)` / `(b)` / `(c)`, chacune avec **ce qui se passe** après ce choix, **son coût**
    et **son retour arrière** ;
  - **le COMMENT de celle qui commande un geste humain** (règle **S49**, v2.24.0) ;
  - la recommandation, **et pourquoi** ;
  - ce qui se passe si rien n'est décidé (l'option par défaut existe toujours — la nommer).

Si rien n'attend l'humain : le dire en une ligne.

**Une décision encore demandée se réaffiche en entier, avec le lien vers son fichier** (TF-2993 et TF-2838, v2.76.0, 05/12/2026 ; remplace TF-1429 et TF-2672). Consigne du porteur du 01/12/2026 : « On me demande des décisions et je n'ai pas le détail des décisions qui s'est affiché il y a bien longtemps (...) Donc affiche le détail des décisions, avec les liens vers les fichiers pour que je puisse décider. » Toute restitution qui laisse une décision sans réponse la repose au format B complet, point d'étape compris et quel que soit l'âge de la décision : sa tête avec son point d'interrogation (le texte exact), « De quoi s'agit-il », « Le problème », « Pourquoi vous », la recommandation dont la source est un lien vers le fichier qui porte les options (`[nom lisible](chemin relatif)`), le tableau des options (a), (b), (c), la ligne « Sans réponse ». Une décision est ouverte tant qu'aucun message humain ne la nomme (« 1a », « décision D-1 », « détaille 1 »). Le rappel d'une ligne (« **D-N** : <son sujet, trois mots au moins>, posée le JJ/MM à HH:MM, inchangée », S4) ne vaut que pour une décision citée sans être demandée ; une décision qui attend sa réponse n'en dispose pas, et une ligne qui porte des options REPOSE la décision et se juge comme telle. *Juges* : S93 d'`oracle-synthese` (avertissante) lit le ledger du produit ou le registre du pilot et signale une décision ouverte absente, rappelée en une ligne, sans tableau ou sans lien ; le contrôle RÉAFFICHAGE de `oracles\hook-restitution.mjs` (avertissant) signale chaque décision posée pendant la session que le dernier message cite sans ses options ou omet, y compris dans un point d'étape ; le contrôle DÉTAIL (TF-1851, « détaille D-N ») ; S4 refuse une décision reposée sans ses options. *Non jugé* : une décision tranchée par un message qui ne la nomme pas, que le lien mène au fichier voulu.

**Une décision en attente qui ne bloque pas n'arrête aucun traitement** (TF-2999, D-86 (b) du 01/12/2026, v2.76.0). Tant qu'une décision attend sa réponse, tout traitement en cours ou à venir qui peut continuer ou se lancer sans elle continue ou se lance. La restitution ne met en attente que ce qui en dépend (bloc 5, motif `dependance_bloc_3`) et lance le reste dans le tour (bloc 8, S11). Même règle au gabarit de consigne d'agent (`gabarits\AGENT-CAMPAGNE.md`). *Non jugé* : aucun oracle ne lit qu'un traitement indépendant a attendu.

**Une décision réversible dit à sa ligne « Sans réponse » quand sa recommandation s'applique d'elle-même** (R-68 de `REGLES-PROJET.md`, décision du porteur D-270 (a) du 06/12/2026, TF-2998, v2.77.0). Une décision est réversible quand « Pourquoi vous » ne porte ni `depense`, ni `publication`, ni `irreversible`, ni `produit`, et que l'option recommandée a un retour arrière. Elle se déclare à sa réservation, avec un délai de 30 minutes au moins : `node <pilot>\scripts\reserver-decision.mjs --question "<la question ?>" --reversible <délai> --recommandation <lettre> --retour-arriere "<comment la défaire>" --motifs <motifs>`, les motifs étant ceux de « Pourquoi vous ». Sa ligne s'écrit alors : « > **Sans réponse** : (a) s'applique d'elle-même le JJ/MM à HH:MM (décision réversible, délai de N min) ; retour arrière : <comment la défaire>. » L'échéance passée sans réponse, la session applique l'option dans le tour et la consigne : `node scripts\reserver-decision.mjs --appliquer D-N` au pilot, `python forge/ledger.py constat --objet application_par_delai --decision D-N --option <lettre>` chez un produit. Elle la rend au bloc 4, pour information : « D-N appliquée sans réponse après N min : option (a) ; retour arrière : … ». Elle ne la repose plus au bloc 3 : S93, le relevé d'ouverture et le contrôle RÉAFFICHAGE ne rappellent plus une décision appliquée selon la règle. La réponse du porteur, même postérieure, prime : la session défait alors l'option par son retour arrière. Une décision qui engage une dépense, une publication, un geste irréversible ou une écriture chez un produit autonome ne se déclare jamais réversible, et sa ligne « Sans réponse » dit ce qui reste en attente. *Non jugé* : aucune règle d'`oracle-synthese` ne lit encore cette ligne ; que l'option appliquée ait été exécutée.

**La revue des goulots se rend au bloc 4** (R-68, D-270 (a), v2.77.0). Un tour qui ouvre un run, clôt une vague ou clôt un run joue `node <pilot>\scripts\revue-goulots.mjs . --moment ouverture|vague|cloture` (`references\ETAPES-RUN.md`, section 1 bis). Son bloc 4 en cite le verdict (PASS ou ALERTE), chaque goulot avec le remède joué, et les décisions appliquées par délai. Un goulot sans remède dans le tour va au bloc 8.

**Une vague verte se rend avec sa recette hébergée** (R-68 points 6 et 7, D-277 (a) du 06/12/2026, TF-2998, v2.78.0). Une vague verte part en recette sur le service hébergé sans attendre la dernière vague : la série complète des tests, jouée une fois pour la vague, sur l'instance hébergée de recette, par la chaîne du produit et sous le GO que l'étape MEP prescrit déjà pour un environnement distant (`ETAPE-MEP.md`, § 2 ter) ; jamais la production, dont le GO et le dossier restent ceux de l'étape MEP. Le tour qui clôt une vague cite au bloc 4 sa recette hébergée (lancée à quelle heure, verdict de la série), ou le goulot « sans recette hébergée » de la revue avec sa commande de ledger (`python forge/ledger.py constat --objet recette_hebergee --vague N --etat lancee --environnement qualif`) ; une recette jouée en local ne la remplace pas. Un GO que la chaîne demande pour cette recette se présente au bloc 3 dès que la vague est verte, pas en fin de run. *Non jugé* : aucune règle d'`oracle-synthese` ne lit cette phrase ; la revue des goulots (`scripts\revue-goulots.mjs`) lit la trace du ledger, pas que la série était complète.

**Une D-N NOUVELLE s'inscrit au registre du produit AVANT d'être affichée** (TF-1849, v2.45.0, décision humaine D-25 (a) du 18/10/2026). Chez un produit, chaque tête « > **D-N — <question> ?** » du bloc 3 dont le numéro est NOUVEAU figure déjà dans une entrée `question_humain` du `forge\ledger.jsonl` du produit, qui nomme D-N et sa question : `python forge/ledger.py question_humain --decision D-N --question "<la question posée>"`, ou `node <forge-agents>\scripts\ledger.mjs append forge/ledger.jsonl '{"type":"question_humain","decisions_posees":{"D-N":"<la question>"}}'`. Depuis la v2.47.0 (TF-1872), UN outil fait les deux gestes d'un coup, le prochain numéro libre ET son inscription, par l'écrivain du ledger du produit : `node <pilot>\scripts\reserver-decision.mjs --question "<la question posée ?>"`, lancé depuis le dossier du produit. La forme `decisions_posees`, déjà employée par un produit, est recommandée ; aucun champ n'est exigé, le contrôle lit l'entrée entière. Une D-N est NOUVELLE quand ni le dernier message humain (« D-51 », « 51a », « 51 détaille ») ni le message final précédent ne la citent : une décision déjà à l'écran se REPOSE sans nouvelle réservation. Un rappel d'une ligne (S4, « **D-N** : <sujet>, posée le JJ/MM à HH:MM, inchangée ») n'est pas une tête et n'est pas jugé. *Juge* : le contrôle RÉSERVATION de `oracles\hook-restitution.mjs`, joué chez un produit (un `forge\retours\` en remontant depuis le dossier de la session) par le relais `forge\hooks\factory.mjs restitution`, au hook de fin de tour comme par `--prejuger`. Le contrôle est AVERTISSANT jusqu'au 01/11/2026, puis BLOQUANT ; l'échéance se remesure avant d'être tenue (`FORGE_RESERVATION_BLOQUANTE_DES` la déplace sans toucher au hook). *Non jugé* : que le numéro soit libre ou continu (deux sessions qui écrivent au même instant : hors périmètre), que l'entrée dise la même chose que la décision affichée. **Le registre commun du poste, entre arbres de travail d'un même dépôt** (TF-1911, v2.51.0, décision humaine D-83 (a) du 26/10/2026) : *Ce qui change* : `reserver-decision.mjs --question` lancé chez un produit calcule le prochain numéro sur l'union du ledger, du plancher `--depuis` et d'un registre commun, `<dossier git commun du dépôt>\forge-decisions.jsonl` (`git rev-parse --git-common-dir`), où il écrit la réservation sous verrou AVANT le ledger, qui reste la trace versionnée ; le contrôle RÉSERVATION refuse tout de suite (sans attendre l'échéance de TF-1849, réservée aux numéros absents) une D-N nouvelle dont le numéro est déjà pris dans ce registre pour une autre question, au hook de fin de tour comme par `--prejuger` ; le remède est le même, un numéro réservé par l'outil. *Non couvert* : deux postes (chacun a son dossier git, la collision n'apparaît qu'à la fusion) ; un produit qui n'est pas un dépôt git (le registre est indisponible, la réservation se fait comme avant et la sortie de l'outil le dit) ; un numéro écrit à la main au ledger sans l'outil, que seul le registre du produit connaît.

**Le même mécanisme vaut au pilot : UNE règle, UNE façon de réserver** (TF-1872, v2.47.0, décision humaine D-32 (a) du 18/10/2026, « valable tous produits »). *La règle* : le pilot tient `decisions\REGISTRE.jsonl`, partagé par toutes ses sessions. Une D-N NOUVELLE se réserve AVANT d'être affichée : `node scripts\reserver-decision.mjs --question "<la question posée ?>"` rend le prochain numéro libre ET l'inscrit en une opération, sous un verrou ; on affiche alors « > **D-N — <cette question>** » avec le numéro rendu. Chez un produit, le même outil (`node <pilot>\scripts\reserver-decision.mjs --question "<la question ?>"`, lancé depuis le dossier du produit) inscrit à SON `forge\ledger.jsonl`, par l'écrivain du produit (`forge\ledger.py`, sinon `ledger.mjs` de forge-agents), une entrée `question_humain` au champ `decisions_posees` : celle que le contrôle de la v2.45.0 lit. La MÊME décision reposée avec un libellé réécrit garde son numéro : `--reformuler D-N --question "<le libellé réécrit ?>"` (pilot). *Juge* : le contrôle RÉSERVATION de `oracles\hook-restitution.mjs`, étendu au pilot (le dossier de la session est le dépôt du pilot) : une tête D-N nouvelle du bloc 3 absente du registre, ou inscrite pour une AUTRE question (moins de la moitié des mots qui portent le sens de la plus courte se retrouvent dans l'une des questions inscrites sous ce numéro), est refusée, au hook de fin de tour comme par `--prejuger` ; le message du refus nomme l'outil et `--reformuler`. Le contrôle est AVERTISSANT jusqu'au **25/10/2026**, puis BLOQUANT (`FORGE_RESERVATION_PILOT_BLOQUANTE_DES` la déplace sans toucher au hook) ; l'échéance des produits reste le 01/11/2026. *Non couvert* : une session qui prend un numéro SANS l'outil (le verrou n'arbitre que ses utilisateurs ; le contrôle de restitution rattrape le numéro au moment d'afficher) ; deux postes qui réservent chacun de leur côté (le registre voyage par git, la collision n'apparaît qu'à la fusion, `--verifier` la nomme) ; un numéro réservé puis non posé (il reste pris, un trou n'est pas une erreur) ; une question réservée puis affichée avec d'autres mots (le sens se compare par les mots, pas par une lecture) ; un registre introuvable (un clone antérieur au 18/10 : le contrôle le dit, il n'accuse pas).

**Une affirmation d'exhaustivité porte sa ligne « Mesuré sur »** (TF-1866, v2.47.0, retour Produit-02 RT-126 du 15/10/2026, décision humaine D-29 (a) du 18/10/2026). *La règle* : une affirmation d'exhaustivité — une proposition de l'auteur qui dit qu'un ENSEMBLE est complet ou à jour : « tout … est à jour », « toutes les pages sont migrées », « entièrement à jour », « intégralement couvert », « rien n'a été oublié », « rien n'a été laissé de côté », « aucun oubli », « l'inventaire est complet », « de façon exhaustive », ou un « oui » qui répond à une question de complétude du dernier message humain — porte, quelque part dans la restitution, une ligne « **Mesuré sur : <source de vérité>, relue à HH:MM, périmètre <n éléments>** ». La source est celle qui FAIT FOI (le document, le registre, la page de référence), relue au moment de répondre ; l'heure est celle de cette relecture, relevée par `date` ; le périmètre dit combien d'éléments ont été mesurés. **Une liste de contrôle écrite par l'auteur n'est pas une source de vérité** : « mes marqueurs », « ma liste », « les anciennes formulations » sont refusées comme source. La formule est « Mesuré sur », jamais « Mesuré contre ». Sans la relecture, on retire l'affirmation, ou on dit ce qui n'a pas été mesuré. Une proposition niée (« tout n'est pas à jour »), conditionnelle (« pour que tout soit à jour »), citée entre guillemets français, en bloc de citation, en bloc de code ou sur une ligne d'option d'un tableau n'est pas une affirmation. *Juges* : **S82** d'`oracles\oracle-synthese.mjs` pour le texte (BLOQUANTE au hook) ; le contrôle COMPLÉTUDE de `oracles\hook-restitution.mjs` pour le « oui » (BLOQUANT, parce que seul le hook lit le dernier message humain ; au hook de fin de tour comme par `--prejuger` dès qu'il retrouve le transcript) ; la détection commune vit dans `oracles\lib-exhaustivite.mjs`. S82 est sans objet pour une restitution datée avant le 2026-10-18. Le refus est BLOQUANT dès la mise en service. *Non jugé* : que la source nommée fasse vraiment foi hors les formes qui disent la liste de l'auteur, que la ligne couvre CETTE affirmation-ci, que l'heure et le périmètre soient vrais ; un ensemble chiffré affirmé sans mot de totalité (« les huit dépôts sont à jour », « les 8 manques sont traités ») ; un « oui, le site est à jour » à une question qui n'est pas de complétude.

#### Le format B : une décision se comprend et se tranche sans rien d'autre qu'elle-même (S78, 17/10/2026)

Une décision s'écrit donc ainsi :

```
> **D-N — <la question, dans les mots du lecteur, avec son point d'interrogation> (TF-####)**
>
> - **De quoi s'agit-il** : <l'objet, nommé ; une valeur sensible masquée, première et dernière lettre visibles>
> - **Le problème** : <ce qui ne va pas ou ce qui est en jeu, avec un ou deux chiffres qui changent la décision>
> - **Pourquoi vous** : <le motif qui revient à l'humain, en une phrase>
> - **Recommandation : (a)** — <pourquoi, en une phrase>. Source consultée : `<le document>`.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) <la réponse, courte> | <ce qui se passe concrètement après ce choix, et ce qu'il ne fait pas> | <complexité × durée, ou effet concret> | <Possible, et comment ; Impossible ; Sans objet> |
| (b) … | … | … | … |
| (c) … | … | … | … |

> **Sans réponse** : (c), <ce qui s'applique>.
```

Les règles d'écriture du format, toutes au service d'un seul test :

1. **Nommer l'objet, en disant d'abord à quoi il sert.** On dit de quoi on parle, jamais « un produit », « ce sigle » ou « la règle ». La raison d'être de l'objet vient avant son nom interne : « la version de la forge de tests qui corrige la garde du pan qualif (`forge_tests@1.12.0`) », jamais « `forge_tests@1.12.0` » seul en tête. Quatre objets ou plus se mettent en liste, jamais en ligne (S88). Une valeur sensible se montre masquée, première et dernière lettre visibles : « B••2 ». Le fichier de synthèse est publié avec le dépôt ; le masque y suffit à qui connaît l'objet.
2. **Dire pourquoi la question revient à l'humain**, en une phrase : il est seul à savoir, c'est une dépense, c'est irréversible, c'est une règle qui s'imposera à tous, c'est une publication, c'est une écriture chez un produit (R-58). « Pourquoi vous » dit aussi la portée réelle : ce que la réponse engage et pour qui, pas seulement qu'elle vous revient.
3. **Pas de vocabulaire interne.** « Porte », « tables », « substituer », « oracle » se remplacent par ce qu'ils font. Le numéro du sujet va en fin de titre, entre parenthèses ; S15 ne le lit pas comme un identifiant nu à cette place.
4. **Chaque option dit ce qui se passe concrètement** après le choix, ce qu'elle ne fait pas, et si l'on peut revenir en arrière. La colonne « Ce qui se passe » tient lieu de l'ancienne colonne « Exclusions » (S31).
5. **Un ou deux chiffres seulement** : ceux qui changent la décision. « Le problème » montre les deux côtés du compromis : ce que trancher d'un côté fait gagner, et ce que l'autre côté fait perdre.
6. **La ligne « Sans réponse »** dit l'option qui s'applique (S32) ; pour une décision déclarée réversible, l'heure où sa recommandation s'appliquera d'elle-même (R-68).
7. **Avant affichage, un test** : un lecteur qui n'a que ce bloc peut-il répondre ? Sinon, réécrire. Ce test ne s'automatise pas ; S78 juge la présence des pièces, jamais leur suffisance.

Les options gardent leurs lettres (a), (b), (c) : c'est par elles que l'humain répond, « D-3 b ». Une option qui commande un geste garde sa ligne « Comment faire » (S49). **S78** juge la décision en bloc de citation : les trois libellés et le retour arrière de chaque option ; une décision en puce, mise en page admise par TF-0568 pour le corpus antérieur, n'est pas jugée par elle.

**« De quoi s'agit-il » dit ce qu'est l'objet avant son nom interne** (TF-1979, règle **S88**, v2.54.0, 29/10/2026). Quatre différences entre deux rédactions de la même décision, reprises aux règles 1, 2 et 5 ci-dessus : la raison d'être de l'objet avant son nom interne, une énumération de sept objets passée en liste, les deux côtés du compromis dans « Le problème », la portée réelle dans « Pourquoi vous ». S88 juge les deux premières, qui se lisent dans le texte : le champ ne s'ouvre pas par un identifiant en code sans glose (une parenthèse, un tiret, deux-points, « , qui … » puis trois mots), et ne range pas quatre identifiants en code ou plus sur sa ligne ; la liste en sous-puces passe. Avertissante à son entrée. *Non jugé* : que la raison d'être soit exacte, et les deux dernières différences, qui restent le test de la règle 7.

**Variante retirée le 26/10/2026 (décision humaine D-80 (b))** : sans recommandation visible, l'humain a dû la redemander pour trancher 5 décisions. Les décisions de l'œil critique affichent désormais leur recommandation comme toutes les autres ; le scellé reste écrit avant l'affichage, en trace, par `oeil-critique/scripts/scelle.mjs`, et son bilan mesure l'adhésion à une recommandation visible. Le texte de la variante scellée, qui ne s'applique plus, est dans `gabarits\RESTITUTION-HISTORIQUE.md`.

#### Une option qui commande un GESTE dit comment le faire (S49, 17/09/2026)

Toute option portant un verbe de geste humain — se connecter, s'authentifier, saisir, coller, taper, cliquer, installer, ouvrir un terminal, lancer ou exécuter une commande, valider un second facteur, publier ou pousser soi-même, renouveler un jeton — porte donc **sur place** de quoi l'exécuter : la commande ou le chemin entre accents graves, le libellé de l'écran à ouvrir, ou **« Comment faire (b) : »** suivi d'une **liste numérotée, un geste par ligne**, placée sous le tableau des options, dans le groupe de la décision (jamais « 1) … 2) … 3) » sur une ligne : S80, E-11, depuis la v2.43.0). En tableau, une colonne `Comment faire` suffit pour une commande ou un chemin seul — une ligne se juge avec son en-tête, comme pour S19 et S31 ; des gestes enchaînés sortent du tableau.

Le vocabulaire des gestes est **fermé et étroit** : « publier », « valider », « ouvrir » employés seuls en sont exclus, parce qu'ils disent une intention et non un geste, et que les admettre accuserait la quasi-totalité du corpus. Le corpus antérieur n'est pas réécrit.

#### Une question dont la réponse est dans les documents ne se pose pas (S16, 22/08/2026)

« Dérivable » ne se teste pas à la machine. Ce qui se teste, c'est la **trace d'avoir cherché** :

- une décision **sans recommandation** est une question rendue telle quelle ;
- une recommandation **sans source** est une opinion.

Les deux sont exigées, et la source est un localisateur ordinaire — le document, le fichier, la ligne d'où sort la réponse proposée. Quand rien dans les pièces disponibles ne répond, **le dire explicitement** vaut source : c'est une information, pas un aveu.

#### Une décision se SÉLECTIONNE, donc elle porte un NUMÉRO (S30, 28/08/2026)

**Les numéros doivent aussi être DISTINCTS** — deux décisions numérotées 1 ne se sélectionnent pas mieux qu'aucune. C'est le second sens de la règle, et il a sa propre fixture.

La **forme reste libre, mais elle nomme sa famille** (durcissement du 01/09/2026, v2.15.0) : « **Décision 1 —** », « **D1 —** », « **D-1 —** » étaient acceptés. *Depuis le 26/11/2026 (TF-2891, retour RP-75 de Produit-86), seule la forme « D-N » réservée l'est : une tête « Décision N » ou « Décision : » qui porte des options est refusée par RÉSERVATION, parce qu'aucun registre ne réserve son numéro et que S30, S78 et RÉAFFICHAGE ne la voyaient pas ;* « 1. » et « **1)** » ne le sont plus.

#### Pourquoi « une phrase » ne suffisait pas (S15, 22/08/2026)

La règle est celle du bloc 0 appliquée par décision, avec **une différence assumée** : les chemins et les spans de code restent tolérés dans le chapeau d'une décision, là où S9 les interdit. Le sujet d'une décision EST parfois un fichier, et l'interdire ferait écrire des périphrases. L'identifiant, lui, n'est jamais le sujet.

#### Une invraisemblance se présente en anomalie, jamais en choix à valider (S66, 13/10/2026)

Une mesure qui viole un invariant du métier se présente comme une **anomalie** : le compte, le dénominateur, la cause probable, et la question qui la lève. Elle ne devient jamais une option parmi d'autres. S66 lit au bloc 3 les deux formes visibles, une concentration chiffrée sur une seule période (« N sur M en AAAA-MM », N au moins 30 % de M) et une mesure que le texte qualifie lui-même d'invraisemblable ou d'aberrante ; le groupe dit alors « anomalie » ou « cause probable ». Avertissante. *Non jugé* : une invraisemblance que personne n'a chiffrée ainsi ni qualifiée, c'est-à-dire celle que l'auteur n'a pas vue.

### 4. Traité — avec sa preuve

Un élément par puce, chacun portant **la preuve d'oracle exécuté** qui l'établit : verdict, compteur, sortie rejouée. Jamais un ✓ nu.

**Au-delà de 5 puces, le bloc se groupe et se classe, sans rien retirer** (décision humaine D-130 (a) du 02/11/2026, TF-2055). Des intertitres en gras nomment les sujets, et chaque groupe s'ordonne par effet pour le lecteur, le plus visible d'abord. Aucun élément ne disparaît, et aucune règle de ce bloc ne s'en trouve assouplie. C'est une consigne, sans contrôle : l'effet sur la lecture n'est pas mesuré, et on l'observe avant de décider d'un contrôle.

**Une explication demandée ne vit pas dans ce bloc, elle vit dans une fiche** (TF-1641, `references\ECRITURE.md` E-16, v2.37.0). Quand l'humain demande d'expliquer, de détailler, de diagnostiquer ou de fournir des préconisations, l'explication se livre dans une fiche datée d'une page (en bref chiffré, constat, préconisations, rien à faire, ordre conseillé, sources), et ce bloc la cite avec sa preuve au lieu d'en recopier le contenu. Le hook de fin de tour le signale en avertissement (contrôle EXPLICATION).

**Un chiffre se relève dans le tour, ou se dit non mesuré** (règle **S90**, v2.55.0, décision humaine D-100 (a) du 29/10/2026). Une durée, un coût, un score ou un pourcentage, un volume, un compte d'objets nommés doit apparaître dans une sortie d'outil ou un message humain du tour ; sinon sa ligne le dit non mesuré, estimé, projeté ou visé. Le bloc 1 (l'heure, jugée par S84), le bloc 9, le code et les cibles de lien ne sont pas lus. Avertissante. *Non jugé* : qu'un chiffre retrouvé soit le bon ; un total calculé dans la réponse est accusé à tort ; un état sans chiffre (« publié »).

**Un chiffre d'un gain écrit au registre se relève aussi** (contrôle **GAINS** du hook de fin de tour, décision humaine D-131 (a) du 02/11/2026, TF-2056 ; avertissement, jamais bloquant). Un chiffre d'un `gains_constates` écrit dans le tour (fichier passé à `todo/journaliser.mjs`, commande qui l'écrit, ou événement que `journaliser` a imprimé et que le registre redonne) et qu'aucune sortie du tour ne montre s'affiche sous la réponse, un avertissement par chiffre. Remède : relever le chiffre avant de l'écrire, ou le marquer dans le gain (« non mesuré », « rapporté par l'agent »). Dates, `TF-`, `D-`, SHA, versions et chemins ne sont pas des comptes.

**Une part traitée dit sa justesse, et une amélioration dit ses effets** (TF-1694, TF-1695, règles **S73** et **S74**, R-63, v2.38.0). Quand le traité rapporte la part d'une sortie automatisée qui a été rangée, classée, triée ou affectée (« 97 % des fichiers sont rangés »), il donne à côté la justesse mesurée sur un échantillon étiqueté hors du système, ou il écrit « justesse non mesurée » (S73). Quand il annonce le gain d'une version sur un échantillon, il dit aussi le contrôle des changements qu'elle fait dans la population et son effet sur les lignes déjà traitées (S74). Avertissantes. La méthode complète, en huit étapes, est la règle R-63 de `REGLES-PROJET.md`.

**Un chiffre rapporté par un agent se recompte à la source avant d'être restitué** (TF-1802, règle **S76**, 15/10/2026). Le rapport d'un agent est une donnée à vérifier, pas une mesure. Un compte qu'il annonce (établissements peuplés, fichiers traités, cas de recette) se recompte en base ou dans le fichier, et la preuve cite la commande ; à défaut, la restitution écrit « non recompté ». Avertissante. Même règle pour l'orchestrateur d'une campagne : `gabarits\AGENT-CAMPAGNE.md`.

**Un tour qui a écrit un livrable dit son test du lecteur** (D-308 (b) du 20/12/2026, règle **S192**, v2.79.0, qui remplace S79). Quand le tour a écrit un livrable sous `output\`, celui que la ligne « Livré : » du bloc 0 lie (S87), le bloc 4 porte une ligne `Test du lecteur : <réussi | réussi après N correction(s) | échec, motif | sans objet, motif>`. Le test est celui de `references\INTENTION.md`, section 4 : avant remise, un relecteur qui n'a pas écrit le livrable reçoit les seuls mots du demandeur et le livrable, accomplit l'usage avec le livrable seul, répond à chaque question à rejouer et dit ce qui lui manque pour agir ; sur un livrable à enjeu, le Trio tient ce rôle, ou un agent `relecteur` quand le dossier porte des données qu'un tiers ne doit pas voir. « réussi » : le relecteur a accompli l'usage du premier coup. « réussi après N correction(s) » (N vaut 1 au moins) : un échec du test a été corrigé avant la remise, puis rejoué. « échec, <motif> » : le livrable part sans avoir passé le test, et le motif dit ce qui a manqué au relecteur ; un échec est un défaut à corriger avant remise. « sans objet, <motif> » : le livrable n'appelle pas de test (un relevé de données qu'aucun lecteur n'emploie seul, par exemple), et le motif le dit. Le juge lit le livrable écrit dans la ligne « Livré : » et, au hook de fin de tour, dans les écritures du tour (un Write sous `output\`, hors README, sidecars et synthèse) ; une ligne présente sans livrable se juge sur son vocabulaire. Elle remplace la ligne « Relecture d'intention » que S79 exigeait de chaque restitution, retirée par la même décision. Avertissante (statut AVERT), comme toute règle neuve ; une restitution dont la date la plus récente du bloc 1 précède le 20/12/2026 est hors de portée. *Non jugé* : que le test ait eu lieu, que le relecteur n'ait pas écrit le livrable, que son verdict soit juste, que le motif soit fondé ; un livrable écrit par une commande ou par un sous-agent sans ligne « Livré : », ou hors de `output\`.

- élément traité — ce qui change concrètement ;
  - preuve : l'oracle, son verdict, son chiffre.

### 5. Non traité — avec son motif

Le bloc qui distingue une restitution honnête d'un rapport de vente. **Un élément par puce, chacun avec le motif** — jamais un total anonyme, jamais un silence :

- élément non traité ;
  - motif : hors mandat · bloqué par un garde-fou · dépendance à une décision humaine ·
    impossible à prouver ici · écarté (avec son critère de réouverture).

**Une absence se prouve par l'essai du moyen disponible** (TF-1580, règle **S68**, 13/10/2026). Une information dite non mesurable, illisible ou introuvable à propos d'une image ou d'un site cite l'essai qui le prouve : l'image lue avec l'outil de lecture d'image (recadrée au besoin), ou le `sitemap.xml` du site lu, avec le nombre de pages relues. Avertissante. *Non jugé* : que l'essai ait eu lieu, et les autres sources (PDF, base, API), que S24 et S25 couvrent en partie.

**Un 200 au corps vide ne prouve pas qu'une ressource n'existe plus** (TF-1985, extension de **S68**, v2.54.0, 29/10/2026). Une ressource de plateforme déclarée supprimée, absente ou introuvable sur une réponse 200 au corps vide (`null`, corps vide) cite un 404, une liste de niveau organisation, ou l'essai du même appel dans chaque projet ou portée. Avertissante. *Non jugé* : que l'essai ait eu lieu, et une absence conclue d'un autre signal que le 200 vide.

**Un écart entre deux références git se lit avec son statut de fichier** (TF-1984, règle **S89**, v2.54.0, 29/10/2026). Des fichiers dits « absents de » ou « pas dans » une référence git (`main`, `origin/…`, `env/…`, une branche) exigent, quelque part dans le texte, `git diff --name-status`, `--diff-filter`, ou un essai d'existence par fichier (`git cat-file -e`, `git ls-tree`). Avertissante. *Non jugé* : que la sortie citée porte bien ces fichiers, et une absence dite d'un dossier de travail.

### 6. Écarts à la lettre

Quand une demande humaine a été reformulée, chaque endroit où la réalisation s'écarte du texte reçu : **« vous avez demandé → j'ai fait → pourquoi »**. Un affaiblissement noyé dans un long message et validé en bloc n'est pas un écart validé (TF-0176). **Présent seulement s'il y a un écart** (v2.50.0, T2) : sans écart, le bloc s'omet.

**Une consigne du commanditaire vaut pour tous les livrables du tour, la restitution d'abord** (TF-1605, 12/10/2026). Quand un message humain corrige la forme d'un livrable (« les étapes exactes », « plus de renvoi », une tournure proscrite), la correction est une règle générale. Elle s'applique au livrable visé, à la restitution du même tour, puis à chaque autre livrable remis dans le tour ; chacun est relu contre elle avant qu'elle soit déclarée appliquée, et le bloc 4 nomme les livrables relus et le contrôle joué. Ce cas précis est désormais jugé par S59 sur la restitution ; la règle générale ne l'est pas, parce que le juge ne sait pas quelle consigne a été reçue dans le tour.

### 7. Risques

Ce qui peut casser **à cause de ce qui vient d'être fait ou de ce qui ne l'a pas été**. **Présent seulement s'il y a un risque** (v2.50.0, T2). Chacun porte trois choses, sinon ce n'est pas un risque mais une inquiétude :

- l'énoncé — quoi, et sur qui ça tombe ;
  - le **signal** qui le rendrait visible (ce qu'on verrait le jour où il se réalise) ;
  - la **parade** ou l'acceptation déclarée.

### 8. Prochaines actions — UN TABLEAU, ordonné, l'acteur en colonne, chaque action en `A-N`

**Une demande d'avis porte le lien du contenu à juger** (TF-1936, règle **S83**, v2.48.0, retour Produit-79 RP-22). Consigne de l'exploitant, mot pour mot : « Si un avis est demandé sur un contenu, le lien de celui-ci doit être affiché. » Une action `manuelle_utilisateur` ou `manuelle_dev` du bloc 8, ou le libellé d'une option du bloc 3, qui demande de relire, valider, vérifier, approuver, donner son accord ou dire si un contenu convient (un texte, une page, une fiche, une publication, une liste, une semaine de publications…) porte SUR LA MÊME LIGNE le chemin du fichier entre accents graves, l'adresse (`https://…`) ou le bloc de cette restitution qui le montre (« bloc 4 », « ci-dessous ») ; pour une option, la tête de sa décision peut le porter. Un renvoi « mon message de 21:45 » ou « message précédent » n'en tient pas lieu. Contrôle **avertissant** : l'échéance du 28/10/2026 est levée par la v2.50.0 (T2, voir « Ce qui bloque »). Ce qu'elle ne juge pas : un verbe d'avis hors de sa liste, un objet hors du vocabulaire des contenus, et que le lien donné mène bien au contenu.

**Un transport entre postes n'est pas une action humaine quand le canal est déclaré** (TF-1736, règle **S77**, R-64, v2.40.0). Chez un produit qui porte `forge\REPRISE.json`, copier, transférer, apporter ou déposer des fichiers vers l'autre poste, un dossier synchronisé ou une clé ne se laisse pas en `manuelle_utilisateur` : le hook `reprise` restaure à l'ouverture et envoie en fin de tour. Ce qui revient à l'humain est le feu vert de publication, une fois par produit.

**La forme est un TABLEAU UNIQUE, et ce n'est plus un goût (S18, TF-0508, 22/08).** Trois phrases opposables :

1. **L'ACTEUR est une COLONNE, jamais une section.**
2. **L'ORDRE est le TRI.** Les actions exécutables par l'IA remontent en tête *par le tri*.
3. **Seul le CALENDRIER justifie plusieurs tableaux.** L'exception vient du lecteur lui-même —
   « si plusieurs étapes, crée plusieurs tableaux » : un découpage par ÉTAPE, jamais par acteur.

**Et la forme ne change pas d'un tour au suivant.** `oracle-synthese` tient la cohérence *intra*-document (deux en-têtes différents dans un même bloc = défaut) ; la stabilité d'un tour au suivant est déclarée en `non_juge` plutôt que faussement promise, faute de conserver l'état du tour précédent.

La forme en puces reste admise — un bloc 8 à trois lignes ne gagne rien à devenir un tableau — et les deux formes sont jugées à l'identique : `oracle-synthese` lit **une ligne de tableau comme une action**, au même titre qu'une puce et ses sous-puces.

Deux classements simultanés, aucun des deux facultatif :

- **par acteur** — `auto_ia` / `manuelle_dev` / `manuelle_utilisateur` (vocabulaire gelé de
  `actions[]`, règle 29) : chaque reste porte celui qui peut le faire ;
  - **et l'étiquette ENGAGE (v2.5.0, TF-0457 à TF-0460)** — voir « Ce que chaque action doit
    porter » juste après ;
- **par ordre de traitement** — priorité **dérivée**, jamais ressentie : le score de risque du
  rapport (criticité × probabilité × coût tardif) quand il existe, l'ordre recommandé par le
  produit quand un lot en donne un, l'effet de levier mesuré sinon. **L'ordre se justifie en
  une clause** — « d'abord X, parce qu'il supprime N constats à la source ».

**Une action dit ce qu'elle fait** (règle **S91**, v2.56.0, 30/10/2026). Le tableau porte, juste après le sélecteur, une colonne « Action » : une phrase en mots du lecteur, qui dit ce que l'action change et pour quoi, jamais le seul fichier qu'elle touche. Colonnes, dans l'ordre : `| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |` (« Statut » : règle S186 de l'en-tête). Avertissante. *Non jugé* : que la phrase soit claire ; une action écrite en liste porte déjà sa phrase.

#### Ce que chaque action doit porter (v2.5.0, 22/08/2026)

- **Une action `auto_ia` est FAITE avant la restitution, ou porte son motif de non-exécution**
  (**S11**) — vocabulaire fermé : `gate_gouvernance` (R-29 : décision ou dépense) ·
  `dependance_bloc_3` (attend une décision listée au bloc 3) · `garde_fou` (nommé) ·
  `borne_atteinte` (G-2) · `dependance_externe` (nommée) · `hors_mandat` (du ressort de l'IA,
  mais d'un AUTRE mandat — nommer lequel) · « programmée, départ : <événement> » (TF-2614 :
  la session exécutera l'action d'elle-même à cet événement, par exemple « programmée, départ : fin de l'agent X »). Une critique d'implémentation ou un oracle jouable dans le tour
  s'exécute comme un test : `hors_mandat` et `borne_atteinte` ne les dispensent pas (**S38**, TF-1981, v2.54.0).
- **Une action laissée à l'humain porte sa raison d'impossibilité IA** (**S12**) — vocabulaire
  fermé : `acces` (droit, console ou compte hors portée agent) · `decision` (arbitrage métier,
  budget, risque) · `depense` · `presence` (geste physique, réunion, signature) ·
  `irreversible` (R-38 et assimilés). *Une raison hors vocabulaire n'est pas un refus valide :
  c'est un candidat à l'automatisation, à verser au registre.*
- **Une action laissée à l'humain est EXÉCUTABLE telle quelle** (**S13**) : un chemin, une
  commande ou un libellé d'écran, plus la preuve qui clôt l'action.
- **Une action qui fait créer un identifiant dit quoi créer, comment, et où remettre la valeur** (**S177**, TF-2963, v2.74.0, avertissante). Une action `manuelle_utilisateur` qui demande de créer un
  jeton, une clé d'API, un mot de passe ou un secret d'application porte : son **type** (jeton classique ou à granularité fine, clé de service ou publique), ses **réglages** (portée, durée de vie), les **étapes
  de l'écran** dans l'ordre, et un **canal de transmission hors de la conversation**. Décision D-260 (a) du 01/12/2026 : le canal par défaut est la ligne vide `NOM=` que la session prépare dans le fichier de secrets
  du produit, avec son lien ; le porteur y colle la valeur et répond « fait » ; le presse-papiers n'est plus proposé, et une valeur ne se colle jamais dans la conversation.
- **Une action porte un identifiant stable** (**S14**) — celui de `TODO-PRODUIT.md` — **ou se
  déclare `neuve`**, et la restitution la crée alors au registre produit.

**`hors_mandat` est le motif le plus facile à abuser** : apposé sur une action que le mandat courant couvre, il contourne S11 au lieu de la satisfaire, et aucun oracle ne le voit — c'est déclaré en `non_juge`.

**Une action programmée se dit « programmée », et `hors_mandat` ne couvre pas un mandat « jusqu'à épuisement »** (TF-2614 et TF-2610, règle **S11** étendue, v2.70.0, 16/11/2026, retours de Produit-82 et de Produit-81). *Programmée* (TF-2614) : une action que la session exécutera d'elle-même à un événement précis n'est ni bloquée ni laissée à l'humain. Son motif de non-exécution s'écrit « programmée, départ : fin de l'agent <nom> » et satisfait S11 ; « programmée » sans événement de départ n'est pas un motif. *Mandat « jusqu'à épuisement »* (TF-2610) : quand le mandat humain cité dans la restitution dit « jusqu'à épuisement », « jusqu'au bout », « tant qu'il en reste », « toutes les actions … traitables sans dépendance » ou l'équivalent, une action `auto_ia` laissée sous le seul motif `hors_mandat`, sans dépendance dite, est refusée : le mandat couvre le lot restant, la session le traite ou dit ce qui l'en empêche. *Non jugé* : un mandat que la restitution ne cite pas ; qu'une dépendance dite soit réelle.

**Une action `auto_ia` qui attend un autre agent porte son moyen de reprise** (TF-2642, règle **S155**, v2.70.0, 16/11/2026, retour de digit-ai-marketing, RP-220). Quand le motif ou l'événement de départ d'une action `auto_ia` est la fin, le retour ou la réponse d'un autre agent (un sous-agent, une session Codex, un constructeur), l'action dit comment la session reprendra la main : « reprise : surveillance du fichier de sortie `<chemin>` », « reprise : ticket <identifiant> » de la file `digit-ai-queue`, ou la notification de fin de la tâche d'arrière-plan. Sans moyen de reprise, l'action est `manuelle_utilisateur`, avec sa raison : personne ne la reprendra. Avertissante, hors de la liste des règles bloquantes du hook de fin de tour. *Non jugé* : que la surveillance annoncée tourne réellement.

#### Une action dit ce qu'il en coûte de NE PAS la faire (S19, 22/08/2026)

Chaque action du bloc 8 dit ce qu'il en coûte de ne pas la faire : c'est cette colonne qui rend la liste arbitrable (S19).

**Asymétrie assumée avec S16 : la RECOMMANDATION n'est pas exigée sur une action.** Formes admises pour la conséquence : « si rien n'est fait », « si on ne le fait pas », « à défaut », « sinon : », « impact si … ».

#### Une action se DÉSIGNE aussi — et pas dans la même suite que les décisions (S33, 01/09/2026)

**La règle : le sélecteur nomme sa famille.** Une action porte **`A-N`** — formes admises « **A-1** — », « A1 », « Action 1 » —, une décision **`D-N`**, et le numéro nu cesse d'être admis des deux côtés. En TABLEAU, le sélecteur est cherché **en tête de cellule, dans n'importe laquelle** : imposer la première colonne serait imposer une typographie, ce que TF-0568 interdit depuis le 24/08.

**`A-N` n'est pas l'identifiant de l'action, et les deux restent dus.** S14 exige l'identifiant STABLE — celui du registre produit — pour qu'une ligne se compare d'un tour au suivant ; S33 exige le SÉLECTEUR pour qu'elle se désigne dans CE message. Le sélecteur est donc retiré avant la mesure de S14. Même carve-out pour S23 : renvoyer à « A-1 » n'est pas un désignateur non glosé, c'est l'usage que S17 réclame.

**Le registre produit numérote lui aussi en « A-NN », et son identifiant se QUALIFIE** (TF-1428, TF-1449, 28/09/2026). `TODO-PRODUIT.md` numérote les améliorations d'un produit « A-01 », la forme même du sélecteur. Nu, « A-18 » ne se distingue pas d'un renvoi à une autre action du message : il reste lu comme sélecteur ou renvoi. Il compte comme identifiant **qualifié**, « registre A-18 », ou posé dans une colonne qui nomme le registre (**Registre**, Identifiant, Id, Réf.), hors de la cellule du sélecteur. La remontée d'un lot se désigne par son numéro dans le lot, « RT-2 », à S14 comme à S39. Et la mention **`neuve` se DÉCLARE** : « `neuve` », « (neuve) », ou seule dans sa cellule ; « un clone neuf » ou « la nouvelle version » de la prose ne dispensent plus une action de son identifiant.

**Un sélecteur garde son sens entre deux messages humains** (contrôle **SÉLECTEURS** du hook de fin de tour, TF-2936, v2.73.0, 01/12/2026). Entre deux messages du porteur, `A-N` désigne toujours la même action. Une action faite sort du tableau, et les suivantes gardent leur numéro ; une action neuve prend le numéro libre suivant. La règle vaut pour toute restitution qui en suit une autre sans réponse humaine : un tour ouvert par la fin d'une tâche, par le message d'une autre session, ou la réécriture après un refus du hook. Le porteur répond à ce qu'il a lu, et la réponse proposée dans sa zone de saisie peut dater de la restitution d'avant.

*Ce que le contrôle juge.* Il compare le bloc 8 du message jugé au dernier bloc 8 affiché depuis le dernier message humain réel. Deux lignes du même numéro sont la même action quand leurs phrases d'action se ressemblent : au moins 40 % des mots du libellé le plus court se retrouvent dans l'autre. Les identifiants de registre n'y entrent pas, car une même action change d'identifiant quand son lot avance.

*Avertissant à son entrée*, comme RÉAFFICHAGE : le hook le dit sous la réponse sans refuser, et `--prejuger` rend `affichable: false` tant qu'il n'est ni corrigé ni motivé (`--motif SÉLECTEURS="<raison, trois mots au moins>"`). *Non jugé* : une action renumérotée dont la phrase garde les mots d'une autre ; un bloc 8 hors tableau et hors puces ; les numéros d'une autre session.

**Portée : le bloc 8 seul, et les seules lignes qui portent un acteur.** La clause qui justifie l'ordre n'est pas une action et ne se numérote pas.

#### Un renvoi nomme son SUJET, jamais une position (S17, 22/08/2026)

Un renvoi nomme le sujet ou son identifiant ; « ligne N », « point N », « item N » sont des défauts. Renvoyer à un **bloc** du gabarit reste licite : sa position est fixe, pas retriable.

#### Le jargon des blocs 3 et 8 porte sa glose (S20, 22/08/2026)

Le référentiel est une **donnée** (loi n° 4), fermée, datée et sourcée : `gabarits\JARGON-A-GLOSER.json`. **La liste n'attrape que ce qui a réellement coûté un aller-retour**, et elle grossit par les retours, pas par la devinette : c'est la limite, elle est déclarée en `non_juge`.

#### Une impossibilité s'ÉPROUVE, elle ne s'affirme pas (S21, « S12 bis », 23/08/2026)

**S21 exige donc, DANS LE MÊME GROUPE DE PUCE, la trace mesurée de la tentative** — un code de réponse, un message d'erreur, une sortie de commande.

**Portée volontairement étroite** : seuls `acces` et `presence` sont concernés. `decision`, `depense` et `irreversible` relèvent d'un arbitrage — *ce qui laisse une attribution abusive sous `decision` invisible, et c'est la limite assumée.*

**Une trace sur une seule porte ne suffit plus pour `acces` : les voies automatiques s'énumèrent** (TF-1514, règle **S65**, 13/10/2026, R-29 point 4). Le groupe de l'action nomme au moins deux familles de voies essayées, chacune avec son code de retour : l'identité de la session, les identités de service qui ont le droit sur la cible (attributions de rôle lues), l'automatisation du dépôt (pipeline, script), l'API de la plateforme. Le hook de fin de tour lit en plus une forme que le texte seul ne peut pas juger : une valeur dite « qu'en votre possession » alors qu'un message humain de la session porte une valeur de forme secrète est signalée, sans jamais recopier la valeur. Avertissantes. *Non jugé* : que les voies nommées aient été réellement essayées, sur la même ressource.

**Les vocabulaires sont fermés ET non accentués**.

**Le second niveau de puce porte le détail**, et c'est voulu : la profondeur reste bornée à 2 niveaux (règle de forme n° 1), et l'oracle juge l'action **groupée** — la puce de premier niveau avec ses sous-puces. Motif, chemin et commande vivent donc là où ils se lisent, sans allonger la ligne d'entrée.

#### Une action sur l'écran d'une plateforme tierce (S52, S53 — 27/09/2026, D-24 (b), TF-1362, TF-1361)

**Elle cite sa source officielle et la date où elle a été lue** (S52) : « source : `<adresse de la documentation officielle>`, lue le JJ/MM/AAAA », dans le groupe de l'action.

**La source est dans la langue de l'écran, et une capture prime sur l'aide** (S52, TF-1588, 12/10/2026). Mécanisé en une seule forme : une adresse d'aide qui porte sa langue (`hl=en`) autre que `fr` est refusée, sauf si la ligne dit « écran en anglais » ou s'appuie sur une « capture » de l'écran du jour. *Non jugé* : la langue réelle de l'écran, et qu'une capture existe.

**Une phrase entre guillemets attribuée à une page tierce porte la trace de sa vérification** (S63, TF-1582, 12/10/2026, R-59). L'outil de lecture résumée sert à trouver, jamais à citer. Le paragraphe qui cite une phrase de huit mots ou plus, avec l'adresse de la page, écrit « citation vérifiée par recherche exacte dans le texte brut (`curl`, HTTP 200), le JJ/MM/AAAA », ou reformule sans guillemets. Avertissante à son entrée ; *non jugé* : que la phrase soit vraiment dans la page.

**Laissée à `manuelle_utilisateur`, elle se guide en tête** (S53) : voir le guide avant le bloc 0, au début de « La structure ». Le tableau du bloc 8 garde la ligne de l'action ; le guide porte le comment. Sa forme est jugée par S81 : une sous-puce par geste, « Résultat attendu » en dernière sous-puce.

**Ce qui fait qu'une action vise une interface**, et c'est la mesure qui l'a fixé : une adresse d'écran de la plateforme, ou son nom hors de tout fragment de code accompagné d'un marqueur d'écran (bouton, onglet, réglages, console, éditeur, cliquer, se connecter, activer…). Les plateformes, leurs adresses d'écran et leurs sources officielles sont une donnée, `gabarits\PLATEFORMES-TIERCES.json`, qui grossit par les retours.

**Ce qui se demande avant le dépôt, jamais après l'échec.** Ce que seule la plateforme fournit — un modèle d'import, un rapport d'erreurs — ne se télécharge que par l'humain connecté au compte : le tour qui PRÉPARE le dépôt le demande, dans son guide ou au bloc 8 (TF-1363). *Non mécanisé* : la règle ne sait pas qu'un dépôt se prépare. Et le prochain geste humain s'écrit comme un geste à faire, jamais comme un obstacle (TF-1361) ; *non mécanisé non plus*.

### 9. Traces

Les chemins cliquables de ce qui a été produit : livrables, commits, entrées de ledger, journaux d'oracles. **Relatifs et vérifiables**, jamais décrits de mémoire. **Tout livrable HTML cité porte, ici ou au bloc 4, le verdict daté de la critique d'implémentation de forge-design** (S36, TF-0775) — une page revue « à l'œil » par sa session auteur n'a pas été jugée. Une page citée comme **source** (un schéma qu'un prompt recopié demande de lire, une ligne « source lue : … ») n'est pas une page livrée : S36 ne compte ni les pages citées dans un bloc de code ou une citation, ni celles d'une ligne qui les dit lues sans verbe de livraison (TF-1653). **Une critique proposée n'est pas un verdict** (TF-1981, v2.54.0, récidive de TF-0775) : le verdict se cherche hors des blocs 3 (décisions) et 8 (actions), qui annoncent et ne mesurent jamais.

**Un fichier servi écrit dans le tour porte la critique d'implémentation, cité ou non** (TF-1913, contrôle **CRITIQUE**, v2.51.0, décision humaine D-82 (a) du 26/10/2026, retour Produit-02 RT-130). S36 ne juge que les pages CITÉES comme livrées ; CRITIQUE juge ce que le tour a ÉCRIT. **Un fichier servi** est une page, une feuille de style ou un script livré à un navigateur, dans un produit ou une page livrable : `.html`, `.htm`, `.css`, `.js`. L'outillage n'en est pas : scripts `.mjs` et `.cjs`, tests, fixtures, gabarits, `node_modules`, `vendor`, `.claude`, `banc*`, configurations `*.config.js`, fichiers minifiés, et, au premier niveau du dépôt, `oracles`, `hooks` et `scripts` ; ni un `.js` dont le texte montre du Node sans API de navigateur, ni un fichier écrit dans le dossier temporaire, qui est un brouillon. **Un verdict daté du tour** est le résultat de la commande `node <FORGE_ROOT>\digit-ai-forge-design\oracles\run-oracles-design.mjs <page>`, le point d'entrée de la critique d'implémentation de forge-design (jamais oracle par oracle), lancée dans le tour APRÈS la dernière écriture du fichier : le verdict n'est écrit dans aucun fichier, la transcription du tour le date, et aucun second format n'est créé. La critique d'une autre page ne couvre pas une page ; une feuille ou un script se juge par une page qui le charge. Ne valent pas critique : un verdict antérieur à la dernière écriture, un SKIP (indéterminé), un plantage du point d'entrée, la lecture de son script, un lancement resté en arrière-plan sans notification de fin. Le refus dit à la session de la jouer d'elle-même, avec la commande, et ne propose jamais de poser la question à l'humain. Avertissante jusqu'au 02/11/2026 inclus, bloquante dès le 03/11/2026 ; pendant l'avertissement, le message se lit sous la réponse (l'humain le voit, la session non) et le journal des hooks porte le champ `critique`, qui mesure les faux positifs. *Non jugé* : une page produite par un générateur lancé en commande, un fichier écrit dans un worktree jetable du dossier temporaire puis intégré par git, l'écriture d'un sous-agent, une critique déléguée à un sous-agent dont seul le rapport revient, et le contenu d'une sortie redirigée vers un fichier.

**Un chemin de livrable cité tient en 116 caractères, sous `output\` comme sous le `forge\` d'un produit** (TF-1500, règle **S42**, 01/10/2026). Le chemin relatif, augmenté des 34 caractères du sidecar d'oracle, ne dépasse pas 150 caractères ; le fichier jugé lui-même se mesure de la même façon. Un espace de travail plus profond ne se rattrape pas par le nom : il se crée sur un chemin court, ou avec `core.longpaths` déclaré. Elle reste avertissante.

#### Chez un produit, le tour DIT ce qu'il remonte à la factory (S48, 17/09/2026)

**Ne rien remonter et n'avoir rien à remonter sont indiscernables** : c'est la loi transverse n° 3, l'oubli n'existe pas.

La règle n'exige aucun retour. Elle exige une ligne au bloc 9, dans l'une de ces trois formes :

- `Remontée à la factory : rien à remonter.`
- `Remontée à la factory : lot « <produit> - RETOURS - AAAAMMJJ<indice> » remis.`
- `Remontée à la factory : reste au produit, parce que <motif>.` (TF-1643, 14/10/2026)

**Chez un produit dont le client déclare un projet commun, une ligne de plus est prévue** (TF-2950, règle **S176**, v2.74.0, avertissante) : `Remontée au projet commun : rien à remonter.`, ou ce qui lui est remis (chemin, lot ou fichier nommé), ou `reste au produit, parce que <motif>`. Le pilot reconnaît le projet commun d'un produit comme `standardClientAudit` (`oracles\lib-mobilisation.mjs`, TF-2144) : le dossier `_<client>` qui contient le produit, à sa racine ou un niveau dessous, qui porte `CONVENTIONS-CLIENT.md` ou `STANDARD-AUDIT.json`. La ligne est **admise et jamais exigée** : le hook de fin de tour du projet commun la réclame au bloc 9, sous « Remontée à la factory ». Écrite, elle tranche comme la ligne de la factory, sinon S176 avertit ; absente, S176 le dit sans avertir. *Non jugé* : que ce qui est dit remis l'ait été.

**Un tour qui corrige une erreur de la session a quelque chose à remonter** (TF-1643, v2.37.0). Quand la restitution porte une correction (« correction d'une restitution précédente », une recommandation ou une décision retirée, « mon erreur », « je me suis trompé », « j'ai écrit à tort », des heures d'en-tête inventées), « rien à remonter » est refusé : la ligne nomme le lot remis, ou dit « reste au produit, parce que <motif> ». Le signal est un vocabulaire fermé, lu dans le texte. Une correction écrite autrement passe sans être vue, et c'est dit plutôt que promis.

**« Reste au produit » suppose un run ouvert** (TF-1982, v2.54.0, récidive de TF-1643 et TF-1644). Le lot d'un produit ne se compile qu'à la clôture d'un run : « reste au produit » n'est admis que si `forge\ledger.jsonl` porte un `run_open` que nul `run_close` ne suit. Sans run ouvert (ledger absent ou run clos), le tour remet son lot dans ce tour.

**Une correction d'infrastructure est une correction** (TF-1987, v2.54.0, récidive de TF-1643 et TF-1644). La recréation ou le redémarrage d'un conteneur, d'un service ou d'un moteur, et les commandes `docker rm`, `docker run`, `docker restart` que la restitution cite, interdisent « rien à remonter » comme une erreur corrigée. La lecture des commandes de la transcription, hors de ce que la restitution cite, n'est pas faite : S48 ne voit que le texte. Ces deux extensions de S48 sont avertissantes, comme S48 depuis le 26/10/2026.

**« Rien à remonter » est une réponse valide ; le silence ne l'est pas.** Une ligne qui ne tranche pas (« à voir ») est refusée comme l'absence de ligne. **Portée** : un produit, reconnu à son `forge\retours\` ; au pilot et dans une forge la règle se déclare sans objet. Elle joue quand la session du produit est déjà ouverte : c'est la seule pièce du canal qui ne coûte aucun geste de plus à l'humain. AVERTISSANTE à son entrée, comme la v2.5.0 le prescrit.

**BLOQUANTE depuis le 14/10/2026, et jugée pour la première fois au hook** (TF-1644, v2.37.0). Le hook passe désormais le dossier du tour à l'oracle (`--racine`). **Avertissante depuis le 26/10/2026** (v2.50.0, T2).

**Une friction du tour se consigne au ledger, quelle que soit la formulation de la ligne** (TF-2141, contrôle **FRICTIONS** du hook de fin de tour, v2.60.0, décision humaine D-172 (b) du 04/11/2026, retour RT-43 de Produit-84). S48 lit le texte de la restitution ; FRICTIONS lit la transcription du tour. Le hook y relève quatre frictions : une correction du porteur, le refus d'un hook avant outil, un retour bloquant du hook Stop, l'échec d'un oracle ou d'un test lancé. Il les écrit à chaque fin de tour dans `forge\frictions.jsonl`, et au pilot dans `.claude\frictions.jsonl` ; ces journaux ne se versionnent pas. Une correction se reconnaît à un vocabulaire fermé, borné à l'agent : « pourquoi tu… », « pourquoi … n'est pas … », « j'ai déjà demandé », « toujours pas », « c'est faux », « non, » en tête. Chez un produit, quand le tour porte une correction du porteur ou le refus d'un hook avant outil, « rien à remonter » exige un retour consigné au ledger depuis le message humain du tour. Sans lui, la restitution reçoit l'avertissement FRICTIONS, qui cite la friction. **Depuis la v2.62.0 (TF-2156), la règle vaut pour les trois formes de la ligne qui disent qu'il n'y a rien à lire au ledger** : « rien à remonter », « rien de neuf » et « reste au produit, parce que <motif> » (garder le retour au produit, c'est l'y écrire ; seul le lot nommé passe sans retour consigné). Le contrôle reste avertissant : la décision D-172 (b) ne le bloquerait qu'à 90 % de refus justes. Le remède est celui du `CLAUDE.md` du produit : consigner le retour au moment même (`python forge\ledger.py retour …`), puis nommer le lot ou dire « reste au produit, parce que <motif> ». Le refus de forme par le hook Stop et l'échec d'un oracle se journalisent sans être retenus. Le premier est déjà journalisé au pilot pour chaque produit. FRICTIONS est **avertissante**, et `--prejuger` la rend à la session avant l'affichage. *Non jugé* : une correction écrite hors du vocabulaire, une correction faite au tour d'avant, « reste au produit » sans retour au ledger (4 passages sur la période) et « rien de neuf » (4 passages), que S48 juge.

#### La dernière ligne : la réponse recommandée (S175, 30/11/2026)

**Quand le bloc 3 pose une décision à options ou que le bloc 8 porte une action `auto_ia` à lancer, la restitution se clôt par une ligne qui donne la réponse recommandée.** Elle vient après le bloc 9 et rien ne la suit :

```
Réponse recommandée : 247a, A2, A3
```

La ligne porte d'abord, pour chaque décision posée au bloc 3, son numéro collé à la lettre recommandée (« 247a ») : c'est la forme que le porteur tape et que `hook-lexique.mjs` consigne au registre des décisions. Elle porte ensuite le sélecteur de chaque action `auto_ia` du bloc 8 que la session recommande de lancer (« A2, A3 »). Une action déjà « programmée, départ : … » n'y figure pas, puisqu'elle partira seule, et une action `manuelle_*` non plus, puisque l'humain la fait lui-même. La ligne compte 12 sélecteurs au plus. Une décision rappelée en une ligne n'y figure pas : sa recommandation est dans le message qui l'a posée.

*Jamais une erreur, quel que soit l'outil.* La ligne est du texte ordinaire : un outil sans suggestion (terminal où elle est coupée, `claude -p`, Codex, Gemini, page web) l'affiche telle quelle, et l'utilisateur peut la copier. `oracle-synthese` la juge au statut **AVERT** : son verdict reste PASS, le hook de fin de tour la dit sous la réponse sans jamais refuser, et elle n'entre ni dans `BLOQUANTES` ni dans `BLOQUANTES_DATEES`. `--prejuger` la rend comme tout avertissement : la ligne s'ajoute, ou un motif s'écrit à l'appel (`--motif S175="<raison>"`). Le constat donne la ligne à écrire, calculée sur le bloc 3 et le bloc 8. Une réponse courte, un point d'étape et un point de suivi des agents ne posent ni décision ni action : ils n'ont pas de ligne.

*Ce que la règle juge.* La présence de la ligne, où qu'elle soit (la dernière position se prescrit, elle ne se juge pas : une ligne ajoutée après elle ne doit pas faire avertir), dès qu'une décision à options ou une action `auto_ia` hors « programmée » existe ; chaque décision posée présente avec une lettre ; chaque action citée présente au bloc 8 ; 12 sélecteurs au plus. *Non jugé* : que les actions retenues soient les bonnes, que la lettre soit celle de la recommandation écrite au bloc 3, et que l'outil reprenne la ligne. Le numéro est le suivant libre (S165) plus 10.

*Une action qui attend un tiers n'y figure pas non plus* (TF-2977, v2.74.0). L'action `auto_ia` que la réponse du porteur ne lance pas, parce qu'elle porte un motif d'obstacle (`dependance_externe`, `dependance_bloc_3`, `garde_fou`, `gate_gouvernance`), n'est ni comptée ni exigée dans la ligne. Seuls comptent une décision à options et une action « à lancer ».

## Ce qui bloque (v2.51.0 : T2, TF-1947 ; T4, TF-1949)

Le hook de fin de tour (`oracles\hook-restitution.mjs`, atteint chez un produit par `forge\hooks\factory.mjs restitution`) refuse une restitution pour trois motifs :

1. **un bloc toujours présent absent** : le bloc 0, ou l'un des blocs 1, 3, 4, 5, 8 et 9 (S1) ;
2. **une décision sans ses options** : moins de deux options étiquetées, ou une décision posée au format B sans son tableau « | Option | Ce qui se passe | Coût | Retour arrière | » (S4) ;
3. **chez un produit, une livraison sans les livrables de ses forges** (le verrou « livré », T4) : quand le bloc 0 ou le verdict déclare le produit livré, complet ou une clôture, chaque livrable que `references\CARTE-FORGES.json` du pilot exige d'une forge mobilisée à la dernière demande de la session qui restitue, dans `forge\mobilisation.jsonl`, est présent chez le produit (S85) : deux sessions d'un produit écrivent ce fichier, chaque ligne porte l'identifiant de sa session (TF-2045), et une ligne d'avant l'identifiant ne sert qu'en repli déclaré. Sans cette trace, la restitution est avertie jusqu'au 2026-11-02 et refusée ensuite (S86). Le remède : produire le livrable, ou écarter avec son motif la forge qui n'a pas servi, dans une nouvelle ligne de trace (`node <pilot>\scripts\mobiliser.mjs`, `--verifier` liste ce qui manque). Non rétroactif : une restitution datée d'avant le 2026-10-26 n'est pas jugée.

**Un tour qui n'a rien écrit reçoit un avertissement, pas un refus, sur S1 et S4** (D-291 (b), 16/12/2026). Du 05/11 au 17/11/2026, 63 refus sur 63 portaient sur la forme et aucun sur le fond, et 52 réponses refusées sont restées affichées à côté de leur réécriture. Quand `ecrituresDuTour` est vide (aucune écriture par outil, par commande, aucun commit, aucun agent qui écrit), le hook dit S1 et S4 sous la réponse, avec leur message précis, et la laisse passer ; un tour qui a écrit reste refusé. Les messages nomment le bloc absent par son numéro et son titre (« bloc 4 « Traité — avec sa preuve » absent »), et la décision fautive par son D-N, le début de sa question et sa ligne dans le message (« D-7 « Faut-il … ? » (ligne 41) : tableau d'options absent »). S4 ne juge qu'une décision posée : un bloc 3 qui dit « Aucune décision nouvelle ne vous revient », ou qui manque, ne le déclenche pas. `--prejuger` joue la même règle quand il retrouve le tour au transcript ; sans transcript, il juge comme un tour qui écrit et le dit.

Il refuse aussi, par exception, ce dont le refus protège un fait :

- **un verdict sans fait mesuré** (S3) : quand le bloc 2 est là, il porte un chiffre ou un compteur, sinon c'est un vert non mesuré ;
- **une exhaustivité sans « Mesuré sur »** (S82, et le contrôle COMPLÉTUDE pour un « oui » à une question de complétude), réponse courte comprise ;
- **un écran qui ne dit pas ce que dit le fichier jugé** (AFFICHAGE) : les décisions, les options, les sélecteurs, les acteurs et les faits du verdict de la synthèse déposée ;
- **une D-N nouvelle non réservée** (RÉSERVATION) : au registre du pilot depuis le 25/10/2026, au ledger d'un produit à partir du 01/11/2026 ;
- **un fichier servi écrit sans la critique d'implémentation** (CRITIQUE, TF-1913, v2.51.0) : un tour qui a écrit une page, une feuille de style ou un script livré à un navigateur (`.html`, `.css`, `.js`) sans verdict de `run-oracles-design`, joué dans le tour après la dernière écriture. Avertie jusqu'au 02/11/2026 inclus, refusée dès le 03/11/2026 ; la session la joue d'elle-même, le refus ne lui laisse jamais la proposer à l'humain (voir le bloc 9).

Aucun contrôle de secret ni de sécurité n'était bloquant à ce hook : il n'y en a pas à garder. Toutes les autres règles de ce gabarit **avertissent** : elles se disent en une ligne sous la réponse, se journalisent et ne font rien réécrire. Sont devenues avertissantes le 26/10/2026 : S6 (actions classées), S48 (remontée à la factory), S80 (énumération en liste), S83 et S84 (qui devaient bloquer le 28/10/2026), et les contrôles GESTE, DÉTAIL et PROCÉDURE. Le contrôle CRITIQUE, lui, entre le 26/10/2026 avertissant et devient bloquant le 03/11/2026 : la date se lit à `BLOQUANTES_DATEES` du hook. Le niveau Moyen, en essai, garde son juge de forme (`references\NIVEAUX.md`).

**Le lot dû d'un retour ne vise que les retours de la session destinés à une forge** (D-300 (b), 16/12/2026). Du 24/11 au 15/12/2026, une vingtaine de refus LOT (TF-2329) ont porté sur la forme : 4 visaient un retour écrit par une autre session, 5 ont forcé un lot que la Factory ne demandait pas. Le contrôle ne compte plus que les retours signés de la session du tour (ou non signés), et laisse sans lot celui que le produit garde : son champ `destinataire` du ledger ne nomme que le produit (« produit », « session », le nom du dossier du produit) ; un `generalite` « oui » devant ce même destinataire se contredit et reste compté. Un retour sans `destinataire`, un destinataire qui mêle produit et forge, ou un retour non signé de session reste compté : le refus est gardé quand la destination ne se lit pas.

**La langue des messages du tour se compte** (D-299 (b), 16/12/2026). Du 01 au 15/12/2026, environ 500 messages sont restés en anglais, surtout des messages d'étape (« Let me… », « Now I'll… ») et plusieurs réponses finales. Le hook compte les messages anglais du tour depuis le dernier message humain réel, étapes comprises, et dit sous la réponse « N messages du tour sur M … en anglais » : un avertissement LANGUE, jamais un refus. Le français est la langue par défaut (règle 12 des consignes globales du porteur) ; le code, les chemins et les citations gardent leur langue. Le compte ne juge que les phrases d'au moins 6 mots : une étape plus courte (« Now the edits. ») n'est pas comptée.

**Une valeur de secret dans la réponse se signale sous elle** (D-297 (b), volet fin de tour, 16/12/2026). Du 24/11 au 15/12/2026, environ 12 secrets sont apparus en clair dans des sessions, dont des mots de passe de production rendus par une commande puis répétés dans la réponse. Le hook passe la réponse finale à `oracles\lib-secrets-texte.mjs` et dit sous elle, en avertissement SECRET non bloquant, la forme et la ligne de chaque valeur (« adresse à identifiants, ligne 12 ») ; il ne recopie jamais la valeur. Il ne voit pas un secret sans forme reconnue (un mot de passe donné en prose, par exemple), ni les messages d'étape, ni le brouillon que `--prejuger` juge avant l'affichage.

## Règles de forme transverses

1. **Deux niveaux de puces au maximum.** Au troisième, on ne lit plus — on scanne.
2. **Prose bornée** : le récit tient en ≤ 400 mots. Les énumérations ne comptent pas : ce sont
   des faits, et les tronquer reviendrait à cacher un reste.
3. **Chiffres et chemins**, pas d'adjectifs : « 19/19 », « `output\03-etudes\…` ».
4. **Un échec se dit avec sa sortie**, un contournement se dit comme contournement.
5. **UN SECRET SE DÉSIGNE PAR SON EMPREINTE, jamais par sa valeur — et jamais par rien**
   (TF-0986, 08/09/2026). Un secret cité se
   désigne donc par ses **cinq premiers caractères et sa LONGUEUR** — « `26f12…`, 32 caractères » —
   et le relevé se fait **depuis l'exécution qui porte le secret**, jamais depuis le coffre, de
   sorte qu'aucune valeur ne transite par un poste de travail.
6. **UN MOT D'EXCLUSIVITÉ RESTREINT LE CONTENU DU LIVRABLE, pas seulement sa cible** (TF-0988,
   règle **S44**). Quand la demande humaine citée au bloc 6 porte « uniquement », « seulement »,
   « exclusivement », « rien que », « et rien d'autre » ou « only », la restitution déclare ce que
   le livrable contient **EN PLUS** du périmètre nommé — ou déclare qu'il ne contient rien d'autre.
   La doctrine couvrait déjà l'affaiblissement noyé dans un long message (TF-0176) ;
   ceci en est le SYMÉTRIQUE — l'**enrichissement non demandé** — et l'ajout « pour information »
   d'un complément hors périmètre est un écart, même utile : il se déclare AVANT la livraison, ou
   se pose en question d'une ligne.
   **Le mot se cherche dans la demande citée, et nulle part ailleurs** (TF-1489, 01/10/2026) : avant la première flèche d'une entrée, dans la colonne de la demande d'un tableau, ou après « vous avez demandé ». Un « seulement » que l'auteur écrit dans son « j'ai fait » ou son « pourquoi » n'engage pas la demande.
7. **UN REFUS PROUVE QU'UNE PORTE EST FERMÉE, JAMAIS QU'IL N'Y EN A QU'UNE** (TF-1189, règle
   **S25** durcie le 19/09/2026). Une incapacité d'accès déclarée porte les **codes de retour de
   deux FAMILLES de chemins** au moins — une famille étant un préfixe d'URL ou un scope distinct,
   pas une variante du même : `…/myorg/groups/…` et `…/myorg/reports/…` sont deux familles,
   `…/groups/{id}/reports` et `…/groups/{id}/reports/{id}` n'en sont qu'une — ou bien la
   déclaration qu'un seul chemin existe **cite la source qui l'établit**, la documentation de la
   plateforme. Dès que la restitution cite des appels, **ce sont eux qui font foi** :
   elle ne peut plus se payer de mots au-dessus de ses propres traces.
8. **UNE BARRE VERTICALE DANS UNE CELLULE DE TABLEAU S'ÉCHAPPE : `\|`, même entre accents graves**
   (TF-1427, règle **S18**, 28/09/2026). Un tableau se découpe en cellules avant toute mise en
   forme. Écrite telle quelle dans une cellule, `2>/dev/null || echo 0` y ouvre deux cellules de
   plus : la ligne s'affiche décalée et perd ses dernières colonnes. Échappée, la barre s'affiche
   comme un caractère et la ligne garde sa forme. S18 compte les cellules de chaque ligne des
   blocs 3 et 8 contre l'en-tête de son tableau : une cellule en trop nomme la barre à échapper,
   une cellule absente se complète, vide s'il le faut.
9. **UN PARAGRAPHE DE PROSE S'ÉCRIT SUR UNE SEULE LIGNE SOURCE** (TF-1494, règle **S54**, 01/10/2026). La prose de la synthèse d'ouverture, des blocs et de l'introduction du guide ne se coupe jamais à la main. Un paragraphe tient sur une ligne, si longue soit-elle, et une ligne vide le sépare du suivant. Les listes, les tableaux, les citations et le code gardent leur forme : S54 ne juge que la prose. Elle entre avertissante. Ce gabarit est lui-même encore coupé à la main hors de ses ajouts du 01/10 : sur ce point, ne l'imite pas.
10. **UNE DEMANDE REMISE À UNE ÉQUIPE TIERCE SUIT SA FORME, ET UN ÉCART NE SE DIT PAS « NORMAL »** (TF-1517, TF-1544, TF-1603, TF-1604, TF-1513, TF-1511 ; décision du 12/10/2026). Toute demande citée pour une équipe qui n'est pas la nôtre suit `gabarits\DEMANDE-TIERCE.md` : quatre parties (Prochaines étapes, Statut et impacts des actions, Étapes suivantes, Vérification finale), un statut de trois phrases et quatre-vingts mots au plus, aucun nom de personne, aucun droit d'administration même temporaire, aucun compte ou commande personnelle imposés, aucun renvoi à un message précédent. Elle se contrôle par `node gabarits\oracle-demande-tierce.mjs <fichier> --noms <liste>` avant remise. Un état qui contredit le résultat décrit par le commanditaire se restitue comme un écart à fermer, jamais comme « normal », « attendu » ou « voulu » ; `oracles\oracle-ecart-normal.mjs` signale ces mots à côté d'un code d'erreur, sans bloquer.
11. **UN DÉNOMBREMENT D'IMPACT DIT SON FILTRE ET SON PÉRIMÈTRE** (TF-1648, 14/10/2026). Un compte de ce qui est touché (projets, dépôts, pipelines, services, utilisateurs) dit sur quoi il a été relevé et ce qui l'a filtré : « 2 projets sur 3 relevés, runs en échec seulement ». Un compte filtré sur l'issue ne s'écrit jamais comme le périmètre touché : il s'écrit « N ont échoué », et le périmètre se relève sans filtre avant d'être restitué. *Revue, non mécanisée*.
12. **UNE PRÉCONISATION SUR UN DÉFAUT DE PARC NOMME SA CAUSE COMMUNE ET UNE ACTION DE CLASSE** (TF-1650, 14/10/2026). Quand un même défaut se retrouve dans plusieurs produits, pipelines ou dépôts, la fiche de diagnostic et la restitution nomment la cause commune (une source recopiée, un gabarit absent ou ignoré, une valeur dupliquée) et proposent au moins une action de classe : une source unique, ou une garde qui empêche la réintroduction. Les correctifs produit par produit restent permis ; ils se déclarent provisoires et nomment l'action de classe qui les remplacera. *Revue, non mécanisée* : reconnaître que deux actions corrigent le même défaut, et qu'une source commune existe, demande de lire le parc, pas le texte.
13. **UN SIGLE SE RÉSOUT PAR SA SOURCE AVANT D'ÊTRE ATTRIBUÉ** (TF-1651, 14/10/2026). Un sigle de pipeline, de dépôt ou de ressource ne se rattache à un produit qu'après avoir été lu dans sa source : le dépôt, la définition du pipeline, l'inventaire de la ressource. La restitution cite cette source à côté de l'attribution ; un sigle non résolu se dit non résolu. *Revue, non mécanisée* : la justesse d'une attribution ne se lit pas dans le texte.

## Ce que la restitution ne fait jamais

- Inventer une posture (« utilisateur exigeant », « expert ») pour juger le livrable — le
  jugement vient des oracles, pas d'un rôle incarné (étude personas du 13/08).
- Annoncer un ✓ sans oracle exécuté.
- Faire disparaître un bloc toujours présent (0, 1, 3, 4, 5, 8, 9) plutôt que de le dire vide.
- Relancer une boucle non bornée « jusqu'à satisfaction » — les bornes vivent dans les
  références (G-2 ; ≤ 5 cycles depuis le 14/08), pas dans un ressenti.

## Forme dégradée — CLI, oracle, recette

Un outil qui imprime au terminal tient la **même structure, en trois blocs seulement** : en-tête horodaté · verdict en une ligne · restes classés par acteur. Les décisions, écarts, risques et traces relèvent de la restitution écrite, pas d'une sortie machine — mais **l'horodatage et le verdict, eux, sont exigibles partout**. Les règles S11 à S14 ne s'y appliquent pas non plus : elles jugent un fichier, et une CLI n'en écrit pas.

## Point d'étape — un tour de travail dont le résultat n'est pas encore mesurable (TF-0979)

**Le point d'étape est une forme JUGÉE**, et c'est ce qui le sépare d'une exemption. Il s'ouvre seulement sur un tour de travail dont le résultat n'est pas encore mesurable, et il le DÉCLARE en tête, par la mention **`point d'étape`** dans le bloc 1 :

- **blocs 1, 4 et 8 obligatoires et pleins** — l'en-tête horodaté, ce qui a été traité avec ses
  preuves exécutées, et les prochaines actions par acteur ;
- **bloc 2 remplacé par une ligne unique** : « ce qui reste à mesurer, et par quoi » — la mesure
  attendue et l'outil qui la rendra, jamais un verdict partiel présenté comme un verdict ;
- **blocs 3, 5, 6, 7 et 9 admis en une ligne** s'ils sont vides, comme partout ailleurs (loi n° 3).

**Et depuis le 17/09/2026, un juge la reconnaît** (TF-1182). Ce qui est jugé désormais : le bloc 2 est admis sous son titre de mesure (S1) ; S3 y cherche la MESURE ATTENDUE et L'OUTIL QUI LA RENDRA — une commande, un oracle, un fichier — à défaut d'un verdict chiffré ; et **S50** exige les blocs 1, 4 et 8 PLEINS, sans quoi la mention au bloc 1 ne serait qu'une exemption déguisée en forme jugée. S50 est AVERTISSANTE à son entrée.

Un point d'étape ne clôt rien : le tour qui reçoit la mesure rend la restitution complète, et c'est elle qui porte le verdict. *Deux points d'étape de suite sur le même sujet sans mesure entre eux sont un reste, pas un avancement* — la seconde fois, le bloc 5 porte l'attente avec son motif.

**L'outil qui rendra la mesure déclare sa durée de vie** (TF-1579, règle **S67**, 13/10/2026). Une veille ou une tâche de fond lancée par la session s'éteint avec elle. Une promesse de prévenir (« je vous préviens », « je vous tiens informé ») portée par une mesure en cours nomme donc, dans son paragraphe, un porteur qui survit à la session : planificateur, tâche planifiée, routine, CI. À défaut, le bloc 8 dit qui relance la mesure, et quand. Une veille de session écrit aussi chaque relevé dans le produit ou au registre, pour qu'un relevé non lu reste lisible après elle. Avertissante. *Non jugé* : que le porteur nommé existe et tourne.

## Deux formes que le bloc 3 admet, et une qu'il refuse (TF-0568, 0572, 0573 — 24/08/2026)

**La mise en page ne fait pas la conformité (TF-0568).** Le bloc 3 accepte QUATRE mises en page de la même décision — puce unique, options en puces filles, options en tableau séparé, tableau sans puce — et rend le même verdict aux quatre.

#### L'ANATOMIE d'une décision, dans cet ordre exact (30/08/2026, v2.13.0)

Une décision s'écrit donc ainsi, et l'ordre fait partie de la forme.

```
> **D-5 — <la question, posée comme une question, avec son point d'interrogation> (TF-####)**
>
> - **De quoi s'agit-il** : <l'objet, nommé>
> - **Le problème** : <ce qui est en jeu, un ou deux chiffres>
> - **Pourquoi vous** : <le motif qui revient à l'humain>
> - **Recommandation : (a)** — <pourquoi>. Source consultée : `<le document>`.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) … | … | … | … |
| (b) … | … | … | … |
| (c) … | … | … | … |

> **Sans réponse** : (c) …
```

*Depuis la v2.41.0 (17/10/2026), ce squelette est celui du format B* — section « Le format B » plus haut, règle **S78**. Avant elle, le rappel était une prose libre et le tableau portait `Option` · `Coût` · `Exclusions` : les restitutions déjà écrites sous cette forme restent lisibles et ne se réécrivent pas.

**La décision est un BLOC DE CITATION, pas une puce**. Le chevron ouvre le titre, le rappel et la recommandation ; le tableau vit ensuite AU NIVEAU DU DOCUMENT, pleine largeur, hors de la citation ; une dernière ligne citée porte le repli.

Cinq points, et chacun a sa raison :

1. **L'identifiant est `D-N`**, et **N ne repart pas à 1 dans une même session**. Une décision
   posée au troisième tour et reprise au cinquième garde son numéro : c'est ce qui permet de
   répondre « D-7 (a) » sans ambiguïté trois messages plus tard. La règle **S30** admet la forme
   au tiret depuis le 30/08.
2. **Le titre est une QUESTION.** Un groupe nominal nomme un sujet ; une question appelle une
   réponse. Le lecteur sait ce qu'on attend de lui avant d'avoir lu les options.
3. **La recommandation et sa source viennent AVANT le tableau.** Le lecteur qui fait confiance
   s'arrête là ; celui qui veut vérifier lit le tableau. L'inverse l'oblige à traverser trois
   options pour découvrir laquelle on lui propose.
4. **Le tableau porte les options, jamais l'instruction.** Quatre colonnes depuis la v2.41.0, dans cet ordre :
   `Option` · `Ce qui se passe` · `Coût` · `Retour arrière` (format B ; avant elle, `Option` · `Coût` · `Exclusions`). Le coût s'écrit en complexité × durée ou
   en effet concret, **jamais en jours** (S10). Contrôle : **S31** et **S78**.
   **Une option qu'une contrainte connue rend impossible le dit dans sa colonne `Ce qui se passe`** (`Exclusions` avant la v2.41.0) (TF-1496, 01/10/2026). Elle cite la contrainte : un garde-fou de plateforme du registre `references\GARDE-FOUS-PLATEFORME.json`, une décision humaine, ou une parole de l'humain inscrite comme contrainte. Elle ne se présente jamais comme une option plus chère. Avant de poser les options d'un déploiement, relis les contraintes connues du produit (`ETAPE-MEP.md`, porte M-11 et § 1 ter). *Mécanisé par S58 depuis la v2.34.0 (TF-1533, 02/10/2026)*, dans sa forme bornée : voir qu'une option HEURTE VRAIMENT la contrainte citée reste un jugement humain ; ce qui se joue, c'est qu'un garde-fou documenté au bloc 4 ou au bloc 5 soit repris par au moins une option du bloc 3.
5. **La ligne de repli ferme la décision.** Ne pas trancher est une option, et elle s'applique
   toujours : la taire fait croire que ne rien faire est sans effet. Contrôle : **S32**.

Les points 4 et 5 sont désormais **mesurés**. Les points 1 à 3 restent des défauts de rédaction : juger la place d'une phrase reviendrait à imposer une typographie, ce que la clause suivante interdit depuis le 24/08.

#### La forme PAR DÉFAUT du bloc 3 est le tableau d'options (30/08/2026)

Les quatre mises en page restent ADMISES — TF-0568 tient, et sa raison n'a pas changé. Ce qui s'ajoute est un **défaut** au sens propre : à contenu égal, on rend le tableau.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) la réponse, une ligne | la conséquence concrète du choix, et ce qu'il ne fait pas | son coût, en complexité × durée ou en effet | possible et comment, impossible, ou sans objet |

Le reste de la décision vit hors du tableau, avant lui : le rappel du sujet, la recommandation et sa source, puis, après, la recommandation motivée et l'option par défaut. Le tableau porte les options, jamais l'instruction.

**Pourquoi un défaut plutôt qu'une règle.** `oracle-synthese` continue donc de rendre le même verdict aux quatre, et ce défaut ne s'exécute pas — il se lit. **C'est une limite assumée** : rien ne mesure qu'il est suivi, et l'oracle déclare déjà en `non_juge` qu'il ne voit pas la stabilité d'un tour au suivant, faute de conserver l'état du tour précédent.

**Le CHAPEAU COMMUN, quand un dossier porte plusieurs décisions d'une même histoire (TF-0573).** Le bloc 3 admet une **prose de tête**, avant la première décision, qui porte l'histoire une fois : le problème, sa chaîne causale, ce qui est en jeu. Présente et substantielle (40 mots au moins), elle abaisse le rappel dû par décision de 25 à **12 mots** — le delta suffit, puisque le contexte est écrit juste au-dessus et non supposé. Douze mots restent dus : il faut nommer DE QUOI cette décision-là parle, sinon on retombe sur l'étiquette.

Le bloc 0 ne remplace pas ce chapeau et ne le peut pas : il tient l'état, la conséquence et l'attendu en un paragraphe, pas l'exposé d'un problème et de sa chaîne causale.

**Ce qu'il refuse : le désignateur non glosé (TF-0572, S23).**

**La règle porte sur l'USAGE, pas sur la naissance** : *un désignateur court employé plus d'une fois porte sa glose à son PREMIER emploi.* Quatre mots suffisent — « V1 (plausibilité de la commune) », « V1 — plausibilité de la commune », ou une ligne de tableau « | V1 | plausibilité de la commune | ». Sans glose il n'existe pas pour le lecteur, et l'écrire c'est écrire pour soi. Seul `TF-####` est exclu : il est déjà tenu par S14 (obligatoire sur une action), S15 (interdit comme sujet) et S20 (glosé). `R-52`, `V4`, `A1`, `EA6` ne le sont pas — le lecteur n'a pas nos référentiels sous les yeux.

## Portée — où cette consigne s'applique, et comment elle y arrive (TF-0571, 24/08/2026)

**Une doctrine n'existe que là où son mécanisme est installé.**

**Les trois pièces, et ce que chacune vaut seule.** Il faut les trois, et l'oracle les nomme séparément pour que le remède soit précis :

| Pièce | Chez le produit | Sans elle |
|---|---|---|
| le juge | `forge\hooks\factory.mjs` | aucune fin de tour n'est jugée : la doctrine est un vœu |
| le câblage | `.claude\settings.json` portant le hook | le juge est là et jamais appelé — le pire état, il donne confiance sans rien faire |
| le texte | `forge\RESTITUTION.md` (copie de ce fichier) | le juge refuse sans que rien n'apprenne la forme : l'agent devine |

**Comment elle arrive** : par l'héritage, jamais par bonne volonté. Les trois pièces sont déclarées dans `gabarits\HERITAGE.json`.

**Et depuis le 30/08, elle arrive TOUTE SEULE, à l'ouverture de session du produit.** Décision humaine du 30/08, voie (a) : `oracles\hook-ouverture.mjs` RECOPIE lui-même, au démarrage de la session du produit, tout artefact déclaré en **copie identique** — donc ce fichier —, dit lesquels il a écrits, puis se juge. Ce n'est pas le pilot qui écrit chez le produit : ce hook s'exécute DANS le produit, lancé par la configuration du produit ; le pilot ne fournit que la source.

**Qui écrit chez le produit** : le produit. « Ne touche pas les produits, seuls les produits se modifient eux-mêmes » (mandat humain du 23/08). Le pilot NOMME l'état d'installation (`oracles\oracle-portee-doctrine.mjs`, PD1-PD2) et **ne bloque pas dessus** : un contrôle qui échoue sur ce qu'il ne peut pas faire réparer apprend à être contourné. Le remède est toujours un run demandé au produit.

**Un dépôt sans `forge\` est HORS doctrine, et c'est un fait, pas une faute** : il n'a jamais été instancié. Une session qui y travaille ne recevra ni consigne ni juge — et doit le savoir avant de rendre son premier message.

### Quels messages sont jugés, et les CINQ seules exemptions (TF-0904, 08/09/2026 ; TF-0990 et TF-1182 en ont ajouté deux)

**Est jugé** : tout tour de travail, c'est-à-dire, depuis la v2.49.0 (26/10/2026, D-75 (c)), **tout tour qui a ÉCRIT** — un appel Write, Edit, MultiEdit ou NotebookEdit hors du dossier temporaire (v2.55.0) ; une écriture par commande hors du dossier temporaire (redirection, `tee`, `sed -i`, `Set-Content`, destination d'un `cp` ou d'un `mv`…) ; un commit, un push ou une autre commande à effet ; un agent ou un outil connecté qui écrit. Le nombre de commandes de LECTURE ne compte plus (`references\NIVEAUX.md`, « Réponse courte sans écriture ») · **tout message final portant un VERDICT** (vocabulaire fermé : verdict, conforme / non conforme, garanti, exhaustif, `PASS`, `FAIL`, recette verte / rouge / exécutée) · **tout message final de plus de 150 mots**.

**AUCUNE EXEMPTION NE S'APPLIQUE À UN TOUR DE TRAVAIL, quelle que soit la longueur du message** (TF-0978, 08/09/2026). Les exemptions ci-dessous sont des propriétés du MESSAGE — sa longueur, son vocabulaire — alors que la jugeabilité est d'abord une propriété du TOUR. Le critère « tour de travail » se teste EN PREMIER et rien ne l'affaiblit : un tour qui a écrit un fichier, produit un commit ou lancé une commande à effet est jugé, même rendu en cent mots. Sur un tour de travail dont le résultat n'est pas encore mesurable, la forme n'est pas l'exemption : c'est le **point d'étape** (§ dédié).

**Les huit exemptions, et rien d'autre** — écrites ici pour qu'on ne les élargisse pas en silence, et tenues par `oracles\hook-restitution.mjs` (fonctions `jugeable` et `jugerFormeMoyen`, recettes double sens) :

| Exemption | Ce que c'est | Borne |
|---|---|---|
| accusé de réception | « c'est noté », « je m'en occupe » | 250 mots au plus ET aucun mot de verdict |
| réponse courte | une information rendue sans jugement, par un tour qui n'a rien écrit, quel que soit le nombre de commandes de lecture (v2.49.0) | 250 mots au plus (v2.55.0, D-101 (b)), aucun mot de verdict, aucune décision `D-N` ni action `A-N` posée ; un « oui » à une question de complétude ou une affirmation d'exhaustivité y porte sa ligne « Mesuré sur » (COMPLÉTUDE, S82), sinon refus court, sans restitution exigée |
| question rendue à l'humain | `bloque_question` — la session s'arrête pour demander | le texte finit par « ? », fait 60 mots au plus ET ne pose ni décision `D-N` ni action `A-N` |
| rien de neuf | une notification de tâche de fond, un rapport reçu et rien d'autre | les TROIS absences : aucun mot de verdict, aucune décision `D-N`, aucune action `A-N` — et 250 mots au plus |
| relais d'avancement | l'émission d'un agent de campagne répercutée à l'humain (TF-0252), au fil d'un tour déjà restitué | les TROIS absences, 250 mots au plus, ET rien d'écrit depuis le dernier affichage : zéro écriture, moins de quatre commandes |
| réponse outillée (niveau Moyen, en essai depuis le 01/10/2026) | une recherche de diagnostic ou d'explication, déclarée « Niveau : Moyen » en première ligne (`references\NIVEAUX.md`) | AUCUN EFFET dans le tour (écriture hors du dossier temporaire, commit, commande à effet, outil connecté qui écrit, agent qui peut écrire, fichier du dépôt modifié) ; 4 pièces dans l'ordre, 400 mots au plus ; au premier effet, le tour est jugé ici en entier |
| point de suivi des agents (S116, 12/11/2026, D-209 (a)) | le point que le hook `suivi-agents` fait écrire toutes les 15 minutes tant qu'un sous-agent tourne | première ligne exactement « Suivi agents », au moins une ligne d'agent mesurée (état et âge en minutes), aucun titre, aucune décision `D-N` ni action `A-N`, 60 lignes au plus ; ET rien d'écrit dans le tour ou depuis le dernier affichage. Aucune borne de mots ni de verdict : les tâches d'un agent portent souvent « PASS » |
| attente d'une tâche d'arrière-plan (TF-1649, 14/10/2026) | une commande ou un agent lancé en arrière-plan dans le tour tourne encore, et le message dit qu'il l'attend | une tâche lancée dans le tour et non revenue au transcript ; 3 lignes et 60 mots au plus ; un mot d'attente ; les TROIS absences. La restitution du tour vient avec le résultat, sur le message qui suit la notification de fin |

**Le relais d'avancement, et pourquoi la borne n'est pas la longueur** (TF-1182, 17/09/2026). *L'invariant tient en une phrase : on juge un RENDU, et un rendu porte du travail que personne n'a encore vu.* Ce qui a été écrit avant le dernier texte affiché a déjà été jugé sur ce texte-là. **Le trou de TF-0978 ne se rouvre pas** : une seule écriture intercalée entre les deux affichages, et le même message de trois lignes redevient un rendu de fin de tour, jugé comme tel.

**L'attente d'une tâche d'arrière-plan est différée, pas exemptée** (TF-1649, 14/10/2026). La notification de fin d'une tâche n'est pas un message humain : elle rouvre le MÊME tour, et le message qui la suit est jugé avec tout le travail du tour. Le trou de TF-0978 ne se rouvre donc pas. Le juge lit la tâche au transcript, par son identifiant de lancement et sa notification de fin ; une attente sans tâche lancée, une tâche revenue ou un message qui porte un verdict redeviennent jugés. Cette exemption vaut pour la session de l'humain, que le harnais rouvre à la fin de la tâche ; un agent de campagne, lui, ne rend jamais la main sur une attente (`gabarits\AGENT-CAMPAGNE.md`, TF-1132).

**L'exemption « rien de neuf » et ses trois lignes** (TF-0990, 09/09/2026). La forme est NORMALISÉE — trois lignes, pas une de plus :

1. **ce qui est arrivé** (l'événement, daté) ;
2. **ce que cela ne change pas** (le dépôt, les verdicts en place) ;
3. **ce qui reste attendu de l'humain** — ou la déclaration que rien ne l'est.

Et elle est BORNÉE par les trois absences, qui sont mécanisables et que `jugeable` teste désormais : *un message court qui pose une décision `D-N` ou une action `A-N` n'a rien d'un accusé de réception* — il demande un geste, donc il est jugé.

**Pourquoi le seuil est HAUT (250 mots depuis la v2.55.0) et non bas.** Le seuil se baissera quand le corpus sera propre, comme les règles avertissantes se durcissent.

## Contrôle

**Trois bornes de domaine, écrites parce qu'elles ont été trouvées en jouant les règles neuves sur une restitution RÉELLE, le 22/08** — et chaque fois le défaut était celui de la règle NEUVE, jamais celui de l'auteur :

- **une ligne de tableau se juge AVEC son en-tête.** En forme de puce, le motif d'une action vit
  dans la puce ; en forme de TABLEAU — la forme réclamée trois fois par le lecteur — il vit dans
  la COLONNE, donc dans l'en-tête ;
- **S8 est bornée aux blocs qui AFFIRMENT** — verdict, traité, actions.
  **Un oracle qui refuse la formulation qu'un gabarit prescrit met le GABARIT en défaut** ;
- **S8 ignore la tournure conditionnelle de S19.** « si rien n'est fait » contient le mot
  « fait », que S8 lisait comme une affirmation de complétion sans preuve.

**Exécuté** : `node oracles\oracle-synthese.mjs <synthese.md>` — règles S1-S56 binaires, fixtures double sens au self-test, 105 cas.

**Calibration mesurée d'une règle neuve (08/09/2026)** — une règle entre au gabarit avec son TAUX d'accusation relevé sur le corpus réel, jamais supposé. *Le taux fait partie de la livraison, au même titre que la fixture rouge.* La reconnaissance d'une DEMANDE DE PROCÉDURE, qui rendait S53 bloquante au hook jusqu'à la v2.49.0, est avertissante depuis la v2.50.0 (contrôle PROCÉDURE). **Proportionnalité** : depuis la v2.50.0 (T2), la section « Ce qui bloque » fait foi. La règle d'avant (v2.5.0, S48 ajoutée le 14/10/2026 par TF-1644 : bloquantes S1, S3, S4, S6, et S48 chez un produit) a vécu jusqu'à la v2.49.0 ; tout le reste — S17 à S20 comprises — entre en AVERTISSANTE, dit en une ligne sous la réponse et jamais réécrit. Une restitution qui viole une règle est un défaut de forme, signalé comme tel et corrigeable. Mise à jour = nouvelle version + date.

**Appelants (R-35, TF-0249)** — la consigne est chargée et JOUÉE, jamais laissée à la mémoire : clôture de run (pas 7, `ETAPES-RUN.md`) · fin de campagne (`AGENT-CAMPAGNE.md` §Synthèse) · fin de mandat (`RUN-MANDAT.md`) · noyau §Parallélisme. Dans tous les cas la synthèse s'écrit EN FICHIER, passe `oracle-synthese` et ne s'affiche qu'après son verdict — un message de chat ne passe devant aucun contrôle, un fichier si.

**Préjuger, puis afficher : la seule parade au doublon** (TF-1647, TF-1666, v2.37.0). Le hook de fin de tour juge le message APRÈS son affichage ; un refus laisse la version rejetée à l'écran, et la réécriture s'affiche dessous. Le mécanisme est assumé depuis TF-0677 (26/08/2026) ; ce qui se réduit, c'est la fréquence. Toute restitution complète s'écrit donc d'abord dans un fichier du dossier temporaire, se juge par `node oracles/hook-restitution.mjs --prejuger <fichier>` (chez un produit : `node forge/hooks/factory.mjs restitution --prejuger <fichier>`), se corrige jusqu'à l'exit 0, et s'affiche ensuite telle quelle. La commande rend le verdict bloquant du hook sur ce texte, avec les mêmes règles et le même dossier de projet ; elle ne voit pas les contrôles qui lisent le tour (réponse à un mot de décision, procédure demandée). Depuis la v2.38.0 (TF-1720), elle relit le transcript de la session (`--transcript <chemin.jsonl>`, ou l'identifiant de session que Claude Code passe à ses commandes), choisit la synthèse déposée comme le hook et compare le brouillon à elle : le refus AFFICHAGE arrive avant l'affichage. Sans transcript retrouvé, la sortie dit « non joué ». Le journal du hook porte un champ `prejuge` qui mesure l'adoption, et un refus d'un tour sans préjugement le dit comme un défaut distinct.

**Où, et sous quel nom** (TF-1510, 13/10/2026). Au pilot : `output\04-plans\`, « Digit-AI - Synthese <Objet> - AAAAMMJJ<indice>.md ». Chez un produit : sous `output\`, « <Marque> - Note Synthese <Objet> - AAAAMMJJ<indice>.md ». Trois contrôles se croisent là, et ce nom est le seul qui les tient ensemble : R-2 d'`oracle-conformite-projet` refuse un fichier marqué `destinataire: humain` hors de `output\` et `docs\` ; R-25 lit le type au premier mot du deuxième segment, et `Note` est au registre des types quand `Synthese` n'y est pas ; le hook de fin de tour reconnaît la synthèse du tour au mot « synthese » ou « restitution » de son nom. Faute de nom qui tranche, il retient le dernier fichier marqué du tour, jamais un document de `docs\projet\`, que son gabarit marque `destinataire: humain` (TF-1720).

**Et l'AFFICHÉ est ce fichier, pas son résumé (TF-0891, 07/09/2026).** Quand une synthèse a été déposée dans le tour, le message rendu à l'écran reprend ses blocs 3 et 8 **en entier** : le tableau des options, la ligne de repli, les sélecteurs `D-N` et `A-N`, les acteurs du vocabulaire gelé (`auto_ia`, `manuelle_dev`, `manuelle_utilisateur`). Ce sont les cinq propriétés que `hook-restitution.mjs` compare, et un écart y est **BLOQUANT** — non par formalisme, mais parce qu'une décision absente de l'écran ne peut pas être prise et qu'un acteur remplacé par « vous » ne dit plus à qui la ligne appartient. *La longueur n'est jamais un motif de condensation.* Ce qui s'abrège légitimement, c'est la prose ; jamais ce sur quoi le lecteur TRANCHE.

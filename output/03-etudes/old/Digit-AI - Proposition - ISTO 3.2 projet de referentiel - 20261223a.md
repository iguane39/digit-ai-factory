---
role: projet de référentiel ISTO 3.2, écrit sur la décision D-320 (a) du porteur du 23/12/2026 ; rien n'est appliqué
destinataire: humain
lecteur: porteur de la Factory Digit-AI, qui valide ce texte avant toute application
---

# ISTO 3.2 — projet de référentiel — 20261223a

Écrit pour le porteur de la Factory, sur sa réponse « 320a » du 23/12/2026 à la
[fiche du 22/12](Digit-AI%20-%20Constat%20et%20precos%20-%20ISTO%20face%20a%20ses%203%20objectifs%20-%2020261222k.md).
Ce projet complète `references/INTENTION.md`, version 3.1.1, par les 5 actions de la fiche. Rien n'est appliqué : votre
accord sur ce texte lance la campagne décrite à la section « La mise en œuvre ».

## Ce qui change pour vous

À chaque demande de travail, vous verrez la capture de votre demande, dans vos mots, avant la première écriture. Dès
que le travail compte plusieurs éléments ou un choix contestable, vous verrez aussi le fil, qui dit ce qui sera produit
et pourquoi. Avant la remise, un relecteur qui n'a pas écrit le livrable suit ce fil dans les 2 sens. Une question
simple se traite comme aujourd'hui.

| Votre objectif du 22/12/2026 | Réponse de la 3.2 | Où |
|---|---|---|
| « analyser et comprendre les intentions de l'utilisateur lors de ses demandes » | la capture s'écrit et s'affiche à la réception ; une pièce citée reprend vos mots exacts | section 1 |
| transposer en « une stratégie, une tactique et des opérations » | le fil : un tableau d'une page, une ligne par effet visé | section 3 |
| « s'assurer du fil de bout en bout dans les 2 sens » | le fil accompagne chaque agent et chaque exigence ; le relecteur le suit à la descente, puis à la remontée | sections 3 et 4 |

Trois choses ne reviennent pas : l'obligation d'une cascade au format JSON, son contrôle à 20 règles dont 16 bloquaient,
et le test rétro joué par l'auteur. La 3.2 n'ajoute aucun refus : ses contrôles rappellent, comptent et avertissent.
Chaque ajout nomme ce qu'il retire, au tableau des contreparties.

---

## ISTO — servir l'usage du demandeur

Référentiel versionné (loi n° 4, daté-éditable) — **version 3.2.0, projet du 23/12/2026**. Elle complète la 3.1.1 du
22/12/2026, sur la décision D-320 (a) du porteur du 23/12/2026. La capture se déclenche à la réception de la demande. La
transposition revient sous la forme d'un fil d'une page, qu'un relecteur suit dans les 2 sens. Porté par la **loi
transverse n° 7** du noyau ; né du retour humain du 01/09/2026 (TF-0791). Les versions 1.0.0 à 3.1.1 restent lisibles
dans l'historique git de ce fichier.

ISTO porte de nouveau ses 4 niveaux : Intention, Stratégie, Tactique, Opération. L'Intention est la capture de la
section 1. La Stratégie, la Tactique et les Opérations sont les colonnes du fil de la section 3.

### Le principe — *inchangé*

Un livrable réussit quand son destinataire peut faire ce pour quoi il l'a demandé, sans redemander. La lettre de la
demande est un indice de cet usage, pas sa mesure.

### Le fait fondateur — *inchangé*

Le 01/09/2026, une étude a répondu à ses 8 questions écrites et passé ses contrôles de forme. Son destinataire l'a
refusée : « Le problème est que cette étude n'explique rien. Je ne sais pas ce qu'on peut faire avec ces outils […]
pourquoi 6 marchés et pas 7 ». Il voulait comprendre pour décider lui-même ; personne ne le lui avait demandé.

### Les objectifs fixés par le porteur — *nouveau*

Le 01/09/2026 : « Intention > Stratégie > Tactique > Opérationnel, puis test rétro dans l'autre sens pour s'assurer que
le résultat correspond à l'intention initiale de l'utilisateur. À appliquer sur tous types de demande ». Le 22/12/2026,
3 objectifs. Le premier : « analyser et comprendre les intentions de l'utilisateur lors de ses demandes ». Le deuxième :
les transposer en « une stratégie, une tactique et des opérations ». Le troisième : « s'assurer du fil de bout en bout
dans les 2 sens ».

### Le parcours d'une demande — *nouveau*

Cinq moments, de la réception à la mesure.

| Moment | Ce qui se fait | Par qui | Section |
|---|---|---|---|
| À la réception | la capture : 4 pièces, dans les mots du demandeur | la session, qui l'affiche | 1 |
| Avant de produire | le fil : pour chaque effet visé, le choix retenu et les éléments à produire | la session ; le porteur l'accorde sur un travail à enjeu | 2 et 3 |
| Pendant | chaque agent et chaque exigence portent leur ligne du fil | la session | 3 |
| Avant remise | l'usage est essayé, puis le fil suivi dans les 2 sens | un relecteur qui n'a pas écrit le livrable | 4 |
| Après | les retours révisent la capture et le fil ; la mesure dit si la méthode sert | la session et le porteur | 5 et 6 |

### 1. Capturer avant de produire — *modifié*

Quatre pièces, chacune citée dans les mots du demandeur ou marquée « déduite » :

| Pièce | La question | Exemple |
|---|---|---|
| Usage | Qui va agir avec le résultat, pour faire quoi juste après, avec quels outils et quel savoir-faire ? | « je choisis les marchés à couvrir, sans écrire de code » |
| Critère de succès | À quoi le demandeur verra-t-il que c'est bon ? Un exemple réussi, un contre-exemple si possible. | « je sais pourquoi 6 marchés et pas 7 » |
| Forme du livrable | Que reçoit-il : document corrigé, options comparées, plan d'action, code, maquette ? | un challenge rend le document corrigé, une proposition au moins 2 options |
| Questions à rejouer | Quelles questions a-t-il posées, ou poserait-il en lisant ? | « pour quels usages, avec quels intérêts ? » |

La capture s'écrit à la réception de la demande, avant la première écriture du tour. Elle s'affiche au demandeur en 5
lignes au plus, pour qu'il puisse arrêter tôt, et s'enregistre avec son heure. Une pièce citée reprend les mots exacts
du message ; le reste se marque « déduite ». Une demande qui poursuit un travail déjà capturé cite cette capture et ne
dit que ce qui change. Une question simple, qui n'écrit rien, en est dispensée (section 2).

Deux autres marques existent. « Relayée » sert quand le demandeur rapporte la demande d'un tiers dont on n'a pas les
mots. « Proxy » sert quand l'utilisateur ne peut pas être interrogé : visiteur anonyme, destinataire d'un envoi, jury.
Une ligne « proxy » se capture par une mesure (parcours sur le site, questionnaire de sortie, réponse reçue). Elle se
confirme auprès de 3 personnes réelles avant le GO, quand c'est possible. Une demande venue d'une autre session porte
« comment je saurai que c'est fait », avec au moins un signal vérifiable.

Une pièce déduite qui change le livrable ou le périmètre se pose en question avant le travail qui en dépend.

Quand l'utilisateur du résultat n'est pas le demandeur, l'usage se capture chez l'utilisateur, et chaque partie prenante
a sa ligne. Exemple : chez un produit de courrier, le porteur commande, le cabinet paie, et la gestionnaire reçoit le
brouillon dans sa boîte ; c'est son usage qui fait la valeur.

Pour un produit, la capture vit dans `forge/CAPTURE.md`, né du gabarit `gabarits/CAPTURE-PRODUIT.md` : un fichier daté,
pièce par pièce, une ligne par partie prenante.

### 2. Valider à la mesure de l'enjeu — *modifié*

La validation coûte un aller-retour ; elle se dose selon ce qu'une reprise coûterait.

| Demande | Ce qui s'écrit avant de produire | Validation |
|---|---|---|
| Question simple, explication | rien : la réponse ouvre sur l'usage qu'elle sert | aucune |
| Travail courant | la capture ; le fil, dès que le travail compte plusieurs éléments ou un choix contestable (section 3) | aucune : ils s'affichent à la réception, et le porteur peut arrêter tôt |
| Travail à enjeu : plus de 30 minutes, livrable pour un tiers, dépense, produit | la capture et le fil ; un extrait ou une maquette grossière quand la forme est en jeu | ils vont au porteur, et le travail qui en dépend attend son accord |

La liste des cas à enjeu est un indice, pas un critère : une demande claire, dont aucune pièce déduite ne change le
livrable, n'attend pas d'accord. Pour un produit, l'accord porte aussi sur la capture des utilisateurs : le porteur la
valide, et le client la confirme quand elle engage son métier.

L'accord se trace : sa citation et sa date dans la restitution, ou la décision qui le porte au ledger. Tant qu'il manque,
seuls avancent les travaux réversibles déjà couverts par le mandat.

Un accord attendu se relance à 30 jours. Sans réponse à cette date, le travail qui en dépend se déclare « mis de côté »
au ledger. Une exception : quand l'absence de décision laisse un risque actif (sécurité, dépense, donnée personnelle), la
décision se repose à chaque ouverture. Le relevé d'ouverture nomme les décisions posées depuis plus de 30 jours.

Pour une action répétée auprès de tiers (envois, publications), l'accord porte sur la règle, un plafond par jour et un
échantillon relu avant l'envoi.

### 3. Transposer : le fil — *nouveau, reprend « Choisir en le justifiant »*

Le fil transpose la capture en ce qui sera produit. Il s'écrit à la suite de la capture, avant de produire, dans un
tableau d'une page au plus. Chaque ligne dit la pièce de la capture qu'elle sert, puis 3 choses. La stratégie est
l'effet visé chez le demandeur : ce qu'il pourra faire ou savoir. La tactique est le choix retenu pour obtenir cet
effet, avec sa raison et l'alternative écartée. Les opérations sont les éléments à produire, nommés.

Exemple, le fil de la demande du 22/12/2026 sur ISTO :

| N° | Pièce servie | Stratégie : l'effet visé | Tactique : le choix, l'alternative écartée | Opérations : les éléments à produire |
|---|---|---|---|---|
| F1 | « confirmer que c'est ok » | savoir si ISTO tient chaque objectif | confronter les 3 objectifs au référentiel et à la pratique ; écarté : un nouveau challenge | 1 tableau, 3 constats, les sources |
| F2 | « identifier les manques à combler » | savoir quoi combler | partir des causes d'échec de la version 2.1 ; écarté : rétablir la cascade | 5 actions, leur ordre, ce qui reste tel quel |
| F3 | usage (déduit) : décider | pouvoir décider sans relire les référentiels | une décision à options ; écarté : appliquer d'office | 1 décision, 4 options |

L'usage, le critère de succès et chaque question à rejouer sont servis par une ligne au moins ; la forme du livrable
borne les opérations. Un choix que le lecteur peut contester (un nombre de marchés, une profondeur, une technologie)
porte sa raison et l'alternative écartée. Un travail d'un seul élément, sans choix contestable, n'a pas de fil : sa
capture suffit. Un fil qui déborde la page signale une demande à découper.

Sous le fil se déclarent les contraintes (budget, droit, sécurité, délai) et les non-objectifs ; une liste vide vaut
« aucun ». Quand 2 parties prenantes ont des intentions qui divergent, un arbitrage écrit dit laquelle prime.

Une dépense reconduite (publicité, calcul, jetons) est un choix contestable : elle porte, dès sa création, son seuil
d'arrêt et sa date de revue. Quand plusieurs variantes sont produites pour être comparées, la décision qui les clôt se
consigne, et les variantes non retenues s'archivent.

Le fil vit avec le travail. Quand un premier résultat révèle un effet oublié ou un choix à revoir, la ligne se révise
sur place et se marque « révisée ». Un fil récrit après la production pour épouser le livrable est un défaut : la ligne
commande l'élément, pas l'inverse.

Le fil s'écrit là où le plan du travail vit déjà : la fiche de conception d'un document, le fichier de capture d'un
produit, la consigne d'une campagne. Ailleurs, il s'affiche avec la capture. Pour un produit, il vit dans
`forge/CAPTURE.md`, sous les pièces, une ligne par effet visé chez une partie prenante. Un produit qui tient déjà une
cascade l'emploie comme fil.

Le fil accompagne ceux qui exécutent. Chaque ligne porte un numéro (F1, F2…). La consigne d'un agent cite l'usage et le
numéro de la ligne qu'il sert. L'exigence d'un produit cite sa ligne, ou ses lignes quand elle en sert plusieurs.

### 4. Le test du lecteur, avant remise — *modifié*

Un relecteur qui n'a pas écrit le livrable reçoit les seuls mots du demandeur et le livrable. Il doit :

1. accomplir l'usage avec le livrable seul (décider, choisir, appliquer) ;
2. répondre à chaque question à rejouer depuis le livrable ;
3. dire ce qui lui manque pour agir, et ce qui dessert le message : un passage qui contredit ce que le livrable promeut,
   ou qui prend une place trop forte par sa position, sa taille ou sa couleur.

Il reçoit ensuite la capture et le fil, et suit le fil dans les 2 sens :

4. à la descente, des mots du demandeur aux pièces de la capture, de chaque pièce à sa ligne, puis de chaque ligne à
   ses éléments livrés ;
5. à la remontée, de chaque élément livré à sa ligne, puis à la pièce qu'elle sert.

Une demande absente de la capture, une pièce sans ligne, une ligne sans élément livré sont des promesses non tenues. Un
élément livré sans ligne est un orphelin. Un élément se compte au grain des opérations du fil : une section, un
tableau, une décision, un écran, une fonction.

Un échec, une promesse non tenue ou un orphelin est un défaut à corriger avant remise. Un orphelin reçoit sa ligne,
marquée « ajout » et dite au demandeur, ou se retire. Seuls les contraintes et les interdits explicites se jugent à la lettre : un ajout
utile n'est pas une dérive quand sa ligne dit l'effet qu'il sert, une restriction non autorisée en reste une. Une
contrainte jugée à la lettre qui livrerait une donnée connue fausse ou périmée se pose en question au demandeur avant la
remise. Sur un livrable à enjeu, le Trio tient le rôle du relecteur, sauf quand le dossier porte des données qu'un tiers
ne doit pas voir : un agent `relecteur` le tient alors.

Pour une étude, le test vérifie aussi 3 parties : la réponse et sa recommandation en tête ; ce qu'on peut faire, avec
quelles données et pour quel usage ; les bornes retenues avec leur alternative.

Pour un produit, le lecteur est celui qui reçoit la sortie, sur son support réel : un appareil, un navigateur qui a déjà
chargé la page, le rôle public d'un tiers. Un contrôle de structure conforme ne vaut pas cet essai. En service, un
brouillon supprimé, un écran jamais ouvert, une sortie réécrite sont des échecs du test, et la boucle qui les relève en
tient lieu. Un envoi à un tiers est une remise : quand il est irréversible, le test se joue avant l'envoi, sur un
échantillon.

Outil : `node scripts/relecture-intention.mjs --preparer lecteur --demande <f> --livrable <f> [--questions <f>]` rend la
consigne du relecteur ; `--consigner` inscrit le résultat au registre `todo/relectures-intention.jsonl`, avec le nombre
de promesses non tenues et d'orphelins relevés.

### 5. Apprendre des retours — *modifié d'une phrase*

La capture se révise dans son fichier, à la pièce que le retour touche, et le fil à la ligne qui en dépend. Trois
événements la déclenchent : le produit change de nature, une capacité hors capture s'ajoute, le même refus revient une
2e fois. Un refus isolé pour écart d'intention devient un cas de rejeu : l'usage manqué, une réponse qui échoue, des
réponses acceptables de formes différentes. Un refus répété devient une préférence durable, inscrite au profil du
produit et lue à l'ouverture de chaque session. Une règle ajoutée à ISTO nomme la règle qu'elle retire.

Une décision qui ajoute, retire ou réoriente une capacité nomme la pièce de la capture qu'elle sert ou qu'elle révise ;
sans elle, la capture est réputée périmée.

### 6. Se mesurer — *modifié*

ISTO se juge à son effet sur vos reprises, avec son coût à côté.

| Indicateur | Formule | Source | Revue |
|---|---|---|---|
| Premier coup juste | livrables acceptés sans reprise pour écart d'intention ÷ livrables remis, par mois | retours du registre et des ledgers, `scripts/premier-coup-juste.mjs` | à 30 jours (19/01/2027), puis chaque mois |
| Fil | promesses non tenues et orphelins relevés avant remise, par mois, à côté des reprises après remise ; captures écrites avant la première écriture ÷ tours de travail | registre des tests du lecteur, enregistrements des captures | à 30 jours de l'application de la 3.2, puis chaque mois |
| Coût | jetons et minutes de capture, de fil, de validation et de test du lecteur, par livrable | journaux des sessions | même date |
| Usage d'un produit en service | l'effet attendu chez son utilisateur, lu dans sa source, avec la part qu'on ne sait pas attribuer ; sa forme dépend du produit (tableau suivant) | relevés du produit | à chaque version |

| Produit | Indicateur d'usage |
|---|---|
| outil qui produit des sorties | sorties utilisées ÷ sorties produites |
| vitrine, acquisition | demandes ou réservations attribuées ÷ visites, et part non attribuée |
| action auprès de tiers | réponses reçues ÷ envois, relevées à J+14 |
| conseil | recommandations engagées ÷ recommandations remises, à 30 jours |
| recherche | résultat contre un seuil scellé avant la mesure |

Un indicateur n'est recevable que si son capteur a produit au moins une fois une valeur. Avant le GO, la source de la
mesure est nommée et câblée. Une exigence qui interdit la mesure se nomme et se décide.

Le fil sert s'il fait voir avant la remise ce que le porteur aurait repris après. Des ruptures relevées et corrigées
avant remise, avec des reprises en baisse, disent qu'il sert. Aucune rupture relevée en 30 jours, ou des reprises
stables, disent qu'il coûte sans servir.

Un contrôle d'ISTO qui ne fait pas monter le premier coup juste en 30 jours sort.

### Contrôles — *modifié*

Ces contrôles outillent la méthode ; aucun ne juge qu'une capture est la vraie, qu'une ligne sert son effet, ni qu'un
livrable sert : seul le test du lecteur, puis la mesure, le disent. Les contrôles ajoutés par la 3.2 avertissent, ils ne
refusent rien.

| Où | Contrôle | Vérification |
|---|---|---|
| Réception d'une demande | `oracles/hook-lexique.mjs`, le hook de réception | il rappelle la capture à écrire ; il ne lit pas la demande à la place de la session |
| Capture | `scripts/capture.mjs` | les 4 pièces, l'heure, et chaque citation retrouvée dans le message du demandeur |
| Restitution, bloc 1 | `oracles/oracle-synthese.mjs`, règle S191 de l'usage | la ligne « Usage » d'un tour de travail, et la capture enregistrée avant la première écriture |
| Restitution, bloc 4 | `oracles/oracle-synthese.mjs`, règle S192 du test du lecteur | la ligne « Test du lecteur » d'un tour qui a écrit un livrable |
| Lancement d'un agent | `oracles/hook-flotte.mjs` | l'usage et la ligne du fil dans la consigne d'un agent qui écrit |
| Exigences d'un produit | `oracles/oracle-tracabilite.mjs` de forge-conception | l'exigence sans ligne et la ligne sans exigence |
| Étude | `oracles/oracle-etude-opportunite.mjs`, gabarit `gabarits/ETUDE-OPPORTUNITE.md` | la réponse en tête, la section des usages, les bornes avec leur alternative |
| Capture d'un produit | `gabarits/HERITAGE.json`, mode « présence » de `forge/CAPTURE.md` | que le fichier de capture existe ; son contenu n'est pas jugé |
| Accord qui ne vient pas | `oracles/hook-ouverture.mjs`, relevé des décisions | les décisions posées depuis plus de 30 jours sans réponse |
| Mesure | `scripts/premier-coup-juste.mjs` | les indicateurs de la section 6 |

### Les ajouts de la version 3.2.0 et leurs contreparties — *nouveau*

Chaque ajout retire une règle ou un outil que la 3.1.1 portait.

| Ajout | Retiré en contrepartie |
|---|---|
| La capture écrite à la réception, affichée et enregistrée (section 1) | « les 4 pièces ouvrent le livrable » (section 2 de la 3.1.1) : le livrable s'ouvre sur sa réponse. 2 des 9 livrables du 22/12/2026 l'appliquaient |
| Le fil (section 3) | la section « Choisir en le justifiant » comme règle à part : la raison d'un choix et son alternative vivent dans la colonne Tactique. Le squelette en tant que plan d'un travail à enjeu : le fil en tient lieu |
| Le fil suivi dans les 2 sens par le relecteur (section 4) | la relecture de fin de tour à verdict « sert » ou « dérive » (`--preparer fin-de-tour`) et sa consigne à la lettre : 223 emplois avant le 20/12/2026, 2 depuis |
| L'usage et la ligne du fil dans la consigne d'un agent, la ligne dans une exigence (section 3) | la relecture d'un livrable d'agent à sa réception et celle d'une campagne (`--preparer reception`, `--preparer coherence`) : 9 emplois avant le 20/12/2026, aucun depuis. La section « La part de cette campagne dans la demande » d'une consigne de lot : la ligne servie la remplace |
| La mesure du fil (section 6) | le compte des verdicts « sert » et « dérive », et le référentiel `references/RELECTURE-INTENTION-REGLES.json`, que seules ces 3 relectures lisaient |

Les tableaux de retraits des versions 3.1.0 et 3.0.0 sortent du texte : ils restent lisibles dans la version 3.1.1 de ce
fichier, au commit `a3964a69`.

---

## La mise en œuvre

Après votre accord, une campagne applique ce texte au pilot et à forge-conception. Elle n'écrit chez aucun produit : un
produit hérite du texte à sa prochaine ouverture, par le contrat d'héritage, après la publication d'une version stable.

| Lot | Ce qui change | Fichiers |
|---|---|---|
| 1. Le texte | le référentiel passe en 3.2.0 et ses renvois suivent | `references/INTENTION.md`, `references/RELECTURE-INTENTION.md`, `gabarits/RESTITUTION.md`, `REGLES-PROJET.md` (règle R-60), `CLAUDE.md` (loi n° 7) |
| 2. La capture à la réception | le hook de réception rappelle la capture ; une commande l'enregistre, vérifie ses citations et la date ; le contrôle de fin de tour avertit quand elle suit la première écriture | `oracles/hook-lexique.mjs`, `scripts/capture.mjs` (à créer), `oracles/hook-restitution.mjs` |
| 3. Le fil | le fichier de capture d'un produit, la fiche de conception d'un document et la consigne d'une campagne reçoivent le tableau | `gabarits/CAPTURE-PRODUIT.md`, `gabarits/documents/FICHE-CONCEPTION.md`, `gabarits/AGENT-CAMPAGNE.md`, `gabarits/HERITAGE.json` |
| 4. Le test du lecteur | la consigne du relecteur gagne les étapes 4 et 5, le registre 2 comptes ; les 3 relectures à verdict partent avec leur référentiel de règles | `scripts/relecture-intention.mjs`, `references/RELECTURE-INTENTION-REGLES.json` |
| 5. Les agents et les exigences | le hook de lancement avertit d'une consigne sans usage ni ligne ; forge-conception avertit d'une exigence sans ligne et d'une ligne sans exigence | `oracles/hook-flotte.mjs`, `oracles/oracle-tracabilite.mjs` de `digit-ai-forge-conception` |
| 6. La mesure | le relevé mensuel compte les ruptures du fil et les captures écrites à l'heure | `scripts/premier-coup-juste.mjs` |

Chaque contrôle neuf entre avec un cas rouge et un cas vert, et en avertissement. La recette entière du pilot se joue
avant la publication : elle a duré 54 minutes le 20/12/2026, pour les 26 commits de la campagne ISTO 3.0.

Coût, estimé et non mesuré : une journée de session, pour une campagne plus petite que celle du 20/12. Le coût par
demande n'est pas estimé ici : l'indicateur « Coût » de la section 6 le mesure.

Retour arrière : les commits de la campagne s'annulent, et la version 3.1.1 reste lisible au commit `a3964a69`.

## Les limites du projet

Six limites, dites pour que votre accord les couvre.

- Le texte du référentiel grossit : 2 306 mots pour la version 3.1.1, 3 199 pour ce projet, soit 39 % de plus. Les
  contreparties allègent l'outillage, pas ce texte.
- Aucun contrôle ne juge qu'une capture est la vraie, ni qu'une ligne du fil sert son effet. Le relecteur et la mesure
  le disent, après coup.
- Dans une session VS Code, la transcription ne garde pas tous les textes de l'assistant (sujet TF-2472 du registre des
  travaux, ouvert le 12/11/2026). L'ordre se juge donc sur l'appel de la commande de capture, pas sur le texte affiché.
- La revue du 19/01/2027 jugera les versions 3.0 et 3.2 ensemble : leurs effets ne se sépareront pas.
- Un fichier `forge/CAPTURE.md` déjà créé ne reçoit pas le tableau du fil par héritage. Le produit l'ajoute à la
  prochaine révision de sa capture.
- Sur un travail sans livrable ni relecteur, une correction de code au pilot par exemple, le fil s'affiche sans être
  vérifié.

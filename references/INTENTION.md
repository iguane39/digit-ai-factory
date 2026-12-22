# ISTO — servir l'usage du demandeur

Référentiel versionné (loi n° 4, daté-éditable) — **version 3.1.1, 22/12/2026**. Précise la 3.1.0 du même jour, sur la
décision du porteur A7 du 22/12/2026 (réponse « A6, A7 ») : le test du lecteur (section 4, point 3) juge aussi l'effet du
message, pas seulement ce qui manque pour agir. Il précise une règle existante et n'en ajoute aucune (section 5). La 3.1.0
remplaçait la 3.0.0 du 20/12/2026, sur la décision D-312 (a) du porteur du 22/12/2026 : les 6 amendements tirés du passage
d'ISTO 3.0 sur les 12 produits construits d'un poste
(`output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md`). La 3.0.0 venait des
décisions D-308 (b) et D-309 (a) du 20/12/2026. Porté par la **loi transverse n° 7** du noyau ; né du retour humain du
01/09/2026 (TF-0791). Les versions antérieures (1.0.0 à 3.1.0) restent lisibles dans l'historique git de ce fichier.

ISTO garde son nom (Intention, Stratégie, Tactique, Opération) : il désigne la méthode entière, de la capture de l'usage
à la mesure de son effet. Depuis la 3.1.0, la cascade en 4 niveaux n'en fait plus partie.

## Le principe

Un livrable réussit quand son destinataire peut faire ce pour quoi il l'a demandé, sans redemander. La lettre de la
demande est un indice de cet usage, pas sa mesure.

## Le fait fondateur

Le 01/09/2026, une étude a répondu à ses 8 questions écrites et passé ses contrôles de forme. Son destinataire l'a
refusée : « Le problème est que cette étude n'explique rien. Je ne sais pas ce qu'on peut faire avec ces outils […]
pourquoi 6 marchés et pas 7 ». Il voulait comprendre pour décider lui-même ; personne ne le lui avait demandé.

## 1. Capturer avant de produire

Quatre pièces, chacune citée dans les mots du demandeur ou marquée « déduite » :

| Pièce | La question | Exemple |
|---|---|---|
| Usage | Qui va agir avec le résultat, pour faire quoi juste après, avec quels outils et quel savoir-faire ? | « je choisis les marchés à couvrir, sans écrire de code » |
| Critère de succès | À quoi le demandeur verra-t-il que c'est bon ? Un exemple réussi, un contre-exemple si possible. | « je sais pourquoi 6 marchés et pas 7 » |
| Forme du livrable | Que reçoit-il : document corrigé, options comparées, plan d'action, code, maquette ? | un challenge rend le document corrigé, une proposition au moins 2 options |
| Questions à rejouer | Quelles questions a-t-il posées, ou poserait-il en lisant ? | « pour quels usages, avec quels intérêts ? » |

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

## 2. Valider à la mesure de l'enjeu

La validation coûte un aller-retour ; elle se dose selon ce qu'une reprise coûterait.

| Demande | Validation |
|---|---|
| Question simple, explication | aucune : la réponse ouvre sur l'usage qu'elle sert |
| Travail courant | les 4 pièces ouvrent le livrable ; le porteur peut arrêter tôt |
| Travail à enjeu : plus de 30 minutes, livrable pour un tiers, dépense, produit | les 4 pièces et un squelette du livrable (plan, extrait, maquette grossière) vont au porteur ; le travail qui en dépend attend son accord |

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

## 3. Choisir en le justifiant

Un choix que le lecteur peut contester (un nombre de marchés, une profondeur, une technologie) porte sa raison et
l'alternative écartée. Les contraintes (budget, droit, sécurité, délai) et les non-objectifs se déclarent ; une liste
vide vaut « aucun ». Quand 2 parties prenantes ont des intentions qui divergent, un arbitrage écrit dit laquelle prime.

Une dépense reconduite (publicité, calcul, jetons) est un choix contestable : elle porte, dès sa création, son seuil
d'arrêt et sa date de revue. Quand plusieurs variantes sont produites pour être comparées, la décision qui les clôt se
consigne, et les variantes non retenues s'archivent.

## 4. Le test du lecteur, avant remise

Un relecteur qui n'a pas écrit le livrable reçoit les seuls mots du demandeur et le livrable. Il doit :

1. accomplir l'usage avec le livrable seul (décider, choisir, appliquer) ;
2. répondre à chaque question à rejouer depuis le livrable ;
3. dire ce qui lui manque pour agir, et ce qui dessert le message : un passage qui contredit ce que le livrable promeut,
   ou qui prend une place trop forte par sa position, sa taille ou sa couleur.

Un échec est un défaut à corriger avant remise. Seuls les contraintes et les interdits explicites se jugent à la lettre :
un ajout utile n'est pas une dérive, une restriction non autorisée en reste une. Une contrainte jugée à la lettre qui
livrerait une donnée connue fausse ou périmée se pose en question au demandeur avant la remise. Sur un livrable à enjeu,
le Trio tient le rôle du relecteur, sauf quand le dossier porte des données qu'un tiers ne doit pas voir : un agent
`relecteur` le tient alors.

Pour une étude, le test vérifie aussi 3 parties : la réponse et sa recommandation en tête ; ce qu'on peut faire, avec
quelles données et pour quel usage ; les bornes retenues avec leur alternative.

Pour un produit, le lecteur est celui qui reçoit la sortie, sur son support réel : un appareil, un navigateur qui a déjà
chargé la page, le rôle public d'un tiers. Un contrôle de structure conforme ne vaut pas cet essai. En service, un
brouillon supprimé, un écran jamais ouvert, une sortie réécrite sont des échecs du test, et la boucle qui les relève en
tient lieu. Un envoi à un tiers est une remise : quand il est irréversible, le test se joue avant l'envoi, sur un
échantillon.

Outil : `node scripts/relecture-intention.mjs --preparer lecteur --demande <f> --livrable <f> [--questions <f>]` rend la
consigne du relecteur ; `--consigner` inscrit le résultat au registre `todo/relectures-intention.jsonl`.

## 5. Apprendre des retours

La capture se révise dans son fichier, à la pièce que le retour touche. Trois événements la déclenchent : le produit
change de nature, une capacité hors capture s'ajoute, le même refus revient une 2e fois. Un refus isolé pour écart
d'intention devient un cas de rejeu : l'usage manqué, une réponse qui échoue, des réponses acceptables de formes
différentes. Un refus répété devient une préférence durable, inscrite au profil du produit et lue à l'ouverture de
chaque session. Une règle ajoutée à ISTO nomme la règle qu'elle retire.

Une décision qui ajoute, retire ou réoriente une capacité nomme la pièce de la capture qu'elle sert ou qu'elle révise ;
sans elle, la capture est réputée périmée.

## 6. Se mesurer

ISTO se juge à son effet sur vos reprises, avec son coût à côté.

| Indicateur | Formule | Source | Revue |
|---|---|---|---|
| Premier coup juste | livrables acceptés sans reprise pour écart d'intention ÷ livrables remis, par mois | retours du registre et des ledgers, `scripts/premier-coup-juste.mjs` | à 30 jours (19/01/2027), puis chaque mois |
| Coût | jetons et minutes de capture, de validation et de test du lecteur, par livrable | journaux des sessions | même date |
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

Un contrôle d'ISTO qui ne fait pas monter le premier coup juste en 30 jours sort.

## Contrôles

Ces contrôles outillent la méthode ; aucun ne juge qu'une capture est la vraie, ni qu'un livrable sert : seul le test du
lecteur, puis la mesure, le disent.

| Où | Contrôle | Ce qu'il vérifie |
|---|---|---|
| Restitution, bloc 1 | `oracles/oracle-synthese.mjs`, règle S191 de l'usage, qui remplace S51 | la ligne « Usage » d'un tour de travail |
| Restitution, bloc 4 | `oracles/oracle-synthese.mjs`, règle S192 du test du lecteur, qui remplace S79 | la ligne « Test du lecteur » d'un tour qui a écrit un livrable |
| Étude | `oracles/oracle-etude-opportunite.mjs`, gabarit `gabarits/ETUDE-OPPORTUNITE.md` | la réponse en tête, la section des usages, les bornes avec leur alternative |
| Capture d'un produit | `gabarits/HERITAGE.json`, mode « présence » de `forge/CAPTURE.md` | que le fichier de capture existe ; son contenu n'est pas jugé |
| Accord qui ne vient pas | `oracles/hook-ouverture.mjs`, relevé des décisions | les décisions posées depuis plus de 30 jours sans réponse |
| Mesure | `scripts/premier-coup-juste.mjs` | l'indicateur de la section 6 |

## Les retraits par rapport à la version 3.0.0

Les ajouts de la 3.1.0 ont chacun leur contrepartie, sauf un, assumé par D-312 (a).

| Ajout | Retiré en contrepartie |
|---|---|
| Le capteur qui doit avoir produit une valeur (section 6) | la phrase « Un plafond de dépense ne se relève pas sans ce bilan » : le seuil d'arrêt de chaque dépense (section 3) le remplace |
| Le fichier de capture d'un produit (sections 1 et 5) | l'annexe de la cascade de produit et son contrôle `oracle-cascade-isto` : la cascade n'est plus une pièce d'ISTO, et R-60 ne demande plus d'en écrire une ; forge-conception peut la garder comme outil |
| Le seuil d'arrêt d'une dépense (section 3) | couvert par le retrait du plafond de dépense |
| La relance à 30 jours (section 2) | aucun : ajout assumé, 9 produits sur 12 ayant une décision bloquante de plus d'un mois au 22/12/2026 |

Les autres changements de la 3.1.0 élargissent ou remplacent une phrase existante sans ajouter de règle :

- les marques « relayée » et « proxy » (section 1) ;
- l'action répétée auprès de tiers (section 2) ;
- les variantes à clore (section 3) ;
- le support réel du test, la contrainte qui livrerait une donnée fausse, et l'envoi qui vaut remise (section 4) ;
- les déclencheurs de révision de la capture (section 5) ;
- les formes de l'indicateur d'usage (section 6).

## Les retraits par rapport à la version 2.1.0

Chaque élément retiré a son remplaçant dans le texte ci-dessus.

| Retiré | Remplacé par |
|---|---|
| La règle S51 : présence d'une intention et d'un test rétro au bloc 1 | le test du lecteur sur les travaux à enjeu ; l'usage en tête ailleurs |
| Le test rétro joué par l'auteur sur sa propre chaîne | le test du lecteur |
| Les règles de cas de la relecture : ajout visible, document corrigé, 2 options, capacité ajoutée | la pièce « forme du livrable » et les cas de rejeu |
| La relecture de chaque consigne d'agent et la boucle de 2 passes partout | une passe avant remise, sur les travaux à enjeu |
| Les contrôles de consigne et de recalage dans le script de relecture | les hooks qui jugent les consignes d'agent |
| L'oracle de cascade bloquant à 20 règles et la déclinaison par phase transverse | l'annexe de forge-conception, non bloquante, elle-même retirée d'ISTO en 3.1.0 |
| Le rattachement unique d'une exigence | les rattachements multiples |
| Les indicateurs « non mesurés » exigés en conception | un bilan d'effet après usage réel |
| La règle S79 : la ligne « Relecture d'intention » de chaque restitution | la ligne « Test du lecteur », sur les tours qui ont écrit un livrable |

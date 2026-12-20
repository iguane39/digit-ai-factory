---
role: version corrigée de la méthode ISTO, amendée par son test sur un produit en service (D-309 (a)) et appliquée au référentiel par D-308 (b) du 20/12/2026
destinataire: humain
lecteur: porteur de la Factory Digit-AI, puis les sessions qui produisent un livrable
---

# ISTO 3.0 — projet de référentiel amendé — 20261220d

Écrite pour le porteur de la Factory, comme version corrigée de `references/INTENTION.md` 2.1.0 après le challenge du Trio
du 20/12/2026 ([la revue](Digit-AI%20-%20Revue%20-%20Challenge%20de%20la%20methode%20ISTO%20par%20le%20Trio%20-%2020261220a.md)).
Cette version reprend le projet 20261220b avec les 4 amendements de son test sur un produit en service
([l'étude](Digit-AI%20-%20Etude%20-%20Test%20ISTO%203.0%20sur%20Produit-12%20-%2020261220c.md), section 6), décidés par D-309 (a).
Par D-308 (b), son texte remplace le référentiel `references/INTENTION.md`, qui passe en version 3.0.0.

---

## ISTO — servir l'usage du demandeur

**Le principe.** Un livrable réussit quand son destinataire peut faire ce pour quoi il l'a demandé, sans redemander. La
lettre de la demande est un indice de cet usage, pas sa mesure.

**Le fait fondateur.** Le 01/09/2026, une étude a répondu à ses 8 questions écrites et passé ses contrôles de forme. Son
destinataire l'a refusée : « Le problème est que cette étude n'explique rien. Je ne sais pas ce qu'on peut faire avec ces
outils […] pourquoi 6 marchés et pas 7 ». Il voulait comprendre pour décider lui-même ; personne ne le lui avait demandé.

### 1. Capturer avant de produire

Quatre pièces, chacune citée dans les mots du demandeur ou marquée « déduite » :

| Pièce | La question | Exemple |
|---|---|---|
| Usage | Qui va agir avec le résultat, pour faire quoi juste après, avec quels outils et quel savoir-faire ? | « je choisis les marchés à couvrir, sans écrire de code » |
| Critère de succès | À quoi le demandeur verra-t-il que c'est bon ? Un exemple réussi, un contre-exemple si possible. | « je sais pourquoi 6 marchés et pas 7 » |
| Forme du livrable | Que reçoit-il : document corrigé, options comparées, plan d'action, code, maquette ? | un challenge rend le document corrigé, une proposition au moins 2 options |
| Questions à rejouer | Quelles questions a-t-il posées, ou poserait-il en lisant ? | « pour quels usages, avec quels intérêts ? » |

Une pièce déduite qui change le livrable ou le périmètre se pose en question avant le travail qui en dépend.

Quand l'utilisateur du résultat n'est pas le demandeur, l'usage se capture chez l'utilisateur, et chaque partie prenante
a sa ligne.

### 2. Valider à la mesure de l'enjeu

La validation coûte un aller-retour ; elle se dose selon ce qu'une reprise coûterait.

| Demande | Validation |
|---|---|
| Question simple, explication | aucune : la réponse ouvre sur l'usage qu'elle sert |
| Travail courant | les 4 pièces ouvrent le livrable ; le porteur peut arrêter tôt |
| Travail à enjeu : plus de 30 minutes, livrable pour un tiers, dépense, produit | les 4 pièces et un squelette du livrable (plan, extrait, maquette grossière) vont au porteur ; le travail qui en dépend attend son accord |

Pour un produit, l'accord porte aussi sur la capture des utilisateurs : le porteur la valide, et le client la confirme
quand elle engage son métier.

L'accord se trace : sa citation et sa date dans la restitution, ou la décision qui le porte au ledger. Tant qu'il manque, seuls
avancent les travaux réversibles déjà couverts par le mandat.

### 3. Choisir en le justifiant

Un choix que le lecteur peut contester (un nombre de marchés, une profondeur, une technologie) porte sa raison et
l'alternative écartée. Les contraintes (budget, droit, sécurité, délai) et les non-objectifs se déclarent ; une liste vide
vaut « aucun ». Quand 2 parties prenantes ont des intentions qui divergent, un arbitrage écrit dit laquelle prime.

### 4. Le test du lecteur, avant remise

Un relecteur qui n'a pas écrit le livrable reçoit les seuls mots du demandeur et le livrable. Il doit :

1. accomplir l'usage avec le livrable seul (décider, choisir, appliquer) ;
2. répondre à chaque question à rejouer depuis le livrable ;
3. dire ce qui lui manque pour agir.

Un échec est un défaut à corriger avant remise. Seuls les contraintes et les interdits explicites se jugent à la lettre : un
ajout utile n'est pas une dérive, une restriction non autorisée en reste une. Sur un livrable à enjeu, le Trio tient ce rôle.

Pour une étude, le test vérifie aussi 3 parties : la réponse et sa recommandation en tête ; ce qu'on peut faire, avec
quelles données et pour quel usage ; les bornes retenues avec leur alternative.

### 5. Apprendre des retours

Chaque retour du porteur révise la capture. Un refus pour écart d'intention devient un cas de rejeu, pas une règle : l'usage
manqué, une réponse qui échoue, des réponses acceptables de formes différentes. Une règle ajoutée à ISTO nomme la règle
qu'elle retire.

Une décision qui ajoute, retire ou réoriente une capacité nomme la pièce de la capture qu'elle sert ou qu'elle révise ;
sans elle, la capture est réputée périmée.

### 6. Se mesurer

ISTO se juge à son effet sur vos reprises, avec son coût à côté.

| Indicateur | Formule | Source | Revue |
|---|---|---|---|
| Premier coup juste | livrables acceptés sans reprise pour écart d'intention ÷ livrables remis, par mois | retours du registre et des ledgers | à 30 jours, puis chaque mois |
| Coût | jetons et minutes de capture, de validation et de test du lecteur, par livrable | journaux des sessions | même date |
| Usage d'un produit en service | sorties utilisées par ses utilisateurs ÷ sorties produites, relevé à chaque version | relevés du produit | à chaque version |

Un contrôle d'ISTO qui ne fait pas monter le premier coup juste en 30 jours sort. Un plafond de dépense ne se relève pas sans
ce bilan.

### Annexe, hors du cœur : la cascade de produit

Pour la conception d'un produit seulement, forge-conception garde une cascade Intention, Stratégie, Tactique, Opération.
Elle admet plusieurs rattachements pour une exigence et ne juge que l'orphelin et la promesse non tenue. Elle reste non
bloquante tant que son usage n'est pas mesuré ; la forme cible est une carte d'impact d'une page (Impact Mapping).

---

## Les retraits par rapport à la version 2.1.0

Chaque élément retiré a son remplaçant dans le texte ci-dessus.

| Retiré | Remplacé par |
|---|---|
| La règle S51 : présence d'une intention et d'un test rétro au bloc 1 | le test du lecteur sur les travaux à enjeu ; l'usage en tête ailleurs |
| Le test rétro joué par l'auteur sur sa propre chaîne | le test du lecteur |
| Les règles de cas de la relecture : ajout visible, document corrigé, 2 options, capacité ajoutée | la pièce « forme du livrable » et les cas de rejeu |
| La relecture de chaque consigne d'agent et la boucle de 2 passes partout | une passe avant remise, sur les travaux à enjeu |
| Les contrôles de consigne et de recalage dans le script de relecture | les hooks qui jugent les consignes d'agent |
| L'oracle de cascade bloquant à 20 règles et la déclinaison par phase transverse | l'annexe de forge-conception, non bloquante |
| Le rattachement unique d'une exigence | les rattachements multiples |
| Les indicateurs « non mesurés » exigés en conception | un bilan d'effet après usage réel |
| La règle S79 : la ligne « Relecture d'intention » de chaque restitution | la ligne « Test du lecteur », sur les tours qui ont écrit un livrable |

## La mise en œuvre

Par D-308 (b), la version s'applique d'un bloc, ses retraits compris, en une campagne du 20/12/2026. La mesure de la
section 6 prend la place du lot 1 : son premier bilan, à 30 jours, dit quels contrôles restent.

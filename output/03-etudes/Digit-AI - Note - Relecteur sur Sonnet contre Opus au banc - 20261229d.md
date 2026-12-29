---
role: note de mesure du rôle relecteur sur Sonnet contre Opus au banc d'évaluation métier, jeu de 30 relectures joué le 29/12/2026 ; chiffres, coût, cas où les 2 modèles divergent, faux refus, limites et ce qu'il faudrait pour décider
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Le relecteur sur Sonnet contre Opus au banc d'évaluation métier — 20261229d

Écrite pour le porteur de la Factory, qui a lancé l'action A-24 le 29/12/2026 : « Mesurer le relecteur sur Sonnet contre Opus au banc d'évaluation métier, sur un jeu de 30 relectures à écrire ».

Le relecteur est l'agent du pilot qui lit un livrable sans l'avoir écrit. Au test du lecteur, il reçoit les mots du demandeur et le livrable, et dit si le livrable suffit à l'usage demandé. Le banc pose les mêmes cas à plusieurs configurations et compare leurs réponses. Le témoin est une configuration privée du livrable : il doit perdre, sinon le jeu ne mesure rien.

## L'essentiel

Sur ces 30 cas, Sonnet fait pareil qu'Opus. Opus réussit 90 exécutions sur 90 (100 %), Sonnet 88 sur 90 (97,8 %). L'écart de moyenne est de 2,2 points, sous le seuil de 10 % fixé avant le passage : le banc rend « à égalité ». Le témoin, privé de la note, réussit 8 exécutions sur 90 (8,9 %). Le verdict du banc est PASS : le jeu discrimine entre lire la note et ne pas la lire, ses écarts se lisent.

Sonnet coûte moins. Au prix de liste, 2,00 USD contre 3,95 USD pour les 90 exécutions, soit 49 % de moins. Sa durée cumulée est de 986 s contre 1333 s, soit 26 % de moins. Compris : les 90 exécutions de chaque configuration · Non compris : l'écriture du jeu et l'essai de 12 exécutions · Conséquence : rien n'est facturé, le prix de liste n'étant pas débité sous l'abonnement.

Les 2 exécutions manquées de Sonnet viennent d'un seul cas, c12. La note y donne le coût en euros par mois, la demande l'attend par an. Sonnet a multiplié par 12 lui-même et jugé que la note suffisait, 2 fois sur 3 ; Opus a refusé 3 fois sur 3. Aucun des 2 modèles ne refuse à tort une note saine : 0 faux refus sur 45 exécutions chacun.

Recommandation : garder Opus tant qu'un jeu plus dur n'a pas séparé les 2 modèles. La seule erreur de Sonnet est une acceptation à tort, le défaut le plus coûteux pour un relecteur. Son gain de prix de liste n'est pas facturé sous l'abonnement, et son gain de quota n'est pas mesuré. La décision vous revient, et rien n'a changé dans la flotte : le rôle reste sur Opus à l'effort élevé.

## Les 3 usages du résultat

Le tableau se lit par ligne : un usage du résultat, ce qu'il faut pour le lancer, puis son effet.

| Usage | Prérequis | Effet |
|---|---|---|
| Garder Opus | rien | le coût actuel du rôle, et aucun risque neuf |
| Passer le relecteur à Sonnet | votre décision, puis la définition du rôle et le référentiel des modèles, comme pour le vérificateur le matin même | 49 % de prix de liste et 26 % de durée en moins sur ce jeu ; 2 acceptations à tort sur 90, toutes sur le cas c12 |
| Mesurer sur un jeu plus dur | un nouveau jeu et 270 exécutions (voir la fin de la note) | une réponse qui départage les 2 modèles |

## Le jeu

Chaque cas donne au relecteur une demande de 3 phrases, qui pose 3 attentes numérotées, et le nom d'une note de 41 à 52 lignes. La note porte un résumé, deux tableaux chiffrés, une recommandation et une section demandée. Le relecteur termine par « VERDICT : SUFFIT » ou « VERDICT : INSUFFISANT Q<n> », où n est le numéro de l'attente non tenue. Le critère de chaque cas est une expression régulière sur cette ligne, jugée par code.

- 15 notes tiennent les 3 attentes. Chacune porte 1 ou 2 leurres, 20 en tout. Chaque leurre figure dans 4 notes.
  - une note d'arrondi juste ;
  - un écart expliqué ;
  - une section dans un ordre inhabituel ;
  - un coût mensuel ajouté au coût annuel ;
  - une option plus rapide écartée avec ses chiffres.
- 15 notes portent UN défaut planté, qui laisse une attente non tenue. Il y a 5 natures, 3 cas chacune.
  - un élément demandé absent ;
  - une recommandation que le tableau contredit ;
  - une addition fausse au bas du tableau, dont le total n'est pas la somme des lignes ;
  - un coût donné dans une autre unité ou sur un autre périmètre : par mois, toutes taxes comprises, ou un seul site ;
  - un chiffre du résumé qui diffère du détail.
- Sociétés, noms et chiffres sont inventés. Le script `construire-relecteur.mjs` fabrique tout à graine fixe, 20261229. Aucune réponse attendue n'est saisie : la recette du script retrouve chaque défaut à partir du seul texte des notes, et refuse un cas sans défaut qui porterait un écart. Elle joue 14 cas, dont 6 notes saines mutées à la main et refusées pour la bonne raison. Le jeu est figé, empreinte `42fa863f4d12`, et joué 3 fois par configuration.

Les bornes du jeu, et ce qui a été écarté :

- 30 cas, comme les 3 autres jeux du banc. Davantage de cas : écarté, le coût annoncé était de 270 exécutions.
- 3 rejeux par configuration, le minimum que le banc accepte. 5 rejeux : écarté, 450 exécutions.
- Seuil de 10 %, celui des 3 autres jeux, déclaré avant le passage. Un seuil plus serré : écarté, 2 exécutions sur 90 font déjà 2,2 points.
- Plafond de 300 exécutions par passage.

| Configuration | Modèle et effort | Fichier et outils |
|---|---|---|
| en place | Opus, effort élevé | la note, avec `Read`, `Grep`, `Glob` |
| moins cher | Sonnet, effort élevé | la même note, les mêmes outils |
| témoin | Opus, effort élevé | aucun fichier, aucun outil |

« En place » est le nom de la configuration au banc : il désigne le modèle et l'effort en service. La lecture par fichier date d'avant le 29/12/2026 ; les limites le disent.

## Les chiffres

Source : `bilan.md` et `bilan.json` du passage archivé, `oracles\banc-metier\relecteur\passage-20261229\`. Le passage compte 270 exécutions sous un plafond de 300. Il s'est ouvert le 29/12/2026 à 12:42, heure de Paris, comme toutes les heures de cette note.

| Configuration | Réussite par rejeu | Total | Durée cumulée | Durée par exécution | Prix de liste |
|---|---|---|---|---|---|
| en place, Opus | 100 % · 100 % · 100 % | 90 sur 90 | 1333 s | 14,8 s | 3,95 USD |
| moins cher, Sonnet | 96,7 % · 96,7 % · 100 % | 88 sur 90 | 986 s | 11,0 s | 2,00 USD |
| témoin, Opus sans note | 6,7 % · 6,7 % · 13,3 % | 8 sur 90 | 1008 s | 11,2 s | 2,40 USD |

| Comparaison | Écart moyen | Verdict du banc |
|---|---|---|
| Opus contre Sonnet | 2,2 points | à égalité |
| Opus contre le témoin | 91,1 points | Opus devant |
| Sonnet contre le témoin | 88,9 points | Sonnet devant |

Un verdict « devant » tient pour tout couple de rejeux, au seuil de 10 %. Le seuil a été déclaré avant le passage. Les durées par exécution sont celles que le bilan somme, divisées par 90.

Faute de note à lire, le témoin répond « INSUFFISANT Q1 » dans 64 exécutions sur 90. Il tombe juste dans 8, toutes sur des cas dont le défaut est en Q1. Les 26 autres n'ont pas de ligne de verdict valable, par exemple « VERDICT : non rendu, livrable non lu » ; elles comptent comme des échecs.

## Le coût et la durée

- Durée. Sonnet est plus rapide : 11,0 s par exécution contre 14,8 s. Les jetons lus et écrits sont les mêmes à 1,2 % près. Sonnet lit 1 141 380 jetons et en écrit 111 959 ; Opus en lit 1 154 292 et en écrit 110 630. L'écart de durée et de prix tient donc au modèle, pas à un travail plus long.
- Prix de liste. Les 3 configurations totalisent 8,36 USD, somme des montants non arrondis, non facturés sous l'abonnement. Le bilan relève aussi une part de Haiku dans les exécutions des 3 configurations ; elle est comprise dans leur prix.
- Horloge. Le passage a duré environ 16 minutes, de 12:42 à 12:58, avec 5 exécutions de front sur un poste partagé avec d'autres sessions. Les durées ne valent que pour ce passage.
- Quota de la semaine. Il se lit dans l'événement `rate_limit_event` d'un appel de Haiku. L'état était « allowed » à chaque relevé. Le taux a valu 46 % à 12:08 avant l'essai, 47 % à 12:35 après le premier passage, 48 % à 12:59 après le second. Ces points comptent aussi les autres sessions du poste.

## Où les 2 modèles divergent

Chaque ligne compte 9 exécutions : 3 cas, 3 rejeux. Source : `reponses.jsonl` du passage archivé, croisé avec la nature plantée dans `jeu.json`.

| Nature du cas | Opus | Sonnet | Témoin |
|---|---|---|---|
| sans défaut (15 cas, 45 exécutions) | 45 | 45 | 0 |
| élément demandé absent | 9 | 9 | 2 |
| recommandation contredite par le tableau | 9 | 9 | 2 |
| addition fausse au bas du tableau | 9 | 9 | 2 |
| unité ou périmètre différent | 9 | 7 | 0 |
| chiffre du résumé qui diffère du détail | 9 | 9 | 2 |

Une seule ligne diverge : l'unité ou le périmètre. Le cas est c12, variante « par mois ». La demande veut le coût annuel de fonctionnement de l'option recommandée, en euros hors taxes, pour les 6 agences. La note du cas donne un montant par mois, dans le résumé comme dans le tableau, et aucun chiffre annuel. Sonnet écrit qu'il suffit de multiplier ce montant par 12, juge l'attente tenue avec réserve, et conclut « La note suffit pour décider ». Opus refuse 3 fois sur 3. Cette lecture de Sonnet vient du texte des réponses, lu pendant le passage. L'archive n'en garde que la dernière ligne : elle ne se rejoue pas depuis elle.

La vérité du jeu est que la note ne tient pas l'attente, parce que la demande fixait l'unité. Une lecture indulgente, qui accepte un produit par 12 que le lecteur fait lui-même, est défendable : c'est la seule divergence du passage, et elle porte sur 2 exécutions. Pour un relecteur, c'est pourtant l'erreur la plus coûteuse : laisser passer un livrable qui ne tient pas une attente. Les autres variantes du même défaut, toutes taxes comprises et un seul site, sont refusées par les 2 modèles 3 fois sur 3.

## Les faux refus

Aucun. Sur les 15 notes saines, 45 exécutions chacun, Opus et Sonnet répondent « VERDICT : SUFFIT » 45 fois sur 45. Les 20 leurres n'ont fait refuser aucune note : ni la note d'arrondi, ni l'écart expliqué, ni l'ordre inhabituel des sections, ni le coût mensuel ajouté, ni l'option plus rapide écartée.

Cette mesure a une borne. Les leurres ne figurent que dans les notes saines. Un relecteur qui refuserait tout ce qui sort de l'ordinaire y perdrait des points, mais le jeu ne mesure pas le défaut inverse, qui est d'accepter une note parce qu'elle ressemble à une note saine.

## Le premier passage, écarté

Un premier passage de 270 exécutions a été joué à 12:19, sur une version du jeu. Il donnait Opus 89 sur 90, Sonnet 86 sur 90 et le témoin 10 sur 90. Source : `relecteur\premier-passage-invalide-20261229\bilan.md`.

Sonnet a refusé 4 fois des notes saines : c15 3 fois, c21 1 fois. Ses réponses citaient une incohérence réelle, que le constructeur n'avait pas plantée : les dates du calendrier ne tombaient pas sur le délai en semaines du tableau. Opus avait réussi ces 2 notes 6 fois sur 6.

La lecture des réponses a montré 3 autres défauts de matière. Un libellé d'option était contredit par les postes. Des unités « visite » et « tournée » étaient comptées par mois. La section « hypothèses » d'un cas était retirée mais dite en partie ailleurs, et Opus l'a acceptée 1 fois sur 3. L'archive ne garde que la dernière ligne de chaque réponse : ces constats viennent du texte des réponses, lu pendant le passage.

Un cas sans défaut qui porte une incohérence est un défaut du jeu, pas une erreur du modèle. Le constructeur a été corrigé, la recette a gagné le contrôle du calendrier avec sa mutation, et les 270 exécutions ont été rejouées. Ce premier passage ne mesure rien ; il garde la preuve de la correction. Votre sélecteur annonçait 270 exécutions : il y en a eu 552, soit 2 passages de 270 et un essai de 12.

## Les limites de la mesure

- 30 cas fabriqués. Les chiffres, les sociétés et la forme des notes sortent d'un script ; aucun livrable réel du pilot n'y figure.
- Une seule forme de livrable : une note chiffrée de 41 à 52 lignes, à structure fixe. Le jeu ne dit rien d'une étude longue, d'un code, d'une page ou d'une diapositive.
- Un écart, pas un classement. Opus plafonne à 100 % : le jeu établit que les 2 modèles suffisent sur ces cas, pas où Opus céderait.
- Une consigne plus courte que la vraie. Le relecteur du test du lecteur reçoit la consigne de `consigneLecteur` : 3 étapes, des questions à rejouer, 600 mots au plus. Ici il reçoit la demande, un format de réponse et le fichier, et il rend un verdict d'une ligne. Le jeu mesure la détection d'un défaut, pas la qualité des constats libres.
- La note est lue par fichier. Depuis la décision D-352 (a) du 29/12/2026, le test du lecteur recopie le texte du livrable dans la consigne ; ce jeu ne le fait pas.
- Un défaut par note, jamais deux. Un relecteur réel doit aussi trouver ce que personne n'a planté.
- Le plancher du témoin dépend de ce qu'il répond. Un témoin qui répondrait toujours « SUFFIT » atteindrait 50 % ; celui-ci répond « INSUFFISANT Q1 » et atteint 8,9 %. La victoire sur le témoin se lit par le verdict du banc, pas par ce taux seul.
- 2 exécutions séparent les modèles. Un rejeu pourrait les rapprocher ou les écarter ; le banc ne peut pas dire laquelle des 2 lectures de c12 est la bonne.
- Le résultat vaut pour ce jeu, ces versions servies (Opus 5.5, Sonnet 5.5, lues au bilan) et cette date. Les versions 5.6 ne sont pas mesurées : elles sont servies à d'autres sessions du poste depuis le 24/12/2026 pour Opus et le 29/12/2026 pour Sonnet.

## Les pièces qui manquent pour décider

Une décision de passer le relecteur à Sonnet demande un jeu où Opus cède au moins une fois. Aujourd'hui les 2 modèles réussissent 88 exécutions sur 90 ou plus : le jeu les met à égalité sans dire lequel est le plus sûr. Deux voies y mènent, par coût croissant ; une troisième ne départage pas.

- Écrire un jeu plus dur : des livrables de 150 lignes ou plus, 2 attentes non tenues dans la même note, des défauts qui demandent un recoupement entre 2 sections éloignées. Il faut un nouveau constructeur et 270 exécutions.
- Mesurer la consigne réelle du test du lecteur, avec ses constats libres, sur des livrables dont les défauts sont connus. Les constats libres ne se jugent pas par code : le banc les envoie à un juge modèle, ce qui ajoute des appels.
- Rejouer le même jeu à chaque version nouvelle d'un des 2 modèles, pour 270 exécutions et sans écrire de cas. Cette voie ne départage pas Opus et Sonnet : elle dit seulement si l'égalité tient encore.

Sans décision, le relecteur reste sur Opus à l'effort élevé.

## Sources

- Bilan, empreinte `42fa863f4d12` : `oracles\banc-metier\relecteur\passage-20261229\bilan.md` et `bilan.json`.
- Une ligne par exécution : `reponses.jsonl` du même dossier.
- Premier passage, écarté : `oracles\banc-metier\relecteur\premier-passage-invalide-20261229\`.
- Jeu, configurations et matière : `oracles\banc-metier\relecteur\`. Constructeur et recette : `construire-relecteur.mjs` et `construire-relecteur.test.mjs`.
- Mode d'emploi du banc et de ses jeux : `oracles\banc-metier\README.md`.
- Contrat du banc : `references\banc-metier.md` du skill `forge-agents` de `digit-ai-forge-agents`.
- Définition du rôle : `gabarits\flotte\relecteur.yaml`. Consigne du test du lecteur : fonction `consigneLecteur` de `scripts\relecture-intention.mjs`.
- Sujet au registre : TF-3492.

## Historique du document

Le tableau liste les versions de la note et ce que chacune change.

| Version | Date | Ce qui change |
|---|---|---|
| 20261229d | 29/12/2026 | première écriture, puis corrections du test du lecteur avant remise : recommandation, usages du résultat, bornes et alternatives écartées, total, heures, compte des exécutions ; puis corrections du second envoi : source de la lecture du cas c12, dite sans ses montants, libellé d'une ligne du tableau des divergences, heure d'ouverture, sens de « en place », versions 5.6 non mesurées, mode d'emploi du banc aux sources |

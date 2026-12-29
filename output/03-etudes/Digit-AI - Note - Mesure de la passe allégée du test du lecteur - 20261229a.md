---
role: note de mesure demandée par la décision 352 (a) — les 5 premières passes réelles de la passe allégée du test du lecteur, l'essai du relecteur sur un modèle moins cher, l'essai de la chaîne chez un projet, et la décision de publication reposée
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Mesure de la passe allégée du test du lecteur — 20261229a

Écrite pour le porteur de la Factory, qui a répondu « 352a » le 29/12/2026. L'option choisie : alléger la passe du test du lecteur, mesurer 5 passes réelles, puis publier ISTO 3.2 aux produits si leur médiane tient sous 60 000 jetons. Une passe est un envoi à l'agent relecteur. ISTO est la méthode qui mène de l'intention d'une demande à ses opérations.

## L'essentiel

La médiane ne tient pas, et rien n'est publié. Elle vaut 73 942 jetons, pour un seuil de 60 000.

La passe est pourtant plus légère dans sa forme finale. Un premier envoi y coûte 39 331 jetons, sans fichier ouvert, contre 62 585 la veille. Ce qui dépasse encore, c'est le second envoi quand le relecteur ouvre des fichiers pour vérifier : 158 705 jetons, avec 3 lectures. Rejoué sur Sonnet, le même second envoi n'a ouvert aucun fichier. Il a coûté 49 998 jetons et rendu les 3 mêmes constats principaux.

Je recommande l'option (a) de la décision 355, posée en fin de note. Elle ferme les lectures du relecteur, mesure de nouveau 5 passes, puis publie si la médiane tient.

## Ce qui a changé dans la passe

La passe a changé 3 fois pendant la mesure. Chaque passe a montré le défaut que la suivante corrige.

- La consigne porte le livrable. Le relecteur ne l'ouvre plus dans son fichier. L'outil est `scripts/relecture-intention.mjs`, en version 4.2.0.
- Le hook de lancement recopie la consigne dans l'appel du relecteur. La session n'écrit que 3 phrases, et le relecteur reçoit tout à sa première requête. Sans ce hook, la passe 1 a coûté 73 942 jetons : le socle de l'agent, 18 883 jetons, y est compté 2 fois.
- Un second envoi long part entier à un relecteur neuf. Renvoyé au premier relecteur, il lui fait relire 2 fois son contexte : 136 882 jetons à la passe 2.

Une consigne longue ne peut pas être recopiée par la session elle-même. Celle de la passe 1 pesait 34 420 jetons, que la session aurait écrits un à un. La fiche du relecteur ne les aurait pas comptés.

## Les 5 passes réelles

La règle est enregistrée au fil du tour à 09:38, après la passe 1 : les 5 premières passes réelles du tour comptent, dans l'ordre, sans en écarter. La passe 1 était déjà mesurée, et elle compte.

| N° | Heure | Livrable testé | Envoi | Remise de la consigne | Jetons | Appels d'outil | Durée |
|---|---|---|---|---|---|---|---|
| 1 | 09:31 | lot de code de la passe allégée, 57 Ko | premier | lue par le relecteur dans son fichier | 73 942 | 1 | 22 s |
| 2 | 09:40 | le même lot, corrigé | second, au même relecteur | lue par le relecteur dans son fichier | 136 882 | 1 | 82 s |
| 3 | 09:55 | lot de code du vérificateur, 37 Ko | premier | recopiée par le hook | 39 331 | 0 | 17 s |
| 4 | 10:02 | le même lot | second, à un relecteur neuf | recopiée par le hook | 158 705 | 4, dont 3 lectures | 91 s |
| 5 | 10:22 | cette note | premier | recopiée par le hook | 58 975 | 2 vérifications | 32 s |

Triées, les 5 valeurs sont 39 331, 58 975, 73 942, 136 882 et 158 705. La médiane est la troisième : 73 942 jetons. Avant la passe 5, le verdict était déjà acquis : 3 des 4 premières passes dépassent 73 000 jetons. Les jetons sont ceux de la fiche d'exécution du relecteur, entrée et sortie réunies. Les 5 passes ont tourné sur Opus 5.5, à l'effort élevé.

La passe 5 a vérifié 2 citations dans 2 fichiers. Sans elles, elle aurait coûté 30 000 jetons environ, d'après le poids de sa première requête.

Les 2 passes du test de la restitution du jour ont suivi, dans la forme finale : 71 116 jetons au premier envoi, avec 2 vérifications, et 49 864 au second, sans lecture. La forme finale compte donc 5 passes, de la passe 3 à la passe 7. Leur médiane vaut 58 975 jetons : elle tient le seuil de 1 025 jetons, avec 2 passes au-dessus. Ce second compte n'est pas celui de la règle.

## L'essai sur un modèle moins cher

Les 2 consignes du lot du vérificateur ont été rejouées telles quelles sur Sonnet et sur Haiku. Ce sont des rejeux : ils ne comptent pas dans la médiane.

| Modèle, à l'effort élevé | Premier envoi | Second envoi |
|---|---|---|
| Opus 5.5, passes 3 et 4 | 39 331 jetons, 17 s | 158 705 jetons, 4 appels d'outil, 91 s |
| Sonnet 5.5, rejeu | 39 508 jetons, 15 s | 49 998 jetons, aucun appel d'outil, 61 s |
| Haiku 5.5, rejeu | 50 166 jetons, 57 s | 89 328 jetons, aucun appel d'outil, 205 s |

- Le modèle change peu le nombre de jetons lus : la consigne pèse le même poids pour les 3. L'écart vient des fichiers ouverts et de la longueur de la réponse.
- Au second envoi, Sonnet relève les 3 mêmes éléments livrés sans ligne de fil qu'Opus. Il signale 2 liens fragiles, Opus 1.
- Les 3 lectures d'Opus lui ont servi à confirmer 1 réglage et à poser 1 doute. Ce doute est levé depuis par une commande.
- Haiku écrit 5 fois plus que Sonnet au second envoi. Il relève 11 promesses non tenues, toutes hors du lot : sa lecture est plus bruyante.

L'essai porte sur 1 livrable et 1 rejeu par modèle. C'est un indice, pas une mesure de qualité. Le prix de liste de chaque modèle n'est pas relevé ici.

## L'essai chez un projet

La publication aurait donné ISTO 3.2 à des produits qui ne l'ont jamais jouée. J'ai donc installé un projet d'essai depuis un clone du parc, comme le contrôle d'avant publication le fait. J'y ai joué la chaîne à la main : 12 contrôles, 0 écart.

- Le projet reçoit le texte d'ISTO en 3.2, et son agent vérificateur est sur Haiku.
- Le rappel de réception donne une commande au chemin complet. Jouée depuis le projet, elle enregistre la capture et le fil.
- L'avertissement de fin de tour donne la même commande. Il cesse une fois le remède joué. C'est le sujet TF-3495 du registre, corrigé dans ce lot.
- La consigne du test du lecteur se prépare depuis le projet, et le hook de lancement du projet la recopie.

L'essai a montré 1 défaut. Sans les tables de pseudonymes du poste, la consignation du test échoue chez un projet : la commande rend le code 2 et n'écrit rien. Le test lui-même n'en dépend pas.

La recette qui rendait rouge le contrôle d'avant publication, cette nuit, est corrigée. Dans un clone Windows, elle rend 155 cas verts ; le code d'avant y rend 154 cas verts et 1 échec.

## Usages de la mesure

Cette mesure sert 3 gestes, chacun avec les données qu'il demande.

- Décider de la publication aux produits : c'est la décision 355. Elle s'appuie sur le tableau des 5 passes.
- Régler la passe : chaque tour de lecture rejoue une requête sur tout le contexte du relecteur, 50 000 jetons environ à la passe 4. La donnée à suivre est le nombre d'appels d'outil de chaque passe, lu à sa fiche.
- Choisir le modèle du relecteur : le tableau de l'essai donne un premier indice, sur 1 livrable.

## Bornes retenues

4 bornes sont retenues, chacune contre une autre possible.

- Les 5 premières passes du tour, sans exclusion. Ne compter que la forme finale aurait choisi les passes après les avoir mesurées.
- Les lots de code comptent comme des livrables : leur diff et les messages de leurs enregistrements. Ne tester que des documents aurait ignoré le livrable courant d'un produit.
- Le coût se lit en jetons à la fiche du relecteur, comme le seuil du texte. Un coût pondéré par le prix n'aurait pas été comparable au seuil.
- L'essai joue 1 rejeu par modèle, sur 1 lot. 3 rejeux par modèle auraient montré la dispersion, pour 8 exécutions de plus.

## Limites

- La médiane mêle 3 formes de remise. Elle juge le chemin parcouru ce matin plus que la forme finale.
- Les livrables testés pèsent 37 à 57 Ko. Une restitution en pèse 30.
- ISTO 3.2 dit « 2 envois au même agent » pour un livrable courant. La forme finale envoie un second envoi long à un relecteur neuf : c'est la passe à part que le texte prescrit au livrable à enjeu. Le texte n'est pas changé.
- Chez un produit, le second envoi suit les exigences et leurs essais. Fermer les lectures l'en empêche, tant que ces pièces ne sont pas jointes à la consigne.
- Les hooks du projet d'essai ont été appelés à la main, sans session réelle.
- Le message envoyé à un relecteur déjà lancé ne passe pas par le hook de lancement. Un second envoi court part donc encore en ligne, écrit par la session.

## La décision à prendre

La décision 352 est close par votre « 352a ». La décision 355 repose la question de la publication, avec cette mesure. Ses options (b) et (c) reprennent 2 voies que vous n'avez pas retenues les 28 et 29/12 : la mesure en change les chiffres.

Le tableau se lit ligne par ligne : l'option, ce qui se passe si vous la retenez, son coût et son retour arrière. Le coût se note en complexité × durée. « Je » désigne la session qui exécutera votre réponse.

> **D-355 — Comment ISTO 3.2 va-t-elle aux produits, maintenant que la passe allégée du test du lecteur dépasse encore son seuil de 60 000 jetons ?**
>
> - **De quoi s'agit-il** : la version stable du pilot, l'état que les produits suivent. Un produit hérite d'ISTO 3.2 et de son test du lecteur à sa première ouverture après cette publication.
> - **Le problème** : la médiane des 5 passes vaut 73 942 jetons, pour un seuil de 60 000. Dans la forme finale, un premier envoi coûte 39 331 jetons. Un second envoi coûte 158 705 jetons sur Opus avec 3 lectures, et 49 998 rejoué sur Sonnet sans lecture. Votre règle du 29/12 interdit de publier sur cette médiane. Les 5 passes jouées dans la forme finale, de la passe 3 à la passe 7, ont une médiane de 58 975 jetons : elle tient le seuil de 1 025 jetons, avec 2 passes au-dessus.
> - **Pourquoi vous** : c'est une publication vers les 40 produits connus du registre, et une règle de la méthode : ce que le relecteur a le droit d'ouvrir.
> - **Recommandation : (a)** — sans lecture, les 2 envois mesurés tiennent sous le seuil : 39 331 jetons au premier, 49 998 au second rejoué sur Sonnet. Opus sans lecture au second envoi n'est pas mesuré. Les 3 lectures de la passe 4 ont confirmé 1 réglage et posé 1 doute, qu'une commande a levé. Les 2 vérifications de la passe 5 ont confirmé 2 citations. Vérifier par l'exécution est le métier du vérificateur, servi par Haiku depuis ce matin. Je ne propose pas de passer le relecteur à Sonnet : 1 rejeu sur 1 lot ne fonde pas un changement de modèle, et une action de la restitution du jour propose de le mesurer. Source consultée : cette note, sections « Les 5 passes réelles » et « L'essai sur un modèle moins cher ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Fermer les lectures, mesurer, puis publier | Le relecteur reste sur Opus et n'ouvre plus aucun fichier : il dit ce qu'il n'a pas pu vérifier, et un vérificateur le rejoue. Chez un produit, le second envoi ne suit plus les exigences et leurs essais, tant que ces pièces ne sont pas jointes à la consigne. J'écris dans le texte d'ISTO qu'un second envoi long part à un relecteur neuf. Je mesure 5 passes réelles. Si leur médiane tient sous 60 000 jetons, je joue le contrôle d'avant publication et je publie. Sinon je vous rends la mesure | Simple × court, puis 150 minutes de contrôle | Possible : une version stable de retour ; les passes déjà jouées ne se reprennent pas |
| (b) Publier maintenant, passe en l'état | Je joue le contrôle d'avant publication et je publie. La forme finale tient le seuil de justesse : 58 975 jetons en médiane sur ses 5 passes. Chez un produit, un livrable testé demande 2 passes, qui coûtent ensemble de 90 000 à 200 000 jetons selon les fichiers que le relecteur ouvre | Simple × court : 150 minutes de contrôle | Possible : une version stable de retour ; les passes déjà jouées ne se reprennent pas |
| (c) Attendre la revue de la 3.2, le 23/01/2027 | Rien n'est publié. Les produits restent sur la version stable du 23/12/2026 : ni ISTO 3.2, ni le vérificateur sur Haiku, ni les correctifs du mois ne leur parviennent | Nul ; les produits attendent 1 mois | Sans objet : rien n'est publié |

> **Sans réponse** : rien n'est publié, et la 3.2 reste au pilot seul.

Aucune option ne peut publier tant que l'envoi du pilot est refusé. Ce refus date de ce matin, et la décision 356 de la restitution du 29/12/2026 le traite.

## Sources

- `todo/observabilite/fiches-agents.jsonl` : les fiches d'un même agent sont cumulées, et une passe est la différence entre 2 fiches successives.
- `todo/relectures-intention.jsonl` : les lignes des tests du lecteur de ce tour.
- `scripts/relecture-intention.mjs` 4.2.0 et `oracles/hook-flotte.mjs` : la passe allégée et la recopie de la consigne.
- `references/ISTO-OUTILLAGE.md`, le seuil de 60 000 jetons ; `references/INTENTION.md`, section 4.
- Note du relevé du 28/12/2026 : `output/03-etudes/Digit-AI - Note - Relevé des tours réels d ISTO 3.2 au pilot - 20261228r.md`.
- Sujets TF-3496, TF-3492 et TF-3495 du registre des travaux.

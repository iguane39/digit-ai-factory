---
role: étude courte demandée par la réponse « 338a » du porteur, le 28/12/2026 ; elle définit « la règle qui a produit un sujet », dit la donnée du dépôt qui la désigne, la mesure sur 30 jours et propose la forme que la revue de soi peut lui donner
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# La règle à l'origine d'un sujet du registre — 20261228d

Écrite pour le porteur de la Factory, qui a répondu « 338a » le 28/12/2026. Cette réponse demande d'instruire la mesure avant que la revue de soi nomme la règle qui a produit le plus de sujets. La revue de soi est le script hebdomadaire `scripts/revue-de-soi.mjs`. Elle ne change pas avant votre lecture.

## L'essentiel

Le registre ne dit pas quelle règle a produit un sujet : aucun champ ne la porte. Le titre la nomme en texte libre, et un motif écrit la lit dans 28 sujets de faux positif sur 62.

La réponse dépend de la lecture choisie. Parmi les faux positifs de 30 jours, le contrôle le plus nommé au titre est `oracle-document-imprime` : 6 sujets, tous corrigés. Toutes classes confondues, c'est le juge des restitutions, dès qu'on compte ses 2 fichiers comme un seul contrôle. Il pèse de 1,2 % à 4,1 % des sujets créés selon la fenêtre et le champ lu. Aucun contrôle ne dépasse cette part.

Recommandation : le script nomme, le tour de modèle propose. Chaque relevé lirait le contrôle le plus nommé sous une lecture figée, sans candidat. La proposition « modifier ou retirer » reviendrait au tour de modèle de la 4e revue d'essai, qui sait lire un contrôle et le juger.

## La définition proposée

La règle qui a produit un sujet est le contrôle dont le verdict a fait naître ce sujet. Elle se nomme au grain du fichier : un oracle, un hook, un script de recette. Quand le fichier porte plusieurs règles numérotées, elle se nomme au numéro, par exemple S8 pour une règle du juge des restitutions.

Cette définition ne vaut que pour un sujet né d'un verdict. Sur 30 jours, 324 sujets sur 575 portent une classe de défaut, et 62 portent la classe « oracle-faux-positif », celle d'un contrôle qui refuse un travail conforme. Un titre d'une autre classe peut nommer un contrôle sans qu'il soit en cause : le sujet demande parfois de l'étendre.

## Les données du dépôt

Cinq données voisines existent. Aucune ne désigne la règle à elle seule.

| Donnée | Contenu | Manque |
|---|---|---|
| Les champs d'une création | 32 champs relevés sur les 575 créations | aucun ne nomme un contrôle |
| La classe de défaut | 62 sujets « oracle-faux-positif », première classe sur 30 jours | une classe réunit des contrôles sans en désigner un |
| Le champ `oracle` d'une classe | rempli pour les 391 classes ; 239 y nomment un fichier | il nomme le contrôle qui doit attraper le défaut, pas celui qui a produit le sujet ; pour les faux positifs, il dit « l'oracle en cause » |
| Le titre du sujet | il nomme le contrôle en texte libre | un motif écrit n'en lit que 28 sur 62 |
| Les refus de fin de tour | le juge note la règle de chaque refus : S1 dans 289 refus sur 302, S4 dans 244 | un refus n'est pas un sujet |

Le motif lit un nom de fichier commençant par « oracle- », « hook- », « run- » ou « lib- », ou une règle numérotée S ou R. Les 34 autres titres nomment leur contrôle autrement. Sur 10 lus, 5 citent un script que le motif ne connaît pas, dont `check_html`, `render_page` et `ledger.py`.

## La mesure

Fenêtre de 30 jours, du 28/11 au 28/12/2026, registre et archive : 575 créations. Fenêtre de 90 jours : 1 946 créations.

Première lecture, la plus étroite : les sujets de classe « oracle-faux-positif », contrôle lu au titre.

| Mesure | 30 jours | 90 jours |
|---|---|---|
| Sujets de la classe | 62 | 183 |
| Titres où le motif lit un contrôle | 28, dont 24 n'en nomment qu'un | 79, dont 66 |
| Contrôles distincts nommés | 25 | 55 |
| Contrôle le plus nommé | `oracle-document-imprime`, 6 sujets | `oracle-document-imprime`, 7 sujets |
| État de ses sujets au 28/12 | 6 corrigés sur 6 | 7 corrigés sur 7 |
| Suivants | `oracle-bascule` et `oracle-secrets`, 2 chacun | `hook-restitution`, 5 ; `oracle-ecriture`, 4 |
| État des sujets de la classe | 50 corrigés, 9 candidats, 2 en cours, 1 écarté | 168 corrigés, 9 candidats, 3 en cours, 1 décidé, 2 écartés |

Lectures plus larges, toutes classes. Fichier par fichier, le premier change avec la fenêtre et le champ lu.

| Lecture, toutes classes | 30 jours, 575 créations | 90 jours, 1 946 créations |
|---|---|---|
| Premier fichier, titre seul | `oracle-document-imprime`, 7 sujets, 1,2 % | `hook-restitution`, 19 sujets, 1,0 % |
| Premier fichier, titre et contenu | `run-oracles-design`, 17 sujets, 3,0 % | `run-oracles-design`, 53 sujets, 2,7 % |
| Juge des restitutions, titre seul | 7 sujets, 1,2 % | 35 sujets, 1,8 % |
| Juge des restitutions, titre et contenu | 22 sujets, 3,8 % | 79 sujets, 4,1 % |

Le juge des restitutions tient en 2 fichiers, `hook-restitution` et `oracle-synthese`. Compté comme un seul contrôle, il est premier dans 3 lectures sur 4, et à égalité avec `oracle-document-imprime` dans la quatrième. Ses règles S1 et S4 concentrent aussi les refus de fin de tour. C'est le seul contrôle que 2 mesures indépendantes désignent.

Deux réserves bornent ce résultat. Un sujet qui nomme le juge ne naît pas toujours de son verdict : hors de la classe des faux positifs, il peut demander de l'étendre. Et vos réponses « 291b » du 16/12 et « 325b » du 24/12 ont déjà modifié les règles S1 et S4.

Le contenu d'un sujet est une donnée moins sûre que son titre. Sur 30 jours, le motif y lit un contrôle dans 209 sujets, mais 58 en citent plusieurs : le contenu nomme des contrôles voisins en passant.

## Les formes possibles

Trois formes tiennent. Elles sont posées en décision dans la restitution de ce tour.

- Le script nomme, le tour de modèle propose. Le relevé gagne 2 lignes sous une lecture figée, avec leur compte et la part des titres lus. Elles nomment le contrôle le plus cité au titre des faux positifs sur 30 jours, et le plus cité au titre toutes classes sur 90 jours. Les 2 fichiers du juge des restitutions y comptent pour un seul contrôle. Aucun candidat n'en naît. Le tour de modèle de la 4e revue d'essai fait la proposition, comme il porte déjà le retrait depuis votre réponse « 339b ».
- Le script nomme et inscrit. La revue tire un candidat « modifier ou retirer » quand un même contrôle reste premier 2 relevés de suite. Sur la mesure du jour, ce candidat viserait `oracle-document-imprime`, dont les 6 sujets sont corrigés, ou le juge des restitutions, déjà modifié 2 fois en décembre.
- Ne rien ajouter.

Une quatrième voie fiabiliserait la donnée : un champ facultatif qui nomme le contrôle à la création d'un sujet. Elle n'est pas proposée maintenant. Elle demande aux sessions un geste de plus à chaque création, pour une grandeur dont le premier contrôle pèse au plus 4,1 % des sujets.

## Bornes

- Le motif ne lit que 28 titres de faux positif sur 62. Le classement vaut pour ces 28 ; l'alternative, lire chaque titre à la main, ne se rejoue pas chaque semaine.
- La première lecture porte sur une classe et sur le titre. L'alternative, toutes les classes ou le contenu, change le premier contrôle : le tableau des lectures larges la donne.
- Un contrôle se compte au fichier, sauf le juge des restitutions, compté sur ses 2 fichiers. L'alternative, tout compter au fichier, le place premier dans 1 lecture sur 4.
- Un sujet compte pour 1, qu'il ait coûté 5 minutes ou 2 jours. Aucun champ ne permet de peser autrement.

Non mesuré ici : le lien de cause entre contrôles ajoutés et faux positifs.

## Rejouer

Les 3 scripts de mesure sont jetables et gardés à côté de cette étude, dans le fichier `.mesures.json` du même nom, avec leurs commandes et leurs relevés. Les refus se rejouent par `node scripts/mesurer-refus-fin-de-tour.mjs --depuis 2026-11-28 --json`.

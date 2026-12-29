---
destinataire: humain
---

# Synthèse Mandat — Passe allégée mesurée, vérificateur sur Haiku, envoi du pilot bloqué (29/12/2026)

## 0. Synthèse d'ouverture

Vos 2 lettres sont exécutées, mais ISTO 3.2 n'est pas publiée, et l'envoi du pilot est bloqué depuis ce matin. ISTO est la méthode qui mène de l'intention d'une demande à ses opérations. Son test du lecteur est allégé : un premier envoi au relecteur coûte 39 331 jetons, contre 62 585 hier. La médiane des 5 premières passes réelles vaut pourtant 73 942 jetons, au-dessus du seuil de 60 000 : votre règle interdit de publier. Dans sa forme finale, la passe tient le seuil de justesse : 58 975 jetons en médiane sur ses 5 passes. Le vérificateur de la flotte est sur Haiku, et un contrôle dit quand rejouer ses 2 jeux.

Un fait de ce matin bloque la suite. À 09:54, 2 produits ouverts sur le poste ont inscrit leur nom à la table des pseudonymes : « digit-ai.fr » et « Produit-95 ». Depuis, la porte de publication refuse tout envoi du pilot. Mes 12 enregistrements du jour restent donc sur ce poste.

3 décisions vous attendent. La 356 rouvre l'envoi du pilot, la 355 repose la publication d'ISTO 3.2, et la 354 a été posée hier par une autre session. Vous répondez par les sélecteurs de la dernière ligne.

Livré : [Mesure de la passe allégée du test du lecteur](output/03-etudes/Digit-AI%20-%20Note%20-%20Mesure%20de%20la%20passe%20allégée%20du%20test%20du%20lecteur%20-%2020261229a.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Note - Mesure de la passe allégée du test du lecteur - 20261229a.md)

## 1. En-tête d'identification

Restitution du tour mené au pilot `digit-ai-factory`, le 29/12/2026 de 08:42 à 10:42, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2.

12 agents ont travaillé. 1 agent de campagne sur Sonnet a construit le lot du vérificateur, en 43 minutes. 6 agents relecteurs ont joué les 7 passes réelles du tour, dont les 2 du test de cette restitution. 4 autres ont rejoué 2 consignes sur Sonnet et sur Haiku. 1 agent de documentation a lu le contrat des hooks de Claude Code.

Demande, dans vos mots : « 352a, 353a », reçue le 29/12/2026 à 08:42.

Usage (déduit) : vous tranchez 2 décisions, puis vous lisez ici si ISTO 3.2 est publiée, pourquoi, et ce qui vous revient.

## 2. Verdict en une ligne

Médiane des 5 passes réelles : 73 942 jetons pour un seuil de 60 000, rien n'est publié. Recettes des 2 lots : 77 cas pour l'outil du test du lecteur, 101 pour le hook de lancement, 59 pour le juge des modèles, 0 échec. Chaîne d'ISTO 3.2 chez un projet d'essai : 12 contrôles verts, et 1 défaut relevé à côté, sur la consignation du test. Envoi du pilot : refusé à 10:08, 37 constats.

## 3. Décisions attendues de l'humain

Les 5 bloquants qui retiennent la suite :

- L'envoi du pilot attend votre réponse à la décision 356. Sans elle, aucune session ne peut envoyer, et mes 12 enregistrements restent sur ce poste.
- La publication d'ISTO 3.2 attend votre réponse à la décision 355. Sans elle, rien n'est publié.
- Le cockpit des produits attend votre réponse à la décision 354. Sans elle, rien n'est construit.
- Les actions A-21, A-22, A-23 et A-24 attendent votre sélecteur. Sans lui, elles restent à lancer.
- Les actions A-9, A-10, A-13 et A-14 attendent leur date. Avant cette échéance, elles ne partent pas.

Ce tour pose 2 décisions, la 356 et la 355. La décision 354 vient d'une autre session, qui l'a posée hier à 17:58 dans [sa synthèse](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Etude%20du%20cockpit%20des%20usages%20des%20produits%20-%2020261228r.md) : je la repose mot pour mot. Hier, votre réponse ne l'a pas reprise : elle reste ouverte, et sa recommandation est celle de sa session. Son texte parle depuis sa session : « je » y désigne cette session-là, et O2 désigne la page générée au pilot, une des options de son étude. Répondez à chaque décision une seule fois, ici ou chez sa session. Donnée ici, votre réponse à la décision 354 sera exécutée par cette session, après vérification que la sienne ne l'a pas déjà reçue.

Les options (b) et (c) de la décision 355 reprennent 2 voies que vous n'avez pas retenues les 28 et 29/12 : la mesure d'aujourd'hui en change les chiffres. Aucune de ses options ne peut publier tant que l'envoi du pilot est refusé : répondez d'abord à la 356.

Chaque tableau d'options se lit ligne par ligne : l'option, ce qui se passe si vous la retenez, son coût et son retour arrière. Le coût se note en complexité × durée. La ligne « Sans réponse » dit ce qui s'applique d'ici là.

> **D-356 — Que fait-on des 2 noms de produit inscrits ce matin à la table des pseudonymes, « digit-ai.fr » et « Produit-95 », qui font refuser tout envoi du pilot ?**
>
> - **De quoi s'agit-il** : la table des pseudonymes, que la porte de publication et la garde d'avant-enregistrement lisent. 2 sessions ouvertes ce matin dans les dossiers `C:\dev\digit-ai.fr` et `C:\dev\Produit-95` y ont inscrit leur nom à 09:54.
> - **Le problème** : 37 lignes déjà publiées du pilot portent ces noms. 26 portent « digit-ai.fr » à l'intérieur de « factory.digit-ai.fr », le site de la Factory, que votre décision 214 (a) dit public. 7 citent « digit-ai.fr » seul : l'adresse du site, l'adresse de contact, un chemin. 4 portent « Produit-95 », dont la liste des prénoms qui sert à détecter les personnes. La porte refuse tout envoi du pilot. La garde d'avant-enregistrement, elle, réécrit le nom du site de la Factory dans tout fichier enregistré : il devient « factory. » suivi d'un pseudonyme.
> - **Pourquoi vous** : publication et doctrine : dire qu'un nom de produit est public ou protégé vous revient, comme pour vos décisions 36 (a) et 214 (a).
> - **Recommandation : (a)** — « digit-ai.fr » est le nom de domaine de votre société. Il est déjà publié dans 7 lignes du pilot, et il fait partie du nom du site de la Factory. Rien ne me dit que « Produit-95 » peut être cité : le réglage sûr s'applique. Source consultée : la sortie de l'envoi refusé de 10:08, et [la liste des produits de l'écosystème](scripts/lib-parc.mjs), `PRODUITS_DE_L_ECOSYSTEME`.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) « digit-ai.fr » devient public, « Produit-95 » reste protégé | « digit-ai.fr » rejoint les produits de l'écosystème, cités en clair, et sort de la table : 33 lignes sont libérées. « Produit-95 » reste à la table : ses 3 lignes de lots sont pseudonymisées, et la liste des prénoms garde le sien par une exception écrite. Je corrige l'anonymiseur et la porte : ils ne touchent plus un nom déclaré public qui en contient un autre. Puis j'envoie les 12 enregistrements | Moyen × court | Possible : réinscrire le nom à la table, puis pseudonymiser |
| (b) Les 2 noms restent protégés | L'outil du pilot pseudonymise 10 lignes : les 7 où « digit-ai.fr » est cité seul, adresse de votre site comprise, et les 3 lignes de lots de « Produit-95 ». Je corrige l'anonymiseur et la porte de la même façon, et la liste des prénoms garde le sien par une exception écrite. Puis j'envoie les 12 enregistrements | Moyen × court | Possible : l'histoire du dépôt garde les lignes d'origine |
| (c) Les 2 noms sortent de la table | Rien n'est pseudonymisé, et l'envoi repart aussitôt. Les 2 produits ne sont plus protégés dans les dépôts publics de la Factory | Simple × court | Possible : réinscrire les noms, puis pseudonymiser |

> **Sans réponse** : aucun envoi du pilot n'est possible, pour aucune session, et tout enregistrement d'un fichier qui nomme le site de la Factory en altère le nom.

> **D-355 — Comment ISTO 3.2 va-t-elle aux produits, maintenant que la passe allégée du test du lecteur dépasse encore son seuil de 60 000 jetons ?**
>
> - **De quoi s'agit-il** : la version stable du pilot, l'état que les produits suivent. Un produit hérite d'ISTO 3.2 et de son test du lecteur à sa première ouverture après cette publication.
> - **Le problème** : la médiane des 5 passes vaut 73 942 jetons, pour un seuil de 60 000. Dans la forme finale, un premier envoi coûte 39 331 jetons. Un second envoi coûte 158 705 jetons sur Opus avec 3 lectures, et 49 998 rejoué sur Sonnet sans lecture. Votre règle du 29/12 interdit de publier sur cette médiane. Les 5 passes jouées dans la forme finale, de la passe 3 à la passe 7, ont une médiane de 58 975 jetons : elle tient le seuil de 1 025 jetons, avec 2 passes au-dessus.
> - **Pourquoi vous** : c'est une publication vers les 40 produits connus du registre, et une règle de la méthode : ce que le relecteur a le droit d'ouvrir.
> - **Recommandation : (a)** — sans lecture, les 2 envois mesurés tiennent sous le seuil : 39 331 jetons au premier, 49 998 au second rejoué sur Sonnet. Opus sans lecture au second envoi n'est pas mesuré. Les 3 lectures de la passe 4 ont confirmé 1 réglage et posé 1 doute, qu'une commande a levé. Les 2 vérifications de la passe 5 ont confirmé 2 citations. Vérifier par l'exécution est le métier du vérificateur, servi par Haiku depuis ce matin. Je ne propose pas de passer le relecteur à Sonnet : 1 rejeu sur 1 lot ne fonde pas un changement de modèle, et l'action A-24 le mesure. Source consultée : [la note de mesure](output/03-etudes/Digit-AI%20-%20Note%20-%20Mesure%20de%20la%20passe%20allégée%20du%20test%20du%20lecteur%20-%2020261229a.md), sections « Les 5 passes réelles » et « L'essai sur un modèle moins cher ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Fermer les lectures, mesurer, puis publier | Le relecteur reste sur Opus et n'ouvre plus aucun fichier : il dit ce qu'il n'a pas pu vérifier, et un vérificateur le rejoue. Chez un produit, le second envoi ne suit plus les exigences et leurs essais, tant que ces pièces ne sont pas jointes à la consigne. J'écris dans le texte d'ISTO qu'un second envoi long part à un relecteur neuf. Je mesure 5 passes réelles. Si leur médiane tient sous 60 000 jetons, je joue le contrôle d'avant publication et je publie. Sinon je vous rends la mesure | Simple × court, puis 150 minutes de contrôle | Possible : une version stable de retour ; les passes déjà jouées ne se reprennent pas |
| (b) Publier maintenant, passe en l'état | Je joue le contrôle d'avant publication et je publie. La forme finale tient le seuil de justesse : 58 975 jetons en médiane sur ses 5 passes. Chez un produit, un livrable testé demande 2 passes, qui coûtent ensemble de 90 000 à 200 000 jetons selon les fichiers que le relecteur ouvre | Simple × court : 150 minutes de contrôle | Possible : une version stable de retour ; les passes déjà jouées ne se reprennent pas |
| (c) Attendre la revue de la 3.2, le 23/01/2027 | Rien n'est publié. Les produits restent sur la version stable du 23/12/2026 : ni ISTO 3.2, ni le vérificateur sur Haiku, ni les correctifs du mois ne leur parviennent | Nul ; les produits attendent 1 mois | Sans objet : rien n'est publié |

> **Sans réponse** : rien n'est publié, et la 3.2 reste au pilot seul.

> **D-354 — Construit-on le cockpit des produits sous la forme d'une page générée au pilot, l'option O2 (la page générée) de l'étude du 28/12/2026 ?**
>
> - **De quoi s'agit-il** : un générateur au pilot, qui lit les fichiers des produits du poste et écrit une page HTML hors des dépôts, ouverte dans un navigateur. Il n'existe pas encore.
> - **Le problème** : aujourd'hui, aucune page ne liste les 45 produits ; la page du registre affiche 2 711 sujets sans filtre par produit. La page montrerait dès le premier jour la liste, l'état, les améliorations et les fonctionnalités prévues. Ses cases d'usage resteraient vides chez 44 produits sur 45.
> - **Pourquoi vous** : produit et doctrine. C'est un objet durable de la Factory, et l'étude pose 2 hypothèses que vous seul validez : le seuil de 60 jours qui dit un produit à l'arrêt, et le compte de 45 produits.
> - **Recommandation : (a)** — c'est la seule forme qui affiche quelque chose au premier jour, sans service ni dépense, et le vide qu'elle montre pousse chaque produit à tenir son relevé. Source consultée : [l'étude du cockpit](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Cockpit%20des%20usages%20des%20produits%20-%2020261228t.md), sections « 4. Options » et « 5. Verdict ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Construire la page générée (O2) | Un sujet entre au registre et se construit au pilot : liste des produits, état, améliorations, fonctionnalités, cases d'usage vides là où rien n'est mesuré. Les 2 hypothèses sont validées telles quelles | Moyen × moyen ; aucun service | Possible : la page est un fichier du poste, elle se supprime |
| (b) Construire d'abord l'état déclaré par produit | Chaque produit déclare son état dans un fichier commun avant que la page ne soit écrite ; la règle des 60 jours n'est jamais affichée | Moyen × long : une pièce de plus à hériter par chaque produit | Possible : la pièce se retire de l'héritage |
| (c) Attendre la revue du 19/01/2027 | Rien n'est construit ; on recompte à cette date les produits qui tiennent un relevé d'usage | Nul | Possible : choisir (a) ou (b) plus tard |

> **Sans réponse** : (c), rien n'est construit avant la revue du 19/01/2027.

## 4. Traité — avec sa preuve

Ce tour a exécuté vos 2 lettres jusqu'à la règle que la 352 (a) fixait : sans médiane sous le seuil, pas de publication. Chaque puce dit ce qui est fait ; sa sous-puce en donne la preuve.

- Votre « 353a » : le rôle vérificateur de la flotte est sur Haiku, à l'effort non déclaré, comme la configuration mesurée.
  - preuve : 5 enregistrements locaux du pilot, de `e36011e0` à `6ede99b3`. `.claude/agents/verificateur.md` porte `model: haiku`. Sujet TF-3530 du registre.
- Un contrôle dit quand rejouer les 2 jeux, et ce qui ramène le rôle à Sonnet.
  - preuve : règle MS6 (le rejeu dû à chaque version) du juge des modèles en service, recette à 59 cas, 0 échec. Jouée en réel à 09:53 : MS6 passe, Haiku 5.5 est la version mesurée. Sur un référentiel où Haiku avance d'une version, l'appel de l'ouverture rend « rejeu dû », le repli dit dans ses 320 premiers caractères.
- Votre « 352a », premier geste : la consigne du relecteur porte le livrable, et il n'ouvre plus son fichier.
  - preuve : `scripts/relecture-intention.mjs` 4.2.0, recette à 77 cas, 0 échec ; la même recette rend 6 échecs sur le code de départ. Sujet TF-3492.
- Le hook de lancement recopie la consigne dans l'appel du relecteur. La session n'écrit que 3 phrases.
  - preuve : `oracles/hook-flotte.mjs`, recette à 101 cas, 0 échec. Passe 3, en réel : 0 appel d'outil, 39 331 jetons. Sans ce hook, la passe 1 a coûté 73 942 jetons.
- Un second envoi long part entier à un relecteur neuf, jamais au relecteur du premier envoi.
  - preuve : la passe 2, renvoyée au premier relecteur, a coûté 136 882 jetons. La règle a son cas de recette et son témoin.
- Votre « 352a », second geste : l'avertissement de fin de tour donne sa commande par le chemin complet du pilot. C'est le sujet TF-3495.
  - preuve : enregistrement `7687c05f`. Tranche 191 de la recette du juge : verte. Le juge remis au chemin relatif rend 5 échecs.
- Votre « 352a », la mesure : 5 passes réelles, dans l'ordre, sans en écarter.
  - preuve : fiches d'exécution des relecteurs. 73 942 et 136 882 jetons sur le lot de la passe ; 39 331 et 158 705 sur le lot du vérificateur ; 58 975 sur la note. Médiane : 73 942.
- Les 2 passes du test de cette restitution ont suivi, dans la forme finale. Les 5 passes de cette forme ont une médiane de 58 975 jetons.
  - preuve : fiches des 2 relecteurs, 71 116 et 49 864 jetons. Passes 3 à 7 triées : 39 331, 49 864, 58 975, 71 116 et 158 705. Ce second compte n'est pas celui de la règle.
- La médiane dépasse le seuil : j'ai suivi la branche « sinon » de votre option. Le relecteur a été essayé sur 2 modèles moins chers.
  - preuve : 4 rejeux des 2 consignes du lot du vérificateur. Sonnet 5.5 : 39 508 et 49 998 jetons, aucun appel d'outil. Haiku 5.5 : 50 166 et 89 328. Sonnet rend les 3 mêmes constats principaux qu'Opus ; Haiku est plus bruyant.
- Rien n'est publié.
  - preuve : aucune commande de publication n'a été jouée. La version stable des produits reste celle du 23/12/2026.
- La chaîne d'ISTO 3.2 est jouée chez un projet d'essai, installé depuis un clone du parc.
  - preuve : 12 contrôles verts, à 10:05, et 1 défaut relevé à côté : sans les tables de pseudonymes, la consignation du test échoue. Le rappel de réception et l'avertissement de fin de tour donnent une commande qui s'exécute depuis le projet. Le hook de lancement du projet recopie la consigne. Le vérificateur du projet est sur Haiku.
- La recette qui rendait rouge le contrôle d'avant publication, cette nuit, est corrigée.
  - preuve : enregistrement `198d1cf6`. Dans un clone Windows, 155 cas verts ; le code d'avant y rend 154 cas verts et 1 échec, celui de l'essai de nuit.
- La décision 353 n'avait été répondue qu'ici.
  - preuve : registre des décisions, 1 seule réponse, à 08:42. Le dernier message reçu par sa session d'origine date du 28/12 à 16:27.
- Le registre des travaux est écrit, sans être enregistré.
  - preuve : `todo/journaliser.mjs`, 11 événements, contrôle du registre PASS avant et après. 4 sujets mis à jour : TF-3496 (la publication d'ISTO 3.2), TF-3492 (le coût d'une passe), TF-3495 et TF-3530. 4 candidats inscrits : TF-3539 (les 2 noms et la porte), TF-3540 (les versions de modèle à dater), TF-3541 (la consignation chez un projet) et TF-3542 (les recettes aux 2 fins de ligne).

Test du lecteur : réussi après 9 corrections, par 2 agents relecteurs, 1 par envoi, en 139 secondes de relecture. Le premier envoi a jugé le livrable suffisant pour l'usage ; sa gêne : rien ne disait que vous n'aviez pas repris la décision 354 hier. Le suivi du fil n'a relevé ni promesse non tenue ni orphelin, sur 20 éléments livrés. Il signale 7 liens qui ne tiennent pas, et 1 chiffre non dit, la médiane de la forme finale. Ces 9 points sont repris dans ce texte ; les reprises n'ont pas été relues. Coût lu aux fiches : 71 116 jetons au premier envoi, 49 864 au second.

## 5. Non traité — avec son motif

- ISTO 3.2 n'est pas publiée — motif : borne_atteinte, la médiane des 5 passes dépasse le seuil ; la décision 355 la repose.
- Les 12 enregistrements du jour ne sont pas envoyés — motif : dependance_externe, la porte de publication refuse l'envoi depuis l'inscription des 2 noms ; la décision 356 la traite.
- Les 2 registres du pilot ne sont pas enregistrés — motif : dependance_externe, leur enregistrement altérerait 5 mentions du site de la Factory.
- Le contrôle d'avant publication n'est pas joué — motif : borne_atteinte, il ne se joue qu'avant une publication. L'essai de nuit le rejouera à 03:00, sur l'état publié, donc sans mes enregistrements.
- La recette entière du pilot n'est pas jouée sur les 2 lots — motif : borne_atteinte, elle dure plus de 100 minutes ; la recette hébergée la jouera à l'envoi.
- La note n'a pas reçu de second envoi, et ses ajouts d'après test ne sont pas relus — motif : borne_atteinte, le fil du tour est suivi sur cette restitution.
- Opus 5.6 et Sonnet 5.6, servis sur le poste depuis ce matin, ne sont pas datés au référentiel des modèles — motif : hors_mandat ; candidat TF-3540, action A-23.
- Sans les tables de pseudonymes, un projet ne peut pas consigner son test du lecteur — motif : hors_mandat, l'essai l'a montré ; candidat TF-3541.
- Le message envoyé à un relecteur déjà lancé ne passe pas par le hook de lancement — motif : hors_mandat, un second envoi court part encore en ligne, écrit par la session.
- Les 3 retouches voisines du sujet TF-3495 ne sont pas faites — motif : hors_mandat, votre option ne nommait que la commande.
- Les 2 arbres de travail du tour ne sont pas retirés — motif : dependance_externe, leur retrait exige des enregistrements envoyés.

## 6. Écarts à la lettre

Vous avez choisi « Je donne les pièces au relecteur dans sa consigne » → le hook de lancement remet la consigne, qui porte les pièces → pourquoi : la session n'a plus à la recopier.

- Recopiée par la session, la consigne de la passe 1 lui aurait coûté 34 420 jetons de sortie.
- Ce coût n'apparaît pas à la fiche du relecteur. Mon essai du 28/12 ne l'avait pas compté.

Vous avez choisi « Je mesure 5 passes réelles » → j'ai compté les 5 premières du tour → pourquoi : choisir les passes après les avoir mesurées aurait faussé la médiane.

- La règle est enregistrée au fil à 09:38, après la passe 1 et avant le résultat de la passe 2. Les 2 premières comptent.
- La passe a changé 3 fois pendant la mesure. La forme finale compte 5 passes avec le test de cette restitution : leur médiane, 58 975 jetons, n'est pas celle de la règle.

ISTO 3.2 dit « 2 envois au même agent » pour un livrable courant → un second envoi long part à un relecteur neuf → pourquoi : renvoyé au premier, il lui fait relire 2 fois son contexte.

- C'est la passe à part que le texte prescrit au livrable à enjeu. Le texte d'ISTO n'est pas changé : l'option (a) de la décision 355 le propose.

Vous avez choisi « Les 2 jeux se rejouent à chaque version de modèle » → un contrôle dit le rejeu dû, il ne le lance pas → pourquoi : un rejeu compte 270 exécutions par jeu.

- Une session lit le résultat du rejeu, puis applique le repli s'il échoue.
- Ajouts de ma part : l'essai chez un projet d'essai, l'essai sur Haiku en plus de Sonnet, et l'action A-24. La recette de la porte est corrigée, mais le contrôle d'avant publication qu'elle préparait n'est pas joué.
- Le relecteur de la passe 4 a relevé 3 fichiers livrés sans ligne dans mon fil. Je les ai ajoutés au fil à 10:22.
- Le fil de ce tour est enregistré à 08:57, avant la première écriture. Je l'ai révisé 2 fois, à 09:38 et à 10:22. Il compte 3 454 signes, pour une borne de 3 000.
- L'agent de campagne a pris 43 minutes, pour 45 visées.

## 7. Risques

- Tout enregistrement d'un registre du pilot altère le nom du site de la Factory, tant que la décision 356 n'est pas tranchée.
  - signal : « factory. » suivi d'un pseudonyme dans le diff d'un enregistrement ;
  - parade : n'enregistrer ni `todo/TODO.jsonl` ni `decisions/REGISTRE.jsonl` d'ici là ; les autres sessions du pilot ne le savent pas.
- Mes 12 enregistrements ne vivent que sur ce poste.
  - signal : un écart de 12 entre la branche principale locale et la branche publiée ;
  - parade : l'envoi dès votre réponse à la décision 356.
- Le hook de lancement accorde lui-même la permission de l'appel qu'il réécrit.
  - signal : un agent lancé avec une consigne que la session n'a pas écrite ;
  - parade : il ne joue que pour un agent relecteur, sans outil d'écriture, et pour un fichier de consigne écrit par l'outil du test.
- Le vérificateur sur Haiku peut se tromper sans bruit sur une tâche plus dure que les 2 jeux.
  - signal : un verdict « fait » démenti par une relecture ;
  - parade : le repli à Sonnet, par la source de la définition et un enregistrement.
- La copie enregistrée de cette restitution portera des pseudonymes à la place des 2 noms.
  - signal : un écart entre le fichier du poste et sa version enregistrée ;
  - parade : la version affichée ici fait foi pour vous ; l'écart se règle avec la décision 356.

## 8. Prochaines actions

Ordre : votre réponse à la décision 356 d'abord, elle rouvre l'envoi du pilot pour toutes les sessions. La décision 355 ensuite, qui décide de la suite d'ISTO 3.2. A-21, A-22, A-23 et A-24 peuvent partir à tout moment. A-9, A-10, A-13 et A-14 partent à leur date.

Le tableau garde les sélecteurs de ma restitution d'hier ; A-23 et A-24 sont nouvelles. Il se lit ligne par ligne. Chaque ligne dit le sélecteur, ce que l'action change, son statut et son sujet au registre. Elle dit ensuite qui la porte, ce qui la retient, où elle se joue et ce que coûte de ne pas la faire.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-9 | Lire le 30/12/2026 la preuve de fin de l'action 5 | à lancer | TF-3336 | auto_ia | borne_atteinte : la fenêtre de 7 jours se ferme le 30/12/2026 | `node scripts/mesurer-refus-fin-de-tour.mjs --depuis 2026-12-23 --par-produit --bascule-regle 2026-12-18T18:20:00.000Z` | si rien n'est fait : l'effet de votre décision du 16/12 chez les produits reste non constaté |
| A-10 | Tenir le 30/12/2026 la 2e exécution hebdomadaire de l'œil critique | à lancer | TF-3334 | auto_ia | borne_atteinte : une exécution par semaine ; l'ouverture du pilot le dira à la session | skill `oeil-critique` | si rien n'est fait : la série de 4 repères s'interrompt |
| A-13 | Lire le 31/12/2026 les 7 essais nocturnes et la mesure sur 7 jours des refus de fin de tour | à lancer | TF-3337 et TF-3421 | auto_ia | borne_atteinte : 7 nuits et 7 jours sont nécessaires ; l'ouverture du pilot dira ces 2 revues dues à la session | `node scripts/installer-essai-nocturne.mjs --etat` ; `node scripts/mesurer-refus-fin-de-tour.mjs --depuis 2026-12-24` | si rien n'est fait : vos décisions 325 et 327 restent sans preuve de fin |
| A-14 | Jouer les revues de soi d'essai 2 à 4, puis le tour de modèle à la main | à lancer | TF-3346 | auto_ia | borne_atteinte : une revue par semaine ; la 2e est jouée ce 28/12 par une autre session, la prochaine est due le lundi 04/01/2027 | `node scripts/revue-de-soi.mjs` | si rien n'est fait : la série des 4 revues d'essai s'arrête à 2, et la décision du 22/02/2027 se prend sur une demi-mesure |
| A-21 | Durcir la recette de la reprise du temps de critique : relancer tous les tiers doit la faire échouer | à lancer | TF-3537 | auto_ia | hors_mandat : votre lettre demandait la critique croisée, livrée ; votre sélecteur lance cette preuve | `scripts/recette-phases.mjs` du skill | si rien n'est fait : une reprise peut redemander une critique déjà rendue sans qu'une recette le voie |
| A-22 | Faire lire aussi un titre de bloc en gras aux contrôles « Livré », affichage et sélecteurs du contrôle de fin de tour | à lancer | TF-3538 | auto_ia | hors_mandat : votre action A-11 portait sur le juge de forme ; votre sélecteur la lance | `oracles/hook-restitution.mjs` et sa recette | si rien n'est fait : une restitution aux titres en gras n'est pas jugée sur ces 3 points |
| A-23 | Dater au référentiel des modèles les 2 versions servies depuis ce matin, Opus 5.6 et Sonnet 5.6 | à lancer | TF-3540 | auto_ia | hors_mandat : vos 2 lettres ne portaient pas sur le référentiel ; votre sélecteur la lance | `node oracles/oracle-modeles-en-service.mjs` | si rien n'est fait : le juge des modèles rend 2 échecs à chaque ouverture du pilot |
| A-24 | Mesurer le relecteur sur Sonnet contre Opus au banc d'évaluation métier, sur un jeu de 30 relectures à écrire | à lancer | TF-3492 | auto_ia | gate_gouvernance : un jeu neuf à écrire et 270 exécutions sur votre abonnement ; vos décisions 345 et 351 ont lancé les mesures des 2 autres rôles | `oracles/banc-metier/` et le banc de la forge des agents | si rien n'est fait : le modèle du relecteur reste choisi sans mesure, à l'effort élevé d'Opus |

## 9. Traces

- Passe allégée : `scripts/relecture-intention.mjs` et sa recette, `oracles/hook-flotte.mjs` et sa recette, `references/RELECTURE-INTENTION.md` 3.2.0, `references/ISTO-OUTILLAGE.md` ; enregistrements `d0c0c19e`, `7db73175`, `f2219113` et `e610bf60`.
- Avertissement de fin de tour : `oracles/oracle-synthese.mjs`, enregistrement `7687c05f`.
- Recette de la porte : `gabarits/oracle-lot-retours.test.mjs`, enregistrement `198d1cf6` ; essai de nuit : `C:\dev\_stable\essai-nocturne-20261229-0328.log`.
- Vérificateur : `gabarits/flotte/verificateur.yaml`, `.claude/agents/verificateur.md`, `references/MODELES-EN-SERVICE.json` 1.7.0, `oracles/oracle-modeles-en-service.mjs`, `gabarits/HERITAGE.json` 1.109.0, `CONTRAT-INTERFACE.md`, `gabarits/flotte/README.md` ; enregistrements `e36011e0`, `59c95f5e`, `363a0b8b`, `93198301` et `6ede99b3`.
- Mesure : note liée en tête ; `todo/observabilite/fiches-agents.jsonl` ; `todo/relectures-intention.jsonl`, lignes du 29/12.
- Essai chez un projet d'essai et envoi refusé : dossier temporaire de la session, `campagne-swot\t6\essai-produit\` et `campagne-swot\t6\push-pilot-1.txt`.
- Registre : `todo/TODO.jsonl` et `decisions/REGISTRE.jsonl`, écrits et non enregistrés.
- Enregistrements locaux : 11 pour les 2 lots, cités plus haut, et 1 pour la note et cette synthèse.
- Fil : capture `C-a1fe9a04-6`.
- Restitution précédente : `output/04-plans/Digit-AI - Synthese Mandat - Critique croisee du Trio et 5 actions rendues - 20261228u.md`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Passe allegee mesuree et verificateur sur Haiku - 20261229b.md`.

Réponse recommandée : 356a, 355a, 354a, A21, A22, A23, A24

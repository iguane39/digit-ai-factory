---
role: test d'ISTO 3.0 avant son implémentation, joué sur le produit Produit-12 en lecture seule ; écarts entre l'intention et l'existant, corrections à jouer, intention à revoir, verdict sur la méthode
destinataire: humain
lecteur: porteur de la Factory, qui décide de l'adoption d'ISTO 3.0 (D-308) et des corrections à jouer sur le produit
sources_de_verite: [C:/dev/Produit-12 au commit c20026e (production au commit ebb055f, version 0.9.17), lu le 20/12/2026 de 15:31 à 15:41 ; input/PROMPT-PRODUIT.md ; forge/etapes/conception/EXIGENCES.json, CASCADE.md, cascade/CASCADE.json, CONSTITUTION.md ; forge/ledger.jsonl (881 lignes) ; forge/boucle-brouillons/indicateurs.jsonl (15 relevés) ; forge/DOSSIER-MEP.md ; output/Produit-12 - Synthese - Brouillons du 16 au 18 decembre - 20261218a.md ; output/03-etudes/Digit-AI - Proposition - ISTO 3.0 projet de referentiel - 20261220b.md]
verifie_le: 2026-12-20
---

# Test d'ISTO 3.0 sur Produit-12 — 20261220c

Écrit pour le porteur de la Factory, qui doit décider s'il adopte ISTO 3.0 et quelles corrections il fait jouer sur le produit.
Le test est mené en lecture seule : rien n'a été modifié dans le produit.

## La réponse, en tête

Le produit tient la lettre du brief et manque son usage. Sur 29 demandes du brief, 21 sont couvertes, 8 en partie, aucune
absente. Les 205 exigences sont toutes rattachées à la cascade, sans orpheline. Pourtant, sur la dernière fenêtre mesurée
(16 au 18/12), 6 brouillons sur 64 dont le sort est connu ont servi, soit 0,094 ; le relevé brut disait 36 tranchés,
et la synthèse du 18/12 y ajoute 28 brouillons relayés à la main depuis le dossier des brouillons. La gestionnaire n'en a envoyé aucun.
Le temps rendu au cabinet, qui est la raison du produit, n'est mesuré par rien.

ISTO 2.1 a noté que le temps rendu n'était pas mesuré, puis l'a laissé tel quel : sa cascade est ratifiée et complète,
et ses valeurs n'ont pas été relevées depuis le 02/10. Elle ne fait pas de l'usage son indicateur. ISTO 3.0 le voit dès la première pièce, l'usage : qui agit avec le résultat, pour faire quoi juste après.

**Recommandation** : adopter ISTO 3.0 avec 4 amendements tirés de ce test (section 6), et faire jouer sur le produit
les 3 premières corrections de la section 4, qui ne coûtent aucun code : mesurer le temps, demander l'usage aux
gestionnaires, arbitrer le ton. Le reste attend leurs résultats.

## 1. La capture ISTO 3.0 du produit

ISTO 3.0 demande 4 pièces, citées dans les mots du demandeur ou marquées « déduite ». Ce tableau les reconstruit à partir
du brief du 05/08 et des retours venus ensuite.

| Pièce | Dans les mots du demandeur | Statut |
|---|---|---|
| Usage | « à insérer dans les boîtes des utilisateurs directement afin que ceux-ci n'aient pas à aller dans l'application d'administration pour traiter leurs emails » (`input/PROMPT-PRODUIT.md`) | citée ; mais le champ « Cible » du même brief dit « les administrateurs de la plateforme » |
| Critère de succès | « des temps de traitement assez longs pour une plus-value parfois peu importante » : le succès serait du temps rendu | déduite ; « Job principal : confère le problème » ne la pose pas |
| Contre-exemple | le gérant : « les réponses formulées par l'IA sont très très protocolaires en reprenant les articles de loi » (ledger seq 811, 18/12) ; la gestionnaire : « Tu parles de l'expulsion de quel locataire ? » (27/11) | citée, venue après la production |
| Forme du livrable | « V1 pleinement fonctionnelle attendue + des propositions d'amélioration pour une v2 » | citée |
| Questions à rejouer | combien de temps le produit me rend-il ; quels brouillons servent, lesquels non ; puis-je laisser partir sans relire | déduites ; aucune n'a été posée au cabinet |

La capture montre 2 utilisateurs que le brief confond : l'administrateur, qui paramètre et supervise, et la gestionnaire,
qui reçoit le brouillon dans sa boîte. Toute la valeur du produit passe par la seconde. Le `CLAUDE.md` du produit écrit
encore : « Destinataires : les administrateurs de la plateforme ».

## 2. L'existant, mesuré

Les chiffres ci-dessous viennent du dépôt et des relevés de la boucle des brouillons ; aucun n'a été recalculé en
production.

| Mesure | Valeur | Source |
|---|---|---|
| Demandes du brief couvertes | 21 couvertes, 8 partielles, 0 absente, sur 29 | matrice brief → exigences → code → production |
| Exigences | 205 (73 MVP, 129 V1, 3 V2), 0 orpheline dans la cascade | `EXIGENCES.json`, `CASCADE.json` |
| Versions depuis le 08/11 | 18 numéros, de la 0.9.0 à la 0.9.17, pour 134 commits | `git log`, `DOSSIER-MEP.md` |
| Boîtes en service | 1 gestionnaire et la boîte gestion ; 2 gestionnaires passées en « dépôt seul » à la 0.9.17 | `DOSSIER-MEP.md` section 44 |
| Taux d'utilisation des brouillons | 0,091 le 27/11 ; 0,583 le 14/12 sur 24 tranchés ; 0,094 le 18/12 sur 64 tranchés, corrigé | `indicateurs.jsonl`, synthèse du 18/12 |
| Brouillons de syndic | 12 tranchés depuis le 23/11 : 12 supprimés, 0 envoyé | synthèse du 18/12 |
| Coût de Claude | 8,91 USD estimés du 27/11 au 18/12, pour 1 025 appels | `indicateurs.jsonl` |
| Temps rendu au cabinet | non mesuré | `CASCADE.json` STR-1, « mesure_absente » |

Le taux de 0,094 porte sur une fenêtre de 2 jours qui suit l'ajout de la boîte gestion et de son routage. Il ne suffit
pas à juger le produit : il montre qu'aucune mesure ne dit encore si le produit sert.

## 3. Les écarts entre l'intention et l'existant

Chaque écart porte sa preuve, relue à la source. Les 4 premiers sont ceux qu'ISTO 3.0 fait voir en premier ; la dernière colonne dit ce qu'ISTO 2.1 en avait vu.

| N° | Écart | Preuve | Vu par ISTO 2.1 ? |
|---|---|---|---|
| 1 | Le critère de succès n'est pas mesuré. Le temps rendu est la raison du produit, et rien ne le relève, ni avant ni après. | `CASCADE.json` : « le temps gagné n'est mesuré par rien » ; aucun chronométrage dans `services/stats.py` | noté comme absent, puis ratifié tel quel le 02/10 |
| 2 | L'utilisateur qui compte n'a pas été questionné. Les besoins de la gestionnaire (noms justes, bon dossier, ton) sont arrivés par des retours après la production. | retours du 27/11, du 03/12 (« noms et civilités souvent mal repris », seq 654) et du 17/12 (« grosse erreur gestionnaire + nom prop ») | non : la cascade nomme « le collaborateur » sans capture de son usage |
| 3 | 2 parties prenantes divergent sans arbitrage écrit. E-150 exigeait de citer le texte de loi (votre demande du 30/11) ; le gérant demande un langage adouci sans articles de loi (18/12). La 0.9.15 a retourné la règle. | ledger seq 811 ; `E-150`, `E-185`, `E-186` | non |
| 4 | Le produit brouillonne des types que personne n'envoie. | 12 brouillons de syndic, 12 supprimés ; 8 brouillons de permis de louer, dont les mails demandent de ne pas répondre | non : la cascade compte les brouillons déposés, pas leur sort par type |
| 5 | La cascade ne suit plus les décisions. 18 décisions ou demandes ont changé ou précisé l'intention depuis le 06/09 ; ses en-têtes datent du 03/10. STR-1 décrit un seul collaborateur, alors que le routage vers le gestionnaire du dossier est en production. | `CASCADE.json` 1.1.0 du 03/10 ; ledger seq 732, 740, 842 | en partie : l'oracle de cascade du pilot la juge en FAIL sur son format, pas sur son fond |
| 6 | Les capacités ajoutées hors du brief ne disent pas l'usage qu'elles servent : norme de rangement, référentiel des tiers, routage, lecture des pièces jointes, mémentos. | E-100 à E-109, E-085 à E-098, E-172 à E-177, E-192 à E-206 | non |
| 7 | 4 demandes du brief sont restées partielles sans décision : l'envoi direct par type, les gains sur l'accueil, Google Drive et OneDrive, la réorganisation par dossier modèle. | E-011 (V1), E-018, E-051 à E-053 (V2), E-023 ; aucune décision de renoncement au ledger | non |
| 8 | L'indicateur d'usage est faux à sa source. Le relevé du 18/12 garde 0,167 ; la synthèse le corrige à 0,094. | `indicateurs.jsonl` ligne 15 | non |
| 9 | Les questions au porteur s'accumulent. Q-07 et Q-08 sont ouvertes depuis septembre, Q-06 est périmée (le GO de la 0.4.0 est donné le 31/08, seq 95), et environ 19 décisions postérieures à D-270 n'ont pas de réponse retrouvée au ledger (estimation à vérifier). | `forge/QUESTIONS.md` ; ledger | non |

L'écart de fond tient en une phrase : le produit a été construit pour la liste du brief et réparé par les retours. Il
n'a jamais été piloté par le temps qu'il rend. Les 18 versions en 6 semaines corrigent la qualité des brouillons, une
par une, sans qu'aucune mesure dise lesquels valent d'être écrits.

## 4. Les corrections pour relier l'intention aux opérations

L'ordre suit le principe d'ISTO 3.0 : mesurer avant de changer. Les 3 premières corrections ne demandent aucun code. Le
coût est donné en complexité × durée : « simple × court » tient en une session, « moyen × court » en 2 ou 3 ; aucune
correction ne demande de dépense hors de Claude.

| N° | Correction | Écart | Coût | Qui décide |
|---|---|---|---|---|
| C1 | Mesurer le temps rendu. Avant : 20 mails chronométrés par la gestionnaire, par type, sans brouillon. Après : les mêmes types avec brouillon. En mesure indirecte, sans geste du cabinet : le délai médian entre réception et réponse dans les boîtes, avant et après le 08/11, lu en lecture seule par un run du produit, avec l'accès que la boucle des brouillons emploie déjà (D-265 du produit). | 1 | simple × court | le porteur, puis le cabinet pour le chronométrage |
| C2 | Demander l'usage aux 3 gestionnaires et au gérant, en 30 minutes : quels mails coûtent du temps, quels brouillons aident, pourquoi 2 boîtes sont passées en « dépôt seul ». Les réponses deviennent la pièce « Usage » et les questions à rejouer. | 2, 9 | simple × court | le porteur |
| C3 | Arbitrer le ton par écrit : la voix du cabinet prime pour le ton ; la justesse juridique reste dans le fond, sans citer les articles. La règle entre dans `CONSTITUTION.md` avec la décision qui la porte. | 3 | simple × court | le porteur, avec le gérant |
| C4 | Un tableau par type de mail : brouillons déposés, envoyés tels quels, retouchés, supprimés. Un type à 0 envoi sur 10 tranchés cesse d'être brouillonné, sur décision : à 10, un zéro n'est plus un hasard. Un type peu servi mais non nul se juge au bilan de C1. Le syndic et le permis de louer sont les premiers cas (proposition D-307 du produit). | 4 | simple × court | le porteur |
| C5 | Corriger l'indicateur à sa source et le recalculer par le script, plus à la main. | 8 | simple × court | aucune décision : correction de défaut |
| C6 | Remettre la cascade à jour comme carte d'impact d'une page (annexe d'ISTO 3.0) : but, temps rendu ; acteurs, gestionnaire, gérant, boîte gestion, administrateur ; impacts, chacun avec sa mesure ; puis les capacités. Chaque capacité hors brief nomme l'impact qu'elle sert, ou sort. | 5, 6 | moyen × court | le porteur valide la carte |
| C7 | Trancher les 4 demandes partielles du brief : maintenir avec un palier, ou déclarer en non-objectif. | 7 | simple × court | le porteur |
| C8 | Purger les questions : clore Q-06 à Q-08 dans `QUESTIONS.md` et reposer en un seul lot les décisions ouvertes du produit. | 9 | simple × court | le porteur |
| C9 | Geler les capacités neuves (mémentos, lecture des pièces jointes au-delà de la 0.9.16) jusqu'au premier bilan de C1 et C4. | 1, 4, 6 | nul | le porteur |

C9 est une optimisation de l'effort, pas une correction : elle évite de construire avant de savoir ce qui sert. Elle
peut se lever capacité par capacité, sur une mesure.

## 5. L'intention à revoir

L'intention ratifiée par vous le 02/10 (D-21 (a) du produit, ledger seq 237) tient : « Rendre au cabinet le temps que lui coûte le courrier de faible valeur, sans
rien perdre de la justesse ni de la maîtrise de ce qui part en son nom ». Elle est juste, mais elle mêle 2 produits et
ne nomme pas qui agit. Voici une reformulation proposée. Elle est à valider par vous, puis par le cabinet.

**Intention 1, le courrier.** Les gestionnaires répondent plus vite au courrier répétitif. Pour les types où un
brouillon juste est possible, elles le relisent et l'envoient depuis leur propre boîte, sans relais à la main. Les autres
types ne sont pas brouillonnés.

- Critère de succès : un temps médian par mail en baisse, mesuré par C1 ; une part de brouillons utilisés par type,
  au-dessus d'un seuil fixé après le premier mois de mesure ; aucun mail acheminé au mauvais propriétaire.
- Contre-exemple : un brouillon protocolaire qui cite la loi, ou qui confond les locataires.
- Non-objectifs, jusqu'à décision contraire : l'envoi automatique, la réponse juridique argumentée.

**Intention 2, les documents.** Un document reçu se retrouve dans le bon dossier, sous le bon nom, sans geste de la
gestionnaire. Un document demandé se joint en un geste.

- Critère de succès : la part des pièces jointes rangées sans correction, et le temps pour retrouver une pièce.
  Aucune des deux n'est mesurée aujourd'hui.

Séparer les 2 intentions permet de mesurer chacune et de dire laquelle prime quand le temps de construction manque.

## 6. Le verdict sur ISTO 3.0

Le test confirme le cœur d'ISTO 3.0 et fait apparaître 4 manques dans son texte. Ce tableau donne le résultat partie
par partie.

| Partie d'ISTO 3.0 | Résultat du test |
|---|---|
| 1. Capturer : l'usage | tient : la question « qui agit avec le résultat » révèle la confusion entre administrateur et gestionnaire, écarts 2 et 6 |
| 1. Capturer : critère et contre-exemple | tient : le critère manquant est l'écart de fond, écart 1 ; les contre-exemples existaient, dans les retours |
| 2. Valider à la mesure de l'enjeu | manque : le texte ne prévoit qu'un demandeur ; un produit a un porteur, un client et des utilisateurs |
| 3. Choisir en le justifiant | tient : la règle d'arbitrage entre parties prenantes aurait évité l'aller-retour sur la loi, écart 3 |
| 4. Le test du lecteur | à adapter : pour un produit, le lecteur est l'utilisateur, et la boucle des brouillons en est déjà un ; un brouillon supprimé est un échec du test |
| 5. Apprendre des retours | manque : « chaque retour révise la capture » n'a pas de déclencheur ; 18 décisions ont changé l'intention sans que la cascade soit révisée |
| 6. Se mesurer | manque : « premier coup juste » compte vos reprises, pas l'usage d'un produit par ses utilisateurs |
| Annexe : cascade de produit | tient : la cascade à 0 orpheline n'a rien bloqué de faux et n'a rien vu ; la carte d'impact non bloquante suffit |

Les 4 amendements proposés avant l'implémentation, à insérer dans le projet 20261220b :

1. **Section 1, usage.** « Quand l'utilisateur du résultat n'est pas le demandeur, l'usage se capture chez l'utilisateur,
   et chaque partie prenante a sa ligne. »
2. **Section 2, validation.** « Pour un produit, l'accord porte aussi sur la capture des utilisateurs : le porteur la
   valide, et le client la confirme quand elle engage son métier. »
3. **Section 5, retours.** « Une décision qui ajoute, retire ou réoriente une capacité nomme la pièce de la capture
   qu'elle sert ou qu'elle révise ; sans elle, la capture est réputée périmée. »
4. **Section 6, mesure.** « Pour un produit en service, l'indicateur est l'usage de ses sorties par ses utilisateurs,
   relevé à chaque version, à côté du coût. »

Les amendements 1, 2 et 4 élargissent une règle existante sans en ajouter. Le 3 ajoute une règle ; la section 5 exige
qu'elle en nomme une à retirer. Je propose la ligne « Relecture d'intention » de chaque restitution (règle S79 de la
synthèse) : le test du lecteur la remplace déjà sur les travaux à enjeu. Ce retrait est à confirmer au lot 3 du projet 20261220b, celui des retraits.

Ce test fait aussi apparaître une tension dans la section 2 d'ISTO 3.0. Il porte sur un produit : ISTO 3.0 l'aurait
classé à enjeu, et aurait exigé d'envoyer d'abord les 4 pièces et un squelette. Votre demande était pourtant claire, et
aucune pièce déduite ne changeait le livrable. La liste des cas à enjeu (durée, tiers, dépense, produit) est un indice,
pas un critère. Le critère doit rester celui de
la section 1 : une pièce déduite qui change le livrable se pose en question.

## 7. Bornes du test

Ces limites disent ce que le test n'établit pas.

- 1 produit, et le seul qui porte une cascade. Le verdict sur ISTO 3.0 vaut pour un produit en service, pas pour une
  étude ou un document.
- Lecture du dépôt seulement : aucune lecture de la base de production ni des boîtes. Les chiffres de production viennent
  des relevés du produit.
- Le taux d'utilisation varie fort d'une fenêtre à l'autre (de 0,09 à 0,58) ; les tranchés sont peu nombreux.
- La matrice des 29 demandes du brief a été dressée par un agent de relevé et recomptée sur 6 lignes. Les décisions
  ouvertes sont une estimation, par la recherche de leur réponse au ledger.
- Le test du lecteur de la section 4 d'ISTO 3.0 a été joué sur ce document avant remise, par un relecteur qui ne l'a pas
  écrit. Il a pris la décision avec le livrable seul et relevé 8 manques ; les 8 sont corrigés dans cette version.

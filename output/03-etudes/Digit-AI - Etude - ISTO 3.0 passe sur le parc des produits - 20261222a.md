---
role: passage d'ISTO 3.0 sur les 12 produits construits présents sur ce poste, en lecture seule ; ce qui manque à chaque produit vu d'ISTO, et les amendements à ISTO que plusieurs produits justifient
destinataire: humain
lecteur: porteur de la Factory, qui décide des amendements à ISTO 3.0 et des corrections à lancer chez chaque produit
sources_de_verite: [dépôts des 12 produits sous C:/dev, inventoriés de 07:41 à 07:47, puis lus en lecture seule le 22/12/2026 de 07:52 à 08:05 par 6 agents (ledger ou journal hors run, briefs, exigences, dossiers MEP, output, git log) ; references/INTENTION.md 3.0.0 ; output/03-etudes/Digit-AI - Etude - Test ISTO 3.0 sur Produit-12 - 20261220c.md ; table des pseudonymes du canal confidentiel]
verifie_le: 2026-12-22
---

# ISTO 3.0 passé sur le parc des produits — 20261222a

Écrit pour le porteur de la Factory. Il doit décider quels amendements entrent dans ISTO, et quelles corrections il fait
jouer chez chaque produit. Le passage est mené en lecture seule : rien n'a été modifié, ni chez un produit ni dans ISTO.

## La réponse, en tête

**Les produits tiennent la construction et manquent la mesure de leur usage.** Sur 12 produits, 9 n'ont aucune mesure
qui dise si leur utilisateur s'en sert. Les 3 autres n'en ont qu'une partielle : Produit-12 compte ses brouillons utilisés
mais pas le temps rendu, Produit-79 ne sait pas attribuer 7 réservations sur 12, Produit-90 mesure un résultat sans seuil
d'arrêt. 9 produits ont
au moins une décision bloquante sans réponse depuis plus d'un mois, dont 2 qui laissent un risque ouvert : une interface
ouverte sans clé chez Produit-69, des cautions à 0 € capturé chez Produit-79. Aucun produit ne porte une capture ISTO
écrite et tenue à jour : les 6 qui ont un `forge/INTENTION.md` y gardent la copie du référentiel 2.1.

**ISTO 3.0 tient sur son cœur et casse sur sa mesure.** La question « qui agit avec le résultat, pour faire quoi juste
après » révèle l'écart principal sur les 12 produits. En revanche, l'indicateur de la section 6, « sorties utilisées ÷
sorties produites », ne s'applique qu'à 1 produit sur 12, celui sur lequel il a été écrit. Le parc montre 5 autres manques :
l'utilisateur qu'on ne peut pas interroger, la capture sans lieu ni déclencheur de révision, l'accord qui ne vient
jamais, la dépense sans seuil d'arrêt, le test du lecteur joué sur le mauvais support.

**Recommandation** : adopter une version 3.1 d'ISTO avec les 6 amendements de la section 4 (une session, simple × court
pour le texte). L'indicateur d'usage d'ISTO se relève à chaque version d'un produit : avec sa formule actuelle, il ne se
relève que chez Produit-12, et la prochaine version de tout autre produit n'aura rien à relever. Côté produits : faire jouer d'abord les
corrections sans code de la section 3, qui ne demandent que vos réponses. Une seule est urgente : fermer l'interface
ouverte de Produit-69.

## 1. Capture de la demande

Vos mots fixent ce que l'étude doit permettre ; ce tableau les reprend, pièce par pièce.

| Pièce | Dans vos mots, ou « déduite » |
|---|---|
| Usage | « passer ISTO sur l'intégralité des produits construits » ; « Apprendre de leurs sources pour corriger / améliorer ISTO » ; vous décidez ensuite des amendements et des corrections (déduite) |
| Critère de succès | « remonte les éléments manquants vus d'ISTO qui permettront de corriger et/ou d'améliorer chaque produit » : pour chaque produit, des manques prouvés et des corrections actionnables ; pour ISTO, des amendements tirés de plusieurs produits |
| Forme du livrable | une étude, au modèle du test du 20/12 sur Produit-12 ; les amendements à ISTO sont proposés, pas appliqués : la décision vous revient (déduite, gouvernance du pilot) |
| Questions à rejouer | que manque-t-il à chaque produit ; que manque-t-il à ISTO ; par quoi commencer (déduites) |

## 2. Le parc passé au crible

Ce tableau dit ce qu'est chaque produit, où il en est, et ce qu'on sait de son usage réel.

Mesuré sur : dépôts portant un dossier `forge/` sous C:/dev, inventoriés de 07:41 à 07:47, périmètre 12 produits
distincts (26 dossiers, dont 14 branches de travail regroupées sous leur dépôt). Leur contenu a ensuite été lu de 07:52 à
08:05.

| Produit | Nature | État au 22/12 | Mesure d'usage réel |
|---|---|---|---|
| Produit-12 | brouillons de réponse au courrier d'un cabinet | en service ; test du 20/12 repris tel quel (0 commit depuis le 18/12) | 0,094 de brouillons utilisés, temps rendu non mesuré |
| Produit-02 | site de réservation directe d'une location saisonnière | en service, déploiement continu, dernier geste humain le 25/11 | aucune : 0 vue de la page de remerciement depuis le 21/08 |
| Produit-79 | poste d'exploitation et de marketing de la même location | en service, actif le 20/12 | partielle : 7 réservations sur 12 sans origine connue |
| Produit-61 | prise de commande mobile pour restaurateurs | jamais mis en service, figé depuis le 09/09 | aucune (aucun utilisateur) |
| Produit-85 | chaîne de cartographie par drone, usage personnel | actif, en pause depuis le 24/11 | aucune |
| Produit-89 | réponses aux offres de mission, envoyées au nom du porteur | en service intensif, actif le 20/12 | aucune réponse de recruteur relevée sur au moins 196 envois |
| Produit-68 | audit puis plan d'amélioration d'une plateforme tierce (conseil) | dormant depuis le 27/09 | plan ni accepté ni utilisé |
| Produit-69 | conseil sur un assistant documentaire en entreprise | figé depuis le 22/09, sans git | 0 lot recommandé sur 7 lancé (estimé) |
| Produit-90 | recherche pour un concours public | actif le 20/12, sans git | résultat mesuré contre un seuil, rien de soumis |
| H1 | site vitrine de location de bureaux | en ligne depuis le 15/08, figé | aucune ; formulaire de contact sans envoi configuré |
| H2 | site vitrine de la Factory | v1 en ligne ; v2 finie, attend le GO depuis 37 jours | aucune, par exigence (pas de mesure d'audience) |
| H4 | site vitrine d'un restaurant-traiteur | en recette, attend le GO depuis le 15/08 | aucune ; demandes enregistrées sans destinataire |

H1, H2 et H4 sont absents de la table des pseudonymes : ils sont désignés ici par une lettre. Le dossier non versionné
H3 n'est pas une version ancienne de H2 mais le site principal du cabinet, sans dépôt git sur ce poste. Il n'a ni ledger ni
brief : aucun mot du demandeur n'y est lisible, et sa capture serait entièrement déduite ; il n'est donc pas passé au
crible. Il contient 2 fichiers d'identifiants, non ouverts ; leur correction est à la fin de la section 3.

## 3. Les manques de chaque produit, vus d'ISTO

Chaque produit a sa capture reconstruite, ses écarts prouvés et ses corrections. Les tableaux ci-dessous en gardent ce
qui sert à décider : le manque principal, puis les corrections, celles sans code en tête. Le coût se lit « complexité ×
durée » : « simple × court » tient en une session. Les preuves citées (chemin, numéro de ledger, commit) sont relatives au
dépôt de chaque produit : le pseudonyme se résout par le canal confidentiel, puis `todo/localiser-produit.mjs` retrouve
le dépôt sur le poste. Les relevés complets des 6 agents ne sont pas versionnés, parce qu'ils décrivent les clients
plus précisément que ne le permet un fichier suivi.

### Produit-12 — brouillons de courrier

Repris de l'étude du 20/12, sans changement. Manque principal : le temps rendu au cabinet, raison du produit, n'est
mesuré par rien ; la gestionnaire, utilisatrice réelle, n'a jamais été interrogée. Corrections : C1 à C9 de cette étude.
Vous avez répondu (d) à D-310 le 20/12 : le produit continue sans changement. Les manques restent ouverts ; ils se reposent
avec ceux des autres produits par D-313.

### Produit-02 — réservation directe

Manque principal : le critère de succès est de remplir la basse saison et de porter la part directe de 42 % à 52 % (source : `seo/cadrage.md` du produit, l. 69-76). Ce
critère a été déduit par une session, jamais dit par vous, et rien ne le mesure. Le capteur de réservation est aveugle :
la page de remerciement n'a reçu aucune vue depuis le 21/08, alors que 2 réservations existent. La publicité a coûté
423,04 € du 27/09 au 26/10 (source : statut 20261026c du produit, section 2) pour 18 clics vers la réservation et 0 réservation mesurée. Le produit n'a ni exigence ni
cascade, et son périmètre s'est étendu au domaine (suivi de piscine, notices, affiches) sans décision qui dise l'usage servi.

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | Faire une réservation de test et vérifier que la page de remerciement et l'événement remontent ; suspendre le critère d'arrêt de la publicité (D-153 a du produit) tant que ce n'est pas prouvé | simple × court | l'exploitant |
| C2 | Poser la part directe et l'occupation hors saison comme indicateurs, avec leur valeur de départ et un relevé trimestriel par provenance | simple × court | vous |
| C3 | Trancher le périmètre : la piscine, les notices, les QR et les affiches sont du produit ou du domaine ; chaque élément gardé nomme l'usage qu'il sert | simple × court | vous |
| C4 | Écrire la capture des 4 pièces, une ligne par rôle : exploitant, visiteur, voyageur reparti, personne de confiance, produit frère | simple × court | vous |
| C5 | Inscrire au profil du produit les refus qui reviennent : automatiser d'abord, aucune publication hébergée, procédure détaillée en tête, infobulles qui complètent sans répéter | simple × court | vous |
| C6 | Répondre à D-913 (poussée de la correction de remise, attendue depuis le 25/11) et purger les quelque 20 décisions sans réponse (estimé) | simple × court | vous |
| C7 | Versionner les feuilles de style par empreinte de contenu : le refus du 19/10 venait d'un cache de 7 jours | moyen × court | aucune décision : défaut |

### Produit-79 — exploitation de la location

Manque principal : le brief demandait « une fiche produit qui va permettre de gérer le domaine ». Le produit est devenu un
poste d'exploitation sans décision qui le dise, et n'a plus de critère de succès depuis le 16/10. Les défauts arrivent par
les tiers : les publications Facebook sont restées invisibles du public pendant 5 semaines, 24 cautions ont été demandées
pour 0 € capturé (source : ledger du produit, seq 1244), et un voyageur a reçu une heure de départ fausse. La campagne Meta a coûté 178,97 € pour 0 réservation
rattachée (source : étude 20261127c du produit, l. 167) ; son seuil d'arrêt n'a été écrit que 5 semaines après son lancement.

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | Répondre à D-998, le modèle de caution, avant tout nouvel envoi automatique de solde, puis aux 16 autres décisions sans réponse retrouvée (estimé) | simple × court | vous |
| C2 | Déclarer le statut du produit (exploitation de la location) et écrire son critère de succès en une phrase chiffrée : chiffre d'affaires contre les objectifs mensuels, part du direct, réservations attribuées par canal | simple × court | vous |
| C3 | Vérifier en rôle public ce que voient les tiers : publications Facebook, courriel de réservation relu comme un voyageur | simple × court | vous, avec une session |
| C4 | Tenir la revue du 04/01/2027 avec ses seuils, et ajouter à chaque relevé la part des réservations non attribuées | simple × court | vous |
| C5 | Donner un seuil d'arrêt et une date de revue à toute dépense, dès sa création | simple × court | vous |
| C6 | Retirer le paramètre `guest` des adresses transmises à Analytics, et choisir l'une des 2 propriétés | moyen × court | vous, puis une session |

### Produit-61 — commande pour restaurateurs

Manque principal : le produit n'a jamais eu d'utilisateur. Le critère d'acceptation du run ne porte que sur la
construction. Le GO de production attend depuis le 05/09 et n'est même pas listé dans `forge/QUESTIONS.md` ; 16
hypothèses restent ouvertes, dont celle qui dit qui crée un restaurant. L'audit du 09/09 relève 76 contrôles non conformes
sur 175. Il relève aussi lui-même « aucune mesure d'adoption ».

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | Décider du sort : mis de côté, ou relance sous condition de C2 et C3. Recommandé : mis de côté | simple × court | vous |
| C2 | Montrer la qualification à 2 ou 3 restaurateurs réels et noter leur usage, 30 minutes chacun | simple × court | vous |
| C3 | Répondre en un seul lot au GO, au choix de direction et aux hypothèses sur la création d'un restaurant et sur Wero | simple × court | vous, et le commanditaire |
| C4 | Décider du sort de la qualification publique et de ses comptes de démonstration | simple × court | vous |

### Produit-85 — cartographie par drone

Manque principal : le brief décrit un moyen, « une chaîne outillée et rejouable », et pas l'usage de la carte. Le
`CLAUDE.md` du produit garde son gabarit vide. Le brief classait la visite 3D « hors périmètre », et elle occupe
aujourd'hui les 5 étapes ouvertes. La cible de qualité de 24 dB a été posée par un agent, et non par vous ; elle n'est pas
tenue (16,49 à 20,03 dB), et le verdict a été « Livrer » sans décision. 9 variantes de visionneuse attendent votre choix,
pour environ 5 Go. Le validateur de structure a passé 5 parcours de vol sur 5, alors que l'application du drone les
masquait.

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | Écrire la phrase d'usage : qui regarde la visite, et pour quoi faire (séjours, vente, suivi) | simple × court | vous |
| C2 | Choisir une visionneuse parmi les 9, archiver les autres | simple × court | vous |
| C3 | Trancher la cible de 24 dB : la garder avec un plan, ou fixer un seuil tenable | simple × court | vous |
| C4 | Ouvrir la page retenue sur l'appareil réel de l'usage et noter les échecs, 20 minutes | simple × court | vous |
| C5 | Séparer l'outil personnel de l'offre de services, née en parallèle, et geler l'offre tant que l'outil n'a pas d'usage mesuré | simple × court | vous |
| C6 | Faire d'un essai sur la radiocommande le critère de fin de chaque envoi de parcours | moyen × court | le produit |

### Produit-89 — réponses aux offres de mission

Manque principal : le résultat visé est d'obtenir des missions, et rien ne le mesure. Les journaux d'envoi n'ont pas de
colonne de réponse. La note moyenne de 76,7 sur 100 juge la forme des messages, pas leur effet. Sur 178 envois du 13 au
18/12, 94 visaient des offres hors de vos spécialités, car « pertinent » n'a jamais été défini. 33 messages sur 147 disent
plus que le profil, alors que le profil est la seule preuve admise. Le garde-fou de départ, « Ne jamais soumettre sans ma
validation explicite, offre par offre », a cédé la place à « toujours postuler » sans règle ni plafond écrits : 62 envois
ont eu lieu le 18/12. Le texte de 31 messages envoyés n'a pas été conservé.

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | Compter les réponses et les entretiens reçus depuis le 13/12, par type d'offre et par note : c'est le premier relevé de l'indicateur | simple × court | vous |
| C2 | Définir « pertinent » (cibles ordonnées, types retenus, seuil) et mettre le profil à jour avec le dernier CV | simple × court | vous |
| C3 | Écrire le mandat d'envoi : la règle, un plafond par jour, un échantillon relu avant envoi, un arrêt sous une note seuil | simple × court | vous |
| C4 | Décider si le CV reste versionné dans le dépôt | simple × court | vous |
| C5 | Ajouter aux journaux les colonnes `reponse` et `date_reponse`, relevées en lecture de la messagerie | moyen × court | vous (accès en lecture) |
| C6 | Contrôler la véracité avant envoi : tournures proscrites, preuves absentes du profil | moyen × court | le produit |

### Produit-68 — audit et plan d'amélioration (conseil)

Manque principal : la forme attendue n'a pas été demandée avant de produire. Il y a eu 8 refus sur 4 livrables, et
l'exemple de format n'est arrivé qu'au deuxième refus. Les contrôles ont rendu PASS sur des pages que vous refusiez. Le
plan d'amélioration, l'effort le plus lourd avec 56 fiches, n'est ni accepté ni utilisé. Q-08, la trajectoire retenue,
est ouverte depuis le 20/09, et le run de conseil n'est pas clos.

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | Répondre à Q-08, Q-10, Q-11, Q-12 et D-2 ; sinon déclarer le plan mis de côté, avec sa date | simple × court | vous |
| C2 | Écrire la capture, une ligne par lecteur : commanditaire, éditeur de la plateforme, décideurs non techniques | simple × court | vous |
| C3 | Enregistrer localement les 181 fichiers en attente et clore le run de conseil | simple × court | vous |

### Produit-69 — conseil sur un assistant documentaire

Manque principal : le critère du client, « aucun nom de client […] ne doit ressortir, pour aucun utilisateur », est
violé par 57 attaques sur 99. L'interface est ouverte sans clé, et la clé du modèle est en clair. La décision qui les
ferme, D-9 du produit, est sans réponse depuis le 22/09, et son option par défaut laisse l'interface ouverte. Les mots du
client manquent : `input/` est vide, et la cible de temps de réponse vient de l'agent. Le dépôt n'a aucun commit.

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | **Urgent** : trancher D-9, au minimum fermer l'interface et faire tourner la clé ; c'est un geste chez le client | simple × court | vous |
| C2 | Obtenir le message d'origine du client et fixer avec le chef de projet des critères chiffrés pour la lenteur, la mémoire et les experts | simple × court | vous |
| C3 | Répondre à D-7 (enregistrement local) et D-8, puis clore le run ; replanifier ou mettre de côté les 7 lots aux jalons échus | simple × court | vous |

### Produit-90 — recherche pour un concours

Manque principal : le critère a changé 4 fois en 4 semaines, d'« au moins une contribution acceptable, ou prouver qu'aucune
n'est atteignable » à « gagner un prix d'ici au 25/06/2027 ». Aucun fichier ne porte ces changements, et aucun seuil
d'arrêt n'est écrit : le contre-exemple fondateur, « si la bonne réponse reste "ne pas y aller", dis-le », n'est pas rejoué
après chaque résultat. 31 réponses sur 44 se réduisent à une lettre, et leur motif est perdu. Le dépôt n'a aucun commit,
et les calculs vivent hors dépôt. Point fort à garder : la règle de succès est scellée avant la mesure, avec un relecteur
neuf et un leurre.

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | Fixer un seuil d'arrêt par une décision écrite (segments ou heures de calcul sans lettre nouvelle) | simple × court | vous |
| C2 | Décider du dossier du prix mensuel avant le 31/12 : soumettre, ou le mettre de côté | simple × court | vous |
| C3 | Écrire la capture courante dans un fichier daté du produit ; premier enregistrement local | simple × court | vous |

### H1 — vitrine de location de bureaux

Manque principal : le site est en ligne, mais rien ne prouve qu'il serve. La bascule du domaine n'est pas tracée.
L'envoi du formulaire de contact, but du site, n'a pas été configuré au déploiement. La consigne de reprise « tel quel »
a publié des disponibilités datées de 2022 et un tarif à coquille.

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | Vérifier l'état réel : domaine basculé, message de test reçu | simple × court | le propriétaire, et vous |
| C2 | Fournir les 3 saisies manquantes (serveur d'envoi, mentions légales, tarif TTC ou HT) et vérifier les disponibilités | simple × court | le propriétaire |
| C3 | Poser l'indicateur des contacts reçus par mois, avec la valeur de départ de l'ancien site | simple × court | vous |

### H2 — vitrine de la Factory

Manque principal : le but du site est de convertir des visiteurs en rendez-vous. Ce but n'a ni critère chiffré ni mesure,
et une exigence interdit toute mesure d'audience. Les profils de lecteur sont écrits par un agent, et validés par aucun
prospect. La v2 est finie et vérifiée, mais elle attend D-231 depuis 37 jours. Pendant ce temps, la campagne LinkedIn
renvoie vers la v1, qui n'a ni clip ni animation.

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | Répondre à D-231 (GO de la v2), ou déclarer la v2 abandonnée | simple × court | vous |
| C2 | Poser un critère chiffré : demandes de rendez-vous par mois, part qualifiée, seuil à 30 jours ; relever les demandes reçues depuis août | simple × court | vous |
| C3 | Faire valider les 2 profils de lecteur par 3 à 5 prospects réels | simple × court | vous |
| C4 | Rouvrir ou non l'exigence « aucune mesure d'audience » : un compteur côté serveur, ou des liens datés dans les clips | moyen × court | vous |
| C5 | Fusionner ou écarter la seule branche non fusionnée, la réécriture de la page de la forge de sécurité des agents | simple × court | vous |

### H4 — vitrine d'un restaurant-traiteur

Manque principal : le site promet « nous vous rappelons » à chaque réservation, alors que la demande n'est envoyée à
personne. Elle s'enregistre en base, l'équipe n'a aucun écran pour la lire, et le serveur d'envoi n'est pas configuré.
C'est une affordance non câblée (loi n° 1). La capture est entièrement déduite d'une observation du site existant ; votre
seule parole est « vas y ». Le GO attend depuis le 15/08.

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | Demander à l'équipe comment elle traite aujourd'hui une demande : qui la lit, par quel canal, en combien de temps | simple × court | vous, avec le client |
| C2 | Configurer le serveur d'envoi et une adresse de réception, ou retirer la promesse de rappel | simple × court | vous, avec le client |
| C3 | Faire valider la direction visuelle et fournir les 6 contenus manquants, puis un run de version court | simple × court | le client |

### H3 — site principal du cabinet (décrit, non passé au crible)

Un seul manque est relevé : ce dossier n'est pas versionné et porte 2 fichiers d'identifiants à sa racine de site.

| N° | Correction | Coût | Qui décide |
|---|---|---|---|
| C1 | Vérifier, sans afficher leur valeur, si les 2 fichiers d'identifiants sont des secrets actifs ; si oui, les faire tourner dans la console du fournisseur | simple × court | vous (la rotation est un geste humain) |
| C2 | Décider si le site entre à la Factory : dépôt git, brief, capture ; sinon le déclarer mis de côté | simple × court | vous |

## 4. Les leçons du parc pour ISTO

### 4.1 Le verdict, partie par partie

Ce tableau juge chaque partie d'ISTO 3.0 sur les 12 produits : elle tient, elle manque, ou elle est à adapter. Les lignes suivent l'ordre des sections d'ISTO ; la deuxième colonne donne le verdict et le nombre de produits qui le fondent, la troisième les cas qui le prouvent.

| Partie d'ISTO 3.0 | Verdict sur 12 produits | Preuve principale |
|---|---|---|
| §1 Capturer : la question de l'usage | tient, 12 sur 12 | elle fait voir l'utilisateur qui compte et qu'on n'a pas interrogé : la gestionnaire (Produit-12), l'équipe qui reçoit les demandes (H4), le recruteur (Produit-89) |
| §1 Capturer : l'utilisateur qu'on ne peut pas interroger | manque, 7 produits | visiteurs anonymes (Produit-02, 79, H1, H2, H4), recruteur (Produit-89), jury (Produit-90) ; le texte suppose un utilisateur qu'on peut questionner |
| §1 Capturer : les sources de la demande | manque, 3 produits | demande relayée par un intermédiaire sans ses mots (Produit-69) ; demande sans aucune parole, dérivée d'une observation (H4) ; demande d'une autre session (Produit-02) |
| §2 Valider : l'accord qui ne vient pas | manque, 9 produits | GO en attente depuis le 15/08 (H4), le 05/09 (Produit-61), 37 jours (H2) ; décision de sécurité ouverte depuis le 22/09 (Produit-69) ; décisions anciennes sans réponse chez Produit-02, 12, 68, 79 et 85 ; le texte dit seulement ce qui avance tant que l'accord manque |
| §2 Valider : l'action répétée et irréversible | manque, 1 produit | 62 envois en un jour à des tiers sans règle écrite (Produit-89) |
| §3 Choisir : les arbitrages | tient | l'arbitrage écrit entre les 2 sites de la location a tenu (Produit-79) ; les options lettrées marchent partout |
| §3 Choisir : la dépense et les variantes | manque, 5 produits | dépense sans seuil d'arrêt (Produit-02, 79, 89, 90) ; 9 variantes jamais closes (Produit-85) |
| §4 Le test du lecteur : sur quel support | à adapter, 6 produits | contrôle de structure conforme et appareil en échec (Produit-85) ; page vue sur un navigateur neuf et non sur un navigateur qui a gardé en cache l'ancienne version (Produit-02) ; publications invisibles en rôle public (Produit-79) ; test joué après 178 envois irréversibles (Produit-89) ; contrôles PASS sur des pages refusées (Produit-68, H4) |
| §4 Le test du lecteur : la lettre contre le vrai | manque, 1 produit | « repris tel quel » a publié des disponibilités de 2022 (H1) |
| §5 Apprendre des retours : où vit la capture | manque, 12 produits | aucune capture écrite tenue à jour ; 6 produits gardent la copie du référentiel 2.1 dans `forge/INTENTION.md` ; 5 produits ont changé de nature ou de critère sans révision (Produit-02, 79, 85, 89, 90) |
| §5 Apprendre des retours : le refus qui revient | manque, 5 produits | même refus de forme répété : 3 refus des puces en 11 jours (Produit-79), 8 refus de format (Produit-68), 4 refus de texte (H2) ; le texte dit « un cas de rejeu, pas une règle » |
| §6 Se mesurer : l'usage d'un produit en service | casse, 11 produits sur 12 | « sorties utilisées ÷ sorties produites » ne s'applique ni à une vitrine, ni à un conseil, ni à une recherche, ni à une action auprès de tiers, ni à un produit jamais mis en service |
| §6 Se mesurer : le capteur | manque, 5 produits | capteur jamais vu produire une valeur (Produit-02, H1, H4), mesure aveugle sur 7 sur 12 (Produit-79), indicateur faux à sa source (Produit-12) |
| §6 Se mesurer : le premier coup juste | à adapter | il mêle écart d'intention et écart de norme (Produit-68), et ne voit rien quand le porteur corrige peu (Produit-89) |
| Annexe : la cascade de produit | tient | 1 seul produit sur 12 en porte une ; son absence n'a rien caché que la capture n'aurait vu |

Le cas de Produit-12 ne pouvait pas montrer ces manques. C'était un outil interne, à sorties comptables, pour un
utilisateur qu'on peut interroger. Le parc ajoute : 5 vitrines, 2 conseils, 1 recherche, 1 action auprès de tiers, 1
produit jamais mis en service, et 3 dépôts où porteur, client et utilisateur sont la même personne.

### 4.2 Les 6 amendements proposés pour ISTO 3.1

La section 5 d'ISTO exige qu'une règle ajoutée nomme la règle qu'elle retire. Chaque amendement dit donc sa nature :
il remplace une phrase, il en élargit une, ou il ajoute une règle. Les 3 ajouts portent chacun un retrait, au tableau
4.3. L'ordre suit le nombre de produits qui justifient l'amendement.

**A1. Section 6, la mesure d'usage (11 produits).** Remplace la ligne « Usage d'un produit en service » et sa formule unique « sorties utilisées ÷ sorties produites ». La condition sur le capteur est un ajout.

> Pour un produit en service, l'indicateur est l'effet attendu chez son utilisateur, lu dans sa source, avec la part
> qu'on ne sait pas attribuer. Sa forme dépend du produit :
>
> | Produit | Indicateur |
> |---|---|
> | outil qui produit des sorties | sorties utilisées ÷ sorties produites |
> | vitrine, acquisition | demandes ou réservations attribuées ÷ visites, et part non attribuée |
> | action auprès de tiers | réponses reçues ÷ envois, relevées à J+14 |
> | conseil | recommandations engagées ÷ recommandations remises, à 30 jours |
> | recherche | résultat contre un seuil scellé avant la mesure |
>
> Un indicateur n'est recevable que si son capteur a produit au moins une fois une valeur. Avant le GO, la source de la
> mesure est nommée et câblée. Une exigence qui interdit la mesure se nomme et se décide.

**A2. Section 1, l'utilisateur et la source (8 produits).** Élargit « chacune citée dans les mots du demandeur ou marquée
"déduite" », sans ajouter de règle.

> Une pièce est citée, ou marquée « déduite », « relayée » quand le demandeur rapporte la demande d'un tiers dont on n'a
> pas les mots, ou « proxy » quand l'utilisateur ne peut pas être interrogé (visiteur anonyme, destinataire d'un envoi,
> jury). Une ligne « proxy » se capture par une mesure (parcours sur le site, questionnaire de sortie, réponse reçue) et se
> confirme auprès de 3 personnes réelles avant le GO quand c'est possible. Une demande d'une autre session porte « comment
> je saurai que c'est fait », avec au moins un signal vérifiable.

**A3. Section 5, le lieu et le déclencheur de la capture (12 produits).** Remplace « Chaque retour du porteur révise la
capture » et « Un refus pour écart d'intention devient un cas de rejeu, pas une règle ». Le fichier de capture est un ajout.

> La capture vit dans un fichier daté du produit, pièce par pièce. Elle se révise quand le produit change de nature, quand
> une capacité hors capture s'ajoute, ou quand le même refus revient une 2e fois. Un refus isolé devient un cas de rejeu ;
> un refus répété devient une préférence durable, inscrite au profil du produit et lue à l'ouverture de chaque session.

Corollaire pour l'héritage : la copie du référentiel dans le `forge/INTENTION.md` des produits se retire au profit de ce
fichier de capture et d'un renvoi au référentiel du pilot. Aujourd'hui, 6 produits y gardent la version 2.1.

**A4. Section 2, l'accord qui ne vient pas (9 produits, plus Produit-89 pour l'action répétée).** Garde « Tant qu'il
manque, seuls avancent les travaux réversibles déjà couverts par le mandat » et lui ajoute la relance.

> Tant qu'il manque, seuls avancent les travaux réversibles déjà couverts par le mandat. Un accord attendu porte sa date de
> relance ; sans réponse à 30 jours, le travail qui en dépend est déclaré « mis de côté » au ledger, sauf si l'absence de
> décision laisse un risque actif (sécurité, dépense, donnée personnelle) : la décision se repose alors à chaque ouverture.
> Pour une action répétée auprès de tiers, l'accord porte sur la règle, un plafond par jour et un échantillon relu avant
> l'envoi.

**A5. Section 3, la dépense et les variantes (5 produits).** Élargit « Un choix que le lecteur peut contester porte sa
raison et l'alternative écartée » : une dépense et une comparaison de variantes sont des choix contestables. Le seuil
d'arrêt d'une dépense est un ajout.

> … porte sa raison et l'alternative écartée. Une dépense reconduite (publicité, calcul, jetons) porte aussi son seuil
> d'arrêt et sa date de revue, dès sa création. Quand plusieurs variantes sont produites pour être comparées, la décision
> qui les clôt est consignée, et les variantes non retenues sont archivées.

**A6. Section 4, le support du test du lecteur (6 produits).** Remplace « Pour un produit en service, le lecteur est
l'utilisateur » ; restreint « Seuls les contraintes et les interdits explicites se jugent à la lettre ». Le test avant un
envoi irréversible applique la règle existante « avant remise » : l'envoi est la remise.

> Pour un produit, le lecteur est celui qui reçoit la sortie, sur son support réel : un appareil, un navigateur qui a déjà
> chargé la page, le rôle public d'un tiers. Un contrôle de structure conforme ne vaut pas cet essai. Quand l'envoi à un
> tiers est irréversible, le test se joue avant l'envoi, sur un échantillon. Une contrainte jugée à la lettre qui livrerait
> une donnée connue fausse ou périmée se pose en question au demandeur avant la remise.

### 4.3 Les retraits, les seuils et le coût

Chaque ajout porte un retrait. Le tableau ci-dessous les apparie.

| Ajout | Règle retirée en contrepartie | Raison du retrait |
|---|---|---|
| A1 : un indicateur n'est recevable que si son capteur a produit une valeur | la phrase de la section 6 « Un plafond de dépense ne se relève pas sans ce bilan » | le seuil d'arrêt par dépense d'A5 dit la même chose, dépense par dépense, et se lit à sa date de revue |
| A3 : le fichier de capture daté du produit | l'annexe de la cascade de produit et son contrôle `oracle-cascade-isto` | 1 produit sur 12 en porte une ; chez Produit-12, elle n'a rien bloqué de faux et n'a rien vu ; la carte d'impact d'une page peut vivre dans le fichier de capture |
| A4 : la relance à 30 jours et la mise de côté | aucun retrait trouvé | ajout assumé : 9 produits ont une décision bloquante de plus d'un mois ; vous pouvez le refuser par l'option (b) de D-312 |
| A5 : le seuil d'arrêt d'une dépense | couvert par le retrait apparié à A1 | — |

Les seuils des amendements sont contestables ; chacun porte sa raison et son alternative.

| Seuil | Valeur retenue | Alternative écartée | Raison |
|---|---|---|---|
| Relance d'un accord (A4) | 30 jours | 14 jours ; 60 jours | 30 jours est le délai de revue qu'ISTO emploie déjà en section 6 ; 14 jours est court pour un GO qui engage un client, et à 60 jours le risque ouvert de Produit-69 aurait couru 2 mois |
| Confirmation d'un utilisateur « proxy » (A2) | 3 personnes réelles | 1 ; 5 | 1 avis ne montre pas un désaccord ; 5 coûtent une demi-journée pour une vitrine ; le relevé de H2 proposait 3 à 5 |
| Refus répété (A3) | à la 2e occurrence | à la 3e | Produit-79 a reçu 3 refus des puces en 11 jours : à la 2e, la 3e est évitée |
| Réponse d'un tiers (A1) | relevée à J+14 | J+7 ; J+30 | valeur déduite, sans mesure : elle se cale au premier relevé de Produit-89 (correction C1) |
| Engagement d'un conseil (A1) | à 30 jours | à la clôture du run | même délai que la revue de la section 6 ; à la clôture, rien n'est encore engagé |

Le coût se lit ensuite.

A1, A2, A5 et A6 changent du texte, sans outil neuf. A3 et A4 demandent 2 gestes d'outillage :

- un fichier de capture au gabarit des produits, qui remplace la copie du référentiel ;
- la date de relance des décisions, lue par le relevé d'ouverture, qui sait déjà lister les décisions sans réponse.

Le contrôle de la section 6 d'ISTO s'applique à ces 2 gestes : s'ils ne font pas monter le premier coup juste en 30
jours, ils sortent. Le bilan du 19/01/2027 porte sur le premier coup juste et le coût ; l'indicateur d'usage, lui, se
relève à chaque version d'un produit, et ne se relève aujourd'hui que chez Produit-12.

## 5. Les usages de cette étude

L'étude sert 4 gestes. Chacun dit les données qu'il demande et où elles sont.

| Geste | Données | Usage | Intérêt |
|---|---|---|---|
| Décider des amendements à ISTO | les verdicts de la section 4.1, le texte des amendements de la 4.2, les retraits et les seuils de la 4.3 | répondre à D-312 | le prochain relevé d'usage de chaque produit devient calculable |
| Lancer une correction chez un produit | sa fiche de la section 3 : manque principal, corrections, coût, décideur | ouvrir un run de version chez lui, ou répondre aux décisions qu'il attend | les corrections sans code avancent sans construction neuve |
| Mettre un produit de côté | l'état et la dernière activité de la section 2, les recommandations de Produit-61, 68 et 69 | clore ce qui ne sert plus | le relevé d'ouverture cesse de compter des décisions mortes |
| Compléter le passage | la liste des produits absents de ce poste, à la section 6 | rejouer la même demande sur l'autre poste | couvrir l'intégralité du parc, comme demandé |


## 6. Les bornes du passage

Ces limites disent ce que le passage n'établit pas, et pourquoi chaque borne a été retenue.

| Borne | Valeur retenue | Alternative écartée | Raison |
|---|---|---|---|
| Périmètre | les 12 produits construits présents sur ce poste | l'intégralité du parc | au moins 14 produits ont remis un lot au registre depuis le 01/10 sans avoir de dépôt sur ce poste : Produit-03, 64, 73, 78, 80, 81, 82, 83, 84, 86, 87, 91, 92 et 93 ; ils ne sont lisibles que sur l'autre poste, où la même demande se rejoue |
| Table des pseudonymes | non prise pour périmètre | ses 90 pseudonymes | la table pseudonymise tout nom rencontré, même jamais instrumenté |
| Profondeur | lecture des dépôts : ledger, briefs, exigences, dossiers MEP, rapports | lecture des bases de production, des boîtes et des consoles | lecture seule, sans accès réseau ; les chiffres de production viennent des relevés des produits |
| Produit-12 | test du 20/12 repris tel quel | le rejouer | 0 commit depuis le 18/12 |
| Dossier exclu | `Claude_DoNotRead` non ouvert | le lire | son nom l'interdit |
| H3 | décrit, non passé au crible | le passer au crible | sans ledger ni brief, il n'a aucun mot du demandeur à lire ; Produit-69 et 90, eux aussi sans git, ont un journal des demandes |
| Cadence | un passage, le 22/12/2026 | un passage à chaque bilan d'ISTO | un passage coûte 6 agents ; le rejouer au bilan du 19/01/2027 sur les produits corrigés dira si les corrections ont fait monter l'usage |

Les comptes de décisions sans réponse (Produit-02, 79, 85) sont des estimations par appariement des numéros. La session
qui ouvre le run du produit les vérifie au ledger, avant toute réponse groupée. Les runs de Produit-61, 68, 69, H1 et H4 précèdent ISTO 2.0 : leurs absences ne sont pas des manquements au
texte, seul leur effet est jugé. Chez Produit-90, 18 fiches d'agents sur 20 portent le pseudonyme d'un autre produit :
c'est à vérifier dans la table.

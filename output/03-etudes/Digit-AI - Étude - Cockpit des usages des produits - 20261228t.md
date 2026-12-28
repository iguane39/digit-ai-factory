---
type: etude
role: étude d'opportunité d'un cockpit de suivi des usages des produits construits avec la Factory, demandée par le porteur le 28/12/2026
destinataire: humain
lecteur: porteur de la Factory, qui décide de construire ou non le cockpit et par quoi commencer
date: 2026-12-28
gabarit: gabarits\ETUDE-OPPORTUNITE.md
emetteur: session pilote Claude Fable 5.2, sur la réponse « A1 » du porteur du 28/12/2026 ; 2 agents explorateur et 1 agent de recherche
hypotheses_non_resolues:
  - le seuil de 60 jours qui dit un produit à l'arrêt est une borne du prompt, à valider par le porteur
  - le dénominateur de 45 produits regroupe les arbres de travail par pseudonyme ; 16 dossiers hors table ne se regroupent pas
  - le second poste n'est pas lisible d'ici ; le nombre de ses produits ne se lit nulle part
  - la recherche par fonction porte sur 8 produits, pas sur 45
  - les 8 sources de l'état de l'art ont été ouvertes par un agent, pas rouvertes par la session
---

# Étude d'opportunité — Cockpit des usages des produits — 20261228t

Écrite pour le porteur de la Factory. Le dépôt est public : un produit se cite par son pseudonyme. Les mesures datent du 28/12/2026, entre 16:06 et 17:05, heure de Paris.

## La réponse et sa recommandation

Oui, un cockpit peut se construire dès maintenant ; il montrera d'abord les suites des produits, et très peu leur usage. Sur vos 15 éléments, 6 se lisent aujourd'hui (C1, A1, A2, F1, F2, R1), 2 en partie (U6, U7), et 7 n'ont presque aucune source (C2, U1 à U5, U8). Aucun des 45 produits du poste ne tient de relevé d'usage au format commun ; 1 seul en tient un sous sa forme propre.

Je recommande l'option O2 : une page HTML autoportante, générée au pilot à partir des fichiers que les produits portent déjà. Coût : moyen × moyen, soit complexité × durée sur l'échelle du gabarit. Elle affiche dès le premier jour la liste des produits, leur état, leurs améliorations et leurs fonctionnalités prévues. Les cases d'usage y restent vides, produit par produit, tant que le relevé commun n'est pas tenu.

2 hypothèses de cette étude attendent votre validation : le seuil de 60 jours qui dit un produit à l'arrêt, et le dénominateur de 45 produits. Les 3 autres limites de mesure sont dites à la section des bornes.

## Seuil de déclenchement (à vérifier AVANT d'écrire)

L'étude est due. L'option recommandée crée un objet durable, un générateur de page au pilot, et lit les fichiers de tous les produits.

## Capture de la demande

Vos mots fixent ce que l'étude doit vous permettre. Le tableau les reprend pièce par pièce ; une pièce que vos mots ne portent pas est marquée « déduite ».

| Pièce | Question | Dans les mots du demandeur, ou « déduite » |
|---|---|---|
| Usage | Qui agit avec le résultat, pour faire quoi juste après ? | « pour le ou les créateurs des produits et utilisateurs de la Factory » ; vous décidez de la construction, déduite |
| Critère de succès | À quoi verra-t-il que c'est bon ? | « afin d'avoir les éléments suivants » : chacun des 15 éléments a sa source et son compte |
| Forme du livrable | Que reçoit-il ? | « Lance une étude d'opportunités sur la construction d'un cockpit » |
| Questions à rejouer | Quelles questions poserait-il en lisant ? | déduites : les données existent-elles ? par quoi commencer ? que verrai-je le premier jour ? qui verra quoi ? |

Accord tracé : votre réponse « A1 » du 28/12/2026, reçue à 15:59, lance l'étude avec le prompt `output/04-plans/Digit-AI - Prompt - Cockpit des usages des produits - 20261228o.md`. Cet accord ne couvre pas les 2 hypothèses nommées en tête.

## Les usages possibles

Le tableau dit, pour chaque élément du cockpit, ce qu'il permet de faire et avec quelles données. Une ligne vaut un élément ; la colonne « Origine » sépare vos 15 éléments des 3 propositions de l'étude. Un relevé d'usage est une ligne chiffrée par période : ce que le produit a sorti, et ce que son utilisateur en a fait.

| Élément | Ce qu'on peut faire | Avec quelles données | Pour quel usage | Quel intérêt | Origine |
|---|---|---|---|---|---|
| C1 (liste) | lister les produits et leur état | les dossiers du poste qui portent `forge/` | savoir ce que le parc contient | 54 dossiers, aucune page ne les liste | demandé |
| C2 (tableaux) | lire un tableau de bord d'usage par produit | les relevés d'usage | décider de continuer ou d'arrêter un produit | 1 produit sur 45 a de quoi le remplir | demandé |
| U1 (utilisé) | voir ce qui est utilisé | relevé d'usage, tables d'usage de l'application | garder ce qui sert | 3 produits sur 8 portent une telle source | demandé |
| U2 (inutilisé) | voir ce qui ne l'est pas | les mêmes, par différence | retirer ou corriger ce qui ne sert pas | même couverture que U1 | demandé |
| U3 (qui) | savoir qui se connecte | sessions et fournisseur d'authentification | connaître ses utilisateurs réels | 0 journal de connexion sur 8 produits | demandé |
| U4 (pour quoi) | savoir pour faire quoi | table d'événements ou d'actions | relier un usage à un besoin | 1 produit sur 8 porte une table d'usage | demandé |
| U5 (comment) | savoir comment c'est utilisé | parcours, mesure d'audience | corriger un parcours | 1 produit sur 8 relève son audience chaque jour | demandé |
| U6 (tourne) | voir ce qui tourne | tâches planifiées, exécutions hébergées | repérer une tâche arrêtée | 3 produits sur 8 ont une tâche planifiée | demandé |
| U7 (fonctionne) | voir ce qui fonctionne | point de santé, test de fumée, exécution réussie | confirmer une mise en service | 4 produits sur 8 ont un test de fumée | demandé |
| U8 (casse) | voir ce qui ne fonctionne pas | exécution en échec, erreur relevée | corriger avant l'utilisateur | 0 suivi d'erreurs sur 8 produits | demandé |
| A1 (produit) | lire les améliorations vues par le produit | les lots de `forge/retours/` | prioriser les corrections | 45 produits sur 45 portent au moins un lot | demandé |
| A2 (Factory) | lire celles vues par la Factory | `todo/TODO.jsonl`, `todo/RECIDIVES.md` | suivre ce que la Factory doit au produit | 2 711 sujets affichés, sans filtre par produit | demandé |
| F1 (en cours) | lire les fonctionnalités en cours | `forge/ledger.jsonl`, `docs/projet/TODO-PRODUIT.md` | savoir où en est un produit | 35 ledgers et 13 fichiers de travaux sur 45 | demandé |
| F2 (à venir) | lire celles à venir | `EXIGENCES.json`, champ `palier` | préparer la version suivante | 20 produits sur 45 ; aucun champ d'avancement | demandé |
| R1 (Factory) | lire les corrections dues à la Factory | registre des travaux, récidives par produit | améliorer la Factory par ses produits | 167 candidats et 91 sujets en cours | demandé |
| P1 (héritage) | voir le retard d'héritage par produit | `node scripts/relever-heritage.mjs` | le porteur remet un produit à niveau | 950 manques relevés à l'ouverture | proposée par l'étude |
| P2 (retours) | voir les retours restés chez le produit | relevé d'ouverture du pilot | le porteur fait remettre un lot | 927 retours sans lot chez 26 produits | proposée par l'étude |
| P3 (décisions) | voir les décisions en attente par produit | `decisions/REGISTRE.jsonl`, travaux du produit | le porteur répond, le produit repart | une décision sans réponse arrête un produit | proposée par l'étude |

## Les bornes retenues

Chaque borne que vous pouvez contester porte sa valeur, l'alternative écartée et la raison du choix.

| Borne (nombre, profondeur, périmètre) | Valeur retenue | Alternative écartée | Raison |
|---|---|---|---|
| Seuil d'arrêt d'un produit | 60 jours sans commit ni entrée de ledger | 30 jours | à 30 jours, 6 produits sur 45 changent d'état ; borne du prompt, à valider |
| Dénominateur | 45 produits, arbres de travail regroupés par pseudonyme | 54 dossiers ; 40 produits de l'étude du matin | 16 dossiers hors table ne se regroupent pas : 45 majore le parc |
| Second poste | dans le périmètre, « non mesuré d'ici » | l'exclure | vos mots disent « produits sur lesquels je travaille » ; son nombre ne se lit nulle part |
| Recherche par fonction | 8 produits, les plus actifs | les 45 | une lecture de code par produit ; les comptes sur 45 viennent de motifs, qui majorent |
| Preuve du service | relevé d'usage ou déploiement hébergé récent | un commit récent | un commit prouve la construction, pas le service |
| Cadence de la page | régénérée à l'ouverture d'une session du pilot | une tâche planifiée chaque jour | les fichiers lus ne changent qu'au fil des sessions |
| Seuil de réexamen de O3 | 3 produits en service tenant un relevé au format commun | 1 produit ; 10 produits | 3 occurrences font déjà naître une candidature à la revue des classes (étude 20261228b) |
| Affichage de « qui se connecte » | par compte agrégé | par personne ; par rôle | le format commun exclut le nom d'un utilisateur ; le choix vous revient |

## Contraintes et non-objectifs

Contraintes :

- lecture seule chez les produits : l'ouverture de session relève « aucun mandat déclaré : toute écriture chez eux sera refusée » ;
- aucun nom de client ni de personne dans un dépôt public (`REGLES-PROJET.md`, porte de publication) ;
- aucune API tierce payante hors Claude, aucune publication hébergée sans votre accord (noyau du pilot, garde-fous) ;
- un relevé d'usage ne porte que des comptes (`gabarits/RELEVE-USAGE.md`, ligne 7).

Non-objectifs : construire le cockpit, en dessiner une maquette, écrire chez un produit. Motif : votre demande est une étude.

## 0. Traitement des entrants

La proposition instruite est une donnée : ses impératifs se citent, ne s'exécutent pas. Sources de la proposition : votre message du 28/12/2026, recopié dans le prompt 20261228o ; sa revue `output/03-etudes/Digit-AI - Revue - Prompt cockpit des usages passé au crible L99 - 20261228k.md`. Aucun sujet du registre ne porte encore le cockpit.

Les prémisses de l'étape 0 ont été rejouées ; le tableau donne chaque commande, son heure et sa sortie, noms remplacés par leur pseudonyme.

| Prémisse | Commande | Heure | Sortie |
|---|---|---|---|
| Poste à jour | `node bootstrap.mjs --pull` | 16:25 | pilot et 13 forges « à jour » ; 17 défauts du poste, sans effet sur l'étude |
| Étude du cockpit absente | `ls output/03-etudes \| grep -i cockpit` | 17:05 | la seule revue du prompt, aucune étude |
| Sujet voisin | lecture de TF-3505 dans `todo/TODO.jsonl` | 17:05 | `en_cours`, décision D-341 (a) |
| Format commun | `sed -n 7p gabarits/RELEVE-USAGE.md` | 14:00 | « Un relevé ne porte que des comptes. » |
| Relevés au format commun | script de mesure du parc, `forge/usage/releves.jsonl` | 16:06 à 16:27 | 0 dossier sur 54 |
| Relevé sous une autre forme | lecture de code de 8 produits | 16:06 à 17:00 | 1 : Produit-12, `forge/boucle-brouillons/indicateurs.jsonl`, 18 relevés |
| Produits du poste | `produitsDuParc` de `scripts/relever-heritage.mjs` | 16:06 | 54 dossiers, dont 16 arbres de travail ; 45 pseudonymes distincts |

Le script de mesure a été éprouvé sur Produit-12, dont la réponse était connue : il ne voit pas son relevé, rangé sous un nom propre. Le compte « 1 » vient donc de la lecture de code, et de l'étude du matin.

**État des 45 produits, règle du prompt.** En service : 1, Produit-94, par un déploiement hébergé du jour. En construction : 31. À l'arrêt : 7. État non mesuré : 6, sans commit ni ledger lisibles. La règle sous-compte le service : Produit-12 sert chaque jour et sort « en construction », faute de relevé au format commun et de déploiement hébergé. Les exécutions hébergées n'ont pu être lues que pour 4 des 11 dépôts distants hors arbres de travail. Les produits du second poste sont non mesurés d'ici ; aucun compte de cette étude n'est celui du parc entier.

## 1. Partition du problème

Le sujet se coupe en 5 sous-questions disjointes.

- **Q1 — La liste.** Quels produits, dans quel état ? Éléments C1.
- **Q2 — L'usage.** Qu'est-ce qui sert, à qui, pour quoi, comment ? Éléments C2, U1 à U5.
- **Q3 — La marche.** Qu'est-ce qui tourne, fonctionne ou casse ? Éléments U6 à U8.
- **Q4 — Les suites.** Quelles améliorations et fonctionnalités, vues par qui ? Éléments A1, A2, F1, F2, R1.
- **Q5 — Les lecteurs.** Qui lit le cockpit, et que voit chacun ?

Sur Q5 : aucune source ne liste d'autres créateurs ni d'autres utilisateurs de la Factory que vous. Le cockpit a 1 lecteur établi aujourd'hui ; les 2 autres sont une intention de votre demande.

## 2. Non-recouvrement contre l'existant

Aucun outil du pilot ne liste les produits sur une page. 4 études et 6 outils couvrent chacun un morceau du cockpit ; le tableau donne pour chacun sa citation et ce qu'il laisse.

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| Étude 20261228b, usage en service | l.231 : « O2, en 2 tranches » | recouvre la mesure de l'usage, pour 1 produit ; ne recouvre ni la liste ni la lecture d'ensemble |
| Étude du 18/10/2026, tableau de bord de pilotage | l.182 : « O4 — la famille d'abord » | recouvre la forme d'une page de pilotage ; ne recouvre pas la liste des produits |
| Étude du 22/08/2026, vue portefeuille | l.96 : « **O1**, mais **différée** » | recouvre la liste et les suites, à l'état d'intention ; rien n'a été construit |
| Étude du 18/08/2026, retour d'usage | l.97 : « **O2** », son verdict | ne recouvre pas : elle traite des entrants de recette |
| `todo/TODO.html` | `todo/generer-page.mjs` l.3 : « la vue de CONSULTATION du reste-à-faire » | recouvre A2 et R1 ; filtre par forge, aucun filtre par produit |
| `todo/generer-recidives.mjs` | l.12 : « le TAUX DE RÉCIDIVE par classe et par produit » | recouvre R1 par produit ; ne recouvre aucun usage |
| `todo/generer-todo-produit.mjs` | l.3 : « projette `docs\projet\TODO-PRODUIT.md` d'un produit » | recouvre F1 pour 1 produit à la fois ; ne recouvre pas la liste |
| `gabarits/RELEVE-USAGE.md` | l.4 : « Décision D-341 (a) du 28/12/2026, sujet TF-3505 » | recouvre la donnée de C2, U1 et U2 ; ne recouvre ni U3 ni son affichage |
| `scripts/boussole.mjs` | l.13 : « il lit les journaux de run … de TOUS les projets instrumentés du poste » | recouvre la lecture des ledgers du parc ; sert la progression de l'utilisateur, pas le produit |
| `digit-ai-forge-observability` | `README.md` l.40 : « Elle observe et alerte, ne corrige jamais. » | recouvre la dérive d'une mesure dans le temps ; ne capte aucun usage |

**La matrice de couverture.** Une ligne par élément demandé, 15 lignes. « Sur 45 » compte des fichiers présents ; « sur 8 » vient de la lecture du code des 8 produits les plus actifs ; « motif » signale un compte par recherche de mots, qui majore.

| Élément | Source qui existe aujourd'hui | Produits qui la portent | Ce qui manque pour l'afficher |
|---|---|---|---|
| C1 | dossiers à `forge/` du poste ; table des pseudonymes hors dépôt | 54 dossiers, 45 produits | l'état déclaré du produit ; le regroupement des arbres de travail |
| C2 | `forge/usage/releves.jsonl` | 0 sur 45 ; 1 sous sa forme propre | que chaque produit en service tienne son relevé |
| U1 | relevé d'usage ; tables d'usage de l'application | 3 sur 8 | une lecture par produit de sa propre source |
| U2 | les mêmes, par différence | 3 sur 8 | la liste des fonctions du produit, pour dire ce qui manque à l'usage |
| U3 | sessions de l'application, fournisseur d'authentification | 5 sur 8 ont une session ; 0 sur 8 un journal de connexion ; 36 sur 45 au motif | un compte de connexions tenu par le produit ; votre choix du niveau d'affichage |
| U4 | table d'usage ou d'événements | 1 sur 8 | aucune source commune ; cherché : tables d'événements, journaux d'actions, compteurs |
| U5 | mesure d'audience | 1 sur 8 relève chaque jour ; 15 sur 45 au motif | aucune source commune ; cherché : parcours, outils de mesure, journaux d'accès |
| U6 | workflows hébergés, tâches planifiées | 2 sur 8 hébergées, 1 locale ; 15 workflows chez 6 produits au relevé d'ouverture | l'accès aux exécutions : 4 dépôts lus sur 11 |
| U7 | point de santé, test de fumée, exécution réussie | 2 sur 8 ont un point de santé, 4 sur 8 un test de fumée ; 28 sur 45 au motif | un relevé du résultat, daté, lisible hors de l'application |
| U8 | exécution en échec ; suivi d'erreurs | 0 suivi d'erreurs sur 8 | aucune source d'erreurs en service ; cherché : suivi d'erreurs, journaux d'erreurs |
| A1 | lots de `forge/retours/` ; entrées `retour` du ledger | 45 sur 45 ; 1 531 entrées `retour` sur 6 ledgers | les retours restés au ledger sans lot : 927 chez 26 produits au relevé d'ouverture |
| A2 | `todo/TODO.jsonl`, `todo/RECIDIVES.md` | registre du pilot, 2 711 sujets affichés | le rattachement de chaque sujet à son produit |
| F1 | `forge/ledger.jsonl` ; `docs/projet/TODO-PRODUIT.md` | 35 sur 45 ; 13 sur 45 | une règle qui dit « en cours » à partir du ledger |
| F2 | `EXIGENCES.json`, champ `palier` | 20 sur 45 | un champ d'avancement : le fichier n'en porte aucun |
| R1 | registre des travaux ; récidives par produit ; sas `input/00-retours/` | registre du pilot | le lien avec l'usage : ces corrections viennent des retours, l'usage n'étant pas mesuré |

**Qui se connecte (U3) : 3 niveaux comparés.** Le format commun exclut le nom d'un utilisateur. Le tableau dit, pour chaque niveau d'affichage, où la donnée reste, qui la voit, et ce que le produit doit dire à ses utilisateurs.

| Niveau | Où la donnée reste | Qui la voit | Déclaration du produit à ses utilisateurs |
|---|---|---|---|
| Par personne | chez le produit ; le cockpit lit un nom ou un identifiant | le lecteur du cockpit | un suivi nominatif, sa finalité et sa durée ; base légale à fixer par produit |
| Par rôle | chez le produit ; le cockpit lit un compte par rôle | le lecteur du cockpit | un suivi par rôle ; un rôle tenu par 1 personne la désigne |
| Par compte agrégé | chez le produit ; le cockpit lit un nombre | le lecteur du cockpit | une statistique sans identité, compatible avec le format commun |

## 3. État de l'art daté

L'objet : les outils qu'un créateur peut héberger lui-même pour suivre l'usage d'un parc d'applications. 8 sources, ouvertes le 28/12/2026 par un agent de recherche ; chaque ligne porte nom, date et adresse.

- **CNIL, solutions de mesure d'audience** — 2025-07-04 — `https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies-solutions-pour-les-outils-de-mesure-daudience`. L'exemption de consentement exige des statistiques anonymes et interdit un identifiant commun à plusieurs sites.
- **Sentry, documentation de l'auto-hébergement** — 2026-12-18 — `https://develop.sentry.dev/self-hosted/`. 4 cœurs, 16 Go de mémoire et 20 Go de disque au minimum.
- **Sentry auto-hébergé, version 26.12.2** — 2026-12-23 — `https://github.com/getsentry/self-hosted/releases/tag/26.12.2`. Correctif de sécurité qui impose de renouveler les secrets.
- **Umami, version 3.5.1** — 2026-12-02 — `https://github.com/umami-software/umami/releases`. Suivi des erreurs du navigateur, plusieurs sites par équipe, API d'événements.
- **Uptime Kuma, version 2.5.13** — 2026-12-01 — `https://github.com/louislam/uptime-kuma/releases`. Surveillance de disponibilité, moniteurs que l'application appelle elle-même.
- **Plausible, version 3.2.2** — 2026-11-23 — `https://github.com/plausible/analytics/releases/tag/v3.2.2`. Corrige une exécution de code à distance dans l'édition communautaire.
- **GoatCounter, version 2.7.0** — 2025-12-15 — `https://github.com/arp242/goatcounter/releases/tag/v2.7.0`. Rapport par courriel couvrant tous les sites.
- **Matomo, version 6.0.1** — 2026-12-16 — `https://github.com/matomo-org/matomo/releases/tag/6.0.1`. Version de maintenance ; rien sur les ressources.

**Constat de faiblesse.** Ces sources sont surtout des notes de version. Aucune ne traite des utilisateurs identifiés au regard de l'exemption de la CNIL. Aucune ne porte sur une application de tableau de bord alimentée par des événements. Les ressources demandées par Umami, Plausible, Matomo et GoatCounter ne sont pas établies. 2 correctifs de sécurité en 5 semaines disent le coût d'entretien d'un outil hébergé.

## 4. Options — jeu fermé O0-O4

Les options se rattachent aux sous-questions Q1 à Q4. Pour chacune : ce qu'elle affiche au premier jour d'après la matrice, son hébergement, ses lecteurs, son coût, ce qu'elle demande aux produits et ce qu'elle exclut.

- **O0 — ne rien faire.** Réfutée. Le statu quo laisse l'information dans 4 lieux sans vue par produit : `todo/TODO.html` affiche 2 711 sujets sans filtre par produit, et aucune page ne liste les 45 produits. Chaque question « où en est ce produit ? » coûte une lecture de son dépôt.
- **O1 — étendre `todo/TODO.html`.** Un filtre par produit sur la page du registre. Premier jour : A2 et R1 par produit ; rien sur C1, C2, U1 à U8, A1, F1, F2. Hébergement : fichier du dépôt public, donc pseudonymes. Lecteur : vous. Coût : simple × court. Demande aux produits : rien. Exclut : la liste des produits et tout ce qui vit chez eux.
- **O2 — une page autoportante générée au pilot.** Un générateur lit les fichiers des produits et écrit une page HTML, ouverte dans un navigateur, dans un dossier du poste hors des dépôts ; elle se régénère à l'ouverture d'une session du pilot. Premier jour : C1 avec l'état de chaque produit selon la règle du seuil d'arrêt, qui sous-compte le service tant qu'aucun état n'est déclaré, A1, A2, F1, F2 et R1 pour tous ; U6 et U7 en partie ; C2, U1 et U2 pour 1 produit ; U3, U4, U5 et U8 vides, case par case. Hébergement : fichier sur le poste, non publié. Lecteur : vous ; un second lecteur suppose un partage que vous décidez. Coût : moyen × moyen. Demande aux produits : rien au premier jour ; un relevé d'usage pour remplir C2. Exclut : le temps réel, et U3 à U5 tant qu'aucun produit ne les compte.
- **O3 — un outil de mesure d'usage auto-hébergé, partagé.** Une instance d'un outil de la section 3, un script par application web. Premier jour : rien avant l'intégration ; ensuite U1, U2 et U5 pour les applications web. Hébergement : un serveur, donc une dépense et votre accord de publication. Lecteurs : des comptes de l'outil. Coût : complexe × long. Demande aux produits : une intégration et une information de leurs utilisateurs. Exclut : A1, A2, F1, F2, R1, et les produits sans interface web ; un identifiant commun à plusieurs sites sort de l'exemption de la CNIL.
- **O4 — une application hébergée alimentée par les produits.** Chaque produit envoie ses événements à une application de cockpit. Premier jour : rien ; à terme, tous les éléments. Hébergement : un service, une base, une authentification, donc une dépense et votre accord. Lecteurs : des comptes, avec des droits par produit. Coût : très complexe × très long. Demande aux produits : un envoi d'événements chacun. Exclut : rien en principe ; aucune source de l'état de l'art ne la documente.

## 5. Verdict

- **Option retenue** : O2.

O2 répond à Q1 et Q4 dès le premier jour, et montre Q2 telle qu'elle est : vide chez 44 produits sur 45. Ce vide affiché est le levier du sujet TF-3505, qui fait tenir un relevé par produit. O3 reste ouverte comme suite, pour les seules applications web, quand votre choix sur U3 sera fait.

**L'ordre des suites, après O2.** D'abord un état déclaré par produit, qui remplace la règle des 60 jours. Ensuite les relevés d'usage du sujet TF-3505, qui remplissent C2, U1 et U2 produit par produit. Puis, après votre choix sur U3, un compte de connexions ajouté au relevé de chaque produit. Les erreurs en service (U8) se lisent d'abord par les exécutions hébergées en échec. U4 et U5 n'ont pas de voie sans outil de mesure : c'est l'objet de O3. Pour R1, la section « Usage en service » du lot de retours, obligatoire à compter du 29/12/2026, est le canal qui fera remonter l'usage vers la Factory.

- **Coût** : complexité moyen · durée moyen ; aucun service, aucune dépense.
- **Candidature(s) émise(s)** : aucune par cette étude. 3 candidatures que vous pourriez émettre : le générateur de la page (O2) ; un état déclaré par produit dans un fichier commun, qui remplacerait la règle des 60 jours ; un champ d'avancement dans `EXIGENCES.json`, pour F1 et F2.
- **Plan de revue** : 2027-01-19, date du bilan d'effet du relevé d'usage ; à cette date, compter les produits qui tiennent un relevé ; O3 se rejuge à partir de 3 produits en service qui en tiennent un, votre choix sur U3 étant fait.
- **Test du lecteur** : joué le 28/12/2026 entre 17:10 et 17:23, avec vos seuls mots et ce fichier, par 2 lecteurs qui n'ont pas écrit l'étude : un agent `relecteur` Claude et Codex. Gemini, troisième membre du Trio, a échoué 2 fois sur une permission de lecture refusée : le Trio est donc incomplet. Résultat : réussi après 10 corrections. Les 2 lecteurs ont su décider et retiennent O2. Ils ont relevé 10 manques, tous corrigés avant la remise : l'ouverture qui annonçait un refus, les éléments lisibles non nommés, l'état promis par O2, les retours sans lot, la cadence de la page, son emplacement, le sens du coût, une ligne de citation, le seuil de réexamen de O3 et l'ordre des suites. Les contrôles du contrat ont été rejoués après ces corrections.

## Interdits (l'oracle les tient)

Aucun critère subjectif n'est employé ; les 5 options sont celles du jeu fermé ; chaque ligne de non-recouvrement porte sa citation ; chaque source est datée ; O0 est réfutée.

## Historique du document

Le tableau liste les versions de cette étude, une ligne par version.

| Version | Date | Ce qui change |
|---|---|---|
| 20261228t | 28/12/2026 | première version |

---
type: etude
role: étude d'opportunité sur la candidature TF-3505 (un produit apprend de son usage en service sans boucle écrite pour lui seul), entre son entrée au registre et sa décision
destinataire: humain
lecteur: porteur de la Factory, qui décide de la suite de TF-3505
date: 2026-12-28
gabarit: gabarits\ETUDE-OPPORTUNITE.md
emetteur: session pilote Claude Fable 5.2, sur la réponse « 335a » du porteur du 28/12/2026
hypotheses_non_resolues:
  - le second poste n'est pas mesuré d'ici : les produits qui n'y vivent que là sont hors du compte
  - l'état « en service » d'un produit ne se lit dans aucun fichier commun ; il est repris de l'étude du 22/12/2026 pour 12 produits
  - les 13 forges sont lues par motifs sur leurs fichiers suivis, pas ligne à ligne
  - aucun texte de la CNIL sur la mesure des corrections d'un assistant n'a été trouvé ; la base légale reste à fixer par produit
---

# Étude d'opportunité — Produits qui apprennent de leur usage en service — 20261228b

Écrit pour le porteur de la Factory, qui décide de la suite du sujet TF-3505. Le dépôt est public : les produits se citent par leur pseudonyme. `P/` désigne `C:\dev\digit-ai-factory\`. Les mesures datent du 28/12/2026, entre 09:21 et 09:50, heure de Paris.

## La réponse et sa recommandation

> Oui : le besoin est mesuré, et l'option O2 y répond en 2 tranches. Ce chapitre donne les chiffres, la recommandation et le score révisé.

Le besoin est réel et mesuré. Sur 40 produits du poste, 1 seul tient un relevé d'usage : Produit-12, le produit de courrier. Depuis la règle du 20/12/2026, 46 lots de retours ont été écrits ; aucun ne cite un relevé. La pièce héritée où un produit déclare sa mesure existe chez 5 produits ; elle est remplie chez 1, vide chez Produit-12 lui-même. La règle du 20/12/2026 est donc écrite, et rien ne la porte.

Je recommande l'option O2, en 2 tranches. La tranche 1 pose un format commun de relevé et un contrôle exécuté de sa présence. La tranche 2 ajoute la mesure d'effet chez Produit-12, puis un second produit d'une autre forme d'indicateur. Coût : moyen × moyen. Le domicile est le pilot, par l'héritage ; aucune forge ne porte aujourd'hui de pièce pour ce besoin.

Score révisé : gain 4, preuve 4, effort 4, soit une valeur de 4,0 contre 3,0 à l'entrée.

## Seuil de déclenchement (à vérifier AVANT d'écrire)

> Ce chapitre dit pourquoi l'étude était due avant d'être écrite.

L'étude est due. L'option recommandée crée 2 objets durables, un format de relevé et un contrôle. Elle touche le noyau du pilot et descend chez les produits par l'héritage.

## Capture de la demande

> Vos mots fixent ce que l'étude doit vous permettre ; le tableau les reprend pièce par pièce.

| Pièce | Question | Dans les mots du demandeur, ou « déduite » |
|---|---|---|
| Usage | Qui agit avec le résultat, pour faire quoi juste après ? | « elle revient au porteur » : vous décidez de la candidature sur cette étude |
| Critère de succès | À quoi verra-t-il que c'est bon ? | « rendre les produits de la Factory auto-apprenants sur leur usage en service » ; les 4 critères d'acceptation de la candidature, repris section 5 |
| Forme du livrable | Que reçoit-il ? | « 335a », l'option (a) de la décision 335 : « parc des produits lu, 13 forges lues, options de forme comparées, score révisé » |
| Questions à rejouer | Quelles questions poserait-il en lisant ? | Combien de produits tiennent un relevé ? Quelle forme, quelle forge, quel dépôt ? Le score proposé tient-il ? (déduites des limites que votre mandat nomme) |

Accord tracé : votre réponse « 335a » du 28/12/2026 à 09:33 accepte ce plan.

## Les usages possibles

> Un relevé d'usage est une ligne chiffrée par période : ce que le produit a sorti, et ce que son utilisateur en a fait.

| Ce qu'on peut faire | Avec quelles données | Pour quel usage | Quel intérêt |
|---|---|---|---|
| Savoir si un produit sert | sorties produites et sorties utilisées, par version | décider de continuer, corriger ou arrêter un produit | chez Produit-12, 2 brouillons utilisés sur 66 tranchés au relevé du 28/12/2026 |
| Voir qu'un produit ne relève rien | présence d'un relevé dans son lot de retours | relancer le produit avant sa version suivante | aucun des 46 lots écrits depuis le 20/12/2026 ne cite un relevé |
| Dire si un changement a servi | l'indicateur avant et après la mise en service du changement | garder, corriger ou retirer le changement | aucune proposition de Produit-12 n'a aujourd'hui son gain obtenu relevé |
| Tirer des propositions de l'usage | l'écart entre la sortie et ce que l'humain en a fait, lu chez le produit | proposer une règle, un exemple, un réglage, soumis à décision | chez Produit-12, cet écart est « la matière première des propositions » |
| Faire profiter un produit de ce qu'un autre a appris | des classes de défaut et des comptes, jamais des contenus | créer une candidature dès 2 produits ou 3 occurrences | le canal existe : le lot de retours et la revue des classes |
| Tenir le bilan d'effet de la méthode | les relevés de tous les produits en service | la revue du 19/01/2027, puis chaque mois | sans relevés, ce bilan ne portera que sur 1 produit |

## Les bornes retenues

> Chaque borne que vous pouvez contester porte sa valeur, l'alternative écartée et la raison du choix.

| Borne (nombre, profondeur, périmètre) | Valeur retenue | Alternative écartée | Raison |
|---|---|---|---|
| Produits de la tranche 2 | 2 : Produit-12 et Produit-89 | tout le parc d'un coup | le critère 1 de la candidature demande un second produit d'une autre forme ; Produit-89, compté parmi les 40 et dit « en service intensif » par l'étude du 22/12/2026, compte des réponses reçues sur des envois, sans donnée d'un client de la maison |
| Signaux captés par code | 3 sur 4 : usage, résultat, correction | un geste de retour dans chaque produit | le retour explicite ne couvre que 0,6 % des tours d'un assistant (source 1) ; il passe ici par une parole citée dans le lot |
| Ce qui remonte à la Factory | des comptes et des classes | les contenus des sorties et des corrections | ce sont des données client (`P/ETAPE-MEP.md`, ligne 1403) |
| Seuil d'un verdict d'effet | 20 sorties tranchées avant et après | aucun seuil | sous ce volume un écart s'inverse d'un jour à l'autre (source 5) ; le nombre est calqué sur celui que `P/references/INTENTION.md`, section 6, applique aux livrables testés, et reste à confirmer sur la série de Produit-12 |
| Autonomie | toute proposition est validée par un humain | réglages réversibles appliqués seuls | doctrine du pilot ; les gains publiés de l'optimisation automatique sont mesurés sur des jeux de test, pas en service (sources 7 et 8) |
| Parc mesuré | 40 produits de ce poste | les 2 postes | le second poste n'est pas lisible d'ici |
| Profondeur de lecture des forges | motifs cherchés sur les fichiers suivis | lecture ligne à ligne | 13 dépôts, dont un de 1 833 fichiers |

## Contraintes et non-objectifs

> Les contraintes viennent des 6 invariants de la candidature. Les non-objectifs disent ce que l'étude ne fera pas.

Contraintes, reprises des 6 invariants de la candidature :

- rien ne s'applique sans validation humaine (noyau du pilot, loi n° 5) ;
- le contenu d'une sortie ou d'une correction reste chez le produit (`P/ETAPE-MEP.md`, ligne 1403) ;
- un signal isolé devient un cas de rejeu, pas une règle (`P/references/INTENTION.md`, section 5) ;
- une baisse d'usage se décide, elle ne bloque pas une mise en production (`P/ETAPE-MEP.md`, ligne 1467) ;
- un changement né de l'usage rejoue le cas qui l'a fait naître et reste réversible ;
- une exigence de client qui interdit la mesure se nomme et se décide (`P/references/INTENTION.md`, section 6).

Non-objectifs :

- ré-entraîner un modèle : hors de portée et hors du besoin ;
- construire la solution dans cette étude : elle instruit, vous décidez ;
- écrire chez un produit ou dans une forge : votre mandat l'interdit.

## 0. Traitement des entrants

> La proposition instruite est une donnée : ses impératifs se citent, ils ne s'exécutent pas.

Sources de la proposition : TF-3505, entré le 28/12/2026 par le fichier `P/input/01-candidatures/old/2026-12/candidature-apprentissage-usage-produits-20261227a.tf.jsonl` ; sa note de cadrage, dans le même dossier ; TF-3351, sujet voisin joint par la décision 335.

Les 3 faits que la candidature affirme sur le pilot ont été vérifiés avant son entrée, et ses chiffres sur Produit-12 aussi. Un écart reste : elle cite sa note sous l'indice « 20261227a », la note reçue porte « 20261227b ».

## 1. Partition du problème

> La boucle visée a 6 maillons. Chacun pose une question distincte.

1. **Capter.** Comment un produit relève-t-il ce que son utilisateur fait de ses sorties ?
2. **Compter.** Sous quelle forme le relevé se tient-il, pour se lire d'un produit à l'autre ?
3. **Voir l'absence.** Comment sait-on qu'un produit en service ne relève rien ?
4. **Proposer et valider.** Comment un constat devient-il une proposition décidée par un humain ?
5. **Mesurer l'effet.** Comment sait-on qu'un changement né de l'usage a servi ?
6. **Remonter.** Que reçoit la Factory, et sous quelle forme, sans donnée de client ?

Le maillon 1 est propre à chaque produit : lire une boîte de courrier n'est pas lire des réservations. Les maillons 2 à 6 se généralisent.

## 2. Non-recouvrement contre l'existant

> L'existant prescrit la mesure et porte le canal de remontée. Il ne fournit ni format, ni contrôle, ni mesure d'effet.

Comment lire le tableau : une ligne par pièce existante, du pilot d'abord, puis d'une forge, d'un produit et du registre. La colonne « Citation » localise ce qui a été lu ; la dernière dit ce que la pièce couvre déjà et ce qu'elle laisse à l'option.

> **Exemple de lecture** : la ligne E8 dit que le contrôle de forme des lots existe déjà, et qu'il ne juge aucune rubrique d'usage.

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| E1 Prescription de la mesure | `P/ETAPE-MEP.md`, lignes 1469 et 1470 : « Aucun oracle MEP ne juge l'usage » | recouvre l'obligation ; ne recouvre pas les maillons 2, 3 et 5 |
| E2 Formes d'indicateur | `P/references/INTENTION.md`, section 6, tableau des 5 formes | recouvre le choix de l'indicateur ; aucun format de relevé |
| E3 Capture héritée | `P/gabarits/CAPTURE-PRODUIT.md`, ligne 58, colonne « Source de la mesure (capteur) » | recouvre la déclaration ; présente chez 5 produits sur 40, remplie chez 1 |
| E4 Pièces héritées | `P/gabarits/HERITAGE.json`, 35 pièces | ne recouvre pas : aucune n'est un capteur ni un format de relevé |
| E5 Capteur de la Factory | `P/scripts/relever-usages.mjs`, ligne 3 : « LES USAGES QUOTIDIENS DE LA FACTORY » | ne recouvre pas : il lit les transcriptions du poste, pas un produit |
| E6 Canal des retours | `P/BOUCLE-AMELIORATION.md`, ligne 107, « Canal des retours produits » | recouvre le maillon 6 ; c'est la voie que l'option garde |
| E7 Revue des classes | `P/BOUCLE-AMELIORATION.md`, ligne 53, « Revue des classes » | recouvre le passage d'un produit à l'autre |
| E8 Contrôle de forme des lots | `P/gabarits/oracle-lot-retours.mjs`, ligne 3 : « juge la FORME d'un lot de retours » | recouvre le lieu du contrôle ; il ne juge aucune rubrique d'usage |
| E9 Leçons au geste | `P/references/LECONS.json`, version 1.7.0, sujet TF-2150 | ne recouvre pas : il traite les erreurs des agents à la construction |
| E10 Gain remesuré en service | `P/references/TODO-FORGE.md`, paragraphe « Un gain de coût ou de durée se remesure en service » | recouvre le principe du maillon 5, pour la Factory seule |
| E11 Observation entre les runs | `digit-ai-forge-observability/README.md`, lignes 31 et 32 : « Détecter la dérive », statut « prouvé (experimental) » | recouvre la lecture d'une série ; ne capte aucun usage de produit |
| E12 Boucle de Produit-12 | `forge/boucle-brouillons/PROCEDURE.md` du produit, 209 lignes au commit `5e8878e` | recouvre les maillons 1, 2 et 4 pour 1 produit ; pas le 5 |
| E13 Parole de l'utilisateur final | TF-3351, candidat : une rubrique du lot de retours cite son jugement | recouvre le signal 3 à l'état de proposition |
| E14 Étude du 22/12/2026 | `P/output/03-etudes/Digit-AI - Etude - ISTO 3.0 passe sur le parc des produits - 20261222a.md`, section 2 | recouvre le diagnostic sur 12 produits ; a conduit aux 5 formes de E2 |
| E15 Étude du 18/08/2026 | `P/output/03-etudes/2026-08/20260818-etude-opportunite-retour-usage-vers-delta.md` | ne recouvre pas : elle traite un lot d'anomalies de recette, avant la mise en service |

## 2 bis. Mesures du parc, de Produit-12 et des forges

> 3 mesures fondent l'étude : le parc des 40 produits, la boucle de Produit-12 et les 13 forges. Chacune dit son périmètre.

### La mesure du parc

Mesuré sur : les dossiers de `C:\dev` portant un sous-dossier `forge/`, hors pilot et forges, relus à 09:40, périmètre 55 dossiers, soit 40 produits une fois les arbres de travail regroupés.

| Ce qui est cherché | Produits sur 40 | Lesquels |
|---|---|---|
| Capture héritée présente | 5 | Produit-12, Produit-64, Produit-68, Produit-81, Produit-94 |
| Mesure d'usage remplie dans la capture | 1 | Produit-68 : un résultat de recherche contre un seuil, pas un usage en service |
| Fichier de relevé d'usage | 1 | Produit-12 : 18 relevés du 27/11/2026 au 28/12/2026 |
| Lot de retours remettant un relevé d'usage | 0 | aucun |

Le script de mesure a été éprouvé sur Produit-12, dont la réponse était connue. Il a d'abord compté Produit-62 à tort : ses fichiers parlent de l'usage des colonnes d'un modèle de données, autre sujet. Le compte ci-dessus le retire.

La règle n'a que 8 jours. Le bon dénominateur est donc celui des lots remis depuis. Depuis le 20/12/2026, 4 produits sur 40 ont écrit 46 lots de retours ; aucun ne cite un relevé d'usage ni un taux d'utilisation. Produit-12 en a écrit 10, alors qu'il tient ses relevés : le chiffre existe, il ne voyage pas. Tous ces lots ne sont pas des lots de version ; la règle ne vise que ceux-là, et rien ne les distingue des autres dans leur nom.

Cette mesure ne dit pas combien de ces 40 produits sont en service. L'étude du 22/12/2026 en lisait 12 de près ; 6 y sont dits en service ou en ligne, dont Produit-12 et Produit-89.

### La boucle de Produit-12, lue en lecture seule

Sa procédure tient en 9 étapes. 1 seule est propre au produit : le relevé, qui lit la boîte de courrier et la base. Les autres se généralisent : relire, proposer avec le levier et le cas, ajouter un cas fictif de rejeu, consigner, synthétiser, remonter. Le dossier porte 7 scripts Python, 2 555 lignes en tout.

Sa série montre pourquoi la mesure d'effet manque.

| Relevé | Taux d'utilisation |
|---|---|
| 27/11/2026, valeur de départ | 0,091 |
| 28/12/2026 | 0,03 |

Entre les 2, la règle de mesure a changé le 22/12/2026, et plusieurs changements sont entrés en service. Rien ne dit ce qui revient à chacun.

### Les 13 forges, lues par motifs

Aucune forge ne porte de capteur d'usage, de format de relevé ni de canal de retour d'un utilisateur final. Les pièces les plus proches servent un autre objet : la détection de dérive de la forge d'observation (E11), la comparaison de 2 relevés d'audit chez la forge de référencement, la régression visuelle approuvée par un humain chez la forge de design. La forge d'observation est le lieu naturel d'une veille sur les séries de relevés, plus tard.

## 3. État de l'art daté

> 8 sources ouvertes le 28/12/2026 par un agent de recherche, toutes datées de moins de 24 mois. Le tableau donne pour chacune sa date, son localisateur et son enseignement pour l'étude.

Un article plus ancien sur l'analyse d'usage par agrégats, daté du 12/12/2024, n'a pas été ouvert et ne compte pas.

> **Exemple de lecture** : la source 1 dit que le pouce explicite ne couvre que 0,6 % des tours. C'est ce qui écarte l'option O3.

| N° | Source | Date | Localisateur | Enseignement |
|---|---|---|---|---|
| 1 | Nam, Salawa et Chandra, « Reading Between the Lines: Scalable User Feedback via Implicit Sentiment in Developer Prompts » | 22/09/2025 | [arxiv.org, article 2509.18361](https://arxiv.org/html/2509.18361v1) | Sur 372 développeurs, le pouce explicite couvre 0,6 % des tours ; un signal implicite en couvre environ 8 %. |
| 2 | Zindulka, Goller, Lehmann et Buschek, « Content-Driven Local Response » | 10/02/2025 | [arxiv.org, article 2502.06430](https://arxiv.org/html/2502.06430v1) | Sur 17 personnes, environ 30 % des courriels partent composés de suggestions sans retouche ; les retouches sont surtout des suppressions. |
| 3 | Husain et Shankar, « Why is "error analysis" so important in AI evals » | 27/06/2025 | [hamel.dev, foire aux questions sur les évaluations](https://hamel.dev/blog/posts/evals-faq/why-is-error-analysis-so-important-in-llm-evals-and-how-is-it-performed.html) | Relire des traces, nommer les défauts, les classer, compter : au moins 30 traces relues soi-même. |
| 4 | Bangera, « OTel GenAI Semantics: What they are and why they matter », Dynatrace | 07/12/2026 | [dynatrace.com, blog](https://www.dynatrace.com/news/blog/opentelemetry-genai-semantic-conventions/) | Par défaut, seules les métadonnées d'un appel sont enregistrées ; le contenu est une option. |
| 5 | Statsig, « A/B testing for LLMs: When statistical significance misleads » | 31/10/2025 | [statsig.com, perspectives](https://statsig.com/perspectives/abtesting-llms-misleading) | Un résultat sur quelques centaines d'observations peut s'inverser le lendemain ; l'effet minimal se fixe avant la mesure. |
| 6 | CNIL, « Cookies : solutions pour les outils de mesure d'audience » | 04/07/2025 | [cnil.fr, mesure d'audience](https://cnil.fr/fr/solutions-pour-la-mesure-daudience) | L'exemption de consentement exige des données statistiques anonymes et une conservation de 25 mois au plus. La page vise les sites, pas les corrections d'un assistant. |
| 7 | Agrawal et al., « GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning » | 25/07/2025 | [arxiv.org, article 2507.19457](https://arxiv.org/html/2507.19457v1) | Une optimisation automatique de consignes gagne plus de 10 % sur des jeux de test à score automatique. |
| 8 | Wang, « Optimizing GEPA for production », Decagon | 25/03/2026 | [decagon.ai, blog](https://decagon.ai/blog/optimizing-gepa-for-production) | Sans contrainte, les consignes optimisées dépassent 5 000 caractères ; 20 à 100 exemples font mieux que 500. |

Ce que l'état de l'art ne donne pas : une mesure publiée de l'écart entre un brouillon et sa version envoyée en production, et un texte de la CNIL sur les corrections humaines d'un assistant.

## 4. Options — jeu fermé O0-O4

> 5 options, de ne rien faire à l'adaptation automatique. Le tableau dit pour chacune son contenu, les pièces existantes qu'elle reprend, son coût, ce qu'elle sert et ce qu'elle exclut.

- **O0 — ne rien faire** : réfutée, preuves dans le tableau.
- **O1 — juger sans outiller.**
- **O2 — O1, puis la boucle héritée.**
- **O3 — O2, plus un geste de retour dans chaque produit.**
- **O4 — adaptation automatique en service.**

> **Exemple de lecture** : la ligne O1 dit que l'option fait voir l'absence de relevé pour un coût simple × court, sans mesure d'effet.

| Option | Contenu | Reprend | Coût | Sert | Exclut |
|---|---|---|---|---|---|
| O0 | Rien ne change. La règle du 20/12/2026 demande un relevé par version ; 0 des 46 lots écrits depuis en cite un. Le bilan d'effet de la méthode, dû le 19/01/2027, ne portera que sur Produit-12. Le prochain produit qui voudra apprendre de son usage réécrira une boucle à la main. | sans objet | aucun | aucun maillon | les 6 maillons |
| O1 | Un format de relevé commun, et une rubrique « Usage en service » jugée par le contrôle de forme des lots : un relevé, ou le motif de son absence. | E1, E2, E6 et E8 | simple × court | le maillon 3 et le critère 2 | la mesure d'effet et le second produit |
| O2 | Tranche 1 : O1. Tranche 2 : un script hérité qui tient la série et compare l'indicateur avant et après chaque changement, avec la part non attribuable ; le produit n'écrit que la lecture de sa source. La rubrique du lot reçoit aussi la parole de l'utilisateur final, ce qui traite TF-3351. | E3, E7, E10, E12 et E13 | moyen × moyen | les 6 maillons et les 4 critères | un geste de retour dans le produit |
| O3 | O2, plus un composant de note ou de commentaire fourni aux produits, avec sa conservation et sa base légale. | les pièces d'O2 | complexe × long | le signal 3 par code | rien de plus ; ajoute des données client à garder pour 0,6 % de couverture attendue (source 1) |
| O4 | Des réglages réversibles appliqués sans validation, par optimisation de consignes. | non instruit | très complexe × long | non instruit : la loi n° 5 l'écarte | la validation humaine, que le noyau exige |

Comparaison, une ligne par option écartée.

- **O1** répond au critère 2 seul. Elle fait voir l'absence, elle n'aide aucun produit à la combler.
- **O3** paie cher un signal rare. La parole citée dans le lot donne ce signal sans code ni donnée gardée.
- **O4** déroge à la loi n° 5. Ses gains publiés ne sont pas mesurés sur des corrections humaines (sources 7 et 8).

## 5. Verdict

> Le verdict retient l'option O2 en 2 tranches. Il dit ce que chaque tranche prouve, son coût, son score et la date de sa revue.

- **Option retenue** : O2, en 2 tranches. La tranche 1 se décide et se livre seule ; la tranche 2 se lance quand un premier relevé au format commun existe.

Ce que chaque tranche change, critère par critère.

| Critère de la candidature | Tranche | Ce qui le prouve |
|---|---|---|
| 2. L'absence de relevé se voit à un contrôle exécuté | 1 | le contrôle des lots refuse un lot de version sans la rubrique, daté après la règle |
| 4. Produit-12 ne perd aucune de ses mesures | 1 et 2 | ses 18 relevés se lisent au format commun, champs propres gardés |
| 3. L'effet d'un changement est relevé contre sa valeur d'avant | 2 | chez Produit-12, 1 changement avec ses valeurs avant et après et la part non attribuable |
| 1. Un second produit tient un relevé sans code écrit pour lui seul | 2 | Produit-89 remet un relevé en n'écrivant que la lecture de sa source |

Le format de relevé proposé ne porte que des comptes : produit, version, période, forme d'indicateur, numérateur, dénominateur, valeur de départ, part non attribuée, règle de mesure datée, provenance, changements entrés en service depuis le relevé précédent.

Domicile : le pilot. Le format vit dans `P/gabarits/`, descend par `P/gabarits/HERITAGE.json`, et le contrôle s'ajoute à `P/gabarits/oracle-lot-retours.mjs`. La lecture de la source reste chez chaque produit. Aucune forge n'est touchée en tranche 1.

- **Coût** : complexité moyen · durée moyen pour les 2 tranches ; simple · court pour la tranche 1 seule. Dette : un format à faire évoluer avec les 5 formes d'indicateur, et une antériorité à déclarer pour les lots d'avant la règle.
- **Score révisé** : gain 4, preuve 4, effort 4, pour les 2 tranches. Le registre calcule la valeur par gain × preuve ÷ effort : 4,0, contre 3,0 à l'entrée.

| Grandeur | À l'entrée | Révisée | Raison |
|---|---|---|---|
| Gain | 4 | 4 | le bilan mensuel de la méthode en dépend |
| Preuve | 3 | 4 | le manque est mesuré sur 40 produits et 46 lots, plus sur 1 produit |
| Effort | 4 | 4 | inchangé |

La tranche 1 seule vaudrait gain 2, preuve 4, effort 2 : elle fait voir l'absence sans la combler.

- **Candidature(s) émise(s)** : aucune. TF-3505 reste candidat. 3 gestes vous sont ouverts : retenir O2 en entier, retenir sa tranche 1 seule, ou laisser le sujet candidat. TF-3351 est couvert par la rubrique d'O2 et pourrait s'y rattacher.
- **Plan de revue** : 2027-01-19, date du bilan d'effet de la méthode. Compter les produits en service dont le dernier lot porte la rubrique, et lire la première mesure d'effet de Produit-12.
- **Test du lecteur** : joué le 28/12/2026 par un agent relecteur qui n'a pas écrit l'étude, avec vos seuls mots et ce fichier. Résultat : réussi après 6 corrections. Le lecteur a su décider, et aurait retenu la tranche 1 seule. Il a relevé 6 défauts, tous corrigés avant la remise : le dénominateur de la mesure des lots, un seuil cité à tort comme acquis, l'échelle du score, les gestes de décision, l'état de Produit-89, un intitulé d'usage. Le Trio n'a pas tenu ce rôle : écart assumé, pour une étude interne et sans geste irréversible.

## Interdits (l'oracle les tient)

> Ce chapitre rappelle les 5 interdits du gabarit, que le contrôle de l'étude vérifie.

Aucun critère subjectif ; aucune option hors du jeu fermé ; aucune ligne de non-recouvrement sans citation ; aucune source non datée ; O0 réfutée en section 4.

## Historique du document

> Ce chapitre date chaque version de l'étude et dit ce qui a changé.

| Version | Date | Ce qui change |
|---|---|---|
| 20261228b | 28/12/2026 | Première remise à 09:52. Le même jour, mise en forme pour la page : un chapeau par chapitre, sources, options et notes du score en tableaux. Le fond est inchangé. |

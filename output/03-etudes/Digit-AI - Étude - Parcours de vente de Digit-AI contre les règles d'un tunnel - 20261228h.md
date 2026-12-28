---
type: etude
role: étude d'opportunité sur les règles d'un tunnel de vente lues dans un favori TikTok, entre le tri du 28/12/2026 et la décision du porteur
destinataire: humain
lecteur: porteur de Digit-AI, qui décide si les skills de vente changent
date: 2026-12-28
gabarit: gabarits\ETUDE-OPPORTUNITE.md
emetteur: agent redacteur (famille sonnet), sur consigne de l'orchestrateur, ligne F5 du fil du 28/12/2026
verdict_oracles: oracle-etude-opportunite 2.0.0 PASS (exit 0, 0 avertissement, E1 à E8 et E11 à E15 PASS) · oracle-ecriture 1.2.0 PASS (exit 0, 0 échec, avertissements EC-19, EC-13) · joués le 28/12/2026 · test du lecteur non joué (section 5)
hypotheses_non_resolues:
  - la vidéo est écoutée le 28/12/2026 (décision D-347 (b)) : les 2 règles manquantes sont auditées dans la section « Mise à jour après l'écoute » ; les sections 0 à 5 restent écrites sur les 5 règles de la légende
  - les mesures de Gong, de 6sense et de Challenger viennent d'éditeurs qui vendent des outils de vente ; les échantillons ne sont pas décrits par secteur
  - 6 des 10 sources citées sont relayées par un article ou un résumé, la page d'origine n'ayant pas été lue (signalées « relayé » dans la section 3)
  - le second poste n'est pas lu : un skill installé là-bas et pas ici échapperait à l'audit
  - aucun transcript de rendez-vous réel n'est lu : la part de parole de Digit-AI est inconnue
---

# Étude d'opportunité — Parcours de vente de Digit-AI contre les règles d'un tunnel — 20261228h

Écrit pour le porteur de Digit-AI, qui décide si des skills de vente changent. Le dépôt est public : aucun client, prospect ni prix n'y figure. Un tunnel de vente est le chemin qui mène un inconnu à la signature : publicité, page, appel, proposition. « Propale » désigne une proposition commerciale. Toutes les lectures et recherches datent du 28/12/2026.

Trois raccourcis de chemin servent plus bas. `SK/` désigne `C:\Users\iguan\.claude\skills\`. `PR/` renvoie au dossier du skill de prospection sous le greffon synchronisé, soit `C:\Users\iguan\.claude\plugins\synced\43c87242-3a52-4c70-9975-2862c2cc2848_08d81279-f396-431e-823f-4fb533b87824\digit-ai-prospection\skills\digit-ai-prospection\`. Enfin `P/` est le pilot, `C:\dev\digit-ai-factory\`.

## La réponse et sa recommandation

Le parcours de vente de Digit-AI applique déjà 3 des 5 règles lisibles du tunnel, en consignes écrites que rien ne contrôle : la douleur en accroche, la transformation en promesse testable, les objections traitées dans la propale. Les 2 autres sont partielles. La défense de l'acheteur devant ses collègues est couverte, son enjeu personnel ne l'est pas. L'écoute reçoit 12 minutes sur 30 au rendez-vous, sans question sur le problème du prospect et sans mesure.

L'audit trouve un manque que la vidéo ne nomme pas : le coût de l'inaction n'est collecté nulle part. La revue de propale l'accepte comme l'une de 3 preuves d'un montant, avec le gain chiffré et le comparatif (`SK/digit-ai-propale-review/references/grille-audit.md`, lignes 66-67). Une propale peut donc passer la revue sans lui : M1 est une amélioration, pas la réparation d'un défaut bloquant. La propale ne le liste pas parmi ses entrants (`SK/digit-ai-propale/references/entrants-chiffrage.md`, ligne 20) et le rendez-vous ne le demande pas (`PR/references/pipeline.md`, ligne 178).

Je recommande O2 : 2 modifications et 1 contrôle exécuté. M1 collecte le coût de l'inaction au rendez-vous et le rend obligatoire parmi les entrants de la propale. M2 ajoute à la table d'objections de la revue le cas « on verra plus tard » et lève une contradiction entre 2 fichiers. Mesurer la part de parole du rendez-vous passe avant tout versement. Coût : complexité simple · durée court. Écouter la vidéo ne change pas cette recommandation.

## Seuil de déclenchement (à vérifier AVANT d'écrire)

L'étude est due. Le verdict touche 3 skills (`digit-ai-prospection`, `digit-ai-propale`, `digit-ai-propale-review`) et ajoute un contrôle exécuté, donc un objet durable (règle R-31). Aucune forge n'est touchée.

## Capture de la demande

Vos mots fixent l'usage. Les 3 autres pièces sont déduites du fil et du tri du jour, et aucune ne change le périmètre.

| Pièce | Question | Dans les mots du demandeur, ou « déduite » |
|---|---|---|
| Usage | Qui agit avec le résultat, pour faire quoi juste après ? | « vois pour en tirer une ou plusieurs études d'opportunités ». Le geste qui suit est déduit : vous décidez de faire modifier ou non des skills de vente |
| Critère de succès | À quoi verra-t-il que c'est bon ? | Déduite : chaque règle porte sa source et son état dans les skills avec `chemin:ligne`, et la conclusion nomme 3 modifications au plus, ou dit qu'aucune ne vaut son coût |
| Forme du livrable | Que reçoit-il ? | Déduite : une étude au gabarit, recommandation en tête, avec le texte à ajouter et le contrôle qui prouverait le service rendu |
| Questions à rejouer | Quelles questions poserait-il en lisant ? | Déduites de la ligne F5 et du tri du 28/12/2026 : le parcours applique-t-il ces règles ? lesquelles verser aux 4 skills (`digit-ai-prospection`, `digit-ai-propale`, `digit-ai-propale-review`, `digit-ai-communication`) ? écouter la vidéo changerait-il la conclusion ? |

Accord tracé : aucun accord de votre part sur ces 4 pièces n'est tracé dans la consigne reçue. La ligne F5 de l'orchestrateur en tient lieu, et le point reste à confirmer.

## Les usages possibles

Une règle de tunnel se lit de 3 façons : comme une preuve publiée, comme un état de vos skills, comme une ligne à ajouter. Le tableau dit ce que chaque lecture permet.

| Ce qu'on peut faire | Avec quelles données | Pour quel usage | Quel intérêt |
|---|---|---|---|
| Auditer le parcours règle par règle | Les 4 skills et le skill de prospection, lus ligne à ligne | Décider quelles lignes ajouter et lesquelles laisser | 3 règles sur 5 sont déjà écrites : on évite 3 doublons |
| Relier rendez-vous, propale et revue sur le coût de l'inaction | `pipeline.md` ligne 178, `entrants-chiffrage.md` ligne 20, `grille-audit.md` lignes 66-67 | Qu'une propale cite un coût dit par le client, pas un coût supposé | La revue exige une donnée que personne ne collecte aujourd'hui |
| Mesurer la part de parole du vendeur en rendez-vous | Un transcript, que le skill de propale reçoit déjà (`SK/digit-ai-propale/SKILL.md`, lignes 5 et 159) | Savoir si le vendeur dépasse 65 % de la parole | Gong relève une conversion plus basse au-delà de 65 % de parole, sans effectif publié pour ce seuil |
| Pré-traiter « on verra plus tard » | 6sense 2026 : 1 011 parcours sans décision, aux causes courantes budget, calendrier et désaccord interne ; Challenger : 40 à 60 % des affaires perdues finissent sans décision | Ajouter 1 ligne à la table d'objections de la revue | La perte vient d'un glissement, pas d'un concurrent cité |
| Écouter la vidéo | La vidéo, par une écoute que vous décidez | Connaître les 2 ou 3 règles manquantes | Lèverait la limite de cette étude sans changer M1 ni M2 |

## Les bornes retenues

| Borne (nombre, profondeur, périmètre) | Valeur retenue | Alternative écartée | Raison |
|---|---|---|---|
| Règles auditées | 5, celles que la légende donne mot pour mot | 7, en devinant les manquantes | les 2 ou 3 règles manquantes ne sont pas connues ; les inventer fausserait l'audit |
| Modifications proposées | 2 et 1 contrôle | 1 par règle, soit 5 | 3 règles sont déjà écrites ; la grille de revue compte 7 dimensions et 9 red flags, et chaque ligne de plus dilue les autres |
| Seuil d'alerte de parole du vendeur | 65 %, en signal sans blocage | 43 %, la valeur du « rapport idéal » de Gong | le 43:57 date d'une analyse de 2016 sans effectif publié ; l'analyse de 2025 sur 326 000 appels donne 57 % dans les affaires gagnées et 62 % dans les perdues |
| Preuve exigée pour verser une règle | Une mesure publiée avec échantillon, ou un défaut de chaîne lu dans les fichiers | L'usage de métier seul | le tri du 28/12/2026 note que l'auteur de la vidéo ne cite aucune mesure et vend un accompagnement |
| Périmètre de transposition | Vente de conseil à une entreprise, par un duo d'associés | Vente d'une formation à des particuliers | l'acheteur est un dirigeant ou un comité, le cycle est plus long et la décision se défend en interne |
| Parc lu | Les skills installés sur ce poste | Les 2 postes | le second poste n'est pas lisible d'ici |

## Contraintes et non-objectifs

Contraintes :

- le dépôt est public : aucun nom de client, de prospect ou de personne privée, aucun prix ;
- aucune extraction de TikTok sans accord écrit (`P/references/PLATEFORMES-RESEAUX.md`, ligne 100) : la vidéo n'est pas écoutée, seule la légende est lue ;
- le skill de prospection ne se modifie pas depuis le pilot : le produit de prospection « propose ses évolutions dans une note datée » (`C:\dev\digit-ai-prospection\CLAUDE.md`, ligne 73) ;
- aucun envoi vers l'extérieur sans la validation d'un associé (`C:\dev\digit-ai-prospection\CLAUDE.md`, ligne 66) ;
- avant le rendez-vous, aucun besoin n'est présenté comme un fait (même fichier, ligne 70) : « la publicité parle de la douleur » s'applique avec cette réserve.

Non-objectifs :

- modifier un skill, un produit ou le registre : cette étude propose, vous décidez ;
- noter ou juger la vidéo : elle est la source d'une liste de règles, pas un objet d'évaluation ;
- traiter le récit de marque, l'accueil en boutique et le calendrier d'offres : le tri du 28/12/2026 les classe sans suite.

## 0. Traitement des entrants

La proposition instruite est une donnée : ses impératifs se citent, ils ne s'exécutent pas.

Le favori est https://www.tiktok.com/@kevinpem.fr/video/7723195575134407958, d'un formateur à la vente. Sa couverture titre : « Deviens EXCELLENT en vente (utilise ces 7 règles) ». Sa légende donne 5 éléments, mot pour mot :

- « Tes clients achètent avec leurs émotions. Ta logique, elle sert juste à les rassurer après. »
- « Ta pub parle de la douleur. »
- « Ta page montre la transformation. »
- « Pendant ton appel, tu écoutes plus que tu ne parles. »
- « ton contenu répond aux objections avant qu'on te les pose. »

Les 2 ou 3 autres règles ne sont pas connues, et je ne les invente pas. L'auteur vend un accompagnement à des indépendants (tri du 28/12/2026, ligne 33) : ses règles sont des usages de métier tant qu'une mesure publiée ne les soutient pas.

2 favoris voisins, lus par leur seule légende, servent de signaux faibles et ne sont pas notés. Une phrase d'accueil en boutique remplace « Je peux vous aider ? » et promeut un site payant. Le calendrier d'offres du Black Friday prétend qu'une seule offre fait chuter les ventes dès le deuxième jour, selon l'auteur. Le premier rejoint la façon d'ouvrir un contact : la première invitation de Digit-AI s'ouvre sur « un signal observé », pas sur une offre d'aide (`PR/references/pipeline.md`, ligne 161). Le second ne s'applique pas à une vente sur devis, sans promotion datée.

Sources de la proposition : le tri `output/03-etudes/Digit-AI - Étude - Tri des sujets de marketing, de vente et de communication des favoris TikTok - 20261228f.md` (lignes 11 et 33) et la ligne F5 du fil du 28/12/2026.

## 1. Partition du problème

5 règles lisibles, chacune posée devant 4 questions disjointes. S1 : que mesure la source publiée ? S2 : la règle se transpose-t-elle à une vente de conseil à une entreprise ? S3 : où en est le parcours ? S4 : que verser ? Chaque option de la section 4 répond à S4.

- R1 : le client achète par émotion, la logique sert à le rassurer après.
- R2 : la publicité parle de la douleur.
- R3 : la page montre la transformation.
- R4 : pendant l'appel, le vendeur écoute plus qu'il ne parle.
- R5 : le contenu répond aux objections avant qu'on les pose.

### S1 et S2 : ce que mesure la source, et si la règle se transpose

« Mesure retrouvée » veut dire un échantillon, une date et une source datés. Une règle sans cela est notée « usage de métier, sans mesure retrouvée ». Les sources sont détaillées en section 3 ; le numéro entre crochets y renvoie.

| Règle | Mesure publiée | Transposition à la vente de conseil à une entreprise |
|---|---|---|
| R1 émotion, puis logique | [2] et [3] : sur 750 acheteurs B2B seniors, le motif émotionnel le plus cité est de pouvoir défendre la décision si elle tourne mal, 34 % se disant extrêmement confiants qu'il a pesé. [9] et [10] : valeur personnelle et réputation pèsent plus que prévu. La moitié « la logique rassure après » : usage de métier, sans mesure retrouvée | Oui pour la première moitié. Dans une vente à un dirigeant ou à un comité, la logique sert surtout à armer le relais qui défend l'achat devant ses collègues, pas à rassurer l'acheteur après coup |
| R2 douleur d'abord | [6] : sur 519 000 appels, les questions sur les problèmes, objectifs et inquiétudes du client ont un lien fort avec la signature. Pour la publicité elle-même : usage de métier, sans mesure retrouvée | Oui au rendez-vous. Pour une accroche, oui avec la réserve de Digit-AI : la douleur se pose comme observation du secteur, pas comme fait sur le prospect |
| R3 transformation | [5] : les acheteurs confiants déclarent 2 fois plus souvent un achat de grande qualité, et Gartner donne pour but à l'accompagnement des vendeurs la clarté de la valeur dans le rôle et le contexte de l'acheteur. Cela ne compare pas une page de transformation à une page de caractéristiques : usage de métier, sans mesure retrouvée pour la page | Oui, et mieux qu'ailleurs : Digit-AI vend un parcours livré en production, que la promesse testable décrit |
| R4 écoute | [1] : 326 000 appels, 60 % de parole vendeur en moyenne, 57 % dans les affaires gagnées, 62 % dans les perdues, ce que l'éditeur juge un écart « pas énorme » ; au-delà de 65 %, la conversion baisse. Le « 43:57 » vient d'une analyse de 2016 sans effectif | En partie. Les secteurs de l'échantillon ne sont pas donnés. Le rendez-vous de Digit-AI part d'un diagnostic envoyé la veille, ce qui change ce que le vendeur a à dire |
| R5 objections avant | [8] : une méta-analyse de 1999 trouve les messages qui exposent puis réfutent l'objection plus persuasifs que les messages à sens unique, hors publicité, et sans écart dans la publicité (107 études, 20 111 participants selon un résumé tiers). [7] : 40 à 60 % des affaires perdues finissent sans décision ; [4] : les causes courantes de blocage sont le budget, le calendrier et le désaccord interne | Oui pour une propale, qui n'est pas une publicité. Non démontrée pour un post ou une page, qui en sont |

Une limite pèse sur les 5 règles : [4] relève que le gagnant figurait sur la liste de départ de l'acheteur dans 91,7 % des cas et que le favori d'avant le contact l'a emporté dans environ 82 %. Les règles du rendez-vous et de la propale jouent donc après un tri largement fait ; ce que Digit-AI pose avant, par le parcours LinkedIn (`PR/SKILL.md`, ligne 39), pèse davantage. Cette étude ne l'instruit pas.

## 2. Non-recouvrement contre l'existant

Une ligne par pièce lue. « Recouvre » veut dire que la règle ou le contrôle existe déjà ; « recouvre en partie » veut dire qu'il manque un morceau, nommé dans la colonne de droite ; « ne recouvre pas » veut dire qu'il n'existe rien. Les lignes citées sont celles du 28/12/2026.

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| R1 · préréglage « Proposition commerciale » de `digit-ai-communication` | `SK/digit-ai-communication/references/presets-livrables.md`, ligne 7 : curseur 35 / 45 / 20 (éthos, logos, pathos), « recommandation d'abord » | Recouvre en partie : la propale est la pièce qui rassure, le logos domine à 45 ; aucune source n'est donnée à ces réglages |
| R1 · défense interne de l'acheteur | `SK/digit-ai-propale-review/references/grille-audit.md`, ligne 20, contrôle « Champion » : des arguments réutilisables « pour vendre en interne sans Digit-AI dans la pièce » | Recouvre pour la défense devant les collègues ; ne couvre pas l'enjeu personnel du décideur |
| R1 · réassurance dans la propale | `SK/digit-ai-propale/references/grammaire-commerciale.md`, §4 lignes 41-46 (risques exposés avant signature) et §5 lignes 48-57 (« le système ne devine jamais ») | Recouvre en partie : ces lignes apaisent le risque de l'entreprise, non celui de la personne |
| R2 · accroche des publications | `PR/references/pipeline.md`, ligne 149 : « Hook … interpellation directe sur la douleur du prospect » ; `PR/references/posts-linkedin.md`, lignes 7-13 | Recouvre |
| R2 · contexte de la propale | `SK/digit-ai-propale/references/gabarit-b-sommaire.md`, lignes 30-35 (« 4 cartes de douleur ») ; `gabarit-a-trajectoire.md`, ligne 24 (« 4-6 douleurs factuelles ») | Recouvre |
| R3 · promesse par lot | `SK/digit-ai-propale/SKILL.md`, lignes 126-129, règle dure 3 : « À la fin de Lx, {persona} {accomplit un parcours métier complet} » | Recouvre |
| R3 · titre de couverture | `SK/digit-ai-propale/references/gabarit-b-sommaire.md`, lignes 15-17 : « Titre = bénéfice à l'impératif ou résultat — jamais un titre technique » | Recouvre |
| R3 · fiches d'offre | `C:\dev\digit-ai-marketing\donnees\offres\agents-ia-flux-entrants.md`, lignes 15-24, « Promesse utilisateur testable » | Recouvre |
| R3 · diagnostic du skill de prospection | `PR/references/pipeline.md`, lignes 67-77 : 9 champs par cas d'usage, dont « Stack technique » et « Build vs Buy » | Recouvre en partie : le gain est décrit, mais 2 champs sur 9 parlent d'outils |
| R4 · chronologie du rendez-vous | `PR/references/pipeline.md`, lignes 177-181 : 3-10 min « écoute active », 20-25 min qualification ; 12 minutes sur 30 consacrées aux questions, 18 à des phases menées par le vendeur | Recouvre en partie : aucun ratio visé ; les 2 questions posées portent sur le diagnostic, non sur le problème du prospect |
| R4 · antipattern du support | `PR/SKILL.md`, ligne 44 : « Dérouler le HTML linéairement en RDV → c'est un support, pas un script » | Recouvre en partie |
| R4 · préréglage de face-à-face | `SK/digit-ai-communication/references/presets-livrables.md`, ligne 13, « Négociation » : « Centrer sur l'autre », « Make it safe » | Recouvre en partie : le préréglage vise la négociation, non la découverte |
| R4 · trace de l'écoute dans la propale | `SK/digit-ai-propale-review/references/grille-audit.md`, lignes 37-40, « Language mirroring » (si un transcript est fourni) | Recouvre en partie : il mesure ce que la propale a repris, pas la part de parole |
| R4 · skill de compte rendu de rendez-vous | Recherche de skills dont le nom contient « rdv », « compte-rendu » ou « rendez-vous » sous `C:\Users\iguan\.claude` : aucun résultat | Ne recouvre pas : aucun skill n'existe |
| R5 · revue des objections | `SK/digit-ai-propale-review/references/grille-audit.md`, lignes 95-105, D6 : les 2 ou 3 objections probables du deal doivent être désamorcées dans la propale | Recouvre |
| R5 · table des objections | `SK/digit-ai-propale-review/references/objections.md`, lignes 8-19 : 10 objections, dont « trop cher » (ligne 10) et « pas de budget ce trimestre » (ligne 18) | Recouvre en partie : aucune ligne pour « on verra plus tard », où la décision glisse sans objection dite |
| R5 · annexe d'objections des gabarits | `gabarit-a-trajectoire.md`, ligne 97, et `gabarit-b-sommaire.md`, ligne 96 : « Annexe · Objections anticipées », 3 à 5 paires question-réponse ; `objections.md`, ligne 23 : une « FAQ objections » est un antipattern, « pas dans une annexe défensive » | Recouvre en partie : les 2 fichiers se contredisent sur l'annexe |
| R5 · contenu de prospection | `PR/references/posts-linkedin.md`, lignes 5-25 : 5 blocs (hook, constat, solution, bénéfice, appel à l'action), aucun d'objection | Ne recouvre pas, et ne doit pas : un post est une publicité, où [8] ne trouve aucun écart |
| Chaîne du coût de l'inaction | `grille-audit.md`, lignes 66-67 l'accepte comme l'une de 3 preuves d'un montant ; `entrants-chiffrage.md`, ligne 20 ne le liste pas (0 occurrence de « inaction ») ; `pipeline.md`, ligne 178 ne le demande pas (0 occurrence) | Ne recouvre pas : 3 maillons, 1 preuve admise, aucune collecte |
| Étude du 19/10/2026 sur un service marketing par agents | `output/03-etudes/20261019-etude-opportunite-service-marketing-agents.md`, ligne 109 : « l'e-mail de prospection a déjà un produit » ; ses 5 compositions sont des paquets d'agents marketing | Ne recouvre pas : elle ne traite aucune règle de vente |
| Note du 02/11/2026 sur Harvey | `output/03-etudes/Digit-AI - Note - Harvey compare a digit-ai-prospection - 20261102q.md`, ligne 9 : 3 reprises, dont un contrôle déterministe des brouillons avant l'associé | Ne recouvre pas : elle porte sur le contrôle des envois, non sur les règles de vente |
| Sujet TF-3189 (agent Sellbird) | `todo/TODO.jsonl`, lignes 10202, 10238 et 10239 : statut « en_cours », en attente du produit de prospection depuis le 14/12/2026 ; objet : vérifier les adresses avant envoi et suivre les réponses | Ne recouvre pas : le suivi des réponses ne mesure ni l'écoute ni la signature |
| Tri du 28/12/2026 | `output/03-etudes/Digit-AI - Étude - Tri des sujets de marketing, de vente et de communication des favoris TikTok - 20261228f.md`, ligne 11 : « Aucun contrôle ne vérifie le parcours de vente de Digit-AI » | Ne recouvre pas : c'est le point d'entrée de cette étude |

## 2 bis. Les trois constats de l'audit

**Un défaut de chaîne, pas de règle.** La revue note D4 (ancrage du chiffrage) en demandant, pour chaque montant, un gain quantifié, un coût de l'inaction ou un comparatif (`grille-audit.md`, lignes 66-67). La propale liste ses entrants en lignes à cocher : les douleurs y figurent « chiffrées si possible », le coût de l'inaction n'y figure pas (`entrants-chiffrage.md`, ligne 20). Le rendez-vous ne le demande pas : sa seule consigne d'écoute est « Qu'est-ce qui vous a parlé ? Qu'est-ce qui vous interroge ? » (`pipeline.md`, ligne 178), des questions sur le document envoyé la veille. Le persona du dirigeant de PME confirme le trou : ses motifs de refus sont « hypothèse, sans source » (`C:\dev\digit-ai-marketing\donnees\personas\dirigeant-pme-back-office-sature.md`, ligne 23).

**Une contradiction entre 2 fichiers.** Les gabarits A et B prescrivent une annexe d'objections anticipées ; la table de la revue la déclare défensive et la range parmi les antipatterns. La revue peut donc pénaliser ce que le gabarit prescrit. [8] soutient la réfutation dans le message, pas son emplacement.

**Une écoute sans mesure.** Le plan du rendez-vous alloue 12 minutes sur 30 aux questions, soit 40 %. Ce n'est pas une part de parole, et Gong mesure 60 % de parole vendeur en moyenne [1] : le plan ne vise pas mieux que la moyenne. Aucune pièce du parcours ne mesure la parole réelle, et aucun skill de compte rendu n'existe pour le faire.

## 3. État de l'art daté

5 sources de moins de 24 mois, puis 5 sources plus anciennes gardées faute de mesure récente. Pour chaque source, « lu » veut dire que la page d'origine a été ouverte ; « relayé » veut dire que je n'ai lu qu'un article ou un résumé qui la cite.

1. Gong, « Mastering the talk-to-listen ratio in sales calls », 21/08/2025, mise à jour 04/03/2026, https://www.gong.io/blog/talk-to-listen-conversion-ratio (lu). 326 000 appels d'au moins 10 minutes ; 60 % de parole vendeur en moyenne ; 57 % dans les affaires gagnées, 62 % dans les perdues ; Plus de 65 % de parole, conversion plus basse, sans effectif donné pour ce seuil. Les affaires gagnées portent 15 à 16 questions, les perdues environ 20.
2. LinkedIn, avec Marcus Collins (université du Michigan), « Buyability — The Future of B2B Marketing Success », juin 2025, https://www.ana.net/miccontent/show/id/aa-2025-10-b2b-emotion (relayé par l'ANA, lu). 750 acheteurs B2B, enquête NewtonX. Les achats se font en pensant à ce qu'on pourra justifier devant la direction. L'article ne donne aucun pourcentage.
3. LinkedIn B2B Institute, « Why Better Products Can Lose and More Buyable B2B Brands Win », 23/11/2026, https://ppc.land/in-b2b-the-safe-brand-beats-the-better-product-linkedin-argues/ (relayé par PPC Land le 25/11/2026, lu). 750 acheteurs seniors, 5 « emplois émotionnels » classés. Le premier, pouvoir défendre la décision si elle tourne mal, recueille 34 % d'« extrêmement confiants » selon la note du graphique. Les 4 autres n'ont pas de chiffre, et ni pays ni dates de terrain ne sont donnés.
4. 6sense, « 2026 Global B2B Buyer Experience Report », 02/11/2026, https://www.saastr.com/5-interesting-learnings-from-6senses-2026-b2b-buyer-experience-report-92-of-winners-were-on-the-day-1-shortlist-82-of-buyers-picked-their-pre-contact-favorite-and-llm-use-fell-to-81/ (relayé par SaaStr, lu). 3 596 achats conclus et 1 011 parcours sans décision, tous d'au moins 25 000 dollars, dont 44 % de services. Les causes courantes de blocage sont le budget, le calendrier et le désaccord interne. 64,4 % des acheteurs des parcours échoués jugent l'accord sur la catégorie aussi dur ou plus dur que le choix du vendeur. Le gagnant figurait sur la liste du premier jour dans 91,7 % des cas.
5. Gartner, communiqué du 09/03/2026, sondage de 646 acheteurs B2B d'août à septembre 2025, https://it-online.co.za/?p=313149 (relayé par IT-Online le 10/03/2026, lu ; la page de Gartner refuse la lecture). Les acheteurs confiants déclarent 2 fois plus souvent un achat de grande qualité ; « value clarity » : comprendre comment la solution améliore les résultats dans son rôle et son contexte.
6. Gong, « Nailing your sales discovery calls », 18/06/2017, https://www.gong.io/blog/nailing-your-sales-discovery-calls (lu). 519 000 appels ; 11 à 14 questions ciblées donnent les meilleures chances ; les questions sur les problèmes, objectifs et inquiétudes du client ont un lien fort avec la signature.
7. Challenger Inc, sur le livre « The JOLT Effect » de Dixon et McKenna, 22/02/2024, https://challengerinc.com/losing-to-customer-indecision/ (lu). 2,5 millions de conversations de vente enregistrées ; 40 à 60 % des affaires perdues finissent sans décision.
8. O'Keefe, « How to handle opposing arguments in persuasive messages », Communication Yearbook 22, 1999, pages 209 à 249 (relayé par des résumés, article non lu). Hors publicité, les messages à 2 faces avec réfutation sont plus crédibles et plus persuasifs que les messages à une face ; dans la publicité, pas d'écart significatif ; 107 études et 20 111 participants selon un résumé tiers.
9. Google, CEB et Motista, « From Promotion to Emotion: Connecting B2B Customers to Brands », 2013 (relayé par la presse, PDF illisible). Environ 3 000 répondants ; la valeur personnelle pèse environ 2 fois la valeur d'entreprise, avec 41,6 % ou 42,6 % contre 21,4 % selon les relais.
10. Almquist, Cleghorn et Sherer, « The B2B Elements of Value », Harvard Business Review, mars-avril 2018, publié le 20/02/2018, https://www.bain.com/insights/the-b2b-elements-of-value-hbr/ (lu). 40 éléments en 5 catégories ; la réputation de l'acheteur et la réduction de son anxiété « jouent un rôle étonnamment grand » ; aucun pourcentage publié.

Ce que l'état de l'art ne donne pas : l'effet d'une page de transformation contre une page de caractéristiques, la part de parole en vente de conseil à des entreprises françaises, l'effet de la réfutation d'objections dans un post. Les éditeurs de [1], [4], [6] et [7] vendent des outils ou des formations de vente. La source [9] est un sondage de marque.

## 4. Options — jeu fermé O0-O4

- **O0 — ne rien faire.** Réfutée. Le coût du statu quo est une exigence sans collecte : la revue demande un coût de l'inaction (`grille-audit.md`, lignes 66-67) que ni le rendez-vous (`pipeline.md`, ligne 178) ni la liste d'entrants (`entrants-chiffrage.md`, ligne 20) ne produisent. Une propale écrite sur ce vide cite un coût supposé, ou aucun, et le motif de refus du persona n'a pas de source (`donnees\personas\dirigeant-pme-back-office-sature.md`, ligne 23). Pour les 3 règles déjà écrites, ne rien faire reste juste : O2 le garde.
- **O1 — verser les 5 règles en bloc**, dans une section « règles du tunnel » des 4 skills. Complexité moyen · durée moyen. Exclut le tri : 3 règles y seraient dupliquées, la grille de revue gagnerait des lignes sans cas rouge, et R5 serait étendue aux posts où [8] ne voit aucun effet.
- **O2 — 2 modifications ciblées et 1 contrôle exécuté.** M1 et M2 de la section 5. Complexité simple · durée court. Exclut R4 comme règle : la part de parole se mesure d'abord.
- **O3 — O2, plus un skill de compte rendu de rendez-vous** qui compte la parole, les questions et les objections, et relie le rendez-vous à l'issue de l'affaire. Complexité complexe · durée long. Exclut un démarrage immédiat : sans issue d'affaires tenue, la mesure d'effet manque, et [1] relève un écart de 5 points entre affaires gagnées et perdues.
- **O4 — attendre l'écoute de la vidéo**, puis auditer les 7 règles. Complexité simple · durée court après votre décision d'écouter. Exclut l'action immédiate. La vidéo ne change pas le défaut de chaîne ni M2, qui reposent sur des lignes lues et sur [4] et [7].

## 5. Verdict

- **Option retenue** : O2, 2 modifications et 1 contrôle, sans rien verser pour les 3 règles déjà appliquées.

**M1 — fermer la chaîne du coût de l'inaction.** Elle touche `PR/references/pipeline.md` ligne 178, passée par une note datée au produit de prospection (sa règle de la ligne 73), et `SK/digit-ai-propale/references/entrants-chiffrage.md` ligne 20.

Texte à ajouter sous la ligne 178 du pipeline, après la question existante : « Puis 3 questions, notées dans les mots du prospect. Ce que ce sujet leur coûte aujourd'hui. Ce qui arrive si rien ne change d'ici 12 mois. Qui d'autre doit être convaincu, et ce que cette personne craint. »

Ligne à ajouter à la liste de qualification de `entrants-chiffrage.md`, sous la ligne 20 : « Coût de l'inaction, dans les mots du client, ou la mention « non donné au RDV » ».

Contrôle exécuté : une règle de plus au `scripts/self-test.mjs` de `digit-ai-propale`, sur le modèle de C1 et C2 (sortie JSON, exit 0 PASS, 1 FAIL, 2 SKIP). Le script porte déjà C1 à C4 : elle prend le numéro libre suivant, C5. Cas rouge : une copie de `entrants-chiffrage.md` sans la ligne ; C5 doit rendre FAIL. Cas vert : le fichier réel après modification ; C5 doit rendre PASS. Le fichier réel est rouge aujourd'hui : « inaction » y compte 0 occurrence (mesuré le 28/12/2026). C5 prouve que la chaîne est câblée entre la revue et les entrants. Elle ne prouve ni que le rendez-vous pose la question ni que les affaires se signent mieux.

**M2 — traiter « on verra plus tard » et lever la contradiction.** Elle touche `SK/digit-ai-propale-review/references/objections.md`.

Ligne 11 à ajouter à la table, dans ses 3 colonnes :

- Objection : « On va y réfléchir, on verra plus tard ». Aucune objection n'est dite, la décision glisse.
- Cadre de réponse : chiffrer ce que coûte d'attendre un trimestre, avec le coût de l'inaction dit par le client. Ce cadre reprend celui de l'objection « pas de budget ce trimestre » (ligne 18 du même fichier) ; ce que M2 ajoute de neuf est le marqueur d'une décision qui glisse sans objection dite. Réduire le risque d'un mauvais choix par un lot L0 (premier lot court, à engagement réduit), un critère de sortie entre lots et des exclusions nommées. Ni pression ni remise.
- Marqueur de deal : désaccord interne, sponsor sans relais, échéance floue.

Ligne 23, à compléter : « L'annexe « Objections anticipées » des gabarits A et B n'est admise que si les 2 ou 3 objections probables du deal sont aussi traitées dans le corps. »

Contrôle : par jugement, pas par script, et dit comme tel. Rejouer la revue sur 2 propales archivées. La rouge traite ses objections dans une annexe seule ; la verte les traite dans le corps. Avant M2, D6 ne les distingue pas ; après, la note D6 de la rouge doit baisser d'au moins un point, et la ligne 11 doit apparaître dans la liste des objections probables d'un deal à sponsor isolé.

**M3 — mesurer avant de verser.** Ne rien ajouter aux skills au sujet de la part de parole. Compter les mots par locuteur sur 3 transcripts de rendez-vous passés, que vous avez et que cette étude n'a pas lus. Si le vendeur dépasse 65 % dans 2 des 3, ajouter à la ligne 178 du pipeline : « Le prospect parle au moins la moitié du temps de cette phase. » Sinon, R4 est close.

- **Coût** : complexité simple · durée court. Quelques lignes de texte, un contrôle de 20 lignes de code, une relecture de 2 propales. Dette : C5 est à maintenir si la liste d'entrants change.
- **Candidature(s) émise(s)** : aucune écrite par moi, qui n'écris pas au registre. À inscrire par l'orchestrateur, score proposé : gain 3, preuve 3, effort 2. Objet : « Fermer la chaîne du coût de l'inaction entre le rendez-vous, la propale et la revue (M1), traiter « on verra plus tard » et lever la contradiction sur l'annexe d'objections (M2) ». La preuve vaut 3 : le défaut de chaîne est lu dans 3 fichiers, l'effet sur les affaires n'est pas mesuré.
- **Plan de revue** : 2027-02-28, ou aux 3 prochains rendez-vous, le premier des 2. Critères écrits d'avance : sur les 3 propales qui suivent, au moins 2 citent un coût de l'inaction dans les mots du client ; au moins 1 rendez-vous a posé les 3 questions de M1 ; la mesure de M3 est faite. Sinon, M1 est reformulée, jamais abandonnée sans motif.
- **Test du lecteur** : non joué. L'agent rédacteur n'a pas d'outil pour lancer un relecteur qui n'a pas écrit l'étude. La session qui reçoit ce fichier le joue avant la remise, avec `node scripts\relecture-intention.mjs --preparer lecteur --demande <vos mots> --livrable <ce fichier> --type etude`. L'écart est déclaré, il n'est pas comblé.

### Ce qui reste à vous

1. Décider M1 et M2 : le texte est prêt, et la ligne du pipeline passe par le produit de prospection, qui se réserve ses évolutions.
2. Fournir 3 transcripts de rendez-vous passés pour M3, ou dire qu'il n'en existe pas.
3. Rien de plus sur l'écoute : vous l'avez décidée le 28/12, réponse « 347b », et la section « Mise à jour après l'écoute » en rend le résultat.
4. Confirmer ou corriger les motifs de refus du persona du dirigeant de PME, aujourd'hui sans source.

L'écoute ne change pas la conclusion. Aucune des 2 règles manquantes ne porte sur le prix, la preuve sociale ou le suivi, les 3 cas qui auraient rouvert l'audit. M1, M2 et M3 ne bougent pas.

## Mise à jour après l'écoute (décision D-347 (b), 28/12/2026)

Vous avez autorisé l'écoute le 28/12, réponse « 347b ». La vidéo a été téléchargée une fois, transcrite sur le poste, puis supprimée ; elle dure 66 secondes. Les sections 0 à 5 restent écrites sur les 5 règles de la légende. Cette section dit ce que l'écoute ajoute.

La vidéo énonce 7 règles, dans cet ordre. Les 5 de la légende y sont, sous d'autres mots :

| Règle dite dans la vidéo | Règle de cette étude |
|---|---|
| 1. « C'est l'émotion qui déclenche l'achat », la logique justifie après | R1 |
| 2. « Vends la transformation et pas le produit » | R3 |
| 3. « Écoute plus que tu ne parles » | R4 |
| 4. « Fais de ton client le héros du parcours » | neuve, notée R6 |
| 5. « Adopte une posture d'autorité », sans « je pense, je crois, je vais essayer » | neuve, notée R7 |
| 6. « Mets en avant la douleur avant de vendre le rêve » | R2 |
| 7. « Traite les objections avant même qu'elles arrivent » | R5 |

La vidéo ne cite aucune mesure pour ces 7 règles. Elle dit que les gens fuient un problème plus volontiers qu'ils ne visent un objectif : c'est selon l'auteur.

**R6, le client héros.** Le parcours l'applique déjà à l'écrit. La règle dure 3 du skill de propale fait du persona le sujet de chaque promesse (`SK/digit-ai-propale/SKILL.md`, lignes 126-129), et le corpus de communication porte « Centrer sur l'autre » pour le face-à-face (`SK/digit-ai-communication/references/corpus-patterns.md`, ligne 29). L'étude du récit de marque du même jour propose en plus une ligne StoryBrand, où le client est le héros et la marque son guide. Rien à verser ici.

**R7, la posture d'autorité.** Aucun des 4 skills n'interdit les formules d'hésitation : les termes « je pense », « je crois », « je vais essayer » et « hésitation » rendent 0 fichier dans `digit-ai-propale`, `digit-ai-propale-review`, `digit-ai-communication` et `digit-ai-prospection`. Le corpus porte « Ancrage de crédibilité : poser son autorité tôt, sans surjouer » (`corpus-patterns.md`, ligne 26), qui vise la crédibilité et non la formulation. Le skill de prospection demande l'inverse sur un point : « chiffrer l'incertitude plutôt que l'éluder » (`PR/SKILL.md`, ligne 34). Les 2 ne se contredisent pas : dire un chiffre incertain avec sa marge n'est pas hésiter. Je ne propose aucune modification : aucune mesure n'est citée, et aucune propale refusée pour une formule d'hésitation n'est connue.

Ce que l'écoute change : l'audit couvre 7 règles sur 7, dont 4 déjà appliquées, 2 partielles et 1 sans consigne écrite, R7. La recommandation O2 et les modifications M1, M2 et M3 restent telles quelles.

## Limites et hypothèses non résolues

- Les 2 règles entendues le 28/12 sont auditées par une recherche de termes dans les 4 skills, sans mesure publiée cherchée : elles restent des usages de métier.
- Aucun transcript réel n'est lu : la part de parole de Digit-AI est inconnue, et le seuil de 65 % vient d'un échantillon d'éditeur dont les secteurs ne sont pas donnés.
- [2], [3], [4], [5], [8] et [9] sont relayés : un chiffre d'un article n'est pas un chiffre vérifié à l'étude d'origine.
- La page publique de Digit-AI n'est pas auditée : R3 est lu dans les skills et les fiches d'offre, pas sur le site.
- Les effets de M1 et de M2 sur les signatures ne sont pas mesurables d'ici : Digit-AI n'a pas d'historique d'issues d'affaires lu par cette étude.

## Interdits (l'oracle les tient)

Aucun critère subjectif ; aucune option hors du jeu fermé ; aucune ligne de non-recouvrement sans citation ; aucune source non datée ; O0 réfutée en section 4.

## 0. Synthèse d'ouverture

Une décision vous attend, D-288 : la règle des pages HTML qui exige une phrase « Ce chapitre contient » est née de votre demande du 08/09, et une relectrice du produit de communication la juge maintenant inutile. Hors cette décision, la file des retours et des sujets que la session pouvait traiter est vide, mesurée par son script à 00:23 le 15/12. Les 12 lots arrivés au sas après midi ont donné 12 sujets, et la session en a ouvert 2 sur des défauts du pilot trouvés en chemin. 13 sont corrigés sur une recette rejouée par la session et publiés dans le pilot et 2 forges ; le dernier est la décision. La revue de la fiche ChatGPT de la forge SEO, votre action A1 du soir, est faite et publiée : la recette de cette forge ne rougira pas le 22/12.

Livré : [Synthèse du mandat Retours et TODOs du 14-12 au 15-12](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2014-12%20au%2015-12%20-%2020261215a.md) (C:\dev\digit-ai-factory\output\04-plans\Digit-AI - Synthese Mandat - Retours et TODOs du 14-12 au 15-12 - 20261215a.md)

## 1. En-tête d'identification

- **Quoi** : synthèse des actions A1 du 14/12/2026 au soir, la revue de la fiche ChatGPT puis le traitement des lots arrivés au sas.
- **Sur quoi** : le pilot `digit-ai-factory`, `digit-ai-forge-seo-geo`, `digit-ai-forge-agents` et `digit-ai-forge-audit`.
- **Quand** : du 14/12/2026 à 18:25 au 15/12/2026 à 00:23, heures relevées par `date`.
- **Qui** : Claude Opus 5.5, session pilote ; 3 agents `campagne` (Sonnet 5.5) et 1 agent `constructeur` (Opus 5.5). Escalade de modèle : le `constructeur` de la forge d'audit, pour 3 sujets sur le même gabarit dont un correctif de 265 lignes écrit par un produit, à relire avant de l'appliquer.
- **Intention** : vider la file que la session peut traiter, publier ce qui est vert, et ne poser au porteur que ce qui lui revient.
- **Test rétro** : `etat-file.mjs` rend exit 0, et chaque clôture cite la recette rejouée par la session.

## 2. Verdict

File vide : `etat-file.mjs` rend « reste 0 » à 00:23 le 15/12 (exit 0) : 0 au sas d'arrivée, 0 dans la boîte, 0 travail de la session, 0 candidat sans ressort. Sujets TF-3201 et TF-3208 à TF-3221, 15 suivis : 14 corrigés, 1 posé au porteur (D-288), 0 écarté.

## 3. Décisions attendues

Bloquants :

- TF-3221, l'assouplissement de la phrase d'annonce des chapitres : bloqué jusqu'à votre réponse à D-288 ; sans réponse, rien ne change et la relectrice garde 13 avertissements par guide.

> **D-288 — Le chapeau ou la description du sommaire peut-il remplacer la phrase « Ce chapitre contient » qu'exige L30 ? (TF-3221)**
>
> - **De quoi s'agit-il** : la règle des pages HTML qui fait dire à chaque chapitre ce qu'il contient (L30 (la règle d'annonce des chapitres), socle `digit-ai-page-html` de la forge des agents) ; elle exige en tête de chapitre une phrase d'au moins 40 caractères.
> - **Le problème** : le 08/09, vous avez demandé « explique chaque chapitre, avec ce qu'il contient ou décrit », et la règle en est née. Le 14/12, une relectrice du produit de communication juge sans apport les 13 phrases d'un guide, à côté du sommaire et du lexique. Garder la règle protège le lecteur entré par le sommaire ; l'assouplir retire une répétition.
> - **Pourquoi vous** : c'est un arbitrage entre votre demande du 08/09 et le jugement d'une relectrice ; la réponse vaut pour toutes les pages HTML de l'écosystème.
> - **Recommandation : (a)** — une description au sommaire ou un chapeau qui nomme le contenu répond déjà à ce lecteur, sans répéter. Source consultée : [lot du produit de communication du 14/12, RA-244](input/00-retours/digit-ai-marketing%20-%20RETOURS%20-%2020261214f.md) et la section L30 de `references/lisibilite.md` du socle.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Le chapeau ou la description du sommaire suffit | la règle accepte un chapitre décrit au sommaire, ou dont le chapeau nomme le contenu ; elle n'exige plus la phrase en plus | simple × faible | Possible, par une version du skill qui resserre |
| (b) L'exigence reste, la formulation devient libre | la phrase reste exigée dans chaque chapitre, mais le gabarit ne propose plus « Ce chapitre contient » | simple × faible | Possible |
| (c) Rien ne change | les pages gardent la phrase, ou vivent avec l'avertissement que la relectrice juge injustifié | aucun | Sans objet |

> **Sans réponse** : (c), rien ne change.

## 4. Traité

Chaque sujet est trié sous R-58, la règle qui ne laisse au porteur que dépense, publication, irréversible, doctrine, arbitrage et produit.

- **TF-3201, revue de la fiche ChatGPT** : les 5 pages d'OpenAI relues à leur adresse. L'annonce porte une mise à jour du 07/12, et l'aide, mise à jour vers le 12/12, ne dit plus qu'un commerce local ne peut pas créer sa fiche. La France n'est toujours pas nommée : aucun contrôle ni nœud de grille ne s'ouvre. Prochaine revue le 14/01/2027. Recette de la forge 492/492, `digit-ai-forge-seo-geo` `adddd0a`.
- **Lots accueillis et ingérés** : 12 lots de 5 produits, dont 2 arrivés à 21:05 et 22:46 pendant le travail des agents, plus un doublon d'un lot déjà ingéré, mis de côté. Avant ingestion, les noms de 2 dossiers clients et de 3 correspondants ont été remplacés par leur rôle dans les 5 lots de Produit-12.
- **TF-3215, ouvert par la session** : 2 lots sortaient du sas à moitié pseudonymisés, parce que 2 clés de la table des produits portaient déjà un pseudonyme de client. L'ingestion avait ainsi créé Produit-93 pour un produit déjà nommé Produit-92. L'accueil pseudonymise désormais jusqu'à ce qu'une passe ne change plus rien : self-test 12/12, le cas neuf échouait avant. La table rattache les formes réelles au pseudonyme existant, et `oracle-confidentiel` passe.
- **TF-3208** : `reserver-decision.mjs` refuse sans rien écrire une question qu'`oracle-ecriture` refuserait, comme `douze jours`, au pilot comme chez un produit. Recette 156/156, les 5 cas neufs échouaient avant. EC-9 connaît désormais « semaines » et « années », absence trouvée par cette recette.
- **TF-3211** : la voie qui aboutit quand l'accès conditionnel d'un tenant refuse le code d'appareil d'`az` est consignée, et le hook de connexion la rappelle à tout `az login --use-device-code`. Recette 116/116, l'ancien hook échoue sur 2 cas.
- **TF-3209 et TF-3210, `digit-ai-forge-agents`, corrigés par un agent** : un oracle neuf juge les gabarits Azure Pipelines, et refuse le gabarit qui ne déclare pas les paramètres qu'il reçoit ; le cas réel sort FAIL sur 3 constats, le remède PASS. `oracle-terraform` rejoue en conteneur la validation que le poste ne peut pas jouer. Recette de `quality-oracles` 1023 contrôles verts, 1011 au départ.
- **TF-3212 à TF-3214, `digit-ai-forge-audit`, corrigés par un agent** : une balise affichée en clair se refuse au rendu et dans les données. Le périmètre se rend en puces et la note Design Authority en HTML inline, à partir du correctif du produit relu partie par partie. Un texte rédigé trop long ou une phrase de plus de 30 mots bloque le rapport. Recette CI 17/17 vert, tests neufs 19/19, et 0/3 sur la version de départ.
- **TF-3217 à TF-3220, `digit-ai-forge-agents`, corrigés par 2 agents** : 4 défauts de pages vus par le porteur ou une relectrice, et par aucun oracle. Une page à 4 tableaux ou plus bridée en largeur échoue désormais à L26, la règle de largeur des pages de données. Un lien sans infobulle, une suite de 4 codes en prose et un lien qui fait changer d'onglet alors que sa cible existe dans l'onglet courant donnent un avertissement, avec leur remède. Les fixtures du fait sortent sans constat avec l'oracle de départ, avec constat après. Recette du socle 1308/1308, 1223 au départ.
- **TF-3216, ouvert par la session** : le hook de fin de tour jugeait un gabarit à marqueurs comme une page servie et exigeait sa critique, qui échouait sur la palette injectée au rendu. Recette 86/86, l'ancien hook classe le gabarit en page servie.
- **Publication** : pilot jusqu'au commit qui publie cette synthèse, `digit-ai-forge-seo-geo` `adddd0a`, `digit-ai-forge-agents` `39c82ce`, `digit-ai-forge-audit` `abd6e97` ; `git rev-list @{u}..HEAD` à 0 dans les 4 ; skills propagés par `bootstrap.mjs --pull`.

Relecture d'intention : sert (RI-20261214-09, aucun écart), jouée avant les 2 derniers lots, qui suivent la même procédure.

## 5. Non traité

Mesuré sur : sortie de `etat-file.mjs` à 00:23 le 15/12, reste 0, périmètre le sas d'arrivée, la boîte, le travail de la session et les candidats sans ressort.

- TF-3221 — motif : dependance_bloc_3, D-288.
- Les sujets en attente déclarée ne comptent pas dans la file : 45 attendent un produit, 24 une échéance, 16 une décision humaine, 15 un produit absent du poste, 10 un geste humain, 7 un autre sujet ou un autre poste — motif : decision, leur attente se relit au registre.
- Le lot 20261214a de Produit-92 garde le nom de fichier « Produit-93 » sous lequel il a été ingéré — motif : hors_mandat, renommé, il perdrait son rattachement au registre.
- Le blocage d'un fournisseur Terraform par la stratégie du poste n'a pas pu être reproduit ici — motif : non_mesurable, le fournisseur se valide sur ce poste ; le cas du module non installé est testé sur du réel.
- Pistes relevées par les agents et non inscrites : le vérificateur du kit autonome d'audit et les consignes de conduite ne portent pas encore les 2 règles neuves, l'analyseur YAML tolère une tabulation dans une collection, et 4 pages du pilot portent des liens sans infobulle — motif : hors_mandat, signalés par un avertissement, aucun livrable refusé.
- La recette entière du pilot n'a pas été jouée — motif : borne_atteinte, près de 2 heures ; les recettes des 5 fichiers touchés l'ont été.

## 6. Écarts à la lettre

- La consigne de TF-3212 demandait de refuser tout `&lt;` suivi d'un nom de balise → la porte laisse passer une ouvrante nue comme `&lt;b&gt;` → le lot du produit en compte 2 légitimes, et un audit cite des éléments comme objet d'un constat.
- Le correctif du produit montait le gabarit en 1.1.0 → l'agent livre 1.1.1 → le 1.1.0 local du produit porte une autre empreinte.
- Les consignes de TF-3218 et TF-3220 demandaient une règle → les agents livrent des avertissements → L41 aurait rendu rouges 81 pages sur 1 030 du parc d'un coup, et L42 infère l'onglet porteur d'une ligne.
- Le retour de TF-3220 citait un lien du 4e onglet d'un guide vers une fiche du 1er → il n'est pas accusé → le 4e onglet n'a pas de fiche de même numéro, donc ce lien vise une cible qui n'existe qu'ailleurs.

## 7. Risques

- **Gabarit d'audit au rendu du produit** : Produit-92 a rendu son indice c avec son propre correctif. Signal : son prochain rapport sort avec la version 1.1.0 du gabarit. Parade : il re-rend avec la version 1.1.1 de la forge, que son prochain `bootstrap --pull` lui apporte.

## 8. Prochaines actions

Ordre : A2 seule, parce qu'elle n'attend que votre réponse.

| Sélecteur | Action | Statut | Identifiant | Acteur | Motif de non-exécution | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A2 | Appliquer votre réponse à D-288 dans la règle des chapitres | à lancer | TF-3221 | auto_ia | dependance_bloc_3 | réponse « 288a », « 288b » ou « 288c » | si rien n'est fait : la relectrice garde 13 avertissements par guide |

## 9. Traces

- Registre : `todo/TODO.jsonl` (TF-3201, TF-3208 à TF-3221) ; décision : `decisions/REGISTRE.jsonl` (D-288) ; relectures d'intention : `todo/relectures-intention.jsonl` (RI-20261214-08 et RI-20261214-09).
- Lots : `input/00-retours/` (12 lots du 12 au 14/12).
- Table des pseudonymes de produits : canal confidentiel hors dépôt, 3 rattachements du 14/12.
- Consignes des agents : `agent-v5-agents`, `agent-v5-audit`, `agent-v6-page` et `agent-v7-onglets`, chacune dans son `consigne.md` sous le dossier temporaire du poste.

Réponse recommandée : 288a

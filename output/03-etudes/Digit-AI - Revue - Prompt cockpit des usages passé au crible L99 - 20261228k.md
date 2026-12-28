---
role: revue L99 du prompt « étude d'opportunité d'un cockpit de suivi des usages des produits », en 8 chapitres, avec le prompt réécrit et son contrat de sortie
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Prompt « cockpit des usages » passé au crible L99 — 20261228k

Écrite pour le porteur de la Factory, qui a demandé le 28/12/2026 : « Améliore le prompt ». Le prompt soumis demande de lancer une étude d'opportunité sur un cockpit qui suivrait les usages des produits construits avec la Factory.

La revue suit les 8 couches de la méthode L99. Le chapitre 8 porte ce qui vous sert : le score, le prompt réécrit, ce qu'il change à votre texte, et l'action qui lance l'étude.

## Chapitre 1 — OODA : ce que le prompt demande, et sa note de départ

Votre prompt dit bien ce que le cockpit doit montrer, et presque rien de l'étude qui doit en juger. Il obtient 27 points sur 100. Le cockpit y est décrit par 4 puces ; l'étude tient en 6 mots, « Lance une étude d'opportunités sur ».

**Observe.** Le prompt porte une commande, « Lance une étude d'opportunités sur la construction d'un cockpit », et son but : « suivre les usages des produits sur lesquels je travaille avec la Factory ». Il liste 4 éléments attendus. Une interface : « une interface web avec la liste des produits et des dashboards sur leurs usages ». Une connaissance par produit, en 9 membres dont un répété : « ce qui est utilisé, qui se connecte, pour faire quoi, ce qui tourne dans l'application, ce qui fonctionne, ce qui ne fonctionne pas, ce qui est utilisé, ce qui ne l'est pas, comment c'est utilisé ». Les « améliorations, corrections, optimisations identifiées par le produit lui-même et/ou la Factory ». Les « futures fonctionnalités à implémenter et / ou en cours d'implémentation ». Il ouvre ensuite le périmètre, « tout ce qui pourrait être pertinent », nomme les lecteurs du cockpit, « le ou les créateurs des produits et utilisateurs de la Factory », et ajoute un sens de retour : des corrections « pour la Factory elle-même en fonction des usages et retours produits ».

Contraintes de forme du prompt soumis : aucune contrainte de forme sur le livrable. « Une interface web avec la liste des produits et des dashboards » décrit le cockpit étudié, pas l'étude.

**Orient.** Vous voulez un poste de pilotage du parc : voir d'un coup d'œil ce qui sert, ce qui casse, ce qui est prévu, et ce que les produits apprennent à la Factory. La demande arrive le jour où le pilot a posé un format commun de relevé d'usage, `gabarits/RELEVE-USAGE.md` (décision D-341 (a) du 28/12/2026, sujet TF-3505 du registre des travaux). Le cockpit est la vitrine de ce que ce relevé mesure ; le prompt ne le sait pas.

**Decide.** 3 façons de répondre se présentent. Écrire l'étude au gabarit du pilot, en partant de ce que les produits mesurent déjà. Écrire d'abord une maquette du cockpit, puis chercher les données. Étendre l'étude du matin sur l'usage en service, sans étude neuve.

**Act.** Je retiens la première. Une maquette dessinée avant l'inventaire des données montrerait des écrans que rien ne remplit : l'étude du matin compte 1 produit sur 40 qui tient un relevé d'usage (étude 20261228b, section « La réponse et sa recommandation »). L'étude du matin, elle, porte sur la mesure, pas sur sa lecture d'ensemble : le cockpit est un sujet distinct, qui en dépend.

**Étalon.** Le prompt idéal pour cette intention nomme l'étude et son gabarit, ferme la liste des éléments à instruire, fait remesurer ce qui existe avant d'écrire, fait dire pour chaque élément quelle source le nourrit et chez combien de produits, borne la question des personnes, interdit de construire et d'écrire chez les produits, et finit sur des options comparables.

Le tableau note votre prompt sur les 6 dimensions de la méthode. Chaque ligne donne les points obtenus sur les points possibles, puis la raison ; les lignes suivent l'ordre de la rubrique.

| Dimension | Note | Raison |
|---|---|---|
| Clarté de l'intention | 12 / 20 | le cockpit se comprend ; « étude d'opportunités sur la construction » laisse ouvert si l'on étudie ou si l'on construit |
| Spécification | 5 / 20 | aucun format, lecteur, lieu ni nom pour l'étude ; seul le contenu du cockpit est décrit |
| Garde-fous et contraintes | 1 / 15 | aucun interdit : ni sur l'écriture chez les produits, ni sur les personnes, ni sur l'hébergement |
| Ancrage, contexte | 3 / 15 | « la Factory » est nommée ; aucune étude voisine, aucun registre, aucun format de relevé |
| Vérifiabilité de la sortie | 2 / 15 | la liste des éléments peut se cocher ; rien ne dit quand l'étude est bonne |
| Robustesse | 4 / 15 | « tout ce qui pourrait être pertinent » et « … » laissent l'exécutant fixer le périmètre |

Total : 27 sur 100. Aucun défaut bloquant : le plafond de 40 ne joue pas.

## Chapitre 2 — Chainlogic : pas de chaîne, 3 collisions

Le prompt ne porte pas de chaîne logique interne : il liste. Ses consignes se heurtent pourtant à 3 endroits, et chacune change l'étude.

- **Étudier ou construire.** « Lance une étude » et « la construction d'un cockpit » tiennent dans la même phrase. Un exécutant zélé rend une maquette, voire une page.
- **« Qui se connecte » contre le format commun.** Le relevé d'usage posé ce matin « ne contient ni le texte d'une sortie, ni le nom d'un utilisateur, ni une adresse » (`gabarits/RELEVE-USAGE.md`, ligne 7). Le prompt demande le contraire sans le savoir.
- **« Identifiées par le produit lui-même » contre la lecture seule.** Un produit n'identifie rien tant qu'aucune session n'y tourne. Ce que le cockpit peut lire, ce sont ses lots de retours déjà écrits.

## Chapitre 3 — Blindspots : l'inventaire des défauts

Le prompt a 9 défauts majeurs et 3 mineurs, aucun bloquant. Les 2 plus lourds tiennent à ce qu'il ignore : les données d'usage n'existent presque pas, et 4 études ont déjà traité des morceaux du sujet.

Le tableau est l'inventaire de référence de la revue. Une ligne vaut un défaut ; les majeurs viennent d'abord, dans l'ordre où ils pèsent sur l'étude. Le numéro sert de renvoi dans les chapitres suivants, sous la forme « défaut 3 ». Pour lire le tableau : la colonne « Sévérité » dit si le défaut dégrade l'étude ou reste marginal, et la colonne « Citation ou fait » porte la preuve, vos mots entre guillemets ou une mesure du pilot.

| N° | Sévérité | Défaut | Citation ou fait |
|---|---|---|---|
| 1 | majeur | Les données d'usage sont supposées exister | 1 produit sur 40 tient un relevé (étude 20261228b, ligne 22) |
| 2 | majeur | L'existant est ignoré : 4 études voisines, un sujet en cours, un format posé le jour même | études des 18/08, 22/08, 18/10 et 28/12/2026 sous `output/03-etudes/` ; TF-3505 « en cours » |
| 3 | majeur | Le livrable n'est pas défini : ni gabarit, ni lieu, ni nom, ni lecteur | « Lance une étude d'opportunités » |
| 4 | majeur | Étude ou construction : la frontière n'est pas dite | « sur la construction d'un cockpit » |
| 5 | majeur | « Qui se connecte » touche des personnes, sans borne | conflit avec `gabarits/RELEVE-USAGE.md`, ligne 7 ; dépôt du pilot public |
| 6 | majeur | Le périmètre des produits n'a pas de liste | « produits sur lesquels je travaille » ; l'ouverture de session relève 97 dépôts, l'étude du matin 40 produits |
| 7 | majeur | Le périmètre du contenu est ouvert sans règle | « tout ce qui pourrait être pertinent », et 2 listes finies par « … » |
| 8 | majeur | Aucun garde-fou : écriture chez les produits, hébergement, dépense | aucune phrase du prompt |
| 9 | majeur | Rien ne dit quand l'étude est bonne | aucun critère, aucun contrôle nommé |
| 10 | mineur | Les lecteurs du cockpit sont pluriels sans que leurs droits soient distingués | « le ou les créateurs des produits et utilisateurs de la Factory » |
| 11 | mineur | Le retour vers la Factory est au conditionnel : exigé ou optionnel ? | « Pourrait y venir aussi » |
| 12 | mineur | Un membre répété, 2 fautes de frappe | « ce qui est utilisé » 2 fois ; « correcctions » |

3 mots vagues de votre demande sont des ambiguïtés que le chapitre 8 traite : « usages », « ce qui fonctionne », « pertinent ».

## Chapitre 4 — Factcheck : ce que le prompt tient pour vrai

Le prompt n'affirme aucun fait daté ni chiffré. Il en suppose 2, et le pilot contredit le premier.

- « suivre les usages des produits » suppose que les produits relèvent leur usage. Faux pour 39 produits sur 40, d'après l'étude 20261228b, chiffre repris et non recompté ici. Remonté au chapitre 3, défaut 1.
- « identifiées par le produit lui-même et/ou la Factory » suppose un lieu où ces constats vivent. Vrai : les lots de retours (`input/00-retours/` au pilot) et le registre `todo/TODO.jsonl`, avec sa page `todo/TODO.html`.

Prémisse d'accès : le prompt ne désigne aucune ressource distante. Les fichiers du pilot que le prompt réécrit nomme ont été relevés le 28/12/2026 à 14:00 depuis la session, tous présents. Les dépôts des produits sont lisibles du poste et fermés à l'écriture : l'ouverture de session relève « 97 dépôt(s) relevé(s) — aucun mandat déclaré ».

## Chapitre 5 — Premortem : 5 façons dont l'étude décevrait

L'étude a été écrite sur votre prompt tel quel, et elle a déçu. Voici les 5 causes les plus probables, de la plus à la moins probable ; chacune part d'un défaut du chapitre 3.

1. **Un cockpit dessiné sur des données qui n'existent pas** (défaut 1). L'étude décrit 8 tableaux de bord par produit ; 39 produits sur 40 n'ont rien à y mettre. Parade : une matrice qui dit, par élément, la source et le nombre de produits qui la portent.
2. **Une étude qui refait celle du matin** (défaut 2). Elle recommande un format de relevé d'usage, déjà décidé et posé. Parade : lecture obligatoire des 4 études voisines et de l'état de TF-3505 avant d'écrire.
3. **Une maquette à la place d'une décision** (défaut 4). L'exécutant rend une page HTML de démonstration aux chiffres inventés. Parade : interdire la construction et la maquette, exiger des options comparées.
4. **« Qui se connecte » traité comme une colonne de plus** (défaut 5). L'étude propose d'afficher des noms, sans dire où la donnée vit ni qui la voit. Parade : comparer 3 niveaux d'affichage et laisser le choix au porteur.
5. **Un inventaire à la Prévert** (défaut 7). « Tout ce qui pourrait être pertinent » donne 40 indicateurs sans usage. Parade : une proposition n'entre que si elle nomme la décision servie, son lecteur et sa source.

## Chapitre 6 — Wargame : 3 lecteurs attaquent la réécriture

La réécriture tient mieux que l'original, mais 3 lecteurs y trouvent encore prise. Leurs objections ont été intégrées au prompt réécrit avant sa relecture aveugle.

**L'utilisateur exigeant.** « Je veux savoir par quoi commencer lundi. » Une étude qui compare des options sans dire ce que chacune montre au premier jour ne répond pas. Le prompt réécrit exige, par option, l'affichage au premier jour avec les seules données existantes.

**L'expert du domaine.** Un praticien de la mesure d'usage relève 2 approximations. « Ce qui fonctionne » mélange la santé technique et le service rendu : le prompt réécrit fait nommer la preuve retenue. « Qui se connecte » relève des données personnelles dès qu'un produit a des utilisateurs tiers : le prompt réécrit fait dire ce que le produit doit déclarer à ses utilisateurs.

**Le contradicteur.** Un exécutant paresseux coche les éléments en écrivant « à instruire » dans chaque case. Le contrat de sortie refuse une cellule vide et exige, pour chaque « aucune source », ce qui a été cherché.

**Lentille robustesse.** Le prompt réécrit est une consigne d'agent : la lentille s'applique. Les fichiers des produits peuvent porter des consignes ; le prompt les déclare données. La lecture de 40 dépôts peut saturer le contexte d'une session ; le prompt n'impose pas de tout lire en un seul fil, et la session du pilot dispose de ses agents de lecture.

## Chapitre 7 — Deepthink

Prompt à usage unique : les effets d'échelle ne sont pas pertinents, la couche n'est pas déclenchée.

## Chapitre 8 — Synthèse : la note mesurée, le prompt réécrit et ce qu'il change à votre texte

Le prompt passe de 27 à 86,5 sur 100, note mesurée par 2 relecteurs qui n'ont vu ni cette revue ni son auteur. La version que vous recevez porte en plus 3 retouches faites après la dernière relecture : elles ferment les 3 défauts majeurs encore ouverts, et aucun relecteur ne les a rejugées.

Le mode boucle a été ouvert d'office : le prompt réécrit lance une étude écrite par une session, cas prévu par la méthode.

Le tableau suit les 3 passes de la boucle, une ligne par passe. La note est la moyenne des 2 relecteurs ; « majeurs retenus » compte les défauts majeurs qui ont tenu à un recompte par commande ; la dernière colonne dit ce que les relecteurs de la passe ont préféré quand ils lisaient 2 versions sans étiquette.

| Passe | Mots | Notes des 2 relecteurs | Note | Bloquants | Majeurs retenus | Préférence à l'aveugle |
|---|---|---|---|---|---|---|
| 1 | 1 276 | 79 et 76 | 77,5 | 0 | 8 | sans objet |
| 2 | 1 755 | 77 et 85 | 81 | 0 | 5 | la version corrigée, 2 voix sur 2 |
| 3 | 1 953 | 86 et 87 | 86,5 | 0 | 3 | la version corrigée, 2 voix sur 2 |

Aucun défaut n'a été écarté au recompte : les 16 défauts majeurs rendus par les relecteurs tenaient tous. Les 2 vérificateurs de clôture ont relevé 7 défauts créés par les corrections, dont 3 majeurs à la passe 2 ; 5 ont été corrigés avant la relecture suivante, 2 mineurs sont laissés.

**Raison de l'arrêt : la borne de 3 passes.** L'arrêt idéal, aucun défaut majeur, n'est pas atteint. Les 3 majeurs ouverts à la passe 3 sont nommés ici, avec la retouche qui les vise dans la version livrée :

- la règle « en service » acceptait une simple exécution de tests comme preuve de service. Retouche : seul un relevé d'usage ou une exécution de déploiement, lue par le nom de son workflow, classe un produit en service ;
- la capture de la demande forçait une citation pour chacune des 4 pièces et tenait votre accord pour acquis sur les bornes du prompt. Retouche : une pièce se cite ou se marque « déduite », et les bornes sont des hypothèses que l'étude vous soumet en tête ;
- les sorties de commande recopiées dans l'étude auraient porté des noms réels de produits dans un dépôt public. Retouche : chaque nom est remplacé par son pseudonyme, aucun chemin absolu n'est recopié.

La version livrée fait 2 044 mots, 60 % de plus que la passe 1. L'ajout tient à votre message recopié mot pour mot, que le gabarit de l'étude exige, et aux règles que les relecteurs ont demandées.

**Diagnostic.** Votre prompt décrit bien le cockpit et pas l'étude. Il ignore que 39 produits sur 40 ne relèvent pas leur usage, et que 4 études ont déjà traité des morceaux du sujet. Sa force est sa liste d'éléments : elle est reprise entière, fermée et numérotée.

### Le prompt réécrit

Il est livré dans son propre fichier, prêt à coller : `output/04-plans/Digit-AI - Prompt - Cockpit des usages des produits - 20261228o.md`. Il reprend vos 15 éléments sous des identifiants fixes, de C1 à R1, et recopie votre message mot pour mot.

Il s'ouvre par une étape 0 qui remesure ce que cette revue a relevé le 28/12/2026 à 14:00 : les 4 études voisines, l'état du sujet TF-3505, le format de relevé, le nombre de produits qui relèvent leur usage. Un fait périmé à l'exécution est remplacé, pas recopié.

### Mots vagues de votre demande

3 mots de votre texte n'avaient pas de définition vérifiable ; chacun devient un fait que l'étude doit produire.

- « usages » → fait vérifiable : un relevé au format `gabarits/RELEVE-USAGE.md`, ou la mesure que l'étude nomme ;
- « ce qui fonctionne » → fait vérifiable : la preuve retenue parmi verdict d'oracle, exécution hébergée et erreur relevée en service ;
- « pertinent » → fait vérifiable : une proposition nomme la décision servie, son lecteur et sa source.

### Contrat de sortie

Le contrat tient en 10 points, tous dans le prompt réécrit sous le titre « Contrat de sortie ». Les 2 premiers nomment les oracles de forme : `oracles/oracle-etude-opportunite.mjs` pour le gabarit, `check_markdown.py` du socle `digit-ai-page-html` pour le Markdown, seul format que le prompt produit. Le nom du livrable suit R-4 *(règle du pilot : le projet ouvre le nom)* et R-25 *(le type, ici « Étude », est le premier mot du deuxième segment)*. Votre prompt ne posait aucune contrainte de forme sur l'étude : le contrat ne porte donc aucun point de forme tiré de votre texte.

### Protocole de tests du livrable

Le livrable est un document : ses contrôles sont un contrat chiffré et 2 oracles. Le prompt réécrit les embarque. La boucle est bornée à 3 passes sur les points 1 à 8, puis le test du lecteur, puis un seul rejeu ; au-delà, l'étude est remise avec la liste des points encore faux. Cette revue prescrit ce protocole, elle ne l'exécute pas.

### Changements tracés, défaut par défaut

Chaque ligne rattache un changement du prompt au défaut du chapitre 3 qu'il ferme. La dernière colonne dit si l'ajout reprend vos mots, « demandé », ou vient de la revue, « déduit ». Les « déduits » règlent tous la manière d'exécuter ; aucun n'ajoute un thème au cockpit.

| Changement | Défaut fermé | Origine |
|---|---|---|
| Liste fermée C1 à R1, 15 éléments | 7, 12 | demandé : vos 4 puces et vos 2 phrases finales |
| Élément P, propositions sous 3 conditions | 7 | demandé : « tout ce qui pourrait être pertinent » |
| Matrice de couverture, source et compte par élément | 1 | déduit |
| Étape 0 : 4 études voisines, état de TF-3505, format de relevé | 2 | déduit |
| Gabarit, nom, lieu, lecteur, écriture | 3 | déduit |
| « Tu ne construis pas le cockpit, tu ne dessines pas de maquette » | 4 | déduit |
| U3 : 3 niveaux d'affichage comparés, choix laissé au porteur | 5 | demandé : « qui se connecte » ; la comparaison est déduite |
| Règle de classement des produits, seuil de 60 jours, second poste | 6 | déduit |
| Garde-fous : lecture seule, pseudonymes, hébergement, dépense | 8 | déduit |
| Contrat de sortie en 10 points, boucle bornée | 9 | déduit |
| 3 lecteurs du cockpit et leurs droits | 10 | demandé : « le ou les créateurs des produits et utilisateurs de la Factory » |
| R1 exigé comme un élément | 11 | demandé : « Pourrait y venir aussi » |

### Écarts à la lettre

Le prompt réécrit s'écarte de votre texte à 8 endroits. Tous relèvent de la manière d'exécuter : aucun n'ajoute au cockpit un contenu que vous n'avez pas demandé, et aucune décision de contenu n'est donc ouverte. Le tableau se lit ligne par ligne ; lancer l'étude vaut validation de chacune, et vous pouvez en refuser une en la nommant.

| Vous avez écrit | Le prompt réécrit dit | Pourquoi |
|---|---|---|
| « Lance une étude d'opportunités sur la construction d'un cockpit » | une étude seule ; ni construction ni maquette | une maquette avant l'inventaire des données montrerait des écrans vides |
| « produits sur lesquels je travaille avec la Factory » | les produits du poste, classés par une règle ; ceux du second poste « non mesurés d'ici » | aucune liste unique n'existe ; le second poste n'est pas lisible depuis celui-ci |
| « qui se connecte » | 3 niveaux comparés : par personne, par rôle, par compte agrégé | le format commun de relevé exclut le nom d'un utilisateur ; le choix vous revient |
| « tout ce qui pourrait être pertinent » | des propositions marquées, admises si elles nomment décision, lecteur et source | sans règle, la liste n'a pas de fin |
| « Pourrait y venir aussi » | l'élément R1, exigé comme les autres | un conditionnel laisse l'exécutant l'omettre |
| « ce qui est utilisé », écrit 2 fois | une seule fois, U1 | répétition |
| « une interface web » | l'élément C1 ; les options comparent une page générée et une application hébergée | « web » ne dit pas si le cockpit est hébergé, et l'hébergement attend votre accord |
| rien sur l'état des produits | un seuil de 60 jours pour dire « à l'arrêt », comparé à 30 jours | il faut un dénominateur aux comptes ; l'étude vous soumet ce seuil comme hypothèse |

Le test du lecteur de l'étude sera joué par le Trio, c'est-à-dire Claude, Codex et Gemini sur vos abonnements : le gabarit le veut ainsi pour une étude.

### L'action qui lance l'étude

Aucune décision ne vous est posée. L'action A1 de la restitution lance l'étude avec le prompt réécrit, dans une session du pilot ; elle part sur votre réponse.

## Historique du document

Le tableau liste les versions de cette revue, une ligne par version, la plus récente en tête.

| Version | Date | Ce qui change |
|---|---|---|
| 20261228k | 28/12/2026 | première version : revue en 8 chapitres, boucle de 3 passes, prompt réécrit livré avec 3 retouches non relues à l'aveugle |

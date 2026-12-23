---
role: projet de référentiel ISTO 3.2, écrit sur la décision D-320 (a) du porteur du 23/12/2026 et corrigé après le challenge du Trio du même jour ; rien n'est appliqué
destinataire: humain
lecteur: porteur de la Factory Digit-AI, qui valide ce texte avant toute application
---

# ISTO 3.2 — projet de référentiel corrigé — 20261223b

Écrit pour le porteur de la Factory, sur sa réponse « 320a » du 23/12/2026 à la
[fiche du 22/12](<Digit-AI - Constat et precos - ISTO face a ses 3 objectifs - 20261222k.md>).
Ce projet complète `references/INTENTION.md`, version 3.1.1, par les 5 actions de la fiche. Ce sont : déclencher la
capture à la réception, rétablir la transposition en version légère, vérifier le fil dans les 2 sens, porter le fil aux
agents et aux exigences, mesurer le fil. Il corrige la version
[20261223a](<old/Digit-AI - Proposition - ISTO 3.2 projet de referentiel - 20261223a.md>). Rien n'est appliqué.

Le Trio (Claude, Codex et Gemini) a relu ce projet 3 fois. À chaque passage, ses 3 membres décideraient à votre place
« valider avec changements ». Leurs dernières demandes sont reprises ici, sans avoir été rejouées.

## Ce qui change pour vous

À chaque demande de travail, la session affichera 2 choses avant sa première écriture. La capture, en 5 lignes, dit ce
qu'elle a compris de votre demande : vos mots cités, le reste marqué « déduite ». Le fil est un tableau qui dit ce qui
sera produit et pourquoi. Avant la remise d'un livrable, code compris, un relecteur qui ne l'a pas écrit essaie l'usage,
puis suit ce fil dans les 2 sens. Une question qui n'écrit rien se traite comme aujourd'hui. Le tableau se lit de haut
en bas, dans l'ordre d'une demande.

| Moment | Ce qui se fait | Par qui |
|---|---|---|
| À la réception | la capture : 4 pièces, citées de vos mots ou marquées « déduite » | la session, qui l'affiche et l'enregistre |
| Avant de produire | le fil : pour chaque effet visé, le choix retenu et les éléments à produire | la session ; sur un travail à enjeu, vous l'accordez, sauf demande claire |
| Pendant | chaque agent reçoit sa ligne du fil, chaque exigence cite la sienne | la session |
| Avant remise | l'usage est essayé, puis le fil suivi dans les 2 sens | un relecteur qui n'a pas écrit le livrable |
| Après | vos retours révisent la capture et le fil ; la mesure dit si la méthode sert | la session et vous |

Exemple sur une correction de code. Vous écrivez : « le total est faux quand la liste est vide ». La capture cite cette
phrase, et le fil tient en 1 ligne :

| N° | Pièce servie | Stratégie : l'effet visé | Tactique : le choix, l'alternative écartée | Opérations : les éléments à produire |
|---|---|---|---|---|
| F1 | « le total est faux quand la liste est vide » | un total juste dans tous les cas | corriger le calcul à sa source ; écarté : masquer le cas à l'affichage | la modification, son essai |

Avant la remise, un agent relecteur essaie la correction, puis suit le fil : la modification tient-elle la ligne F1, et
rien d'autre n'a-t-il changé ?

Vos 3 objectifs, et ce qui les tient :

| Votre objectif du 22/12/2026 | Réponse de la 3.2 | Où |
|---|---|---|
| « analyser et comprendre les intentions de l'utilisateur lors de ses demandes » | la capture s'écrit, s'affiche et s'enregistre à la réception ; elle cite votre demande ; une lecture qui se discute vous est posée en question | section 1 |
| transposer en « une stratégie, une tactique et des opérations » | le fil : un tableau d'une page, une ligne par effet visé, enregistré avec la capture | section 3 |
| « s'assurer du fil de bout en bout dans les 2 sens » | un relecteur le suit de vos mots aux éléments livrés, puis en retour ; chaque agent reçoit sa ligne, chaque exigence cite la sienne | sections 3 et 4 |

Trois choses ne reviennent pas : l'obligation d'une cascade au format JSON, son contrôle à 20 règles dont 16 bloquaient,
et le test rétro joué par l'auteur. C'était le défaut de la version 2.1 : une chaîne écrite puis rejouée par son auteur,
que 1 produit sur 6 tenait. Aucun contrôle de la 3.2 ne refuse : ils rappellent, comptent et avertissent. 2 règles
font attendre votre accord : une capture entièrement déduite sur un travail à enjeu, et un ajout qui change le
périmètre.

Votre accord lance une campagne en 2 vagues. Elle touche le pilot, et un fichier de forge-conception. Elle n'écrit chez
aucun produit : un produit hérite à sa prochaine ouverture, après une version stable. Son coût est estimé à une journée
de session. Les 3 contrôles qui coûtent à chaque demande ont un seuil fixé d'avance ; sous ce seuil, la décision vous
revient. Le retour arrière annule les commits des 2 dépôts ; après une version stable, il passe par une version de
retour.

Le coût par demande se borne par la forme : 5 lignes de capture, un tableau d'une page, une passe de relecteur par
livrable courant. Ordre de grandeur, non mesuré : le pilot a remis de 105 à 173 restitutions par mois de septembre à
novembre. À une passe de 60 000 jetons chacune, 173 livrables feraient 10,4 millions de jetons par mois. Un livrable à
enjeu demande 4 passes : 3 pour le Trio, 1 pour le fil. Le coût réel se mesurera (cf. « Les limites du projet »).

## Les changements, phrase par phrase

Le tableau dit, section par section, ce que la 3.1.1 écrit et ce que la 3.2 écrit à la place. Il se lit dans l'ordre
du texte ; une section absente du tableau n'a pas changé. Le texte complet suit en fin de document.

| Où | Version 3.1.1 | Version 3.2 |
|---|---|---|
| En-tête | « Depuis la 3.1.0, la cascade en 4 niveaux n'en fait plus partie. » | ISTO porte de nouveau ses 4 niveaux : la capture est l'Intention, le fil porte la Stratégie, la Tactique et les Opérations |
| Les 3 objectifs | absents | vos mots du 22/12, cités |
| Section 1 | 4 pièces, sans moment ni trace | la capture s'écrit à la réception, cite la demande, s'affiche en 5 lignes et s'enregistre avec son heure ; entièrement déduite, elle s'annonce ; une suite cite la capture d'origine |
| Section 1 | « Une pièce déduite qui change le livrable ou le périmètre se pose en question » | la question se pose aussi quand une autre lecture changerait l'usage servi ou le critère de succès |
| Section 2 | « les 4 pièces ouvrent le livrable » ; « un squelette du livrable (plan, extrait, maquette grossière) » | la capture et le fil s'affichent avant le travail ; à enjeu, vous recevez la capture, le fil, et un extrait ou une maquette grossière |
| Section 2 | une demande claire, dont aucune pièce déduite ne change le livrable, n'attend pas d'accord | « claire » se juge sur l'usage, le critère de succès, le livrable et le périmètre ; la capture dit si le travail attend ; entièrement déduite, elle attend toujours sur un travail à enjeu |
| Section 3 | « Choisir en le justifiant », 2 paragraphes | « Transposer : le fil » : sa définition, un exemple, son découpage en lots, sa révision datée, le fil d'un produit, la ligne recopiée à l'agent ; les 2 paragraphes d'origine y tiennent en 1 |
| Section 4 | 3 étapes, sans périmètre écrit | 2 étapes ajoutées, la descente et la remontée du fil ; un tableau dit ce qui est dû selon le travail, code compris ; la promesse non tenue et l'orphelin sont nommés |
| Section 5 | la capture se révise ; une règle ajoutée nomme celle qu'elle retire | le fil se révise aussi ; à défaut de retrait, la règle ajoutée cite la décision qui l'assume, son coût et son seuil |
| Section 6 | 3 indicateurs, 1 règle de sortie | 1 indicateur ajouté, « Fil » ; le coût se lit sur les fiches des agents ; 3 seuils fixés avant l'application, qui ramènent la décision au porteur |
| Contrôles et outils | dans le référentiel, un tableau de 6 lignes | dans un fichier à part, `references/ISTO-OUTILLAGE.md`, un tableau de 10 lignes |
| Tableaux de retraits | 2 tableaux, 468 mots | sortis du texte ; ils restent lisibles au commit `a3964a69` |

## Ce qui sort, et ce qui s'ajoute sans contrepartie

ISTO demande qu'une règle ajoutée nomme la règle qu'elle retire. La 3.2 ne tient pas cette règle en entier, et le dit :
ce qui sort pèse moins que ce qui entre. Le premier tableau se lit de gauche à droite : ce qui sort, pourquoi, et son
poids réel.

| Ce qui sort | Pourquoi | Poids réel |
|---|---|---|
| La règle « les 4 pièces ouvrent le livrable » | la capture s'affiche à la réception, et le livrable s'ouvre sur sa réponse | une règle en vigueur, que 2 des 9 livrables du 22/12 suivaient |
| Les 3 relectures à verdict « sert » ou « dérive » (`--preparer fin-de-tour`, `reception`, `coherence`), leur consigne à la lettre et `references/RELECTURE-INTENTION-REGLES.json` | plus aucune règle ne les prescrit depuis le 20/12 | un nettoyage : 232 emplois avant le 20/12, 2 depuis |
| La section « La part de cette campagne dans la demande » d'une consigne de lot | la ligne du fil, recopiée, la remplace | un remplacement |
| Les 2 tableaux de retraits des versions 3.1.0 et 3.0.0 | l'histoire quitte le texte de la méthode | 468 mots |

2 des 5 ajouts remplacent une règle en vigueur : la capture à la réception, et la ligne recopiée à l'agent. Les 3
autres n'ont pas de contrepartie active. Votre accord sur ce texte les assumerait, comme D-312 (a) avait assumé la
relance à 30 jours. Chacun porte ce qu'il coûte, et le seuil qui ramène la décision à vous.

| Ajout | Règle remplacée | Coût à chaque demande | Seuil, et suite |
|---|---|---|---|
| La capture à la réception | « les 4 pièces ouvrent le livrable » | 5 lignes affichées, 1 commande | moins de 8 captures sur 10 avant l'écriture : vous décidez de durcir le rappel ou de le retirer |
| Le fil | aucune | 1 tableau d'une page au plus ; 1 ligne sur un travail d'un seul élément | le seuil de sa vérification, ligne suivante |
| Les étapes 4 et 5 du relecteur | aucune | 1 passe d'agent par livrable courant, code compris | aucune rupture relevée sur les 20 premiers livrables : vous décidez de garder, d'alléger ou de retirer le fil et sa vérification |
| La ligne recopiée à l'agent, le champ `fil` d'une exigence | la section « La part de cette campagne dans la demande » | quelques lignes par consigne, 1 champ par exigence | ils suivent le fil |
| L'indicateur « Fil » | aucune | 1 relevé par mois | il suit le fil |

## La mise en œuvre

Après votre accord, une campagne applique ce texte en 2 vagues. Elle n'écrit chez aucun produit : un produit hérite du
texte à sa prochaine ouverture, par le contrat d'héritage, après la publication d'une version stable. Cette version
stable attend votre accord, comme pour la 3.0.

| Vague | Lot | Ce qui change | Fichiers |
|---|---|---|---|
| A | La capture à la réception | le hook de réception garde le message du tour et rappelle la capture ; une commande enregistre la capture hors du dépôt, dans le dossier d'utilisateur du poste, confronte ses citations à ce message et la date | `oracles/hook-lexique.mjs`, `scripts/capture.mjs` (à créer) |
| A | La mesure | la base de la 3.1.1 se relève avant tout changement ; le relevé mensuel compte les captures à l'heure et les captures déduites | `scripts/premier-coup-juste.mjs` |
| B | Le texte | le référentiel passe en 3.2.0, ses contrôles vont dans un fichier à part, ses renvois suivent | `references/INTENTION.md`, `references/ISTO-OUTILLAGE.md` (à créer), `references/RELECTURE-INTENTION.md`, `gabarits/RESTITUTION.md`, `REGLES-PROJET.md` (règle R-60), `CLAUDE.md` (loi n° 7) |
| B | Le fil enregistré | la commande de capture enregistre le fil et ses révisions datées ; le contrôle de fin de tour avertit quand l'enregistrement suit le premier acte de production | `scripts/capture.mjs`, `oracles/oracle-synthese.mjs` (règle S191), `oracles/hook-restitution.mjs` |
| B | Le fil chez un produit | le fichier de capture reçoit une section « Le fil », à première colonne d'identifiants F1, F2… et à colonne « Partie prenante » ; l'ouverture d'un produit avertit d'une capture sans fil | `gabarits/CAPTURE-PRODUIT.md`, `gabarits/HERITAGE.json`, `oracles/hook-ouverture.mjs` |
| B | Le test du lecteur | une seconde consigne porte les étapes 4 et 5 ; le registre lie les 2 passes d'un même test et gagne 3 comptes ; les 3 relectures à verdict partent avec leur référentiel de règles | `scripts/relecture-intention.mjs`, `references/RELECTURE-INTENTION-REGLES.json` |
| B | Les agents et les exigences | le hook de lancement avertit d'une consigne sans usage ni ligne recopiée ; le squelette de consigne les porte ; une exigence cite ses lignes dans un champ `fil` | `oracles/hook-flotte.mjs`, `scripts/relecture-intention.mjs`, `gabarits/AGENT-CAMPAGNE.md`, `oracles/oracle-tracabilite.mjs` de `digit-ai-forge-conception` |
| B | La mesure du fil | le relevé mensuel compte les ruptures, le coût des passes et les produits qui portent un fil | `scripts/premier-coup-juste.mjs` |

La vague A câble la règle « Capturer avant de produire », qui existe déjà : elle ne change pas le texte. Elle s'éprouve
sur 5 tours réels avant la vague B.

Six précisions pour la campagne, tirées du challenge :

- la commande de capture lit le message gardé par le hook de réception, jamais un texte que la session lui passe ;
- une capture garde un identifiant : une réponse à sa question, ou une suite, s'y rattache, et ses citations se
  confrontent au message d'origine et aux réponses liées ;
- son appel ne compte pas comme un acte de production, et le lancement d'un agent qui écrit en est un ;
- une trace incomplète rend « indéterminé », jamais « à l'heure » ; l'affichage de la capture n'est pas vérifié ;
- l'usage et la ligne recopiée se jugent hors des rubriques qui font refuser une consigne d'agent constructeur ;
- le champ `tactique` d'une exigence reste lu pour un produit qui tient une cascade, et une ligne sans exigence n'est
  signalée que si ses opérations en annoncent une.

Critère de publication, en 3 conditions. Chaque contrôle neuf passe son cas rouge et son cas vert. La recette entière
du pilot ne compte aucun rouge de plus qu'au départ de la campagne. Enfin, 2 demandes réelles se rejouent de la capture
à la remise : une correction de code et une évolution de produit. Une promesse non tenue et un orphelin y sont
introduits exprès, et la campagne vérifie qu'ils sont relevés, corrigés et comptés. Elle relève aussi le coût de chaque
passe.

Coût de la campagne, estimé et non mesuré : une journée de session. La recette entière du pilot a duré 54 minutes le
20/12/2026, pour les 26 commits de la campagne ISTO 3.0.

Retour arrière : les commits de départ des 2 dépôts se notent à l'ouverture de la campagne, et ses commits s'annulent.
Si une version stable est déjà sortie, une version stable de retour se publie, et l'héritage se rejoue sur un produit
déjà servi. Chez ce produit, le tableau du fil et le champ `fil` restent en place, sans effet sous la 3.1.1.

## Les limites du projet

Onze limites, dites pour que votre accord les couvre.

- Le texte grossit. Le référentiel en service compte 2 306 mots, dont 1 667 de méthode une fois ôtés ses contrôles et
  ses tableaux d'histoire (recalculé le 23/12). La méthode de la 3.2 en compte 2 884, soit 73 % de plus. Son outillage,
  633 mots, part dans un fichier à part.
- Aucun contrôle ne juge qu'une capture est la vraie, ni qu'une ligne du fil sert son effet. Le relecteur et la mesure
  le disent, après coup.
- Le relecteur passe sur chaque livrable courant, code compris : c'est le premier coût récurrent de la 3.2.
  L'alternative écartée, relire un échantillon mensuel du code, laissait une correction sans regard extérieur.
- Sur un livrable courant, le relecteur ne joue que l'étape 1 de l'essai d'usage : les questions à rejouer et les
  manques, étapes 2 et 3, restent au livrable à enjeu.
- 3 seuils sont des choix de ce projet, sans mesure qui les fonde. Ce sont 8 captures sur 10, 20 livrables testés, et
  60 000 jetons par passe en médiane. Ce plafond part de la médiane de 51 322 jetons relevée par la revue du 20/12.
- Les sections gardent leurs numéros de la 3.1.1, pour ne pas casser les renvois. Leur ordre n'est donc pas celui du
  parcours : le fil, section 3, s'écrit avant la validation, section 2.
- La base est mince. Le premier coup juste vaut 70,0 % en décembre sur 20 restitutions, avec 6 reprises antérieures au
  20/12. 4 tests du lecteur sont consignés depuis cette date.
- Dans une session VS Code, la transcription ne garde pas tous les textes de l'assistant (sujet TF-2472 du registre des
  travaux, ouvert le 12/11/2026). L'ordre se juge donc sur l'appel de la commande de capture, pas sur le texte affiché.
- La revue du 19/01/2027 jugera les versions 3.0 et 3.2 ensemble : leurs effets ne se sépareront pas. Les seuils de la
  3.2 se jugent sur leur propre fenêtre de 30 jours.
- La fiche de conception d'un document garde son propre critère d'enjeu, en 5 conditions. Ce projet ne l'aligne pas sur
  celui d'ISTO.
- Après 3 passages, le Trio décide encore « valider avec changements ». Ses notes vont de 55, 64 et 54 au premier
  passage à 64, 70 et 66 au troisième. Les reprises faites après ce dernier passage ne sont rejouées par personne.

## Le challenge du Trio

Le Trio désigne Claude, Codex et Gemini, qui relisent chacun de leur côté. Claude y est un agent relecteur distinct de
l'auteur. Le tableau se lit de gauche à droite : le passage, la version relue, la décision que les membres prendraient
à votre place, leurs notes d'adéquation à vos 3 objectifs, puis ce qui en est sorti.

| Passage | Version relue | Décision à votre place | Notes sur 100 : Claude, Codex, Gemini | Suite |
|---|---|---|---|---|
| 1. Challenge à charge, confronté à l'aveugle | 20261223a | valider avec changements, pour les 3 | 55, 64, 54 | 57 constats, ramenés à 37 défauts retenus : 13 graves, 18 majeurs, 6 mineurs |
| 2. Test du lecteur | la version reprise après ce challenge | valider avec changements, pour les 3 | 62, 64, 72 | 24 remarques sur 11 sujets |
| 3. Test du lecteur | la version reprise après le deuxième passage | valider avec changements, pour les 3 | 64, 70, 66 | 24 remarques sur 16 sujets |

Aucun défaut relevé n'est écarté. Pour 6 d'entre eux, la reprise retenue diffère de celle que le membre proposait.
Au troisième passage, les 3 membres ont pu décider avec ce seul document. Leurs 16 sujets sont repris dans ce texte,
dont 1 en partie, sans être rejoués. L'annexe donne le détail des 3 passages.

---

## Le texte complet de la version 3.2.0

Deux textes suivent. Le premier, la méthode, remplacera `references/INTENTION.md`. Le second, l'outillage, formera
`references/ISTO-OUTILLAGE.md`.

### La méthode : ISTO — servir l'usage du demandeur

Version 3.2.0, projet du 23/12/2026 soumis au porteur après sa décision D-320 (a). Elle complète la 3.1.1 : la capture se déclenche à la
réception, la transposition revient sous la forme d'un fil d'une page, et un relecteur suit ce fil dans les 2 sens. Les
contrôles, les outils et l'histoire des versions vivent dans `references/ISTO-OUTILLAGE.md`.

ISTO porte de nouveau ses 4 niveaux : Intention, Stratégie, Tactique, Opération. L'Intention est la capture de la
section 1. La Stratégie, la Tactique et les Opérations sont les colonnes du fil de la section 3. Une demande suit 6
temps, dans cet ordre : la capture (section 1), le fil (section 3), la validation (section 2), le test avant remise
(section 4), les retours (section 5), la mesure (section 6).

#### Le principe

Un livrable réussit quand son destinataire peut faire ce pour quoi il l'a demandé, sans redemander. La lettre de la
demande est un indice de cet usage, pas sa mesure.

#### Le fait fondateur

Le 01/09/2026, une étude a répondu à ses 8 questions écrites et passé ses contrôles de forme. Son destinataire l'a
refusée : « Le problème est que cette étude n'explique rien. Je ne sais pas ce qu'on peut faire avec ces outils […]
pourquoi 6 marchés et pas 7 ». Il voulait comprendre pour décider lui-même ; personne ne le lui avait demandé.

#### Les 3 objectifs

Le porteur attend 3 choses d'ISTO, dites le 22/12/2026. La première : « analyser et comprendre les intentions de
l'utilisateur lors de ses demandes ». La deuxième : les transposer en « une stratégie, une tactique et des opérations ».
La troisième : « s'assurer du fil de bout en bout dans les 2 sens ».

#### 1. Capturer avant de produire

Quatre pièces, chacune citée dans les mots du demandeur ou marquée « déduite » :

| Pièce | La question | Exemple |
|---|---|---|
| Usage | Qui va agir avec le résultat, pour faire quoi juste après, avec quels outils et quel savoir-faire ? | « je choisis les marchés à couvrir, sans écrire de code » |
| Critère de succès | À quoi le demandeur verra-t-il que c'est bon ? Un exemple réussi, un contre-exemple si possible. | « je sais pourquoi 6 marchés et pas 7 » |
| Forme du livrable | Que reçoit-il : document corrigé, options comparées, plan d'action, code, maquette ? | un challenge rend le document corrigé, une proposition au moins 2 options |
| Questions à rejouer | Quelles questions a-t-il posées, ou poserait-il en lisant ? | « pour quels usages, avec quels intérêts ? » |

La capture s'écrit à la réception de la demande, avant la première écriture du tour. Elle s'enregistre avec son heure
et la demande mot pour mot. Une pièce citée reprend les mots exacts du message ; le reste se marque « déduite ». Elle
s'affiche en 5 lignes : une par pièce, et une qui dit si le travail attend un accord. Une partie prenante de plus prend
une ligne de plus. Le porteur qui la lit peut interrompre avant le travail.

Une capture dont aucune pièce n'est citée s'annonce « entièrement déduite ». Une demande qui poursuit un travail déjà
capturé cite cette capture et ne dit que ce qui change. Un tour qui n'écrit rien est dispensé de capture.

Deux autres marques existent. « Relayée » sert quand le demandeur rapporte la demande d'un tiers dont on n'a pas les
mots. « Proxy » sert quand l'utilisateur ne peut pas être interrogé : visiteur anonyme, destinataire d'un envoi, jury.
Une ligne « proxy » se capture par une mesure (parcours sur le site, questionnaire de sortie, réponse reçue). Elle se
confirme auprès de 3 personnes réelles avant le GO, quand c'est possible. Une demande venue d'une autre session porte
« comment je saurai que c'est fait », avec au moins un signal vérifiable.

Une pièce déduite se pose en question avant le travail qui en dépend, quand une autre lecture de la demande changerait
l'usage servi, le critère de succès, le livrable ou le périmètre.

Quand l'utilisateur du résultat n'est pas le demandeur, l'usage se capture chez l'utilisateur, et chaque partie prenante
a sa ligne. Exemple : chez un produit de courrier, le porteur commande, le cabinet paie, et la gestionnaire reçoit le
brouillon dans sa boîte ; c'est son usage qui fait la valeur.

Pour un produit, la capture vit dans `forge/CAPTURE.md`, né du gabarit `gabarits/CAPTURE-PRODUIT.md` : un fichier daté,
pièce par pièce, une ligne par partie prenante.

#### 2. Valider à la mesure de l'enjeu

La validation coûte un aller-retour ; elle se dose selon ce qu'une reprise coûterait.

| Demande | Ce qui s'écrit avant de produire | Validation |
|---|---|---|
| Tour qui n'écrit rien : question, explication | rien : la réponse ouvre sur l'usage qu'elle sert | aucune |
| Travail courant | la capture et le fil (section 3) | aucune pause : ils s'affichent et s'enregistrent avant la première écriture, et le porteur peut reprendre la session en cours de tour |
| Travail à enjeu : plus de 30 minutes, livrable pour un tiers, dépense, produit | la capture, le fil, et un extrait ou une maquette grossière du livrable | ils vont au porteur, et le travail qui en dépend attend son accord, sauf demande claire |

La liste des cas à enjeu est un indice, pas un critère. Chez un produit, la reprise d'un défaut est un travail courant ;
l'ajout ou le changement d'une capacité est à enjeu. Une demande est claire quand ses lectures plausibles mènent au même
usage, au même critère de succès, au même livrable et au même périmètre : elle avance sans nouvel accord, et la capture
le dit. Une dépense, un livrable pour un tiers et une capture entièrement déduite attendent toujours l'accord. Pour un
produit, l'accord porte aussi sur la capture des utilisateurs : le porteur la valide, et le client la confirme quand
elle engage son métier.

L'accord se trace : sa citation et sa date dans la restitution, ou la décision qui le porte au ledger. Tant qu'il manque,
seuls avancent les travaux réversibles déjà couverts par le mandat.

Un accord attendu se relance à 30 jours. Sans réponse à cette date, le travail qui en dépend se déclare « mis de côté »
au ledger. Une exception : quand l'absence de décision laisse un risque actif (sécurité, dépense, donnée personnelle), la
décision se repose à chaque ouverture. Le relevé d'ouverture nomme les décisions posées depuis plus de 30 jours.

Pour une action répétée auprès de tiers (envois, publications), l'accord porte sur la règle, un plafond par jour et un
échantillon relu avant l'envoi.

#### 3. Transposer : le fil

Le fil transpose la capture en ce qui sera produit. Il s'écrit à la suite de la capture, dans un tableau d'une page au
plus, et s'enregistre avec elle. Quand la capture pose une question, il s'écrit après la réponse et se rattache à la
capture d'origine.

Chaque ligne dit la ou les pièces de la
capture qu'elle sert, puis 3 choses. La stratégie est l'effet visé chez celui qui se servira du résultat : ce qu'il
pourra faire ou savoir. La tactique est le choix
retenu pour obtenir cet effet (un nombre de marchés, une profondeur, une technologie), avec sa raison et l'alternative
écartée. Les opérations sont les éléments à produire, nommés.

Exemple, le fil de la demande du 22/12/2026 sur ISTO :

| N° | Pièce servie | Stratégie : l'effet visé | Tactique : le choix, l'alternative écartée | Opérations : les éléments à produire |
|---|---|---|---|---|
| F1 | succès : « confirmer que c'est ok » ; questions : les 3 objectifs | savoir si ISTO tient chaque objectif | confronter les 3 objectifs au référentiel et à la pratique ; écarté : un nouveau challenge | 1 tableau, 3 constats, les sources |
| F2 | succès : « identifier les manques à combler » | savoir quoi combler | partir des causes d'échec de la version 2.1 ; écarté : rétablir sa cascade à 20 règles | 5 actions, leur ordre, ce qui reste tel quel |
| F3 | usage (déduit) : décider | pouvoir décider sans relire les référentiels | une décision à options ; écarté : appliquer d'office | 1 décision à options |

L'usage, le critère de succès et chaque question à rejouer sont servis par une ligne au moins ; la forme du livrable et
les contraintes bornent l'ensemble. Un travail d'un seul élément a un fil d'une ligne, qui dit toutes les pièces qu'elle
sert. Un fil qui déborde la page se découpe en lots : chaque lot a son fil d'une page, qui part des lignes du fil
d'ensemble.

Le fil porte aussi ce qui borne le travail. Les contraintes (budget, droit, sécurité, délai) et les non-objectifs se
déclarent sous le tableau ; une liste vide vaut « aucun ». Quand 2 parties prenantes ont des intentions qui divergent,
un arbitrage écrit dit laquelle prime. Une dépense reconduite (publicité, calcul, jetons) porte, dès sa création, son
seuil d'arrêt et sa date de revue. Quand plusieurs variantes sont produites pour être comparées, la décision qui les
clôt se consigne, et les variantes non retenues s'archivent.

Le fil vit avec le travail. Quand un premier résultat révèle un effet oublié ou un choix à revoir, une ligne datée,
marquée « révisée », s'ajoute sans effacer la précédente. Un fil récrit après la production pour épouser le livrable
est un défaut.

Pour un produit, le fil vit dans `forge/CAPTURE.md`, sous les pièces : une ligne par effet visé chez une partie
prenante, qu'elle nomme. Le fil d'une demande y part d'une ligne du produit, ou la révise. Une exigence cite sa ligne,
ou ses lignes quand elle en sert plusieurs ; un test cite déjà son exigence. Les opérations du fil d'une demande
nomment les exigences et les essais qu'elles touchent. Un produit qui tient une cascade l'emploie comme fil. Quand la
capture d'un produit n'a pas encore de fil, le premier travail qui modifie le produit l'y ajoute, avant sa première
exigence ou sa première délégation.

Le fil accompagne ceux qui exécutent : la consigne d'un agent qui écrit recopie l'usage et sa ligne du fil en entier.
Un relecteur ne les reçoit qu'après avoir essayé l'usage.

#### 4. Le test du lecteur, avant remise

Un relecteur qui n'a pas écrit le livrable reçoit les seuls mots du demandeur et le livrable. Il doit :

1. accomplir l'usage avec le livrable seul (décider, choisir, appliquer) ;
2. répondre à chaque question à rejouer depuis le livrable, d'après la liste qu'il en reçoit ;
3. dire ce qui lui manque pour agir, et ce qui dessert le message : un passage qui contredit ce que le livrable promeut,
   ou qui prend une place trop forte par sa position, sa taille ou sa couleur.

Le fil se suit ensuite dans les 2 sens. Le relecteur reçoit alors la capture et le fil enregistrés, révisions
comprises. Il relève lui-même les éléments livrés : les parties d'un document, les fichiers modifiés d'un code. Puis il
va :

4. à la descente, des mots du demandeur aux pièces de la capture ; de l'usage, du critère de succès et de chaque
   question à leur ligne ; puis de chaque ligne à ses éléments livrés ;
5. à la remontée, de chaque élément livré à sa ligne, de la ligne à sa pièce, puis de la pièce à ce qui la fonde : les
   mots du demandeur, le message relayé, la mesure d'un proxy, ou l'hypothèse marquée « déduite ».

Pour un produit, la descente passe par les exigences et leurs essais.

À chaque lien, il dit en quoi l'élément réalise le choix, et le choix l'effet ; un lien qui ne tient pas se signale. Un
usage, un critère de succès ou une question sans ligne, une ligne sans élément livré sont des promesses non tenues. Un
élément livré sans ligne est un orphelin. La forme et les contraintes se vérifient sur l'ensemble remis. Un élément se
compte au grain des opérations du fil : une section, un tableau, une décision, un écran, une fonction.

| Travail | Ce qui est dû avant remise |
|---|---|
| Livrable à enjeu | les étapes 1 à 3, tenues par le Trio ; puis les étapes 4 et 5, dans une passe à part d'un agent `relecteur` |
| Livrable courant, code compris | l'étape 1, puis les étapes 4 et 5, en 2 envois au même agent `relecteur` : la capture et le fil ne partent qu'au second |
| Tour qui ne remet rien : registre, rangement, enregistrement au dépôt | rien : sa capture et son fil s'affichent et s'enregistrent |

Une publication ou un envoi à un tiers est une remise. Quand plusieurs lots concourent à une remise, le test porte sur
le résultat assemblé. Quand le dossier porte des données qu'un tiers ne doit pas voir, un agent `relecteur` tient le
rôle du Trio.

Un échec, une promesse non tenue ou un orphelin est un défaut à corriger avant remise. Un orphelin reçoit une ligne
datée, marquée « ajout » et dite au demandeur, ou se retire ; il reste compté. Un ajout qui change le périmètre attend
l'accord du porteur. Seuls les contraintes et les interdits explicites se jugent à la lettre : un ajout utile n'est pas
une dérive quand sa ligne dit l'effet qu'il sert, une restriction non autorisée en reste une. Une contrainte jugée à la
lettre qui livrerait une donnée connue fausse ou périmée se pose en question au demandeur avant la remise.

Pour une étude, le test vérifie aussi 3 parties : la réponse et sa recommandation en tête ; ce qu'on peut faire, avec
quelles données et pour quel usage ; les bornes retenues avec leur alternative.

Pour un produit, le lecteur est celui qui reçoit la sortie, sur son support réel : un appareil, un navigateur qui a déjà
chargé la page, le rôle public d'un tiers. Un contrôle de structure conforme ne vaut pas cet essai. En service, un
brouillon supprimé, un écran jamais ouvert, une sortie réécrite sont des échecs du test, et la boucle qui les relève en
tient lieu. Un envoi à un tiers est une remise : quand il est irréversible, le test se joue avant l'envoi, sur un
échantillon.

#### 5. Apprendre des retours

La capture se révise dans son fichier, à la pièce que le retour touche, et le fil à la ligne qui en dépend. Trois
événements la déclenchent : le produit change de nature, une capacité hors capture s'ajoute, le même refus revient une
2e fois. Un refus isolé pour écart d'intention devient un cas de rejeu : l'usage manqué, une réponse qui échoue, des
réponses acceptables de formes différentes. Un refus répété devient une préférence durable, inscrite au profil du
produit et lue à l'ouverture de chaque session. Une règle ajoutée à ISTO nomme la règle qu'elle retire ; à défaut, elle
cite la décision du porteur qui l'assume, son coût et son seuil.

Une décision qui ajoute, retire ou réoriente une capacité nomme la pièce de la capture qu'elle sert ou qu'elle révise ;
sans elle, la capture est réputée périmée.

#### 6. Se mesurer

ISTO se juge à son effet sur vos reprises, avec son coût à côté.

| Indicateur | Formule | Source | Revue |
|---|---|---|---|
| Premier coup juste | livrables acceptés sans reprise pour écart d'intention ÷ livrables remis, par mois | retours du registre et des ledgers, `scripts/premier-coup-juste.mjs` | à 30 jours (19/01/2027), puis chaque mois |
| Fil | ruptures relevées avant remise (promesses non tenues, orphelins, liens qui ne tiennent pas), par mois, à côté des reprises après remise ; captures enregistrées avant la première écriture ÷ tours de travail ; captures entièrement déduites ; produits dont la capture porte un fil | enregistrements des captures et des fils, registre des tests du lecteur | à 30 jours de l'application de la 3.2, puis chaque mois |
| Coût | jetons et minutes des passes de relecteur, par livrable | fiches d'exécution des agents | même date |
| Usage d'un produit en service | l'effet attendu chez son utilisateur, lu dans sa source, avec la part qu'on ne sait pas attribuer ; sa forme dépend du produit (tableau suivant) | relevés du produit | à chaque version |

| Produit | Indicateur d'usage |
|---|---|
| outil qui produit des sorties | sorties utilisées ÷ sorties produites |
| vitrine, acquisition | demandes ou réservations attribuées ÷ visites, et part non attribuée |
| action auprès de tiers | réponses reçues ÷ envois, relevées à J+14 |
| conseil | recommandations engagées ÷ recommandations remises, à 30 jours |
| recherche | résultat contre un seuil scellé avant la mesure |

Un indicateur n'est recevable que si son capteur a produit au moins une fois une valeur. Avant le GO, la source de la
mesure est nommée et câblée. Une exigence qui interdit la mesure se nomme et se décide.

Les contrôles ajoutés par la version 3.2 se jugent à 30 jours de leur application, contre une base relevée avant elle,
puis chaque mois. Leurs seuils sont fixés d'avance, dans `references/ISTO-OUTILLAGE.md`. Sous 20 livrables testés, le
verdict est « indéterminé » et la revue se reporte d'un mois.

Un contrôle d'ISTO antérieur à la 3.2 qui ne fait pas monter le premier coup juste en 30 jours sort. Un contrôle ajouté
par la 3.2 se juge sur son seuil : sous ce seuil, il revient en décision au porteur, avec ses comptes.

### L'outillage : contrôles et outils d'ISTO

Ces contrôles outillent la méthode de `references/INTENTION.md`. Aucun ne juge qu'une capture est la vraie, qu'une
ligne sert son effet, ni qu'un livrable sert : seul le test du lecteur, puis la mesure, le disent. Les contrôles ajoutés
par la 3.2 avertissent, ils ne refusent rien.

| Où | Contrôle | Vérification |
|---|---|---|
| Réception d'une demande | `oracles/hook-lexique.mjs`, le hook de réception | il garde le message du tour et rappelle la capture à écrire ; il ne lit pas la demande à la place de la session |
| Capture et fil | `scripts/capture.mjs` | la demande citée, les 4 pièces, le fil, l'heure, chaque citation retrouvée dans le message gardé ; il avertit d'une capture entièrement déduite |
| Restitution, bloc 1 | `oracles/oracle-synthese.mjs`, règle S191 de l'usage ; `oracles/hook-restitution.mjs` | la ligne « Usage » d'un tour de travail ; l'enregistrement de la capture et du fil avant le premier acte de production |
| Restitution, bloc 4 | `oracles/oracle-synthese.mjs`, règle S192 du test du lecteur | la ligne « Test du lecteur » d'un tour qui a écrit un livrable |
| Lancement d'un agent | `oracles/hook-flotte.mjs` | l'usage et la ligne du fil, recopiés dans la consigne d'un agent qui écrit |
| Exigences d'un produit | `oracles/oracle-tracabilite.mjs` de forge-conception | le champ `fil` : l'exigence sans ligne, et la ligne sans exigence quand ses opérations en annoncent une |
| Étude | `oracles/oracle-etude-opportunite.mjs`, gabarit `gabarits/ETUDE-OPPORTUNITE.md` | la réponse en tête, la section des usages, les bornes avec leur alternative |
| Capture d'un produit | `gabarits/HERITAGE.json`, mode « présence » de `forge/CAPTURE.md` ; `oracles/hook-ouverture.mjs` | que le fichier de capture existe ; l'ouverture avertit d'une capture sans fil |
| Accord qui ne vient pas | `oracles/hook-ouverture.mjs`, relevé des décisions | les décisions posées depuis plus de 30 jours sans réponse |
| Mesure | `scripts/premier-coup-juste.mjs` | les indicateurs et les seuils de la section 6 |

Sont neufs : la réception, la capture et le fil, le lancement d'un agent, les exigences. Sont étendus : le bloc 1 de la
restitution, la capture d'un produit, la mesure.

Les 3 contrôles qui coûtent à chaque demande ont un seuil, fixé avant leur application :

| Contrôle | Seuil tenu quand | Sinon |
|---|---|---|
| Le rappel et l'enregistrement de la capture | 8 captures sur 10 précèdent la première écriture | la décision revient au porteur : durcir le rappel ou le retirer |
| Le fil et sa vérification, les étapes 4 et 5 | elles relèvent au moins 1 rupture sur leurs 20 premiers livrables | un rejeu à écart connu vérifie qu'elles détectent, puis la décision revient au porteur |
| Le coût d'une passe | sa médiane du mois tient sous 60 000 jetons | la décision revient au porteur : alléger la passe ou la garder ; les passes continuent d'ici là |

Les autres contrôles neufs n'ont pas de seuil propre : ils suivent le fil et sortent avec lui.

Outil du test du lecteur : `node scripts/relecture-intention.mjs --preparer lecteur --demande <f> --livrable <f>
[--questions <f>]` rend la consigne des étapes 1 à 3, ou de la seule étape 1 pour un livrable courant. `--preparer fil`
rend celle des étapes 4 et 5, à envoyer ensuite. `--consigner`
inscrit le résultat au registre `todo/relectures-intention.jsonl`, avec 3 comptes : promesses non tenues, orphelins,
liens qui ne tiennent pas.

Versions : 3.2.0 du 23/12/2026, décision D-320 (a) ; 3.1.1 et 3.1.0 du 22/12/2026, décisions A7 et D-312 (a) ; 3.0.0 du
20/12/2026, décisions D-308 (b) et D-309 (a). ISTO porte la loi transverse n° 7 du noyau, née du retour humain du
01/09/2026 (TF-0791). Les versions antérieures et leurs tableaux de retraits restent lisibles dans l'historique git de
`references/INTENTION.md`, au commit `a3964a69` pour la 3.1.1.

---

## Annexe : le détail des 3 passages du Trio

Cette annexe dit ce que chaque passage a relevé et comment ce texte le reprend. Chaque tableau se lit de gauche à
droite : le défaut, les membres qui l'ont vu, puis la reprise et sa section.

### Premier passage : le challenge de la version 20261223a

3 défauts sont vus par les 3 membres, 14 par 2, 20 par 1 seul. 13 viennent des seuls Codex et Gemini, dont 5 graves.
Le tableau des 13 défauts graves se lit ligne par ligne : le défaut, qui l'a vu, sa reprise.

| Défaut grave de la version 20261223a | Vu par | Reprise dans cette version |
|---|---|---|
| Le fil d'un travail courant n'était enregistré nulle part | Claude | le fil s'enregistre avec la capture (section 3) |
| Une capture entièrement déduite passait tous les contrôles | Claude | elle s'annonce, se compte, et attend toujours l'accord sur un travail à enjeu (sections 1 et 2) |
| Le test dans les 2 sens n'était dû nulle part hors enjeu | Claude, Gemini | un tableau dit ce qui est dû selon le travail (section 4) |
| La règle de sortie à 30 jours ne pouvait rien trancher | les 3 | 3 seuils fixés d'avance, une base relevée avant, un verdict « indéterminé » sous 20 livrables (section 6) |
| Une lecture fausse de l'usage passait si le livrable ne changeait pas | Codex | la question se pose dès qu'une autre lecture changerait l'usage ou le critère de succès (section 1) |
| Une correction de code échappait aux 2 sens du fil | Codex, Claude | elle a un fil d'une ligne, et un relecteur l'essaie puis suit ce fil (sections 3 et 4) |
| La chaîne d'un produit s'arrêtait aux exigences | Codex | le relecteur part des fichiers modifiés ; un test cite déjà son exigence (sections 3 et 4) |
| La remontée contrôlait le lien sans juger son sens | Codex | à chaque lien, le relecteur dit en quoi il tient (section 4) |
| Une ligne ajoutée après coup régularisait sa propre dérive | Codex, Claude | l'orphelin reste compté ; un ajout qui change le périmètre attend votre accord (section 4) |
| Une capture de produit déjà créée ne recevait jamais le fil | Codex, Claude | le premier travail qui modifie le produit l'ajoute (section 3) |
| Le test en 2 temps ne tenait ni avec l'outil ni avec une seule passe du Trio | Gemini, Codex | à enjeu, le Trio essaie l'usage, puis un agent suit le fil dans une passe à part (section 4) |
| Les exigences ne pouvaient pas se lire contre un tableau libre | les 3 | une colonne d'identifiants F1, F2… et un champ `fil` (mise en œuvre) |
| La commande de capture pouvait recevoir un message arrangé | Gemini, Codex | elle lit le message gardé par le hook de réception (mise en œuvre) |

Les 18 défauts majeurs et les 6 mineurs sont repris aussi : le tableau des contreparties est refait, le coût est borné,
l'outillage va dans un fichier à part, la campagne se fait en 2 vagues.

### Deuxième passage : le test du lecteur

Les 3 membres ont joué le lecteur sur la version reprise après le challenge. Le tableau se lit comme le précédent ; les
sujets vus par les 3 viennent en tête.

| Sujet relevé au deuxième passage | Vu par | Reprise dans cette version |
|---|---|---|
| Une correction de code relevait de 2 régimes de relecture | les 3 | c'est un livrable courant (section 4) |
| Le livrable courant n'était pas essayé à l'usage | les 3 | l'étape 1 précède les étapes 4 et 5 (section 4) |
| « Demande claire » se jugeait sur le seul livrable | les 3 | elle se juge aussi sur l'usage, le critère de succès et le périmètre (section 2) |
| Un seuil retirait un contrôle sans vous, et tous les contrôles neufs n'en avaient pas | les 3 | sous un seuil, la décision vous revient ; les autres contrôles suivent le fil (outillage) |
| La méthode gardait une règle que la 3.2 enfreint | les 3 | la règle admet la décision qui assume un ajout, avec son coût et son seuil (section 5) |
| La capture ne tenait pas en 5 lignes | Claude, Gemini | 5 lignes affichées, la demande entière enregistrée (section 1) |
| La stratégie visait le demandeur, même quand un autre se sert du résultat | Codex | elle vise celui qui s'en servira (section 3) |
| Une ligne ne pouvait citer qu'une pièce | Codex | elle cite la ou les pièces qu'elle sert (section 3) |
| La remontée s'arrêtait aux mots du demandeur, même pour une pièce mesurée ou déduite | Codex | elle va à ce qui fonde la pièce (section 4) |
| Le compte des liens qui ne tiennent pas manquait à l'outillage | Gemini | le registre tient 3 comptes (outillage) |
| L'ordre des 6 temps plaçait la validation avant le fil | Gemini | l'ordre est écrit en tête de la méthode |

### Troisième passage : le dernier test du lecteur

Ces 16 reprises sont faites après le dernier passage : aucun relecteur ne les a rejouées. Le tableau se lit comme les
2 précédents.

| Sujet relevé au troisième passage | Vu par | Reprise dans cette version |
|---|---|---|
| Le livrable courant se testait en une passe, sans aveugle possible | Claude, Gemini | 2 envois au même agent : l'étape 1, puis la capture et le fil (section 4) |
| Une règle faisait encore sortir un contrôle sans vous | les 3 | un contrôle de la 3.2 revient en décision sous son seuil (section 6) |
| Le coût mensuel présentait une médiane comme un plafond | les 3 | un scénario à 10,4 millions de jetons, et 4 passes par livrable à enjeu (ouverture) |
| Une publication pouvait échapper au test | Claude, Codex | une publication ou un envoi à un tiers est une remise (section 4) |
| Le fil n'avait pas de seuil | Claude, Gemini | il prend le seuil de sa vérification (outillage) |
| Le code livré n'avait pas de lien prescrit vers l'exigence | Codex, Gemini | les opérations nomment exigences et essais, et la descente passe par eux (sections 3 et 4) |
| La consigne d'un relecteur aurait porté l'usage et le fil | Claude | seul un agent qui écrit les reçoit d'emblée (section 3) |
| Le résumé promettait votre accord sur tout travail à enjeu | Claude | « sauf demande claire » y figure (ouverture) |
| Le bilan disait « tous repris » malgré 6 propositions non reprises | Claude | le bilan distingue le défaut et sa reprise (challenge) |
| La descente exigeait une ligne pour la forme, et la remontée oubliait la demande relayée | Codex | les étapes 4 et 5 sont réécrites (section 4) |
| Le relecteur pouvait ne pas recevoir les questions à rejouer | Codex | il en reçoit la liste (section 4) |
| Le contrôle de l'ordre oubliait le fil | Codex | il date la capture et le fil (outillage) |
| Les retraits n'étaient pas rattachés aux ajouts | Codex | une colonne « Règle remplacée » (contreparties) |
| « Travail à enjeu » n'avait pas de critère | Gemini | en partie : une dépense et un livrable pour un tiers attendent toujours ; la reprise d'un défaut se distingue de l'ajout d'une capacité (section 2) |
| La capture et le fil ne tenaient pas sur 2 tours | Gemini | le fil se rattache à la capture d'origine (section 3, mise en œuvre) |
| « Le porteur peut interrompre » supposait une pause | Gemini | « aucune pause » est écrit (section 2) |

### Propositions non reprises telles quelles

- Poser une question dès qu'aucun critère de succès n'est cité, ou dès qu'une capture est entièrement déduite (Claude,
  Gemini) : elle coûterait un aller-retour par demande. La capture déduite s'annonce et se compte, et la question se
  pose quand 2 lectures se discutent.
- Marquer une pause avant toute production dès qu'une pièce est déduite (Gemini) : presque toute capture en porte une.
- Exiger votre accord dès qu'une condition d'enjeu est vraie (Gemini) : votre décision D-312 (a) a retiré ce blocage
  le 22/12. La capture dit désormais si le travail attend, et une dépense ou un livrable pour un tiers attend toujours.
- Tenir la méthode en 800 mots (Gemini) : elle en compte 1 667 avant tout ajout. Le fichier d'outillage à part est
  repris.
- Fondre la fiche de conception d'un document dans le fil (Gemini, Codex) : c'est une autre règle que vos 5 actions.
  Elle est dite dans les limites.
- Relire le code par échantillon mensuel plutôt qu'à chaque remise (Gemini) : Claude et Codex demandaient l'inverse, et
  votre 3e objectif aussi. Le coût de ce choix est dit dans les limites.

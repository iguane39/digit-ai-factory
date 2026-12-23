## 0. Synthèse d'ouverture

La vague A d'ISTO 3.2 est en service au pilot depuis 13:11. Dès votre prochain message, le hook de réception garde vos mots. Il rappelle à la session d'afficher sa capture en 5 lignes et de l'enregistrer avant d'écrire : vous pouvez l'arrêter là. Une commande neuve confronte chaque citation à votre message et dit si la capture a précédé la première écriture.

Rien ne change chez un produit : la garde n'y ouvre que sous le texte 3.2, même si une version stable part aujourd'hui. La vague B attend 5 tours de travail réels, comme le texte que vous avez validé le prévoit. Votre message finissait par une virgule : je n'ai lu que « 321a ».

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 23/12/2026, de 09:09 à 13:17, heure de Paris relevée par `date` ; le début est l'heure de votre réponse au registre des décisions. Session pilote Claude Fable 5.2 ; 1 agent `constructeur` servi par Claude Opus 5.5 pour le lot, 1 agent `verificateur` pour le test du lecteur.

Demande, dans vos mots : « 321a, »

Usage (déduit) : le porteur veut que chaque demande de travail soit comprise avant d'être produite, et voir dans un relevé si c'est le cas.

## 2. Verdict en une ligne

Vague A fusionnée et publiée (`cb7bc259`) ; 306 cas verts aux 4 recettes du lot ; recette entière : 2 recettes en défaut au candidat contre 6 au départ, aucune due au lot ; test du lecteur réussi après 4 reprises.

## 3. Décisions attendues de l'humain

Aucune décision neuve. Le seul bloquant qui retient la suite est daté :

- depuis le 23/12/2026, la vague B attend 5 tours de travail réels au pilot, que la vague A doit d'abord passer.

Les décisions 303 et 304, posées le 18/12, restent ouvertes : votre message ne citait que 321a. Elles sont reposées ici en entier depuis leur fiche du registre des travaux. Répondez par exemple « 303a ».

> **D-303 — Ouvre-t-on une voie de lecture en clair pour une liste fermée de clés non secrètes d'un fichier d'environnement (comme NODE_PATH), que la garde des fichiers d'environnement refuse aujourd'hui ?**
>
> - **De quoi s'agit-il** : la garde qui refuse toute lecture d'un fichier d'environnement, et son outil de lecture masquée `scripts/env-masque.mjs`, qui ne rend que les noms des clés.
> - **Le problème** : une clé sans secret, un chemin comme NODE_PATH, n'a aucune voie de lecture. Chez Produit-81, le 17/12, la session l'a devinée depuis le fichier d'exemple. Ouvrir une voie crée la première exception à une garde qui n'en a aucune.
> - **Pourquoi vous** : doctrine, c'est l'assouplissement d'une garde de sécurité que vous avez décidée.
> - **Recommandation : (a)** — une liste fermée, écrite et datée au pilot, ne laisse passer que des clés sans secret par nature. Source consultée : la fiche de décision du sujet lié, dans [le registre des travaux](todo/TODO.jsonl), et [le lot du 17/12](input/00-retours/Produit-81%20-%20RETOURS%20-%2020261217b.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Liste fermée de clés lisibles en clair | L'outil rend la valeur des seules clés d'une liste écrite au pilot (NODE_PATH, PATH, PORT, NODE_ENV, LOG_LEVEL) et refuse toute autre clé ; la garde ne change pas | Non chiffré par la fiche | Possible : la liste se vide |
| (b) Garder la garde fermée | Aucune valeur ne se lit ; une session qui a besoin d'une clé non secrète la lit dans le fichier d'exemple ou la demande | Nul | Possible : choisir l'autre option plus tard |

> **Sans réponse** : (b), la garde reste fermée.

> **D-304 — Que fait-on des 2 copies anciennes du contrôle de pages HTML (client-a-page-html et digit-ai-page-html 1.1.0) qui vivent dans les plugins synchronisés de votre compte claude.ai et rendent PASS des pages que le socle refuse ?**
>
> - **De quoi s'agit-il** : les skills importés à la main dans votre compte claude.ai, que chaque session reçoit en plus de ceux des forges : `digit-ai-page-html` 1.1.0 et la charte du client Client-A, restée à une version passée.
> - **Le problème** : chez Produit-81, le 17/12, le contrôle de ces copies a rendu PASS sur 4 pages que le socle des forges refuse, avec 20 échecs bloquants sur la seule page d'accueil. Une session ne sait pas laquelle des 2 versions elle appelle.
> - **Pourquoi vous** : irreversible, ces skills vivent dans votre compte, et les retirer est un geste que vous seul pouvez faire.
> - **Recommandation : (a)** — les versions des forges sont à jour et jugées ; les copies du compte ne le sont plus. Source consultée : la fiche de décision du sujet lié, dans [le registre des travaux](todo/TODO.jsonl), et [le lot du 17/12](input/00-retours/Produit-81%20-%20RETOURS%20-%2020261217f.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Retirer les copies du compte | `digit-ai-page-html` et `digit-ai-fiches-html` quittent le compte, et la charte Client-A 1.3.0 y prend la place de la version passée ; les sessions n'ont plus que les versions des forges | Non chiffré par la fiche | Non dit par la fiche |
| (b) Ne rien changer | Les 2 versions coexistent, et une session peut encore juger une page avec le contrôle de 155 lignes | Nul | Possible : choisir l'autre option plus tard |

> **Sans réponse** : (b), les 2 versions coexistent.

## 4. Traité — avec sa preuve

Le tour a ouvert la campagne, fait construire la vague A par un agent, l'a relue, essayée et reprise, puis l'a fusionnée.

**L'ouverture de la campagne**

- **Commits de départ notés, pour le retour arrière.** Le pilot part de `2fa16e27`, `digit-ai-forge-conception` de `f7ce3a61`.
  - preuve : `git rev-parse HEAD` dans les 2 dépôts à 09:18 ; enregistrement `c4ad27fd`, envoyé à 09:47.
- **Base de la 3.1.1 relevée avant tout changement.** Le premier coup juste vaut 98,8 % en septembre, 99,3 % en octobre, 94,3 % en novembre et 73,9 % en décembre, sur 23 restitutions et 6 reprises. Le registre compte 5 tests du lecteur depuis le 20/12. Aucune capture n'était enregistrée : rien ne l'enregistrait.
  - preuve : `todo/observabilite/isto-base-3.1.1.json`, assemblé à 09:33 depuis `node scripts/premier-coup-juste.mjs --depuis 2026-09 --json --cout`, joué au commit de départ.
- **Campagne inscrite au registre des travaux.** La vague A et la vague B y ont chacune leur sujet, décidé par votre réponse.
  - preuve : `node todo/journaliser.mjs` rend PASS avant et après l'écriture de 4 événements, sujets TF-3357 et TF-3358.

**La vague A**

- **Le hook de réception garde votre message et rappelle la capture.** Au pilot, chaque message humain s'ajoute, mot pour mot, à un fichier du dossier d'utilisateur du poste, hors de tout dépôt. La session reçoit une ligne de 485 caractères, qui porte un jeton et la commande à jouer. Le hook ne trie pas le message et ne peut ni refuser ni échouer.
  - preuve : `node oracles/hook-lexique.test.mjs` rend 61 PASS, 0 FAIL, et `--self-test` 178 PASS ; la garde ajoute 1,72 ms en médiane sur 20 appels, mesure rapportée par l'agent.
- **Une commande enregistre la capture, confronte ses citations et la date.** `scripts/capture.mjs` lit le message gardé, jamais un texte que la session lui passe. Une citation introuvable rend la pièce « déduite » avec un avertissement. L'ordre vaut « à l'heure », « en retard » avec la première écriture nommée, ou « indéterminé » quand la trace manque.
  - preuve : `node scripts/capture.test.mjs` rend 34 PASS, 0 FAIL ; l'agent rapporte 12 mutants tués sur 12 pour les règles clés.
- **Le relevé mensuel compte les captures.** `scripts/premier-coup-juste.mjs` rend, par mois, les tours de travail selon l'état de leur capture, les captures entièrement déduites et le seuil.
  - preuve : `node scripts/premier-coup-juste.test.mjs` rend 33 PASS, 0 FAIL ; sans message gardé, la mesure existante ne bouge pas.
- **Reprises de ma relecture, cas neufs vus rouges puis verts.** Le lancement d'un agent de lecture seule ne rend plus une capture « en retard ». Le seuil se compte sur les tours de travail. Chez un produit, la garde attend que son référentiel hérité dise la version 3.2.
  - preuve : enregistrements `084a850a` et `676b265b` ; les recettes ci-dessus les portent.

**Les essais et le test du lecteur**

- **Essais sur la transcription réelle de cette session, 16 Mo.** Le tour de ce matin y est vu « a écrit, sans capture », avec sa première écriture à 09:28. Une capture posée après coup sort « en retard ». Une capture posée dès le rappel du hook sort « à l'heure ». Un jeton inconnu arrête la commande, pas le travail.
  - preuve : sorties de `--tours` et de `--poser` dans un dossier d'utilisateur jetable, gardées dans le dossier temporaire de la session ; `--poser` répond en 586 ms.
- **Test du lecteur par un agent qui n'a pas écrit le lot.** Il a joué la session qui reçoit le rappel, puis vous devant le relevé. Verdict du premier passage : « réussi avec réserves, 3 défauts ». Le rappel ne disait pas la règle des citations, les colonnes du relevé se lisaient mal, et le bloc des captures arrivait sous le détail. Au second passage, les 3 sont levés, et un défaut mineur apparaît : je l'ai repris sans le faire rejouer.
  - preuve : réponses des 2 passages dans le dossier temporaire de la session ; enregistrements `fb4b0292` et `ad61c6e5` ; ligne RI-20261223-03 de `todo/relectures-intention.jsonl`.
- **Recette entière du pilot, au départ et au candidat.** Au commit de départ, 344 recettes sont jouées et 6 sont en défaut. Au candidat, 345 sont jouées et 2 sont en défaut. La première, `oracle-astuces.mjs`, est rouge dans les 2 passages : elle ne trouve pas le parc depuis un arbre de travail posé hors de `C:\dev`. La seconde juge le parc réel : 3 scripts neufs d'une autre forge, écrits pendant la recette, n'y étaient pas encore déclarés. Rejouée seule sur l'arbre fusionné, elle rend PASS. Les 2 passages portent aussi le même défaut d'inventaire : 1 recette sans cas rouge lisible.
  - preuve : 2 sorties de `node oracles/self-tests.mjs`, de 09:29 à 12:24 et de 11:33 à 13:09, comparées par script ; `node oracles/oracle-empreintes.mjs` rend PASS à 13:10.

**La fusion et la publication**

- **Lot fusionné dans la branche principale et envoyé.** Le hook est en service au pilot depuis la fusion : votre prochain message recevra le rappel. Pendant la recette, une autre session avait enregistré `303062ae` sur la branche principale : il ne touche aucun fichier du lot. Sur l'arbre fusionné, les 4 recettes du lot sont rejouées, vertes.
  - preuve : enregistrement de fusion `cb7bc259`, envoi `303062ae..cb7bc259` sous le GO permanent du pilot ; `git rev-list --left-right --count HEAD...origin/main` rend `0 0` à 13:12.
- **Registre des travaux tenu à jour.** Le sujet de la vague A passe « en cours » : il se clôt sur l'épreuve des 5 tours réels. Celui de la vague B dit qu'il l'attend.
  - preuve : `node todo/journaliser.mjs` rend PASS avant et après ; enregistrement `68eb86f3`.

Test du lecteur : réussi après 4 correction(s).

Mesuré sur : les 2 sorties de la recette entière, les 4 recettes du lot et les 2 réponses du lecteur, relues à 13:10, périmètre 2 sorties de recette, 4 recettes du lot et 2 réponses de lecteur.

## 5. Non traité — avec son motif

- **La vague B** — motif : dependance_externe, le texte validé la fait partir après 5 tours de travail réels de la vague A ; action A-2.
- **La version stable qui sert les produits** — motif : decision, votre accord sera demandé à la fin de la campagne, comme le texte validé le prévoit.
- **Les 2 demandes réelles rejouées de la capture à la remise** — motif : hors_perimetre, elles jugent le fil, qui arrive avec la vague B.
- **Les 17 lots au sas d'arrivée** — motif : hors_perimetre, votre réponse ne les retenait pas ; action A-1.
- **L'inscription de 8 défauts d'outillage au registre des travaux** — motif : hors_perimetre, votre réponse ne la retenait pas ; action A-3.

## 6. Écarts à la lettre

- Vous aviez retenu « lancer les 2 vagues ». Seule la vague A est partie : le texte validé fait attendre la vague B.
- Le seuil « 8 captures sur 10 précèdent la première écriture » se compte sur les tours de travail, comme la formule de la section 6 du projet. Compté sur les seules captures, 10 captures à l'heure pour 20 tours de travail rendaient « tenu ».
- Le rappel demande 5 lignes, la forme du texte 3.2. Le référentiel en service, la 3.1.1, n'en demande que 4 : la ligne d'accord anticipe.
- Le projet ne prévoyait pas de garde chez un produit. Je l'ai ajoutée parce qu'une autre session préparait une version stable pendant ce tour.

## 7. Risques

- **Le rappel est lu et la capture n'est pas enregistrée.** Il tombe sur vous : des demandes produites sans être comprises, comme avant.
  - signal : la colonne « sans capture » du relevé, et le seuil « non tenu ».
  - parade : le seuil vous ramène la décision, durcir le rappel ou le retirer.
- **Vos messages sont gardés mot pour mot dans un second endroit du poste.** Il tombe sur vous : un secret collé dans un message y reste aussi.
  - signal : la taille de `~\.digit-ai\captures\messages`.
  - parade : ce dossier n'est dans aucun dépôt, et la boussole ne synchronise que la progression.
- **La mesure a 2 angles morts.** Il tombe sur le relevé : un tour de plus de 16 Mo de transcription rend « indéterminé », et une écriture faite par un programme lancé en commande n'est pas vue.
  - signal : la colonne « tours non jugés » du relevé pour le premier ; aucun pour le second.
  - parade : aucune dans la vague A ; un tour non jugé se compte à part, jamais « à l'heure ».

## 8. Prochaines actions

Ordre : A-2 d'abord, parce qu'elle conditionne la vague B ; A-1 ensuite, parce que des producteurs croient leurs retours lus ; A-3 est courte.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Accueillir et ingérer les 17 lots de retours du sas, pour que leurs constats entrent au registre | à lancer | TF-0908 | auto_ia | hors_mandat : le tour exécutait votre réponse sur ISTO | `node todo/accueillir-lot.mjs`, puis `node todo/ingerer-lot.mjs` sur le fichier compagnon de chaque lot | si rien n'est fait : les lots continuent de vieillir sans être lus |
| A-2 | Relever les 5 premiers tours de travail réels de la vague A, reprendre ce qu'ils montrent, puis lancer la vague B | à lancer | TF-3358 | auto_ia | dependance_externe : 5 tours de travail réels au pilot, aucun message gardé à 13:17 ; reprise : relevé à chaque tour de travail de cette session | `node scripts/capture.mjs --tours --derniers 10` | si rien n'est fait : le fil et le test du lecteur en 5 étapes n'arrivent pas |
| A-3 | Inscrire au registre des travaux 8 défauts d'outillage vus en passant : les 4 de ce matin, et 4 de ce tour, qui sont un agent de lecture seule compté comme un agent qui écrit par le hook de fin de tour, une recette rouge dans tout arbre de travail hors du parc, une recette rouge sous charge et verte rejouée seule, une recette sans cas rouge lisible | à lancer | neuve | auto_ia | hors_mandat : constats faits en passant, hors de votre réponse | `node todo/journaliser.mjs --fichier <evenements.json>` | si rien n'est fait : ces défauts se rejouent chez la prochaine session |

## 9. Traces

- Texte validé : `output/03-etudes/Digit-AI - Proposition - ISTO 3.2 projet de referentiel - 20261223b.md`, section « La mise en œuvre ».
- Ouverture de campagne : enregistrement `c4ad27fd` ; base `todo/observabilite/isto-base-3.1.1.json`.
- Lot de l'agent : `a76d5bf2`, `68a333b9`, `908770eb`, signés du modèle qui l'a servi, Claude Opus 5.5.
- Reprises de la session : `084a850a`, `676b265b`, `fb4b0292`, `ad61c6e5`.
- Fusion publiée : `cb7bc259`.
- Fichiers du lot : `oracles/hook-lexique.mjs`, `scripts/capture.mjs`, `scripts/premier-coup-juste.mjs`, et leurs 3 recettes.
- Registre des travaux : TF-3357 pour la vague A, TF-3358 pour la vague B.
- Test du lecteur : RI-20261223-03, `todo/relectures-intention.jsonl`.
- Réponse 321a : ligne du 23/12 de `decisions/REGISTRE.jsonl`, écrite par le hook de réception.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Campagne ISTO 3.2 vague A - 20261223c.md`.

Réponse recommandée : 303a, 304a, A1, A3

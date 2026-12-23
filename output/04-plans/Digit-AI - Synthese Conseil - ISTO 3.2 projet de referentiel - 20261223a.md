## 0. Synthèse d'ouverture

Le projet de référentiel ISTO 3.2 est écrit, et il vous attend. Il fait revenir la transposition sous la forme d'un fil d'une page, déclenche la capture à la réception de votre demande et fait suivre ce fil dans les 2 sens par un relecteur. Le Trio l'a relu 3 fois. À chaque passage, ses 3 membres décideraient à votre place « valider avec changements » : je ne vous recommande donc pas de l'appliquer en entier aujourd'hui. Sa première vague peut partir seule, parce qu'elle câble une règle déjà écrite et relève la base de mesure. Rien n'est appliqué ; la décision D-321 vous revient.

Livré : [ISTO 3.2, projet de référentiel corrigé](output/03-etudes/Digit-AI%20-%20Proposition%20-%20ISTO%203.2%20projet%20de%20referentiel%20-%2020261223b.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Proposition - ISTO 3.2 projet de referentiel - 20261223b.md)

## 1. En-tête d'identification

Conseil sur le pilot `digit-ai-factory`, le 23/12/2026, de 07:11 à 08:36, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 3 agents `relecteur`, et Codex et Gemini lancés 3 fois par le Trio.

Demande, dans vos mots : « 320a »

Usage (déduit) : le porteur valide, amende ou refuse le texte d'ISTO 3.2 avant toute application.

## 2. Verdict en une ligne

Projet à PASS pour `oracle-ecriture` et CONFORME au lanceur de `quality-oracles` (7 PASS) ; 3 passages du Trio, tous « valider avec changements » ; test du lecteur réussi après 48 reprises, les 16 dernières non rejouées.

## 3. Décisions attendues de l'humain

Répondez par exemple « 321b ». Les décisions 303 et 304, posées le 18/12, sont reposées ici en entier depuis leur fiche du registre des travaux.

> **D-321 — Validez-vous le texte d'ISTO 3.2 pour qu'il s'applique au pilot et à forge-conception ?**
>
> - **De quoi s'agit-il** : le projet de référentiel écrit sur votre réponse 320a. Il ajoute à `references/INTENTION.md` la capture à la réception, le fil (stratégie, tactique, opérations) et sa vérification dans les 2 sens. Il range les contrôles dans un fichier à part et touche un fichier de `digit-ai-forge-conception`.
> - **Le problème** : après 3 passages, les 3 membres du Trio décident encore « valider avec changements », avec des notes de 64, 70 et 66 sur 100. La méthode grossit de 73 %, et 3 de ses 5 ajouts ne retirent aucune règle. Un texte de méthode qui se contredit ferait agir les sessions de travers.
> - **Pourquoi vous** : doctrine, c'est une loi du noyau, et votre accord assume des ajouts sans contrepartie.
> - **Recommandation : (b)** — la vague A câble une règle qui existe déjà, « Capturer avant de produire », et relève la base de mesure : elle ne dépend pas du texte. Le texte, lui, n'a pas encore passé un test du lecteur sans demande de changement. Source consultée : [le projet](output/03-etudes/Digit-AI%20-%20Proposition%20-%20ISTO%203.2%20projet%20de%20referentiel%20-%2020261223b.md), sections « La mise en œuvre » et « Les limites du projet ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Valider le texte et lancer les 2 vagues | La campagne applique tout le projet au pilot et à forge-conception ; les produits héritent à la version stable suivante, sur votre accord | Moyen × moyen | Possible : les enregistrements des 2 dépôts s'annulent |
| (b) Lancer la vague A, reprendre le texte | Le rappel de capture et la mesure de base s'installent et s'éprouvent sur 5 tours réels ; je reprends le texte sur les demandes du Trio et vous le représente avant la vague B | Simple × court | Possible : le rappel se retire par l'annulation de ses enregistrements |
| (c) Dicter vos changements | Vous dites ce qu'il faut changer au texte ; rien ne s'applique avant | Selon vos changements | Possible : rien n'est appliqué |
| (d) Ne rien appliquer | ISTO 3.1.1 reste en service ; le projet reste une étude | Nul | Possible : choisir une autre option plus tard |

> **Sans réponse** : (d), rien ne change dans ISTO.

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

Le tour a écrit le projet, l'a fait relire 3 fois par le Trio et l'a repris après chaque passage.

**Le projet**

- **Projet écrit sur votre réponse 320a, lue au registre des décisions.** Il porte le texte complet de la méthode, celui de son outillage, les changements phrase par phrase, un plan en 2 vagues et 11 limites.
  - preuve : `oracle-ecriture` PASS ; lanceur de `quality-oracles` CONFORME à 7 PASS sur le fichier livré ; ligne de réponse du 23/12 dans `decisions/REGISTRE.jsonl`.
- **Méthode et outillage séparés, sur la demande du Trio.** La méthode compte 2 884 mots contre 1 667 aujourd'hui, hors contrôles et tableaux d'histoire, soit 73 % de plus. L'outillage, 633 mots, irait dans un fichier à part.
  - preuve : comptes rejoués par `wc` sur `references/INTENTION.md` et sur les 2 parties du projet.
- **Contreparties dites telles qu'elles sont.** Sur les 5 ajouts, 2 prennent la place d'une règle en vigueur et 3 n'en retirent aucune. Les 3 relectures à verdict que le projet retire étaient déjà délaissées : 232 emplois avant le 20/12, 2 depuis.
  - preuve : `todo/relectures-intention.jsonl`, 381 lignes à l'ouverture du tour, comptées par point et par date.

**Les 3 passages du Trio**

- **Premier passage, challenge à charge de la première version.** Claude, tenu par un agent `relecteur` distinct de l'auteur, Codex et Gemini ont rendu 57 constats, tous retrouvés à la source. L'arbitrage à l'aveugle en retient 37 défauts, dont 13 graves, et n'en écarte aucun. 13 viennent des seuls Codex et Gemini.
  - preuve : `trio.mjs clore` PASS sur la demande `29da84147d68` du journal d'arbitrage du poste ; `trio.mjs livrer` y déclare les 37 défauts repris.
- **Deuxième et troisième passages, tests du lecteur.** Les notes d'adéquation à vos 3 objectifs passent de 55, 64 et 54 au premier passage à 64, 70 et 66 au troisième. Au troisième, les 3 membres ont pu décider avec le seul document. Ils relevaient encore 24 remarques sur 16 sujets, reprises dans la version livrée sans être rejouées.
  - preuve : sorties des 3 passages dans le dossier temporaire de la session ; annexe du projet, qui liste chaque défaut et sa reprise.
- **Changements dus au Trio.** Une modification de code devient un livrable relu avant remise. Un seuil manqué ramène la décision à vous au lieu de retirer un contrôle. La campagne passe de 1 bloc à 2 vagues.
  - preuve : sections 4 et 6 de la méthode, et section « La mise en œuvre » du projet.

**Les registres et la publication**

- **Décision D-321 réservée, test du lecteur consigné.** Le numéro suit le dernier affiché, 320.
  - preuve : `node scripts/reserver-decision.mjs --verifier` rend PASS, 0 doublon sur 315 entrées ; ligne RI-20261223-02 de `todo/relectures-intention.jsonl`.
- **Version challengée rangée, version reprise livrée à l'indice suivant.** Une autre session du poste avait pris l'indice « a » du jour dans `output/03-etudes`. La version challengée est allée dans `old/`, et la version reprise porte l'indice « b ».
  - preuve : `references/RENOMMAGES-LIVRABLES.jsonl`, ligne du 23/12 ; `node scripts/allouer-indice.mjs` rend « b ».
- **Projet enregistré et publié.** L'enregistrement porte les 2 versions, leurs journaux de contrôle, les registres et les index. Au registre des relectures, seule ma ligne est partie : celle d'une autre session attend son propre enregistrement.
  - preuve : enregistrement `c9adf0df`, envoi `db3a0d54..c9adf0df` sous le GO permanent du pilot ; `git rev-list --left-right --count HEAD...origin/main` rend `0 0` à 08:32.

Test du lecteur : réussi après 48 correction(s).

Mesuré sur : les 3 passages du Trio, le référentiel en service et le projet livré, relus à 08:30, périmètre 9 réponses de relecteur et 2 fichiers.

## 5. Non traité — avec son motif

- **L'application du texte** — motif : decision, elle attend D-321.
- **Un 4e passage des relecteurs après les 16 dernières reprises** — motif : hors_perimetre, la boucle est bornée à 3 passages ; l'état est rendu avec son historique.
- **La réédition de la fiche du 22/12** — motif : hors_perimetre, elle écrit « 20 règles bloquantes » quand 16 bloquaient ; le projet porte le compte juste, et la fiche a servi sa décision.
- **Les 13 lots au sas d'arrivée** — motif : hors_perimetre, votre réponse ne les retenait pas ; action A-1.
- **L'inscription de 4 défauts d'outillage au registre des travaux** — motif : hors_perimetre, votre réponse ne la retenait pas ; action A-3.

## 6. Écarts à la lettre

- Vous aviez retenu « les 5 actions de la fiche et leurs contreparties ». Le projet ne trouve de contrepartie active que pour 2 ajouts sur 5, et le dit.
- Le projet porte 3 choses que la fiche n'avait pas, sur la demande du Trio : un fichier d'outillage à part, 3 seuils fixés d'avance, une campagne en 2 vagues.
- L'option retenue prévoyait un challenge du Trio. Il y en a eu 1, suivi de 2 tests du lecteur.
- La fiche du 22/12 et ma restitution du même jour écrivaient « 20 règles bloquantes ». Recompté au commit `ef60b1c8` : 20 règles, dont 16 bloquaient et 4 mesuraient.
- Ma synthèse du 22/12 disait les options des décisions 303 et 304 absentes de ce poste. Elles sont au registre des travaux, et reposées plus haut.

## 7. Risques

- **Une méthode appliquée avec ses contradictions ferait agir les sessions de travers.** Il tombe sur vous : des livrables à reprendre.
  - signal : un 4e passage du Trio qui demande encore des changements.
  - parade : l'option qui ne lance que la vague A, et un texte repris avant la vague B.
- **Le relecteur sur chaque livrable, code compris, coûte à chaque remise.** Il tombe sur vous : 10,4 millions de jetons par mois dans le scénario du projet, non mesuré.
  - signal : la médiane d'une passe au-dessus de 60 000 jetons.
  - parade : le seuil du projet, qui vous ramène la décision.

## 8. Prochaines actions

Ordre : A-2 d'abord, parce que votre réponse à D-321 la débloque ; A-1 ensuite, parce que des producteurs croient leurs retours lus ; A-3 est courte.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Accueillir et ingérer les 13 lots de retours du sas, pour que leurs constats entrent au registre | à lancer | TF-0908 | auto_ia | hors_mandat : le tour exécutait votre réponse sur ISTO | `node todo/accueillir-lot.mjs`, puis `node todo/ingerer-lot.mjs` sur le fichier compagnon de chaque lot | si rien n'est fait : les lots continuent de vieillir sans être lus |
| A-2 | Lancer la vague A d'ISTO 3.2, puis reprendre le texte sur les demandes du Trio et vous le représenter | à lancer | D-321 | auto_ia | dependance_bloc_3 : attend votre réponse à D-321 | projet du 23/12, section « La mise en œuvre » | si rien n'est fait : la capture reste sans déclencheur, et le texte sans suite |
| A-3 | Inscrire au registre des travaux 4 défauts d'outillage vus en passant : 2 de numérotation, un lien lu comme un pourcentage, une ligne de relecture attribuée à une autre session | à lancer | neuve | auto_ia | hors_mandat : constats faits en passant, hors de votre réponse | `node todo/journaliser.mjs --fichier <evenements.json>` | si rien n'est fait : ces défauts se rejouent chez la prochaine session |

## 9. Traces

- Projet : `output/03-etudes/Digit-AI - Proposition - ISTO 3.2 projet de referentiel - 20261223b.md`.
- Version challengée : `output/03-etudes/old/Digit-AI - Proposition - ISTO 3.2 projet de referentiel - 20261223a.md`.
- Enregistrement publié : `c9adf0df`.
- Question D-321 posée au porteur, qui tranche ; elle est inscrite au registre des décisions du pilot, `decisions/REGISTRE.jsonl`.
- Test du lecteur : RI-20261223-02, `todo/relectures-intention.jsonl`.
- Challenge du Trio : demande `29da84147d68`, journal d'arbitrage du poste.
- Sources relues : `references/INTENTION.md` (3.1.1, et 2.1.0 au commit `ef60b1c8`), `output/03-etudes/Digit-AI - Constat et precos - ISTO face a ses 3 objectifs - 20261222k.md`, `output/03-etudes/Digit-AI - Revue - Challenge de la methode ISTO par le Trio - 20261220a.md`.
- Oracles : `oracle-ecriture` PASS, lanceur de `quality-oracles` CONFORME.
- Synthèse : `output/04-plans/Digit-AI - Synthese Conseil - ISTO 3.2 projet de referentiel - 20261223a.md`.

Réponse recommandée : 321b, 303a, 304a, A1, A3

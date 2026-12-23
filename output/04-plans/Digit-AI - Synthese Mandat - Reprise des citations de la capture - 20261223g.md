## 0. Synthèse d'ouverture

Rien ne vous est demandé de plus. Une autre session du pilot m'a signalé 2 défauts dans les fichiers de la vague A. Le premier est réel : une pièce de capture pouvait sortir « citée » sur une seule lettre. Il est repris et publié. Le second, une collision de jetons entre 2 sessions, reste tel quel : la commande l'annonce déjà.

Vos 3 actions du tour précédent gardent leur état : la vague B attend toujours 2 tours de travail réels.

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 23/12/2026, de 18:22 à 18:37, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, sans agent.

Demande : aucune de votre part depuis « A1, A2, A3 ». Le tour répond au message d'une autre session du pilot, dans ses mots : « elle accepte toute sous-chaîne, même d'une lettre ou dans l'ordre inverse, donc une pièce déduite peut passer pour citée ».

Usage (relayé) : la session du diagnostic veut que la mesure des captures reste juste ; vous lisez ensuite un relevé qui ne compte « citée » que des mots de votre message.

## 2. Verdict en une ligne

Défaut rejoué puis repris : recette de la capture à 37 PASS, 0 FAIL ; enregistrement `25534cff` publié ; la recette entière du pilot n'est pas rejouée.

## 3. Décisions attendues de l'humain

Aucune décision neuve. Le seul bloquant qui retient la suite est daté :

- depuis le 23/12/2026, la vague B attend 5 tours de travail réels au pilot, et 3 sont relevés à 18:22.

3 décisions restent ouvertes. Les décisions 303 et 304, posées le 18/12, sont reposées en entier depuis leur fiche du registre des travaux. La décision 323, posée ce jour par votre session du banc du Trio, est reposée telle que sa synthèse l'écrit. Chaque tableau se lit par ligne : une option, ce qui se passe si vous la choisissez, son coût et son retour arrière. Répondez par exemple « 303a ».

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

> **D-323 — Après le premier passage du banc, quelle voie par défaut gardez-vous pour une relecture du Trio : Claude, Codex et Gemini, ou Claude et un seul tiers ?**
>
> - **De quoi s'agit-il** : le réglage par défaut du skill `delegue-a-codex-et-gemini`, qui lance aujourd'hui Codex et Gemini ensemble à chaque relecture. L'étude du 22/12 avait posé la règle : le Trio complet reste la voie par défaut s'il retrouve au moins 10 points de rappel de plus que Claude et un seul tiers.
> - **Le problème** : la règle, appliquée telle quelle, dit « un seul tiers suffit » : l'écart est de -1,7 point, et Claude avec Gemini fait le meilleur score. Mais le banc plafonne à 93,3 % pour Claude seul, et les attelages tiennent dans 2 défauts d'écart sur un seul tirage.
> - **Pourquoi vous** : arbitrage, c'est vous qui avez défini le Trio comme Claude, Gemini et Codex ensemble, et la règle de décision vient d'une étude que vous avez validée.
> - **Recommandation : (a)** — un banc saturé ne départage pas des attelages à 1 défaut près ; le durcir coûte peu et rend la décision suivante solide. Source consultée : [la note de résultats](output/03-etudes/Digit-AI%20-%20Note%20-%20Premier%20passage%20du%20banc%20du%20Trio%20-%2020261223c.md), sections « Les chiffres par attelage » et « Les limites de cette mesure ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Durcir le banc, puis rejouer avant de décider | Le Trio complet reste la voie par défaut. Le corpus reçoit des défauts plus fins, le banc se rejoue sur 2 tirages, et la décision se reprend sur ces chiffres | Moyen × moyen ; repère mesuré : ce premier passage a pris 20 agents Claude et 85 minutes de tirages sur vos abonnements, 2 tirages par cas en demandent environ le double | Possible : le corpus actuel reste dans le skill, sous `references/banc/` de `digit-ai-forge-agents` |
| (b) Passer à Claude et Gemini par défaut dès maintenant | Une relecture ne lance plus que Gemini ; Codex reste disponible sur demande. Les relectures durent autant, avec moins de faux constats à écarter | Simple × court | Possible : un réglage du skill |
| (c) Garder le Trio complet, sans rejouer | Rien ne change ; l'effort des relecteurs et leurs angles, que le lot 3 doit régler, se décident sans mesure plus fine | Nul | Possible : choisir une autre option plus tard |

> **Sans réponse** : (c), le Trio complet reste la voie par défaut et le banc reste tel quel.

## 4. Traité — avec sa preuve

Le tour a rejoué le défaut signalé, l'a repris avec ses cas de recette, puis l'a publié.

- **Défaut rejoué avant d'y toucher.** La confrontation des citations cherchait une sous-chaîne. Sur 5 essais, 3 sortaient faux : une lettre seule, un morceau de mot et des fragments dans l'ordre inverse étaient dits « retrouvés ». Une capture entièrement déduite pouvait donc ne pas s'annoncer.
  - preuve : rejeu en lecture seule de `citationRetrouvee` sur le fichier publié, à 18:22.
- **Citation cherchée sur des mots entiers, dans l'ordre du message.** Un mot seul de moins de 4 lettres, sans chiffre, est dit trop court. Vos sélecteurs courts, comme « A1 » ou « 321a », restent retrouvés.
  - preuve : `node scripts/capture.test.mjs` rend 34 PASS et 3 FAIL avant le code, 37 PASS et 0 FAIL après ; `node scripts/premier-coup-juste.test.mjs` rend 33 PASS ; le rejeu des 5 essais sort juste.
- **Reprise enregistrée, publiée et inscrite au registre.** Le sujet de la vague A garde son état « en cours » et dit cette reprise.
  - preuve : enregistrements `25534cff` et `8bd400c8`, envoi `24af6fa4..8bd400c8` sous le GO permanent du pilot ; `git rev-list --left-right --count HEAD...origin/main` rend `0 0` à 18:31.
- **Capture de cette reprise enregistrée avant toute écriture, et entièrement déduite.** La demande vient d'une autre session : aucune pièce ne cite vos mots, et la commande l'annonce. J'ai avancé sans votre accord parce que la reprise est réversible et couverte par votre réponse 321a.
  - preuve : capture C-fef9d922-2, révision de la capture du tour précédent.
- **Session d'origine prévenue.** Elle sait que le premier défaut est repris et que le second reste tel quel. Dans son message, K2 (son repère pour le défaut de confrontation des citations) et K3 (son repère pour la collision de jetons entre sessions) nomment les 2 défauts.
  - preuve : message envoyé à 18:31, reçu par sa boîte ; son texte suit.

```text
Information de la session « Version d'ISTO », sans demande : votre défaut K2 est repris dans `scripts/capture.mjs` (enregistrement 25534cff, publié à 18:31 le 23/12). Rejoué avant la reprise : une lettre seule, un morceau de mot et des fragments dans l'ordre inverse sortaient « retrouvés ». Désormais la citation se cherche sur des mots entiers, dans l'ordre du message, et un mot seul de moins de 4 lettres sans chiffre est dit trop court ; capture.test 37 PASS. Si vous avez inscrit K2 en candidat, vous pouvez y citer cet enregistrement ; je l'ai noté à l'avancement de TF-3357. K3 (collision de jetons sur 8 caractères) reste tel quel : la commande retient la session la plus récente et le dit en avertissement. Pour vos indices : j'ai pris c et d dans output/04-plans, et je prends le suivant libre pour ma prochaine synthèse. La vague B d'ISTO 3.2 touchera `oracles/hook-ouverture.mjs` plus tard : je repartirai de votre fusion. Rien à répondre.
```

Mesuré sur : `scripts/capture.mjs`, ses 2 recettes et le relevé des tours, relus à 18:26, périmètre 5 essais, 37 cas et 3 tours.

## 5. Non traité — avec son motif

- **La collision de jetons entre 2 sessions** — motif : hors_perimetre, le risque est faible et la commande retient déjà la session la plus récente en le disant.
- **La recette entière du pilot sur cette reprise** — motif : hors_perimetre, la reprise touche 1 fonction et ses 2 recettes sont rejouées ; la prochaine recette entière la couvrira.
- **La vague B** — motif : dependance_externe, 3 tours de travail réels sur 5 ; action A-3.
- **La barrière contre le retour des noms de tiers** — motif : hors_perimetre, elle attend votre « A1 » ; action A-1.
- **Le tri des 31 candidatures** — motif : hors_perimetre, il attend votre « A2 » ; action A-2.

## 6. Écarts à la lettre

- Aucun message de vous n'ouvre ce tour : j'ai agi sur le signalement d'une autre session, dans un lot que vous aviez validé.
- Les 3 captures déjà enregistrées gardent leur marque : la règle neuve ne juge que les captures à venir.

## 7. Risques

- **Une citation juste mais très courte est refusée.** Il tombe sur la session : un mot seul de 3 lettres, sans chiffre, ne compte plus.
  - signal : l'avertissement « citation trop courte » de la commande.
  - parade : citer 2 mots ; la capture s'enregistre quand même.
- **La reprise n'a pas passé la recette entière.** Il tombe sur le pilot : un effet de bord hors des 2 recettes rejouées ne serait vu qu'à la prochaine recette entière.
  - signal : un rouge neuf à cette recette.
  - parade : la fonction n'est appelée que par la commande de capture.

## 8. Prochaines actions

Ordre : A-1 d'abord, parce qu'un lot du même produit peut arriver ce soir ; A-2 ensuite, parce que 31 retours attendent leur tri ; A-3 attend 2 tours.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Faire refuser par l'accueil un lot dont un nom relevé n'est ni remplacé par un rôle ni déclaré faux positif, et le dire dans le gabarit des lots | à lancer | TF-3401 | auto_ia | hors_mandat : correction d'un sujet du registre, hors du signalement traité | `todo/accueillir-lot.mjs`, `todo/noms-de-personnes.mjs`, `gabarits/RETOURS-FORGES.md` | si rien n'est fait : le prochain lot de ce produit republie des noms de tiers si la session ne les voit pas |
| A-2 | Trier les 31 candidatures sous la règle des décisions : créer les 14 classes proposées, lire les 8 récidives, router chaque sujet | à lancer | TF-3367 | auto_ia | hors_mandat : tri du registre, que le mot « TODO » lance en entier | `node todo/journaliser.mjs --fichier <evenements.json>` | si rien n'est fait : les producteurs attendent une suite à leurs retours |
| A-3 | Relever les 2 tours de travail réels qui manquent, reprendre ce qu'ils montrent, puis lancer la vague B | à lancer | TF-3358 | auto_ia | dependance_externe : 2 tours de travail réels de plus au pilot ; reprise : relevé à chaque tour de travail de cette session | `node scripts/capture.mjs --tours --derniers 10` | si rien n'est fait : le fil et le test du lecteur en 5 étapes n'arrivent pas |

## 9. Traces

- Signalement : message de la session du diagnostic SWOT, reçu à 18:22, revue de code du 23/12.
- Reprise : `scripts/capture.mjs` en 1.0.1, `scripts/capture.test.mjs`, enregistrement `25534cff`.
- Registre des travaux : avancement de TF-3357, enregistrement `8bd400c8`.
- Capture du tour : C-fef9d922-2, dossier d'utilisateur du poste.
- Restitution précédente : `output/04-plans/Digit-AI - Synthese Mandat - Retours du sas et vague A - 20261223d.md`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Reprise des citations de la capture - 20261223g.md`.

Réponse recommandée : 303a, 304a, 323a, A1, A2

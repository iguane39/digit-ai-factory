---
role: synthèse du mandat « second passage du banc du Trio », joué le 24/12/2026 sur un corpus durci, 2 tirages et 3 arbitrages ; résultats, décision D-329 posée, versions 1.26.0 et 1.26.1 du skill publiées
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

## 0. Synthèse d'ouverture

Le banc du Trio est durci et rejoué sur 2 tirages, comme vous l'avez demandé. Il départage maintenant : Claude seul retrouve 46 défauts plantés sur 60, Claude avec Gemini 51,2 en moyenne, le Trio complet 52,0. Codex n'ajoute donc presque rien à Claude et Gemini, loin des 10 points que votre règle demandait. Il vous revient de choisir entre passer à Claude avec Gemini par défaut, ce que je recommande, et garder le Trio complet. Le passage a aussi montré où se perd le plus : dans le tri fait par Claude, qui écarte jusqu'à 6 vrais défauts selon l'agent qui trie.

Livré : [Note - Second passage du banc du Trio](output/03-etudes/Digit-AI%20-%20Note%20-%20Second%20passage%20du%20banc%20du%20Trio%20-%2020261224g.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Note - Second passage du banc du Trio - 20261224g.md)

## 1. En-tête d'identification

Mandat de mesure sur le skill `delegue-a-codex-et-gemini` de la forge `digit-ai-forge-agents`, versions 1.26.0 puis 1.26.1, clos le 24/12/2026 à 15:01, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 1 agent `constructeur`, 34 agents Claude pour le banc, 3 agents `relecteur` pour la note ; Codex et Gemini sur 24 demandes réelles.

Demande, dans vos mots : « 326a, 324c, 325b, 323a, 303a, 304a »

Usage : le porteur lit les chiffres du banc pour trancher la voie par défaut du Trio, puis règle le lot 3 de l'étude du 22/12.

## 2. Verdict en une ligne

Banc joué sur 6 attelages, 12 cas, 2 tirages et 3 arbitrages, 0 rapprochement douteux restant : 46 défauts plantés retrouvés sur 60 pour Claude seul, 51,2 pour Claude et Gemini, 52,0 pour le Trio, soit 1,4 point d'écart pour un seuil de 10 ; note CONFORME au lanceur de `quality-oracles` (4 PASS, 3 SKIP, 0 échec).

## 3. Décisions attendues de l'humain

Répondez par exemple « 329b ».

> **D-329 — Après le second passage du banc, sur 2 tirages, quelle voie par défaut gardez-vous pour une relecture du Trio : Claude, Codex et Gemini, ou Claude et Gemini ?**
>
> - **De quoi s'agit-il** : le réglage par défaut du skill qui confie une relecture à Codex et à Gemini, `delegue-a-codex-et-gemini`. Il lance aujourd'hui les 2 tiers à chaque relecture.
> - **Le problème** : la règle de l'étude du 22/12 garde le Trio complet s'il retrouve 10 points de rappel de plus que Claude avec un seul tiers. Sur 3 arbitrages par tirage, il en retrouve 1,4 de plus. La règle désigne Claude et Gemini ; l'appliquer change ce que « le Trio » lance par défaut.
> - **Pourquoi vous** : arbitrage, c'est vous qui avez défini le Trio comme Claude, Gemini et Codex ensemble, et la règle des 10 points vient d'une étude que vous avez validée.
> - **Recommandation : (b)** — la règle et la mesure s'accordent : Codex ajoute 1 défaut sur 60, pour un coût en abonnement, en calcul et en tri. Source consultée : [la note de résultats](output/03-etudes/Digit-AI%20-%20Note%20-%20Second%20passage%20du%20banc%20du%20Trio%20-%2020261224g.md), sections « Les chiffres par attelage » et « Les 4 faits nets ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Garder le Trio complet par défaut | Rien ne change dans le skill. La règle des 10 points n'est pas appliquée | Aucun travail. À l'usage : votre abonnement Codex à chaque relecture, 89 secondes de calcul de plus par document, 41 à 45 groupes de constats de plus à trier par 12 relectures | Possible : choisir (b) plus tard, sur la même mesure |
| (b) Passer à Claude et Gemini par défaut | Une relecture ne lance plus que Gemini ; Codex reste disponible sur demande. D'après ce passage : 0,8 défaut retrouvé de moins sur 60 en moyenne, et 1,3 faux constat retenu de moins par 12 relectures ; plus de recours si Gemini ne répond pas, ce que ce passage n'a pas mesuré | Simple × court, soit un réglage du skill et sa recette | Possible : un réglage du skill |

> **Sans réponse** : rien ne change dans le skill, le Trio complet reste la voie par défaut, contre la règle des 10 points.

## 4. Traité — avec sa preuve

Les chiffres viennent du bilan du banc et des notes de ses 2 copies, relus à 14:55, dans des dossiers de travail hors de tout dépôt.

- Banc durci, version 1.26.0 du skill : corpus version 3, second tirage, durée de Claude mesurée par le banc. Recette complète à 100 PASS, 0 FAIL, finie à 13:37. Publiée de `dc00b69` à `823a822`.
- Tirages réels : 24 demandes à Codex et à Gemini, de 12:28 à 13:55, toutes revenues avec un retour arbitrable.
- Premier arbitrage : 72 arbitrages et 24 avis d'arbitre neuf, écrits par 8 agents ; les 72 fichiers acceptés par le banc sans retouche.
- Défaut du banc trouvé en route : une décision de rapprochement s'appliquait aux 2 tirages d'un tiers. Recette rouge sur l'ancien code, 29 PASS et 1 FAIL, verte sur le neuf, 30 PASS. Version 1.26.1 publiée à `f052c42`, envoi relu par `git rev-list` à `0 0`, installée sur les 2 profils du poste.
- Rapprochement avec la vérité du banc : 145 rapprochements douteux à la première notation, 0 après 49 décisions motivées de 3 agents juges.
- Premier arbitrage, sur 60 défauts : Claude seul 46, Claude en 2 passes 46, Claude et Codex 48 puis 50, Claude et Gemini 51 puis 48, le Trio 53 puis 54, le Trio avec arbitre neuf 53 puis 52.
- Arbitrage rejoué 2 fois par 8 agents neufs, sur les mêmes relectures : Claude et Gemini 51, 52, 53 puis 48, 51, 52 ; le Trio 53, 51, 48 puis 54, 54, 52. Les 96 fichiers acceptés sans retouche.
- Avant arbitrage, Claude et Gemini tiennent 53 défauts aux 2 tirages et le Trio 54. Les 12 arbitrages écartent 23 vrais défauts, de 0 à 6 chacun.
- Registre : 4 sujets du banc clos sur leurs gains constatés, 3 sujets neufs en candidats.

Test du lecteur : réussi après 15 correction(s). Un agent relecteur, qui ne recevait que la note et son fichier de mesures, l'a relue 3 fois. Au dernier passage : 228 chiffres recomptés, aucun faux ; 5 corrections de lecture, toutes reprises, sans quatrième passage.

Mesuré sur : `bilan.json` et les notes du dossier de travail du banc et de ses 2 copies, relus à 14:55, périmètre 12 cas, 6 attelages, 2 tirages et 3 arbitres pour 2 attelages.

## 5. Non traité — avec son motif

- La correction des documents par chaque attelage — motif : hors_mandat, votre réponse demandait le rappel sur 2 tirages ; les régressions restent celles du premier passage.

## 6. Écarts à la lettre

- Vous avez demandé 2 tirages. J'ai ajouté 2 arbitrages rejoués par tirage, que vous n'aviez pas nommés : le premier arbitrage donnait 6,7 points d'écart, et la relecture de la note a montré qu'il tenait à l'agent qui triait.
- Ma première version de la note recommandait de garder le Trio complet. Les arbitrages rejoués l'ont démentie avant la remise.
- Le rappel de Claude seul est à 76,7 % après le rapprochement, pour une cible de 50 à 70 %. Je n'ai pas durci une troisième fois : 14 défauts restent à gagner sur 60.
- J'avais d'abord lancé les relecteurs de Claude avec une consigne qui les aidait. Je les ai arrêtés au bout d'une minute et relancés avec la seule consigne du banc.

## 7. Risques

- Le corpus a été durci contre Claude : l'avantage des tiers sur Claude seul y est plus grand que sur un livrable pris au hasard. Signal : le bilan de vos demandes réelles. Parade : lire les 2 mesures ensemble.
- 3 arbitres donnent un ordre de grandeur, pas une loi : au second tirage, le Trio garde 3 défauts de plus que la paire. Signal : un nouveau passage du banc. Parade : l'action A-8, qui traite le tri lui-même.
- Les dossiers de travail du banc vivent hors dépôt, sous un dossier temporaire du disque. Signal : un nettoyage du disque. Parade : le bilan, les 3 arbitrages et les 49 décisions sont copiés dans le fichier de mesures posé à côté de la note.

## 8. Prochaines actions

Ordre : A-9 d'abord, parce qu'elle applique votre réponse ; A-8 ensuite, parce que le tri pèse plus que l'attelage ; A-7 enfin, parce qu'elle ne dépend d'aucune des 2.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-9 | Appliquer votre choix sur la voie par défaut : un réglage du skill et sa recette pour (b), rien à changer pour (a) | à lancer | TF-3406 | auto_ia | dependance_bloc_3 : attend votre réponse à D-329 | `references/modeles-tiers.json` du skill | si rien n'est fait : le Trio complet reste la voie par défaut, contre la règle |
| A-8 | Écrire dans le skill une règle de tri qui garde un constat tant qu'aucune preuve relue à la source ne le dément | à lancer | TF-3451 | auto_ia | gate_gouvernance : la règle change le parcours du Trio que vos décisions 314 et 315 ont validé | `references/lanceur.md` et `scripts/confronter.mjs` du skill | si rien n'est fait : le tri continue d'écarter 1,9 vrai défaut par 12 relectures |
| A-7 | Lancer l'étude « Fonctionnement du Trio par phases » avec le prompt 20261224c | à lancer | D-328 | auto_ia | hors_mandat : votre message « 328b, 327b » ne nomme pas cette action | `output/04-plans/Digit-AI - Prompt - Fonctionnement du Trio par phases - 20261224c.md` | si rien n'est fait : votre question sur la pertinence reste sans réponse |

## 9. Traces

- Note de résultats : `output/03-etudes/Digit-AI - Note - Second passage du banc du Trio - 20261224g.md`, et son fichier de mesures `.md.mesures.json`.
- Forge `digit-ai-forge-agents`, `main` publié à `f052c42` : commits `6f409fa`, `aa223b1`, `823a822`, `f052c42`.
- Dossiers de travail du banc : `C:\tmp\banc-trio-20261224c`, et ses copies `C:\tmp\banc-trio-20261224c-r1` et `C:\tmp\banc-trio-20261224c-r2`.
- Décision D-329 : `decisions/REGISTRE.jsonl`.
- Registre : TF-3406, TF-3407, TF-3408, TF-3445, TF-3449, TF-3450, TF-3451 de `todo/TODO.jsonl`.

Réponse recommandée : 329b, A8

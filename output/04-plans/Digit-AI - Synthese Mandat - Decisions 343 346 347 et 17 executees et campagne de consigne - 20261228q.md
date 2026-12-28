---
destinataire: humain
---

# Synthèse Mandat — décisions 343, 346, 347 et 17 exécutées, campagne de consigne jouée (28/12/2026)

## 0. Synthèse d'ouverture

Vos 4 réponses sont exécutées, la quatrième sans le banc de l'autre poste, qui reste à extraire là-bas. La campagne de la boucle d'amélioration a rendu un signal : une proposition bat la consigne en place de 4 cas sur 20, sans en perdre. Elle n'entre pas en service sans vous : c'est la décision D-350.

- 343b : rien ne change, vos clips se publient au cas par cas.
- 346c : le plein accès reste, et il est maintenant écrit au référentiel.
- 347b : les 4 vidéos sont écoutées puis supprimées. Aucun verdict du tri ne change ; l'étude de vente couvre les 7 règles.
- 17b : les 4 propositions d'octobre sont écartées, le banc compte 404 refus, 62 exécutions sont dépensées sur les 64 autorisées.

Livré : [Tri des favoris de marketing, de vente et de communication, mis à jour](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Tri%20des%20sujets%20de%20marketing,%20de%20vente%20et%20de%20communication%20des%20favoris%20TikTok%20-%2020261228f.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Tri des sujets de marketing, de vente et de communication des favoris TikTok - 20261228f.md)

Livré : [Parcours de vente de Digit-AI contre les règles d'un tunnel, mis à jour](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Parcours%20de%20vente%20de%20Digit-AI%20contre%20les%20r%C3%A8gles%20d'un%20tunnel%20-%2020261228h.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Parcours de vente de Digit-AI contre les règles d'un tunnel - 20261228h.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 28/12/2026, de 13:50 à 16:00, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2. 8 agents génériques réglés sur Sonnet 5.5 : 2 proposeurs et 6 évaluateurs de la campagne.

Usage : vous tranchez 4 décisions, « 343b, 346c, 347b, 17b », et chacune a son effet mesuré.

## 2. Verdict en une ligne

4 décisions exécutées : le tri rejugé rend PASS à `oracle-tri-de-sujets` sur 114 entrées et 8 lignes, l'étude de vente PASS à `oracle-etude-opportunite`, et la campagne rend 17 cas acceptés sur 20 pour la variante A contre 13 pour la consigne en place.

## 3. Décisions attendues

1 décision neuve. Elle porte sur la consigne qui encadre les messages de fin de tour de toutes vos sessions. Répondez par exemple « 350a ».

> **D-350 — Les 8 lignes de la variante A entrent-elles en tête de la consigne de restitution, après une mesure à 17 cas acceptés sur 20 contre 13 pour la consigne en place ?**
> - **De quoi s'agit-il** : la consigne `gabarits/RESTITUTION.md`, que chaque session suit pour son message de fin de tour. La campagne relancée par votre réponse 17b a mesuré 2 ajouts en tête de cette consigne. La variante A rappelle, avant tout le reste, qu'un tour qui a écrit rend une restitution, et en nomme les blocs. Son texte est sous le tableau.
> - **Le problème** : A gagne 4 cas sur 20 et n'en perd aucun. C'est un signal : le hasard seul le donnerait 1 fois sur 16. Son gain vient de messages courts devenus des restitutions de 600 à 840 mots. Un agent de la campagne lit toute la consigne avant d'écrire, ce qu'une session réelle ne fait pas : la campagne ne dit donc pas l'effet réel. La sixième ligne de A cite 3 exemptions quand la consigne en compte 5.
> - **Pourquoi vous** : c'est la doctrine des fins de tour de toutes les sessions, et votre décision D-8 du 17/10 réserve toute mise en service à votre accord.
> - **Recommandation : (a)** — compter les refus réels au journal des hooks vaut mieux qu'une seconde mesure par réécriture, ne coûte aucune exécution, et 8 lignes se retirent en un commit. Source consultée : `oracles/banc-restitutions/variantes/20261228/mesure.json` et `proposition-a.json` du même dossier ; options portées par [cette synthèse](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Decisions%20343%20346%20347%20et%2017%20executees%20et%20campagne%20de%20consigne%20-%2020261228q.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Mettre A en service, mesurer 14 jours | les 8 lignes entrent en tête de la consigne, la sixième alignée sur les 5 exemptions que la consigne compte. Je mesure 14 jours : les refus pour bloc absent au journal des hooks, contre 21 sur 189 jugements du 14/12 au 28/12, et la longueur médiane des messages de fin de tour dans les transcriptions. Sans baisse des refus, ou avec une longueur en hausse de plus de 20 %, je retire les lignes | simple × court, aucune exécution de modèle de plus | retirer les 8 lignes |
| (b) Rejouer A seule sur 40 autres cas | le banc garde 77 cas non lus ; 40 cas pour la consigne en place et 40 pour A donnent une mesure 2 fois plus large avant toute mise en service | élevé × court, environ 80 exécutions | possible, rien n'entre en service |
| (c) Ne rien changer | la consigne reste telle quelle ; les 2 propositions restent archivées avec leur mesure | nul | choisir (a) ou (b) plus tard |

> **Sans réponse** : (c), la consigne ne change pas.

1 autre décision a été réservée ce jour par une autre session du poste, encore ouverte : D-351, sur le modèle du rôle vérificateur de la flotte. Sa restitution la pose avec ses options ; ce mandat ne la demande pas.

Le texte de la variante A, tel que la campagne l'a mesuré. Sous l'option (a), il entre sous le titre de la consigne avec sa sixième ligne réécrite pour renvoyer aux 5 exemptions, sans en citer 3 :

```text
**Avant d'écrire le message : un compte rendu libre est refusé.** Des tours finis ont été refusés parce que la session racontait son travail en paragraphes ou en puces en gras (« Ce que j'ai vérifié », « Ce qui est fait »), le sujet lui semblant tenir en une réponse.
La structure plus bas n'est pas une option de mise en page. Elle s'applique dès que le tour a écrit quelque chose, ou que le message dépasse 250 mots hors blocs de code.
1. Avant le premier mot, demande-toi : ai-je écrit un fichier, lancé une commande à effet, fait un commit ou lancé un agent ? Si oui, le message est une restitution.
2. Une restitution s'ouvre par « ## 0. Synthèse d'ouverture », puis viennent les titres « ## 1. », « ## 3. », « ## 4. », « ## 5. », « ## 8. » et « ## 9. », dans l'ordre de « La structure, dans cet ordre ». Le premier caractère du message n'est pas un récit.
3. Un bloc sans contenu tient en une ligne qui le dit (« rien n'attend de décision »). Il n'est jamais supprimé.
4. Pose d'abord les titres, puis verse ton récit sous les blocs 1, 4 et 5. Le contenu du compte rendu reste, il change de place.
5. Relis les titres avant d'afficher : un seul bloc toujours présent absent suffit à faire refuser le message (S1), même s'il est juste et clair.
6. Seules les formes exemptées plus bas (réponse courte sans écriture, accusé de réception, rien de neuf) échappent à cette liste.
```

## 4. Traité

- **343b.** Votre réponse est au registre des décisions. `references/RUN-RESEAU.md` n'est pas touché. Une note au sujet TF-2613 dit que votre décision 268 (b) du 06/12 est confirmée.
- **346c.** `references/PARALLELISME-CLAUDE-CODE.md` porte une section « Mode de permission du poste » : le réglage lu dans les 2 profils, votre décision, et qu'aucune session ne le change sans décision nouvelle. Aucun réglage n'est touché. Le sujet TF-3520 de l'essai du mode auto est écarté.
- **347b, l'écoute.** Les 4 favoris sont téléchargés une fois par le module Python `yt_dlp`, transcrits sur le poste, puis supprimés : le dossier de travail ne garde que 4 fichiers de texte. Les transcriptions sont dans `input/Tiktok/transcriptions-20261228/`, ignoré par git.
- **347b, le tri.** Les 4 lignes sont rejugées sur leur contenu. Les règles d'accroche passent de 11 à 12, l'accueil en boutique de 10 à 11, la prise de parole reste à 9, le tunnel de vente à 14. Le minimum d'une étude est 14 : les 3 sujets restent sans suite.
- **347b, l'étude de vente.** Les 2 règles qui manquaient sont « fais de ton client le héros du parcours » et « adopte une posture d'autorité ». La première est déjà appliquée par le skill de propale. La seconde n'a aucune consigne écrite : 0 fichier des 4 skills ne cite « je pense », « je crois », « je vais essayer » ou « hésitation ». Je ne propose rien de plus : la vidéo ne cite aucune mesure. Les 3 modifications que l'étude propose ne bougent pas.
- **17b, le banc.** L'outil d'extraction ne lit par défaut que les sessions du pilot : 80 refus, dont 2 restitutions. Le journal des hooks en connaissait 253 depuis le 15/11. L'extraction sur les 17 dossiers de projets du poste en rend 404, dont 206 de plus de 250 mots. Le défaut de l'outil est inscrit en candidat sous TF-3528.
- **17b, la campagne.** 117 cas sont encore refusés par le contrôle du jour, à raison d'un par session ; 20 ont inspiré les propositions, 20 autres ont servi à la mesure. 2 agents ont proposé chacun un ajout en tête de consigne. 6 agents ont réécrit les 20 cas en un jet, sans voir le contrôle, sous la consigne en place, sous A et sous B.

| Consigne lue par l'agent | Cas acceptés sur 20 | Contre la consigne en place |
|---|---|---|
| Consigne en place | 13 | — |
| Variante A : rappel qu'un tour qui a écrit rend une restitution | 17 | 4 cas gagnés, 0 perdu |
| Variante B : arbre de décision entre restitution, réponse courte et question | 11 | 0 cas gagné, 2 perdus |

- **17b, ce que la mesure montre.** Sur 5 cas, le message d'origine fait 253 à 398 mots. L'agent sous la consigne en place y rend une réponse courte sans blocs, que le contrôle refuse ; l'agent sous A rend une restitution à 8 blocs. Aucun fichier du contrôle ni de la consigne n'a changé pendant la campagne : `git status oracles gabarits` est identique avant et après.
- **Décision 349.** Je l'avais réservée quand le banc du pilot seul semblait trop petit pour jouer la campagne. Le banc large a levé la question : elle est retirée du registre, sans vous être posée.
- **Registre.** 4 sujets mis à jour, dont TF-1552 qui porte la boucle de consigne, et 1 candidat créé par `todo/journaliser.mjs` ; `oracle-todo` à PASS avant et après.

Test du lecteur : réussi après 8 correction(s). Un agent `relecteur` a lu cette synthèse à l'aveugle et a pu décider avec elle. Au premier passage il relève 4 défauts, corrigés : 77 cas non lus et non 97, un critère de longueur dans l'option (a), le banc de l'autre poste dit non fait, les exemptions du texte de A. Au suivi du fil il relève 1 promesse non tenue, 2 éléments orphelins et 4 liens faibles ; le fil est révisé et 4 passages de cette synthèse sont repris.

Mesuré sur : `corpus.jsonl` du canal confidentiel, extrait le 28/12, relu à 14:08, périmètre 404 refus.

## 5. Non traité

- **Les actions A-4 à A-9 de la restitution précédente** — motif : hors_perimetre, votre réponse n'en cite aucune ; leurs sujets restent au registre.
- **La mise en service de la variante A** — motif : decision_humaine, D-350.
- **Le banc de l'autre poste** — motif : hors_perimetre de cette session, alors que votre réponse 17b le demandait : ses transcriptions sont sur l'autre poste ; une session ouverte là-bas le rend par `node oracles/banc-restitutions/restitutions.mjs --extraire`.
- **Les 11 autres favoris de marketing** — motif : decision_humaine, votre réponse 347b n'autorise que les 4 qu'elle nomme.
- **Les 77 cas du banc non lus par la campagne** — motif : hors_perimetre, la borne de 64 exécutions ne laissait que 20 cas par consigne ; ils servent l'option (b) de D-350.
- **L'étude du récit de marque** — motif : hors_perimetre, ses 4 vidéos ne sont pas parmi les 4 écoutées.

## 6. Écarts à la lettre

- L'option (b) de D-17 disait « extraire le banc de l'autre poste ». Je l'ai extrait sur ce poste, en élargissant aux 16 produits : c'est ce qui donne plusieurs centaines de refus.
- Elle rejouait le protocole du 17/10, 4 propositions sur 12 cas. J'ai joué 2 propositions sur 20 cas, pour la même dépense : 12 cas ne séparaient pas une variante de la consigne en place.
- Le fil visait une mesure qui départage une variante de la consigne en place. 20 cas rendent un signal, pas une preuve : le fil est révisé pour le dire, et D-350 tranche la suite.
- 2 éléments n'étaient pas au fil d'origine : le candidat TF-3528 et le retrait de la décision 349. Le fil révisé les porte.
- Les 8 agents sont des agents génériques réglés sur Sonnet 5.5, sans type nommé de la flotte, comme le 17/10.
- Le dossier des 404 refus cite des clients : il reste au canal confidentiel, non enregistré. Les réécritures sont dans le dossier temporaire de la session.
- Cette synthèse a été déposée à l'indice o, qu'un livrable d'une autre session portait déjà dans le même dossier. Elle est renommée à l'indice q par `scripts/renommer-livrable.mjs`.
- La section ajoutée à l'étude de vente garde les sections 0 à 5 telles qu'écrites sur 5 règles, et le dit.

## 8. Prochaines actions

Ordre : A-10 d'abord et seule, parce qu'elle ne dépend pas de la décision D-350.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-10 | Faire lire par défaut à l'outil du banc tous les dossiers de projets du poste | à lancer | TF-3528 | auto_ia | hors_mandat : votre réponse 17b relançait la campagne, pas la correction de l'outil | fonction `dossiersParDefaut` de `oracles/banc-restitutions/restitutions.mjs` | si rien n'est fait : la prochaine extraction par défaut rend 80 refus au lieu de 404 |

Réponse recommandée : 350a, A10

## 9. Traces

- Mesure et propositions de la campagne : `oracles/banc-restitutions/variantes/20261228/` (`mesure.json`, `proposition-a.json`, `proposition-b.json`).
- Référentiel : `references/PARALLELISME-CLAUDE-CODE.md`, section « Mode de permission du poste ».
- Tri et étude mis à jour : indices f et h de `output/03-etudes/`, du 28/12.
- Rangement et transcriptions, ignorés par git : `input/Tiktok/rangement-20261228-marketing.json` et `input/Tiktok/transcriptions-20261228/`.
- Oracles : `oracle-tri-de-sujets` PASS, `oracle-etude-opportunite` PASS, `oracle-ecriture` PASS sur le tri et sur l'étude.
- Registre : TF-2613, TF-3520, TF-1552 et TF-3519 mis à jour, TF-3528 créé ; D-350 réservée, D-349 retirée.
- Capture et fil : C-3bc32d27-3, fil révisé 1 fois, par `scripts/capture.mjs`.
- Enregistrement `cdb0e703` sur `main`, présent sur `origin/main` : vérifié par `git branch -r --contains`. La recette hébergée n'est pas lue.

# Retours forges — digit-ai-marketing — 20261217b

- **Contexte** : le 17/12/2026, le porteur a demandé un post LinkedIn rédigé par Gemini et challengé par le Trio. Le sujet : 6 prédictions carrière 2027 tirées d'une veille TikTok. Deux outils de forge-agents ont rendu un verdict qui ne correspond pas au livrable.
- **Références ledger** : `forge\ledger.jsonl` seq 1661 et 1662 (`retour` vers forge-agents), seq 1663 (`livraison`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 2 outils et 2 verdicts relevés le 17/12/2026. Le lanceur a rendu FAIL sur 2 rédactions sur 2. L'oracle des chiffres a jugé 4 chiffres puis 0, sur le même texte. Ce lot remonte 2 retours vers forge-agents.

---

## Lanceur des agents tiers (`delegue-a-codex-et-gemini`, forge-agents)

Le geste `concevoir` déclare en échec un texte bien écrit par Gemini.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-252 | majeur | générique | **`concevoir` rend FAIL « json illisible » quand Gemini a bien écrit le livrable texte demandé.** Commande : `agent-tiers.mjs concevoir --agent antigravity --livrables post.md --json`. Gemini écrit `post.md`, non vide et conforme au brief, puis rend sa réponse finale en prose et non en JSON. Le lanceur rend FAIL, avec `fichiers_ecrits: ["post.md"]` et `livrables_manquants: []`. Mesuré le 17/12/2026 : 2 essais sur 2 (301 s et 368 s). Le tableau des verdicts du skill dit « relance une fois », ce qui aurait coûté 5 à 6 minutes pour un livrable déjà bon. | Quand tous les livrables nommés par `--livrables` sont présents et non vides, rendre PARTIEL avec `livrables` au lieu de FAIL. Ajouter à la recette un essai dont la réponse finale est en prose et le livrable présent. |

## Oracle des affirmations chiffrées (`oracle-claims.mjs`, forge-agents)

La façon d'écrire la source change le périmètre jugé.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-253 | mineur | générique | **Écrire « (source : X, date) » retire les chiffres du jugement.** Le texte jugé est un post LinkedIn de 4 chiffres. Avec la source écrite « (LinkedIn, octobre 2025) », l'oracle rend PASS, « 2 affirmation(s) chiffrée(s) contrôlée(s) », et 2 avertissements. Le même texte avec « (source : LinkedIn, octobre 2025) » rend SKIP, « aucune affirmation chiffrée hors table détectée ». La règle RR3 d'`oracle-run-reseau` reprend ce SKIP comme un PASS. Mesuré le 17/12/2026 sur `output/03-publications/…/publication-profil.md`. | Compter comme sourcée une affirmation suivie de « (source : … ») au lieu de l'écarter. Rendre PASS avec le compte des chiffres jugés. Ajouter à la recette une fixture qui écrit ses sources sous cette forme. |

## Remarques restées au produit

Rien à dire : aucune remarque n'est restée au produit sur ce lot.

## Rattachement

- RA-252 relève de la classe `oracle-faux-positif` : le lanceur rend rouge un livrable conforme.
- RA-253 relève de la classe `suite-rouge-rendue-en-skip`, sa classe la plus proche. Un texte qui porte des chiffres est rendu comme une absence de mesure (SKIP) au lieu d'un verdict.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `trio.mjs relire` a rendu PASS sur Codex et Gemini, avec 12 extraits vérifiés sur 12 chacun. `confronter.mjs` a regroupé 20 constats en 12 groupes, aveugle tenu jusqu'à la révélation.
- RR2 d'`oracle-run-reseau` a refusé le post à 334, puis 313 et 305 mots. Ces 3 refus ont forcé 3 coupes, jusqu'à 296 mots.

## Ordre recommandé

RA-252 d'abord : il coûte une relance de 5 minutes à chaque rédaction confiée à Gemini. RA-253 ensuite.

## La règle qui aurait évité le retour

- RA-252, classe `oracle-faux-positif` : un verdict de lanceur se fonde sur le livrable demandé, et la forme de la réponse finale ne le change pas.
- RA-253, classe `suite-rouge-rendue-en-skip` : chaque forme de mention de source admise par la ligne éditoriale a une fixture dans la recette de l'oracle.

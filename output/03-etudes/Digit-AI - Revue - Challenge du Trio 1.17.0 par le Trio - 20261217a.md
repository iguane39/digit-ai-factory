---
role: troisième challenge du Trio par ses trois membres, sur la version 1.17.0, liste priorisée des corrections, évolutions et améliorations
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Challenge du Trio 1.17.0 par le Trio — 20261217a

Écrite pour le porteur de la Factory, qui a demandé le 17/12/2026 : « Maintenant que le Trio est pleinement opérationnel, challenge le Trio par le Trio pour identifier les corrections, évolutions et/ou améliorations possibles du Trio. »

Le Trio désigne le travail commun de Claude, Codex et Gemini sur une même demande. Il repose sur le skill `delegue-a-codex-et-gemini`, version 1.17.0 (forge-agents `168c85a`), qui a traité les 34 propositions de la revue `20261215b` puis ajouté l'annexe `projet/` et l'oracle des secrets.

## Ce qui change pour vous

La relecture tient en usage réel : 13 relectures sur 13 en PASS au journal depuis la 1.17.0, et 95 cas de recette verts ce jour. La conception par Codex ou Gemini n'a en revanche jamais abouti. Les 5 gestes `concevoir` du journal finissent en FAIL, alors que les agents avaient écrit leurs fichiers. Une sonde le reproduit : la même maquette rend PASS sans l'option `--json`, FAIL avec.

Le challenge compte 25 propositions : 1 grave, 16 majeures et 8 mineures. Après la conception, les plus utiles touchent l'aveugle de l'arbitrage. Le sceau de la réponse de Claude n'est ni enregistré ni contrôlé par les outils. La confrontation ignore l'annexe `projet/`, et le tableau d'arbitrage ne masque pas les noms de modèle.

Je recommande une campagne de forge-agents en 2 lots. Le premier corrige T1 à T8, sous des cas de recette d'intégration. Le second traite les majeures restantes, puis les mineures.

L'apport des tiers se confirme : 19 propositions sur 25 viennent des seuls Codex et Gemini. Gemini en apporte seul 9, Codex seul 4, les 2 ensemble 6.

## Méthode

Chaque membre a travaillé de son côté sur la même consigne et le même dossier de 34 fichiers et 1,3 Mo. Ce dossier portait le skill complet au commit `168c85a`, la revue `20261215b`, la note `20261216c` sur l'annexe, le journal réel des gestes (67 lignes) et le hook du pilot qui déclenche le Trio. Codex et Gemini recevaient en plus l'annexe `projet/` : forge-agents au même commit, 1 657 fichiers.

| Membre | Rôle | Durée | Constats | Extraits vérifiés | Note donnée au Trio |
|---|---|---|---|---|---|
| Claude (Opus 5.5) | réponse écrite et scellée avant le lancement, sonde, arbitrage | non mesurée | 6 | 9 sur 9 | aucune, pour ne pas se noter |
| Codex (gpt-6.2-sol) | relecture à charge, lecture seule, par `trio.mjs` | 447 s | 16 | 55 sur 55 | 64 sur 100 |
| Gemini (gemini-4-neon-high, par Antigravity) | relecture à charge, lecture seule, par `trio.mjs` | 603 s | 22 | 60 sur 60 | 76 sur 100 |

Mesuré sur : `trio-etat.json` et les sorties de `trio.mjs`, relus à 12:23, périmètre 2 relectures tierces et 1 réponse de Claude.

La réponse de Claude a été scellée à 12:11:21 (empreinte SHA-256 `0595da1d…`), avant tout lancement, comme l'annexe l'exige. Son empreinte a été recontrôlée avant la confrontation. `confronter.mjs` a regroupé les 44 constats en 36 groupes, étiquetés A, B, C au hasard. Claude a arbitré sur le détail anonyme, puis lu la correspondance des étiquettes à 12:24:31.

Les recomptes se sont faits de 3 façons. `self-test.mjs --exiger tout` a rejoué les recettes du skill : 95 PASS, 0 FAIL, en 13 minutes. Une sonde a rejoué `concevoir` avec un faux Antigravity, avec et sans `--json`. Les autres constats graves et ceux vus par un seul membre ont été relus ligne à ligne.

La colonne « Vu par » utilise C pour Claude, X pour Codex et G pour Gemini. « Vécu » marque un défaut subi par ce challenge, hors de la réponse scellée.

## Liste priorisée

Le tableau range les propositions par gravité recomptée, puis par ordre de passage conseillé. La proposition dit le comportement attendu après correction. L'effort suit l'échelle de complexité de la Factory, jamais une durée.

| N° | Proposition | Catégorie | Gravité | Vu par | Effort |
|---|---|---|---|---|---|
| T1 | Une conception aux fichiers écrits n'échoue plus sur une réponse finale en prose | correction | grave | C X G | simple |
| T2 | Le sceau de la réponse de Claude est enregistré et contrôlé par les outils | correction | majeur | C X G | moyen |
| T3 | La confrontation voit l'annexe et la correspondance, et sa commande est complète | correction | majeur | C X G | moyen |
| T4 | Rien de ce que Claude lit avant l'arbitrage ne nomme un modèle | correction | majeur | X G | simple |
| T5 | Le délai de relecture tient compte de l'annexe | correction | majeur | C G, vécu | simple |
| T6 | L'apport de chaque membre se mesure dans un journal d'arbitrage | évolution | majeur | C X G | moyen |
| T7 | Un refus de l'oracle des secrets donne ligne, règle et remède, et l'annexe écarte ce que l'oracle ne lit pas | amélioration | majeur | G, vécu | moyen |
| T8 | Le Trio relance une fois une relecture au JSON illisible, et `--relancer` rend la relance automatique | amélioration | majeur | C X G | simple |
| T9 | La preuve de lecture et le seuil des 20 % se calculent sur les extraits des constats | correction | majeur | X G | simple |
| T10 | Un chemin cité avec un dossier n'est vérifié que sur ce chemin | correction | majeur | X G | simple |
| T11 | La matrice ne compte d'accord qu'entre extraits vérifiés et défauts concordants | correction | majeur | X | moyen |
| T12 | Un oracle de design non joué ou incohérent ne laisse plus une page en PASS | correction | majeur | X G | simple |
| T13 | La reprise contrôle les livrables par manifeste, et un livrable inchangé ne ressort pas | correction | majeur | X G | moyen |
| T14 | L'acceptation d'un faux secret est liée au contenu accepté | correction | majeur | X | simple |
| T15 | Le lanceur refuse les formules de nommage d'une personne, comme `envoi.mjs` | correction | majeur | G | simple |
| T16 | Les contrôles avant envoi se jouent une fois pour les 2 agents | optimisation | majeur | G | moyen |
| T17 | Le banc audio mesure la fidélité des nombres, montants et dates | amélioration | majeur | X | moyen |
| T18 | Les skills appelants passent par `trio.mjs` ou par `etat --verifier` | amélioration | mineur | G | moyen |
| T19 | Le hook reconnaît « trio » en minuscules, un pronom avant l'infinitif, et respecte une négation | correction | mineur | X G | simple |
| T20 | La recette d'intégration exige tous ses cas sans option | correction | mineur | G | simple |
| T21 | La chaîne audio journalise demande et essai, et sonde l'abonnement avant de découper | amélioration | mineur | G | simple |
| T22 | Les sondes tournent à l'effort `low` et la marque d'état s'écrit de façon atomique | optimisation | mineur | G | simple |
| T23 | La confrontation ignore les listes de service, et `trio.mjs image` se passe de `--entree` | correction | mineur | G | simple |
| T24 | Le chevauchement audio garde 2 répliques qui se contredisent | correction | mineur | X | simple |
| T25 | `lireAuCommit` nettoie les variables `GIT_*` comme `annexe.mjs` | correction | mineur | G | simple |

## Détail de la proposition grave

### T1 — Une conception aux fichiers écrits n'échoue plus sur une réponse finale en prose

`agent-tiers.mjs:681` passe le statut à « json illisible » pour tout geste lancé avec `--json`, conception comprise. La branche qui contrôle les livrables est alors sautée. La branche de repli ne garde les fichiers qu'au délai atteint ou sur une enveloppe illisible : le geste finit en FAIL (ligne 878), sans motif.

Le journal réel compte 5 gestes `concevoir`, tous en FAIL « json illisible » : 1 de Codex en 1.15.1, 4 de Gemini le 17/12. Chacun avait écrit de 1 à 4 fichiers, pour 1 586 s de travail cumulées. La sonde de ce jour rejoue le cas avec un faux Antigravity qui écrit `maquette.html` et répond en prose : FAIL avec `--json`, PASS sans.

Correction : en conception, la réponse JSON est un compte rendu, pas le livrable. Une réponse illisible avec des livrables écrits suit le contrôle des livrables et les oracles de design, puis rend PASS ou PARTIEL avec un avertissement. Sans livrable, FAIL comme aujourd'hui, avec un motif. La consigne posée par le lanceur rappelle le JSON attendu quand `--json` est donné. Mesure : un cas d'intégration rejoue la sonde, attendu PARTIEL avec la maquette ressortie.

## Détail des propositions majeures

- T2 — `trio-etat.json` garde l'empreinte de l'entrée et de la consigne, jamais celle de la réponse de Claude (`trio.mjs:200`). `--reponse-claude` n'est admis qu'avec `--annexe` (ligne 123), et seulement pour son emplacement. Placée dans `--entree`, la réponse partirait aux 2 tiers. Ce challenge a dû sceller et recontrôler l'empreinte à la main. Correction : `--reponse-claude` admis pour toute relecture arbitrée, refusé dans l'entrée ; empreinte et heure gardées dans l'état avant le lancement ; `confronter.mjs` refuse une réponse dont l'empreinte a changé et reçoit son chemin prérempli.
- T3 — La commande de confrontation que donne `trio.mjs:448` pointe vers l'entrée, sans `projet/`, sans `--correspondance` et sans `--details`. `confronter.mjs` n'a pas d'option d'annexe : un extrait exact de Claude sur `projet/` y devient non vérifiable et rend PARTIEL. En conception, `trio.mjs:456` rend une phrase au lieu de la commande `--variantes`. Correction : `--annexe` et `--commit` dans `confronter.mjs` et `verifier-extraits`, lecture au commit par `git show`, commande générée complète pour les 2 gestes.
- T4 — `confronter.mjs:267` écrit le titre et le lieu bruts dans le tableau, et la ligne 419 dans la sortie standard ; seul le détail masque les noms de modèle. `trio.mjs:425` rend les comptes d'extraits par agent nommé (55 et 60 ce jour), et l'avertissement du lanceur cite l'agent. Aucun nom de tiers n'a fui dans le tableau de ce jour, faute de titre qui en porte. Correction : masquage sur tous les supports lus avant l'arbitrage, comptes par agent seulement dans le fichier de révélation.
- T5 — Le délai par défaut de `relire` se calcule hors annexe (`agent-tiers.mjs:509`). L'annexe allonge pourtant les relectures : de 137 à 232 s pour Codex et de 238 à 304 s pour Gemini dans la note `20261216c`. Ce jour, Gemini a rendu en 603 s sur 698 accordées, soit 86 %. Correction : un forfait d'annexe, calibré sur les lignes du journal qui portent `annexe_fichiers`.
- T6 — Le journal porte durées et verdicts ; ce que Claude retient reste dans des tableaux remplis à la main (`lanceur.md:248`). Le seuil de la revue datée du 2027-01-16 sur l'annexe ne se mesure donc qu'à la main, et `annexe_cites` mêle consultations et constats. Correction : `confronter.mjs --clore` écrit une ligne par demande (constats retenus, écartés et propres à chaque membre, constats posés sur l'annexe) ; un bilan les agrège par membre et par geste.
- T7 — Le premier lancement de ce challenge a été refusé : 6 constats de l'oracle des secrets dans 4 fichiers de l'annexe, des fixtures et des expressions de l'oracle lui-même. Le refus ne donne ni ligne ni règle : `--secrets-acceptes`, qui les exige, est inutilisable sans rejouer l'oracle à la main. Le second lancement a demandé 4 `--exclure` et un `--travail` neuf. La note `20261216c` avait déjà exclu 5 chemins du même dépôt. Par ailleurs `annexe.mjs:112` n'écarte ni `dist/`, ni `build/`, ni `.venv/`, que l'oracle ne lit pas. Correction : détail {fichier, ligne, règle, acceptable} sans valeur, remède qui cite `--exclure` et `--secrets-acceptes`, liste d'exclusions par dépôt tenue comme donnée datée, `dist/`, `build/` et `.venv/` écartés.
- T8 — `motifRelance` (`trio.mjs:342` à 349) ne relance ni un JSON illisible ni une erreur de protocole, alors que la table des verdicts de `SKILL.md` prescrit une relance unique. Le journal montre un tel cas en 1.15.1, réussi au second essai lancé à la main. `--relancer` reprend aussi le compteur de relances (ligne 268) : l'agent relancé à la main perd sa relance automatique. Correction : relance unique de ces 2 statuts, compteur remis à 0 par `--relancer`.
- T9 — `agent-tiers.mjs:1036` tient une relecture pour prouvée dès qu'un extrait vérifié existe hors de `preuves_lecture`, même hors d'un constat. Le seuil des 20 % d'extraits faux se calcule aussi sur le total, `preuves_lecture` compris : 2 constats faux sur 8 pèsent 2 sur 30. Correction : preuve et seuil calculés sur les extraits des constats, 2 sous-totaux rendus.
- T10 — Le repli par nom de base (`agent-tiers.mjs:2098`) s'applique à un chemin cité avec un dossier : `autre/doc.md` se vérifie sur `reel/doc.md`. Avec l'annexe, 2 homonymes rendent à l'inverse un extrait exact non vérifiable. Correction : repli réservé aux noms nus, chemin vérifié rendu, entrée prioritaire sur `projet/`.
- T11 — Un constat à l'extrait introuvable entre dans la matrice (`confronter.mjs:415`) : un faux accord « vu par 2 » dispense du recompte. 3 lignes d'écart suffisent à grouper 2 défauts distincts (ligne 166). Correction : accord compté entre extraits vérifiés, rapprochement par lieu proposé, pas compté.
- T12 — Quand la borne par page s'épuise avant `run-oracles-design.mjs`, il est rangé en SKIP sans plantage, et la page passe (`agent-tiers.mjs:1977`). Un code 2 de l'oracle donne SKIP même avec un JSON FAIL (ligne 1959). Correction : borne épuisée et couple code-verdict incohérent rendent la page FAIL d'exécution.
- T13 — La reprise contrôle `sorties/<agent>.json`, pas les livrables qu'elle annonce (`trio.mjs:226`). `sauverLivrables` ressort aussi un livrable resté identique à l'entrée, et tout fichier d'un geste en FAIL. Correction : manifeste d'empreintes des livrables par essai, contrôlé à la reprise ; livrables inchangés jamais ressortis.
- T14 — Une acceptation de faux secret se reconnaît par fichier, ligne et règle (`agent-tiers.mjs:1266`). Un contenu changé à la même ligne, sous la même règle, hérite de l'acceptation. Le mécanisme sert déjà : 2 demandes du 17/12 au journal, soit 4 gestes. Correction : acceptation liée à l'empreinte de la ligne acceptée.
- T15 — `refusFormulesDeNommage` de `quality-oracles` protège `intentions/scripts/envoi.mjs` depuis l'incident TF-3107 : un prénom réel avait atteint les 2 tiers. `controlerNoms` du lanceur ne l'appelle pas. Gemini l'a trouvé dans l'annexe. Correction : même garde dans le lanceur, sur la vue et la consigne.
- T16 — Chaque lanceur extrait l'annexe, joue la porte des noms et l'oracle des secrets pour lui seul : 2 fois par demande, et de nouveau à chaque relance. L'oracle des secrets a pris 5,3 s ce jour, plus 2,5 s de copie ; `historique.md` estime la porte des noms à 30 s sur forge-agents. Correction : contrôles joués une fois par `trio.mjs` sur une base scellée par empreinte.
- T17 — Le taux d'erreur hors nombres de `mesurer-fidelite.mjs:171` retire les nombres : « 5 000 euros » et « 50 000 euros » y sont identiques. La bascule de la transcription à l'effort `medium` attend justement une mesure réelle (D-301 (b)). Correction : une mesure à part de la fidélité des montants, dates, pourcentages et unités.

## Propositions mineures

- T18 — `contre-expertise`, `prompt-analyzer-l99` et `intentions` appellent le lanceur sans `trio.mjs` ni `etat --verifier`, et `envoi.mjs` double les contrôles du lanceur. 20 gestes du journal portent une demande nulle, dont les 5 conceptions en échec.
- T19 — La sonde du hook rate « Demande au trio de relire cette note » et accepte « Ne demande pas au Trio de relire cette note ». Un pronom entre « Trio de » et l'infinitif bloque aussi la reconnaissance, et toute mention de clé d'API exclut la demande. Le hook vit au pilot.
- T20 — 10 cas de `recette-integration.mjs` portent encore une étiquette de lot : lancée seule, la recette sort en 0 sur leur échec. `self-test.mjs` passe `--exiger tout` et reste juste.
- T21 — `transcrire-reunion.mjs` ne pose ni demande ni essai : les 14 lignes audio du journal portent `demande: null`. Il ne sonde pas non plus l'abonnement avant de découper.
- T22 — Les sondes de `etat --verifier` tournent à l'effort par défaut pour répondre « OK ». `agents-tiers.json` s'écrit en place alors que 2 lanceurs tournent en parallèle.
- T23 — `confronter.mjs:66` prend `premisses_non_verifiables` et `fichiers_consultes` pour des constats possibles. `trio.mjs image` exige un `--entree` dont le geste n'a pas besoin.
- T24 — Avec `--chevauchement-s`, 2 répliques contraires à 0,86 de ressemblance se fondent en une (`assembler.py:194`). L'option est désactivée par défaut.
- T25 — `lireAuCommit` lance `git show` avec l'environnement intact, quand `annexe.mjs` retire `GIT_DIR` et ses voisines. Lancée depuis un hook git, l'extraction échouerait.

## Arbitrage des constats jugés graves par un membre

12 groupes portaient la gravité « grave ». Claude en garde 1 grave et en reclasse 11 en majeur, aucun écarté. Un reclassement se dit ici avec sa preuve.

| Constat proposé grave | Source | Décision | Preuve |
|---|---|---|---|
| Conception en FAIL malgré ses fichiers | C X G | retenu grave, T1 | sonde : FAIL avec `--json`, PASS sans ; journal : 5 FAIL sur 5 |
| Chemin erroné vérifié par son nom de base | X G | reclassé majeur, T10 | l'extrait cité existe dans le fichier résolu ; le lieu seul est faux |
| Réponse de Claude copiable chez les tiers | X | reclassé majeur, T2 | demande que Claude range sa réponse dans l'entrée |
| Extrait introuvable compté dans l'accord | X | reclassé majeur, T11 | le tableau marque l'état de chaque extrait, et la règle écarte l'introuvable |
| Accord fabriqué par 3 lignes d'écart | X | reclassé majeur, T11 | le regroupement est une proposition que l'arbitrage corrige |
| Tableau qui peut nommer un auteur | X | reclassé majeur, T4 | 0 nom de tiers dans le tableau de ce jour ; demande un titre qui nomme un modèle |
| Preuve de lecture hors constat | X | reclassé majeur, T9 | demande un extrait vérifié dans un champ qui n'est pas un constat |
| Reprise aux livrables périmés | X | reclassé majeur, T13 | demande une modification des livrables entre 2 appels |
| Verdict d'oracle incohérent | X | reclassé majeur, T12 | demande un oracle qui sort de son contrat de code |
| Acceptation de secret sur un contenu changé | X | reclassé majeur, T14 | demande la réutilisation d'un fichier d'acceptation après la modification |
| Confrontation qui ignore l'annexe | G | reclassé majeur, T3 | faux PARTIEL de la confrontation ; aucun verdict de geste perdu |
| Fuites de l'aveugle par la commande du Trio | G | reclassé majeur, T4 | l'aveugle ne tient qu'entre Codex et Gemini, et aucun nom n'a fui ce jour |

Les 24 autres propositions sont retenues à la gravité dite ci-dessus. 3 d'entre elles viennent de l'annexe, toutes de Gemini : T15, T18 et T25. C'est 3 sur 25, sous le seuil d'1 sur 5 que la revue de l'annexe du 2027-01-16 fixe pour la garder.

## Les défauts vécus par ce challenge

- Le premier lancement a été refusé par l'oracle des secrets sur l'annexe ; le second a demandé 4 exclusions et un dossier de travail neuf (T7).
- Gemini a rendu à 86 % de son délai, sur une entrée de 1,3 Mo avec annexe (T5).
- La commande de confrontation donnée par le Trio omettait `--details`, ajouté à la main pour arbitrer (T3).
- Le sceau de la réponse de Claude a été posé et recontrôlé par `sha256sum`, hors des outils du Trio (T2).

## Ce qui tient

- Les 95 cas des recettes du skill, rejoués ce jour sans échec.
- En usage réel, les 13 relectures de la 1.17.0 au journal, et les 2 de ce jour : 115 extraits cités par les tiers, tous retrouvés.
- La sonde `etat --verifier` rend les 2 agents prêts sur l'abonnement, sans clé d'API.
- La porte des noms a passé l'entrée et l'annexe ; aucun agent n'a écrit dans son dossier.
- Les corrections de la revue `20261215b` sont visibles dans le code : délai calculé, motif de délai, `--relancer`, `--variantes`, journal enrichi, recette d'intégration sur les vrais scripts.

## Suite proposée

Une campagne de forge-agents, sous le mandat permanent d'écriture des forges, en 2 lots. Lot 1 : T1 à T8, chacun avec son cas dans la recette d'intégration, T1 d'abord. Lot 2 : T9 à T17. Les mineures suivent au fil des lots. T19 se corrige au pilot, dans `oracles/hook-lexique.mjs`. T15 et T25 touchent aussi les skills `quality-oracles` et `intentions`, de la même forge.

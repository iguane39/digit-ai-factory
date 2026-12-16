# Retours forges — digit-ai-marketing — 20261216b

- **Contexte** : le 16/12/2026, le porteur transfère à la Factory l'intégration des 10 skills hors forge, qu'il avait demandée à ce produit (« Intègre les skills 1 à 10 »). Consigne du porteur, mot pour mot : « Transfère la demande à la Factory qui va s'en occuper de son côté ».
- **Références ledger** : `forge\ledger.jsonl` seq 1644 (`reponse_humain` sur D-288) et seq 1645 (`retour` vers le pilot). Lot précédent sur le même sujet : 20261216a (RA-248, RA-249).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 10 skills, 188 fichiers, 1 commit local non publié ; 1 décision du produit (D-288) transférée. Ce lot remonte 1 retour au pilot.

---

## Intégration des skills hors forge (`forge-agents`, pilot)

La Factory reprend la demande et la décision de publication qui l'accompagne.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-250 | majeur | générique | **Demande du porteur transférée à la Factory : intégrer 10 skills que des skills de la Factory citent sans qu'aucune forge les porte.** Les skills : audite-et-corrige-l-appli, clarifie-une-idee, write-a-skill, challenge-un-prompt, forge-brief, regarde-une-video, academic-pptx, impeccable, karpathy-coding-discipline, explique. État laissé par le produit : commit LOCAL `d6fab33` dans `digit-ai-forge-agents` (branche main, 1 commit d'avance sur origin, non publié), 188 fichiers sous `.claude/skills/`. Sources recopiées : `~/.claude/plugins/synced/` (« My Uploads » du compte claude.ai, version `~g2` quand elle existe) et `~/.claude/skills/impeccable` (4.0.4). Licences jointes : impeccable Apache 2.0 (`LICENSE` et `NOTICE.md` amont, pbakaus/impeccable au commit 637e3ad), academic-pptx MIT (`LICENSE` amont, Gabberflast/academic-pptx-skill au commit 9f2b703, PDF identique à l'amont), write-a-skill MIT (`LICENSE` de mattpocock/skills), karpathy-coding-discipline MIT (`NOTICE.md`, licence déclarée au README de forrestchang/andrej-karpathy-skills, sans fichier). `oracle-nom-client-publie` PASS sur la forge (11 termes, 64 noms de produit). Décision de publication D-288 du produit transférée sans option choisie. | La Factory garde, refait ou annule `d6fab33` selon ses propres règles (emplacement des skills design dans forge-design, mise à jour de `versions-livrees.json`, recettes), publie sur son circuit, puis embarque les skills dans la version stable suivante. |

## Remarques restées au produit

Rien à dire : aucune remarque n'est restée au produit sur ce lot.

## Rattachement

RA-250 relève de la classe `capacite-hors-versionnement-de-forge`, comme RA-248 du lot 20261216a, qu'il prolonge.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Les hooks de commit de `digit-ai-forge-agents` ont accepté les 188 fichiers sans refus.

## Ordre recommandé

RA-250 avec RA-248 : même sujet. Le commit local `d6fab33` se tranche d'abord (garder, refaire ou annuler), avant toute autre publication de `digit-ai-forge-agents` qui l'emporterait sans décision.

## La règle qui aurait évité le retour

RA-250, classe `capacite-hors-versionnement-de-forge` : un skill cité par un skill de la Factory vit dans une forge, jamais dans le seul compte claude.ai du porteur.

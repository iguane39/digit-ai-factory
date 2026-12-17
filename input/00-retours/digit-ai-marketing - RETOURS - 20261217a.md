# Retours forges — digit-ai-marketing — 20261217a

- **Contexte** : le 17/12/2026, réécriture des 3 publications LinkedIn de la semaine du 14/12 (série « La Factory en action ») selon les 6 règles d'accroche de John Caples. Le contrôle de la semaine refuse les 2 republications pour une pièce pourtant déclarée.
- **Références ledger** : `forge\ledger.jsonl` seq 1646 (`retour` vers le pilot ; la classe y est notée `oracle-faux-negatif` par erreur, la bonne est `oracle-faux-positif`, retenue ici).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 1 oracle, 1 règle (RR2), 2 publications refusées à tort sur 3 ; rejoué sur 2 semaines (version du 16/11 et version du 17/12). Ce lot remonte 1 retour au pilot.

---

## Contrôle de la semaine d'un run de réseau (`oracle-run-reseau.mjs`, pilot)

La règle RR2 ne peut jamais lire la pièce que le contrat de la republication exige.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-251 | majeur | générique | **RR2 refuse toute republication avec avis, même quand sa pièce est déclarée.** Le contrat `republication-avec-avis` de `digit-ai-communication\references\contrats-publication.json` exige `piece_requise: "publication-origine"`, clé à tiret. La fonction `frontmatter()` de `oracles\oracle-run-reseau.mjs` (ligne 99) ne retient que les clés `^([A-Za-z_]+)\s*:` : la clé `publication-origine` n'est jamais lue. Message rendu sur une publication qui porte `publication-origine: publication-page.md` et dont le fichier existe : « pièce « publication-origine » non déclarée au frontmatter ». Mesuré le 17/12/2026 sur 2 semaines : 2 republications sur 2 refusées dans chacune. | Accepter le tiret dans la clé (`[A-Za-z_-]+`), ou renommer la pièce `publication_origine` au contrat de forge-agents ; ajouter à la recette de l'oracle une republication verte qui déclare sa pièce. |

## Remarques restées au produit

Rien à dire : aucune remarque n'est restée au produit sur ce lot.

## Rattachement

RA-251 relève de la classe `oracle-faux-positif` : l'oracle refuse un livrable conforme.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- RR4 lit désormais `responsable_editorial` et `decision_editoriale` : les 3 publications du 17/12 passent en « PASS motivé » sur D-187 (c).

## Ordre recommandé

RA-251 seul : correctif d'une ligne, puis rejeu de la recette de l'oracle.

## La règle qui aurait évité le retour

RA-251, classe `oracle-faux-positif` : chaque pièce exigée par un contrat de sortie a une fixture verte qui la déclare, jouée par la recette de l'oracle qui lit ce contrat.

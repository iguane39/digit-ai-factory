# Retours forges — digit-ai-marketing — 20261218a

- **Contexte** : le 18/12/2026, le porteur a demandé de réorganiser complètement `output\` ; il a choisi le rangement par client d'abord. Les 1 116 livrables ont été déplacés par `scripts\renommer-livrable.mjs --plan` du pilot.
- **Références ledger** : `forge\ledger.jsonl` seq 2786 (entrée `type: retour`), mesures aux seq 1670 à 2785 (une trace `deplacement_effectue` par livrable).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 1 116 livrables déplacés en 57 min, de 08:30:41Z à 09:27:28Z ; le contrôle à blanc du même plan a pris 66 s. Ce lot remonte 1 retour, tiré de 1 entrée du ledger, au pilot.

---

## Outillage du pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-259 | `scripts\renommer-livrable.mjs --plan` trace chaque livrable par un processus `forge\ledger.py` distinct. Sur un plan de 1 116 lignes, l'exécution a duré 57 min, environ 3 s par ligne, alors que le jugement de toutes les lignes à blanc a pris 66 s. Une réorganisation d'`output\` bloque donc la session près d'une heure. | 18/12/2026, `digit-ai-marketing` : plan de 1 116 lignes, sortie « PLAN : 1116 livrable(s) renommé(s) et tracé(s) sur 1116 », traces au ledger seq 1670 (08:30:41Z) à 2785 (09:27:28Z). Manifeste : `forge\etapes\RANGEMENT-output-20261218.json`. | Tracer le lot en une seule écriture : un appel de l'écrivain du ledger qui reçoit toutes les entrées `deplacement_effectue` du plan, ou une écriture groupée sous un seul verrou. Recette : un plan de 1 000 lignes se joue en moins de 3 min, avec autant de traces qu'avant. |

## Rattachement

Registre interrogé le 18/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-259 | `grep -ci "renommer-livrable" todo/TODO.jsonl` → 14 ligne(s) trouvée(s), dont 0 sur la durée d'un plan | 14 | aucun item ne porte la durée du mode `--plan` |

## Remarques restées au produit

- Les chemins d'`output\` s'allongent : 909 fichiers dépassent 116 caractères après le rangement, 635 avant. Généralisable : non, c'est le prix du rangement choisi par le porteur, déjà accepté le 26/10/2026 pour le rangement précédent (ledger seq 604).

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce tour : le tour déplace des livrables existants.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `renommer-livrable.mjs --plan` a tenu sa promesse sur 1 116 lignes : jugement complet avant le premier geste, compagnons `.jugement.json` et caches `.oracles` emportés, aucune ligne refusée, 0 fichier perdu.

## Ordre recommandé

RP-259 seul : il ne dépend d'aucun autre retour.

## La règle qui aurait évité le retour

RP-259 : un outil de lot trace son lot en une écriture, jamais en un processus par ligne.

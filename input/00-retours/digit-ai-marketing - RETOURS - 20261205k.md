# Retours forges — digit-ai-marketing — 20261205k

- **Contexte** : revue à charge, par le Trio, du prompt de l'exercice Claude Code et Railway ; deux décisions posées au porteur à l'issue de la revue.
- **Références ledger** : `forge\ledger.jsonl` seq 1180 (entrée `type: retour`), constat seq 1178, réservations seq 1173 à 1177.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 2 numéros de décision écrits en 2 secondes par l'écrivain du ledger, dont 1 déjà réservé 7 minutes plus tôt par une autre session du produit. Ce lot remonte 1 retour, tiré de 1 entrée du ledger, au pilot.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-234 | `forge/ledger.py question_humain --decision D-N` écrit sans erreur une décision déjà réservée par une autre session du même produit. Le hook de restitution le propose pourtant comme voie de réservation, à égalité avec `reserver-decision.mjs`. | 05/12/2026 : seq 1173 (session 2ac1bfd9, 17:59:57 UTC, `decisions_posees` D-241) ; seq 1174 (session f17db5da, 18:07:07 UTC, `decision` D-241), code 0. `reserver-decision.mjs` a rendu D-243 et D-244 juste après. Deux entrées annulées par un constat (seq 1178). | Faire contrôler par `ledger.py question_humain` le registre commun des décisions avant d'écrire, et refuser un numéro pris ; ou retirer `ledger.py` des voies que le message du hook propose, au profit du seul `reserver-decision.mjs`. Recette : deux sessions qui réservent le même D-N, la seconde est refusée. |

## Rattachement

Registre interrogé le 05/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-234 | `grep -c "reserver-decision" todo/TODO.jsonl` → 26 ligne(s) trouvée(s) | 26 | l'outil de réservation existe ; aucun item relevé ne vise le contrôle fait par `ledger.py` |

## Remarques restées au produit

- Les deux décisions sont reposées sous D-243 et D-244. Généralisable : oui, d'où RP-234.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce tour : le tour relit un prompt.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le geste `relire` du Trio a rendu PASS chez Codex (181 s) et chez Gemini (392 s), JSON complet, garde des noms PASS.

## Ordre recommandé

RP-234 seul.

## La règle qui aurait évité le retour

- `designateur-de-decision-sans-reservation` : un numéro de décision ne s'écrit qu'après une réservation qui contrôle le registre commun.

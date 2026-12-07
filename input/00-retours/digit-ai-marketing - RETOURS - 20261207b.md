# Retours forges — digit-ai-marketing — 20261207b

- **Contexte** : correction d'un prénom dans un compte rendu de formation (version 1.2), à la demande du porteur ; le hook avant outil a refusé un `mv` simple vers `old\`, puis le script de renommage a fait le déplacement.
- **Références ledger** : `forge\ledger.jsonl` seq 1269 (entrée `type: retour`), déplacement seq 1266, verdicts seq 1267, constat seq 1268.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 1 retour tiré de 1 entrée du ledger ; 1 refus de hook avant outil, légitime ; 3 passes de préjugement de la restitution, dont la dernière bloquée par la seule exigence d'un lot pour ce retour.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-244 | La règle LOT (TF-2329) exige un lot dans le tour pour tout retour écrit au ledger, même quand ce retour se déclare non généralisable et adressé au produit lui-même ; or FRICTIONS demande d'écrire ce retour pour pouvoir dire « reste au produit ». Les deux règles enchaînées transforment un refus de hook légitime en lot à remettre. | 07/12/2026 : refus du `mv` par le hook `renommage-livrable`, retour seq 1269 écrit avec `generalite: non` et `destinataire: digit-ai-marketing` pour lever FRICTIONS, puis `--prejuger` bloqué par LOT sur ce même retour. | Que LOT ignore un retour dont `destinataire` est le produit et `generalite` commence par « non », ou qu'un type d'entrée `friction_locale` lève FRICTIONS sans déclencher LOT. Recette : un refus de hook légitime se restitue « reste au produit » sans lot ; un retour généralisable exige toujours son lot. |

## Rattachement

Registre interrogé le 07/12/2026, dans `C:\dev\_stable\stable-20261203a\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-244 | `grep -c "TF-2329" todo/TODO.jsonl` → 5 ligne(s) trouvée(s) | 5 | TF-2329 pose la règle du lot dans le tour ; aucune ligne ne traite le cas d'un retour non généralisable adressé au produit |

## Remarques restées au produit

- `rendre_cr.py` annonce `python -I` dans son usage, mais `lxml` vit dans le site-packages de l'utilisateur, que `-I` coupe : le rendu ne passe que sans `-I`. Correction locale au script du run, non généralisable.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot. Le compte rendu sort du script du run `rendre_cr.py`.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook `renommage-livrable` a arrêté un `mv` qui aurait déplacé un livrable sans trace ; `renommer-livrable.mjs` a défait seul son déplacement sur un PDF verrouillé (EBUSY), sans état intermédiaire.

## Ordre recommandé

RP-244 seul.

## La règle qui aurait évité le retour

- `retour-local-force-en-lot` : un retour déclaré non généralisable et adressé au produit ne déclenche pas l'obligation de lot.

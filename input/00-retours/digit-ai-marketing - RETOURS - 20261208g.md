# Retours forges — digit-ai-marketing — 20261208g

- **Contexte** : documents Qualiopi de la formation « Claude Code et Railway », ajoutée au Lot 1 d'un client, 08/12/2026. `oracle-ecriture` refuse la source Markdown d'un QCM écrite au format que l'assembleur du produit lit depuis le 27/10/2026.
- **Références ledger** : `forge\ledger.jsonl`, entrée `retour` du 08/12/2026 sur EC-3.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 1 FAIL EC-3 sur `evaluation.md`, 15 questions de QCM à 3 options chacune ; 0 FAIL sur `programme.md` après correction.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-258 | EC-3 d'`oracle-ecriture` lit une question de QCM numérotée et ses options A, B, C en retrait de 4 espaces comme une liste au 3e niveau. Il n'y a que 2 niveaux : la question, puis ses options. | 08/12/2026 : `node oracles/oracle-ecriture.mjs evaluation.md` rend FAIL EC-3 sur « - A. Il porte la technique… », option de la question 1. Le même format sert aux QCM des sources Qualiopi du produit depuis le 27/10/2026. | Compter le niveau d'une sous-liste à partir de sa liste parente numérotée, et non par la largeur du retrait. Recette : « 1. **Question**\n    - A. option » passe ; un 3e niveau réel échoue toujours. |

## Rattachement

Registre interrogé le 08/12/2026, dans `C:\dev\_stable\stable-20261203a\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-258 | `grep -c "EC-3" todo/TODO.jsonl` → 1 ligne trouvée | 1 | TF-1529, sans rapport : densité de tirets d'incise, corrigé le 02/10/2026 |

## Remarques restées au produit

- La source du QCM garde son format : l'assembleur et le vérificateur du produit le lisent. Généralisable : non.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot.

## Documents mûrs

Aucun document mûr nouveau.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-programme-formation` a jugé PASS la journée de 12 séquences, mise à son format canonique, sur C1, C2, C4 et C5.

## Ordre recommandé

RP-258 seul.

## La règle qui aurait évité le retour

- `oracle-faux-positif` : une règle de forme compte la structure logique d'une liste, pas sa largeur de retrait.

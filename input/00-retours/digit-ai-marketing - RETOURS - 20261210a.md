# Retours forges — digit-ai-marketing — 20261210a

- **Contexte** : compte rendu d'une séance de formation tiré d'un enregistrement Plaud du 09/12/2026, transcrit par le geste `transcrire` puis jugé par oracle-docx et oracle-nommage le 10/12/2026.
- **Références ledger** : `forge\ledger.jsonl`, entrée `retour` seq 1396, verdicts seq 1394 et 1395.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 10/12/2026

Mesures : 1 retour sur 1 outil de forge-agents ; l'appel fautif a rendu SKIP au lieu de PASS sur 3 fichiers.

---

## Forge agents (`digit-ai-forge-agents`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-261 | `oracle-nommage.mjs` lit la valeur de `--profil` comme le fichier à juger quand l'option précède le chemin : l'appel rend SKIP « fichier absent » au lieu d'un refus d'usage. | 10/12/2026 : `oracle-nommage.mjs <fichier> --profil digit-ai` rend PASS ; `oracle-nommage.mjs --profil digit-ai <fichier>` rend SKIP, motif « fichier absent », artefact `digit-ai`. Cause : `args.find(a => !a.startsWith('--'))` prend le premier argument sans tiret, qui est la valeur de l'option. | Écarter la valeur de `--profil` par sa position avant de chercher le fichier, comme TF-1830 l'a fait pour `oracle-boite-entree.mjs`, et rendre un refus d'usage (exit 2) quand le fichier nommé n'existe pas. |

## Rattachement

Registre interrogé le 10/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-261 | `grep -c 'args.find\|premier argument' todo/TODO.jsonl` → 2 lignes trouvées | 2 | TF-1830, même défaut corrigé le 19/10/2026 dans `oracle-boite-entree.mjs`, pas dans `oracle-nommage.mjs` |

## Remarques restées au produit

- Le script de rendu des comptes rendus du produit écrivait `w:pBdr` après `w:spacing` ; oracle-docx (D5) l'a refusé et l'ordre est corrigé dans `forge\oracles\cr-plaud-20261205a\rendre_cr.py`. Généralisable : non.
- Plaud ne portait qu'un des 2 enregistrements de la séance ; le compte rendu couvre l'après-midi seul. Généralisable : non.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot.

## Documents mûrs

Aucun document mûr nouveau.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le geste `transcrire` a transcrit 2 h 42 min d'audio en 9 tranches sur l'abonnement, sans clé d'API ; son contrôle a signalé les 6 tranches aux horodatages au-delà de la durée, recalées ensuite.

## Ordre recommandé

RP-261 seul : un SKIP silencieux laisse croire qu'un nommage n'a pas été jugé, ou fait passer un livrable non jugé.

## La règle qui aurait évité le retour

- `outil-sans-garde-d-argument` : un outil écarte la valeur de chaque option avant de chercher son argument positionnel, et refuse l'appel quand l'argument trouvé n'est pas un fichier.

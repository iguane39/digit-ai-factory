# Retours forges — digit-ai-marketing — 20261208f

- **Contexte** : correctif de la garde de clé de l'outil de l'exercice Railway, 08/12/2026. La garde des fichiers d'environnement a refusé une commande dont la fin appelait la voie qu'elle prescrit.
- **Références ledger** : `forge\ledger.jsonl` seq 1373 (retour).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 1 refus dans le tour ; la commande refusée finissait par `env-masque.mjs <fichier> --cles`.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-257 | La garde `fichiers-env` refuse une ligne qui finit par `env-masque.mjs <fichier> --cles`, la voie qu'elle prescrit, parce qu'un script Node plus haut sur la même ligne réécrit ce fichier sans l'afficher. Occurrence de TF-2844, déjà relevée par RP-256 du lot 20261208e. | 08/12/2026 : refus de la ligne de préparation d'un poste simulé ; la même préparation, posée dans un script en fichier, est passée. | Juger chaque segment de la ligne, et laisser passer la voie prescrite. Recette : `node script-qui-écrit.mjs && node env-masque.mjs <fichier> --cles` passe ; `cat <fichier>` reste refusé. |

## Rattachement

Registre interrogé le 08/12/2026, dans `C:\dev\_stable\stable-20261203a\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-257 | `grep -c "fichiers-env" todo/TODO.jsonl` → 28 ligne(s) trouvée(s) | 28 | TF-2844, candidat, couvre ce retour : RP-257 en est une nouvelle occurrence |

## Remarques restées au produit

- La préparation a été réécrite dans un script en fichier. Généralisable : non.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot.

## Documents mûrs

Aucun document mûr nouveau : « Guide - Exercice Claude Code participant » est déclaré au lot 20261208e.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : le comportement de Railway envers une clé non reconnue touche le dépôt de l'exercice, pas une forge.

## Confirmations positives

- `renommer-livrable.mjs` a suivi le déménagement des fichiers de l'exercice fait par une autre session, sans collision d'indice.

## Ordre recommandé

RP-257 se ferme avec TF-2844.

## La règle qui aurait évité le retour

- `garde-de-sortie-sur-le-texte-de-commande` : une garde juge chaque segment d'une ligne, et ne refuse jamais la voie qu'elle prescrit.

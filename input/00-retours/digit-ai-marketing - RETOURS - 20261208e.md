# Retours forges — digit-ai-marketing — 20261208e

- **Contexte** : preuve de bout en bout du kit réparateur de l'exercice Railway, 08/12/2026. La garde des fichiers d'environnement a refusé une commande qui passait les secrets à une sonde sans les afficher.
- **Références ledger** : `forge\ledger.jsonl` seq 1333 (retour).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 1 refus sur 3 lancements de `node --env-file` dans le tour ; les 2 autres, seuls sur leur ligne, sont passés.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-256 | La garde `fichiers-env` refuse `node --env-file=<fichier des secrets> sonde.js` quand la même ligne lit un autre fichier par `readFileSync`, alors que le même lancement seul passe. Occurrence de TF-2861 et de TF-2844. | 08/12/2026 : refus sur la ligne qui enchaînait la recette, son résumé par `readFileSync` et la sonde ; `node --env-file=… server.js` et `node --env-file=… sonde-base.js` seuls, acceptés plus tôt dans le tour. | Admettre `--env-file` comme voie de passage des secrets à un processus (TF-2861), et ne juger que la lecture qui vise le fichier (TF-2844). Recette : le lancement passe quelle que soit la ligne ; `cat` ou `readFileSync` du fichier reste refusé. |

## Rattachement

Registre interrogé le 08/12/2026, dans `C:\dev\_stable\stable-20261203a\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-256 | `grep -c "fichiers-env" todo/TODO.jsonl` → 10 ligne(s) trouvée(s) | 10 | TF-2861, candidat, et TF-2844, candidat, couvrent ce retour : RP-256 en est une nouvelle occurrence |

## Remarques restées au produit

- La commande a été réécrite avec un script de résumé dans un fichier, sans la sonde de base. Généralisable : non.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot.

## Documents mûrs

- « Guide - Exercice Claude Code participant » (8 versions) : reste au produit, parce que ses versions du 08/12/2026 suivent les correctifs de l'outil Railway embarqué dans son kit, sans changement de forme ; sa forme est celle d'un guide autoportant d'exercice, propre à cet exercice.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : les refus de Railway du jour touchent le dépôt de l'exercice, pas une forge.

## Confirmations positives

- `allouer-indice.mjs --reserver` a tenu 6 indices du jour sans collision, avec une autre session vivante dans le même dossier.

## Ordre recommandé

RP-256 se ferme avec TF-2861.

## La règle qui aurait évité le retour

- `garde-de-sortie-sur-le-texte-de-commande` : une garde de lecture juge la lecture qu'elle vise, pas les mots voisins sur la ligne.

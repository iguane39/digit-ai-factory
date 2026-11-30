# Retours forges — digit-ai-marketing — 20261128a

- **Contexte** : rangement de 183 livrables de formation d'un client du produit en un dossier par formation, chaque déplacement joué par `renommer-livrable.mjs` du pilot, la voie qu'impose le hook `renommage-livrable`.
- **Références ledger** : `forge\ledger.jsonl` seq 1051 (entrée `type: retour`), déplacements tracés seq 867 à 1049, verdict de l'oracle du rangement seq 1050.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 28/11/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 183 appels du script pour 183 fichiers, 183 entrées `deplacement_effectue` au ledger ; une première passe de 183 refus `ENOENT` causée par un `\r` en fin de `--vers`. Ce lot remonte 1 retour, tiré de 1 entrée du ledger, au pilot.

---

## renommer-livrable.mjs (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RF-1 | Le script ne déplace qu'un fichier par appel et ne rogne pas ses arguments : un `--vers` terminé par `/\r`, venu d'un plan TSV écrit en CRLF sous Windows, n'est pas reconnu comme dossier ; le renommage vise alors un chemin terminé par `\` et rend `ENOENT` sans dire que l'argument porte un caractère de contrôle. | 183 refus sur 183 à la première passe, 183 succès une fois le `\r` retiré ; 183 appels et 183 entrées de ledger pour un seul rangement (ledger seq 867 à 1049). | Rogner les blancs et caractères de contrôle de `--de` et `--vers`, ou refuser l'argument en le nommant ; ajouter un mode `--plan <json {avant, apres}>` qui juge tout le lot avant de déplacer et le trace en une entrée. Fixture : un `--vers` terminé par `/\r`, refus explicite ou déplacement attendu. |

## Rattachement

Registre interrogé le 28/11/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RF-1 | `grep -i "renommer-livrable" todo/TODO.jsonl` | 3 | voisins : TF-2737 (corrigé, création du script), TF-2807 (candidat, déplacement déjà tracé non reproductible dans un arbre de commit propre), TF-2846 (candidat, indices remplacés laissés dans le dossier principal) ; aucun ne traite le mode lot ni la garde d'argument |

## Remarques restées au produit

Aucune remarque n'est restée au produit sur ce lot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `renommer-livrable.mjs` a emporté les caches d'oracle de chaque livrable et tracé chaque déplacement ; un échec défait bien le déplacement, aucun fichier n'est resté à moitié déplacé.
- `readme-dossiers.mjs` a préservé les rôles rédigés et régénéré 24 tables en un appel borné au dossier.

## Ordre recommandé

RF-1 seul sur ce lot.

## La règle qui aurait évité le retour

Un outil qui reçoit un chemin le nettoie ou le refuse en le nommant ; un rangement de masse se juge et se trace comme un seul lot.

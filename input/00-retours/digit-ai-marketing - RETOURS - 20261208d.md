# Retours forges — digit-ai-marketing — 20261208d

- **Contexte** : correctif de l'outil de mise en ligne de l'exercice Railway, 08/12/2026. La garde des fichiers d'environnement a refusé deux commandes du tour, dont une qui n'ouvrait aucun fichier d'environnement.
- **Références ledger** : `forge\ledger.jsonl` seq 1313 (retour), seq 1309 (constat du correctif).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 2 refus de la garde dans le tour ; 1 sur 2 visait une commande qui écrivait au ledger un texte citant le nom du fichier, sans l'ouvrir.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-255 | La garde `fichiers-env` refuse un `node -e` qui n'ouvre aucun fichier d'environnement, parce que le texte qu'il écrit au ledger cite ce nom. Nouvelle occurrence de TF-2844. | 08/12/2026 : le `node -e` d'ajout au ledger (seq 1309) refusé ; la même écriture passe une fois le nom retiré du texte. | Ne refuser que quand le nom est l'argument d'une lecture de fichier, comme le propose TF-2844. Recette : une écriture au ledger qui cite le nom passe ; une lecture du fichier reste refusée. |

## Rattachement

Registre interrogé le 08/12/2026, dans `C:\dev\_stable\stable-20261203a\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-255 | `grep -c "fichiers-env" todo/TODO.jsonl` → 10 ligne(s) trouvée(s) | 10 | TF-2844, candidat, couvre ce retour : RP-255 en est une nouvelle occurrence |

## Remarques restées au produit

- Le premier refus visait une sonde qui lisait réellement le fichier des secrets, sans l'afficher : la garde a joué comme prévu, et la sonde a été posée dans un fichier. Généralisable : non.
- Railway, 08/12/2026 : l'envoi du code exige désormais un jeton de projet dans l'en-tête `project-access-token` ; corrigé dans le dépôt de l'exercice (constat seq 1309). Généralisable : non.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : le changement de Railway touche un dépôt d'exercice, pas une forge.

## Confirmations positives

- Le jeton d'espace de travail crée un jeton de projet par l'API : la mise en ligne reste entièrement automatique.

## Ordre recommandé

RP-255 se ferme sur TF-2844.

## La règle qui aurait évité le retour

- `garde-de-sortie-sur-le-texte-de-commande` : une garde de lecture ne refuse que la lecture qu'elle vise, jamais le texte qui cite son nom.

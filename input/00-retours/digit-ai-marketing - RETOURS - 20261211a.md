# Retours forges — digit-ai-marketing — 20261211a

- **Contexte** : compte rendu de l'atelier produit d'un client tiré de 2 enregistrements Plaud du 10/12/2026, transcrits par le geste `transcrire`, relus à l'aveugle par le geste `relire`, rendus en Word le 11/12/2026.
- **Références ledger** : `forge\ledger.jsonl`, entrée `retour` seq 1405, verdicts seq 1401 à 1403, étape close seq 1404.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 1 retour sur 1 chaîne exercée 3 fois en 6 jours ; 3 copies datées des mêmes scripts dans le produit.

---

## Forge agents (`digit-ai-forge-agents`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-262 | La chaîne « enregistrement Plaud → compte rendu » vit dans le produit, recopiée à chaque run sous un dossier daté : téléchargement, découpe en tranches, transcription, assemblage, relecture aveugle, corrections, rendu Word, export PDF. Le contexte de transcription y est un texte libre du lanceur recopié, sans étape qui identifie la réunion. | 11/12/2026 : 3 dossiers `forge\oracles\cr-plaud-20261205a`, `cr-plaud-20261210a`, `cr-plaud-20261210b` portent `decouper.py` et `assembler.py` identiques et un `lancer.sh` copié. Le 10/12, 9 tranches sur 23 sont parties avec le contexte d'un autre client, recopié du lanceur précédent ; le transcript l'a démenti à la 1re tranche rendue. | Porter la chaîne dans un skill versionné de forge-agents (ou dans `delegue-a-codex-et-gemini`) : un geste qui prend l'identifiant Plaud, identifie la réunion sur la 1re tranche avant de lancer les autres, et rend les transcripts assemblés. |

## Rattachement

Registre interrogé le 11/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-262 | `grep -c -i 'plaud' todo/TODO.jsonl` → 1 ligne trouvée | 1 | TF-3073 (geste de transcription sur abonnement), voisin : il a créé le geste `transcrire`, pas la chaîne complète |

## Remarques restées au produit

- La garde rm-variable a refusé `rm -f $S/fin.txt` (cible variable) ; état voulu, commande réécrite sans suppression. Généralisable : non.
- La porte des noms du geste `relire` a refusé le dossier jetable (domaine du client dans les transcripts) ; relancé avec `--pseudonymes`, PASS. Généralisable : non, la garde a joué son rôle.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot.

## Documents mûrs

Aucun document mûr nouveau.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le geste `transcrire` a transcrit 6 h 44 min d'audio en 23 tranches sur l'abonnement, 6 en parallèle, en 14 minutes, sans clé d'API.
- La relecture aveugle par Codex puis par Gemini a relevé 6 défauts graves de fidélité qu'une relecture à l'œil aurait laissés passer.

## Ordre recommandé

RP-262 seul : la chaîne sert à chaque atelier enregistré, et son contexte recopié a déjà envoyé un autre client au transcripteur.

## La règle qui aurait évité le retour

- `capacite-hors-versionnement-de-forge` : une capacité exercée dans plusieurs runs réels se porte dans une forge versionnée, jamais en copies datées chez le produit.

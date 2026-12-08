# Retours forges — digit-ai-marketing — 20261208h

- **Contexte** : guide de l'apprenant et runbook d'une formation où un apprenant construit un produit d'exercice avec la Factory, de l'installation à la mise en ligne chez Railway, écrits depuis la doctrine du pilot le 08/12/2026 puis relus à charge par un agent contre cette doctrine.
- **Références ledger** : `forge\ledger.jsonl`, entrées `retour` seq 1389 et 1390, constat seq 1388.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 08/12/2026

Mesures : la relecture a relevé 3 bloquants et 22 mineurs sur les documents ; 2 tiennent à la doctrine elle-même et sont remontés ici.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-259 | La borne de la boucle de correction des tests diverge entre 2 références : « boucle bornée 3 cycles » dans l'accueil, « au plus 5 cycles, extensibles à 7 » dans les étapes du run, qui qualifie 3 d'ancienne borne. | 08/12/2026 : `references/ACCUEIL.md` l. 105 contre `references/ETAPES-RUN.md` l. 492-494. Un guide de formation écrit depuis la doctrine a repris 3, relevé par la relecture. | Aligner `ACCUEIL.md` sur `ETAPES-RUN.md`, ou y renvoyer sans recopier la borne. |
| RP-260 | La MEP n'a aucune voie de staging sans Docker, et la qualif hébergée ne dit pas comment elle se joue pour un produit d'exercice sans chaîne. Le poste type des exercices n'a ni Docker ni droit d'administrateur. | 08/12/2026 : `ETAPE-MEP.md` l. 248-252, M-1 l. 342 et M-4 l. 345 supposent Docker ; § 3 bis l. 1077-1100 déploie une qualif avant le GO ; D-279 (b) l. 891-900 ne traite que la chaîne. | Écrire au § 3 terdecies ce que devient la qualif d'un produit d'exercice, et dire si Docker est un prérequis déclaré du poste d'exercice ou s'il existe un staging de repli. |

## Rattachement

Registre interrogé le 08/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-259 | `grep -c '3 cycles' todo/TODO.jsonl` → 0 ligne trouvée | 0 | aucun |
| RP-260 | `grep -c 'sans Docker' todo/TODO.jsonl` → 1 ligne trouvée | 1 | TF-1042, sans rapport : parité de version d'interpréteur, corrigé le 17/09/2026 ; TF-3125 voisin, corrigé : il admet le déploiement depuis le poste d'un produit d'exercice, pas le staging ni la qualif |

## Remarques restées au produit

- Les documents de la formation portent Docker comme prérequis du poste et l'accord des gestes Railway avant la qualif. Généralisable : non.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot.

## Documents mûrs

Aucun document mûr nouveau.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La relecture a trouvé conformes à la doctrine la phrase d'usage, la bannière, l'installation sans question, l'ordre de l'accueil et la question d'accord, ainsi que la section « Chaîne de déploiement » du produit d'exercice.

## Ordre recommandé

RP-260 d'abord : il bloque la dernière étape de tout exercice mené sur un poste sans Docker. RP-259 ensuite.

## La règle qui aurait évité le retour

- `compte-cite-en-dur-perime` : une borne se lit dans sa référence unique, jamais recopiée ailleurs.
- `voie-d-exercice-incomplete`, classe proposée : une exception réservée aux produits d'exercice se juge sur toutes les portes de la MEP qu'un poste d'exercice franchit, pas sur la seule porte qui l'a fait naître.

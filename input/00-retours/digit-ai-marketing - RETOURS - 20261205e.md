# Retours forges — digit-ai-marketing — 20261205e

- **Contexte** : revue L99 en mode boucle du prompt qui fera produire le kit d'un exercice d'une journée sur Claude Code et Railway, demandée par le porteur le 05/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 1162 (entrée `type: retour`) ; décisions D-239 et D-240 aux seq 1160 et 1161.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 3 passes, 6 relecteurs aveugles ; à la passe 2, 2 relecteurs sur 2 ont relevé comme majeur l'absence d'un contenu que la règle du skill avait retiré. Ce lot remonte 1 retour, tiré de 1 entrée du ledger, au pilot.

---

## Analyse de prompt (`digit-ai-forge-agents`, skill `prompt-analyzer-l99`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-233 | En mode boucle, la règle TF-1391 retire du prompt réécrit tout contenu visible ajouté tant que sa décision est ouverte. Les relecteurs aveugles ne reçoivent pas cette règle : ils notent l'absence du contenu comme un défaut majeur, et la boucle corrige un défaut que sa propre règle a créé. | 05/12/2026, passe 2 : le code d'accès de l'application (D-239) et la consigne sur les données personnelles (D-240), retirés du prompt pour cette raison, relevés comme majeurs par les 2 relecteurs de la passe (notes de la version corrigée : 78 et 74). Le défaut s'est fermé à la passe 3 en posant les deux décisions, avec leurs options du ledger, dans l'étape de cadrage du prompt réécrit. | Écrire dans `couches.md` (Ch8, écarts à la lettre) qu'une décision de contenu visible encore ouverte se pose dans l'étape de cadrage du prompt réécrit, avec ses options et son défaut tels que le ledger les porte ; remettre aux relecteurs aveugles le texte de TF-1391. Recette : sur une boucle qui pose une telle décision, aucun relecteur ne relève l'absence du contenu retiré. |

## Rattachement

Registre interrogé le 05/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-233 | `grep -c "TF-1391" todo/TODO.jsonl` → 6 ligne(s) trouvée(s) | 6 | TF-1391 fonde la règle ; aucun item ne traite sa transmission aux relecteurs |

## Remarques restées au produit

- Le prompt réécrit livré par la revue pose déjà D-239 et D-240 dans son cadrage. Généralisable : oui, d'où RP-233.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce tour : le tour analyse un prompt.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le jugement apparié sans étiquette a tranché net à la passe 2 : les 2 relecteurs ont préféré la version corrigée, de 15 et 22 points.

## Ordre recommandé

RP-233 seul.

## La règle qui aurait évité le retour

- `conception-sur-resume-sans-texte-de-regle` : un relecteur qui juge un livrable reçoit le texte des règles qui l'ont façonné.

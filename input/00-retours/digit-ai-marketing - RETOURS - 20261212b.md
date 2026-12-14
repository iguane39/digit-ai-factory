# Retours forges — digit-ai-marketing — 20261212b

- **Contexte** : cartographie en PDF des exercices d'une journée de formation client, imprimée depuis son HTML par `fiche-en-pdf.mjs` de forge-audit, le 12/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 1460 (entrée `type: retour`) ; seq 1459 (verdict de `verifier-pdf`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 12/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : un PDF de 4 pages au format A4 paysage, voulu par `@page { size: A4 landscape }`, refusé par la règle P2 de `verifier-pdf.mjs` ; les règles P1, P3 et P4 passent. Ce lot remonte 1 retour à une forge.

---

## verifier-pdf (`digit-ai-forge-audit`)

L'oracle qui relit un PDF imprimé ne connaît que l'orientation portrait.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-234 | mineur | générique | **`verifier-pdf.mjs` refuse un A4 paysage.** Faits : le 12/12/2026, une cartographie de 4 pages, imprimée par `tools/fiche-en-pdf.mjs` depuis une feuille `@page { size: A4 landscape }`, rend FAIL P2 « 4 page(s) hors A4 portrait : 842×595 pt (attendu 595×842 pt) ». La table `FORMATS` (ligne 53) ne porte qu'une largeur et une hauteur par format, comparées dans cet ordre (lignes 112 à 114). Une carte ou un tableau large se lit en paysage, et le verdict ne se distingue alors plus d'un vrai format faux. (ledger seq 1459, 1460) | Accepter les deux orientations de `--format A4`, en disant laquelle a été lue ; ou une option `--orientation paysage` qui inverse la comparaison. |

## Remarques restées au produit

| id | Remarque | Pourquoi elle reste au produit | Généralisable |
|---|---|---|---|
| RM-7 | Les relectures à charge de la cartographie ont noté sa fidélité à la source 62, puis 72 sur 100 : flèches sans appui (E6 vers E7 pour P5, TF1 vers E4), secours de TF2 dit absent, règles de parallélisme démenties par P2. Tout a été corrigé avant remise. (ledger seq 1463) | Les déductions venaient de la session, pas d'un skill : la source était lue, mais des liens d'ordre ont été dessinés comme des liens de flux. | généralisable : non |

## Rattachement

Le retour RA-234 vise `digit-ai-forge-audit` ; le sidecar le porte à cette forge.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `fiche-en-pdf.mjs` a imprimé le format de la feuille de style, `preferCSSPageSize` compris : 842 × 595 pt relus par pypdf, texte extractible par pypdf et par PDFium.
- `run-oracles-design.mjs --rendu` a vu deux flèches confondues sur 24 à 48 px de tracé, que l'œil sur la capture n'avait pas relevées ; la paire de calques déclarée par `data-overlap-ok` a levé 2 009 recouvrements de fond sans masquer ce défaut.

## Ordre recommandé

1. RA-234, seul retour du lot.

## La règle qui aurait évité le retour

RA-234 relève de la classe `oracle-faux-positif` : l'oracle refuse un livrable conforme à sa propre feuille de style.

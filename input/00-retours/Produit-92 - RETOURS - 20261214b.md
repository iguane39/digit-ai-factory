# Retours forges — Produit-92 — 20261214b

- **Contexte** : autre — audit POC-to-Prod complet de Produit-92 par forge-audit (tenant `client-a`), seconde remarque du porteur sur le rapport rendu, 14/12/2026
- **Références hors run** : `forge/hors-run.jsonl` seq 4
- **Remise au pilot** : copier ce fichier, son sidecar et sa pièce jointe dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

---

Le porteur a refusé les textes du rapport d'audit de Produit-92 (indice `20261214b`). Il reprochait le périmètre fonctionnel de D00, écrit en un paragraphe de 3 817 caractères. Les notes Design Authority, les constats et les règles étaient aussi trop longs. Il demandait le format du modèle client : chapitres courts, phrases courtes, puces et sous-puces. Or le gabarit de forge-audit ne sait pas rendre ce format. Le produit a écrit un correctif, rendu l'indice `20261214c` avec lui, et le joint à ce lot.

## forge-audit (`digit-ai-forge-audit`)

La forme POC-to-Prod de la forge reprend la structure du modèle client sans ses encarts à puces. Aucune porte ne juge la longueur des textes rédigés.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-2 | majeur | produit+générique | Le modèle client « Client-A - Modèle Rapport d'audit POC-to-Prod - 20261105b » rend `perimeter_bullets` en `ul.pb-bullets` avec sous-liste `ul.pb-sublist` (lignes 2811-2815), et il interprète `<strong>`, `<em>` et `<code>` dans `note_da_bullets` (`renderInline`). Le gabarit `rapport-audit-poc-to-prod.template.html` 1.0.4 n'a que `resume`, rendu en `<p>` échappé (ligne 635), et il échappe `note_da_bullets` (ligne 638). Il ne peut donc pas produire le format demandé par le client. | Intégrer le correctif joint : `Produit-92 - RETOURS - 20261214b - PJ - patch forge-audit perimetre.patch`, 8 fichiers, sur la branche locale `perimetre-puces-modele-client` (arbre lié `C:\dev\_wt-forge-audit-perimetre`, non commité, non poussé). Il apporte `perimeter_bullets` et une liste blanche HTML (`htmlInlineModele`), le gabarit 1.1.0, deux contrôles de porte et 4 tests. Suite CI de la forge : 584 succès, 0 échec (585 tests). Règle qui aurait évité le retour : aucune ne couvre ce cas. Le gabarit déclare reprendre la structure du modèle client, et aucun oracle ne compare ses champs à ceux du modèle. |
| RA-3 | majeur | produit+générique | Aucune porte de forge-audit ne juge la longueur des textes rédigés. Le rapport de Produit-92 portait des `constats.desc` jusqu'à 1 073 caractères, des phrases de 74 mots et des `note_da_bullets` de 874 caractères. Les trois portes l'ont déclaré diffusable, et c'est le porteur qui l'a refusé. | Ajouter à `verifier-rapport` une règle de rédaction courte : limites par champ, mots par phrase, et aucun fait neuf quand un texte est raccourci. Le produit en a écrit un modèle, `forge/audit/20261214/verifier-redaction.mjs` (limites : justification 200, note DA 230, constat 330, action 290, règle 270, 30 mots par phrase). Règle qui aurait évité le retour : aucune ne couvre ce cas ; c'est un domaine sans oracle (§ 4 de quality-oracles). |

## Rattachement

Registre interrogé le 14/12/2026 : `grep -c "perimeter_bullets" todo/TODO.jsonl` → 0 ligne(s) trouvée(s).
Items recoupés : aucun. RA-1 (lot `Produit-92 - RETOURS - 20261214a`, remis ce jour) est voisin : il traite les balises affichées en clair. Le correctif joint couvre aussi ses contrôles de porte.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Les instructions de l'audit produisaient des textes longs (médiane des constats : 440 caractères) | 5 surcouches `redaction-courte-A..E.json` jugées par `verifier-redaction.mjs` (PASS). Constats ramenés de 38 864 à 23 532 caractères, notes Design Authority de 28 458 à 18 022. Verdicts, titres, preuves et actions identiques. Indice `c` rendu | oui | remonté en RA-3 |

## Retours sur les documents produits

| Document | Gabarit | Retour |
|---|---|---|
| Rapport d'audit POC-to-Prod de Produit-92 | `gd-rapport-audit-poc-to-prod` version 1.0.4 | RA-2 (périmètre et note Design Authority hors du format du modèle client) et RA-3 (longueur des textes non jugée) |

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

La porte de rendu `verifier-rapport-html` a refusé le premier rendu à puces : « périmètre D00 non rédigé dans le rendu ». Le correctif l'a adaptée pour accepter les puces. Le contrôle de version des gabarits (TF-1820) a exigé la montée en 1.1.0. Les deux contrôles ont tenu.

## Ordre recommandé

1. RA-2 : le correctif est prêt et testé ; sans lui, aucun rapport de la forge ne suit le modèle client sur ces deux encarts.
2. RA-3 : la règle de longueur évite que le porteur soit le seul contrôle de lisibilité.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RA-2 et RA-3 suivent un retour humain. Aucune règle existante ne les couvre. Classe retenue : `regle-ecrite-sans-oracle-qui-la-joue`. Le gabarit déclare reprendre le modèle client, et le porteur avait demandé des textes courts, mais aucun oracle ne joue l'une ou l'autre règle.

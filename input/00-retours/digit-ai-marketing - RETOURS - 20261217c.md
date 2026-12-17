# Retours forges — digit-ai-marketing — 20261217c

- **Contexte** : le 17/12/2026, le porteur a refusé la version b d'un post LinkedIn rédigé par Gemini et relu par le Trio : « décousu, sans hook, sans transition, sans regard extérieur ». Le post a été refait en version c.
- **Références ledger** : `forge\ledger.jsonl` seq 1666 (`retour`, destinataire le produit), seq 1664 et 1665 (refus et livraison).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 1 correction du porteur ; 1 brief refait ; 3 variantes jugées à l'aveugle par 3 relecteurs. Ce lot ne remonte aucun retour vers une forge : il dit pourquoi la correction reste au produit.

---

## Remarques restées au produit

| id | Gravité | Portée | Fait observé | Pourquoi il reste au produit |
|---|---|---|---|---|
| RA-254 | majeur | produit | **Un brief de rédaction a imposé un paragraphe par sujet, et le post est sorti décousu.** Le brief remis à Gemini pour la version b exigeait, pour chacune des 6 prédictions, un fait, un avis et un geste. Le texte en a fait 6 paragraphes parallèles. `oracle-run-reseau` (RR2, RR3, RR4, RR7, RR8) et `oracle-claims` l'ont jugé PASS : ils mesurent la longueur, la voix et les chiffres, jamais le fil. Le porteur l'a refusé le 17/12/2026 (ledger seq 1664). La version c, dont le brief exige une thèse, une accroche, des transitions et un regard extérieur, tient les 4 points pour un relecteur sur deux avant retouches et 4 sur 4 pour l'autre. | Généralisable : non. Le défaut vient d'un brief écrit dans la session, pas d'un outil de forge. La leçon est tenue en mémoire de session (post-linkedin-fil-accroche-regard). Le fil d'un texte relève de la lecture humaine, que `voix.json` nomme déjà (V7 à V9) sans la juger. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le classement à l'aveugle de 3 variantes par 3 relecteurs a tranché : 7 points contre 6 et 5. La variante retenue n'était la première que pour 2 relecteurs sur 3.

## Ordre recommandé

Rien à ordonner : aucun retour vers une forge.

## La règle qui aurait évité le retour

RA-254 : un brief de texte multi-sujets exige une thèse, une accroche et des transitions, et ne prescrit jamais un moule par sujet.

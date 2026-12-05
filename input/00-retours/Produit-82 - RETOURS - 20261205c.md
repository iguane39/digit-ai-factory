# Retours forges — Produit-82 — 20261205c

- **Contexte** : session 690e4b55 du 05/12/2026. Run de version : Design System et skills par organisation, Gemini, Grok et derniers Mistral au catalogue. La critique d'implémentation de forge-design a été jouée sur les pages Design System, Skills et Conversation, sous les chartes Digit-AI, Fit-Retail2 et TCO.
- **Références ledger** : `forge\ledger.jsonl` seq 681, 682
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-design, oracle-saisie

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-126 | mineur | générique | La règle SA4 a rendu FAIL sur un champ texte libre, la description d'un skill. Son aide citait l'exemple « Rédiger le compte rendu d'une réunion à partir de notes », et le motif `/à partir (de\|du) /` l'a lu comme une borne basse de date non câblée. Le champ est de type `text`, sans date ni nombre (seq 682). La page est passée après reformulation de l'exemple : 20 juges sur 20 en PASS. | SA4 ne cherche la borne basse que sur un champ `date`, `datetime-local`, `month`, `week`, `time` ou `number`, ou quand l'aide cite une date ou un nombre. |

## La règle qui aurait évité le retour

RT-126 propose la classe `faux-positif-oracle`, famille `hook-ou-gate`. Le pilot décide de sa création.

## Remarques restées au produit

- Seq 681 : sous la composition TCO, servie seulement par la pile locale sans `DIRECTION_DEFAUT`, l'en-tête déborde à 390 et à 768 px quand l'identifiant est une adresse longue. La largeur mesurée est de 562 px à 390 px. Défaut antérieur à ce run, non corrigé : la production et la qualif servent Tenon. Généralisable : non.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Dashboard tests » (5 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La critique d'implémentation a trouvé un espacement hors de l'échelle de 4 px (`margin: 3px`) dans la feuille neuve des skills, avant tout déploiement. Corrigé par le jeton `--espace-2xs`.

## Ordre recommandé

RT-126 seul.

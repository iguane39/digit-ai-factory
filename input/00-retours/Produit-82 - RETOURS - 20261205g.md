# Retours forges — Produit-82 — 20261205g

- **Contexte** : session 690e4b55 du 05/12/2026. Le porteur a collé les clés Mistral, Gemini et xAI. Elles ont été posées en qualif et en production, puis chacun des 7 nouveaux modèles a été appelé réellement sur la pile locale.
- **Références ledger** : `forge\ledger.jsonl` seq 702, 703
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

Aucun retour sur une forge dans ce lot.

## La règle qui aurait évité le retour

Sans objet : aucun retour sur une forge.

## Remarques restées au produit

- Seq 703 : Mistral Large 4 (`mistral-large-4-0`) est entré au catalogue sans appel réel. Ce modèle raisonne toujours et rend `message.content` en liste, la réflexion puis le texte. agentgateway 1.7.0 refuse cette forme et rend une erreur 502 « invalid type: sequence, expected a string ». Mistral refuse `reasoning_effort: none` sur ce modèle (400). forge_tests l'avait signalé, « inventorié, jamais exercé par la suite » (seq 693). La session a jugé ce constat acceptable parce qu'aucune clé n'était posée. Généralisable : non, la règle « un modèle neuf entre fermé tant qu'un appel réel n'a pas réussi » relève du catalogue du produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Dashboard tests » (6 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- forge_tests avait signalé chacun des 7 modèles neufs comme inventoriés et jamais appelés. Son constat annonçait le défaut avant la pose des clés.

## Ordre recommandé

Sans objet : aucun retour sur une forge.

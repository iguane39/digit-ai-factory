# Retours forges — Produit-82 — 20261205k

- **Contexte** : session 690e4b55 du 05/12/2026. Remplacement de Mistral Large 4 par Mistral Large 3, nouveau test de routage EF-12, déploiement en qualif puis en production (réponse du porteur à D-94).
- **Références ledger** : `forge\ledger.jsonl` seq 731
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Pilot, horloge des restitutions

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-141 | majeur | générique | Sous Git Bash, sur le poste Windows du porteur, `TZ=Europe/Paris date` rend l'heure UTC sans message d'erreur. Deux restitutions du 05/12 ont ainsi affiché des heures de Paris fausses d'une heure, de 16:27 à 17:18 au lieu de 17:27 à 18:18. S84 les a acceptées comme relevées. Mesure à 19:11 : `Get-Date` sous PowerShell, fuseau Romance Standard Time, contre 18:06 rendu par la commande Bash (seq 731). | La consigne d'horloge nomme une commande fiable sous Windows, `Get-Date` ou `date` sans `TZ` sur un poste réglé à l'heure de Paris. S84 compare l'heure affichée au `ts` UTC du ledger, décalage du fuseau compris. |

## La règle qui aurait évité le retour

RT-141 propose la classe `horloge-relevee-dans-le-mauvais-fuseau`, famille `horodatage-invente`, libellé « Heure relevée dans un fuseau autre que celui qu'elle annonce ». Le pilot décide de sa création.

## Remarques restées au produit

- La branche d'intégration `version-20261205-intentions` ne contient ni la version servie en production ni le correctif 01934a2 (seq 719). Le constat reste au produit, parce qu'il concerne la coordination de 2 sessions du même dépôt. Généralisable : non, le constat porte sur 2 branches de ce dépôt.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr nouveau ; « Produit-82 - Dashboard tests » est déclaré au lot 20261205a.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- forge_tests a signalé `mistral-large-2512` comme modèle neuf jamais exercé, et a daté les 3 clés du fichier de configuration local comme non versionnées.

## Ordre recommandé

RT-141 seul.

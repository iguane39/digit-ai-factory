# Retours forges — Produit-82 — 20261201k

- **Contexte** : le 01/12/2026 à 20:20, le porteur demande d'appliquer les remèdes aux 7 goulots du run et de les envoyer à la Factory, pour tous les produits, avec un travail régulier sur les goulots.
- **Références ledger** : `forge\ledger.jsonl` seq 588, 589
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, temps de cycle des runs

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-106 | majeur | générique | Aucune étape de la Factory ne mesure où le temps d'un run se perd. Le 01/12/2026, 7 goulots ont été trouvés à la main, après la question du porteur sur 9 h 40 de run sans rien en recette. Le produit a posé une revue régulière : `forge/GOULOTS.md` (registre G1 à G7, statuts, moments de revue), `forge/goulots/mesurer-goulots.mjs` et ses seuils, `forge/PIEGES-CONNUS.md`. Première mesure du 01/12 : verdict ALERTE, latence médiane de 216 minutes sur 11 décisions, 10 commits non déployés, vague 2 à 264 minutes. Preuve : seq 588. | Faire de la revue des goulots une étape de la Factory pour tous les produits : mesure à la fin de chaque vague, à l'ouverture et à la clôture de chaque run, outil de mesure au gabarit de produit, verdict cité dans la restitution de clôture. Le registre des pièges connus entre au gabarit de produit et à toute consigne d'agent. |
| RT-107 | majeur | générique | Les 2 vagues du 01/12 ont tourné avec un seul agent chacune, 3 h 37 puis plus de 4 h. Deux agents ne peuvent pas monter chacun sa pile Docker : les ports et le nom de projet de `docker-compose.yml` sont fixes. Preuve : seq 589. | Gabarit de pile à ports et nom de projet réglables pour tout produit qui monte une pile ; découpage d'une vague par groupe de fichiers, un agent et une pile par groupe. |

Ce lot complète les retours du même jour sur les autres goulots : RT-102 du lot `20261201i` (déploiement en recette à chaque vague verte), RT-103 et RT-104 du lot `20261201j` (décision ouverte non bloquante, tests parallèles, carte du code, contrôles d'écran incrémentaux). Ensemble, ils forment le paquet que le porteur demande d'appliquer à tous les produits.

## La règle qui aurait évité le retour

RT-106 : classe proposée `run-sans-mesure-de-ses-goulots`, famille `contrat-interface-forge` ; tout run mesure où passe son temps, contre des seuils, et remonte ce qui vaut pour d'autres produits. RT-107 : classe proposée `pile-de-test-non-isolable`, famille `contrat-interface-forge` ; une pile de produit se monte en plusieurs exemplaires sur un même poste.

## Remarques restées au produit

- La règle des goulots est inscrite au `CLAUDE.md` d'Produit-82, section des conventions locales. Généralisable : oui, elle part en RT-106.
- Les ports réglables et les lots de tests parallèles sont confiés à un agent du produit (A-15). Généralisable : oui, ils partent en RT-107 et RT-104.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le journal d'avancement des agents a fourni la durée de chaque vague à la minute, sans relevé manuel.

## Ordre recommandé

RT-106, puis RT-107.

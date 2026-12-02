# Retours forges — Produit-82 — 20261201r

- **Contexte** : audit forge_tests d'Produit-82 le 01/12/2026 à 23:13, comparé au rapport du 30/11, à la clôture de la vague 2 des écrans de l'Opérateur.
- **Références ledger** : `forge\ledger.jsonl` seq 617
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-tests, suivi des constats contestés

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-115 | majeur | générique | 20 des 27 contestations de `forge/constats-contestes.jsonl` visent un identifiant `fichier:ligne` absent du rapport du 01/12, parce que les lignes ont bougé. 28 des 29 constats de sécurité comptés « neufs par le code » portent sur des lignes écrites du 12/11 au 30/11 (`git blame`), déjà jugées. Il a fallu attribuer chaque constat à son commit pour trouver le seul vraiment neuf. Preuve : seq 617. | Repérer un constat par fichier, règle et empreinte du texte de la ligne, et suivre une contestation à travers les déplacements. |

## La règle qui aurait évité le retour

Classe proposée `constat-repere-par-numero-de-ligne`, famille `contrat-interface-forge` : l'identité d'un constat survit au déplacement de sa ligne.

## Remarques restées au produit

- Une contestation écrite par un heredoc Bash a perdu 2 antislashs (`\a` lu comme un caractère de contrôle), comme le décrit la leçon L-001. Contrôle rouge → vert : l'identifiant écrit ne figurait pas au rapport, puis il y figure après réécriture par un script Python. Généralisable : non, la leçon L-001 la couvre déjà.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- L'option `--precedent` a classé les constats en déjà présents, neufs par le code et neufs par la règle, ce qui a borné la recherche à 32 constats.

## Ordre recommandé

RT-115 seul.

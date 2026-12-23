# Retours forges — Produit-68 — 20261223d

- **Contexte** : autre — écriture de l'étude « Stratégie de tests de bout en bout », le 23/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 27 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 23/12/2026

Convention de gravité : bloquant · majeur · mineur.

## factory (`digit-ai-factory`)

Le type de nom d'un livrable n'est jugé qu'après son écriture, alors que son indice vient d'être réservé sous ce nom.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-14 | mineur | générique | Le 23/12/2026 vers 15:15, `allouer-indice.mjs --reserver` rend l'indice `c` pour le préfixe « Produit-68 - Stratégie - Tests de bout en bout ». Après l'écriture, le hook d'écriture signale G8 : « aucune famille du catalogue ne couvre "strategie tests" ». Le `mv` vers un nom de type « Étude » est refusé par le hook `renommage-livrable`, puis `renommer-livrable.mjs` le fait avec sa trace. `forge/hors-run.jsonl` seq 27. | Faire juger le type de nom par `allouer-indice.mjs` à la réservation, avec la liste des types admis dans son message ; fixture : un préfixe de type absent du catalogue rend un avertissement avant toute écriture. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le premier jet de l'étude comptait 12 tests Playwright tous sautés ; le recompte par fichier rend 11 déclarations, dont 7 sautées. | Document corrigé avant remise, oracle d'écriture rejoué. | non : erreur de lecture de la session | Corrigé dans le tour, sans remontée. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-ecriture.mjs` a nommé ligne par ligne les 4 tournures d'annonce et les 6 passages trop longs du premier jet : la passe 2 rend PASS.

## Ordre recommandé

1. RX-14 seul : il coûte 1 refus et 1 renommage tracé par livrable d'un type nouveau.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-14 relève d'un contrôle placé après le geste qu'il juge, classe proposée `controle-apres-ecriture` : la réservation de l'indice connaît déjà le nom et pourrait juger son type.

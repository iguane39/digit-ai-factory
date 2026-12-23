# Retours forges — Produit-68 — 20261223c

- **Contexte** : autre — rangement de la clé Mistral et préparation d'un droit sur l'usine du portail, le 23/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 26 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 23/12/2026

Convention de gravité : bloquant · majeur · mineur.

## factory (`digit-ai-factory`)

Le geste `ranger-secret.mjs` ne sait pas consigner un secret que le porteur a déjà écrit lui-même dans le fichier d'environnement.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-13 | mineur | générique | Le 23/12/2026, le porteur demande un fichier d'environnement vide et y colle lui-même la clé. Pour consigner son empreinte, `ranger-secret.mjs` exige la valeur sur l'entrée standard. La session tente un `node` en ligne qui lit le fichier : le hook `fichiers-env` le refuse (D-106 (b)). La voie qui passe enchaîne 2 outils, `avec-env.mjs` puis `ranger-secret.mjs` dans un `bash -c` : sortie « verdict : PASS », `forge/hors-run.jsonl` seq 25. | Ajouter à `ranger-secret.mjs` une option `--deja-au-fichier` : elle lit la valeur dans le fichier ignoré par git, sans l'afficher, et écrit la seule entrée `secret_range`. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Une commande `node` en ligne qui ouvre le fichier d'environnement est refusée par le hook. | Passage par `avec-env.mjs`, que le message du hook nomme. | non : le hook a raison, son message donne le remède | Corrigé dans le tour. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le message de refus du hook `fichiers-env` nomme la voie permise avec sa commande : la relance a réussi au premier essai.

## Ordre recommandé

1. RX-13, seul retour du lot.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-13 relève d'un geste du socle qui ne couvre qu'une des 2 façons de recevoir un secret, classe proposée `geste-socle-cas-non-couvert`.

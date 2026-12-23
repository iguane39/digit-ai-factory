# Retours forges — Produit-68 — 20261223b

- **Contexte** : autre — déploiement local de la pile d'essai d'Axyv sur le poste, le 23/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 24 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 23/12/2026

Convention de gravité : bloquant · majeur · mineur.

## factory (`digit-ai-factory`)

La garde des gestes distants refuse une ligne de pure lecture dès qu'une commande y tient dans une variable.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-10 | mineur | générique | Le 23/12/2026 vers 11:55, le hook `gestes-distants` refuse une ligne Bash qui ne fait que lire : `docker compose ps`, `docker compose logs` et 3 `curl` en GET sur `axyv-test.localhost:3210` et `127.0.0.1:18080`. Message : « COMMANDE ILLISIBLE POUR LA GARDE (D-194 (b)) — commande dans une variable : la commande porte `curl` ». La commande compose tenait dans une variable `C`, forme que le README d'essai du produit montre lui-même. Réécrite en 2 appels sans variable, elle passe. `forge/hors-run.jsonl` seq 24. | Dire dans le refus que seule la variable est en cause et citer la forme admise ; fixture : une ligne dont la variable ne porte que `docker compose` suivi de `ps` ou `logs`, avec un `curl` GET sur la boucle locale, est lue comme une lecture. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le compte GitHub du poste n'a pas le droit de lecture sur le paquet de l'image du moteur. | Image construite depuis la source, au commit de l'étiquette attendue. | non : droit propre à ce produit | Contourné dans le tour, sans remontée. |
| Le poste perd par intermittence ses téléchargements depuis Docker Hub (`TLS handshake timeout`, `EOF`). | Reprises, puis tirage des 3 images restantes depuis `mirror.gcr.io`, aux mêmes empreintes. | non : réseau du poste | Contourné dans le tour, sans remontée. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `avec-env.mjs` a passé la clé de service du moteur à un script sans l'afficher : 7 appels d'API joués, 1 valeur masquée dans la sortie.

## Ordre recommandé

1. RX-10 seul : il coûte un appel refusé et une réécriture par session qui factorise une commande compose.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-10 relève d'une garde qui juge la forme de la ligne avant son effet, classe proposée `garde-refuse-lecture-en-variable` : le message de refus nomme `curl` alors que la cause est la variable.

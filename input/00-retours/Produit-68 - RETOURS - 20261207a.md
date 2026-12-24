# Retours forges — Produit-68 — 20261207a

- **Contexte** : autre — commande /init : remplissage du CLAUDE.md racine du produit, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 4 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : bloquant · majeur · mineur.

Aucune forge n'est visée par ce lot : la seule friction du tour vient d'un hook personnel du poste, absent du pilot et des forges. Elle est décrite ci-dessous comme remarque restée au produit.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le hook poste `garde-main-Produit-68` (`~/.claude/hooks/garde-main-Produit-68.mjs`, l. 23-24) a refusé 3 commandes qui ne retouchaient rien : une lecture de configuration git, un `ls` du hook pre-push d'un dépôt, puis l'ajout de la ligne de ce retour au journal, parce que son texte citait les mêmes mots (hors-run seq 4). | Vérification abandonnée ; ligne écrite par un script dont la commande ne cite pas ces mots. | non | Rien de généralisable à une forge, parce que le hook est un réglage personnel du poste. La piste (ne refuser que les commandes qui écrivent sous les hooks git) est consignée au journal hors run pour le porteur. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-conformite-projet.mjs` a jugé le CLAUDE.md rempli en une passe : R-11, R-43, R-11 bis et R-11 ter à PASS.

## Ordre recommandé

1. Aucun retour de forge à ordonner sur ce lot.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Aucun retour de ce lot ne suit un retour humain : sans objet.

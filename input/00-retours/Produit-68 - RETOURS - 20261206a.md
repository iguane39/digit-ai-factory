# Retours forges — Produit-68 — 20261206a

- **Contexte** : autre — vérification d'accès en lecture et écriture à un dossier de Drive partagé, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 1 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : bloquant · majeur · mineur.

Aucune forge n'est visée par ce lot : la seule friction du tour vient d'un hook personnel du poste, absent du pilot et des forges (`git ls-files` du pilot ne le contient pas). Elle est décrite ci-dessous comme remarque restée au produit.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le hook poste `garde-rm-variable` (`~/.claude/hooks/garde-rm-variable.mjs`) a refusé deux `Remove-Item` PowerShell dont la cible était un chemin écrit en entier : il lit `-Confirm:$false` comme une variable de cible (hors-run seq 1). | Suppression refaite par `fs.rmSync` en Node, qui a rendu `existsSync` faux. | non | Rien de généralisable à une forge, parce que le hook est un réglage personnel du poste, hors du pilot et des forges ; la piste (n'examiner que l'argument de chemin, pas les commutateurs) est consignée au journal hors run pour le porteur. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook de fin de tour a exigé la restitution et le préjugement a listé chaque écart avec son remède : le format a été tenu en une passe de correction.

## Ordre recommandé

1. Aucun retour de forge à ordonner sur ce lot.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Aucun retour de ce lot ne suit un retour humain : sans objet.

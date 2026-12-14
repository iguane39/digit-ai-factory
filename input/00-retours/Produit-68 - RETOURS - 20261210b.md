# Retours forges — Produit-68 — 20261210b

- **Contexte** : autre — prompt de développement de R14 (recherche réglée sur les repères), le 10/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 19 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 10/12/2026

Convention de gravité : bloquant · majeur · mineur.

## factory (`digit-ai-factory`)

Le contrôle FRICTIONS du hook de fin de tour compte comme friction de forge le refus d'un hook personnel du poste, étranger à la forge.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-7 | mineur | générique | Le 10/12/2026, le garde personnel `C:/Users/iguan/.claude/hooks/garde-rm-variable.mjs` refuse « rm $F » dans une commande de lecture. La commande est relancée sans fichier temporaire, sans autre effet. `hook-restitution.mjs --prejuger` rend alors « FRICTIONS — […] 1 friction — refus_hook (Bash) », exige un retour au ledger, puis LOT bloque la fin de tour tant qu'un lot ne le remet pas. Le tour a donc dû écrire un retour et ce lot pour un garde qui n'appartient ni au pilot ni au produit. | Ne compter en friction `refus_hook` que les hooks de la forge (pilot ou `forge/hooks/` du produit), d'après le chemin de la commande du hook. Un hook personnel du poste reste un signal d'information. Fixture rouge : un refus de `~/.claude/hooks/x.mjs` ne doit pas exiger de lot. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Une suppression de fichier temporaire par variable (`rm $F`) est refusée par le garde du poste. | La lecture est relancée sans fichier temporaire. | non : règle du poste, déjà expliquée par son message | Corrigé dans le tour, sans remontée. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La relecture du code sur `origin/main` après `git fetch` a trouvé un profil de recherche changé depuis l'étude source (Assistant global à 0,9 vectoriel, commit `7d540bc`) : relire la référence distante plutôt que l'étude évite de prescrire sur un état périmé.

## Ordre recommandé

1. RX-7, seul retour du lot : il fait écrire un lot pour un geste étranger à la forge.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-7 suit un refus du hook de fin de tour sur une friction hors forge : classe `oracle-faux-positif`. Le contrôle ne distingue pas l'origine du hook qui refuse.

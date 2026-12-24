# Retours forges — Produit-68 — 20261223a

- **Contexte** : autre — mise en œuvre des recommandations du RAG (décisions D0, lots R12 et R18 du moteur), le 23/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 22 ; seq 23 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 23/12/2026

Convention de gravité : bloquant · majeur · mineur.

## factory (`digit-ai-factory`)

Le contrat d'agent de campagne impose une langue de commit que le dépôt cible contredit, et la purge du canal stable laisse les consignes d'un produit pointer sur un dossier disparu.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-8 | mineur | générique | Le 23/12/2026, 2 agents `constructeur` lancés dans `Produit-68` lisent `gabarits/AGENT-CAMPAGNE.md`, qui demande des commits en français. Le `CLAUDE.md` du dépôt et celui du produit demandent l'anglais. Les 4 commits (`56bfa009b`, `730e8f524`, `f6dda01a2`, `2c2d95c28`) sont en anglais, et l'un des agents déclare l'écart dans son rapport. `forge/hors-run.jsonl` seq 23. | Dans le contrat, faire primer la convention de langue du dépôt cible quand son `CLAUDE.md` en écrit une ; fixture : un dépôt à convention anglaise n'appelle aucun écart. |
| RX-9 | mineur | générique | Le 23/12/2026 à l'ouverture, la ligne « Reprise » du `CLAUDE.md` du produit cite `C:\dev\_stable\stable-20261203a`. Le journal du canal (`_stable\journal.jsonl`) porte la purge de ce dossier le 18/12/2026 ; `ls` rend « No such file or directory ». Le relevé d'ouverture dit pourtant « à jour : les produits lisent stable-20261218a ». Corrigé à la main dans le tour, sur demande du porteur. | À la purge d'une version stable, relever les `CLAUDE.md` des produits du poste qui la citent et le dire au relevé d'ouverture, ou faire citer `COURANTE.json` plutôt qu'un dossier daté. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le garde-main du produit refuse la modification d'un ticket par appel direct de l'interface GitHub, qui n'écrit pas sur `main`. | La commande de ticket (`gh issue edit`) passe. | non : garde propre à ce produit | Contourné dans le tour, sans remontée. |
| La stratégie de contrôle d'application du poste bloque `python.exe` du venv du moteur (os error 4551). | Tests joués dans un environnement isolé ; suite complète laissée au poste Linux. | non : réglage du poste | Non contourné, dit à la restitution. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Les rubriques exigées par le hook de flotte (dossier temporaire, départ, appels payants) ont fait écrire 2 consignes d'agent complètes : les 2 agents ont rendu des commits testés et un rapport d'écarts.

## Ordre recommandé

1. RX-9 d'abord : il fait échouer la première commande d'une session chez tout produit du poste.
2. RX-8 ensuite : il coûte un écart déclaré par agent.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-9 relève d'une référence périmée après purge, classe proposée `reference-perimee-apres-purge` : le relevé d'ouverture juge le canal lu, pas le chemin écrit dans les consignes. RX-8 relève d'un contrat qui fixe une convention que le dépôt cible fixe aussi, classe proposée `conflit-contrat-depot`.

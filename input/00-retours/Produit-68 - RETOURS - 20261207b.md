# Retours forges — Produit-68 — 20261207b

- **Contexte** : autre — retour du porteur après un `/init` manuel du CLAUDE.md, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 5 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : bloquant · majeur · mineur.

## pilot (`digit-ai-factory`)

L'adoption de ce projet existant, le 06/12/2026, a laissé un CLAUDE.md au gabarit brut : la session suivante a dû lancer `/init` à la main pour qu'il décrive le projet.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-1 | majeur | générique | Retour du porteur, le 07/12/2026 : « L'installation de la Factory ne fait pas un init du projet ensuite ? Est-ce que ce ne serait pas pertinent de l'inclure dans le process d'installation de la Factory pour être pleinement opérationnel à la fin de l'installation si un contenu projet existe déjà ? ». Mesuré : après l'adoption, `CLAUDE.md` portait `<NOM-PRODUIT>`, `<Une phrase : ce que fait le produit, pour qui.>`, `<types de la carte>`, `<commande>`, `<autre type de ce produit>` et des référentiels `<chemin>`. `adopter-projet-existant.mjs` ne remplit rien, par promesse (« pas un seul de ses fichiers n'a changé »), et `ouvrir-run.mjs` pose ses fichiers « avec ses marqueurs à remplir ». Seule la prose du gabarit le demande (« l'orchestrateur remplit les <…> »). Dans le même projet, `forge/CALENDRIER.md` et `forge/ENGAGEMENTS.md` gardent `date: AAAA-MM-JJ`, que l'ouverture signale « mal formé ». | Après la bannière, ajouter une étape d'instanciation automatique à la voie d'adoption (`PROMPT-PRODUIT-EXISTANT.md`). La session y lit le projet (README, manifestes, CLAUDE.md des sous-dépôts) et remplit les marqueurs des seuls fichiers que l'installateur vient de poser : la promesse sur les fichiers préexistants tient. Un CLAUDE.md préexistant n'est pas réécrit ; l'étape propose seulement des ajouts. La description reconstruite est marquée « à valider » (ISTO). Juges : R-11, R-11 bis et R-11 ter, plus R-20 avec `<NOM-PRODUIT>` et `<Une phrase …>` ajoutés à `marqueurs_a_instancier` de `gabarits/HERITAGE.json`. Les dates d'en-tête de CALENDRIER et ENGAGEMENTS se posent par script, à la date d'adoption. Règle qui aurait évité le retour : aucune ne le couvre, la règle « l'orchestrateur remplit les <…> » n'a ni geste ni juge (§ 4 de quality-oracles). |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le CLAUDE.md de ce produit est resté au gabarit brut entre l'adoption du 06/12/2026 et le 07/12/2026. | Rempli par un `/init` le 07/12/2026, jugé par `oracle-conformite-projet.mjs` (R-11, R-43, R-11 bis, R-11 ter à PASS). | oui | Le défaut de ce produit est corrigé ; sa classe vaut pour tout projet adopté et remonte en RX-1. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- L'adoption n'a modifié aucun des 4 dépôts préexistants : chacun garde son propre CLAUDE.md intact.

## Ordre recommandé

1. RX-1, seul retour du lot : il rend chaque adoption utilisable dès la bannière, sans run ni `/init` manuel.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-1 suit un retour humain. Aucune règle existante ne le couvre : le gabarit demande en prose de remplir les marqueurs, mais aucun geste ni aucun juge ne tient cette règle. Classe proposée : clé `adoption-heritage-a-marqueurs-non-remplis`, famille `heritage-produit`, libellé « L'adoption d'un projet existant pose des fichiers hérités à marqueurs qu'aucun geste ne remplit : la session suivante lit un gabarit au lieu du projet ». Classe voisine : `adoption-sans-ouverture-de-run`.

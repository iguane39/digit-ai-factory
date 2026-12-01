# Retours forges — Produit-82 — 20261130a

- **Contexte** : construction des tableaux de bord « Pilotage des coûts » et « Empreinte » par un agent constructeur, du 27 au 30/11/2026, puis vérification par la session principale le 30/11.
- **Références ledger** : `forge\ledger.jsonl` seq 457, 458, 459, 460, 461, 462, 469, 470, 471
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-11-30

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-design, oracles de la critique d'implémentation

Trois retours portent sur ce que les oracles comptent mal, ou ne comptent pas. Le quatrième porte sur le point d'entrée.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-76 | mineur | générique | `oracle-exploitabilite` X5 compte les boîtes d'un libellé de ligne et non ses lignes de texte. Le libellé « c-04 / Sans équipe » valait 4 lignes pour 2 sous `/Digit-AI`, et `SEUILS.tolerancePx` n'y est pas appliqué. Preuve : `forge\ledger.jsonl` seq 459. | X5 compte les lignes de texte rendues, avec la tolérance des autres règles. |
| RT-77 | mineur | générique | `oracle-tokens` T4 lit une règle `:root[…]:not([data-theme="dark"])` comme un bloc sombre. Il déclare alors le jeton défini en sombre seulement. Preuve : `forge\ledger.jsonl` seq 460. | T4 traite une négation du thème sombre comme un bloc clair. |
| RT-78 | majeur | générique | Aucun oracle ne juge le contraste des couleurs de série d'un graphique contre son fond (WCAG 1.4.11). Le 28/11, 31 couleurs sous 3:1 passaient toutes les critiques. Une mesure propre à l'étape les a trouvées. Preuve : `forge\ledger.jsonl` seq 461 ; base possible : `forge\etapes\version-20261127-tableaux-de-bord\mesures\contraste-series.py`. | Un oracle de contraste des séries rejoint la critique d'implémentation. |
| RT-79 | majeur | générique | `run-oracles-design.mjs --rendu` reste vivant après avoir écrit son verdict complet, quand le poste est chargé. Le 30/11, 3 critiques sur 8 ont été arrêtées après 300 s sans calcul. Deux portaient un rendu en SKIP : `PlaywrightContextManager` sans `_playwright`. Rejouées une à une, elles ont rendu 3 PASS. Preuve : `forge\ledger.jsonl` seq 470. | Le point d'entrée borne et ferme chaque navigateur qu'il ouvre, et rend la main dès son verdict écrit. |

## digit-ai-factory, hooks de session

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-80 | mineur | générique | Le hook Stop `suivi-agents` redemande le point de suivi à chaque fin de tour : 4 demandes consécutives le 27/11. Preuve : `forge\ledger.jsonl` seq 457. | Le hook ne redemande pas un point déjà donné pour le même agent dans le même quart d'heure. |
| RT-81 | mineur | générique | `hook-restitution --prejuger`, règle AFFICHAGE, prend `fidelite\DIFFERENCES.md` pour une synthèse déposée. Ce fichier est une liste de différences au frontmatter `destinataire: humain`, sans bloc 3 ni bloc 8. Le hook exige que l'écran en reprenne décisions, actions et verdict. Preuve : `forge\ledger.jsonl` seq 471. | La règle ne lit comme synthèse qu'un fichier qui porte les blocs du gabarit de restitution. |

## Remarques restées au produit

- Le pilotage des coûts déclarait le mois courant « clôturé » le jour de sa fin. Corrigé au commit fe18931, seq 458 (généralisable : non).
- `make test` n'avait pas été rejoué après une correction demandée par la critique. Corrigé par l'agent, seq 462 (généralisable : non).
- L'en-tête `Server` du portail annonce sa version et celle de Python (`oracle-exposition` EX-11). À corriger au prochain tour, seq 469 (généralisable : non).

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Les mesures d'alignement et de débordement de l'étape budgets-cles ont servi de base à l'agent : 0 débordement sur 450 états au 30/11.
- L'arrêt borné des critiques (300 s sans calcul) a évité un blocage de 39 heures comme celui du 28/11.

## Ordre recommandé

1. RT-78 : un défaut d'accessibilité passait toutes les critiques.
2. RT-79 : un point d'entrée qui ne rend pas la main fait perdre une critique sur trois sous charge.
3. RT-76, RT-77, puis RT-80 et RT-81.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Ce lot ne suit aucune correction humaine. Un oracle compte ce que l'œil voit, une famille de défauts visibles a son oracle, et un outil rend la main dès son verdict écrit. Classes proposées : `oracle-faux-positif`, `contraste-des-series-non-juge`, `outil-qui-ne-rend-pas-la-main` et `hook-qui-redemande`.

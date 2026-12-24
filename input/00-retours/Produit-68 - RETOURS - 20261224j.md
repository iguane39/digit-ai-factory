# Retours forges — Produit-68 — 20261224j

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, rapports de 4 agents sur les écarts de conformité et 2 écrans, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 27 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-41 | majeur | générique | Le 24/12/2026, `CLAUDE-PRODUIT-DETAIL.md` ligne 143 dit pour les textes d'application « `check_maquette.py` (C15) ; style : revue, aucun oracle ». `oracle-textes-application.mjs` existe pourtant dans forge-design, présence vérifiée par la session ; un agent a perdu 3 minutes à chercher. `forge/ledger.jsonl` seq 27. | Corriger la ligne 143 : nommer `oracle-textes-application.mjs` et situer `check_maquette.py` dans `ameliore-le-design`. |
| RX-42 | mineur | générique | Le même jour, d'après un agent, le hook de famille G8 rejette le type « Jeu », admis au registre des types de R-25 : aucune famille de `gabarits/documents/catalogue.jsonl` ne le couvre. `forge/ledger.jsonl` seq 27. | Ajouter une famille pour le type « Jeu » au catalogue ; test : chaque type du registre a une famille. |
| RX-45 | majeur | générique | Le même jour, d'après un agent, les citations « étude l. N » entre 3 études cassent dès qu'un chapeau exigé par L7 ajoute une ligne. Aucun oracle ne le voit ; 27 citations remises à jour à la main. `forge/ledger.jsonl` seq 27. | Un oracle des citations de ligne entre documents, ou une ancre nommée à la place du numéro de ligne. |
| RX-46 | mineur | générique | Le même jour, d'après un agent, le moteur Markdown de `generer-page-etude.mjs` ignore les titres de lien. L18 exige alors un lien que L8 refuse quand son libellé est un code ; 4 essais, 6 minutes. `forge/ledger.jsonl` seq 27. | Accepter `[x](#a "titre")` dans le moteur ; fixture : lien dont le libellé est un code de règle. |

## page HTML (`digit-ai-page-html`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-44 | majeur | générique | Le même jour, d'après un agent, `render_page.py` met 10 à 14 minutes sur une page de 13 000 px de haut : 40 minutes pour 4 passes, et le délai de 120 s de l'outil est dépassé. `forge/ledger.jsonl` seq 27. | Échantillonner les tuiles au-delà d'un seuil, ou une option de passe courte par largeur. |

## agents (`digit-ai-forge-agents`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-43 | mineur | générique | Le même jour, d'après un agent, le gabarit `gabarit-intentions.html` du skill `intentions` (`rendre.mjs` ligne 435) produit une meta description qui échoue à T1 de la lecture par un tiers. Page retouchée à la main sur 1 ligne. `forge/ledger.jsonl` seq 27. | Ouvrir la meta du gabarit par ce que la page permet de décider ; fixture jugée par `oracle-lecture-tiers`. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La ligne « Textes d'application » du `CLAUDE.md` du produit recopiait l'erreur de la table du détail. | Corrigée dans le tour : elle nomme `oracle-textes-application.mjs`. | généralisable : oui, par RX-41 | Remonté. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `renommer-livrable.mjs` a renommé 2 livrables et leurs caches d'oracle, tracé au ledger, sans geste manuel.

## Ordre recommandé

1. RX-41 et RX-45 d'abord : ils coûtent à chaque run.
2. RX-44, puis RX-42, RX-43 et RX-46.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-41 relève d'une table du socle qui ignore un outil du socle, classe proposée `outil-du-socle-absent-de-sa-table` : un test rapproche chaque ligne de la table du détail des oracles présents dans les forges.

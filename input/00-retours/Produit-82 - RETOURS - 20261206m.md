# Retours forges — Produit-82 — 20261206m

- **Contexte** : session 2142689b du 06/12/2026. Clôture de l'étape version-20261206-intentions (2ᵉ vague de sujets des intentions, D-98 d, D-95 b) : passe de cohérence du référentiel d'exigences par un agent rédacteur.
- **Références ledger** : `forge\ledger.jsonl` seq 850
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## forge-conception, oracle-ears et oracle-cascade-isto

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-168 | mineur | générique | Le 06/12/2026, `oracle-ears` a déclenché EA6 sur EF-171, EF-185 et EF-189, où « plafond » est une borne budgétaire et « refus » une réponse technique : le même faux positif qu'en seq 112 sur ENF-10. `oracle-cascade-isto` ne lit le test qui prouve une exigence qu'avec `--tests` et un motif ; son motif par défaut `E-\d{3}` ne lit ni `EF-xx` ni `EF-xxx`, d'où 64 constats O1 faux avant un rejeu avec `\b(?:EF|ENF)-\d{2,3}\b` (seq 850). | EA6 : liste d'exceptions de sens par domaine (budget, statut HTTP). Cascade : motif par défaut qui couvre les préfixes d'identifiant du référentiel lu. |

## La règle qui aurait évité le retour

RT-168 relève d'une classe à créer, `oracle-exigences-motif-ou-sens`, famille `contrat-interface-forge`.

## Remarques restées au produit

- RT-168, parade locale : énoncés reformulés à sens constant, et motif de la cascade donné à l'appel. Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La critique d'implémentation, rejouée par témoin sur le code d'avant l'étape, a séparé 9 défauts antérieurs de 0 défaut né de l'étape, sur 26 vues : une preuve qu'un verdict FAIL seul n'aurait pas donnée.

## Ordre recommandé

RT-168 seul.

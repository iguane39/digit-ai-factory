# Retours forges — Produit-68 — 20261224i

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, mise en page de 3 études pour lever des écarts de conformité, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 23 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## pilot (`digit-ai-factory`)

La page d'une étude longue ne sort pas conforme du générateur. Les preuves viennent du rapport de l'agent rédacteur ; la session ne les a pas rejouées.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-38 | majeur | générique | Le 24/12/2026, la sortie brute de `generer-page-etude.mjs` échoue sur 3 études : L7 et L40 partout, G11, G12 ou G14 selon l'étude. L'agent a écrit hors dépôt une enveloppe de 4 retouches, dont l'exemption L40 sur 14 sections. `forge/ledger.jsonl` seq 23. | Le générateur pose un champ de recherche par tableau et l'exemption L40 motivée ; il liste les chapeaux manquants avant de générer. |
| RX-40 | mineur | générique | Le même jour, R-32 ter exige la page d'une étude dont le nom fait 118 caractères ; la page née donne un chemin de 152 avec son sidecar, et R-4 plafonne à 150. Un FAIL en remplace un autre. `forge/ledger.jsonl` seq 23. | R-32 ter annonce le dépassement de R-4 dans son message, avec le renommage à faire d'abord. |

## page HTML (`digit-ai-page-html`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-39 | majeur | générique | Le même jour, `render_page.py` rend FAIL (CAP-1) une étude de 12 000 mots : à 390 px la page mesure 76 418 px et rien n'est capturé au-delà de 50 000 px. 0 constat bloquant sur les 8 largeurs mesurées. `forge/ledger.jsonl` seq 23. | Capturer par tuiles au-delà de 50 000 px, ou rendre CAP-1 en avertissement quand les mesures passent. |

## Remarques restées au produit

Aucune remarque n'est restée au produit sur ce lot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Aucune confirmation positive sur ce lot.

## Ordre recommandé

1. RX-38 d'abord : chaque étude longue coûte une enveloppe hors dépôt.
2. RX-39, puis RX-40.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-38 relève d'un générateur dont la sortie ne passe pas les oracles de son propre socle, classe proposée `generateur-non-conforme-a-ses-oracles` : la sortie brute d'un générateur du socle passe ses oracles sur une fixture longue et à plusieurs tableaux.

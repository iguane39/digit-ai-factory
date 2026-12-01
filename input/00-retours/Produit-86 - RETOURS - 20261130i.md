# Retours forges — Produit-86 — 20261130i

- **Contexte** : hors run (run `20261130a-restes-outil-a1-a8` clos, seq 1138) ; question du porteur sur la suggestion de la zone de saisie, action A-25.
- **Références ledger** : `forge\ledger.jsonl` seq 1140 (entrée `type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : remis le 30/11/2026

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Registre interrogé le 30/11/2026 : `grep -c "S175\|Réponse recommandée" todo/TODO.jsonl` → 3 lignes trouvées, toutes de TF-2928 (« la restitution ne donne pas la réponse recommandée en une ligne », classe `reponse-du-porteur-a-retaper`, statut corrige). RP-81 porte sur la correction de TF-2928 (règle S175 d'oracle-synthese) et se rattache à cette classe.

## La règle qui aurait évité le retour

La classe `reponse-du-porteur-a-retaper` (TF-2928) : la ligne doit ne proposer que ce que le porteur peut lancer par sa réponse ; et une règle de stabilité des sélecteurs A-N d'une restitution à l'autre.

## pilot (`oracles/oracle-synthese.mjs`, règle S175, gabarit `RESTITUTION.md`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-81 | majeur | générique | Le 30/11/2026, S175 a exigé « Réponse recommandée : A23 » pour une action `auto_ia` au motif `dependance_externe` (rejouer la mutation quand forge-tests sera corrigé) : une action que la réponse du porteur ne peut pas lancer. La zone de saisie de Claude Code a proposé « A15, A21 », sélecteurs d'une restitution antérieure. Le porteur, mot pour mot : « Pourquoi A15 & A21 sont proposés alors que les choix A22 & A23 sont affichés ? ». Deux causes : S175 compte toute action `auto_ia` sans regarder son motif ; la session avait renuméroté les mêmes actions d'une restitution à l'autre (A-15 devenue A-23), ce qu'aucune règle ne juge. | (1) S175 n'exige la ligne que pour les décisions posées et les actions `auto_ia` lançables par la réponse du porteur (hors `dependance_externe` et `programmée`) ; sans rien de lançable, pas de ligne. (2) Une règle de stabilité : une action garde son sélecteur jusqu'à sa clôture, jugée contre la restitution précédente de la session. |

## Remarques restées au produit

Aucune remarque n'est restée au produit : la session a expliqué la suggestion au porteur et tient désormais ses sélecteurs stables.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

| Document | Versions | Verdict |
|---|---|---|
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a, 20261125b, 20261130a et 20261130d à 20261130h) |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La ligne « Réponse recommandée » est bien affichée en texte ordinaire et n'a jamais bloqué un tour, comme S175 le prévoit.

# Retours forges — Produit-84 — 20261201c

- **Contexte** : le 01/12/2026, un agent `constructeur` de la session `8c496b07` ré-instruit l'audit POC-to-Prod de Produit-84 (A-4, rapport 20261201a) et relève 7 frictions d'outillage.
- **Références ledger** : `forge\ledger.jsonl` seq 419 et 420.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : remis le 2026-12-01
- **Complétude** : 2 entrées `type: retour` écrites au ledger depuis le lot 20261201b (seq 419 et 420), relues le 01/12/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Le rapport passe les portes mais échoue à la critique de rendu** : les vérificateurs de forge-audit et la porte du client rendent 0, et `run-oracles-design --rendu` rend FAIL sur le gabarit.
- **Un agent délégué ne peut ni lire les plateformes ni ranger sans écrire au ledger** : les jetons sont dans `.env`, et le rangement sous `old/` trace au ledger.

## digit-ai-forge-audit — vérificateurs, gabarit du rapport, copie-output

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RU-35 | majeur | générique | **Quatre trous des vérificateurs et du gabarit.** (1) `verifier-rapport` ne vérifie pas les preuves `fichier:ligne` : le 10/11, elles citaient un `faits.md` absent du dépôt, et `README.md:12-17` et `ADR-001:5` étaient faux. (2) `copie-output` prend le Dashboard tests le plus récent, même antérieur au commit audité (20261130b, v1.16.0, pour un audit de `9e06b25`). (3) `run-oracles-design --rendu` rend FAIL sur le rapport 20261201a : 4 séries du radar sous 3:1, et 7 bloquants V30 dans la barre de filtres à 390 px (`rapport-poc-to-prod.mjs:215`, `:794-797`). C'est une récidive de la classe de la seq 167. (4) Aucune règle de score n'est publiée : l'agent a reconstitué la pondération, rejouée sur les 17 notes du 10/11. | `verifier-rapport --depot --commit` contrôle chemin et ligne. Le dashboard antérieur au commit est refusé ou déclaré. Gabarit corrigé, et `--rendu` joué par la porte. La note est exposée par forge-audit. Règle qui aurait évité le retour : aucune. Classe proposée : `porte-aveugle-au-rendu`, famille `skill-ou-oracle-non-invoque`. |

## digit-ai-factory — hook renommage-livrable, contrat d'agent, ranger-secret

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-62 | majeur | générique | **Un agent délégué bute sur trois règles de la session.** (1) `renommer-livrable.mjs` écrit `deplacement_effectue` au ledger (seq 415 à 417) alors que la consigne interdisait à l'agent d'y écrire. (2) Les jetons rangés par `ranger-secret.mjs` sont dans `.env`, que le contrat interdit de lire : Supabase et Cloudflare n'ont pas été remesurés, les faits viennent de la mesure du 26/11. (3) Le hook `renommage-livrable` refuse un `mv` dans un export jetable hors dépôt (`C:\tmp`) : il juge le texte de la commande, pas le dépôt visé. | Une trace différée au journal de l'agent, reprise par la session. Un exécuteur de GET qui lit le jeton dans `.env` sans jamais l'afficher, ouvert aux agents. Le hook borné aux dépôts suivis. Règle qui aurait évité le retour : aucune. Classe proposée : `agent-delegue-sans-voie`, famille `hook-ou-gate`. |

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause : le rapport d'audit vient du gabarit de forge-audit, traité par RU-35.

## Documents mûrs

- **« CDC - Rapport d'audit POC-to-Prod »** (5 versions, du 04/11 au 01/12) : reste au produit, parce que sa forme est déjà celle du gabarit de forge-audit et de la porte du client Client-A ; les écarts de cette forme sont remontés par RU-35.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La porte du client du projet commun rend CONFORME (code 0) sur le rapport 20261201a, après 2 échecs le 05/11 et le 10/11.

## Ordre recommandé

1. RU-35 : un rapport qui passe ses portes et échoue au rendu est diffusé tel quel.
2. RT-62 : il rend possibles les audits délégués complets.

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Le recul de la supervision (sonde hebdomadaire depuis le 30/11, `sonde.yml:13`) reste au produit : c'est un réglage du produit. Généralisable : non.

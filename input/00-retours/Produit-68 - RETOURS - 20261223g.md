# Retours forges — Produit-68 — 20261223g

> **Annoté à la réception le 23/12/2026** : avant l'enregistrement de ce lot, le nom d'un dépôt privé du produit, absent des tables de noms du pilot, est remplacé par son rôle. La protection de ce nom est posée au porteur sous D-326. Le reste du lot est inchangé.

- **Contexte** : autre — vague de 8 agents sur le dépôt du portail du produit, mise en œuvre locale des recommandations du RAG, le 23/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 29 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 23/12/2026

Convention de gravité : bloquant · majeur · mineur.

## factory (`digit-ai-factory`)

Le contrat d'agent de campagne exige la recette entière avant chaque commit, ce qui ne tient pas quand une vague d'agents partage le poste.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-20 | majeur | générique | Le 23/12/2026, 8 agents travaillent en parallèle sur 8 arbres du même dépôt. La suite du plan de contrôle compte 5 768 tests ; sous 8 recettes simultanées, un agent mesure 241 tests en 30 min. 5 agents sur 8 dépassent la borne de 90 min (112 à 118 min), et 4 commettent sur une recette partielle qu'ils déclarent en écart. La session rejoue ensuite, sur la branche réunie et le poste libéré, 942 tests ciblés en 11 min 11 s. `forge/hors-run.jsonl` seq 29. | Dans `gabarits/AGENT-CAMPAGNE.md`, prévoir le cas de la vague : chaque agent joue la recette des fichiers touchés et de leurs consommateurs ; la recette entière se joue une fois, par la session, sur la branche réunie. Le hook de flotte peut le rappeler dès le 3e agent lancé sur un même dépôt. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Sur ce poste, le chargement des certificats prend 8 à 20 s par client HTTP et fait échouer 5 tests de délai du plan de contrôle. | Variable `SSL_CERT_FILE` posée vers une seule autorité pour la commande de test : 41 tests sur 41 passent. | non : réglage du poste | Contourné pour le test, dit à la restitution. |
| 8 tests de l'outil d'archives échouent sur l'état de départ comme sur les lots, par l'encodage de la console et par un nom de fichier terminé par un point. | Non corrigé : défaut présent avant les lots. | non : propre à Windows | Déclaré à la restitution. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Les rapports d'écarts des agents ont tous déclaré leur recette partielle : aucun n'a écrit « tests OK » pour une suite non jouée.

## Ordre recommandé

1. RX-20, seul retour du lot.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-20 relève d'une règle écrite pour un agent seul et appliquée à une vague, classe proposée `regle-agent-seul-en-vague`.

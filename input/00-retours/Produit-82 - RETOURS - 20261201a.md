# Retours forges — Produit-82 — 20261201a

- **Contexte** : revue L99 en boucle des 11 remontées du porteur du 01/12/2026 sur les écrans de l'Opérateur, avec points d'étape préjugés pendant l'attente des relecteurs.
- **Références ledger** : `forge\ledger.jsonl` seq 516
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, hook de restitution

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-90 | mineur | générique | Le 01/12/2026, `factory.mjs restitution --prejuger` a jugé un point d'étape contre un brouillon `.md` du dossier temporaire de la session, l'en-tête d'une revue L99 encore en cours, écrit par l'outil Write. Le préjugement a rendu 2 bloquants AFFICHAGE : « décisions du fichier jugé : aucune » et « actions du fichier jugé : aucune ». Le brouillon n'était pas une synthèse. Contournement : ajouter `gabarit:` à son en-tête (TF-2182). Preuve : `forge\ledger.jsonl` seq 516. | Ne retenir comme synthèse déposée qu'un fichier écrit sous `output\` ou `forge\`, jamais un fichier du dossier temporaire de la session. |

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le relecteur tiers Codex, lancé par `agent-tiers.mjs relire`, a trouvé à la passe 1 le bloquant que le relecteur Claude n'avait pas vu (contradiction du fichier téléchargé).

## Ordre recommandé

RT-90 seul.

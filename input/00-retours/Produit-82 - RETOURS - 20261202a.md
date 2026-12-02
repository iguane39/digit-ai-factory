# Retours forges — Produit-82 — 20261202a

- **Contexte** : contrôle de rendu des 56 écrans changés par la vague 2 d'Produit-82, le 02/12/2026 de 23:13 à 00:31, par l'agent de l'action A-20.
- **Références ledger** : `forge\ledger.jsonl` seq 620
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-02

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-agents, render_page.py du skill digit-ai-page-html

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-116 | mineur | générique | Sur la Conversation Tenon sans modèle, la déclaration `data-colonne-ok` lève V23 mais pas l'avertissement V28. V28 retire de l'encre la colonne déclarée et garde le rail de navigation seul ; sous `/Digit-AI`, l'avertissement s'étend même de 1920 à 1440 px. Le remède que le message propose n'est donc pas joué par l'oracle (TF-1013). Preuve : seq 620. | Faire jouer à V28 sa propre sortie : une colonne déclarée par `data-colonne-ok` sort du calcul de V28 comme de celui de V23, ou le message nomme une autre sortie. |

## La règle qui aurait évité le retour

RT-116 relève de la classe `regle-qui-interdit-son-propre-remede` : un contrôle n'écrit dans son message qu'un remède qu'il accepte.

## Remarques restées au produit

- L'ordre imprimé par `forge/outils/ecrans-changes.mjs` appelait `--oracle oracle-tokens`, que `run-oracles-design` ne trouve pas et rend SKIP. Contrôle rouge → vert : la forme imprimée rendait SKIP à l'agent, la forme `--oracle tokens` a rendu PASS sur 56 écrans en 17 s. Généralisable : non, outil propre au produit.
- L'agent a supprimé un fichier de cache qu'il n'avait pas créé (seq 619). Généralisable : non, écart isolé, sans effet sur le dépôt.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `run-oracles-design --rendu --instance` a classé les 9 refus en neufs et antérieurs sur 3 portails de comparaison servis par la même base.

## Ordre recommandé

RT-116 seul.

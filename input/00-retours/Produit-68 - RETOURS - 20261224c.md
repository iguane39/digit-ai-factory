# Retours forges — Produit-68 — 20261224c

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, étape design en delta, 2 maquettes d'Axyv OS, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 7 ; seq 8 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## design (`digit-ai-forge-design`)

Un contrôle de rendu accuse des icônes recouvertes par un menu ouvert, et 2 oracles supposent un thème sombre et une échelle d'espacement que le produit n'a pas.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-25 | majeur | générique | Le 24/12/2026, `render_page.py` rend V9 en échec sur la maquette `Produit-68 - Maquette - Clôture de projet dans Axyv OS - 20261224a.html` : 12 constats en clair, 12 en sombre. Les icônes visées sont recouvertes par un menu de statut ouvert. À 2560 et 3840 px, le menu ne recouvre aucune icône et V9 ne relève rien. La session a regardé la capture à 1920 px. `run-oracles-design --rendu --maquette` reste FAIL sur ce seul contrôle, 13 autres passent. `forge/ledger.jsonl` seq 7. | Exclure de V9 les éléments recouverts par un calque déclaré (`role="menu"`, `role="dialog"`) ; fixture : menu ouvert au-dessus d'une icône, aucun constat. |
| RX-26 | mineur | générique | Le 24/12/2026, d'après le rapport de l'agent de maquette, non rejoué par la session : `check_maquette.py` (C1) exige un thème sombre alors qu'Axyv OS n'en a pas, et la maquette porte un aperçu sombre que le produit n'aura pas ; l'oracle de jetons (T3) refuse des espacements justes écrits `calc(var(--espace) * n)`, forme de Tailwind v4. 4 passes d'oracles ont été nécessaires. `forge/ledger.jsonl` seq 8. | Laisser le produit déclarer « thème unique » avec son motif ; reconnaître l'échelle multiplicative de Tailwind v4 dans T3. |

## factory (`digit-ai-factory`)

Le crochet de rangement recommande ce que la règle 1 interdit, et sa voie de renommage n'est pas ouverte à un agent.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-27 | mineur | générique | Le 24/12/2026, d'après le rapport de l'agent de maquette, non rejoué par la session : la règle 1 de `REGLES-PROJET.md` interdit un dossier « créé pour l'occasion » sous `output\`, et le crochet de rangement (TF-2041) recommande de créer la famille `01-maquettes`. Le crochet refuse ensuite le `mv` d'un fichier jamais remis ; sa voie de renommage écrit au ledger, ce qu'un agent délégué ne fait pas. L'agent a fait `cp` puis `rm`. `forge/ledger.jsonl` seq 8. | Dire dans la règle 1 qu'une famille du registre des types n'est pas un dossier d'occasion ; ouvrir au crochet une voie sans écriture au ledger pour un fichier créé dans le tour. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le `JOURNAL.md` du portail cite `docs/spec.md:249`, ligne qui n'existe pas ; la bonne source est `docs/recherche-projets/demo-spec.md:249`. | À corriger dans le journal du portail avec le code des écrans. | non : erreur de référence d'un agent | Noté, correction programmée. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Les oracles de forge-design ont fait corriger à la source 5 défauts réels des maquettes : couleurs en dur, bouton sans écouteur, ligne de 179 caractères à 2560 px, contraste en sombre, dialogue translucide sur capture.

## Ordre recommandé

1. RX-25 d'abord : il met en échec toute maquette qui montre un menu ou un dialogue ouvert.
2. RX-26 et RX-27 ensuite : ils coûtent des passes, pas un verdict.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-25 relève d'un contrôle de rendu qui ignore l'empilement des calques, classe proposée `rendu-ignore-la-surimpression` : un élément recouvert par un calque déclaré n'est pas un élément rogné.

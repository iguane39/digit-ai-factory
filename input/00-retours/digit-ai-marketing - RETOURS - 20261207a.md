# Retours forges — digit-ai-marketing — 20261207a

- **Contexte** : challenge d'un brief de dîner d'affaires par le Trio (Claude, Codex, Gemini), puis version corrigée produite au tour suivant à la demande du porteur.
- **Références ledger** : `forge\ledger.jsonl` seq 1261, 1262 et 1263 (entrées `type: retour`), réponse du porteur seq 1259, livrables seq 1257 et 1264.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 3 retours tirés de 3 entrées du ledger ; 1 tour de plus demandé par le porteur pour obtenir le document corrigé ; 50 constats produits par 3 relecteurs sans document corrigé ; 36 paires de remplacement écrites à la main, dont 1 a créé un défaut relevé par un relecteur tiers.

---

## Forge-agents (`digit-ai-forge-agents`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-241 | Le Trio appliqué à un document s'arrête au challenge : la table du skill `delegue-a-codex-et-gemini` prévoit, pour « un document », la relecture à charge et la synthèse, jamais la version corrigée. | 07/12/2026 : « Fais challenger ce document … par le Trio » a rendu une note de 50 constats et une action A-445 « produire la version corrigée ». Le porteur : « Pour le challenge ne produit pas directement la version corrigée ? C'est bien l'objectif du challenge du Trio. » (ledger seq 1259 et 1261). | Ligne « un document » de la table du Trio : relire à charge, confronter, puis produire dans le même tour la version corrigée sous un nouvel indice, jugée par l'oracle de son domaine ; la note de challenge l'accompagne. Recette : une demande « challenge ce document par le Trio » finit sur un fichier corrigé lié à la ligne « Livré ». |
| RP-243 | Le geste `relire` exige qu'aucun nom réel ne parte chez un tiers, mais n'outille pas le remplacement : la porte des noms ne connaît que les tables du poste, pas les prospects d'un document. | 07/12/2026 : un script de remplacement écrit en session (36 paires) a créé « services managés managés » dans la copie ; Gemini l'a relevé comme défaut, écarté au recompte (ledger seq 1263). | Une option `--pseudonymes <table>` d'`agent-tiers.mjs` qui remplace dans le dossier jetable, contrôle les résidus et produit la table de correspondance de TF-3097. Recette : un document à 3 sociétés et 6 personnes part sans nom réel et sans doublon créé par le remplacement. |

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-242 | Ni la relecture d'intention ni la mobilisation n'ont vu que le livrable attendu d'un challenge est le document corrigé. | 07/12/2026 : bloc 1 « intention : savoir quoi corriger avant le dîner », relecture d'intention « sert », `mobiliser.mjs` « aucune forge », `hook-restitution --prejuger` affichable ; le porteur : « La pertinence de l'inclure aurait dû être vu par la Factory » (ledger seq 1259 et 1262). | Règle d'intention au pilot : une demande de challenge, de relecture ou d'audit d'un document du porteur a pour livrable par défaut sa version corrigée sous nouvel indice ; la relecture d'intention vérifie que le tour lie ce fichier. Recette : une restitution de challenge sans document corrigé lié est relevée. |

## Rattachement

Registre interrogé le 07/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-241 | `grep -c "Trio" todo/TODO.jsonl` → 2 ligne(s) trouvée(s) | 2 | TF-3056 et TF-3082 citent le Trio pour une relecture d'étude ; aucun ne prescrit la version corrigée |
| RP-242 | `grep -c "version corrigée\|version corrigee" todo/TODO.jsonl` → 10 ligne(s) trouvée(s) | 10 | aucune des lignes relevées ne fait du document corrigé le livrable par défaut d'un challenge |
| RP-243 | `grep -c "pseudonymis.*relire\|relire.*pseudonym\|dossier jetable.*pseudonym" todo/TODO.jsonl` → 3 ligne(s) trouvée(s) | 3 | TF-3097 traite des chemins changés par la pseudonymisation ; aucun item n'outille le remplacement lui-même |

## Remarques restées au produit

- L'objectif du dîner écrit dans la version corrigée est une proposition de la session, à confirmer par le porteur : non généralisable.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot. Le brief corrigé part d'un fichier fourni par le porteur ; sa mise au socle `digit-ai-page-html` a demandé 5 passes de correction, toutes dues au fichier d'origine.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le lanceur `agent-tiers.mjs` a contrôlé les 34 extraits cités par Codex et Gemini : 0 introuvable.
- `render_page.py` a refusé les tableaux qui débordaient à 390 px, et la revue de lecture a trouvé le chevauchement du bouton de thème qu'aucun oracle n'a vu.

## Ordre recommandé

RP-241, qui évite un tour de plus au porteur ; puis RP-242 ; puis RP-243.

## La règle qui aurait évité le retour

- `challenge-sans-document-corrige` : un challenge de document livre le document corrigé, pas seulement la liste des défauts.
- `pseudonymisation-tiers-non-outillee` : un envoi à un relecteur tiers pose ses noms d'emprunt par un outil qui contrôle les résidus.

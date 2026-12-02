# Retours forges — Produit-82 — 20261201c

- **Contexte** : 18 maquettes des tableaux de bord d'accueil par Claude, Codex et Gemini, étape version-20261201-ecrans-operateur, le 01/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 538, 539, 540, 541
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-page-html, oracle check_html

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-91 | mineur | générique | `check_html.py` refuse les 18 maquettes et le gabarit vide du kit sur 2 règles : L19 (`overflow-wrap: anywhere` sur 17 sélecteurs des feuilles du portail, la plupart sans élément dans la page) et L5 (le carré du logo `.brand-mark` lu comme un surlignage). Aucune n'est un défaut de la maquette. Preuve : seq 538, rapport de l'agent des maquettes. | Ne juger L19 que sur les sélecteurs qui habillent un élément rendu ; exempter un élément de marque déclaré. |

## quality-oracles, oracle-secrets

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-92 | mineur | générique | `oracle-secrets` refuse la maquette `Produit-82 - Maquette - Accueil Operateur Claude 1 - 20261201a.html`, ligne 6 454, sur le libellé « premier token » suivi de code. Aucun secret n'y figure. Preuve : seq 539. | Exclure le mot « token » employé comme unité de mesure d'un modèle de langage. |

## forge-agents, délégation à Codex et Gemini

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-93 | mineur | générique | `agent-tiers.mjs concevoir` envoie le kit à des services tiers sans contrôler les noms réels qu'il porte. L'agent a dû renommer à la main une direction qui porte le nom d'un client réel avant l'envoi. Preuve : seq 540. | Passer la table des noms interdits sur le dossier jetable avant l'envoi, et refuser l'envoi sur un nom trouvé. |

## digit-ai-factory, fiche locale des accès

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-94 | mineur | générique | Un agent qui lit la fiche locale des accès complets pour trouver un compte de démonstration en affiche les mots de passe dans sa transcription : 2 mots de passe de recette le 01/12/2026. Preuve : seq 541. | Fournir une lecture de la fiche sans valeurs, qui rend l'identifiant et le rôle d'un compte et range le mot de passe dans une variable d'environnement. |

## Remarques restées au produit

- Le cahier des maquettes ne rappelait pas la densité compacte seule : 2 maquettes de Gemini gardent la bascule Confortable et Compacte (généralisable : non).

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Les 4 appels à Codex et Gemini ont rendu PASS, de 708 à 1 062 secondes chacun, et leurs 12 maquettes montrent tous les indicateurs du cahier.

## Ordre recommandé

RT-93, puis RT-94, puis RT-91 et RT-92.

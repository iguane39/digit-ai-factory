# Retours forges — Produit-82 — 20261205h

- **Contexte** : session 5ca07d7e du 05/12/2026, étape `version-20261205-intentions`. Le lot WP-C, construit par un agent sur sa propre copie et sa pile isolée, a ajouté des écrans d'exploitation et joué la critique d'implémentation sur 18 écrans.
- **Références ledger** : `forge\ledger.jsonl` seq 706, 707, 708, 709 et 710
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-agents, skill digit-ai-page-html (render_page)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-135 | majeur | générique | À 1024 px sous TCO, la table des requêtes de l'Opérateur mesure 1 052 px dans un conteneur de 911 px qui défile et prend le focus ; la page ne déborde pas. `render_page` l'accuse en V1, alors que le socle prescrit ce conteneur défilant sous 1 280 px (seq 706). | V1 exempte une table placée dans un conteneur qui défile, avec `tabindex` et un nom accessible. |
| RT-136 | mineur | générique | Avant la fusion de ses colonnes, la même table mesurait 1 102 px pour `render_page` et 1 351 px pour Playwright, police Michroma chargée ; cause non établie (seq 707). | `render_page` attend `document.fonts.ready` avant de mesurer, et le dit dans sa sortie. |

## digit-ai-forge-design, critique d'implémentation

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-133 | majeur | générique | Sur l'Empreinte sous /Digit-AI, `run-oracles-design` rend SKIP pour l'état clair aux états ouverts : `render_page` plante sur la copie de rendu, alors que le même état rend PASS sur la page servie. Sous charge, il dépasse aussi le délai de 240 s (seq 708). | Le lanceur distingue le plantage du dépassement de délai, et rejoue sur la page servie avant de rendre SKIP. |

## Pilot, outil d'avancement des campagnes

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-134 | mineur | générique | `scripts/avancement.mjs` l. 54 écrit l'heure UTC sans fuseau : 7 lignes d'avancement du lot WP-C en portent une, rectifiées par 2 lignes ajoutées (seq 709). | L'outil écrit l'instant ISO 8601 avec son fuseau. |

## La règle qui aurait évité le retour

RT-135 relève de la classe `regle-qui-interdit-son-propre-remede`. RT-136 propose `mesure-de-rendu-avant-chargement-des-polices`, famille `page-html-socle`. RT-133 rejoint la classe proposée au lot 20261205e pour RT-129, `critique-de-rendu-non-tenable-sous-charge`. RT-134 propose `heure-ecrite-sans-fuseau`, famille `hook-ou-gate`. Le pilot décide de leur création.

## Remarques restées au produit

- L'en-tête de la composition TCO déborde à 390 px (480 à 562 px mesurés) sur toutes les pages, avant les lots ; l'exemple de l'outil de pile de l'étape doit donner les chemins `/tests/…` ; `oracle-saisie` SA6 accuse aussi les pages du lot WP-C, même cause que RT-128 du lot 20261205e (seq 710). Généralisable : non, sauf SA6, déjà remonté.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr nouveau ; « Produit-82 - Dashboard tests » est déclaré au lot 20261205a.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La preuve d'échec du lot a été rejouée sur l'image et le code du départ : 11 tests en échec, puis 86 réussis sur le code du lot.

## Ordre recommandé

RT-135, puis RT-133, puis RT-136 et RT-134.

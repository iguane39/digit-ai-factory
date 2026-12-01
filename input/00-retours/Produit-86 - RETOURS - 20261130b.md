# Retours forges — Produit-86 — 20261130b

- **Contexte** : hors run, synthèse direction du pentest Produit-81 (page HTML au socle client-a-page-html, PDF A4 imprimé par Chromium). Le porteur relève sur le PDF de l'indice b un chapitre commencé en bas de page, et demande une correction générale remontée à la Factory.
- **Références ledger** : `forge\ledger.jsonl` seq 1073 (`oracles_verdict`, contrôle rouge puis vert) et seq 1074 (`type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : remis le 30/11/2026

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Registre interrogé le 30/11/2026 : `grep -ciE "titre isol|orphelin.*(page|titre)|break-after|fin de page|bas de page" todo/TODO.jsonl` → 6 ligne(s) trouvée(s), aucune ne vise un titre isolé en bas de page imprimée : TF-0909 (dénominateur d'une page de couverture), TF-0971 (usage réel d'un modèle de restitution), TF-1144 (règle d'impression des onglets, L16), TF-1822 (gestes de reprise d'un produit), TF-2299 (rendu d'une page à scènes). Socle lu : `digit-ai-forge-agents/.claude/skills/digit-ai-page-html/assets/boilerplate.html` ligne 352 et `client-a-page-html/assets/boilerplate.html` ligne 94 ne portent qu'une règle de coupure, `.card { break-inside: avoid }` ; `scripts/check_impression.py` mesure G1 (impression claire) et la marge basse, pas la coupure d'un chapitre.
Classe la plus proche au registre : `oracle-faux-negatif-sur-rendu` (des oracles verts sur un défaut visible à l'œil) ; une classe propre est proposée : `page-html-titre-isole-en-bas-de-page`.

## forge-agents (`digit-ai-forge-agents`, skill `digit-ai-page-html`) et skill `client-a-page-html`

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-6 | majeur | générique | PDF de `output/old/Produit-86 - Rapport - Synthèse direction du pentest Produit-81 - 20261130b.html`, jugé `run-oracles-design --rendu` PASS (10 oracles applicables) et `check_html.py` PASS : le titre « 2. Ce que nous demandons à la direction » et son chapeau ferment la page 1, leur contenu ouvre la page 2. Le porteur, le 30/11/2026, mot pour mot : « Vois pour ne pas commencer un chapitre en fin de page de manière générale, à remonter à la Factory. » Contrôle exécuté (impression Chromium en média print, texte par page lu par pypdf) : page 1/5, titre suivi de 2 lignes. `break-after: avoid` sur le titre et le chapeau ne suffit pas : au 1er essai de l'indice c, 2 titres restaient isolés, Chromium coupant devant une grille et devant une carte insécable plus haute que l'espace restant. Ledger seq 1074. | Au boilerplate des deux socles, en `@media print` : `h2` insécable avec une réserve d'espace (`main h2::after { content:""; display:block; height: var(--reserve-titre, 40mm); margin-bottom: calc(-1 * var(--reserve-titre)) }`), titre et chapeau en `break-after: avoid`, cartes longues sécables avec intertitres collés à leur paragraphe. Correctif tenu sur l'indice c : 6 chapitres, 11 lignes au moins sous chaque titre sur sa page. |
| RA-7 | majeur | générique | Aucun oracle du socle ne mesure la coupure d'un chapitre à l'impression : le défaut de RA-6 n'a été vu qu'à l'œil, par le porteur, après des verdicts verts. | Ajouter à `check_impression.py` une règle « titre isolé en bas de page » : imprimer en média print, lire le texte de chaque page, échouer quand un `h2` est suivi de moins de N lignes (4) sur sa page, hors dernière page. Prototype exécuté : rouge sur l'indice b (1 titre), vert sur l'indice c. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le chapitre 2 commençait en bas de la page 1 du PDF de la synthèse | Indice c : réserve d'espace sous chaque `h2`, cartes de scénario sécables à l'impression | oui | Corrigé chez le produit ; la généralisation passe par RA-6 et RA-7. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

| Document | Versions | Verdict |
|---|---|---|
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a, 20261125b et 20261130a) |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé : le défaut est de mise en page, vu par le porteur.

## Confirmations positives

- Les boîtes de marge `@page` (`@top-right`, `@bottom-left`, `@bottom-right`) sont rendues par Chromium : le texte extrait de chaque page du PDF porte la mention de classification et « Page N / 5 ».

## Ordre recommandé

1. RA-7 : l'oracle d'abord, pour que le défaut se voie sans le porteur.
2. RA-6 : la règle d'impression du boilerplate, jugée par cet oracle.

## La règle qui aurait évité le retour

Une règle d'impression du socle qui garde chaque titre de chapitre avec le début de son contenu, jugée par un oracle qui lit les pages du PDF : RA-6 et RA-7.

# Retours forges — Produit-90 — 20261215d

- **Contexte** : autre — session a798d832 du 15/12/2026, hors run. Demande du porteur : « Plusieurs règles de la Factory n'ont pas été respectées pour la génération du HTML. Et fais une liste avec accordéon pour le détail. Ce principe devrait être automatique avec la Factory lorsque les listes ont des détails. »
- **Références hors run** : `forge/hors-run.jsonl` seq 14, 15, 16 ;
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-page-html (socle de page HTML)

Le porteur demande que la ligne dépliable devienne la forme par défaut d'une liste à détails.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-7 | majeur | générique | Le 14/12/2026, une fiche HTML remise portait un tableau de 15 points, chaque ligne renvoyant par ancre à une fiche détaillée plus bas (15 articles). Le 15/12, le porteur l'a refusée : « fais une liste avec accordéon pour le détail. Ce principe devrait être automatique avec la Factory lorsque les listes ont des détails ». `check_html.py` 1.67.0 sur cette page : « L38 listing qui renvoie son détail ailleurs (avertissement) : 6 ligne(s) ». Refaite en lignes dépliables (`tr[data-detail]`, `table-detail.js`) : `check_html` PASS, `render_page` PASS, 15 lignes sur 15 ouvertes par `--etats-ouverts`. Récidive de la classe : TF-0757, TF-1036, TF-1742, TF-2921. | Passer L38 en bloquant, la demande du porteur valant décision ; poser au boilerplate un exemple de liste à ligne dépliable (tableau, `table-detail.js`, règle d'impression) ; faire dire au message de L38 la commande `embarquer-composants.mjs --poser … --composants table-detail.js`. |

## Charte client Client-A (skill `client-a-page-html`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-8 | majeur | générique | Le 14/12/2026, la fiche a été bâtie sur le boilerplate de `client-a-page-html` et jugée par son `check_html.py` : PASS. Le `check_html.py` du socle (65 règles, empreinte b0659301d7af) rend FAIL sur la même page : A1 (le boilerplate Client-A charge lui-même Google Fonts), A2 favicon, A4 titre sans indice daté, L3, L4 filtres, L13 recherche, L25 sommaire. Le boilerplate Client-A ne porte pas la bascule sombre S-G1. | Même remède que TF-2920 pour la charte Client-A : le contrôle de la charte Client-A appelle le juge du socle, et son boilerplate retire le chargement distant des polices et porte S-G1. |

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-9 | majeur | générique | Le 14/12/2026, la fiche a été retouchée par des scripts Python lancés depuis Bash. Le hook `page-html` est déclaré en PostToolUse sur `Write\|Edit\|MultiEdit` seulement : aucun rappel n'est arrivé, et la page a été remise sans journal `forge/oracles/<page>.json` (R-32), sans `REVUE.md` (R-32 quater) et sans « Historique du document » (R-32 quinquies). | Jouer `page-html` aussi en PostToolUse sur Bash et PowerShell quand un `.html` d'`output/` a changé depuis le début du tour, et y rappeler R-32, R-32 quater et R-32 quinquies. |

## La règle qui aurait évité le retour

- **RT-7** : classe `page-html-liste-renvoi-sans-detail` — la règle existe, en avertissement seulement.
- **RT-8** : classe `charte-client-sans-juge-du-socle` — une charte client juge seule, sans le socle.
- **RT-9** : classe `hook-contourne-par-ecriture-shell` — le hook ne voit que les outils d'édition.

## Rattachement

Registre interrogé le 15/12/2026, une commande par motif, sans borne (`grep -ciF` sur `todo/TODO.jsonl`) :

- « accordéon », « accordeon », « ligne dépliable » → 0 ligne.
- « L38 » → 7 lignes : TF-1742 (création de L38, avertissement), TF-2921 (L38 et identifiant seul ; charte Client-A sans L17 ni L38).
- « page-html-liste-renvoi-sans-detail » → TF-0757, TF-1742.
- « client-a-page-html » → 0 ligne.
- « charte client » → 8 lignes, dont TF-2920 (charte Client-A qui appelle désormais le juge du socle).

RT-7 est rattaché à TF-1742 et TF-2921 (récidive) ; RT-8 à TF-2920 ; RT-9 entre comme neuf.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Fiche 20261214a non conforme au socle | Refaite en 20261215a : liste dépliable, recherche, filtres, cartes cliquables, sommaire, bascule sombre, polices locales, historique, journal R-32, REVUE.md | oui, par RT-7 à RT-9 | Corrigée au produit ; la cause remonte ci-dessus. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé : aucun déploiement n'a été tenté sur ce lot.

## Confirmations positives

- `embarquer-composants.mjs --poser` a posé les 6 composants (filtres, recherche, ligne dépliable, cartes cliquables, arbitrage de visibilité, feuille des filtres) à la parité de leur source en une commande.
- Les messages de `render_page.py` nommaient chaque sortie acceptée (conteneur de lecture, `data-colonne-ok`, `data-mesure-lecture`) : chaque défaut s'est corrigé en un tour.

## Ordre recommandé

RT-7, puis RT-8, puis RT-9.

---
destinataire: porteur de la Factory
---

# Familles de tests du front : ce que la Factory exerce, ce qu'elle a gagné le 02/12/2026, ce qui reste

Produit-82 a remonté le 02/12/2026 que ses écrans étaient dits « jugés » sans qu'aucun test n'actionne leurs contrôles. Ce jour-là, la Factory a construit 4 contrôles neufs dans 3 forges, chacun prouvé rouge puis vert, et les a joués sur l'application servie. L'inventaire du code montre que 5 familles de gestes sur 9 restent sans aucun geste joué en navigateur ; chacune a désormais son ticket.

## 1. Ce qui a changé le 02/12/2026

Le tableau suit les 4 retours du produit ; une ligne vaut un contrôle construit, la dernière colonne dit ce qu'il a donné sur l'application servie.

| Retour (lot 20261202c ou d) | Contrôle construit | Preuve rouge puis vert | Sur l'application servie |
|---|---|---|---|
| RT-118, recherche qui surligne sans filtrer (TF-3014) | composant `table-search.js` du socle `digit-ai-page-html` 1.60.0 ; règle G14 d'`oracle-filtres-tableau.mjs`, qui saisit une valeur et compte les lignes vues | table de 45 lignes : 45 vues sur 45 après saisie, FAIL ; avec le composant, 1 sur 45, puis 45 après effacement, PASS | non reconnu : le champ du produit (`type=search`, sans marqueur) échappe à G14, ticket TF-3027 |
| RT-119, écrans jugés sans contrôle actionné (TF-3015) | pan `controles` de forge-tests : un écran n'est jugé que si chacun de ses contrôles a été actionné par une étape de parcours | recherche jamais saisie : écran non jugé, FAIL ; saisie jouée : PASS (10 cas sur 10) | SKIP motivé : les parcours du produit sont en Python et n'écrivent pas de trace Playwright, ticket TF-3028 |
| RT-120, demande du porteur réduite par l'exigence (TF-3016) | pan `invariants-affichage` de forge-tests : une demande d'affichage se déclare en invariant joué sur les pages servies | « 1 315 tokens » FAIL, « 12,40 € » PASS (9 cas sur 9) | 25 cellules « Consommé » lues, invariant tenu sur l'état courant et sur l'état d'avant le 02/12 : les données locales n'ont aucune clé d'avant les euros |
| RT-121, deux contrôles pour un même geste (TF-3017) | `oracle-effets-controles.mjs` de forge-design, règle EC1 | sélecteur de rôle doublé d'un bouton « Accorder Opérateur » : FAIL exit 1 ; sans le bouton : PASS exit 0 | PASS sur les 2 états joués, qui ne portent pas le doublon ; l'état intermédiaire qui le portait n'a pas pu être ouvert en session |

Les 4 contrôles sont publiés : forge-tests `cfc7319`, forge-agents `b037187`, forge-design `6c3f1f6`.

## 2. Inventaire mesuré des familles

L'inventaire part du code de forge-tests, de forge-design, du socle `digit-ai-page-html` et de `quality-oracles`, relu le 02/12/2026 avant les constructions ci-dessus. Une ligne vaut une famille ; « exercée en navigateur » veut dire qu'un geste est joué puis son effet constaté, « rendu seulement » que la page est rendue et mesurée sans geste. La dernière colonne nomme le ticket qui porte le manque. Racines : `T` désigne `forge_tests/adaptateurs/` de forge-tests, `D` les `oracles/` de forge-design, `P` le socle `digit-ai-page-html` de forge-agents.

| Famille | État | Preuve (fichier:ligne) | Ce qui manque | Ticket |
|---|---|---|---|---|
| a1. Filtres de colonne | exercée en navigateur, sur option | `P/scripts/render_page.py:3500-3511`, actif seulement sous `--matrice-etats` (`:5104`) | un filtre non vide ne contrôle pas le compte de lignes | TF-3014 (G14) |
| a2. Recherche | exercée en navigateur depuis TF-3014 | G14 d'`oracle-filtres-tableau.mjs` | champ sans marqueur non reconnu | TF-3027 |
| a3. Tri | absente | `P/assets/table-filters.js:102-104`, exemple non câblé | aucun clic d'en-tête comparé | TF-3030 |
| a4. Pagination | absente | aucune occurrence jouée | aucun changement de page joué | TF-3031 |
| b. Contrôles de ligne et de carte | exercée en navigateur, sur option | `T/qualif.py:1519-1557`, sous `FORGE_TESTS_QUALIF_EFFETS=1` | pas de contre-action ; plafond de 25 par page | TF-3015 (pan `controles`) |
| c. Unicité du geste | exercée sur le rendu depuis TF-3017 | EC1 d'`oracle-effets-controles.mjs` | effet atteint hors d'une ligne non jugé | TF-3017 |
| d1. Formulaires, valeur fausse | exercée en navigateur | `D/lib/jouer_erreurs_formulaire.py:122-133` | une seule valeur fausse par champ | aucun |
| d2. Double soumission | absente | `D/lib/jouer_erreurs_formulaire.py:131-137`, un seul envoi | deux envois rapprochés jamais joués | TF-3032 |
| e. Aller-retour de données | absente | `T/qualif.py:1626-1656`, état déclaré seulement | création, modification, rechargement non joués | TF-3033 |
| f. Invariants d'affichage | exercée sur les pages servies depuis TF-3016 | pan `invariants-affichage` | formats régionaux hors invariant déclaré | TF-3037 |
| g. Droits par rôle | rendu seulement | `T/qualif.py:2096-2100`, `T/personas.py:718-776` | aucune action interdite tentée | TF-3034 |
| h1. États vides | rendu seulement | `P/scripts/render_page.py:3536-3550` | liste vide au premier chargement non jouée | TF-3031 à TF-3033 |
| h3. Chargement | absente | `T/qualif.py:1528`, attente réseau seule | état intermédiaire jamais jugé | TF-3035 |
| h4. Navigation et adresse | absente | aucun lien profond ouvert | état porté par l'adresse non relu | TF-3036 |
| i1. Clavier | exercée en navigateur, traversée seule | `T/clavier.py:184-226` | aucune activation au clavier | aucun |
| i2. Accessibilité, contraste, rendu, largeurs | rendu seulement | `T/accessibilite.py:489-533`, `T/visuel.py:83` | états après interaction non audités | aucun |
| i3. Langues et formats régionaux | absente en navigateur | `T/i18n.py:1-14`, sans navigateur | formats de nombre et de date non jugés | TF-3037 |

La cartographie de forge-tests, `docs/cartographie-familles-de-tests.md`, date du 02/08/2026 : elle dit le crawl navigateur absent, alors que 5 pans en navigateur existent aujourd'hui. Le code fait foi.

## 3. Contrôles de Produit-82 non exercés

Le pan `controles` devait rendre cette liste à partir des parcours du produit. Il ne le peut pas aujourd'hui : les parcours de Produit-82 sont écrits en Python et n'enregistrent pas de trace Playwright, et le pan rend SKIP sur les 2 copies servies. Le produit a, de son côté, corrigé les 3 défauts du lot et ajouté 2 étapes de parcours (recherche qui filtre, sélecteur de rôle unique).

Ce qui a été mesuré sur `/operateur/identites` servi, en session d'opérateur de démonstration, le 02/12/2026 :

| Contrôle | État 83a8c7d (avant le 02/12) | État courant |
|---|---|---|
| Champ de recherche de la table | présent, `type=search` ; non reconnu par G14, saisie non jouée | idem |
| Cellules « Consommé (30 jours) » | 25 lues, en euros | 25 lues, en euros |
| Contrôles de ligne en double | aucun (EC1 PASS) | aucun (EC1 PASS) |

Les copies ne portent que l'état enregistré du produit, sans ses modifications en cours. Écrire chez Produit-82 la trace de ses parcours, puis rejouer le pan, est un geste chez le produit : il se pose au porteur.

## 4. Les 2 règles de méthode, posées au porteur

Les lots portent 2 règles qui touchent la méthode du pilot et non une forge : une remontée du porteur se reformule en tâche testable avant de devenir une exigence (RT-119, décision D-263) ; une exception qu'une exigence ajoute à une demande du porteur se pose en décision ou se résout dans le code (RT-120, décision D-264). Le contrôle qui les vérifierait existe pour la seconde : le pan `invariants-affichage`, à condition que l'invariant soit déclaré.

## 5. Limites de ce relevé

- La recette entière de forge-tests était refusée avant tout changement (banc vert, tableaux de bord non ignorés) ; elle l'est restée, sans échec nouveau (TF-3029).
- La recette de `digit-ai-page-html` rend 1 117 cas sur 1 118 ; le seul échec vient d'un consommateur, les gabarits de `digit-ai-schemas`, antérieur au changement.
- Les copies servies du produit tournaient sous un nom de projet et des images propres ; les conteneurs de la pile du produit ont été recréés à 20:48 par sa propre session, pas par ce relevé.

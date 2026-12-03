# Retours forges — Produit-82 — 20261203a

- **Contexte** : session e48bec12 du 03/12/2026. Le porteur a demandé de réorganiser le volet de navigation et a demandé pourquoi un badge « Mise en service 1/3 » y figurait parmi les pages.
- **Références ledger** : `forge\ledger.jsonl` seq 662 et 663
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-03

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-design, critique d'implémentation

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-123 | majeur | générique | Un badge d'état inerte, « Mise en service 0/3 », a vécu 7 jours comme entrée du volet de navigation de la composition Tenon, entre deux liens. La maquette Tenon le portait dans l'inspecteur, pas dans le volet. render_page, oracle-exploitabilite et la comparaison des 6 écrans à la maquette ont rendu PASS (ledger seq 388 à 391). Le porteur l'a vu à l'œil (seq 663). | Un juge de la critique d'implémentation lit la liste des entrées d'une navigation servie, la compare à celle de la maquette et signale tout élément qui n'est pas un lien vers une page. |

## La règle qui aurait évité le retour

RT-123 propose la classe `navigation-servie-non-comparee-a-la-maquette`, famille `skill-ou-oracle-non-invoque`. Le pilot décide de sa création.

## Remarques restées au produit

- La fonction `navigation()` de `Produit-82/portail/vues.py` mêlait pages et badge (route vide) ; le volet Tenon recopiait ce badge en paragraphe (seq 662). Le test EF-29 vérifiait la présence du texte sur la page, pas sa place, et `e2e_vues_tco.py` l'attendait « dans la navigation » : le test a confirmé le défaut. Corrigé dans le tour : badge dans l'en-tête, lien vers le geste suivant, volet en sections. Généralisable : oui, porté par RT-123.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- render_page a trouvé le chevauchement du badge et du logo à 390 px (V4) dès le premier passage : le badge est passé en deuxième ligne de l'en-tête.

## Ordre recommandé

RT-123 seul.

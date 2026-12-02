# Retours forges — Produit-82 — 20261202c

- **Contexte** : session 9aae7f74 du 02/12/2026. Le porteur a trouvé sur la recette 3 défauts de base dans la page Identités, au lendemain d'une passe qui avait jugé 56 écrans : la recherche ne filtrait pas, le rôle ne se changeait pas depuis la ligne, le consommé restait en tokens.
- **Références ledger** : `forge\ledger.jsonl` seq 630 à 636
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-02

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-agents, skill digit-ai-page-html

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-118 | majeur | générique | La règle L4 « filtre, tri et recherche » se dit tenue avec `find-in-page.js`, qui surligne sans masquer les lignes. Chez Produit-82, 10 tables portaient ce champ. Sur la table Identités de la recette, « caroline » laissait 45 lignes sur 45 et affichait « 1 occurrence » : le porteur a jugé la recherche cassée. Aucun oracle ne saisit une valeur puis compte les lignes vues ; `render_page --etats-ouverts` remplit la recherche avec « a » pour mesurer la mise en page seulement. Second effet mesuré : le surlignage enveloppe le texte des boutons et des options d'un sélecteur, et la table débordait de 20 px à 1024 px (V1). Preuve : seq 630 et 634. | Un composant `table-search` du socle qui masque les lignes par `visibilite-lignes.js` et se combine aux facettes. `oracle-filtres-tableau` joue la saisie en navigateur : une valeur prise dans une ligne réduit les lignes vues, l'effacer les rend toutes. `find-in-page` n'enveloppe plus le texte de `button`, `select`, `option` et `label`. |

## digit-ai-factory et digit-ai-forge-tests

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-119 | majeur | générique | La vague A-20 du 01/12/2026 a « jugé 56 écrans » par `run-oracles-design --rendu` et `oracle-tokens`. Le lendemain, le porteur a trouvé 3 défauts sur l'un d'eux, invisibles à tout oracle de rendu. Les tests suivaient les identifiants d'exigence (EF-87, EF-88, EF-89), jamais les tâches : trouver une personne, changer son rôle dans les deux sens. Le seul test du champ de recherche vérifiait qu'un nom piégé restait du texte. Preuve : seq 630, 631 et 635. | forge-tests relève chaque `data-fonctionnalite` et chaque champ de recherche des écrans servis, puis rend la liste de ceux qu'aucune étape de parcours n'exerce. Un écran ne se dit « jugé » que si cette liste est vide. Une remontée du porteur se reformule en tâche testable avant de devenir une exigence. |
| RT-120 | majeur | générique | Le 27/11, le porteur a demandé des euros à la place des tokens (seq 405). L'exigence EF-77 a gardé les tokens pour les clés d'avant les euros, sans décision du porteur. La pile locale et les tests n'avaient aucune clé ancienne : seule la recette montrait le cas, sur 3 lignes (76, 1 315 et 21 103 tokens). Le porteur a redemandé le 02/12. Preuve : seq 632 et 636. | Toute exception qu'une exigence ajoute à une demande du porteur se pose en décision, ou se résout dans le code. La demande devient un invariant d'écran joué sur les pages servies de la recette : aucune cellule de consommé ou de budget ne s'écrit en tokens. |

## La règle qui aurait évité le retour

RT-118 propose la classe `recherche-de-tableau-qui-surligne-sans-filtrer`, RT-119 la classe `controle-d-ecran-jamais-exerce`, RT-120 la classe `demande-du-porteur-reduite-par-l-exigence`. Le pilot décide de leur création.

## Remarques restées au produit

- La recherche de chaque table filtre ses lignes, combinée aux filtres de colonne (commit 6ba02e6). Contrôle rouge → vert : sur la recette avant correction, 45 lignes sur 45 après saisie ; sur la pile locale après correction, l'étape e2e « rechercher un identifiant ne laisse visibles que ses lignes » passe (133 étapes sur 133). Généralisable : oui, voir RT-118.
- Le rôle se change depuis la ligne Identités, dans les deux sens. Contrôle rouge → vert : `test_ef50_operateur_change_le_role_depuis_la_ligne_dans_les_deux_sens` échoue sans le formulaire de ligne, passe avec. Généralisable : non, écran propre au produit.
- Le consommé d'une clé de conversation d'avant les euros se lit au coût de ses requêtes. Contrôle rouge → vert : `test_ef88_consomme_en_euros_meme_pour_une_cle_de_conversation_en_tokens` lit « 0 tokens » sans la correction, un montant en euros avec. Généralisable : oui, voir RT-120.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `run-oracles-design --rendu --instance` a mesuré le débordement de 20 px qu'introduisait le sélecteur de rôle à 1024 px, et l'a vu disparaître après correction.

## Ordre recommandé

RT-119 d'abord : il ferme la famille entière. RT-118 ensuite, RT-120 enfin.

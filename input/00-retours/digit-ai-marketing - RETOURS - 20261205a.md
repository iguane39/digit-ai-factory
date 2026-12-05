# Retours forges — digit-ai-marketing — 20261205a

- **Contexte** : une session du produit produit une fiche consultant d'une page (HTML et PDF A4 paysage) pour un client, au format « Dossier Consultant » déjà employé le 24/11/2026. Deux oracles du registre rendent un rouge sans défaut réel de la fiche.
- **Références ledger** : `forge\ledger.jsonl` seq 1142 et seq 1143 (entrées `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 05/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 2 oracles en faux positif sur 1 fiche, 1 contournement dans la page, 0 correction du porteur. Ce lot remonte 2 retours, tirés de 2 entrées du ledger, au pilot.

---

## Oracles du registre en faux positif sur une fiche d'une page (`digit-ai-forge-agents` et `digit-ai-forge-design`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-227 | `oracle-lecture-tiers` lit la `<meta name="description">` jusqu'à la première apostrophe droite : une description française (« bureaux d'études ») tombe sous 60 caractères et T1 rend « INTENTION ABSENTE ». | `quality-oracles/scripts/oracle-lecture-tiers.mjs` l. 115 : `content=["']([^"']*)["']`. Essai du 05/12/2026 : T1 rouge, puis vert en ne changeant que l'apostrophe droite en apostrophe typographique. TF-2872 a corrigé la capture selon le délimiteur pour les attributs de T2, pas pour la description. | Capturer `content` selon son délimiteur, comme TF-2872 l'a fait pour T2. Recette : fixture rouge actuelle, une description entre guillemets doubles qui contient « d'études » et une phrase d'intention, qui doit rendre T1 vert. |
| RP-228 | `oracle-document-imprime` DP4 juge « colonnes déséquilibrées » une page à panneau latéral et cartes sur deux colonnes dont la dernière carte occupe toute la largeur. | Fiche du 05/12/2026 : 25,0 mm d'écart lu, aucun vide réel sur le rendu à 110 points par pouce. La fiche du même format du 24/11/2026 rend 42,8 mm. `--pages-libres` ne s'applique pas à une page unique. Voisin : TF-2892 (DP4 sur un tableau Word). | DP4 retire du calcul un bloc qui chevauche les deux colonnes, comme TF-2892 retire le texte d'un tableau. Recette : le PDF de la fiche du 24/11/2026 vert ; une page à deux colonnes vraiment inégales, de 30 mm, toujours rouge. |

## Rattachement

Registre interrogé le 05/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-227 | `grep -ci "lecture-tiers" todo/TODO.jsonl` → 32 ligne(s) trouvée(s) | 32 | TF-2872 (capture d'attribut selon le délimiteur, T2 seulement) ; aucun item ne traite la description de T1 |
| RP-228 | `grep -ci "DP4" todo/TODO.jsonl` → 10 ligne(s) trouvée(s) | 10 | TF-2385 (règle DP4) et TF-2892 (DP4 sur un tableau Word) ; aucun item ne traite une carte pleine largeur |

## Remarques restées au produit

- `oracle-tokens` rend 23 relevés T3 sur la feuille héritée du format, autant que la fiche du 24/11/2026 : la question reste la décision D-35 du produit, sans retour neuf. Généralisable : non, la feuille est propre à ce format du produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `check_impression.py` mesure la marge basse du bandeau et l'impression depuis le thème sombre (0,00 % d'écart) : le défaut de la première fiche du format ne peut plus revenir sans rouge.

## Ordre recommandé

RP-227 d'abord, une expression régulière et une fixture ; RP-228 ensuite, une règle de géométrie.

## La règle qui aurait évité le retour

- `oracle-faux-positif` : un oracle qui lit un attribut HTML suit son délimiteur réel ; un oracle de géométrie ne compte pas un bloc pleine largeur dans une colonne.

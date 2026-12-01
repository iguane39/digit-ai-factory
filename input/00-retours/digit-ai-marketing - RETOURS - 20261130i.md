# Retours forges — digit-ai-marketing — 20261130i

- **Contexte** : au premier tour d'une session neuve, la réponse affiche « Boussole — niveau 5 · 97/100 · reste : un run de conseil. », puis « Le saviez-vous ? Dites « Je veux obtenir un conseil : … » : un run de conseil rend une trajectoire en plusieurs lots, sans toucher au code. », puis la réponse elle-même, sans séparation (capture du porteur, 30/11/2026 à 20:07). Demande du porteur, mot pour mot : « la Boussole et le saviez-vous ne doivent pas se noyer dans la réponse, mettre une ligne pleine avant et après pour bien séparer de la réponse attendue. Et fournir un peu plus d'infos sur les apports, parce que simplement tapez 3 mots ne différencie pas Claude de la Factory. Il faut expliquer qu'on en obtient plus avec la Factory, sinon aucun intérêt. » Le retour a été passé au crible L99 (revue du produit du 30/11/2026, 49 sur 100 avant, 84 projeté après) ; le porteur a validé ses 4 écarts à la lettre.
- **Références ledger** : `forge\ledger.jsonl` seq 1076 (revue L99) et seq 1077 (entrée `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 30/11/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 27 astuces lues dans `catalogues/astuces.jsonl` (13 du domaine factory, 9 de forges, 5 du domaine claude), 0 qui dise ce que la Factory rend de plus ; 1 consigne d'affichage sans séparation ; plafond AS2 de 30 mots, astuce servie de 20 mots. Ce lot remonte 2 retours, tirés de 1 entrée du ledger, au pilot.

---

## Boussole et astuce du premier tour (`digit-ai-factory`, hook-lexique, catalogue et oracle des astuces)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-225 | Le bloc « Boussole — … » et « Le saviez-vous ? … » est recopié en tête de la première réponse sans rien qui le sépare de la réponse : les trois se lisent comme un seul texte, et le porteur demande « une ligne pleine avant et après ». | `oracles/hook-lexique.mjs`, `contexteBoussole`, l. 346-350 (pilot lu à 798fc8dc) : « recopie en tête du dernier message de ce tour […] chacune en paragraphe propre (une ligne vide entre deux) ». Essai du 30/11/2026 : une restitution encadrée de deux filets `---` passe `factory.mjs restitution --prejuger`, 0 bloquant, 0 avertissement. | Encadrer le bloc d'un filet Markdown `---` avant et après, chacun avec une ligne vide au-dessus et au-dessous (sans elle, CommonMark fait du paragraphe précédent un titre « setext »). Même forme avec ou sans astuce. La consigne de `contexteBoussole` et les sections 1 et 8 de `references/BOUSSOLE.md` disent la même règle. Recettes : self-test de hook-lexique (avec et sans astuce) ; une première réponse type encadrée passe `hook-restitution.mjs --prejuger`, exit 0, en réponse courte et en restitution complète ; rendu constaté dans le terminal de Claude Code et dans l'extension VS Code. |
| RP-226 | Les astuces nomment un geste (« Dites … ») et ce qu'il déclenche, jamais ce que la Factory rend de plus que la même demande faite à Claude sans elle : pour le porteur, « simplement tapez 3 mots ne différencie pas Claude de la Factory ». Le plafond AS2 de 30 mots empêche d'ajouter cet apport. | `catalogues/astuces.jsonl`, 27 lignes lues le 30/11/2026 ; `oracles/oracle-astuces.mjs`, règle AS2, l. 128 (30 mots au plus) ; AST-J17 fait 20 mots, il en reste 10. | Chaque astuce des domaines factory et forge (22 sur 27) dit, après le geste, ce que la Factory rend de plus : un livrable nommé, un contrôle exécuté ou une trace consignée ; elle dit ce que la Factory ajoute, jamais ce que Claude rate ; l'apport se prouve par le champ `preuve`, sans superlatif ni comparaison chiffrée non mesurée. Les 5 astuces du domaine claude disent le bénéfice pour l'utilisateur. Plafond AS2 porté de 30 à 45 mots ; champ `apport` ajouté au schéma, obligatoire pour les domaines factory et forge, repris dans le texte et contrôlé par `oracle-astuces.mjs` (rouge : astuce factory sans apport, texte de 46 mots). Exemple pour AST-J17, prouvé par `references/RUN-CONSEIL.md` l. 6-12 (38 mots) : « Dites « Je veux obtenir un conseil : … » : au lieu d'un avis en une réponse, la Factory rend un diagnostic et des lots chiffrés avec leur retour sur investissement, chacun prêt à lancer en run, sans toucher au système étudié. » |

Hors périmètre des deux retours : la fréquence de l'astuce (décision 249, réponse « a »), la règle de choix de l'astuce, le calcul de la boussole.

## Rattachement

Registre interrogé le 30/11/2026, dans `C:\dev\digit-ai-factory`, une commande, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-225 | `grep -ci "boussole\|astuce" todo/TODO.jsonl` → 12 ligne(s) trouvée(s) | 12 | voisins : les lots L-01 à L-06 de la boussole (TF-2752 à TF-2757) ; aucun ne traite la séparation du bloc |
| RP-226 | `grep -ci "boussole\|astuce" todo/TODO.jsonl` → 12 ligne(s) trouvée(s) | 12 | même voisinage ; aucun ne traite l'apport des astuces ni le plafond AS2 |

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le bloc boussole et astuce du premier tour sort bien une fois, au premier message d'une session neuve, avec une astuce du catalogue : le mandat du 30/11/2026 tient sur ce poste.

## Ordre recommandé

RP-225 d'abord, un changement de consigne et de recette ; RP-226 ensuite, qui réécrit 22 astuces et l'oracle.

## La règle qui aurait évité le retour

- `bloc-injecte-colle-a-la-reponse` (famille restitution-forme) : un bloc injecté en tête d'une réponse se sépare d'elle visiblement, par un filet entouré de lignes vides.
- `astuce-sans-apport-de-la-factory` (famille affordance-ui) : une astuce de la Factory dit ce qu'elle rend de plus qu'une demande faite sans elle, preuve à l'appui.

# Retours forges — digit-ai-marketing — 20261206b

- **Contexte** : propale de la session 2 de FIT Retail construite sur le deck des parcours du 01/12/2026, avec son devis et son programme Qualiopi régénérés.
- **Références ledger** : `forge\ledger.jsonl` seq 1227 et 1228 (entrées `type: retour`), rectification seq 1229.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 2 retours tirés de 2 entrées du ledger ; 1 deck livré PASS le 01/12/2026 rendu FAIL le 06/12/2026 par 12 constats DP6 ; 2 programmes Qualiopi NON CONFORMES sur 2 règles de forme.

---

## Forge-design (`digit-ai-forge-design`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-239 | Une règle ajoutée à `oracle-document-imprime` (DP6, pastille décalée de sa ligne) fait passer en FAIL un deck déjà livré PASS, et rien ne le dit au produit avant qu'il reprenne ce deck. La règle est juste ; le livrable remis au client portait le défaut sans que personne le sache. | 06/12/2026 : le deck « Présentation Parcours Formations Claude session 2 » 20261201d, CONFORME le 01/12/2026, rend 12 constats DP6 majeurs (puces décalées de 3,8 pt) ; découvert en livrant la propale qui le reprend, corrigé dans `build.cjs` 2.0.1 (ledger seq 1227). | Quand l'empreinte d'un skill ou d'une forge change à l'ouverture, rejouer `run-oracles` sur la dernière version de chaque livrable de `output\` des 7 derniers jours, et lister ceux dont le verdict passe de PASS à FAIL. Recette : un livrable PASS hier, jugé par une règle nouvelle qui le refuse, apparaît dans le relevé d'ouverture. |

## Rattachement

Registre interrogé le 06/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-239 | `grep -c "rejug\|change de verdict" todo/TODO.jsonl` → 83 ligne(s) trouvée(s) | 83 | TF-0788 relève l'empreinte des règles du socle à chaque ouverture et dit qu'un verdict peut changer ; aucune ligne relevée ne rejoue les livrables déjà remis |

## Remarques restées au produit

- `md-vers-docx.py` (`forge\oracles\qualiopi-formations-fit-20261027a\`) écrit `w:spacing` après `w:jc` (D5) et laisse 10,3 mm de vide en fin de PDF (DP5) : script du produit, correction à faire ici (ledger seq 1228). Généralisable : non, le défaut vit dans un script du produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot : la propale, le devis et le programme sortent des générateurs du produit.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le relevé d'ouverture a bien signalé les 3 skills dont les règles du socle avaient changé ce jour (TF-0788).
- `allouer-indice.mjs` a rendu les 3 indices du jour sans collision avec la session parallèle.

## Ordre recommandé

RP-239, seul retour de forge du lot.

## La règle qui aurait évité le retour

- `classe-a-creer`, classe proposée `regle-nouvelle-sans-rejeu-des-livrables-remis` (famille `hook-ou-gate`) : une règle nouvelle d'un oracle rejoue les livrables déjà remis et dit lesquels elle refuse.

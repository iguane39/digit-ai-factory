# Retours forges — digit-ai-marketing — 20261130c

- **Contexte** : une fiche A4 de 12 pages pour un client du produit, générée en HTML puis exportée en PDF par Chromium, jugée par `run-oracles` (profil digit-ai) qui délègue le PDF à `oracle-document-imprime`.
- **Références ledger** : `forge\ledger.jsonl` seq 1054 (entrée `type: retour`), verdict final des oracles seq 1053.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 30/11/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 9 écarts durs DP2 sur 1 page, tous sur une carte à bord en tirets ; 0 écart une fois le bord passé en trait plein, sans autre changement. Ce lot remonte 1 retour, tiré de 1 entrée du ledger, au pilot.

---

## oracle-document-imprime (`digit-ai-forge-design`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RF-1 | DP2 prend un bord `dashed` pour le fond du texte qu'il entoure. Chromium peint un bord en tirets comme un tracé plein dont le rectangle couvre tout l'encadré ; l'oracle mesure alors le texte contre la couleur du bord, pas contre le fond réel. | Page 3 du PDF : `get_drawings` de PyMuPDF rend 4 tracés de 400 segments sur le rectangle de la carte, couleur du bord #0C7369 ; DP2 relève « INTERSESSION » #0C7369 sur #0C7369 (1,00:1) et 8 autres textes, alors que le fond peint est #EFFDFB. Bord passé en `solid` : 0 écart. Ledger seq 1054. | Pour le fond d'un texte, ne retenir qu'un tracé rempli dont la surface couvre la boîte du texte. Écarter un tracé fait de nombreux petits segments le long d'un contour. Fixture : une carte à fond clair et bord `2px dashed` foncé, texte foncé dedans, attendue PASS. |

## Rattachement

Registre interrogé le 30/11/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RF-1 | `grep -i "oracle-document-imprime" todo/TODO.jsonl` → 10 ligne(s) trouvée(s) | 10 | voisin : TF-2386 (corrigé le 10/11/2026, règles DP1 et suivantes) ; `grep -ci "dashed\|tiret"` sur ces 10 lignes rend 0 : aucun item ne traite le bord en tirets |

## Remarques restées au produit

- L'oracle de la fiche (`verifier.py`, propre au produit) mesurait la contenance des feuilles à 1 280 px de large au lieu de 210 mm : il laissait passer un débord de 13,3 mm. Corrigé au produit (fenêtre de 794 px), avec une preuve d'échec rejouée. Généralisable : non, l'oracle est propre au produit.
- Une classe CSS reprise pour le sommaire masquait une colonne entière de l'index ; aucun oracle du socle ne l'a vue, la relecture visuelle oui. Le produit a ajouté son propre contrôle (S10) ; pas de retour, faute d'une règle générale nette. Généralisable : non, le cas tient à un nom de classe repris par le produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-tokens` a relevé les 25 espacements hors de l'échelle de 4 px qu'une retouche avait introduits.
- La règle de lecture par un tiers de `run-oracles` a vu la suppression de la phrase d'intention de la page.

## Ordre recommandé

RF-1 seul sur ce lot.

## La règle qui aurait évité le retour

Un oracle de contraste mesure le texte contre la surface peinte sous lui, jamais contre le contour d'un encadré.

# Retours forges — digit-ai-marketing — 20261130e

- **Contexte** : un deck de 5 diapositives pour un client du produit, construit par `digit-ai-pptx`, exporté en PDF par PowerPoint, jugé par `run-oracles` (profil digit-ai) qui délègue le PDF à `oracle-document-imprime`. La diapositive 2 est un schéma de flux : des colonnes d'encadrés de hauteurs volontairement différentes.
- **Références ledger** : `forge\ledger.jsonl` seq 1059 et 1060 (entrées `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 30/11/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 3 écarts durs DP4 sur la page 2 du PDF, de 46,5 à 55,7 mm ; 0 écart avec `--pages-libres 2` ; `run-oracles` sur le même PDF reste NON CONFORME, faute de pouvoir passer cette déclaration. Ce lot remonte 2 retours, tirés de 2 entrées du ledger, au pilot.

---

## oracle-document-imprime (`digit-ai-forge-design`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RF-1 | DP4 lit les encadrés d'un schéma de flux, sur le PDF d'un deck, comme des colonnes de page. Les colonnes du schéma ont des hauteurs différentes par construction, et chacune devient un écart dur. | Page 2 du PDF : « la colonne de gauche (x=12.7 mm) finit à 130.6 mm, celle de droite (x=73.7 mm) à 74.9 mm — 55.7 mm d'écart », puis deux écarts de 46,5 mm. Avec `--pages-libres 2` : PASS, DP1 à DP5 sans écart dur. Ledger seq 1059. | Pour un PDF issu d'un PPTX (une page par diapositive), ne pas jouer DP4, ou n'y compter que des blocs de texte hors de toute forme pleine ou tracée. Fixture : une diapositive de 3 colonnes d'encadrés de hauteurs différentes, attendue PASS. |

## run-oracles (`digit-ai-forge-agents`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RF-2 | `run-oracles` ne relaie aucune déclaration propre à un oracle délégué : `--pages-libres` d'`oracle-document-imprime` ne peut pas lui être passé. Une page déclarée libre reste un FAIL au profil, et le verdict CONFORME devient inatteignable. | Même PDF : `oracle-document-imprime --pages-libres 2` rend PASS ; `run-oracles --profil digit-ai` rend « NON CONFORME — 1 oracle(s) en échec ». `grep -c "pages-libres" run-oracles.mjs` rend 0. Ledger seq 1060. | Accepter des options par oracle délégué (par exemple `--option oracle-document-imprime=--pages-libres=2`), les inscrire au rapport avec leur motif, et les rejouer telles quelles. Fixture : un PDF à page libre déclarée, attendu CONFORME. |

## Rattachement

Registre interrogé le 30/11/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RF-1 | `grep -ci "DP4" todo/TODO.jsonl` → 4 ligne(s) trouvée(s) | 4 | voisins : TF-2385 (corrigé, DP4 lu sur le PDF imprimé) et TF-2892 (corrigé, colonnes d'un tableau prises pour des colonnes de page) ; aucun ne traite les encadrés d'un schéma |
| RF-2 | `grep -ci "pages-libres" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) | 0 | aucun item : la déclaration n'est citée nulle part au registre |

## Remarques restées au produit

- Trois textes débordaient de leurs encadrés sur les diapositives 2 et 5 ; vus à la relecture des images, corrigés à la source. Généralisable : non, ce sont des longueurs de texte propres au deck.
- Le jeton vert d'eau de la marque donne 3,74:1 avec un texte blanc ; le code de l'intersession est passé en texte foncé. Généralisable : non, la marque porte déjà la règle de contraste et DP2 l'a vue.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-charte-pptx-semantique` (S5) a refusé le mot « profil », proscrit par la marque de l'émetteur, dans un titre et un bandeau.
- `oracle-document-imprime` (DP2) a relevé le contraste du code blanc sur le vert d'eau, que l'œil laissait passer.

## Ordre recommandé

1. RF-2 : il débloque tout oracle délégué dont une déclaration est légitime, pas seulement DP4.
2. RF-1 : il évite d'avoir à déclarer chaque page de schéma.

## La règle qui aurait évité le retour

Un oracle de mise en page ne juge que la forme qu'il sait reconnaître ; un orchestrateur relaie toute déclaration que ses oracles acceptent.

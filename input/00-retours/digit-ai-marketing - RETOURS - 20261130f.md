# Retours forges — digit-ai-marketing — 20261130f

- **Contexte** : le deck de présentation des parcours de formation d'un client du produit passe de 5 à 24 diapositives. Il porte une annexe avec sommaire, 3 intercalaires et une diapositive par session. Il est construit par `digit-ai-pptx`, exporté en PDF par PowerPoint et jugé par `run-oracles` (profil digit-ai).
- **Références ledger** : `forge\ledger.jsonl` seq 1064 et 1066 (entrées `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 30/11/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 3 constats D d'`accessibilite-deck.py` sur 3 intercalaires, levés en regroupant numéro et titre dans une seule zone. 15 écarts durs DP5 et 1 DP4 d'`oracle-document-imprime` sur 24 pages, levés par `--pages-libres`. Ce lot remonte 2 retours, tirés de 2 entrées du ledger, au pilot.

---

## accessibilite-deck.py (`digit-ai-pptx`, `digit-ai-forge-agents`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RF-1 | La règle D compte comme « forme sans texte » une zone dont le texte n'a aucune lettre. C'est le cas du numéro « 01 » d'un intercalaire, que S1 d'`oracle-charte-pptx-semantique` veut seul dans son paragraphe. Les deux contrôles du même skill se contredisent sur l'intercalaire canonique. | Ligne 99 : `a_texte = any(RE_LETTRE.search(...))` ; `RE_LETTRE = [^\W\d_]`. Constat « forme « Text 2 » sans texte ni marque decorative » sur les diapositives 7, 12 et 18, dont la zone porte « 01 », « 02 », « 03 ». Ledger seq 1064. | Compter comme texte tout texte non vide, chiffres compris, et réserver D aux formes réellement vides. Fixture : un intercalaire au numéro seul dans sa zone, attendu PASS. |

## oracle-document-imprime (`digit-ai-forge-design`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RF-2 | DP5 mesure le vide sous le dernier bloc de chaque page d'un PDF de deck contre la diapositive la plus pleine. Les intercalaires et les diapositives de session ont des hauteurs de contenu inégales par nature. C'est la même classe que le retour RF-1 du lot 20261130e sur DP4, étendue à DP5 sur un deck de 24 diapositives. | 15 écarts durs DP5, dont les 3 intercalaires à 43,6 mm, et 1 DP4 de 13,1 mm sur la diapositive 15. Avec `--pages-libres` sur ces 16 pages : PASS. Le même oracle sur le PPTX rend PASS. Ledger seq 1066. | Pour un PDF issu d'un PPTX, ne pas jouer DP4 ni DP5, comme sur le PPTX lui-même. Fixture : un PDF de deck à intercalaire, attendu PASS. |

## Rattachement

Registre interrogé le 30/11/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RF-1 | `grep -ci "accessibilite-deck" todo/TODO.jsonl` → 1 ligne(s) trouvée(s) | 1 | voisin : TF-2368 (corrigé, création du script) ; aucun item ne traite le texte sans lettre |
| RF-2 | `grep -ci "DP5" todo/TODO.jsonl` → 1 ligne(s) trouvée(s) | 1 | voisin : TF-2385 (corrigé, DP4 et DP5 lus sur le PDF imprimé) ; aucun item ne traite le PDF d'un deck |

## Remarques restées au produit

- Les résultats attendus de la fiche, écrits en une phrase à points-virgules, formaient une liste en ligne refusée par S7 ; le deck les découpe en puces. Généralisable : non, S7 a vu le défaut et le produit l'a corrigé.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La bijection S1 sommaire ↔ intercalaires a joué sur une annexe en 3 chapitres, sommaire intitulé « Annexe : sommaire des sessions ».
- `oracle-charte-pptx-semantique` (S7) a relevé une liste en ligne dans un résultat attendu.

## Ordre recommandé

1. RF-1 : il met d'accord deux contrôles du même skill sur une forme que ce skill prescrit.
2. RF-2 : à traiter avec le RF-1 du lot 20261130e, même cause.

## La règle qui aurait évité le retour

Un contrôle d'un skill ne refuse jamais la forme qu'un autre contrôle du même skill exige.

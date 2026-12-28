# Relevé d'usage d'un produit en service : le format commun

Ce fichier dit sous quelle forme un produit en service écrit ce que ses utilisateurs font de ses sorties. Il sert le produit
qui tient ses relevés, et le pilot qui les lit d'un produit à l'autre. Décision D-341 (a) du 28/12/2026, sujet TF-3505 ;
méthode : `references\INTENTION.md`, section 6, et `ETAPE-MEP.md`, section 5.

Un relevé ne porte que des comptes. Il ne contient ni le texte d'une sortie, ni le nom d'un utilisateur, ni une adresse.

## Part du produit, part du pilot

Le produit écrit une seule chose à lui : la lecture de sa source, qui compte les sorties produites et celles qui ont servi.
Lire une boîte de courrier n'est pas lire des réservations ; cette lecture ne se généralise pas. Le pilot fournit le format,
le contrôle du fichier et la rubrique du lot de retours qui fait voyager le chiffre.

## Le fichier

Un fichier `forge/usage/releves.jsonl` chez le produit : une ligne JSON par relevé, ajoutée à chaque relevé, jamais
réécrite. Un produit qui tient déjà ses relevés ailleurs garde son fichier et en dérive celui-ci.

```json
{
  "schema": "factory/releve-usage@1",
  "produit": "ProduitJouet",
  "version": "0.11.2",
  "periode": { "du": "2026-12-23", "au": "2026-12-28" },
  "forme": "sorties",
  "numerateur": 2,
  "denominateur": 66,
  "depart": { "numerateur": 5, "denominateur": 55, "au": "2026-11-27" },
  "part_non_attribuee": 12,
  "regle_mesure": { "du": "2026-12-22", "enonce": "une sortie envoyée sans réécriture est utilisée ; une sortie en attente compte au dénominateur" },
  "provenance": "releve_par_le_produit",
  "changements": ["0.11.1", "0.11.2"],
  "propres": { "sorts": { "envoye": 2, "supprime": 52, "en_attente": 12 }, "lecture_distante": true }
}
```

Dans le fichier `.jsonl`, chaque relevé tient sur une ligne.

## Les champs

Un relevé porte 12 champs obligatoires, et `propres`, facultatif. Comment lire le premier tableau : une ligne par champ, dans
l'ordre de l'exemple, avec ce que le contrôle y attend. Le second donne, pour chaque forme d'indicateur, ce que comptent
le numérateur et le dénominateur.

| Champ | Contenu |
|---|---|
| `schema` | `factory/releve-usage@1`, tel quel |
| `produit` | le nom du produit chez lui ; le pilot le remplace par son pseudonyme à l'accueil |
| `version` | la version en service pendant la période |
| `periode` | `du` et `au`, en AAAA-MM-JJ : les sorties comptées sont celles de cet intervalle |
| `forme` | la forme d'indicateur, parmi les 5 du tableau suivant |
| `numerateur`, `denominateur` | les 2 comptes de la forme ; le taux se calcule, il ne s'écrit pas |
| `depart` | les 2 comptes du premier relevé et sa date `au` ; le premier relevé se donne lui-même pour départ |
| `part_non_attribuee` | le compte des cas qu'on ne sait pas ranger : sorties au sort inconnu, demandes d'origine inconnue. Ils ne sont jamais au numérateur ; la règle de mesure dit s'ils sont au dénominateur. À défaut de compte, la phrase qui dit pourquoi elle n'est pas mesurée |
| `regle_mesure` | `du` : la date de la règle ; `enonce` : ce qui compte comme utilisé. Une règle qui change ouvre un nouveau départ |
| `provenance` | `releve_par_le_produit` quand le produit lit sa source ; `rapporte` quand un humain donne le chiffre |
| `changements` | les versions ou changements entrés en service depuis le relevé précédent ; liste vide s'il n'y en a pas |
| `propres` | facultatif : les comptes propres au produit, nombres et booléens seulement |

Les 5 formes, et ce que comptent le numérateur et le dénominateur :

| Forme | Produit | Numérateur ÷ dénominateur |
|---|---|---|
| `sorties` | outil qui produit des sorties | sorties utilisées ÷ sorties produites |
| `acquisition` | vitrine, acquisition | demandes ou réservations attribuées ÷ visites |
| `action_tiers` | action auprès de tiers | réponses reçues ÷ envois, relevées à J+14 |
| `conseil` | conseil | recommandations engagées ÷ recommandations remises, à 30 jours |
| `recherche` | recherche | résultat ÷ seuil scellé avant la mesure |

## Le contrôle

```
node forge\retours\oracle-lot.mjs --releve forge\usage\releves.jsonl
```

Il rend 0 si chaque relevé tient le format, 1 sinon, en nommant le relevé et le champ. C'est le contrôle des lots de
retours, atteint par le même relais : aucune copie de plus chez le produit.

Il ne juge pas la justesse des chiffres, et le contenu des 3 champs en texte libre, `regle_mesure.enonce`,
`changements` et un motif de `part_non_attribuee`. Une donnée de client écrite là par erreur n'est pas vue : ces champs se
relisent avant la remise.

## Le voyage du chiffre

Le fichier reste chez le produit. Le lot de retours de chaque version en recopie le dernier relevé, sur une ligne de sa
section « Usage en service » (`gabarits\RETOURS-FORGES.md`). Le contrôle des lots refuse un lot sans cette section. Dans ce
tableau, la forme s'écrit par sa clé ; les autres cellules sont du texte, dates en JJ/MM/AAAA ou AAAA-MM-JJ. Un produit sans
relevé écrit à la place, sans guillemets et avec le motif de son choix : « Aucun relevé d'usage sur ce lot, parce que <motif>. »

Une baisse contre le départ se remonte comme un retour du lot. Elle entre au registre en candidature et se décide ; elle ne
bloque aucune mise en production.

## Hors du format à ce jour

La mesure de l'effet d'un changement, avant et après, n'est pas fournie : elle fait l'objet de la seconde tranche de la
décision D-341, lancée quand un premier produit a remis un relevé à ce format.

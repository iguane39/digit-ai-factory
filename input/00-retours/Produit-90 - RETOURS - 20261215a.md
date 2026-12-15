# Retours forges — Produit-90 — 20261215a

- **Contexte** : autre — session 1fb536b9 du 15/12/2026, hors run. Demande : « Fais en sorte que ce projet soit le projet commun pour les règles Client-A sur l'architecture, le développement et le déploiement d'applications sur Azure. Et que lorsqu'un projet y fait référence, il sache tout de suite retrouver les règles communes du projet commun pour les utiliser sur son propre projet. »
- **Références hors run** : `forge/hors-run.jsonl` seq 8 ;
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-5 | majeur | générique | Le 15/12/2026, à l'ouverture de Produit-90 (sous `C:/dev/_Client-A/`), le relevé du hook d'ouverture n'a porté ni la section « Conventions du client » ni la section « Projet commun du client », alors que `C:/dev/_Client-A/Produit-64/CONVENTIONS-CLIENT.md` existe. Cause lue dans `oracles/hook-ouverture.mjs` (lignes 1087 et 1162 de l'arbre du pilot au commit 35769070, identiques au canal stable `stable-20261208a`) : `lignesPreferences` et `lignesProjetCommun` cherchent le dossier client sous `dirname(PILOT)`. Le pilot étant résolu au canal stable (D-262 (a)), `dirname(PILOT)` vaut `C:/dev/_stable/stable-20261208a`, que le chemin d'un produit ne commence jamais : `dossierClient` rend `null`, et les deux sections disparaissent sans avertissement. Découvert en cherchant comment un projet du client retrouve son projet commun dès l'ouverture. | Chercher le dossier `_<client>` sous la racine du parc des produits (parent commun des produits, ou racine déclarée), jamais sous `dirname(PILOT)` ; ajouter au banc de `hook-ouverture` un cas avec un pilot sous `_stable\<version>\`. |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## La règle qui aurait évité le retour

- **RT-5** : classe `controle-ancre-sur-un-chemin-que-la-session-ne-charge-pas` — un chemin de recherche des produits déduit de l'emplacement du pilot casse quand le pilot change d'emplacement (canal stable).

## Rattachement

Registre interrogé le 15/12/2026, une commande par motif, sans borne (`grep -c -F` sur `todo/TODO.jsonl`) :

- « dirname(PILOT) » → 0 ligne.
- « dossierClient » → 0 ligne.
- « TF-2951 » → 3 lignes : relais du projet commun absent chez un produit (la section que RT-5 fait disparaître).
- « canal stable » → 3 lignes : TF-3173, TF-3175 (doublons écartés), TF-3197 (rétention des versions), sans rapport.
- « Conventions du client » → 1 ligne : TF-1946 (création du chargement des conventions).

RT-5 entre comme neuf ; il est rattaché à TF-1946 et TF-2951.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Deux projets communs Client-A coexistent (Produit-64 et Produit-90) avec des règles qui divergent (écart EC-4 de `REGLES-COMMUNES.md`) | Posé au porteur en décision D-8 | non | Propre au client : portée à trancher par le porteur. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

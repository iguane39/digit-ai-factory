# Retours forges — Produit-90 — 20261215b

- **Contexte** : autre — session 1fb536b9 du 15/12/2026, hors run. Réponse du porteur à la décision D-8 : « Les 2 coexistent, mais il y a des différences. Le projet Produit-64 fait référence à l'ancien Tenant Azure, avec les "vieilles" règles. Le projet PropulsIA fait référence au nouveau Tenant Azure. Ce sera donc l'ancien ou le nouveau projet commun, pas les 2 en même temps. »
- **Références hors run** : `forge/hors-run.jsonl` seq 10 ;
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-6 | majeur | générique | Le 15/12/2026, le porteur a décidé qu'un client a deux projets communs, un par tenant Azure, et qu'un produit suit l'un ou l'autre, jamais les deux. La Factory reconnaît le projet commun d'un client comme le PREMIER dossier sous `_<client>` qui porte `CONVENTIONS-CLIENT.md` (`lignesPreferences` et `lignesProjetCommun` de `oracles/hook-ouverture.mjs`) ou `STANDARD-AUDIT.json` (`standardClientAudit` de `oracles/lib-mobilisation.mjs`). Un produit du nouveau tenant recevrait donc à l'ouverture les conventions de l'ancien (enregistrement Entra « `<TRI>` — Développement », organisation `Client-A-DevOps`), et la règle S176 lui réclamerait une remontée à l'ancien projet commun. Mesure : 2 projets communs sous `C:/dev/_Client-A/`, dont un seul porte `CONVENTIONS-CLIENT.md`. | Laisser un produit déclarer son projet commun (champ de `forge/PROFIL.json` ou fichier `forge/PROJET-COMMUN.json`), ne retomber sur la recherche du premier dossier qu'à défaut ; banc avec deux projets communs sous un même client. |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## La règle qui aurait évité le retour

- **RT-6** : classe à créer `projet-commun-unique-par-client-suppose` — le code suppose un seul projet commun par client, alors qu'un client peut en tenir un par périmètre (tenant, marque).

## Rattachement

Registre interrogé le 15/12/2026, une commande par motif, sans borne :

- grep -c "CONVENTIONS-CLIENT" todo/TODO.jsonl → 4 identifiants : TF-1946 (chargement des conventions), TF-2144 (standard d'audit du client), TF-2951 (relais absent), TF-3222 (RT-5 du lot 20261215a, chargement sous canal stable).
- grep -c "standardClientAudit" todo/TODO.jsonl → 1 ligne (TF-2144).

Aucun ne traite plusieurs projets communs pour un même client : RT-6 entre comme neuf, rattaché à TF-1946, TF-2144 et TF-3222.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Exclusivité du projet commun par tenant | `regles-communes.mjs` déduit le tenant du dépôt distant et refuse un branchement double ; banc 26/26 | non | Propre au client. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

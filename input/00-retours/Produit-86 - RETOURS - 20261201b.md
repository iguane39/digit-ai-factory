# Retours forges — Produit-86 — 20261201b

- **Contexte** : hors run (run `20261201a-gravites-rapport-d502` clos, seq 1157) ; explication de l'action A-28 puis question du porteur sur le blocage du poste.
- **Références ledger** : `forge\ledger.jsonl` seq 1159 (constat), 1160 (entrée `type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : a_remettre

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Registre interrogé le 01/12/2026 : `todo/CLASSES.json`, recherche des classes qui portent « humain » avec « laissé » ou « manuelle », ou « diagnostic » → 9 classes, dont `voie-manuelle-proposee-alors-qu-automatisable` et `interface-tierce-ecrite-de-memoire`, voisines sans couvrir le cas : ici la session n'a pas proposé un geste qu'elle pouvait faire, elle a désigné le mauvais acteur (un support informatique qui n'existe pas) faute d'avoir lu la cause. RP-84 ouvre une classe.

## La règle qui aurait évité le retour

Avant de laisser à un tiers un blocage du poste, lire sa cause sur le poste lui-même (état de la protection, identifiant de politique au journal) et demander qui en est l'administrateur.

Classe proposée (`classe-a-creer`) : clé `blocage-poste-attribue-sans-lire-la-cause`, famille `restitution-forme`, libellé « Un blocage du poste est attribué à un tiers (support, stratégie d'entreprise) sans que sa cause ait été lue sur le poste ».

## pilot (loi n° 5, voie automatique d'abord ; gabarit `RESTITUTION.md`, motif `acces`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-84 | majeur | générique | Le 01/12/2026 à 14:34, la session a attribué le blocage du fournisseur Terraform (« Application Control policy has blocked this file ») à une stratégie d'entreprise et rédigé un message au support informatique, sans avoir lu l'état de la protection. Le porteur, propriétaire et administrateur du poste, a demandé mot pour mot : « Est-ce qu'il y a un clic que je n'ai pas fait ? ». La cause, relue à 14:46 : Smart App Control actif (`VerifiedAndReputablePolicyState=1`, politique `{0283ac0f-fff1-49ae-ada1-8a933130cad6}` à l'événement 3077) ; elle se désactive d'un écran de Sécurité Windows (ledger seq 1159). | Ajouter aux 4 voies de la loi n° 5 une lecture de la cause avant d'écrire « acces » pour un blocage du poste : l'état de la protection et l'identifiant de politique, puis l'acteur qui la gouverne (le porteur lui-même s'il administre son poste). |

## Remarques restées au produit

Aucune remarque n'est restée au produit : la fausse piste est corrigée dans la restitution suivante et la décision D-503 est posée au porteur.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

| Document | Versions | Verdict |
|---|---|---|
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a, 20261125b, 20261130a, 20261130d à 20261130i et 20261201a) |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La question du porteur a suffi à corriger la piste : le journal d'intégrité du code nomme la politique en une lecture.

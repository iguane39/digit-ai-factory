# Retours forges — Produit-84 — 20261215b

- **Contexte** : le 15/12/2026, la session `0675db8d` reconnecte la CLI Azure à l'annuaire de la souscription de Produit-84 pour compléter une étude ; une voie est refusée par l'accès conditionnel de Client-A avant qu'une autre réussisse, et le porteur demande que la leçon remonte.
- **Références ledger** : `forge\ledger.jsonl` seq 443.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : a_remettre
- **Complétude** : 1 entrée `type: retour` écrite au ledger depuis le lot 20261215a (seq 443), relue le 15/12/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Trois voies de connexion essayées l'une après l'autre, sans mémoire** : la fenêtre de comptes de Windows (aucun lien à copier), la connexion par code (refusée par l'accès conditionnel), puis la connexion par navigateur avec lien affiché, qui a réussi.

## digit-ai-factory — connexion des CLI à session globale

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-64 | majeur | générique | **Une voie de connexion refusée se réessaie, et celle qui réussit s'oublie.** Le 15/12/2026, la connexion par code de la CLI Azure a rendu « Accès impossible … flux d'authentification restreint par votre administrateur » (capture du porteur, 10:40). La voie qui a réussi à 10:43 est la connexion par navigateur avec lien affiché : `BROWSER=echo`, `core.enable_broker_on_windows=false` et `AZURE_CONFIG_DIR` propre au produit. Aucun fichier ne gardait l'une ou l'autre pour la session suivante. Consigne du porteur, mot pour mot : « si une certaine façon de se connecter échoue, ça ne sert à rien de réessayer 10 fois, et si une autre fonctionne, la conserver comme fonctionnement fructueux de connexion pour les prochaines fois ». | Un registre des voies de connexion par produit et par plateforme : la voie réussie, avec sa commande exacte et sa date ; les voies refusées, avec leur code et la règle qui les refuse. Le hook `connexion-cli` le lit avant toute connexion, propose d'abord la voie réussie et refuse de rejouer une voie refusée par une règle de sécurité. |

## La règle qui aurait évité le retour

- **`voie-connexion-sans-memoire`** (classe à créer, famille `hook-ou-gate`) : une voie de connexion refusée par une règle de sécurité ne se réessaie pas, et la voie qui réussit se consigne pour être reprise d'abord à la session suivante.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

- **« CDC - Rapport d'audit POC-to-Prod »** (5 versions, du 04/11 au 01/12) : reste au produit, parce que sa forme est celle du gabarit de forge-audit et de la porte du client Client-A ; ses écarts sont remontés par RU-35 (lot 20261201c).

## Garde-fou de plateforme relevé

- **Nouveau garde-fou — accès conditionnel de Client-A, annuaire `client-aholding`** (client Client-A, plateforme Microsoft Entra, mécanisme : stratégie d'accès conditionnel sur le flux par code) : la connexion par code (`az login --use-device-code`) est refusée ; la connexion par navigateur sur le poste du porteur est admise. Le refus vaut pour tous les produits du client.

## Confirmations positives

- Le lien affiché par `BROWSER=echo` se colle dans le navigateur de son choix, sur le même poste, et la connexion aboutit en un geste.

## Ordre recommandé

1. RT-64 : il évite les essais répétés sur une voie que la sécurité refuse, pour tous les produits du client.

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- La voie réussie est aussi consignée chez le produit, pour ses prochaines sessions. Généralisable : oui, par RT-64.

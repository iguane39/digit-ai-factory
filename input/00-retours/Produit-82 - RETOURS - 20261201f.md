# Retours forges — Produit-82 — 20261201f

- **Contexte** : rangement des paramètres SMTP de la boîte générique de Digit-AI dans le fichier d'environnement d'Produit-82, pour la décision D-80 (b), le 01/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 571, 572
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, écrivain de ledger et geste de rangement des secrets

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-98 | mineur | générique | `python forge/ledger.py secret_range --remplace false …` affiche « [À PORTER] remplace sans artefacts_remplaces ». Le type `secret_range` est pourtant exempté de ce contrôle (`forge/ledger.py`, commentaires l. 169 et 448), et la valeur est `false`. L'avertissement invite à écrire une entrée inutile. Preuve : seq 569 et 571. | Ne pas avertir quand le type est `secret_range` ou que `remplace` vaut `false`. |
| RT-99 | majeur | générique | `forge/ranger-secret.mjs` consigne l'empreinte sha256 de la valeur dans le ledger versionné. Son en-tête dit lui-même que ce n'est pas fait pour un mot de passe devinable, mais il ne propose aucune autre voie. Le mot de passe SMTP, trop court, a donc été écrit directement dans `Produit-82/.env`, avec une entrée `secret_range` sans empreinte écrite à la main. Preuve : seq 569 et 572. | Ajouter une option `--sans-empreinte` qui range la valeur et ne consigne que le nom, le fichier et le motif. À défaut, faire nommer cette voie par le refus. |

## La règle qui aurait évité le retour

RT-98 relève de la classe `oracle-faux-positif`. Pour RT-99, la classe proposée est `secret-faible-sans-voie-de-rangement`, dans la famille `secret-hors-perimetre` : un geste qui refuse ou déconseille un type de secret nomme la voie à suivre pour ce type.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Le hook `fichiers-env` a refusé la lecture brute de `.env.boites-ovh` et nommé `env-masque.mjs` comme voie permise. La configuration de la boîte a ainsi été lue sans qu'aucune valeur entre dans la transcription.

## Ordre recommandé

RT-99, puis RT-98.

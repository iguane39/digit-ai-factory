# Retours forges — Produit-68 — 20261224g

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, validation de 2 maquettes et traitement des écarts de conformité, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 20 et 21 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## pilot (`digit-ai-factory`)

L'écrivain du ledger refuse 2 types d'entrée que la doctrine et un oracle prescrivent. Les 2 refus sont mesurés par la session.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-35 | majeur | générique | Le 24/12/2026, `python forge/ledger.py maquette_validee` répond « type inconnu : maquette_validee », code 1. `RUN-VERSION.md` ligne 77 prescrit cette entrée avant le code d'une vue, et `oracle-etat-forge.mjs` (F6) la lit par son type. 2 entrées `constat` de substitution écrites, seq 17 et 18. `forge/ledger.jsonl` seq 20. | Ajouter `maquette_validee` et `vue_inchangee` aux types admis, champs `fichier`, `validee_par`, `date` exigés ; test : chaque type cité par `RUN-VERSION.md` passe en `--essai`. |
| RX-36 | mineur | générique | Le même jour, `python forge/ledger.py ecart_page_homonyme --essai` répond « type inconnu ». Le message FAIL de R-32 ter d'`oracle-conformite-projet.mjs` nomme pourtant ce type comme voie de déclaration. Aucun type admis ne porte « ecart ». `forge/ledger.jsonl` seq 21. | Ajouter `ecart_page_homonyme` aux types admis, ou nommer un type admis dans le message de l'oracle. |

## Remarques restées au produit

Aucune remarque n'est restée au produit sur ce lot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `recopier-heritage.mjs` a dit avant d'écrire quels fichiers il copierait, et sa garde a tenu tant que les cibles n'étaient pas lues : les 3 fichiers divergents étaient identiques à `stable-20261218a`.

## Ordre recommandé

1. RX-35 d'abord : sans ce type, le contrôle F6 d'un run d'interface ne peut pas passer.
2. RX-36 ensuite.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-35 relève d'un type d'entrée prescrit par un texte et refusé par l'écrivain, classe proposée `type-prescrit-refuse-par-l-ecrivain` : tout type de ledger cité par une référence ou un oracle figure dans la liste admise, et un test le rejoue.

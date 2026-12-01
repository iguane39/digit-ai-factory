# Retours forges — Produit-86 — 20261130f

- **Contexte** : run `20261130a-restes-outil-a1-a8` : campagne forge_tests avec mutation ciblée (action A-4) et scan actif de la plateforme par oracle-dast (action A-14, décision D-501 (a)).
- **Références ledger** : `forge\ledger.jsonl` seq 1115 et seq 1116 (entrées `type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : remis le 30/11/2026

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Registre interrogé le 30/11/2026 : `grep -c "carte_tests\|CIBLAGE" todo/TODO.jsonl` → 0 ligne trouvée ; `grep -c "DAST-AUTZ-FENETRE" todo/TODO.jsonl` → 0 ligne trouvée. RP-77 relève de la classe `audit-mute-l-arbre-audite` (`todo/CLASSES.json`), comme TF-2091 et TF-2126, pour le faux bilan écrit dans le projet audité ; aucun item ne vise le chemin `FORGE_TESTS_MUTATION_CIBLAGE`. RP-78 : aucun item ne vise la lecture de la date de fin de fenêtre d'oracle-dast ; classe à créer.

## La règle qui aurait évité le retour

RP-78 : classe à créer `borne-de-fenetre-date-seule` (famille `contrat-interface-forge`) — une borne de fenêtre écrite en date seule est lue comme minuit au début du jour, ce qui ferme une autorisation d'une journée avant qu'elle serve. RP-77 : la règle de la classe `audit-mute-l-arbre-audite` (aucune écriture de la campagne dans le projet audité hors fin normale) aurait évité le faux bilan.

## forge-tests (`digit-ai-forge-tests`, adaptateur `forge_tests/adaptateurs/mutation.py`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-77 | majeur | générique | Le 30/11/2026 à 15:14, `forge_tests` avec `FORGE_TESTS_MUTATION=1` et `FORGE_TESTS_MUTATION_CIBLAGE=1` sur une copie de Produit-86 (1a9ab71) s'est arrêté en ERREUR : `UnboundLocalError: cannot access local variable 'carte_tests' where it is not associated with a value`, `mutation.py` ligne 1453 (`"carte_obtenue": carte_tests is not None`). Le rapport ne porte que `{verdict: ERREUR, motif}`, et `forge/mutation-derniere-campagne.json` du projet a été réécrit à 0 mutant viable et un score de 0,0 pour ce sha. | Initialiser `carte_tests` à `None` avant la branche du ciblage et couvrir `CIBLAGE=1` au self-test ; n'écrire `mutation-derniere-campagne.json` qu'après une campagne terminée, jamais sur une erreur. |

## forge-websec (`digit-ai-forge-websec`, `oracles/oracle-dast.mjs`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-78 | mineur | générique | Le 30/11/2026, oracle-dast a refusé une autorisation dont la fenêtre valait `{debut: "2026-11-30", fin: "2026-11-30"}` : « 2026-11-30 n'est pas compris entre 2026-11-30 et 2026-11-30 » (`DAST-AUTZ-FENETRE`). Une date seule en fin est lue comme minuit au début du jour : une autorisation d'une journée est close avant d'avoir servi, et le message, qui affiche trois fois la même date, ne le fait pas comprendre. Aucun trafic n'est parti ; relancé avec des instants horodatés. | Lire une date seule en fin comme la fin de ce jour, ou refuser une date sans heure en le disant ; afficher les instants comparés dans le message. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Régression E-180 : la passerelle écartait toute réponse réelle d'Azure, dont le champ `model` est le nom du déploiement sans version (ledger seq 1114) | a0e5711 : seule une autre version datée annoncée est écartée ; test étendu au nom sans date | généralisable : non | reste au produit, parce que c'est une hypothèse de ce produit sur l'API de son fournisseur, déjà consignée (seq 1114) et corrigée |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

| Document | Versions | Verdict |
|---|---|---|
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a, 20261125b, 20261130a, 20261130d et 20261130e) |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- oracle-dast a refusé net, sans rien émettre, une autorisation hors fenêtre : le garde-fou de fenêtre fait ce qu'il doit.

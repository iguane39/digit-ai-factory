# Retours forges — Produit-86 — 20261201a

- **Contexte** : run `20261201a-gravites-rapport-d502` (D-502 (a) du porteur, actions A-23, A-26, A-27) ; campagne de mutation rejouée sans attendre la correction de TF-2975.
- **Références ledger** : `forge\ledger.jsonl` seq 1151 (rapport refusé), 1152 (mutation PASS), 1153 (entrée `type: retour`).
- **Remise au pilot** : copier ce fichier (et son sidecar) dans le SAS
  `<pilot>\input\00-retours\_arrivee\` (ignoré par git), jamais à la racine de `input\00-retours\`.
  Statut : `a_remettre` → `remis le <date>` (seule édition autorisée après coup : cette ligne de statut).
- **Statut** : a_remettre

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un
aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

## Rattachement

Registre interrogé le 01/12/2026 : `grep -c -i "conjoint" todo/TODO.jsonl` → 1 ligne, TF-1009, sans rapport (erreurs de mesure). Aucune entrée ne porte sur le moment où la règle d'affichage conjoint est jugée : RP-82 ouvre une classe. `grep -i "mutation" todo/TODO.jsonl | grep 600` → TF-2975 (candidat, notre RP-79 du 30/11, délai de 600 s en dur) : RP-83 lui apporte une mesure, pas un nouveau constat.

## La règle qui aurait évité le retour

Une règle qui ne dépend que des arguments se juge au lancement, avant toute mesure coûteuse ; aucune n'est écrite pour forge-tests.

Classe proposée (`classe-a-creer`) : clé `regle-jugee-apres-la-mesure`, famille `contrat-interface-forge`, libellé « Une règle qui ne dépend que des arguments d'une forge n'est jugée qu'après la mesure coûteuse qu'elle invalide ». RP-83 se range sous la classe existante `audit-mute-l-arbre-audite` (TF-2975).

## forge-tests (`forge_tests/noyau.py`, `verifier_regle_conjointe`, et l'analyse des arguments)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-82 | majeur | générique | Le 01/12/2026, `forge_tests <cible> --pans back` avec `FORGE_TESTS_MUTATION=1` a tourné 72 min jusqu'à son terme (11:00 à 12:12 ; 85 mutants viables, 83 tués, score 0,9765), puis le noyau a refusé le rapport : « score de mutation present sans aucune couverture de surface » (`noyau.py`, `verifier_regle_conjointe`, ligne 380). La règle ne dépend que des pans demandés, connus dès le lancement. La mesure a dû être rejouée avec `--pans back api` : 100 min de plus (ledger seq 1151, 1152). | Juger la règle d'affichage conjoint au lancement : mutation demandée sans pan de surface → refus immédiat qui nomme le pan à ajouter, ou ajout d'office du pan `api` annoncé dans la sortie ; jamais après la campagne. |
| RP-83 | mineur | générique | Complément mesuré à TF-2975. Avec `PYTEST_ADDOPTS=--ignore=tests/e2e` et `FORGE_TESTS_MUTATION_CIBLAGE=1`, la suite de référence de Produit-86 tient sous les 600 s en dur et la campagne aboutit : 126 mutants sur 42 modules en 100 min, score 0,9603. Le coût se concentre sur les survivants : 5 mutants, 2 251 s, 45 % du pan (450 s chacun contre 23 s pour un tué). | Documenter ce contournement dans l'aide de la mutation en attendant le délai réglable de TF-2975 ; dire dans le rapport que la suite de référence a été réduite quand `PYTEST_ADDOPTS` l'est. |

## Remarques restées au produit

- Les 5 survivants sont traités au produit : 3 tués par des tests neufs (chaque mutant rejoué à la main, rouge puis vert), 2 équivalents (`*` changé en `/` dans une signature) déclarés contestés dans `forge/constats-contestes.jsonl`. Généralisable : non, ce sont des tests propres au produit.
- La stratégie Application Control du poste bloque depuis le 01/12/2026 le fournisseur Terraform du staging (`terraform-provider-docker_v3.9.0.exe`, code 1) et le lanceur `pytest.exe` de l'environnement virtuel du produit (`os error 4551`) ; `python -m pytest` passe. C'est une politique du poste, pas une forge : le porteur en redemande l'exception (A-28). Généralisable : non, la politique est propre à ce poste.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

| Document | Versions | Verdict |
|---|---|---|
| Dashboard tests (`output/Produit-86 - Dashboard tests - <date><indice>.html`) | copies datées, une par audit | reste au produit, parce que c'est la copie datée que forge-tests dépose à chaque audit ; sa forme appartient à la forge (déjà déclaré aux lots 20261109b, 20261112e, 20261112f, 20261125a, 20261125b, 20261130a et 20261130d à 20261130i) |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le relevé `forge/mutation-derniere-campagne.json` est écrit même quand le rapport est refusé : la mesure de la première campagne n'a pas été perdue.
- L'avancement émis toutes les 3 minutes, avec heure de fin prévue et glissement, a permis de planifier la clôture sans lire le code.

# Retours forges — Produit-68 — 20261207c

- **Contexte** : autre — exécution du skill `intentions` sur le produit (revue des intentions des utilisateurs du 07/12/2026, indice a), hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 8, 9 et 10 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : bloquant · majeur · mineur.

## pilot (`digit-ai-factory`)

Le prénom d'une personne réelle a passé la porte des noms et atteint Codex et Gemini pendant la revue.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-2 | bloquant | générique | Le 07/12/2026, le dossier de lecture de la revue (373 fichiers) est parti chez Codex et Gemini par le geste `relire`. Il portait un prénom de personne réelle dans des commentaires du code, sous la forme « décision de <prénom> », dans 6 fichiers du portail (10 occurrences). L'anonymiseur du pilot (`todo/anonymiser-entrant.mjs`), la liste des noms du produit et `jugerNoms` de quality-oracles l'ont tous laissé passer : `envoi.mjs controler` a rendu « noms PASS ». La fuite a été vue après l'envoi, en lisant une sortie tierce. Même exécution : 4 occurrences de l'éditeur collées à un identifiant (`env.<éditeur>_agent`) ont mis `preparer-dossier.mjs` en FAIL sans dire où elles étaient ; il a fallu un script pour les retrouver. | Dans l'anonymiseur ou dans la porte des noms, refuser avant envoi un mot capitalisé qui suit « décision de », « demande de », « avis de », « accord de » ou « retour de », et tout prénom d'une liste de prénoms courants. Faire lister par `preparer-dossier.mjs` ses refus par fichier et ligne, sans le nom masqué. Juge : un cas rouge « décision de <prénom> » au self-test de la porte. |

## forge-agents (skills `intentions` et `quality-oracles`)

Le skill suppose un produit à un seul dépôt git, et son gabarit de page casse sur une grosse revue.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-3 | majeur | générique | Ce produit est une enveloppe de 4 dépôts git ; sa racine n'a aucun commit. `preparer-dossier.mjs` (`git -C <produit> show <commit>:<chemin>`) et le schéma de revue (`commit` : un seul sha) supposent un dépôt unique. Il a fallu préparer le dossier dépôt par dépôt, fusionner 4 tables de correspondance à la main et ne porter qu'un commit dans le champ `commit`, les 3 autres en note. Les preuves réelles se sont reconstruites par un script ad hoc qui relit chaque ligne au commit de son dépôt (154 extraits vérifiés). | Accepter `--depot <chemin>=<commit>` répété dans `preparer-dossier.mjs`, chaque dépôt sous son préfixe pseudonymisé, et un champ `commits {depot: sha}` au schéma ; `rendre.mjs` affiche la liste. Juge : un cas multi-dépôts au self-test. |
| RX-4 | majeur | générique | Sur une revue de 44 défauts, 33 sujets et 373 fichiers lus, la page de base rendue par le gabarit du skill échoue `render_page.py` : débordement de 441 px à 390 px, page de 83 570 px à 390 px et 61 297 px à 768 px, au-delà du seuil de capture de 50 000 px. La liste du dossier de lecture pèse à elle seule 32 746 px à 390 px. La copie du gabarit de l'exécution corrige par 3 règles CSS (liste du dossier défilante, recompte défilant sous 900 px, coupure `break-word` des chemins dans les preuves) et un script qui nomme et rend focalisables les 2 boîtes : 43 805 px à 390 px, `render_page.py` PASS aux 7 largeurs en clair et en sombre, `check_html.py` et `run-oracles-design.mjs` PASS. | Reporter ces règles au gabarit du skill (`assets/gabarit-intentions.html`), et ajouter au self-test une revue de plus de 300 fichiers lus. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le code du portail trace des décisions par le prénom de leur auteur, dans des commentaires. | Non corrigé : constat de revue, pas une évolution ; le paquet du geste `concevoir` l'a pseudonymisé. | oui | La classe remonte en RX-2. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le contrôle d'envoi a tenu son rôle de journal : chaque envoi a son empreinte, son verdict de noms et de secrets, puis son résultat, dans `.envois.jsonl`.
- `valider-relecture.mjs` a retrouvé 81 extraits sur 81 chez Codex et 121 sur 121 chez Gemini.

## Ordre recommandé

1. RX-2, la fuite de prénom : elle est irréversible pour chaque envoi qui la porte.
2. RX-3, le multi-dépôts : il conditionne toute revue d'un produit adopté en enveloppe.
3. RX-4, le gabarit : chaque grosse revue rend sinon une page de base en remise partielle.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-2 relève de la classe `anonymisation-portee-partielle` : la porte ne connaît que les noms de ses tables. RX-4 relève de `gabarit-de-skill-refuse-par-les-oracles-du-socle`. RX-3 n'a pas de classe : clé proposée `skill-mono-depot-sur-produit-multi-depots`, famille `heritage-produit`, libellé « Un skill qui lit un commit et des chemins à la racine du produit ne sait pas servir un produit fait de plusieurs dépôts ».

# Retours forges — Produit-94 — 20261225a

- **Contexte** : boucle de remédiation et d'audit du produit, les 24 et 25/12/2026, hors run
- **Références ledger** : `forge\hors-run.jsonl` seq 16, 17 ; (entrées `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-25

---

2 retours vont au pilot. Aucune remarque ne reste au produit.

## pilot (`digit-ai-factory`)

Le contrat d'instruction de forge-audit ne demande pas tout ce que le rendu exige, et un garde-fou de lecture bloque un document de procédure à cause de son nom.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-6 | majeur | générique | Le contrat rendu par `build-contrat-instruction.mjs` ne demande pas aux agents de groupe les champs `verification`, `activation`, `tag`, `effort` et `severite` des actions. Il ne fixe pas non plus la casse de `criticite`. Le 24/12/2026, les 7 sorties ont passé leur contrôle de groupe en exit 0. Le rendu a ensuite refusé 153 actions sans critère de clôture, sous le message « 459 placeholder(s) résiduel(s) ». Mesure : 7 agents de complétion, 1 rendu refusé (hors-run seq 16) | Porter ces champs au schéma de sortie de groupe et au contrat, pour que le contrôle `--groupe` les refuse avant l'assemblage |
| RP-7 | mineur | générique | Le hook `fichiers-env` refuse la lecture de `docs/exploitation/rotation-secrets.md` à cause de son nom en `-secrets.md`. Le fichier est une procédure de rotation, sans valeur de secret. Un agent de documentation n'a pas pu y corriger 2 durées contradictoires, et un agent d'audit n'a pas pu le lire. Mesure : 1 point de correction non fait, 1 pièce non auditée (hors-run seq 17) | Juger un document Markdown sur son contenu masqué par `env-masque.mjs`, ou permettre de le déclarer procédure par un en-tête |

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Le rapport d'audit sort du gabarit `gd-rapport-audit-poc-to-prod` 1.1.1 de forge-audit. `check_html.py` y rend 221 échecs et `render_page.py` 1 bloquant, déjà remontés au lot 20261223b.

## Documents mûrs

- « RAG_Reponses » (5 versions datées sous `output/`) : reste au produit, parce que c'est une sortie de script d'évaluation propre à ce produit, déjà déclarée au lot 20261223a.
- « Produit-94 - Rapport d'audit » (7 versions datées sous `output/05-audits/`) : remonté, sa forme est déjà le gabarit `gd-rapport-audit-poc-to-prod` de forge-audit.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Ordre recommandé

1. RP-6 : il évite un rendu refusé et une vague d'agents à chaque audit par groupes.
2. RP-7 : il rend lisible une procédure que le produit doit pouvoir corriger et auditer.

## La règle qui aurait évité le retour

- RP-6 : classe proposée `contrat-d-agent-moins-exigeant-que-le-rendu`. Règle : ce que le rendu final exige, le contrôle de chaque contributeur l'exige déjà.
- RP-7 : classe proposée `garde-de-secret-sur-le-nom-seul`. Règle : un garde-fou de secret juge le contenu, pas le seul nom du fichier.

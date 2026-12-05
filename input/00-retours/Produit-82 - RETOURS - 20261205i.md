# Retours forges — Produit-82 — 20261205i

- **Contexte** : session 5ca07d7e du 05/12/2026, étape `version-20261205-intentions`. Le lot WP-D, construit par un agent sur sa propre copie et sa pile isolée, a joué la critique d'implémentation sur 18 écrans.
- **Références ledger** : `forge\ledger.jsonl` seq 712, 713 et 714
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-design, critique d'implémentation

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-137 | majeur | générique | Sur l'écran « Accès API fermé » d'un administrateur connecté, `run-oracles-design` rend SKIP : l'oracle `faits-commerciaux`, en version servie, lit l'adresse sans la session passée par `--etat-connexion` et reçoit la page publique (200). Tous les rendus et l'accessibilité de l'écran sont PASS (seq 712). | Chaque oracle de la version servie reçoit l'état de connexion du lanceur, ou se déclare hors session. |

## Pilot, outillage de la session

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-138 | majeur | générique | L'outil d'écriture de fichiers de la session a remplacé les espaces insécables U+00A0 et U+202F par des espaces ordinaires, sans message, alors que la règle du produit écrit les montants avec une espace insécable (« 12,50 € ») ; la parade a été d'écrire les séquences d'échappement (seq 713). | Une leçon au registre, comme L-001 pour les antislashs, et un contrôle des espaces insécables attendus dans les oracles d'écriture. |

## La règle qui aurait évité le retour

RT-137 propose la classe `oracle-servi-sans-la-session-du-lanceur`, famille `hook-ou-gate`. RT-138 propose la classe `espace-insecable-perdu-a-l-ecriture`, famille `hook-ou-gate`. Le pilot décide de leur création.

## Remarques restées au produit

- L'outil de pile de l'étape demande les chemins de tests relatifs à `/tests`, un `--` avant une commande et `MSYS_NO_PATHCONV=1` sous Git Bash ; les plantages et dépassements de `render_page` sous charge rejoignent RT-129 et RT-133 (seq 714). Généralisable : non, déjà remonté pour `render_page`.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr nouveau ; « Produit-82 - Dashboard tests » est déclaré au lot 20261205a.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La critique a trouvé 5 défauts propres au lot (inspecteur hors fenêtre, prose étroite, erreur loin de son champ, contraste 2,66:1, icône recouverte) ; tous sont corrigés.

## Ordre recommandé

RT-137, puis RT-138.

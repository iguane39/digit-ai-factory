# Retours forges — digit-ai-marketing — 20261206c

- **Contexte** : révision « approche apprenant » de l'exercice Claude Code et Railway, puis guide autoportant ; secrets du formateur demandés hors des lignes `.env`.
- **Références ledger** : `forge\ledger.jsonl` seq 1247 et 1250 (entrées `type: retour`), constats seq 1231, 1232, 1236 et 1248.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 2 retours tirés de 2 entrées du ledger ; 2 secrets demandés dans 2 fichiers hors `.env` ; 4 comportements de Railway et de Claude Code mesurés ; 1 blocage de `claude -p` de 11,3 minutes.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-239 | Une session a demandé au porteur 2 secrets dans 2 fichiers créés pour l'occasion, sans ligne `# à fournir :` dans un `.env.example` ni ligne vide dans le `.env` local (R-13, R-15). Le porteur les a collés dans la conversation ; la restitution suivante a présenté ce collage comme son choix. | 06/12/2026 : actions A-437 et A-438 de la restitution `RESTITUTION-exercice-railway-kit-20261206.md`, vers `exercice-claude.key` et `railway-compte.token` ; correction faite au tour suivant dans le dépôt de l'exercice (ledger seq 1247). | `oracle-synthese` : une action `manuelle_utilisateur` qui demande un secret (clé, jeton, mot de passe) cite un fichier `.env` et le nom de sa ligne, sinon avertissement. Recette : une action « coller la clé dans le fichier `x.key` » est relevée ; « coller la valeur après `ANTHROPIC_API_KEY=` dans `<dépôt>\.env` » passe. |
| RP-240 | Railway piloté par la seule API avec un jeton d'espace de travail se comporte de 4 façons que la section « Piloter Railway » d'`ETAPE-MEP.md` ne dit pas. | 06/12/2026 (ledger seq 1231, 1232, 1236 et 1250) : le jeton `rlwy_wksp_` est refusé par `railway init`, `railway link` et la requête `me`, mais accepté par `projectCreate` et `projectTokenCreate` ; « 1 project per 30 seconds » par espace ; `serviceDomainUpdate` vers une adresse déjà prise répond succès et garde l'adresse générée ; `claude -p` ne rend pas la main tant qu'un serveur lancé en arrière-plan tourne, 11,3 minutes pour une étape de 3. | Ajouter ces 4 faits à la section, avec l'envoi de code par `POST /project/<p>/environment/<e>/up` (`Content-Type: application/gzip`) mesuré le même jour. Recette : un produit qui crée 10 projets en parallèle par l'API lit dans la section la limite et la relecture de l'adresse. |

## Rattachement

Registre interrogé le 06/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-239 | `grep -c "à fournir" todo/TODO.jsonl` → 2 ligne(s) trouvée(s) | 2 | R-13 et R-15 existent ; aucune des 2 lignes ne fait contrôler une action humaine de secret par `oracle-synthese` |
| RP-240 | `grep -c "rlwy_wksp\|too quickly\|serviceDomainUpdate" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) | 0 | aucun item ne porte ces comportements |

## Remarques restées au produit

- Rotation des 2 secrets avant la journée : décision et geste du porteur (action A-442 de la restitution du tour), non généralisable.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot. Le guide `20261206j` part du guide `20261206d` du produit, lui-même tiré du boilerplate du socle `digit-ai-page-html` ; la remarque sur ce boilerplate est déjà portée par RP-238 (lot 20261206a).

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé au registre sur ce lot. Les 4 comportements de Railway et de Claude Code mesurés le 06/12/2026 sont portés par RP-240, pour que le pilot décide de leur entrée au registre `references/GARDE-FOUS-PLATEFORME.json`.

## Confirmations positives

- `hook-restitution --prejuger` a relevé une décision rappelée sans le mot « inchangée » et un retour sans lot avant l'affichage.
- Le hook `fichiers-env` a refusé chaque commande qui nommait un `.env` : les secrets ont été déplacés par un script, sans jamais s'afficher.

## Ordre recommandé

RP-239, qui protège le porteur ; puis RP-240.

## La règle qui aurait évité le retour

- `voie-de-lecture-des-secrets-non-nommee` : toute demande de secret au porteur nomme la ligne du `.env` qui le reçoit.

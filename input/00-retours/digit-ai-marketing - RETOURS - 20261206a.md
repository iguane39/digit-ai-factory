# Retours forges — digit-ai-marketing — 20261206a

- **Contexte** : exécution du prompt de l'exercice Claude Code et Railway : mesures sur Railway, application de référence mise en ligne, kit de trois documents.
- **Références ledger** : `forge\ledger.jsonl` seq 1194, 1207, 1208 et 1209 (entrées `type: retour`), constats seq 1186, 1189, 1203.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 4 retours tirés de 4 entrées du ledger ; 3 domaines Railway renommés par le CLI ; 2 oracles du socle aux remèdes contraires sur 1 même page ; 3 pièges du poste Windows rencontrés en 1 session.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-235 | Aucune voie permise ne passe un jeton rangé dans un `.env` à un sous-processus sans l'afficher. Le `ACCES-TEST.md` d'un autre produit prescrit pourtant « lu et exporté au seul sous-processus », et le hook `fichiers-env` (D-106 (b)) refuse toute commande qui nomme le fichier. | 06/12/2026 : `projectTokenCreate` refusé « Not Authorized » avec la connexion OAuth du CLI railway 5.68.0 ; repli sur le jeton de compte du `.env` documenté, refusé par le hook ; les mesures des droits d'un jeton de projet sont restées non jouées (ledger seq 1194). | Une option de `env-session.mjs` ou `env-masque.mjs` qui exécute une commande avec une variable d'un `.env` injectée et jamais affichée, par exemple `--executer NOM -- <commande>`. Recette : la commande reçoit la variable, la sortie n'en porte aucune trace. |
| RP-236 | La section « Piloter Railway » d'`ETAPE-MEP.md` (§ 4 ter) est en retard sur le CLI. Elle dit que le CLI ne sait ni renommer ni corriger un domaine. | 06/12/2026, CLI 5.68.0 : `railway domain update <domaine> --domain <nom>` a renommé 3 domaines ; `railway domain` sans sous-commande en CRÉE un ; `railway api` interroge le GraphQL avec la connexion du CLI ; le gabarit PostgreSQL ne fournit plus `DATABASE_PUBLIC_URL`, qu'il faut composer après `railway tcp-proxy create` (ledger seq 1207). | Mettre § 4 ter à jour sur ces quatre faits. Recette : la section ne prescrit plus l'API pour un renommage, et avertit sur `railway domain` sans sous-commande. |
| RP-237 | Sous Windows, trois pièges du poste ont coûté une reprise chacun : le CLI Railway installé par npm est un raccourci `railway.cmd` que `execFileSync('railway')` ne trouve pas ; un `.ps1` sans BOM est lu en ANSI par PowerShell 5.1 ; le `tar` de Git prend `C:\…` pour un hôte distant. | 06/12/2026 : ENOENT au premier lancement de `preparer-projet.mjs`, accents cassés à la sortie de `verifier-poste.ps1`, « Error is not recoverable » d'`exporter-reprises.mjs` ; chaque fois corrigé dans le dépôt de l'exercice (ledger seq 1209). | Ajouter ces trois pièges à la section « Piloter Railway » et aux gabarits de scripts Windows. Recette : un script gabarit qui appelle le CLI, écrit un `.ps1` et décompresse une archive passe du premier coup sur un poste Windows. |

## Forge-agents (`digit-ai-forge-agents`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-238 | Dans le socle `digit-ai-page-html`, `check_html.py` L2 conseille de « borner la prose en ch », puis `render_page.py` L2 refuse cette prose bornée, et V23 refuse ensuite le conteneur borné. La seule sortie trouvée est `data-colonne-ok`, que `check_html` ne cite pas. | 06/12/2026, pages du kit `20261206c` et `20261206d` : 3 allers-retours entre les deux oracles avant un double PASS (ledger seq 1208). | Aligner le message de `check_html` L2 sur les trois sorties de `render_page` : conteneur centré avec `data-mesure-lecture`, `data-page="donnees"`, `data-colonne-ok`. Recette : suivre le conseil de `check_html` mène au PASS de `render_page`. |

## Rattachement

Registre interrogé le 06/12/2026, dans `C:\dev\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-235 | `grep -c "env-masque" todo/TODO.jsonl` → 8 ligne(s) trouvée(s) | 8 | l'outil de masquage existe ; aucune ligne relevée ne décrit l'injection d'une variable dans un sous-processus |
| RP-236 | `grep -c "Piloter Railway\|railway domain" todo/TODO.jsonl` → 1 ligne(s) trouvée(s) | 1 | la section a son item d'origine ; aucun ne relève le renommage par le CLI |
| RP-237 | `grep -c "railway.cmd\|railway.exe" todo/TODO.jsonl` → 4 ligne(s) trouvée(s) | 4 | le raccourci npm est connu ; ni le BOM des `.ps1` ni le `tar` de Git ne sont relevés avec lui |
| RP-238 | `grep -c "check_html.*L2\|L2 largeur" todo/TODO.jsonl` → 28 ligne(s) trouvée(s) | 28 | L2 a une longue histoire ; aucune ligne relevée ne vise le désaccord de remède entre les deux oracles |

## Remarques restées au produit

- Le jeton de compte Railway et la clé API de la promotion restent à poser par le porteur : décision humaine, non généralisable.
- Les droits d'un jeton de projet seul restent à mesurer à l'essai à blanc : condition écrite au runbook du kit. Généralisable : oui, d'où RP-235.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot. Les pages `20261206c` et `20261206d` partent du boilerplate du socle `digit-ai-page-html`, qui n'a pas d'identifiant `gd-…` : il charge des polices par le réseau (A1 refusé) et n'a ni favicon (A2), ni bascule sombre, ni sommaire collant ; 7 passes de retouche ont précédé le double PASS. La remarque est portée par RP-238.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé au registre sur ce lot. Le refus de `projectTokenCreate` à la connexion OAuth du CLI Railway, mesuré le 06/12/2026, est porté par RP-235 et RP-236.

## Confirmations positives

- La chaîne de l'hébergeur déclenchée par la poussée a déployé `qualif` du premier coup (déploiement `bb38d5d5`), et `verifier-exigences-fatales.mjs` a rendu un verdict sur chaque règle, jamais SKIP.
- `allouer-indice.mjs` et `reserver-decision.mjs` ont tenu face à une session parallèle du même produit.

## Ordre recommandé

RP-235, qui bloque une mesure ; puis RP-236 et RP-237, qui touchent la même section ; enfin RP-238.

## La règle qui aurait évité le retour

- `regle-qui-interdit-son-propre-remede` : une règle qui ferme une voie d'accès à un secret fournit la voie permise qui la remplace.

# Retours forges — Produit-89 — 20261201a

- **Contexte** : audit POC-to-Prod complet d'Produit-89 au standard Client-A, hors run (01/12/2026)
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 1, 2 ;
- **Remise au pilot** : sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`
- **Statut** : a_remettre

## forge-audit (`digit-ai-forge-audit`)

L'audit d'Produit-89 a été rendu par `build-rapport` avec le tenant Client-A ; la porte du client rend CONFORME, la porte de rendu de la forge refuse.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-1 | majeur | générique | `verifier-rapport-html` refuse le rapport `Client-A - EUN - Rapport d'audit POC-to-Prod - 20261201b.html` : 1 erreur, oracle-tokens T8, anneau de focus 1,97:1 < 3:1 (`--focus-anneau` 2px solid `var(--accent)` sur `--brand-bg` #1A1A1A, thème clair). Les données de l'audit ne peuvent pas le corriger. Troisième occurrence connue (23/11, 26/11, 01/12) d'un défaut déjà au registre, TF-2798, toujours candidat. Preuve : `forge/audit/20261201/output/03 - Scans & preuves/verifier-rapport-html.log`. | Règle qui aurait évité le retour : T8 d'oracle-tokens, joué par `build-theme.mjs` sur le thème du tenant au moment où il le calcule, et non par la porte de rendu au moment de livrer. Prioriser TF-2798 : il bloque chaque rapport Client-A. |

## quality-oracles (skill du pilot)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-2 | mineur | générique | `oracle-sast` rend PASS avec ses seules règles intégrées : `uvx semgrep` est bloqué sur le poste par la stratégie de contrôle des applications (`os error 4551`, `semgrep-version.txt`), son `non_juge` le dit (« couverture moindre »). Sur le même poste, semgrep 1.140.0 en conteneur Docker tourne : 267 règles, 88 fichiers, 5 résultats dont 1 réel (`semgrep.json`), que les règles intégrées n'avaient pas vu. Preuves : `forge/audit/20261201/output/03 - Scans & preuves/oracle-sast.json`, `semgrep.json`. Recoupe TF-1349 (barreau uvx ajouté). | Ajouter le barreau conteneur (`docker run semgrep/semgrep`, image épinglée) après uvx et avant les règles intégrées, dans l'échelle de résolution que le prompt d'audit Client-A impose déjà (« essaie d'abord une autre voie »). **RT-2** : classe proposée `oracle-repli-sans-dernier-barreau`. |

## Rattachement

Registre interrogé le 01/12/2026 : `grep -i "1,97\|focus-anneau.*brand-bg\|brand-bg.*focus" todo/TODO.jsonl` → 1 ligne trouvée.
Items recoupés : TF-2798 (anneau de focus 1,97:1 du thème du tenant, verifier-rapport-html refuse tout rapport du client).

Registre interrogé le 01/12/2026 : `grep -i "semgrep" todo/TODO.jsonl` → 6 lignes trouvées.
Items recoupés : TF-1349 (oracle-sast essaie semgrep via uvx) ; TF-2096 et TF-2862 portent sur des faux positifs de règles, sans rapport. Aucun item ne porte le barreau conteneur.

## Remarques restées au produit

Aucune remarque n'est restée au produit sur ce lot — vérifié par la session d'audit, le 01/12/2026. Les écarts du produit sont des constats d'audit, portés par le rapport et son plan de remédiation, pas des défauts de forge.

## Retours sur les documents produits

| Document produit | Gabarit employé + version | Ce qui a manqué | Ce qui a GÊNÉ LE LECTEUR | Ajouté à la main | Portée |
|---|---|---|---|---|---|
| Fiche sécurité DEV `Client-A - EUN - Fiche Sécurité Mise à disposition - Dev - 20261201b.html` | gd-fiche-securite-auditcore · 1.1.1 | Aucun cas « application non déployée » : FS4 exige une URL DEV et rend FAIL quand aucun environnement n'existe, alors que l'absence est le fait à déclarer | aucun retour de lecteur à ce jour | la mention « aucun environnement DEV déployé » | générique |

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La porte du client Client-A (`verifier-rapport-audit.mjs`) et la porte forge `verifier-rapport.mjs` acceptent un `rapport-data.json` construit par script depuis les sorties de scan : CONFORME et « diffusable » au premier rendu complet.
- `renommer-livrable.mjs` a tracé l'archivage des indices supplantés sans perte de lien.

## Ordre recommandé

1. RX-1 (TF-2798) : un réglage de thème débloque la porte de rendu de tous les rapports Client-A.
2. RX-2 : un barreau de plus dans oracle-sast ; utile sur tout poste où l'exécutable local est bloqué.

## La règle qui aurait évité le retour

Aucun retour de ce lot ne suit un retour humain : les deux viennent d'oracles. Les règles candidates sont nommées dans la colonne « Proposition esquissée ».

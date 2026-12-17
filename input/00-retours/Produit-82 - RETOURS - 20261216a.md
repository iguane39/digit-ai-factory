# Retours forges — Produit-82 — 20261216a

- **Contexte** : session e3c2b8d8 du 16/12/2026. Étape audit-20261216 : audit complet d'Produit-82 par forge-audit (AuditCore core 1.0.x, 185 contrôles), instruit par 5 groupes d'agents, rendu et jugé par `verifier-rapport` et `verifier-rapport-html`.
- **Références ledger** : `forge\ledger.jsonl` seq 889, 890, 891, 892, 893
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-16

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## forge-audit, conduite d'un audit complet

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-172 | majeur | générique | Le 16/12/2026, l'audit complet d'Produit-82 a dû réécrire le contrat d'instruction des groupes, l'assembleur de `rapport-data.json`, la fusion de 5 constats en doublon entre groupes et la dérivation des analyses depuis les scans. Un autre produit avait fait de même le 14/12. Le contrat écrit à la main proposait les styles purple et amber, hors de la palette du canevas (gray, blue, coral, teal, dashed) : `verifier-rapport` l'a refusé après coup. Fichiers : `forge/audit/20261216/CONTRAT-INSTRUCTION.md` et `construire-rapport-data.mjs` (seq 889). | Publier dans forge-audit un gabarit de contrat d'instruction (forme JSON, palette, limites lues dans `limites-redaction.json`) et un assembleur générique : fusion déclarée des doublons, versions d'outils, analyses dérivées des scans. |
| RT-173 | mineur | générique | Le tenant `digit-ai` (accent #2a78d6) a passé `validate-config`, dont la règle 5 exige un contraste d'au moins 3. Puis `verifier-rapport-html` a refusé le rendu : oracle-tokens T5, contraste 4,42:1 sous 4,5:1 du texte sur l'accent. L'écart n'apparaît qu'après le rendu complet (seq 890). | Aligner la règle 5 de `validate-config` sur le seuil 4,5:1 de T5 pour le couple texte et accent. |
| RT-174 | majeur | générique | `build-rapport --copie-output` a déposé le rapport d'indice a dans `output/03-audits/`. `verifier-rapport-html` l'a ensuite jugé non diffusable (F11 : 12 analyses sans version utilisée). Un rapport non diffusable a séjourné dans `output/` sous son nom définitif, et le hook de renommage refusait de le ranger (seq 891). | Jouer `verifier-rapport-html` avant la copie dans `output/`, et refuser le dépôt sur un échec. |

## quality-oracles, oracle-sca

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-175 | majeur | générique | Le 16/12/2026, `oracle-sca` sur `Produit-82/` a rendu SKIP : uvx pip-audit sort en erreur « Une stratégie de contrôle d'application a bloqué ce fichier (os error 4551) ». L'en-tête de l'oracle annonce l'API OSV en repli quand les outils manquent ; ici l'outil est présent mais bloqué, et le repli n'est pas joué. L'API OSV, interrogée à la main, a répondu pour les 8 dépendances (`forge/audit/20261216/output/03 - Scans & preuves/osv-python.json`, seq 892). | Traiter un outil présent mais en échec d'exécution comme absent, et basculer sur l'API OSV pour les versions épinglées. |

## forge-tests, rapport d'audit de tests

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-176 | majeur | générique | Pendant l'audit, un hook a signalé dans une lecture de `forge/etapes/tests/rapport-20261216.json` la valeur d'une clé de `Produit-82/.env` (`OVH_AI_ENDPOINTS_MODEL`). Cette valeur est un nom de modèle, pas un secret. Le même mécanisme recopierait pourtant une clé secrète inventoriée comme élément de prompt ou de modèle (seq 893). | N'inscrire au rapport que le nom de la clé d'environnement, jamais sa valeur. |

## La règle qui aurait évité le retour

- RT-172 relève d'une classe à créer, `outillage-audit-reecrit-par-produit`, famille `contrat-interface-forge`.
- RT-173 et RT-174 relèvent d'une classe à créer, `porte-jouee-apres-le-geste`, famille `contrat-interface-forge`.
- RT-175 relève d'une classe à créer, `repli-oracle-non-joue`, famille `skill-ou-oracle-non-invoque`.
- RT-176 relève d'une classe à créer, `valeur-env-recopiee`, famille `secret-hors-perimetre`.

## Remarques restées au produit

- RT-172, parade locale : contrat et assembleur écrits dans l'espace d'audit, avec fusion déclarée dans `complements.json`. Généralisable : oui, porté au tableau.
- RT-173, parade locale : accent du tenant porté à #1f62b8. Généralisable : oui.
- RT-174, parade locale : rendu refusé effacé, puis rendu jugé avant la copie. Généralisable : oui.
- RT-175, parade locale : script `osv-requete.mjs` dans le dossier des scans. Généralisable : oui.

## Retours sur les documents produits

Le rapport d'audit est produit depuis le gabarit `gd-rapport-audit-poc-to-prod` 1.1.1 ; aucun défaut du gabarit relevé.

## Documents mûrs

- « Produit-82 - Dashboard tests » (10 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests, régénéré par forge_tests à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé. La stratégie de contrôle d'application du poste qui bloque pip-audit (RT-175) est un réglage local, pas un garde-fou de plateforme.

## Confirmations positives

- `verifier-rapport --depot` a confronté chaque preuve `fichier:ligne` au dépôt : aucune référence fausse sur 91 constats.
- `verifier-rapport` a refusé à juste titre une puce de périmètre de 31 mots et 6 styles hors palette.

## Ordre recommandé

RT-174, RT-172, RT-175, RT-176, RT-173.

# Lot de retours — Produit-64 → digit-ai-factory (ligne « Remontée au projet commun » et produits non branchés) — 2026-11-30, indice b

**Émetteur** : produit `Produit-64` (le projet commun des produits Client-A) · **Cible** : `digit-ai-factory` — gabarit de restitution (`gabarits/RESTITUTION.md`, S48) et relevé d'ouverture des produits (`oracles/hook-ouverture.mjs`).

**Origine** : session interactive du 30/11/2026, exécution du prompt réécrit de la revue `Client-A - Revue - Prompt remontee des retours passe au crible L99 - 20261130c.md` (action A-2). Le projet commun s'est doté du dispositif de remontée de la Factory : frictions relevées en fin de tour, ligne obligatoire au bloc 9, transport sans fenêtre d'identifiants.

Ce lot porte **2 retours** (RT-86, RT-87).

- **Contexte** : une session de ce produit, hors run.
- **Références ledger** : `forge/ledger.jsonl`, entrées « retour » RT-86 et RT-87 du 30/11/2026.
- **Remise au pilot** : ce fichier et son sidecar sont copiés dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : rédigé et remis le 2026-11-30.

---

## digit-ai-factory (gabarit de restitution, relevé d'ouverture)

Chaque ligne donne le fait mesuré, sa preuve et ce qui est demandé.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-86 | majeur | client | **Le gabarit de restitution ne connaît pas la ligne « Remontée au projet commun ».** Depuis le commit `3b9e81b` du projet commun (branche `travail/remontee-continue`), le hook de fin de tour de chaque produit Client-A branché réclame, au bloc 9, juste sous « Remontée à la factory : … », une ligne « Remontée au projet commun : … » (quatre formes). La mesure d'entrée du 30/11/2026 (note `Client-A - Note - Mesure d'entree des frictions projet commun - 20261130d.md`) compte 305 restitutions de produits en 30 jours, dont 301 sans cette ligne. Le gabarit de la Factory (`gabarits/RESTITUTION.md`) et son préjugement ne la nomment pas. L'agent ne la découvre que par un avertissement de hook Stop (`systemMessage`), qui s'affiche à l'humain et jamais à l'agent, ou par le rappel du hook d'ouverture suivant. La capture du porteur du 30/11/2026 (PNT_Produit-86, « Remontée à la factory : rien à remonter. », sans ligne pour le projet commun) en est le symptôme. | Dans `gabarits/RESTITUTION.md`, section S48 « Chez un produit, le tour DIT ce qu'il remonte à la factory » : chez un produit dont le `CLAUDE.md` ou la `CONVENTIONS-CLIENT.md` déclare un projet commun, la ligne suivante est « Remontée au projet commun : rien à remonter. » ou l'une des formes du skill `projet-commun-client-a` (§ 5). Le préjugement l'admet, et la vérifie au plus en avertissement. Le projet commun garde le contrôle de la ligne ; la Factory n'a qu'à la prévoir. |
| RT-87 | majeur | client | **Un produit Client-A non branché au projet commun n'en reçoit rien, et personne ne le voit.** Le 30/11/2026, 8 clones de produits sur 25 qui portent `forge/hooks/factory.mjs` sous `C:\dev\_Client-A\` ont le relais `.claude/hooks/projet-commun-client-a.mjs` et ses 2 entrées de hook ; `Produit-86`, `Produit-01`, `Produit-10` et 14 autres ne l'ont pas. Sans relais, aucun hook du projet commun ne s'exécute chez eux : ni tirage, ni ligne, ni remise de lots. Seule l'invocation du skill `projet-commun-client-a` peut les brancher. Or le relevé d'ouverture de la Factory charge déjà, chez les produits Client-A, `CONVENTIONS-CLIENT.md` du projet commun (TF-1946, D-74 (a)). | Le relevé d'ouverture, quand il charge les conventions d'un client qui déclare un projet commun, mesure le relais (`.claude/hooks/projet-commun-client-a.mjs`) et, s'il manque, écrit une ligne « produit non branché au projet commun : dire « Utilise le projet commun » pour l'installer ». La commande de vérification existe déjà : `node <commun>/tools/projet-commun/installer-produit.mjs --produit . --verifier --sans-poste`, qui mesure sans écrire et rend exit 1 si une pièce manque. |

**Portée** : client. Les deux retours concernent tout client de la Factory qui consomme un projet commun ; aujourd'hui, seul Client-A en a un.

## La règle qui aurait évité le retour

- **RT-86** : classe `remontee-declaree-nulle-apres-correction`, voisine. S48 oblige un produit à dire ce qu'il remonte, mais ne prévoit qu'un destinataire, la Factory. Un client qui a son propre projet commun n'a pas de place dans le gabarit.
- **RT-87** : classe à créer `mecanisme-client-absent-non-signale` (famille `heritage-produit`) — un mécanisme du client installé produit par produit ne s'exécute pas chez un produit où il manque, et rien ne signale son absence. Un mécanisme qui ne s'exécute que chez les produits où il est installé ne peut pas signaler sa propre absence. Seul un mécanisme déjà présent partout (le relevé d'ouverture de la Factory) le peut.

## Rattachement

Registre interrogé le 30/11/2026 : filtres « projet commun », « Remontée au projet commun », « non branché », « CONVENTIONS-CLIENT » sur `todo/TODO.jsonl` du pilot (8 959 lignes, commit `9394c095`). Aucune ligne ne porte l'une ou l'autre demande. La plus proche est TF-1946 (conventions de chaque client chargées à l'ouverture), que RT-87 prolonge ; TF-2144 cite un projet commun sans en traiter la ligne.

## Remarques restées au produit

Ce qui relève du projet commun lui-même est fait chez lui et n'est pas remonté : relevé des frictions copié du pilot (`oracles/lib-frictions.mjs` au commit `8569da62`), ligne et sévérités, transport non interactif, accueil des 4 lots en attente (RAF-170 à RAF-176). 

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le relevé des frictions du pilot retire la commande du hook qui refuse ; un refus de garde de poste était rangé au projet commun parce que la commande refusée citait un de ses scripts | copie augmentée de trois champs (commande du hook, entrée de l'outil, rang) et règle « un refus de hook appartient au hook qui refuse » | généralisable : non pour l'instant | reste au produit, parce que la règle n'a été mesurée que sur 74 frictions de 4 produits ; elle se remontera si elle tient plus longtemps |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la Factory dans ce lot. Les deux notes du 30/11/2026 (`… Mesure d'entree des frictions projet commun - 20261130d.md`, `… Remontee des retours au projet commun - 20261130e.md`) rendent PASS à `check_markdown.py`.

## Documents mûrs

Mesurés par `node forge/retours/oracle-lot.mjs` le 30/11/2026 : 10 documents. Ce lot n'instruit pas leur forme ; les verdicts du lot `Produit-64 - RETOURS - 20261123a` restent inchangés, et ils sont rappelés ci-dessous.

| Document (versions) | Verdict |
|---|---|
| Guide développeur POC-to-Prod (30) | remonté : sa forme est la famille `gd-guide-de-reference` du pilot, publiée le 28/09/2026 |
| Modèle Rapport d'audit POC-to-Prod (24) | reste au produit, parce que sa forme relève du produit d'audit (`auditcore`) et non de la bibliothèque du pilot ; non instruit plus avant par cette session |
| Propositions ADR par domaine (16) | reste au produit, parce que sa matière est propre à Client-A ; forme non instruite par cette session, à juger par le porteur |
| Schéma Process POC-to-Prod End-to-end (14) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Référentiel POC-to-Prod - Audit (10) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Compliance Pack - Format & Contenus des contraintes (10) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Process Ingénierie POC-to-Prod - Consolidation et cible (7) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Matrice Contraintes ADR Light-Complet (6) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Comparatif des pipelines - Guide, IA Essentials, Cockpit IA (6) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |
| Catalogue ADR Client-A par domaine (5) | reste au produit, parce que sa forme n'a pas été instruite par cette session ; à juger par le porteur |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé. La contrainte rencontrée est une contrainte d'authentification, pas un garde-fou : Azure DevOps refuse à git, sans fenêtre, l'identifiant du gestionnaire d'identifiants (exit 128, « Cannot prompt because user interactivity has been disabled »). Il accepte le jeton Azure CLI passé en en-tête par l'environnement de git (`GIT_CONFIG_*`), mesuré à exit 0 le 30/11/2026. Le projet commun l'emploie, sans écrire le jeton sur disque.

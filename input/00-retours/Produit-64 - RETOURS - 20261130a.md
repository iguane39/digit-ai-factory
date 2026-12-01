# Lot de retours — Produit-64 → digit-ai-factory (revue L99 en boucle liée « Livré » avant son chapitre 8) — 2026-11-30, indice a

**Émetteur** : produit `Produit-64` · **Cible** : `digit-ai-factory`, skill `prompt-analyzer-l99` (point 12 de `SKILL.md`, point d'étape du mode boucle).

**Origine** : session interactive du 30/11/2026, revue L99 en mode boucle d'un prompt sur la remontée des retours des produits au projet commun. La boucle a duré 4 passes, avec des points d'étape entre les retours des relecteurs aveugles.

Ce lot porte **1 retour** (RT-85).

- **Contexte** : une session de ce produit, hors run.
- **Références ledger** : `forge/ledger.jsonl`, seq 30 (retour RT-85) et seq 29 (déplacement de la version a vers `output/old/`).
- **Remise au pilot** : ce fichier et son sidecar sont copiés dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : rédigé et remis le 2026-11-30.

---

## digit-ai-factory (skill prompt-analyzer-l99)

Le retour, son fait mesuré et ce qu'il demande :

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-85 | mineur | générique | **Une revue L99 liée « Livré » dans un point d'étape, puis complétée en place, tombe sous S94.** Le 30/11/2026, le point d'étape préjugé à 11:22 liait la revue `… - 20261130a.md`, chapitres 1 à 7 écrits, chapitre 8 en attente des relecteurs. À 11:55, le préjugement a refusé un point d'étape suivant : « S94 — 1 livrable(s) lié(s) « Livré » ont changé depuis le sceau posé à leur liaison précédente ». Le chapitre 8 a donc dû partir dans une version b, et la version a être déplacée vers `output/old/`. Le premier `mv` a été refusé par le garde `renommage-livrable` (TF-2737), puis rejoué par `renommer-livrable.mjs`. Une erreur de chemin dans un script d'assemblage a aussi réécrit la version a, restaurée avant l'affichage. | Le point 12 de `SKILL.md` (point d'étape d'une boucle) devrait dire : une revue liée « Livré » dans un point d'étape est figée ; le chapitre 8 s'écrit dans la version d'indice suivant, allouée par `allouer-indice.mjs --reserver`, et la version liée part vers `old\` par `renommer-livrable.mjs`. Ou bien : un point d'étape ne lie pas « Livré » une revue dont le chapitre 8 est en attente, il la cite au bloc 9. |

**Portée** : générique : tout produit qui joue une boucle L99 avec des points d'étape.

## La règle qui aurait évité le retour

- **RT-85** : classe `livrable-ecrase-sans-indice`. S94 et le garde de renommage ont joué. Le trou est en amont : le skill prescrit le point d'étape sans dire comment il interagit avec la règle de l'indice suivant.

## Rattachement

Registre interrogé le 30/11/2026 : filtre « point d'étape » et « S94 », « indice suivant » ou « Livré » sur `todo/TODO.jsonl` du pilot → 0 ligne trouvée. Classe retenue dans `todo/CLASSES.json` : `livrable-ecrase-sans-indice`.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit sur ce lot : la revue `output/03-Syntheses/Client-A - Revue - Prompt remontee des retours passe au crible L99 - 20261130b.md` suit la spécification du skill, rend PASS à `check_markdown.py` et à `oracle-premisse-acces.mjs`, et son journal de boucle rend PASS à `oracle-boucle-l99.mjs`.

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

Aucun garde-fou de plateforme relevé : les refus du tour viennent des garde-fous de la Factory (S94, `renommage-livrable`).

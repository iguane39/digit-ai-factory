# Retours forges — Produit-93 — 20261218a

- **Contexte** : autre — correction du porteur en session hors run (session 103e89f4, 18/12/2026), sur un contrat de location produit sous `output/`.
- **Références hors run** : `forge/hors-run.jsonl` seq 4 ;
- **Remise au pilot** : par `node forge/retours/oracle-lot.mjs "<ce fichier>.md" --remettre`, au sas `input/00-retours/_arrivee/` du pilot.
- **Statut** : a_remettre

---

## pilot (`digit-ai-factory`)

Une correction de contrat a laissé 2 versions de la même synthèse à la racine de `output/`, et seul le porteur l'a vu.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-1 | mineur | générique | Le 18/12/2026, la session a écrit `Produit-93 - Bureau 03 - REP - Synthèse de contrat - 20261218b.docx` et `.pdf` sous `output/` en laissant l'indice a à côté. Le rôle du README d'`output/` dit pourtant « une seule version à la racine de chaque famille, les antérieures en `old\` » (R-7 bis). Ni le hook de fin de tour ni le préjugement de restitution ne l'ont signalé : la restitution de l'indice b est passée à `affichable: true` sans avertissement sur la famille. Le porteur a demandé : « Pourquoi les anciennes versions des document ne sont pas archivées ? ». Ensuite, `renommer-livrable.mjs` a échoué 2 fois en `EBUSY` sur le PDF de l'indice a, ouvert dans l'éditeur, sans dire quel processus le tenait. | Faire jouer le contrôle R-7 bis (2 indices d'une même famille à la racine d'`output/`) par le préjugement de restitution ou le hook PostToolUse d'`output/`, avec la commande `renommer-livrable.mjs --vers output/old/` en remède. Sur `EBUSY`, faire dire à `renommer-livrable.mjs` que le fichier est probablement ouvert dans un éditeur, et consigner le déplacement en attente pour le rejouer (TF-1521). |

## Rattachement

Registre interrogé le 18/12/2026 : `grep -c -i -E "indice ant.rieur|R-7 bis" todo/TODO.jsonl` → 10 ligne(s) trouvée(s).
Items recoupés : TF-0902 (R-7 bis ni citée ni jouée par un oracle, statut corrige : le contrôle existe mais n'est pas joué au geste chez un produit hors run, d'où ce retour en récidive) ; TF-1521 (rejeu d'un déplacement de version consigné en attente, statut corrige : non déclenché ici, `renommer-livrable.mjs` défait le déplacement sur `EBUSY` sans le consigner).

## La règle qui aurait évité le retour

Classe `controle-ecrit-non-cable-a-son-etape` : le contrôle R-7 bis existe, mais aucune étape d'une session hors run ne l'appelle au moment où un nouvel indice est écrit.

## Remarques restées au produit

- Le PDF de l'indice a reste à la racine d'`output/` tant que l'éditeur le tient ouvert ; le produit le déplacera dès qu'il sera libéré. Verdict de généralisation : rien de généralisable au-delà de RT-1, parce que c'est l'occurrence du défaut que RT-1 remonte.

## Documents mûrs

aucun document mûr

## Garde-fou de plateforme relevé

aucun garde-fou de plateforme relevé

## Retours sur les documents produits

aucun document produit depuis un gabarit (le contrat suit le modèle propre à la SCI, hors `gabarits/documents/` de la factory)

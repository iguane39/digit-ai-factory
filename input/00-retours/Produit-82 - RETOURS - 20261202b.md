# Retours forges — Produit-82 — 20261202b

- **Contexte** : session 932840ad du 02/12/2026, déploiement de la recette demandé par le porteur (D-88 (a)). Un des quatre déploiements est parti de l'arbre de travail partagé et a emporté les travaux non commités d'une autre session.
- **Références ledger** : `forge\ledger.jsonl` seq 628 et 629
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-02

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, gabarit des outils de déploiement d'un produit

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-117 | majeur | générique | Le 02/12/2026 à 10:22, la session a redéployé la recette depuis l'arbre de travail partagé. Une autre session y avait 7 fichiers non commités, et la recette les a servis. Le parcours public a rendu 102 étapes sur 103. Le piège figurait dans `forge/PIEGES-CONNUS.md`, et la même session l'avait consigné la veille (seq 599). Un redéploiement de 28 minutes depuis un worktree propre a suivi. Preuve : seq 628 et 629. | Tout outil de déploiement du gabarit de produit refuse un arbre modifié et nomme la parade (worktree au commit voulu). Le produit l'a fait dans `deployer.py`, commit f160c0c. |

## La règle qui aurait évité le retour

Classe proposée `piege-connu-sans-garde-executable`, famille `regle-morte` : un piège écrit dans un registre en prose se rejoue tant qu'aucun outil ne refuse le geste qu'il décrit.

## Remarques restées au produit

- `deployer.py` refuse désormais de déployer quand `Produit-82/` porte des modifications non commitées (commit f160c0c). Généralisable : oui, porté par RT-117.
- Les coûts simulés de Fit Retail sont arrondis à 9 décimales, la précision de l'export de refacturation (commit 0cd36ca, seq 627). Généralisable : non, la cause tient aux données de démonstration de ce produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le parcours public en navigateur de `deployer.py --recette` a détecté la régression EF-87 que la campagne hébergée laissait passer.

## Ordre recommandé

RT-117 seul.

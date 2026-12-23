# Retours forges — Produit-81 — 20261221d

- **Contexte** : autre (annonce de la marque Produit-09 et version 3.1.12 ; hors run)
- **Références hors run** : forge/hors-run.jsonl seq 46 ; `forge/mobilisation.jsonl` (demandes du 21/12/2026, session 97d359b0) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le hook `gestes-distants` (D-194 b) a refusé une commande PowerShell de build dont les chemins étaient en variables, parce qu'elle portait un `Remove-Item` (suppression d'une archive tar locale) | commande réécrite avec les chemins en clair et sans suppression, puis passée du premier coup | non : comportement voulu, la garde ne peut pas lire une commande dont la cible est une variable, et le remède est donné par le hook | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- `mobiliser.mjs` a refusé un écart de la forge ops sans fait mesuré, et l'a accepté une fois le fait cité (0 fichier sous `out/qualif`).
- `hook-restitution --prejuger` a relevé, avant l'affichage, une décision dépassée (D-114) à reposer.

## Ordre recommandé

Rien à traiter au pilot : lot d'information.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Écrire en clair la cible d'une commande qui supprime, même localement.

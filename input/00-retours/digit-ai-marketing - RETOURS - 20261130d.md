# Retours forges — digit-ai-marketing — 20261130d

- **Contexte** : la fiche synthèse A4 de 12 pages d'un client du produit passe à un nouvel indice ; les versions remplacées sont rangées sous `old/` par le script de renommage du pilot.
- **Références ledger** : `forge\ledger.jsonl` seq 1058 (entrée `type: retour`, classe déclarée « confirmation-positive »).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 30/11/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 refus du hook `renommage-livrable` sur un `mv` vers `old/` ; 1 déplacement réussi par `renommer-livrable.mjs` ; 3 déplacements défaits proprement sur des PDF ouverts (Permission denied). Ce lot remonte 0 retour à corriger et 1 confirmation positive, tirée de 1 entrée du ledger, au pilot.

---

## Retours à corriger

Aucun retour à corriger sur ce lot : la seule friction du tour est un garde-fou qui a joué son rôle.

## Rattachement

Registre interrogé le 30/11/2026, dans `C:\dev\digit-ai-factory`, une commande, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| CP-1 | `grep -c "TF-2737" todo/TODO.jsonl` → 5 ligne(s) trouvée(s) | 5 | TF-2737, le hook de renommage cité par le message de refus |

## Remarques restées au produit

- Le premier contrôle S12 de l'oracle propre à la fiche ne lisait pas les cartes de synthèse et passait sur une copie fautive ; corrigé au produit, preuve d'échec rejouée. Généralisable : non, l'oracle est propre au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- CP-1 : le hook `renommage-livrable` (TF-2737, D-236 (a)) a refusé un `mv` vers `old/` et a donné la commande exacte de `renommer-livrable.mjs`. Le script a déplacé le HTML avec sa trace, puis a défait sans reste les 3 déplacements de PDF tenus ouverts par une application. Ledger seq 1058.

## Ordre recommandé

Aucun retour à ordonner sur ce lot.

## La règle qui aurait évité le retour

Sans objet : aucun retour humain ni défaut sur ce lot.

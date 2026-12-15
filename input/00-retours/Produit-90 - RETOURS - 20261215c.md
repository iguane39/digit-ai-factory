# Retours forges — Produit-90 — 20261215c

- **Contexte** : autre — session 1fb536b9 du 15/12/2026, hors run. Réponses du porteur « 6a, 7a », puis « A1 : Le Produit-88 utilise PropulsIA. A2, A4 ».
- **Références hors run** : `forge/hors-run.jsonl` seq 13 ;
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

Aucun retour vers une forge sur ce lot : la seule friction du tour est une garde du poste qui a fonctionné comme prévu.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## La règle qui aurait évité le retour

Sans objet : aucun retour vers une forge.

## Rattachement

Sans objet : aucun retour vers une forge, donc aucun item à rattacher au registre.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Suppression par variable (`rm -rf "$S/inst"`) refusée par la garde rm-variable du poste (hors-run seq 13) | Commande rejouée sans suppression, vers un dossier neuf | non | La garde a fonctionné comme prévu ; erreur de la session, rien à changer à la Factory. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

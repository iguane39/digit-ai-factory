# Retours forges — Produit-82 — 20261206f

- **Contexte** : session 5ca07d7e du 06/12/2026. Remesure, par une 4ᵉ passe de boucle L99, du prompt qui crée le skill Intentions, sur l'accord A-52 du porteur.
- **Références ledger** : `forge\ledger.jsonl` seq 794
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## delegue-a-codex-et-gemini, le nom d'emprunt change aussi les chemins

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-155 | majeur | générique | Le 06/12/2026, `agent-tiers.mjs relire --agent codex` a rendu REFUS : « nom interdit trouvé (4 occurrence(s)) », le nom du produit figurant dans le prompt à relire. Les passes 1 à 3 du 05/12 étaient parties avec ce nom. La copie relancée remplace le nom par « Produit-01 », chemins compris : Codex a noté un bloquant « fichier absent » sur `C:\dev\Produit-01\output\…`, plafonné les 2 versions à 40, et ce bloquant a été démenti au recompte (le fichier existe au chemin réel). Sa note sans plafond valait 74 (seq 794). | Le lanceur remet au relecteur tiers une table « nom d'emprunt → chemin réel lisible » ou une fiche des prémisses déjà vérifiées, ou sa consigne dit qu'un chemin sous nom d'emprunt ne se juge pas par son existence. |

## La règle qui aurait évité le retour

RT-155 relève d'une classe à créer, `pseudonymisation-casse-les-premisses`, famille `contrat-interface-forge`.

## Remarques restées au produit

- RT-155, parade locale : le recompte a démenti le bloquant, et le journal de boucle retient 74 pour Codex avec la note rendue et son motif. Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le contrôle des noms du lanceur a refusé l'envoi avant tout appel à Codex, sans répéter le nom dans son message.

## Ordre recommandé

RT-155 seul.

# Retours forges — Produit-82 — 20261206l

- **Contexte** : session 5ca07d7e du 06/12/2026. Relais de la construction du skill Intentions et première revue réelle produite par lui, sur l'accord A-57 du porteur.
- **Références ledger** : `forge\ledger.jsonl` seq 837 à 840
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Pseudonymisation des envois, rendu de page, hameçon de commit

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-164 | majeur | générique | Le 06/12/2026, le nom commercial du produit figurait 64 fois dans le dossier de lecture de la revue d'exemple. Ni l'anonymiseur ni la recherche des noms avant envoi ne l'ont vu, car `tables\produits-pseudonymes.json` ne porte que le nom de dépôt. Une liste locale l'a couvert ; aucun des 8 paquets remis aux tiers ne le portait, vérifié à 20:34 (seq 837). | Une clé des noms commerciaux par produit dans la table, ou la lecture des noms déclarés par le `CLAUDE.md` du produit. |
| RT-165 | mineur | générique | `render_page.py` a manqué 6 captures à 20:13 par `FileNotFoundError` sur un chemin de plus de 260 caractères, et son message conseillait `--timeout`. La même page sous un nom court a tout capturé à 20:19 (seq 838). | Écrire les captures sous un nom court, et nommer la cause dans le message. |
| RT-166 | mineur | générique | `tabs.js` du socle n'ouvre pas l'onglet visé par une ancre au chargement : `#role-3-titre` laisse le rôle 1 ouvert et l'URL devient `#role-1`. Le clic sur le même lien fonctionne (seq 839). | Lire `location.hash` au chargement et ouvrir l'onglet qui contient la cible. |
| RT-167 | mineur | générique | Le hameçon de commit de `digit-ai-forge-agents` a écrit « d'Produit-82 » en pseudonymisant à l'index du commit `f17e513` ; correction à la main, recette non rejouée après (seq 840). | Traiter l'élision avec le nom, ou refuser le commit en nommant la ligne. |

## La règle qui aurait évité le retour

RT-164 relève d'une classe à créer, `table-des-noms-incomplete`, famille `contrat-interface-forge`. RT-165, RT-166 et RT-167 relèvent d'une classe à créer, `outil-de-forge-casse-en-cas-limite`, même famille.

## Remarques restées au produit

- RT-164, parade locale : liste de noms ajoutée par le constructeur, puis balayage des paquets par la session. Généralisable : oui, porté au tableau ci-dessus.
- RT-165, parade locale : page recopiée sous un nom court. Généralisable : oui, porté au tableau ci-dessus.
- RT-166, parade locale : aucune, la page reste utilisable au clic. Généralisable : oui, porté au tableau ci-dessus.
- RT-167, parade locale : élision corrigée à la main. Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La recherche des noms et l'oracle des secrets ont écrit leur ligne avant chacun des 4 envois aux tiers : 12 lignes au journal des envois de la revue.

## Ordre recommandé

RT-164 d'abord, puis RT-165, RT-166 et RT-167.

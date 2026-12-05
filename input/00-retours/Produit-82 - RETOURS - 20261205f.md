
# Retours forges — Produit-82 — 20261205f

- **Contexte** : session 6d6cee3c du 05/12/2026. Le porteur a vu, dans la carte des agents, 4 constructeurs actifs depuis plus de 6 h sur l'étape `version-20261205-intentions`, sans avancement lisible. Il demande d'améliorer la gestion des agents à la factory.
- **Références ledger** : `forge\ledger.jsonl` seq 700 et 701 ; lancement des 4 agents : seq 680
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Pilot, contrat d'agent de campagne et suivi des agents

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-131 | majeur | générique | Les 4 constructeurs WP-A à WP-D sont partis à 09:04, chacun avec 7 à 9 sujets puis la critique de rendu et la recette du lot (seq 680). WP-B a commité son dernier code à 12:42 et tournait encore à 15:41 en critique. WP-C n'a rien commité entre 09:04 et 14:44. Contextes relevés : 346 k à 676 k tokens. `gabarits/AGENT-CAMPAGNE.md` ne borne ni le nombre de sujets par agent, ni sa durée, ni son contexte (seq 700). | Un agent par sujet, ou par groupe de sujets qui touchent les mêmes fichiers, borné à 60 min. Au plus 6 à 8 agents simultanés, plafond abaissé par les ressources partagées (2 lanceurs de rendu, débit de l'abonnement). La critique de rendu dans un agent séparé, joué par vague. Au-delà de 90 min ou d'un seuil de contexte, l'agent rend la main avec ses faits et ses restants ; l'orchestrateur relance un agent neuf. |
| RT-132 | majeur | générique | La consigne commune nomme le journal par un chemin relatif à paramètre, `forge\etapes\version-20261205-intentions\avancement-<lot>.jsonl`. `oracles/lib-suivi-agents.mjs` (l. 162-164) ne retient qu'un chemin absolu et affiche « non déclaré par l'agent » (l. 308-309). Relevé à 15:41 : 30, 38, 28 et 44 lignes écrites, dont 27 à 38 portent faits et restants (seq 701). | Le suivi résout un chemin relatif contre le dossier de travail de l'agent et remplace le paramètre `<lot>`. À défaut, `hook-suivi-agents.mjs` refuse au lancement une consigne qui ne nomme pas un chemin absolu. |

## La règle qui aurait évité le retour

RT-131 propose la classe `agent-sans-borne-de-taille-ni-de-duree`, famille `contrat-interface-forge`. RT-132 propose la classe `suivi-agents-chemin-relatif-non-resolu`, famille `contrat-interface-forge`. Le pilot décide de leur création. RT-129 du lot 20261205e explique la queue de WP-C et WP-D : `render_page` tombe en SKIP au-delà de 2 lanceurs simultanés.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr nouveau ; « Produit-82 - Dashboard tests » est déclaré au lot 20261205a.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Les 4 agents ont tenu leur journal d'avancement toutes les 15 minutes environ, avec preuve par ligne.

## Ordre recommandé

RT-132 d'abord : il est petit et rend l'avancement visible au porteur dès la prochaine campagne. RT-131 ensuite, avec RT-129 du lot 20261205e, car un découpage plus fin multiplie les critiques de rendu.

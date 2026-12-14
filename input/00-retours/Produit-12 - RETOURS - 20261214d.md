# Retours forges — Produit-12 — 20261214d

- **Contexte** : run Produit-12-20260906a — réponse du porteur à D-284 (« 284b : L'objectif est d'améliorer le routage dès maintenant »), version 0.9.12 codée, mesurée à blanc sur la production et passée par la route à porte
- **Références ledger** : `forge\ledger.jsonl` seq 770 et 771 (2 retours, destinataire produit)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-14

---

La session a mesuré la 0.9.12 sur la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265). La vérité terrain vient de la boîte gestion elle-même : les relais qu'une personne y fait à la main vers un gestionnaire. En comparant la chaîne d'acheminement aux liens stricts des mails, elle a trouvé un défaut du lien strict, qui donne son contexte au brouillon. Les deux retours portent sur le produit. Aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la porte de la cascade et l'accès à la production par `forge/railway_api.py` ont rendu leur résultat sans friction.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le lien strict d'un mail à sa fiche se pose sur un nom d'un seul mot ou sur un prénom homonyme : 22 des 26 désaccords mesurés viennent de fiches « <nom de famille d’une correspondante> », « SYNDIC », « LOCATIVE », « <prénom seul> » ou « <nom suivi d’un prénom composé> » (seq 770, chiffre corrigé en seq 771) | pas encore : P47, au prochain run de version ; la 0.9.12 ne touche pas au lien strict | non | propre au référentiel tiré des dossiers du Dropbox du cabinet |
| Le premier audit forge-tests de la 0.9.12 a perdu les pans api, data, migrations et batch au délai de 900 s : la suite sous coverage a pris 1 594 s pendant que la qualification Playwright tournait en même temps | reprise par `--reprendre` avec `FORGE_TESTS_DELAI_BACKEND_S=3600` le jour même : pans mesurés, aucun constat neuf | non | l'outil dit déjà la cause et le réglage ; c'est la charge du poste, pas un défaut de la forge |
| Un chiffre du retour seq 770 était faux (10 mails au lieu de 11) | une entrée de correction au ledger (seq 771), le ledger ne se réécrivant pas | non | erreur de recopie, corrigée le jour même |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres (dossier d’un particulier) | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres (dossier d’une société cliente) | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees (dossier d’un particulier) | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees (dossier d’une société cliente) | 5 | reste au produit, pour la même raison |
| Dashboard tests | 7 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : la lecture de la production et de la boîte gestion est passée par l'API de Railway, sans le client que Smart App Control refuse.

## Confirmations positives

Les relais faits à la main dans la boîte gestion, lus dans ses éléments envoyés par le script de relevé de la boucle, ont servi de vérité terrain : les 9 relais du même fil et du même texte que le brouillon tombent chez le gestionnaire que la 0.9.12 aurait choisi.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

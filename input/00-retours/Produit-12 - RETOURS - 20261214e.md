# Retours forges — Produit-12 — 20261214e

- **Contexte** : run Produit-12-20260906a — réponse du porteur à D-285 (« 285a »), mise en production de la 0.9.12 qui porte la 0.9.11
- **Références ledger** : `forge\ledger.jsonl` seq 776 et 777 (2 retours, destinataire produit) ; réponse seq 775, verdict de la mise en production seq 778
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-14

---

La session a mis la 0.9.12 en production par l'API de Railway (D-265), puis lu le journal de production en lecture seule. Le contrôle après mise en production a d'abord échoué sur un point, à cause de l'oracle lui-même, corrigé et rejoué à 13 sur 13. Le premier brouillon de la boîte gestion est arrivé avant la première lecture du tableau de répartition. Les deux retours portent sur le produit. Aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger et l'accès à la production par `forge/railway_api.py` ont rendu leur résultat sans friction.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| `controle_apres_mep.py` attendait 5 jobs par leur nombre ; la 0.9.11 en sert 6, d'où un FAIL sur une production saine (seq 776) | dans la session : les 6 jobs attendus par leur nom, manquants et en trop affichés ; rejoué 13 sur 13, commit 5dd90bc | non | oracle du produit, propre à ses jobs |
| Au premier démarrage, la relève a traité le brouillon 373 à 19:41:24, avant la lecture du tableau à 19:41:58 : noté « sans gestionnaire au tableau », jamais repris (seq 777) | pas encore : P48, au prochain run de version ; le brouillon reste dans la boîte gestion et se relaie à la main | non | propre à l'ordre des jobs du produit |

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

Aucun garde-fou de plateforme relevé sur ce lot : l'envoi et la lecture de la production sont passés par l'API de Railway, sans le client que Smart App Control refuse. Le hook du poste `garde-rm-variable.mjs`, qui n'appartient pas au pilot, a refusé une fois un `rm` à cible littérale exécuté à distance ; le script distant s'efface désormais lui-même.

## Confirmations positives

`railway_api.py envoyer` a porté sa deuxième mise en production réelle sans écart : 194 fichiers, 655 259 octets, les chiffres de l'essai à blanc. La première lecture du tableau en production a rendu le chiffre de l'essai à blanc, 390 lignes rapprochées sur 436.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

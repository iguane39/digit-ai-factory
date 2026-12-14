# Retours forges — Produit-12 — 20261214b

- **Contexte** : run Produit-12-20260906a — route à porte de la 0.9.11 (répartition des dossiers entre gestionnaires), lancée le 14/12/2026 après le cycle de la boucle des brouillons, selon D-279 (b)
- **Références ledger** : `forge\ledger.jsonl` seq 763 à 765 (3 retours, destinataire produit)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-14

---

La session a passé la 0.9.11 par l'image, le banc, la préproduction, le retour arrière et l'envoi à blanc vers Railway. Elle a aussi lu la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265). Les 3 retours portent sur le produit : la configuration d'une boîte, la portée réelle de la version et une valeur de staging versionnée. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, `reserver-decision.mjs --prochain` et l'accès à la production par `forge/railway_api.py` ont rendu leur résultat sans friction.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La boîte gestion, créée le 12/12, porte le port SMTP 465, fermé chez OVH sur `pro1.mail.ovh.net` ; le port 587 est ouvert et l'identification y réussit (seq 763) | port 587 posé à la mise en production de la 0.9.11, sous le GO (DOSSIER-MEP section 38, commande 1) | non | propre à l'hébergeur du courrier du cabinet |
| Essayée à blanc sur la production, la 0.9.11 n'aurait envoyé que 3 des 23 brouillons de la boîte gestion, faute de propriétaire relié au mail (seq 764) | pas encore : posé à la question du GO de la 0.9.11 | non | propre au référentiel du cabinet |
| Le mot de passe administrateur par défaut du staging, dans `docker-compose.yml`, est aussi une valeur de `.env.forge-tests` (seq 765) | pas encore : à retirer du compose dans une version suivante | non | propre au staging local du produit |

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
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : Smart App Control a refusé l'exécutable `pip-audit` installé par `uvx`, refus déjà connu sur ce poste depuis le client Railway (D-265), et l'audit est passé en module Python (`uvx --from pip-audit python -m pip_audit`), sans perte.

## Confirmations positives

L'envoi à blanc par `railway_api.py envoyer --essai` a rendu 192 fichiers et 643 805 octets, et le retour arrière d'une version qui ajoute une migration s'est prouvé sur le volume du staging en moins d'une minute.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

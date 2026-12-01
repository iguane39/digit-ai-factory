# Retours forges — Produit-12 — 20261130a

> Annoté à la réception (pilot, 01/12/2026) : les noms de 2 correspondants des clients du produit, en titre de 4 documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B » ; le dépôt du pilot est public.

- **Contexte** : hors run — relevé de la boucle des brouillons demandé par le porteur le 30/11/2026 à 08:13, synthèse et rapport détaillé HTML
- **Références ledger** : `forge\ledger.jsonl` seq 569 à 574 (D-252 réservée seq 569 ; retours destinataire produit seq 570 à 573 ; verdict seq 574)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-11-30

---

Le relevé a lu la production en lecture seule et relu 6 brouillons. Il trouve un défaut de rédaction nouveau, l'aveu d'ignorance écrit au client, et 3 récidives de défauts déjà consignés. Tous restent au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot : les oracles de la forge design et du pilot ont jugé la page et la synthèse sans friction relevée.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Les brouillons 246 et 247 écrivent au client que le cabinet « n'est pas en mesure » de répondre, et le 247 renvoie vers l'agence un propriétaire qui demande à être rappelé (seq 570) | pas encore : proposition P5, consigne de rédaction, corpus R-23, décision D-252 | non | propre à la consigne de rédaction du produit |
| Le brouillon 243 confirme un rendez-vous à la place de la gestionnaire, quatrième cas de la classe (seq 571) | pas encore : proposition P1, décision D-251 | non | propre à la consigne de rédaction du produit |
| Le brouillon 246 répond à un mail adressé à un collègue du cabinet, deuxième cas après 238 (seq 572) | pas encore : proposition P3, décision D-251 | non | propre à la règle de dépôt du produit |
| Le job des issues classe encore le brouillon 245 « déjà répondu » sur un envoi antérieur au mail, défaut du retour seq 503 non corrigé en 0.9.5 (seq 573) | pas encore : proposition P6, décision D-252 | non | propre au job des issues du produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot. La page HTML part du socle `digit-ai-page-html` et a passé `run-oracles-design --rendu` après 2 passes de correction, sans défaut du socle en cause.

## Documents mûrs

Le rapport HTML de la boucle en est à sa première version. Les 4 documents mûrs déjà déclarés au lot 20261127e gardent leur verdict.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

La lecture distante par `releve.py` a rendu le relevé en code 0 sans intervention, fenêtre reprise à la fin du relevé du 27/11. La critique d'implémentation a trouvé dans la première version de la page des badges d'état indiscernables (V16) et une légende de tableau écrasée à 390 px (L2), que la relecture du code ne montrait pas.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

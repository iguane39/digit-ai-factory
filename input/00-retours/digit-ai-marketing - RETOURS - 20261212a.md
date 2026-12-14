# Retours forges — digit-ai-marketing — 20261212a

- **Contexte** : revue L99 du prompt qui fera construire la diapositive de vente d'une offre d'experts IT, Data et IA à temps partagé, puis challenge du prompt par le Trio (Claude, Codex, Gemini), le 12/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 1435 (entrée `type: retour`).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 12/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 20 défauts retenus sur 22 relevés par le Trio, tous dans le prompt écrit par la session ; 0 défaut de forge. Ce lot remonte 0 retour aux forges et garde 1 remarque au produit.

---

## Remarques restées au produit

| id | Remarque | Pourquoi elle reste au produit | Généralisable |
|---|---|---|---|
| RM-6 | Le prompt réécrit par la session posait 6 questions de cadrage à un outil qui en accepte 4, citait `oracle-claims` et la critique d'implémentation HTML pour un PowerPoint, et doublait l'assainissement des polices que `exporter-pptx.mjs` fait déjà. Le Trio l'a relevé ; la version f du prompt corrige les 20 défauts retenus. (ledger seq 1435) | Les skills nomment déjà la bonne voie : `critique-le-design` renvoie un PPTX à `oracle-document-imprime`, `oracle-claims` dit les extensions qu'il lit, `digit-ai-pptx` documente son exporteur. L'erreur est une lecture de la session. | généralisable : non |

## Rattachement

Aucun retour envoyé aux forges sur ce lot : aucune commande de rattachement à jouer.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le challenge du Trio a noté la version d du prompt à 72, 49 et 58 sur 100, quand la revue L99 la projetait à 85 : la relecture par deux modèles tiers a mesuré l'écart que TF-1831 annonce pour un score projeté.
- Les 28 extraits cités par Codex et Gemini ont tous été retrouvés dans le prompt par le contrôle des extraits du lanceur.

## Ordre recommandé

Aucun retour à ordonner sur ce lot.

## La règle qui aurait évité le retour

Un prompt qui prescrit un outil ou un oracle se relit contre la documentation de cet outil : ses limites (nombre de questions, extensions lues) se citent dans le prompt.

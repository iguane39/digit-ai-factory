# Retours forges — Produit-79 — 20261130b

- **Contexte** : autre — page HTML des publications de la semaine du 07/12/2026 (stratégie de l'hiver), du 28 au 30/11/2026, hors run
- **Références ledger** : `forge\ledger.jsonl` seq 1308 (entrées `type: retour`)
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : remis le 30/11/2026

---

Convention de gravité : bloquant, majeur, mineur.

Aucun retour vers une forge sur ce lot : le retour de ce lot vise le produit et y sont traités.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| L'entrée `lot_remis` 1306 a été écrite dans la même commande qu'un `oracle-lot` en FAIL : le ledger disait le lot 20261130a remis et PASS alors que la copie au sas avait été refusée (seq 1308) | entrée rectifiée (seq 1307), lot corrigé, jugé seul PASS, puis remis | non | la leçon L-007 couvre déjà ce cas, et le hook l'a rappelée avant la commande suivante |

## Retours sur les documents produits

Aucun document produit depuis un gabarit du catalogue sur ce lot.

## Documents mûrs

Trois documents mûrs, aux mêmes verdicts que les lots 20261127a et 20261127b :

- « Guide - E-mail de la veille d'arrivée », 9 versions datées. Verdict : reste au produit, parce qu'il décrit un modèle d'e-mail de la plateforme de réservation propre à ce produit.
- « Guide - E-mails Beds24 en HTML », 7 versions datées. Verdict : reste au produit, pour la même raison.
- « Dashboard - Acquisition et réservations », 5 versions datées. Verdict : reste au produit, parce qu'il instancie une famille proposée qui n'existe pas encore au catalogue.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot. La lecture anonyme des publications Facebook rend un code 400 même sur une publication publique (ledger seq 1301) : c'est une limite de lecture automatisée, pas une stratégie heurtée.

## Confirmations positives

- Les oracles de design ont refusé 5 défauts que `check_html` et `render_page` laissaient passer : filet latéral, couleur en dur, espacements hors échelle, images sans provenance, jeton absent du thème sombre.
- Le lanceur complet de `quality-oracles` a demandé la phrase d'intention de la page, absente après tous les autres verts.

## Ordre recommandé

Aucun retour vers une forge à ordonner.

## La règle qui aurait évité le retour

- Première remarque : aucune règle à créer ; le contrôle de la publication contre l'agenda du jour, prévu par la préparation, l'a trouvée.
- Seconde remarque : la leçon L-001 et le hook de suppression existent déjà.

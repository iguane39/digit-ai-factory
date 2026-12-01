# Retours forges — Produit-79 — 20261130a

- **Contexte** : autre — page HTML des publications de la semaine du 07/12/2026 (stratégie de l'hiver), du 28 au 30/11/2026, hors run
- **Références ledger** : `forge\ledger.jsonl` seq 1302, 1305 (entrées `type: retour`)
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : remis le 30/11/2026

---

Convention de gravité : bloquant, majeur, mineur.

Aucun retour vers une forge sur ce lot : les deux retours du tour visent le produit et y sont traités.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| `trier_agenda.py`, règle R1 : tout titre contenant « marché » était écarté, dont le marché de Noël de Ducey (18 au 20/12) que cite la publication 203 du calendrier adopté. La préparation du jeudi, qui ne prend que les sorties retenues, l'aurait retiré (seq 1302) | R1 retient un marché de Noël tenu 3 jours au moins ; relevé du 28/11 : 256 retenus avant, 261 après, les marchés de Noël d'un jour restent écartés ; commit 83de500 | non | règle de tri propre à l'agenda de ce produit |
| 2 commandes refusées par le hook de suppression à cible variable, et 2 heredocs amputés de leurs antislashs (seq 1305) | suppressions refaites par Python, corrections refaites par l'outil d'édition ; aucun fichier abîmé | non | le hook et la leçon L-001 couvrent déjà ces deux cas : ils ont joué leur rôle |

## Retours sur les documents produits

Aucun document produit depuis un gabarit du catalogue sur ce lot. La page de la semaine est écrite sur le socle `digit-ai-page-html` ; `check_html`, `render_page` aux 7 largeurs, `run-oracles-design` et `run-oracles` sont PASS le 30/11 à 08h16.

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

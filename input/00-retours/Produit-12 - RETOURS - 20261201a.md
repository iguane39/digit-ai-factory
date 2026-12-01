# Retours forges — Produit-12 — 20261201a

> Annoté à la réception (pilot, 01/12/2026) : les noms de 2 correspondants des clients du produit, en titre de 4 documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B » ; le dépôt du pilot est public.

- **Contexte** : hors run — relevé hors cycle de la boucle d'amélioration des brouillons, le 01/12/2026 à 10:20, sur demande du porteur (« Fournis une Synthèse des brouillons d'emails »)
- **Références ledger** : `forge\ledger.jsonl` seq 613 à 617 (D-259 réservée seq 613 ; retours destinataire produit seq 614 et 615, pilot seq 616 ; verdict seq 617)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-01

---

Le relevé a lu la production en lecture seule et relu 9 brouillons de la 0.9.6. Il trouve 2 défauts nouveaux du produit, gardés au produit. Un seul retour va au pilot : l'outil d'allocation des indices ne répond pas à `--help`.

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-63 | mineur | générique | Le 01/12/2026, `node scripts/allouer-indice.mjs --help` rend « option inconnue ou sans valeur : --help », code 2. L'usage complet (`--dossier`, `--prefixe`, `--jour`, `--extension`, `--reserver`, `--aussi`) n'existe qu'en commentaire, ligne 255 du fichier. Il a fallu 3 lectures du source pour retrouver la forme de la commande. Preuve : sortie rejouée à 10:28 heure de Paris, ledger seq 616 | `--help` et `-h` impriment le bloc d'usage de la ligne 255 et sortent en 0 ; une option inconnue rappelle cet usage |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La titulaire de la boîte et le dirigeant du cabinet écrivent depuis leurs adresses personnelles ; la garde R6 ne les reconnaît pas et rédige un brouillon de correspondant (261, 265 ; 7 mails de trois adresses du 25/11 au 01/12) (seq 614) | pas encore : proposition P13, garde déterministe de R6 par le nom affiché, corpus R-31, décision D-259 | non | propre à la garde R6 du produit |
| Une adresse sans nom affiché donne une salutation tirée de sa partie locale, un nom collé à une initiale (264) (seq 615) | pas encore : proposition P14, garde de la salutation, corpus R-32, décision D-259 | non | propre à la garde de salutation du produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 4 documents mûrs déjà déclarés au lot 20261127e gardent leur verdict.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Le relevé a lu la production en code 0, fenêtre reprise à la fin du cycle du 30/11 à 15:35. Trois corrections récentes du produit se voient pour la première fois en production : E-146 écarte un mail adressé d'abord à un collègue, E-142 garde un brouillon d'un autre correspondant du fil, E-150 fait citer le décret sur les réparations locatives. `oracle-ecriture` a trouvé 2 nombres écrits en lettres dans la synthèse.

## Ordre recommandé

RS-63 seul, sans dépendance.

## La règle qui aurait évité le retour

Tout outil en ligne de commande du pilot répond à `--help` par son usage, en code 0.

Classe proposée au pilot : `outil-sans-aide-en-ligne-de-commande` (famille `contrat-interface-forge`), un outil du pilot n'imprime pas son usage sur `--help`.

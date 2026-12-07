# Retours forges — Produit-12 — 20261207a

- **Contexte** : hors run — cycle planifié de la boucle des brouillons du 07/12/2026, première mesure de la 0.9.8
- **Références ledger** : `forge\ledger.jsonl` seq 704 à 711 (décision D-271 seq 704 ; retours destinataire produit seq 705 à 709 ; verdict du cycle seq 710 ; retour destinataire pilot seq 711)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-07

---

Le relevé a lu la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265), code 0. Les 5 constats sur les brouillons restent au produit. Un retour va au pilot : la réservation d'une décision a duré 360 secondes, contre 1 à 10 annoncées.

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-68 | mineur | générique | `scripts/reserver-decision.mjs`, joué le 07/12/2026 depuis la racine du produit, annonce « durée attendue : 1 à 10 s (jusqu'à 20 s de plus si le distant ne répond pas, 40 s si une autre session tient le verrou) ». Un premier appel `--prochain`, en lecture seule, reste bloqué après « origine : retard de l'arbre et ledger de origin/main (git rev-list, git show) » ; il est arrêté à 120 s par le délai de la commande, sans rien inscrire. La réservation de D-271 rend PASS à +359,7 s, fetch fait, retard 0 (ledger seq 704). Le même jour, `git status` du produit dépasse 60 s, et une quarantaine de processus node d'autres sessions tournent sur le poste : la cause de la lenteur de git n'est pas isolée. Les réservations du 05/12 prenaient 21 à 42 s (lot 20261205c). | borner chaque appel git de l'étape origine comme le fetch l'est à 20 s, retomber sur le ledger local en le disant, et afficher la durée réelle d'une étape qui dépasse sa borne |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Un brouillon que la gestionnaire relaie elle-même à un collègue, depuis le dossier des brouillons, est compté introuvable par le relevé (287, 298, 310, seq 705) | pas encore : P28, décision D-271, dans `releve.py`, l'outil de la boucle | non | propre à la mesure de la boucle du produit |
| Le brouillon affirme la forme juridique du propriétaire, que ni le mail ni le dossier ne donnent (310, seq 706) | surveillé ; corpus R-45 | non | propre à la consigne de rédaction du produit |
| La rédaction ignore un échange récent avec le même correspondant hors du fil (310, seq 707) | surveillé, sans cas : le corpus passe un fil vide | non | propre au contexte de rédaction du produit |
| La nature d'une pièce au nom technique est inventée, « photo » (312, seq 708) | surveillé ; corpus R-46, à rejouer sur la 0.9.9 | non | propre à la consigne E-151 et E-168 du produit |
| Un nom de fichier recopié revient sur la 0.9.8 (309, seq 709) | la 0.9.9 le corrige (E-168), mise en production en attente de D-270 | non | propre à la consigne de rédaction du produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres (client particulier) | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres (client société) | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees (client particulier) | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees (client société) | 5 | reste au produit, pour la même raison |
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit : sa forme appartient déjà à la forge |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : le relevé est passé par l'API de Railway, sans le client que Smart App Control refuse.

## Confirmations positives

Le relevé planifié du lundi 07/12 a lu la base et la boîte de production en moins d'une minute, code 0, par la voie de RS-66. `oracle-ecriture` a jugé la synthèse du cycle en un seul aller-retour, sur une valeur écrite en lettres (EC-9).

## Ordre recommandé

Un seul retour aux forges : RS-68.

## La règle qui aurait évité le retour

Toute étape qui attend un processus externe porte sa propre borne, et l'outil annonce la durée qu'il mesure, pas seulement celle qu'il prévoit.

Classe retenue : `documentation-d-outil-differente-de-sa-sortie`.

> Annoté à la réception (R-49, 07/12/2026) : 2 noms de clients réels cités dans des titres de documents remplacés par leur rôle, « (client particulier) » et « (client société) », avant enregistrement au pilot public (TF-1357).

# Retours forges — Produit-12 — 20261218j

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : run Produit-12-20260906a — mémentos des dossiers, version 3 (0.10.0), après la demande du porteur du 18/12/2026 d'une version en PDF, établie d'après les brouillons incomplets et refaite chaque mois
- **Références ledger** : `forge\ledger.jsonl` seq 900 et 901 (2 retours, destinataire produit), seq 904 (D-316 retirée au profit de D-317), seq 905 (verdict de développement)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-18

---

Le porteur demande une nouvelle version des mémentos, en PDF, établie d'après les brouillons, puis refaite chaque mois avec un bilan. L'étude classe les 104 brouillons « Réponse incomplète » de la production : 35 manquaient d'un fait du dossier, dont 30 que la version 2.6 ne lisait pas. La version 0.10.0 est codée et testée, commit `9ed1747`. L'essai en lecture seule sur la production a trouvé un défaut : 20 baux sur 40 sont chiffrés en AES et illisibles faute de la bibliothèque `cryptography`. Les 2 retours portent sur le produit. Aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la réservation des décisions et la porte de la cascade ont rendu leur résultat sans friction imputable à une forge. La réservation a accepté un libellé au nombre faux (2 150 mémentos au lieu de 4 305) : le contrôle porte sur l'écriture des nombres, pas sur leur justesse, et la décision a été retirée par le produit.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Mémentos à refaire en version 3, en PDF, chaque mois avec bilan et propositions (seq 900) | version 0.10.0, E-200 à E-206, commit `9ed1747` ; mise en production en attente de D-317 | non | reste au produit, parce que les rubriques décrivent les dossiers de ce cabinet |
| PDF chiffrés en AES illisibles en production, baux comme pièces jointes reçues (seq 901) | `cryptography` ajoutée aux dépendances de la 0.10.0 | oui, au fond : une lecture de PDF se mesure sur les fichiers de production, pas sur la copie du poste où la bibliothèque est déjà là | reste au produit, parce que la dépendance manque dans ce seul produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |
| Dashboard tests | 7 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou neuf heurté. GFP-005, la stratégie de contrôle d'application de Windows qui refuse des DLL compilées sur le poste, a été vérifié d'avance pour la bibliothèque qui écrit les PDF : `fpdf2` et sa dépendance `Pillow` se chargent sur le poste (essai du 18/12/2026, PDF écrit puis relu par `pypdf`). Les tests se lancent par `uv run python -m pytest`, l'exécutable `pytest` restant refusé.

## Confirmations positives

La lecture distante de la production a permis d'essayer le lecteur des mémentos avant tout déploiement : le module, envoyé par l'entrée standard, a lu 40 baux réels sans rien écrire. Le défaut du chiffrement AES a été vu là, et non après la mise en production.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

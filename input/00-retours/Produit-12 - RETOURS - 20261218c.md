# Retours forges — Produit-12 — 20261218c

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : run Produit-12-20260906a — 2 captures du porteur du 18/12/2026 sur la boîte gestion : un appel de fonds Citya (« IMME 6275 COPRO 0004 ») et un classement sans suite de permis de louer de la Métropole européenne de Lille ; demande d'utiliser l'objet et les pièces jointes pour relier, acheminer, rédiger et ranger
- **Références ledger** : `forge\ledger.jsonl` seq 825, 826 et 827 (3 retours, destinataire produit)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-18

---

Les deux mails montrent le même manque : la plateforme garde les octets de chaque pièce jointe de la relève jusqu'au rangement, mais n'en lit jamais le texte. Sur l'appel de fonds Citya, ce manque a fait ranger 4 pièces d'un copropriétaire dans le dossier d'un autre propriétaire, parce que les mots « APPEL DE FONDS » de l'objet désignaient un dossier du Dropbox lu comme un locataire. Lus en session, les 7 PDF de ces mails désignent chacun leur propriétaire et leur logement. Les trois retours portent sur le produit ; la façon de les traiter est posée au porteur par D-296. Aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la réservation de décision et la lecture de la production par `forge/railway_api.py` ont rendu leur résultat sans friction imputable à une forge.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Pièces d'un appel de fonds rangées chez le pseudo-locataire « 0000-00-APPEL DE FONDS » d'un autre propriétaire : 13 pièces dans ce dossier, 56 sous un dossier « 0000-00 » (seq 825) | pas encore : D-296 posée, correction prévue par l'exclusion des fiches « 0000-00 » déjà appliquée à l'acheminement en 0.9.14 | oui, au fond : une exclusion posée sur un chemin de rapprochement vaut pour tous les chemins qui lisent le même référentiel | reste au produit, parce que le référentiel lu du Dropbox est propre à ce cabinet |
| Pièces jointes jamais lues : 714 PDF reçus, 1 252 pièces sur 1 423 au `_A_TRIER` racine (seq 826) | pas encore : lecture du texte des PDF à la relève proposée sous D-296 | oui : une information présente dans la pièce et jamais lue est un trou de complétude que toute chaîne de traitement de courrier peut avoir | reste au produit, parce que la lecture sert ses propres rapprochements |
| Références du syndic dans l'objet (« IMME 6275 COPRO 0004 ») absentes du référentiel (seq 827) | pas encore : apprentissage de la référence après identification par la pièce, sous D-296 | non | propre aux syndics correspondants du cabinet |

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

Aucun garde-fou de plateforme relevé sur ce lot : la production et son Dropbox ont été lus par l'API de Railway, en lecture seule.

## Confirmations positives

La lecture des pièces en texte natif (pypdf) a suffi sur les 7 PDF : aucun n'était un scan sans texte. Le diagnostic a donc pu montrer, pièce par pièce, ce que la plateforme aurait trouvé si elle les avait lues.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.

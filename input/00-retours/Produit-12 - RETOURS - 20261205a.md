# Retours forges — Produit-12 — 20261205a

- **Contexte** : hors run — mise en production de la 0.9.8 sur « 264a » du porteur (05/12/2026), avec le client Railway du poste bloqué par Smart App Control
- **Références ledger** : `forge\ledger.jsonl` seq 671 à 673 (réponse D-264 seq 671 ; verdict de mise en production seq 672 ; retour destinataire pilot seq 673)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-05
- **Annotation à la réception (pilot, 05/12/2026)** : 2 noms de tiers réels, titres de documents d'exemple du produit, remplacés par leur rôle avant l'accueil (TF-1357).

---

La 0.9.8 est en production depuis 13:47, contrôle 12/13, le treizième étant sans objet un samedi sans mail. L'envoi a demandé six essais : un retour va au pilot sur la façon de déployer depuis un conteneur quand le client Railway du poste est bloqué.

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-65 | majeur | générique | Depuis le 04/12/2026, Smart App Control refuse `railway.exe` sur le poste (ledger seq 668). Le client officiel en conteneur (`ghcr.io/railwayapp/cli`) se connecte, mais `railway up` d'un dossier Windows monté dans le conteneur rend 5 builds sur 5 en échec : « header key exclude-patterns contains value with non-printable ASCII characters ». Les fichiers d'exclusion étaient purement ASCII, et l'échec tient avec les clients 5.77.2 et 5.68.0. Le même arbre, copié dans le système de fichiers du conteneur, se déploie du premier coup (déploiement `ab5aa60c`). La session OAuth montée en lecture seule ne se rafraîchit pas et l'envoi rend 401. Preuve : ledger seq 672 et 673, fil de la communauté Railway sur le même échec | le pilot publie une commande de déploiement Railway en conteneur : session copiée dans un volume Docker inscriptible, arbre du build copié dans `/work` avant `railway up`, jamais monté tel quel |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le contrôle après mise en production compte les appels Claude du jour : un samedi sans mail, il rend FAIL sans défaut (seq 672) | pas encore : à relire au premier mail classé | non | propre au script de contrôle du produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres d'un client particulier | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres d'une société cliente | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees d'un client particulier | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees d'une société cliente | 5 | reste au produit, pour la même raison |
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit : sa forme appartient déjà à la forge |

## Garde-fou de plateforme relevé

Nouveau garde-fou, voisin de GFP-005 par son mécanisme mais distinct par son effet :

- **plateforme** : windows-poste ;
- **mécanisme** : Smart App Control (`SmartAppControlState = On`, politique `VerifiedAndReputablePolicyState = 1`) ;
- **effet** : process bloquant, l'exécutable ne démarre pas, code 1 sans message, événement 3033 au journal CodeIntegrity ;
- **portée** : tout produit du poste qui déploie ou lit Railway par son client en ligne de commande ;
- **vise** : les exécutables sous le niveau de signature exigé ;
- **refuse** : `railway.exe` 5.68.0 installé par npm (`@railway/cli`) ;
- **heurté** : le 04/12/2026 à 15:01 par le cycle de la boucle (seq 668), puis le 05/12/2026 par cette mise en production.

## Confirmations positives

La route à porte du 03/12 a tenu deux jours : l'image envoyée le 05/12 est celle du commit jugé, et le service n'a jamais quitté la 0.9.7 pendant les cinq échecs de build.

## Ordre recommandé

RS-65 seul, sans dépendance.

## La règle qui aurait évité le retour

Un déploiement depuis un conteneur copie son arbre dans le conteneur avant l'envoi, et sa session d'authentification vit dans un volume inscriptible.

Classe retenue : `garde-fou-plateforme-decouvert-au-deploiement`.

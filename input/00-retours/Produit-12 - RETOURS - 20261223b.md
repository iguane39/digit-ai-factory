# Retours forges — Produit-12 — 20261223b

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : cycle planifié de la boucle des brouillons du 23/12/2026, première fenêtre de la version 0.11.0 du produit (hors run, lecture seule de la production)
- **Références ledger** : `forge\ledger.jsonl` seq 996, 997, 998, 999, 1000, 1001, 1002, 1003, 1004, 1005 (entrées `type: retour`) ; seq 1006 (`rectification_retour` du seq 1005)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-23

---

1 retour va au pilot et 9 restent au produit avec leur verdict. Les retours seq 963 à 966, 972 et 978, écrits par d'autres sessions du 22/12 et du 23/12, ne sont pas dans ce lot. Une `rectification_retour` vise le seq 1005 (seq 1006) : elle corrige le nombre de fichiers du produit, et ce lot reprend la valeur rectifiée.

## pilot (`digit-ai-factory`)

L'outil de réservation d'une décision dure 10 fois ce qu'il annonce, à une étape que la correction de TF-3151 n'a pas bornée.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-82 | mineur | générique | Le 23/12/2026 à 15:12, 3 appels enchaînés de `scripts/reserver-decision.mjs --question … --produit .` depuis la racine d'un produit. L'outil annonce « durée attendue : 1 à 10 s ». Sa trace horodatée montre l'étape « numérotation : ledger, registre commun, numéros déjà affichés (forge/ et output/) » durer 97,9 s au 1er appel (de +2,9 s à +100,8 s), 30,6 s au 2e et 8,0 s au 3e. Les étapes de l'origine, bornées par TF-3151, durent 2,6 s à 5,0 s. La commande a dépassé les 120 s de l'outil Bash et a fini en arrière-plan, code 0, D-325 à D-327 réservées. Le produit porte 48 302 fichiers sous `output/` (43 327) et `forge/` (4 975), comptés par `find` le même jour (ledger seq 1005, rectifié au seq 1006) | Borner la lecture des numéros déjà affichés : ne relire que les fichiers modifiés depuis la dernière réservation, ou tenir un index des numéros affichés ; à défaut, afficher la durée réelle de l'étape et le nombre de fichiers lus. Récidive voisine de TF-3151, sur une autre étape |

## Remarques restées au produit

Les 9 entrées, chacune avec son verdict. Aucune n'est corrigée dans ce cycle : le cycle prépare, le codage attend la réponse du porteur.

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Un mail de la boîte commune dont le brouillon est déposé chez un gestionnaire est rangé dans « Acheminés » sans que le gestionnaire reçoive le mail : 10 brouillons déposés depuis la 0.11.0, tous encore dans son dossier des brouillons (seq 996) | pas encore : décision D-325 posée au porteur | non | règle d'acheminement propre au produit ; le fait de fond, une correction qui retire un filet humain, est repris aux confirmations positives |
| Le brouillon annonce une transmission que rien ne montre, malgré la consigne E-231 : 525, 531 et 534 sur 28 brouillons de la 0.11.0 (seq 997) | pas encore : P66, décision D-326 | non | consigne de rédaction du produit ; même fait de fond que le seq 960, déjà remonté par le lot 20261222b |
| Le brouillon confirme par écrit des frais à la charge d'un propriétaire (527) ou refuse une démarche par une règle que le cabinet n'a pas écrite (523) (seq 998) | pas encore : P67, décision D-326 | non | règles de rédaction du cabinet |
| La salutation prend le nom d'une agence pour un nom de famille (515) (seq 999) | pas encore : P68, décision D-326 | non | garde de salutation du produit |
| Une même correspondante est saluée par son prénom dans 2 brouillons et par « Madame » dans 2 autres (520, 521 contre 528, 540) (seq 1000) | pas encore : P69, décision D-326 | non | registre de rédaction du produit |
| Une pièce annoncée et absente est dite reçue et classée (529) ; le second envoi, 3 minutes après, reçoit un second brouillon (530) (seq 1001) | pas encore : P70, décision D-326 | non | règle de dépôt du produit |
| Les factures sans question reçoivent un accusé que personne n'envoie : 16 supprimés et 3 utilisés sur 25 tranchés depuis le 27/11 (seq 1002) | pas encore : P71, décision D-327 sur la règle R4 du cabinet | non | règle du cabinet, décision du porteur |
| Le sort d'un brouillon envoyé est perdu quand la boîte est vidée entre 2 passages du job des issues, réglé sur 24 heures ; le relevé affiche 0,038 pour 0,059 corrigé (seq 1003) | corrigé à la main dans `journaux/mesures-cycle-20261223.py` ; réglage et outil : P73, décision D-326 | non | outil de mesure de la boucle du produit |
| Classes surveillées et corrections de la 0.11.0 relues : P56, P40, P41, P55 et P59 tiennent ; P37, P45, un contresens et un identifiant interne reviennent ; 6 replis de Claude (seq 1004) | aucune correction nouvelle : P36 et P37 (D-274 a) restent à coder | non | suivi du produit |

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
| Dashboard tests | 16 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Rattachement

Registre interrogé le 23/12/2026, sur le registre TODO.jsonl du pilot. Chaque ligne donne la commande jouée, sans borne, puis son compte.

- `grep -c "reserver-decision" todo/TODO.jsonl` → 40 ligne(s) trouvée(s) : parmi elles TF-3151 (« reserver-decision.mjs dure 360 s contre 1 à 10 s annoncées, bloqué à l'étape git de l'origine », corrigé) et TF-3162 (appel git sans délai, corrigé), voisins de RS-82 ; je n'ai pas relu les 40 lignes une à une
- `grep -c "TF-3151" todo/TODO.jsonl` → 4 ligne(s) trouvée(s) : candidat du 07/12/2026, décidé, corrigé ; la correction borne l'étape de l'origine
- `grep -c "numéros déjà affichés" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) : l'étape de numérotation n'a pas de sujet au registre

Items recoupés : aucun à l'identique ; RS-82 est une récidive de la classe de TF-3151 sur une autre étape du même outil.

## Confirmations positives

La trace horodatée de `reserver-decision.mjs`, née de TF-3151, a désigné l'étape lente sans enquête : chaque ligne porte son délai. Le hook de renommage et la règle « un cycle ne modifie pas le produit » ont tenu : aucune écriture en production, 4 lectures seules.

Une correction retenue au cycle précédent a retiré un filet humain sans le remplacer : le rangement du mail reçu (P55) arrête les relais en double, et le relais à la main était aussi ce qui portait le mail jusqu'au gestionnaire. Le fait reste au produit (seq 996) ; il vaut pour toute correction qui supprime un geste manuel.

## Ordre recommandé

1. RS-82 : borner l'étape de numérotation de `reserver-decision.mjs` ; court, et l'outil sert à chaque décision de chaque produit.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RS-82 : TF-3151 a fait écrire « durée attendue : 1 à 10 s » et borner l'étape de l'origine. L'étape de numérotation relit `forge/` et `output/` sans borne : la promesse de durée ne tient pas sur un produit de 48 302 fichiers. La classe du sidecar est `documentation-d-outil-differente-de-sa-sortie`, celle de TF-3151.

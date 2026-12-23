# Retours forges — Produit-12 — 20261222a

> **Annoté à la réception le 23/12/2026** : avant l'enregistrement de ce lot, les noms et les adresses de tiers du cabinet (un particulier, des sociétés, des propriétaires) sont remplacés par leur rôle entre crochets, selon la règle des noms de personnes de l'accueil. Le début générique de raison sociale laissé dans l'exemple de la règle 2.5 n'est pas un nom. L'original reste chez le produit.

- **Contexte** : hors run — rattrapage du 22/12/2026 (action A3 du porteur) : compilation des 38 retours du ledger qu'aucun lot ne citait, plus le seq 930 du jour. Les entrées datent du 05/08 au 08/11/2026, sauf le seq 930
- **Références ledger** : `forge\ledger.jsonl` seq 32, 35, 37, 50, 54, 68, 70, 72, 73, 75, 148, 154, 155, 163, 165, 167, 168, 170, 174, 322, 323, 324, 347, 355, 357, 362 à 367, 370, 380, 384, 385, 393, 397, 398, 930 (entrées `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-22

---

Ce lot clôt la dette de compilation du produit : 39 entrées du ledger, dont 12 vont au pilot ou à une forge, 7 sont déjà passées par un lot remis et 20 restent au produit avec leur verdict. `retoursSansLot` (`oracles/lib-retours-produit.mjs` du pilot), rejoué le 22/12/2026 sur `forge\ledger.jsonl`, en comptait 38. Le seq 930, consigné le même jour, passe sous le seuil de 24 heures de cette lecture et entre ici de lui-même ; c'est le seul retour postérieur au seq 927. `forge/hors-run.jsonl` n'existe pas. Aucune `rectification_retour` ni aucune `rectification` ne vise l'un de ces 39 seq : 0 rectification à appliquer.

Le numéro d'un retour du ledger n'est pas toujours celui du lot. Les seq 72 et 73 portent « RT-20 » et « RT-21 » au ledger, et le lot 20260831a a donné ces numéros à d'autres retours : ils deviennent ici RT-23 et RT-24. Le seq 75 garde son RT-22.

## forge-tests (`digit-ai-forge-tests`)

4 retours sur les rapports et les bancs de la forge : un 100 % silencieux, des rapports incomparables, un tableau de bord illisible et un banc qui ne ressemble pas à la cible.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-22 | majeur | générique | Quand l'authentification du pan qualif échoue sans bruit, toutes les routes protégées redirigent vers la mire et le pan affiche 100 % sur un périmètre réduit à l'écran de connexion : 11 routes à exactement 3 affordances, celles de la mire, sans que le rapport le déclare. Découvert à la lecture chapitrée du tableau de bord lisible, le 08/08/2026 (ledger seq 75). Voisin de TF-1747 (énumération incomplète du pan api), autre cause | Un échec d'authentification fait échouer le pan, ou le rapport déclare le périmètre réduit : jamais un 100 % silencieux. Règle qui aurait évité le retour : le plancher `enumeration-incomplete` du pan api, à étendre au pan qualif |
| RT-23 | majeur | générique | Les rapports et livrables de la forge (tableau de bord, cahiers) sont datés mais ne portent ni la version applicative du produit audité ni l'empreinte de l'arbre mesuré. L'étiquette v0.3.0 a recouvert 3 états : arbre pré-tranche porteur d'un mutant échappé, arbre final à 94-97, arbre déployé e460ae1. Les tableaux de bord sont incomparables entre eux. Relevé par le porteur le 08/08/2026 (ledger seq 72, noté RT-20 au ledger) | Le rapport embarque la version applicative lue du produit, le hash git de l'arbre (ou un hash agrégé des sources) et l'horodatage, repris en tête du tableau de bord et dans le sceau des cahiers |
| RT-24 | majeur | produit+générique | Les onglets du tableau de bord déroulent des identifiants techniques bruts (`endpoint:…`, `mutant:…`, `qualif:effet:…`). Demande du porteur le 08/08/2026 : chaque onglet en chapitres et sous-chapitres par bloc fonctionnel ou technique, chaque ligne nommée et détaillée pour un lecteur humain (ledger seq 73, noté RT-21 au ledger). Le produit a contourné par le générateur `dashboard_lisible`, post-traitement du rapport (cité au seq 75) | Une table de rattachement élément vers bloc (préfixe de route, module, table), fournie par le projet ou déduite, et un libellé humain par ligne avec l'identifiant technique en second. Règle qui aurait évité le retour : `check_html.py` L27 bis (définition des en-têtes de ligne), qui ne voit pas des identifiants techniques non définis |
| RT-25 | majeur | générique | 1 241 tests verts et la qualification 101/101 du 03/10/2026 n'ont vu ni le dépôt de brouillons perdu, ni le marquage en lu, ni les pièces jointes ignorées. Le fournisseur simulé et la boîte de recette ne portent pas la disposition des dossiers de la boîte réelle (pas de `Drafts`, envois sous `INBOX.Éléments envoyés`). Les défauts ont été mesurés le 31/10/2026 (ledger seq 370, défauts 362 à 366, corrigés par le commit a8cec56) | Avant un feu vert sur un connecteur, lire par `LIST` les dossiers de chaque boîte cible et jouer le dépôt sur cette disposition ; tout code de retour de serveur autre que `OK` reçoit son cas rouge |

## pilot (`digit-ai-factory`)

2 retours : un contrôle d'ouverture qui accuse un lot conforme, et un remède de garde-fou qui n'est pas neutre.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-72 | majeur | générique | `oracle-boite-entree` B1 juge « jamais ingéré » un sidecar dont le lot a été ingéré séance tenante par `todo/ingerer-lot.mjs` (lot 58d45fb588d7) : l'anonymisation du nom du produit à l'ingestion rompt le rapprochement entre le fichier de la boîte d'entrée et le registre. Le run du produit s'ouvre alors en mode dégradé pour un défaut qui n'en est pas. Preuve : ouverture du run 20260906a (ledger seq 149 à 151, retour seq 154 du 06/09/2026) ; sidecar du lot 20260906a, au chemin que le ledger cite sous `input/00-retours/` | B1 rapproche par l'empreinte du lot (id du lot ou hash du sidecar), non par le nom du fichier ; ou l'ingestion écrit dans le sidecar l'id du lot attribué. Voisin de TF-1213 (sidecar ingéré réécrit sans nouvelle empreinte), autre mécanisme |
| RS-73 | majeur | générique | Le remède éprouvé de GFP-006, quitter le client Dropbox, n'est pas neutre. 5 433 fichiers de l'ancienne arborescence de [dossier client A] / [société B] sont réapparus après la resynchronisation (86 847 fichiers au lieu de 81 414). 5 432 ont un double identique par SHA-1 dans l'arborescence rangée ou mise de côté, 1 n'en a pas (`202211~1.pdf`), et les journaux de l'application n'ont pas bougé. Le ledger relie la réapparition à l'arrêt forcé du client pendant sa synchronisation, sans l'avoir isolée par une mesure (retour seq 347, 18/10/2026) | Compléter GFP-006 : suspendre la synchronisation plutôt que quitter le client de force, et comparer le compte de fichiers avant et après la resynchronisation. Voisin de TF-1880, le retour du lot 20261018a dont GFP-006 est issu |

## digit-ai-page-html (skill `digit-ai-page-html`)

6 retours du 13 et 14/09/2026, nés de la page « avant / après » d'un propriétaire. 3 recoupent des items que le pilot a reçus plus tard d'un autre produit (voir « Rattachement ») ; ils arrivent ici avec leur date d'origine.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-74 | mineur | produit+générique | Le boilerplate pose `.contenu { color: var(--muted, #475569) }`, `.termes` et `.termes dfn` avec des replis hexadécimaux ; `oracle-tokens` de forge-design les refuse en T1 (3 écarts durs) sur une page bâtie strictement depuis le boilerplate. Preuve : premier passage `run-oracles-design` FAIL (T1 ×3), PASS après suppression des replis par `re.sub` (ledger seq 163, 13/09/2026). Recoupe TF-1123 | Retirer les replis hexadécimaux du boilerplate (les jetons `--muted` et `--ink` sont toujours posés en `:root`), ou faire exempter ces trois sélecteurs par `oracle-tokens` au titre des blocs du socle |
| RS-75 | majeur | produit+générique | `find-in-page.js` réécrit `container.innerHTML` à chaque frappe (`run()` repose le HTML « pristine » capturé à l'init). Sur un tableau porteur de `table-filters.js` et `table-detail.js`, une seule recherche détruit les gestionnaires : les chevrons de détail et les filtres de colonne cessent de répondre, l'état de tri et de filtre est perdu. `check_html`, forge-design et `render_page` rendent PASS ; un contrôle Playwright l'a trouvé (la fiche à déplier ne s'ouvrait pas). Corrigé côté page par un filtrage par attribut `data-recherche-cachee`, sans réécriture : chevron vivant après recherche (ledger seq 165, 13/09/2026). Recoupe TF-1340 | Surligner sans réécrire le DOM (retrait des `mark`, puis `normalize` des nœuds texte), ou documenter l'incompatibilité avec les composants de tableau |
| RS-76 | mineur | produit+générique | La règle L9 de `check_html.py` (« dépliant qui cache trop peu », seuil de 200 caractères) refuse chaque dossier d'une arborescence rendue en `<details>` imbriqués : 23 échecs bloquants sur la page avant/après, tous des dossiers de 1 à 7 fichiers. La seule sortie est `data-repli-ok` posé sur chaque `<details>`, l'attribut n'étant pas lu sur un ancêtre : 83 déclarations identiques. Preuve : `check_html.py` sur `output/06-dossiers-dropbox/Produit-12 - Exemple avant apres [particulier A] - 20260913a.html`, FAIL (23 × L9 + 1 × L3), puis PASS (ledger seq 167, 13/09/2026) | Reconnaître l'arbre (`details` dans un `details`, ou marqueur `data-arbo` sur le conteneur) sans appliquer le seuil de volume, ou lire `data-repli-ok` sur un ancêtre ; à défaut, un composant d'arborescence de fichiers au socle, qui ne plie aujourd'hui qu'un tableau (`table-arbre.js`) |
| RS-77 | majeur | produit+générique | `render_page.py` ne rend aucun verdict sur une page portant des `<details>` fermés remplis d'icônes SVG. La sonde V9 retient les SVG que `visible()` juge visibles et d'au moins 8 px ; le contenu d'un `<details>` fermé garde une boîte non nulle, mais Playwright le juge invisible et `element.screenshot` attend le délai entier de 30 s sur chaque icône. Mesure du 13/09/2026 : 944 icônes de 12 px dans des dossiers fermés, `is_visible` faux. L'oracle bloque plus de 150 s à une seule largeur, et 4 lancements ont été tués après 5 à 12 minutes sans une ligne de sortie. La version précédente de la page, sans `<details>`, passe en 2 s (ledger seq 168). Contournement côté page : `.arbo details:not([open]) > .arbo-liste { display: none }`. Voisin de TF-1192 (même sonde, autre cause) et de TF-2220 (`details` fermé jugé à la largeur de son résumé) | `visible()` écarte tout élément dont un ancêtre `<details>` est fermé (hors `<summary>`), ou la sonde n'appelle la capture que sur `element.is_visible()`, ou elle borne le temps total de V9 et déclare le reste au bloc `non_juge` au lieu de bloquer |
| RS-78 | mineur | produit+générique | Retour humain : les encarts de la synthèse d'un bien s'empilaient au lieu de se placer côte à côte. Cause : une grille d'encarts en colonnes CSS (`columns: 340px 3`), qui remplit une colonne avant la suivante ; deux encarts de hauteurs inégales finissaient dans la première. Aucun oracle ne le signalait, ni débordement ni chevauchement. Correction : `grid` avec `repeat(auto-fit, minmax(min(340px,100%),1fr))` ; mesure Playwright à 1920 px, 2 encarts sur une ligne (x 144 et 968, y 562) pour la synthèse du rez-de-chaussée, 4 par ligne pour le propriétaire ; `check_html` PASS 0 échec, forge-design PASS 7/7, `render_page` PASS aux 4 largeurs, 0 bloquant (ledger seq 170, 13/09/2026) | Interdire les colonnes CSS pour des encarts à lire côte à côte, et faire jouer à `render_page` un contrôle qui signale des encarts frères de même classe empilés alors qu'une grille les placerait sur une ligne |
| RS-79 | majeur | produit+générique | `render_page.py --matrice-etats`, état tout-déplié : n'ouvre que les éléments `details`, jamais les lignes dépliables du composant `table-detail` (`tr[data-detail]` et `button[aria-controls]`). Le contenu déplié d'une liste n'est donc jamais mesuré : sur la page 20260914a, 9 `details` portant 16 mails et 3 colonnes chacun passaient PASS sans avoir été rendus. Contourné en session par une copie aux `details` ouverts (`hidden` retiré, `aria-expanded` à `true`), rendue aux 6 largeurs, PASS 0 bloquant (ledger seq 174, 14/09/2026). Recoupe TF-1341 | L'état tout-déplié clique aussi chaque `button[aria-controls]` dont la cible porte `data-detail`, ou appelle `DigitAITableDetail.ouvrirTout` ; un état qui n'ouvre rien de ce qu'il nomme se déclare non joué |

## Retours déjà remontés par un lot remis

7 entrées du ledger consignent la compilation des premiers lots, écrite avant que les lots citent leurs seq. Elles n'ajoutent aucune candidature : chacune renvoie à un retour que le pilot a déjà reçu.

| Retour du ledger | Remonté dans | Preuve |
|---|---|---|
| seq 32 : le registre de quality-oracles déclenche l'entrée « CDC de cadrage » sur tout `.md` (RA-3) | lot 02, `RETOURS-FORGES-02.md` | ligne 62 du lot ; index des lots, ligne 02 : Remis |
| seq 35 : lot 02 complété (RT-6, RT-7, RD-4, RD-5, RV-3, RV-4, RC-3, RS-6, RS-7) | lot 02 | `INDEX-DES-LOTS.md`, ligne 02 : Remis |
| seq 37 : `_instructions()` de l'adaptateur de migrations découpe sur `;` avant de filtrer les commentaires (RT-8) | lot 02 | ligne 88 du lot 02 |
| seq 50 : demande « périmètres couverts au-delà des standards » et prompt de campagne `forge/PROMPT-AMELIORATION-FORGE-TESTS.md` (RT-12) | lot 03, `RETOURS-FORGES-03.md` | ligne 20 du lot 03 ; index, ligne 03 : Remis le 2026-08-08 |
| seq 54 : un fichier par remise, jamais ré-augmenté ; lot 03 créé | lot 03 | index, ligne 03 |
| seq 68 : mutant échappé laissé dans l'arbre par un `--reprendre` interrompu (RT-17) | lot 04, `RETOURS-FORGES-04.md` | ligne 13 du lot 04 ; index, ligne 04 : Remis le 2026-08-08 |
| seq 70 : prompt de remise `forge/PROMPT-REMISE-LOTS-03-04.md` | lots 03 et 04 | index, lignes 03 et 04 : Remis le 2026-08-08 |

## Remarques restées au produit

20 entrées, chacune avec son verdict de généralisation. Les corrections citées par un commit sont relues dans `git log` du produit le 22/12/2026 ; celles qui ne citent qu'une proposition du ledger sont dites telles, leur correction n'ayant pas été relue pour ce lot.

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Demande d'évolution du 06/09/2026 : base des propriétaires, biens et locataires, pages de saisie avec recherche, import de documents rangés selon la norme (seq 148) | brief delta `output/04-evolutions/Produit-12 - Brief delta Referentiel tiers et import documents - 20260906a.md`, puis run de version en deux tranches | non | demande de fonctionnalité du cabinet, sans défaut de forge |
| 3 défauts de la feuille `app.css` révélés par la maquette « Écrans Tiers » : en-tête qui recouvre la marque sous 768 px, grille à 2 colonnes qui déborde entre 768 et 1023 px, césure `anywhere` posée sur de la prose (seq 155) | la maquette les corrige dans sa propre feuille ; le produit les reprend à la tranche B (proposition du ledger) | non | propre à la feuille du produit ; `render_page.py` les avait vus aux 4 largeurs, l'oracle a tenu |
| `LongPathsEnabled` vaut 0 sur le poste : 4 066 fichiers dépassaient 259 caractères et un parcours sans préfixe en ignorait 1 974 (seq 322) | `inventaire.py` parcourt avec le préfixe de chemin long, `lecture.py` préfixe tout chemin de 250 caractères ou plus ; 6 437 chemins dépassent encore 259 caractères, à réduire dans la norme | non | le plafond de chemin est déjà une classe du pilot (`chemin-de-livrable-au-dela-du-plafond-de-la-plateforme`) ; ici il touche le parcours de fichiers du produit |
| La règle 2.5 « nom suivi d'une adresse » coupe « SCI DU [numéro] RUE [nom de rue] » en « SCI DU » et fusionne deux propriétaires ; « [nom de famille] [numéro] rue [nom de rue] [ville] » devient « [nom de famille] » ; racine vide pour [un autre nom de famille] (seq 323) | garde dans `appliquer.py` (racine vide ou partagée : nom d'origine, 6 cas) ; la règle de `norme.py` reste à corriger | non | règle de nommage propre à la norme de rangement du cabinet |
| Un script de reprise a comparé l'inventaire d'origine à des dossiers déjà réorganisés et supprimé les dossiers de travail de 151 propriétaires ; le Dropbox n'est pas touché, le journal des déplacements est intact (seq 324) | marqueurs « déjà appliqué » reconstitués du journal ; le détail par fichier ne se recalcule qu'après annulation | non | script de session du produit : le Dropbox et le journal des déplacements sont intacts, seuls des dossiers de travail ont été supprimés |
| `appliquer.py` mettait de côté comme copie macOS tout nom commençant par « ._ » : 4 vrais PDF de 398 Ko au plus (seq 355) | commit 1071a6a : une copie macOS est un « ._ » d'au plus 8 Kio, les 4 PDF sont remis à leur place | non | règle de la norme du produit |
| L'application range les pièces jointes par règles à gabarit sans la norme et juge en grammaire 2.4 quand la norme est en 2.19 (seq 357) | run de version v0.8, brief delta « Norme 2.19 dans l'application », décision D-63 (a) | non | décision de périmètre du produit, pas un défaut de forge |
| 6 défauts du connecteur de boîte et de l'index, mesurés le 31/10/2026 avant l'activation des brouillons : dossier `Drafts` en dur, `APPEND` refusé rendu comme un succès, relève qui marque tout lu, pièces jointes non lues, nom et date mal lus, dossier d'envois, index borné à 2 000 entrées (seq 362 à 367) | commit a8cec56, version 0.8.0 (E-110 à E-117), déployée au seq 382 | oui, en partie | l'angle « le banc de recette ne les avait pas vus » est remonté en RT-25 ; le reste est propre au connecteur OVH et à l'index du produit |
| Le guide de connexion Dropbox demandait de vérifier le type d'accès « Full Dropbox » ; la session a retiré cette vérification, et l'application créée était de type dossier d'application, à recréer (seq 380) | restitution du 08/11/2026 : connexion à recréer en accès complet (commit 239d105) | non | fait de conduite d'une session sur un guide propre à ce produit ; à remonter si un second guide de connexion tierce retire la vérification d'un réglage irréversible |
| L'indexation du dossier rangé échoue en production au bout de 15 s : le délai commun des appels Dropbox ne suffit pas à la première page d'une liste récursive de 84 000 fichiers (seq 384) | commit 45bcae2, version 0.8.1 : délai de 300 s pour les pages de liste récursive | non | délai propre aux appels Dropbox du produit |
| Un genre de test inconnu (« boite ») rend 500 au lieu d'un refus 400 qui nomme les genres admis (seq 385) | proposition du ledger : refus 400 avec la liste mail, stockage, ia ; correction non relue pour ce lot | non | route du produit |
| La session a affirmé que les outils d'export des modèles manquaient sur le poste, sur la foi d'un `ls` coupé à 20 lignes ; ils étaient présents et suivis par git (seq 393) | l'utilisateur a dû le demander ; les fichiers étaient présents et suivis par git (seq 393) | non | la règle existe déjà au gabarit des lots (TF-1757 : une sortie bornée n'est pas une recherche) ; la session l'a enfreinte hors lot, c'est un fait de conduite et non un trou de règle |
| Pendant l'indexation du dossier rangé, environ 7 minutes, la production ne répond plus : 3 requêtes expirent entre 16:48 et 16:55, et l'indexation se rejoue à chaque rangement périodique (seq 397) | proposition du ledger : indexer en tâche de fond par lots courts, ou de façon incrémentale par curseur Dropbox ; correction non relue pour ce lot | non | propre à l'indexation du produit |
| Remplacer une connexion de stockage double les documents rattachés : 41 645 lignes de l'ancienne connexion restent, le compte passe à 83 290 (seq 398) | proposition du ledger : retirer les documents d'une connexion supprimée, ou dédoublonner par chemin ; correction non relue pour ce lot | non | propre au référentiel de documents du produit |
| La session a déplacé sa synthèse sous `output/04-evolutions/` par `mv` ; le hook `renommage-livrable` l'a refusé (TF-2737) (seq 930) | refait par `renommer-livrable.mjs`, avec sa trace (seq 928) | non | le ledger déclare « à remonter : non » ; le hook a tenu son rôle |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres [particulier A] | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres [société B] | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees [particulier A] | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees [société B] | 5 | reste au produit, pour la même raison |
| Dashboard tests | 16 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Garde-fou déjà au registre, complété par ce relevé : GFP-006 (client Dropbox pour Windows, ralentissement de 3,0 s par renommage d'un fichier déjà synchronisé). Le relevé du 18/10/2026 (ledger seq 347) ajoute que son remède éprouvé, quitter le client, a un revers : l'arrêt forcé pendant la synchronisation a fait réapparaître 5 433 fichiers de l'ancienne arborescence, détaillés en RS-73. Le pilot décide s'il complète le champ `remede_eprouve` de GFP-006.

## Rattachement

Registre interrogé le 22/12/2026, sur le registre TODO.jsonl du pilot. Chaque ligne donne la commande jouée, sans borne, puis son compte.

- `grep -c "find-in-page.js reecrit le HTML" todo/TODO.jsonl` → 1 ligne(s) trouvée(s) : TF-1340, recoupé par RS-75
- `grep -c "tout-deplie" todo/TODO.jsonl` → 2 ligne(s) trouvée(s) : TF-1341, recoupé par RS-79, et TF-1061 (autre sujet, la règle V4)
- `grep -c "valeur de REPLI" todo/TODO.jsonl` → 1 ligne(s) trouvée(s) : TF-1123, recoupé par RS-74
- `grep -c "sonde V9" todo/TODO.jsonl` → 1 ligne(s) trouvée(s) : TF-1192, même sonde que RS-77 mais autre cause (bandeau collant)
- `grep -c "details ferm" todo/TODO.jsonl` → 5 ligne(s) trouvée(s) : TF-2220 et TF-3123, voisins de RS-77
- `grep -c "enumeration-incomplete" todo/TODO.jsonl` → 6 ligne(s) trouvée(s) : TF-1747 et suivants, voisins de RT-22
- `grep -c "Dropbox" todo/TODO.jsonl` → 4 ligne(s) trouvée(s) : TF-1880 (GFP-006) et TF-1899, voisins de RS-73
- `grep -c "oracle-boite-entree" todo/TODO.jsonl` → 39 ligne(s) trouvée(s) : dont TF-1213, voisin de RS-72
- `grep -c "version applicative" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) : pas de recoupement de RT-23
- `grep -c "dashboard lisible" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) : pas de recoupement de RT-24
- `grep -c "fournisseur simule" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) : pas de recoupement de RT-25
- `grep -c "data-arbo" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) : pas de recoupement de RS-76
- `grep -c "multi-colonnes" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) : pas de recoupement de RS-78

Items recoupés : TF-1123, TF-1340, TF-1341. Les autres sont des voisins, cités pour que le pilot tranche. Un compte à 0 sur une expression étroite ne prouve pas l'absence : le pilot recoupe à l'ingestion sur le titre et la classe.

## Confirmations positives

Le hook `renommage-livrable` (TF-2737) a refusé le `mv` d'un livrable sous `output/` le 22/12/2026 (seq 930), et `renommer-livrable.mjs` l'a fait avec sa trace : le garde a tenu sans qu'aucune règle manque. Le compte des retours sans lot rejoué avec la bibliothèque du pilot, 38, est celui que le hook d'ouverture du produit affiche.

## Ordre recommandé

1. RT-22 : un pan qui affiche 100 % sur le seul écran de connexion fausse tous les verdicts qui s'appuient sur lui ; correction courte, l'échec d'authentification fait échouer le pan.
2. RS-77 : `render_page.py` qui ne conclut pas bloque tout rendu d'une page à dossiers repliés ; borner la sonde V9 est court.
3. RS-79 et RS-75 : deux composants du socle dont l'état utile n'est mesuré par aucun oracle ; ils recoupent TF-1341 et TF-1340, déjà au registre.
4. RS-72 et RS-73 : un faux rouge à l'ouverture d'un run, et un remède de garde-fou à compléter ; chacun tient en une ligne de contrat.
5. RT-23, RT-24, RT-25 : rapports comparables, tableau de bord lisible, banc fidèle à la cible ; plus longs, à ordonner par le pilot.
6. RS-74, RS-76, RS-78 : 3 défauts mineurs du socle, tous contournés côté page.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RT-23 et RT-24 suivent une demande du porteur : aucune règle du socle ne demande qu'un rapport de forge porte l'empreinte de l'arbre mesuré, ni qu'un tableau de bord nomme ses lignes pour un lecteur humain ; la règle de `check_html.py` L27 bis couvre les en-têtes de ligne définis, pas les identifiants bruts. Cela déclenche la règle § 4 de quality-oracles : définir un oracle du domaine.

RS-78 suit un retour humain et aucune règle ne le couvre : le socle n'interdit pas les colonnes CSS pour des encarts à lire côte à côte, et aucun oracle ne signale des encarts frères empilés. Ce retour propose une classe neuve :

- **RS-78** : clé proposée `colonnes-css-pour-encarts-a-lire-cote-a-cote`, famille `page-html-socle`, libellé « Une mise en page dont la disposition dépend de la hauteur du contenu, des colonnes CSS qui remplissent une colonne avant la suivante, empile des encarts de synthèse faits pour se lire côte à côte, et aucun oracle du socle ne le voit ».
- **RS-79** : clé proposée `etat-interactif-non-joue-par-la-matrice-d-etats`, famille `page-html-socle`, libellé « Un état interactif d'un composant du socle, ici la ligne dépliable de `table-detail`, n'est pas joué par la matrice d'états du socle : son contenu déplié n'est jamais mesuré, et l'état se déclare pourtant appliqué ». Les classes voisines du référentiel sont `etat-ouvert-non-mesure` et `controle-vrai-sur-le-mauvais-invariant`, que TF-1341 porte ; le pilot tranche entre les rattacher ou créer celle-ci.

Pour les autres retours de ce lot, la règle existante est nommée dans la classe du sidecar : `oracle-faux-positif` (RS-72, RS-74, RS-76), `composant-qui-reecrit-le-dom-de-ses-voisins` (RS-75), `oracle-perimetre-de-non-mesure-non-publie` (RS-77), `couverture-calculee-sur-enumeration-incomplete` (RT-22), `recette-verdict-non-prononcable` (RT-23), `entete-ligne-sans-definition` (RT-24), `verification-sur-substitut-non-representatif` (RT-25), `garde-fou-de-plateforme-non-releve` (RS-73).

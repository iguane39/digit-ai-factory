# Retours forges — Produit-91 — 20261207a

- **Contexte** : autre — construction et mise en ligne de l'exercice « carnet d'idées » (guide participant 20261206j), variante avec la Factory, sans run ouvert
- **Références hors run** : `forge/hors-run.jsonl` seq 7, 8 ;
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : a_remettre

---

## forge-tests (`digit-ai-forge-tests`)

L'audit indépendant du carnet (application Node/Express, `forge/etapes/tests/rapport-20261207.json`) a lu le fichier `.env` du produit, pourtant ignoré par git.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-1 | majeur | générique | Le pan sécurité juge `.env`, fichier ignoré par git (`git check-ignore -v .env` : `.gitignore` ligne 20). Deux constats `securite:secrets:<racine>\.env:1 · <4 caractères>…` et `.env:4 · <4 caractères>…` portent dans leur IDENTIFIANT les 4 premiers caractères de la valeur du secret, recopiés dans le rapport JSON écrit sous `forge/` (versionné). `perimetre_exclu_git` n'exclut que des dossiers (« dossiers ignorés par git sous la racine auditée »), pas les fichiers. Le dashboard est refusé (« SecretDansLeDashboard »). Coût : rotation du `SESSION_SECRET` local après l'audit, et 2 déclarations dans `forge/constats-contestes.jsonl` dont la clé de jointure contient elle aussi le préfixe. | Étendre l'exclusion de TF-1767 et TF-2654 aux FICHIERS ignorés par git ; ne jamais composer un identifiant de constat avec une partie de la valeur détectée (l'empreinte de ligne de TF-2664 suffit). Règle qui aurait évité le retour : aucune ne couvre l'identifiant d'un constat ; l'oracle du dashboard voit le défaut, celui du rapport JSON non. |

## Pilot (`digit-ai-factory`)

La mise en ligne prescrite par le guide de l'exercice se fait depuis le poste ; M-16 ne prévoit pas ce cas.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RP-1 | mineur | générique | Le guide 20261206j prescrit `node outils\railway.mjs mettre-en-ligne` lancé depuis le poste ; le produit n'a ni dépôt distant (`git remote` vide) ni pipeline. M-16 (ETAPE-MEP, « déploiement par la chaîne, exclusivement ») n'a aucune voie pour ce cas, et D-265 (a) couvre le GO sans dossier mais pas la chaîne absente. L'écart est déclaré en `hors-run.jsonl` seq 1 et au `forge/DOSSIER-MEP.md`, section « Chaîne de déploiement ». | Dire dans ETAPE-MEP § 4 quater si un ordre écrit du porteur couvre aussi un déploiement depuis le poste quand le produit n'a pas de chaîne, ou exiger une chaîne minimale (GitHub Actions déclenchée par la poussée) dès la première mise en ligne. Règle qui aurait évité le retour : M-16, sans exception écrite. |

## Rattachement

Registre interrogé le 07/12/2026 : `grep -i -E "\.env.*(ignor|gitleaks)|gitleaks.*\.env|perimetre_exclu_git" todo/TODO.jsonl todo/TODO-ARCHIVE.jsonl` → 36 ligne(s) trouvée(s).
Items recoupés : TF-2654 (constats du pan sécurité comptés dans le périmètre déclaré exclu, corrigé) et TF-1767 (exclusion des dossiers ignorés par git, corrigé) pour RT-1, qui en étend la portée aux fichiers.

Registre interrogé le 07/12/2026 : `grep -i "M-16" todo/TODO.jsonl todo/TODO-ARCHIVE.jsonl` → 7 ligne(s) trouvée(s).
Items recoupés : TF-1212 (déploiement par la chaîne, en cours) pour RP-1.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La critique d'implémentation a refusé la barre de filtre de `/idees` (contrôles désalignés, V30, 33 px d'écart) et les bandeaux latéraux de 4 px (S1) | grille CSS étiquettes puis contrôles, hauteur de contrôle en jeton, bordures pleines de 1 px | non | défaut de ce livrable ; la critique l'a vu, la règle existe déjà |
| `outils/railway.mjs` du kit envoyait `forge/`, `input/` et `output/` chez Railway | lecture de `.railwayignore` ajoutée à la copie du produit (envoi de 23 Ko) | non | propre au kit de l'exercice, qui n'est pas une forge ; TF-2864 couvre déjà la classe |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `forge/ranger-secret.mjs` hors run (TF-2676) a rangé 6 secrets dans `.env` sans afficher une valeur, avec leur empreinte au journal hors run.
- `oracle-exposition` et `oracle-sca` de forge-websec ont rendu PASS sur l'adresse en ligne et sur `package-lock.json`.
- `run-oracles-design --rendu` a trouvé 3 défauts réels sur des pages servies par le serveur, jugées par instantané.

## Ordre recommandé

1. RT-1 : un préfixe de secret qui entre dans un fichier versionné coûte une rotation à chaque audit d'un produit qui garde son `.env` à la racine.
2. RP-1 : il ne concerne que les produits sans dépôt distant, mais chaque exercice en crée un.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Aucun retour de ce lot ne suit un retour humain : les deux viennent de mesures de la session.

# Retours forges — Produit-90 — 20261203a

- **Contexte** : autre — session c7cb332e du 03/12/2026, hors run. À la demande « Accède au portail Azure avec ce compte », la session a connecté Azure CLI sur la configuration du poste ; le porteur a demandé des connexions distinctes par projet, puis : « Remonte ce principe à la Factory, générique aux différentes connexions, type Azure, GCP.... en laissant le choix à l'utilisateur quand il demande ce type de connexion. »
- **Références hors run** : `forge/hors-run.jsonl` seq 3 ;
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## pilot (`digit-ai-factory`)

Une connexion demandée pour un projet a changé le compte actif de tout le poste, sans que l'utilisateur ait choisi la portée.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-1 | majeur | générique | Le 03/12/2026, `az login --tenant <tenant>` a été lancé sur la configuration par défaut du poste (`%USERPROFILE%\.azure`). `az account show` rendait avant un compte de développement (abonnement par défaut d'un premier tenant) et après un compte d'administration (abonnement par défaut d'un second tenant) : tous les projets du poste ont changé de compte actif. Le porteur l'a relevé (« Je ne peux pas avoir des connexions différentes pour des projets différents ? ») puis a demandé que la question projet ou poste lui soit posée à chaque demande de connexion, quel que soit le fournisseur. Au pilot, `references/INTEGRATIONS-FOURNISSEURS.md` impose `CLOUDSDK_CONFIG` par produit pour gcloud seulement (lignes 261 et 342), sans choix laissé à l'utilisateur ; aucune règle pour `az`, `aws`, `kubectl` ou `gh`. | Une règle de doctrine, puis une barrière (hook avant outil) : devant une commande de connexion d'un CLI à session globale (`az login`, `gcloud auth login`, `gcloud auth application-default login`, `aws configure`/`aws sso login`, `kubectl config use-context`, `gh auth login`…), la session demande d'abord, en une question fermée : (a) local au projet (variable de répertoire de configuration du CLI — `AZURE_CONFIG_DIR`, `CLOUDSDK_CONFIG`, `AWS_CONFIG_FILE` et `AWS_SHARED_CREDENTIALS_FILE`, `KUBECONFIG`, `GH_CONFIG_DIR` — posée en chemin ABSOLU hors dépôt dans `.claude/settings.local.json` du produit), ou (b) tout le poste (configuration par défaut). Le hook laisse passer une commande dont la variable est posée, ou une réponse consignée. Une table des CLI et de leur variable dans `INTEGRATIONS-FOURNISSEURS.md` remplace la règle propre à gcloud. |

## La règle qui aurait évité le retour

RT-1 suit un retour humain. Aucune règle du socle ne le couvre : `INTEGRATIONS-FOURNISSEURS.md` traite gcloud seul, et sans choix. **RT-1** : clé proposée `connexion-cli-a-portee-poste-sans-choix`, famille `hook-ou-gate`, libellé « Une connexion d'un CLI cloud à session globale est posée sur la configuration du poste sans demander à l'utilisateur si elle vaut pour le projet ou pour le poste ». Le pilot décide de sa création.

## Rattachement

Registre interrogé le 03/12/2026, une commande par motif, sans borne :

- `grep -c -i "AZURE_CONFIG_DIR" todo/TODO.jsonl` → 1 ligne : TF-1284 (profil `az` à chemin relatif créé et commis à la racine d'un produit ; corrigé par R-14 et R-28 d'`oracle-conformite-projet`).
- `grep -c -i "CLOUDSDK_CONFIG" todo/TODO.jsonl` → 2 lignes : TF-1848 (création et correction : `CLOUDSDK_CONFIG` propre au produit dans `INTEGRATIONS-FOURNISSEURS.md`, pour gcloud).
- `grep -c -i "az login" todo/TODO.jsonl` → 1 ligne : TF-1284.
- `grep -c -i "gcloud auth" todo/TODO.jsonl` → 0 ligne.
- `grep -c -i "compte actif" todo/TODO.jsonl` → 0 ligne.
- `grep -c -i "az account set" todo/TODO.jsonl` → 0 ligne.

Items recoupés : TF-1848 (même principe d'isolement, pour gcloud seul et imposé) et TF-1284 (le piège du chemin relatif, que la proposition reprend par « chemin ABSOLU hors dépôt »). Aucun ne porte le choix laissé à l'utilisateur ni la généralisation aux autres CLI : RT-1 entre comme neuf, rattaché à ces deux items.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La session a connecté Azure CLI pour tout le poste sans demander la portée | Règle inscrite dans la mémoire de session du produit : poser la question projet ou poste avant toute connexion Azure | oui | Généralisable : porté par RT-1 ci-dessus. La connexion du poste n'a pas été modifiée en retour : elle attend l'accord du porteur. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La connexion Azure CLI interactive (navigateur ouvert par `az login`, tâche de fond) a abouti du premier coup ; `az account show` a permis de vérifier le compte actif sans lecture de jeton.

## Ordre recommandé

RT-1 seul.

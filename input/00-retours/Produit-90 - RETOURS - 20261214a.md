# Retours forges — Produit-90 — 20261214a

- **Contexte** : autre — session a798d832 du 14/12/2026, hors run. Demande : « Construis le process de construction et déploiement d'applications sur le nouveau Tenant Client-A » (standard 10_Resources / 20_Application à partir des modèles Blueprints).
- **Références hors run** : `forge/hors-run.jsonl` seq 4, 5, 6 ;
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## quality-oracles (registre des oracles)

Un domaine livré couramment (pipelines Azure DevOps) n'a pas d'oracle ; la session a écrit le sien.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-2 | majeur | générique | Le 14/12/2026, 7 fichiers YAML Azure Pipelines livrés (pipeline racine, gabarits de jobs et d'étapes). `registre-oracles.md` ne porte aucune ligne de domaine pour Azure Pipelines. La session a écrit un contrôle statique maison : Y1 analyse YAML, Y2 gabarit référencé présent (développement de `${{ deploymentType }}` sur la variable des types), Y3 paramètre passé déclaré par le gabarit, Y4 paramètre requis passé. Sur le modèle client `Templates/pipelines/deployment.yml` : FAIL, 3 paramètres passés à un gabarit qui n'en déclare aucun (Azure Pipelines refuse alors tout le pipeline) ; sur les gabarits livrés : PASS. | Un oracle `oracle-azure-pipelines` au registre (Y1 à Y4, plus les références de ressources et de variables d'exécution), invoqué sur tout `.yml` portant `stages:`, `jobs:` ou `steps:` ; reprendre le contrôle maison comme banc. |
| RT-3 | majeur | générique | Le 14/12/2026, `terraform init` natif a téléchargé `microsoft/azuredevops` 1.16.0, dont l'exécutable est bloqué par la stratégie de contrôle d'application du poste (« An Application Control policy has blocked this file »). `oracle-terraform` a rendu PASS avec T2 « non jouée ». Le même `terraform validate`, dans le conteneur `hashicorp/terraform:1.12.2`, rend « Success! The configuration is valid. ». | Quand T2 n'est pas jouable en natif et que Docker répond, `oracle-terraform` joue T2 dans le conteneur de la même version de Terraform (init sans backend dans une copie, jamais dans la cible) et le dit dans son verdict. |

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-4 | majeur | générique | Le 14/12/2026, l'utilisateur a demandé un lien de connexion `az` à ouvrir dans son navigateur déjà connecté. `az login --use-device-code` a été refusé par l'accès conditionnel du tenant (écran « Accès impossible… flux d'authentification restreint », capture fournie). La voie qui a abouti : `az login` sans courtier Windows (`core.enable_broker_on_windows=false`) lancé avec `--debug`, dont la ligne msal « Open a browser on this device to visit: » donne l'URL d'autorisation complète (redirection localhost), à ouvrir sur le même poste. Coût : deux allers-retours avec l'utilisateur. | Dans `references/INTEGRATIONS-FOURNISSEURS.md`, une entrée « connexion az sous accès conditionnel » : ne pas proposer le code d'appareil d'abord ; donner l'URL complète tirée de `--debug` quand l'utilisateur veut son propre navigateur. |

## La règle qui aurait évité le retour

- **RT-2** : classe `oracle-remplace-par-controle-maison` — le producteur écrit son contrôle faute d'oracle au socle.
- **RT-3** : classe `oracle-chemin-prescrit-inoperant-sur-sa-cible` — le chemin prescrit de l'oracle n'est pas jouable sur ce poste alors qu'une voie existe.
- **RT-4** : classe `garde-fou-de-plateforme-non-releve` — la contrainte d'accès conditionnel du tenant n'était relevée nulle part avant le choix de la méthode de connexion.

## Rattachement

Registre interrogé le 14/12/2026, une commande par motif, sans borne (`Select-String -SimpleMatch` sur `todo/TODO.jsonl`) :

- « Azure Pipelines » → 1 ligne : TF-1998 (Workers non testables, sans rapport).
- « azure-pipelines » → 0 ligne.
- « device code », « use-device-code » → 0 ligne.
- « accès conditionnel », « acces conditionnel » → 0 ligne.
- « Application Control » → 1 ligne : TF-3025 (blocage du poste attribué à un support sans lire sa cause ; voisin de RT-3, qui porte l'oracle et non le diagnostic).
- « WDAC » → 0 ligne.
- « oracle-terraform » → 4 lignes : TF-1492, TF-1536, TF-1631 (création et étape maison D1 ; aucune ne traite T2 non jouable).

RT-2, RT-3 et RT-4 entrent comme neufs ; RT-3 est rattaché à TF-3025 et TF-1492.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Les écarts relevés dans les modèles Blueprints du client (E1 à E9) | Corrigés ou contournés dans les gabarits livrés, listés au § 8 du standard | non | Propres au client : remontés à son équipe Blueprints par le livrable, pas à la Factory. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé : aucun déploiement n'a été tenté sur ce lot. L'accès conditionnel du tenant (RT-4 : code d'appareil refusé, jeton de rafraîchissement invalidé après 30 jours, AADSTS70043, mesuré le 14/12/2026) a contraint la connexion de la session, pas un déploiement.

## Confirmations positives

- Le profil `az` local au projet (`AZURE_CONFIG_DIR` dans `.claude/settings.local.json`, décidé le 03/12) a isolé la connexion d'administration sans toucher au compte par défaut du poste.

## Ordre recommandé

RT-2, puis RT-3, puis RT-4.

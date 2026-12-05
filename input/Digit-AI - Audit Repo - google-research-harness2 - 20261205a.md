# Audit GitHub — google-research/harness2

**URL** : https://github.com/google-research/harness2
**Date d'analyse** : 05/12/2026
**Analyste** : Digit-AI
**Mode** : complet (140 fichiers, 8,3 Mo hors `.git`)
**Périmètre de preuve** : analyse statique du clone. Le code du dépôt n'a pas été exécuté (ni tests, ni démo).

---

## Synthèse exécutive

**Note globale : 3,4/5** (27 points sur 8 dimensions)

**Verdict** : code de recherche soigné et idée directement transposable, mais pas un produit — aucune release, aucune CI, exécuteurs sans bac à sable.

### Top 3 quick wins
1. Lancer `harness2-demo` en conteneur isolé : la démo tourne sans clé de modèle et montre les deux modes de récursion.
2. Reprendre le motif Propose–Probe–Compose et la bibliothèque d'expérience par domaine, sans reprendre le code des benchmarks.
3. Écarter WorkBuddy-Bench du périmètre : sa licence exclut l'usage dans l'Union européenne.

### Red flags
- 🔴 **Licence WorkBuddy-Bench** : « NOT INTENDED FOR USE WITHIN THE EUROPEAN UNION ». Les fichiers dérivés de `third_party/wb_runner/` gardent cette licence.
- 🔴 **Exécution sans bac à sable** : Codex est lancé avec `--dangerously-bypass-approvals-and-sandbox`. L'accès réseau des exécuteurs n'est pas restreint.
- 🔴 **Pas de release ni de CI** : version 0.1.0, zéro tag, pas de dossier `.github/`. 148 PR et 54 issues sont ouvertes.

---

## Carte d'identité du projet

| Champ | Valeur | Source |
|---|---|---|
| Langage principal | Python (72 fichiers `.py` sur 140) | clone |
| Licence | Apache 2.0 (cœur) ; MIT, Apache 2.0 et licence Tencent pour `third_party/` | `LICENSE`, `dependencies/README.md` |
| Premier commit | 08/10/2026 | `git log` |
| Dernier commit | 02/11/2026 | `git log` |
| Commits sur 90 j | 21 (historique complet) | `git log` |
| Contributeurs actifs (90 j) | 11 | `git shortlog` |
| Stars / Forks | 27,1 k / 2,7 k | page GitHub, lue le 05/12/2026 |
| Issues / PR ouvertes | 54 / 148 | page GitHub, lue le 05/12/2026 |
| Releases / tags | aucun | `git tag` |
| Volume | 140 fichiers, 8,3 Mo | clone |
| Code | 13 062 lignes (`harness2/`), 2 738 (tests), 2 591 (`third_party/`) | `wc -l` |

---

## Présentation fonctionnelle & technique

### À quoi sert ce projet ?

- **Problème adressé** : un agent IA rencontre des tâches que son « harness » n'a pas prévues. Le harness désigne tout ce qui entoure le modèle : prompts, outils, mémoire, skills, orchestration.
- **Cas d'usage cibles** : améliorer automatiquement ce harness tâche par tâche, sans toucher aux poids du modèle et sans réponse de référence.
- **Proposition de valeur** : deux boucles imbriquées. La première affine le harness sur la tâche en cours. La seconde capitalise les leçons pour les tâches suivantes.
- **Public visé** : chercheurs et équipes qui construisent des agents. Pas d'utilisateur final.

### Comment ça marche ? (vue fonctionnelle)

- **Entrée** : un benchmark (JobBench, LAB ou WorkBuddy-Bench), un harness de base, un budget de récursion `--k`, un mode `parallel` ou `sequential`.
- **Propose** : un modèle « improver » propose des modifications générales et des modifications propres au domaine.
- **Probe** : chaque harness candidat est exécuté sur la même tâche.
- **Compose** : un harness affiné est composé à partir des écarts de comportement observés entre exécutions.
- **Réflexion** : le harness adopté et une leçon étayée (`cue`, `lesson`, `evidence`) rejoignent une bibliothèque par domaine.
- **Sortie** : sous `runs/`, les livrables, les harness adoptés, les notes de réflexion et les notes du juge.
- **Mode de consommation** : 7 commandes CLI (`harness2`, `-judge`, `-report`, `-setup`, `-check`, `-demo`, `-bridge`).

### Stack & architecture technique

- **Langages dominants** : Python 3.12–3.13 ; 4 scripts shell ; 7 fichiers YAML de configuration.
- **Frameworks / runtimes** : bibliothèque standard uniquement dans le cœur. Node.js 20+, Bun 1.3.11, gcloud et Docker pour les benchmarks.
- **Dépendances clés** : zéro dépendance obligatoire. Extras : `openpyxl`, `python-pptx` (rendu) ; `litellm`, `fastapi`, `google-auth` (pont Codex).
- **Pattern architectural** : trois axes séparés — méthode (`core/`), substrat d'exécution (`substrate/`), benchmark (`benchmarks/`).
- **Points d'entrée identifiés** : `harness2/cli/run_sweep.py` et `harness2/core/recursion.py`.
- **Persistance / état** : système de fichiers. Reprise d'un run par relance de la même commande.
- **Intégrations externes** : Vertex AI (Gemini, Claude), OpenCode, Codex 0.144.6, Hugging Face pour les données.
- **Empreinte de déploiement** : paquet Python installable en mode éditable. Linux requis pour les benchmarks.

### Ce qu'il faut retenir en 30 secondes

> Harness² est le code d'un article de recherche Google (arXiv 2610.14224). Il fait s'améliorer le harness d'un agent par essais comparés sur la tâche elle-même, puis mémorise ce qui a marché par domaine. Les gains annoncés vont jusqu'à 11,5 points sur WorkBuddy-Bench : chiffre déclaré par les auteurs, non rejoué ici. L'intérêt pour Digit-AI est la méthode, pas le logiciel.

---

## Grille d'analyse en 8 dimensions

### 1. Activité & maturité — 3/5
21 commits entre le 08/10 et le 02/11/2026, par 11 contributeurs. Aucun commit depuis 33 jours. Aucun tag, version 0.1.0. La traction est forte (27,1 k stars) mais 148 PR restent ouvertes.
**Quick win** : épingler le commit `6868817` pour tout essai, faute de release.

### 2. Architecture & langages — 4/5
39 fichiers Python dans `harness2/`, répartis en `core/`, `substrate/`, `benchmarks/`, `cli/`. La frontière benchmark est un `Protocol` explicite (`core/spec.py`). Deux exécuteurs interchangeables : OpenCode et Codex.
**Quick win** : lire `core/spec.py` et `core/recursion.py` en premier ; ils portent l'essentiel du modèle.

### 3. Qualité du code — 3/5
15 fichiers de test, 70 fonctions `test_`, 2 738 lignes pour 13 062 lignes de code (ratio 0,21). `ruff check` passe sans erreur et les 39 fichiers sont formatés (contrôle exécuté). 82 % des fonctions annotent leur type de retour (409 sur 499). Aucune CI. Les tests n'ont pas été exécutés dans cet audit.
**Quick win** : rejouer `pytest` en conteneur isolé avant tout fork.

### 4. Sécurité — 3/5
Aucun secret détecté. `.env` est ignoré par git. 21 variables d'environnement sensibles sont retirées avant de lancer un agent (`SCRUB_ENV`). Les dépôts amont sont épinglés par commit et les fichiers embarqués par SHA-256. En revanche, Codex tourne sans bac à sable et le réseau reste ouvert. Le projet est hors programme de bug bounty Google.
**Quick win** : n'exécuter que dans une VM jetable avec filtrage de sortie réseau.

### 5. Documentation — 4/5
README de 209 lignes avec schémas, vidéo et commandes. Trois guides totalisent 418 lignes (`SETUP`, `EXPERIMENTS`, `BENCHMARKS`). Les limites sont dites clairement, dont une fuite de grille de notation constatée par les auteurs. Pas de documentation d'architecture interne.
**Quick win** : compter environ une demi-journée de lecture pour un développeur Python (estimation, à vérifier).

### 6. Dépendances & licences — 3/5
Zéro dépendance obligatoire, 5 optionnelles. Le cœur est sous Apache 2.0, compatible usage commercial. Quatre dépôts amont sont clonés à l'installation. L'un d'eux, WorkBuddy-Bench, exclut l'Union européenne.
**Quick win** : limiter tout essai à JobBench (Apache 2.0) et LAB (MIT). Faire relire les licences des jeux de données.

### 7. Dette technique — 3/5
10 fichiers sur 39 dépassent 500 lignes (26 %). `prompts.py` atteint 1 163 lignes, `jobbench.py` 1 184. Zéro TODO réel. Quatre patches sont appliqués aux dépôts amont, dont un de 908 lignes : toute mise à jour amont peut les casser.
**Quick win** : ne pas dépendre de `benchmarks/` ni de `third_party/` dans une reprise.

### 8. Exploitabilité business — 4/5
La méthode se transpose à l'amélioration continue de skills et de prompts. La bibliothèque d'expérience par domaine est un modèle simple et lisible. La démo locale sert de support pédagogique. Le code reste couplé aux trois benchmarks.
**Quick win** : extraire une note de transposition d'une page avant d'écrire la moindre ligne.

---

## Recommandations Digit-AI

### Synthèse générale

Harness² vaut comme référence de méthode. Il formalise une boucle que la forge pratique déjà en partie : proposer des variantes, les exécuter, comparer, retenir. Son apport propre est la comparaison entre exécutions sans vérité terrain. Sa limite est connue : le signal vient d'un écart de comportement, pas d'un oracle exécuté. Les deux approches se complètent. Le code n'est pas à forker tel quel.

### Pistes d'exploitation concrètes

- **Mission client** : argumentaire sur l'industrialisation d'agents — le harness s'optimise, le modèle reste fixe.
- **Réutilisation interne** : transposer Propose–Probe–Compose aux skills de la forge, avec les oracles existants comme arbitre.
- **Capital pédagogique** : la taxonomie des 8 composants d'un harness (prompt système, garde-fous, mémoire, guidage d'outils, sous-agents, skills, scripts, plugins).
- **Levier commercial** : citation d'un article Google Research de 2026 dans un diagnostic ou une formation.
- **À éviter** : forker le dépôt, installer WorkBuddy-Bench, citer les gains chiffrés sans préciser qu'ils sont déclarés par les auteurs.

### Points de vigilance avant réutilisation

- **Licence & conformité** : Apache 2.0 pour le cœur. Licence Tencent bloquante en UE pour WorkBuddy-Bench et ses fichiers dérivés.
- **Maintenance** : « not an officially supported Google product ». Aucun commit depuis le 02/11/2026. Risque de gel après publication.
- **Sécurité** : exécuteurs sans bac à sable, réseau ouvert. Isolation à la charge de l'utilisateur.
- **Dépendance technologique** : configuration fournie pour Vertex AI. Versions figées d'OpenCode et de Codex.

### Estimation effort

Estimations Claude, à vérifier. Aucune n'est tirée d'un chiffrage Digit-AI.

- **Réutilisation directe** (démo locale en conteneur) : 0,5 jour-homme
- **Adaptation au contexte Digit-AI** (transposition du motif à un skill pilote) : 3 à 5 jours-homme
- **Industrialisation client** : non estimable sans cadrage — à vérifier

---

## Limites de cet audit

- Tests et démo non exécutés : le code d'un dépôt tiers n'a pas été lancé.
- Gains de performance non rejoués : ils proviennent du README.
- Compteurs GitHub lus sur la page publique, arrondis par GitHub.
- CVE des dépendances optionnelles non vérifiées.

---

*Document généré automatiquement par le skill github-repo-analyzer de Digit-AI — 2026-12-05*

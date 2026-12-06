---
role: commandes canoniques du produit — copiables par un humain, parsables par un agent (R-20)
destinataire: humain
role_destinataire: développeur ou exploitant du produit
sources_de_verite: [package.json scripts, Makefile, CLAUDE.md produit]
verifie_le: {AAAA-MM-JJ}
---

# Commandes — {Produit}

> Un bloc par usage. Si une commande change, ce fichier change dans le même commit.

## Installer

```bash
{npm ci}
```

## Configurer l'environnement local

Le `.env` local est créé par le hook d'ouverture depuis `.env.example` (valeurs `# à fournir :`
vides) et n'est jamais écrasé s'il existe. **Une valeur ne s'écrit QUE là** : `.env.example` est
versionné, il ne porte que des NOMS de variables (R-13, TF-0869). S'il faut le refaire à la main :

```bash
cp .env.example .env        # puis renseigner les lignes « # à fournir : » dans .env, jamais dans l'exemple
```

Le chargement du `.env` n'est pas implicite — la commande le nomme :

```bash
{uv run --env-file .env python -m {module}}   # Python (uv)
{node --env-file=.env {serveur.js}}           # Node
```

## Lancer en développement

```bash
{npm run dev}   # front sur :5173, API sur :8080
```

## Tester

```bash
{npm test}
{uv run python -m pytest}                 # Python : la forme module, jamais `uv run pytest` (TF-2792)
{uv run python -m forge_tests . --json}   # audit forge-tests
```

`uv run pytest` lance l'exécutable `pytest.exe` : un poste dont la stratégie de contrôle d'application
le bloque rend l'erreur 4551, alors que `uv run python -m pytest` lance `python.exe` et joue les mêmes
tests (338 réussis sur le poste mesuré le 16/11/2026). Même règle pour tout outil Python installé sous
forme d'exécutable : `uv run python -m <module>`.

## Scripts de déploiement sous Windows (TF-3101, RP-237)

Trois pièges du poste, chacun mesuré le 06/12/2026 (Node 24.16.0, tar 1.35 de Git, PowerShell 5.1) ; un script qui appelle un CLI,
écrit un `.ps1` ou décompresse une archive les traite dès sa première version :

```js
execFileSync("railway", args, { shell: process.platform === "win32" });   // le CLI installé par npm est un `railway.cmd` : sans coque, ENOENT, et `railway.cmd` seul, EINVAL ; arguments fixes
writeFileSync("verifier-poste.ps1", "\uFEFF" + texte, "utf8");            // un .ps1 sans BOM est lu en ANSI par PowerShell 5.1 : « café » sort « cafÃ© »
execFileSync(join(process.env.SystemRoot, "System32", "tar.exe"), ["-xzf", archive, "-C", dossier]);   // `tar` seul peut être celui de Git, qui prend `C:\…` pour un hôte distant (« Cannot connect to C: ») ; celui du système lit `C:/…` et refuse --force-local
```

Le contrôle qui les refuse (TF-3101) se joue sur les scripts du produit avant chaque commit qui les touche : `node "$FORGE_ROOT/digit-ai-factory/oracles/oracle-pieges-windows.mjs" scripts deploy`
(exit 1 : un script porte l'un des trois ; une exemption se motive par `piege-windows-ok : <motif>` sur la ligne de l'appel). `--rejouer` mesure les trois pièges sur le poste.

## Builder

```bash
{npm run build}
```

## Déployer en staging (forge-ops — via le pilot, GO humain pour la prod)

Un déploiement part d'un commit nommé, jamais de l'arbre de travail partagé : les travaux non commités d'une autre session n'y partent pas (TF-3007, TF-3013).

```bash
node {<ops>}/scripts/commit-nomme.mjs worktree . --commit {<sha du commit à déployer>} --vers {<dossier propre>} --sortie commit-deploye.json
node {<ops>}/scripts/commit-nomme.mjs verifier {<dossier propre>} --commit {<sha>}   # exit 1 : arbre modifié, la parade est la ligne au-dessus
node {<ops>}/scripts/ops.mjs plan {cible} {build} --sortie plan.json   # {build} dans le dossier propre, toute commande se joue depuis lui
node {<ops>}/oracles/oracle-ops.mjs --plan plan.json   # O-5 PASS exigé
```

## Restaurer (rollback)

```bash
node {<ops>}/scripts/ops.mjs restaurer {cible}
```

## Seed de démonstration (locale uniquement)

```bash
{MODE_DEMO=1 npm run seed}   # crée les comptes d'ACCES-TEST.md
```

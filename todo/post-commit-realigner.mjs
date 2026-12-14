#!/usr/bin/env node
/**
 * post-commit-realigner.mjs — APRÈS UN COMMIT PSEUDONYMISÉ, L'INDEX ET LA COPIE DE TRAVAIL REJOIGNENT LA VERSION COMMITÉE
 * (action A-1 du 14/12/2026, porteur ; suite de TF-0980 et TF-2457).
 *
 * LE FAIT. Le 14/12/2026, deux fois dans la même journée : une note sous `output/` puis 2 lignes de `todo/TODO.jsonl`
 * ont été commitées avec un nom de client remplacé par son pseudonyme (`todo/pre-commit-anonymise.mjs`), mais l'index
 * et la copie de travail gardaient le nom réel. `git status` montrait le fichier « modifié » ; une autre session a cru
 * à une réécriture en cours et a failli committer cet état. Cause : la garde de pré-commit ne réécrit que l'index du
 * commit (TF-2457 : jamais la copie de travail, où d'autres sessions posent des lignes non enregistrées), et avec
 * `git commit --only` cet index est temporaire ; l'index réel reçoit la copie de travail, noms réels compris.
 *
 * CE QUE FAIT L'OUTIL. La garde de pré-commit note, pour chaque fichier qu'elle a réécrit, l'objet d'avant (`avant`) et
 * l'objet commité (`apres`) dans `<répertoire git>/anonymise-a-realigner.json`. Ce post-commit le lit et, fichier par
 * fichier, seulement si HEAD porte bien `apres` :
 *   1. l'INDEX dont l'entrée vaut encore `avant` passe à `apres` ;
 *   2. la COPIE DE TRAVAIL dont le contenu vaut exactement `avant` (`git hash-object`, filtres de fin de ligne appliqués)
 *      reçoit `apres` par `git checkout-index` ; une copie qui porte AUTRE CHOSE (les lignes d'une autre session) reste
 *      intacte, et le fichier est nommé : rien de ce qu'une autre session a posé n'est perdu (borne de TF-2457).
 * Puis le fichier d'état est retiré. L'outil ne refuse jamais : un commit fait ne se défait pas ici.
 *
 * Usage : appelé par `.git/hooks/post-commit` (copie versionnée `scripts/hooks-git/post-commit`, posée par
 *         `node scripts/verifier-hooks-git.mjs --installer`). Manuellement : node todo/post-commit-realigner.mjs [--racine <dépôt>]
 * Exit : toujours 0.
 * NON JUGÉ (déclaré) : un fichier réécrit puis renommé dans le même commit ; une copie de travail modifiée entre la passe
 * et le commit par une autre session (elle reste, nommée).
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));

/** Un environnement sans GIT_INDEX_FILE : l'index réel du dépôt, jamais un index temporaire de commit partiel. */
const envReel = () => { const e = { ...process.env }; delete e.GIT_INDEX_FILE; return e; };
const g = (racine, ...a) => execFileSync("git", a, { cwd: racine, encoding: "utf8", maxBuffer: 64e6, env: envReel() }).trim();
const essayer = (fn) => { try { return fn(); } catch { return null; } };

export function cheminEtat(racine) {
  const p = g(racine, "rev-parse", "--git-path", "anonymise-a-realigner.json");
  return /^([A-Za-z]:)?[\\/]/.test(p) ? p : join(racine, p);
}

/** Rend `{ index: [...], copie: [...], gardes: [{ fichier, motif }] }` et retire le fichier d'état. */
export function realigner(racine) {
  const r = { index: [], copie: [], gardes: [] };
  const p = cheminEtat(racine);
  if (!existsSync(p)) return r;
  let etat;
  try { etat = JSON.parse(readFileSync(p, "utf8")); } catch { rmSync(p, { force: true }); return r; }
  for (const { fichier, avant, apres } of etat.realignements || []) {
    const tete = essayer(() => g(racine, "rev-parse", `HEAD:${fichier}`));
    if (tete !== apres) { r.gardes.push({ fichier, motif: "HEAD ne porte pas la version pseudonymisée : rien à réaligner" }); continue; }
    const ligne = essayer(() => g(racine, "--literal-pathspecs", "ls-files", "--stage", "--", fichier));
    const m = ligne && /^(\d{6}) ([0-9a-f]{40,64}) 0\t/.exec(ligne);
    if (m && m[2] === avant) { g(racine, "--literal-pathspecs", "update-index", "--cacheinfo", m[1], apres, fichier); r.index.push(fichier); }
    const disque = join(racine, fichier);
    const surDisque = existsSync(disque) ? essayer(() => g(racine, "hash-object", "--path", fichier, "--", disque)) : null;
    if (surDisque === avant) {
      const entree = essayer(() => g(racine, "--literal-pathspecs", "ls-files", "--stage", "--", fichier));
      if (entree && entree.includes(apres)) { g(racine, "--literal-pathspecs", "checkout-index", "-f", "--", fichier); r.copie.push(fichier); }
      else r.gardes.push({ fichier, motif: "index différent de la version commitée : copie de travail laissée" });
    } else if (surDisque !== apres) r.gardes.push({ fichier, motif: "la copie de travail porte autre chose que le contenu commité (lignes d'une autre session ?) : laissée intacte, nom réel possible" });
  }
  rmSync(p, { force: true });
  return r;
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const i = process.argv.indexOf("--racine");
  const racine = resolve(i >= 0 ? process.argv[i + 1] : join(ICI, ".."));
  try {
    const r = realigner(racine);
    for (const f of r.index) console.error(`  [réaligné, index] ${f} — l'index porte la version pseudonymisée commitée`);
    for (const f of r.copie) console.error(`  [réaligné, copie de travail] ${f} — la copie porte la version pseudonymisée commitée`);
    for (const x of r.gardes) console.error(`  [laissé] ${x.fichier} — ${x.motif}`);
  } catch (e) { console.error(`  post-commit-realigner : ${e.message} (le commit est fait, rien n'est défait)`); }
  process.exit(0);
}

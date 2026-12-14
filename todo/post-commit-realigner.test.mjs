#!/usr/bin/env node
/**
 * post-commit-realigner.test.mjs — après un commit pseudonymisé, l'index et la copie rejoignent la version commitée,
 * dans les deux sens (A-1 du 14/12/2026).
 *
 * Un dépôt jetable rejoue l'état du 14/12/2026 : HEAD porte la version pseudonymisée d'un fichier, l'index et la copie
 * de travail la version d'avant, comme les laisse un `git commit --only` passé par la garde de pré-commit.
 *   ROUGE sans réaligneur : `git status` montre le fichier modifié à l'index et la copie porte le nom réel.
 *   VERT : l'index et la copie passent à la version commitée, le fichier d'état est retiré.
 *   BORNE : une copie qui porte une ligne de plus (une autre session) reste intacte et se nomme ; l'index se réaligne.
 *   BORNE : un HEAD qui ne porte pas la version pseudonymisée ne fait rien bouger.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { realigner, cheminEtat } from "./post-commit-realigner.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => {
  try { fn(); console.log(`  [PASS] ${nom}`); pass++; }
  catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; }
};
const att = (c, m) => { if (!c) throw new Error(m); };
const env = () => { const e = { ...process.env, GIT_AUTHOR_NAME: "essai", GIT_AUTHOR_EMAIL: "essai@example.invalid", GIT_COMMITTER_NAME: "essai", GIT_COMMITTER_EMAIL: "essai@example.invalid" }; delete e.GIT_INDEX_FILE; return e; };
const git = (D, a, opts = {}) => execFileSync("git", a, { cwd: D, encoding: "utf8", env: { ...env(), ...(opts.env || {}) }, input: opts.input }).trim();

const REEL = "client NomReel, ligne 1\n", PSEUDO = "client Produit-99, ligne 1\n";
/** Rejoue le commit pseudonymisé : HEAD porte PSEUDO, l'index et la copie REEL ; rend { D, avant, apres }. */
function scene({ ecrireEtat = true } = {}) {
  const D = mkdtempSync(join(tmpdir(), "realigner-"));
  git(D, ["init", "-q", "-b", "main"]);
  git(D, ["config", "core.autocrlf", "false"]);
  writeFileSync(join(D, "base.txt"), "base\n");
  git(D, ["add", "base.txt"]);
  git(D, ["commit", "-q", "-m", "base"]);
  writeFileSync(join(D, "note.md"), REEL);
  git(D, ["add", "note.md"]);
  const avant = git(D, ["rev-parse", ":note.md"]);
  const apres = git(D, ["hash-object", "-w", "--stdin"], { input: PSEUDO });
  const tmp = join(D, ".git", "index-commit");
  git(D, ["read-tree", "HEAD"], { env: { GIT_INDEX_FILE: tmp } });
  git(D, ["update-index", "--add", "--cacheinfo", "100644", apres, "note.md"], { env: { GIT_INDEX_FILE: tmp } });
  const arbre = git(D, ["write-tree"], { env: { GIT_INDEX_FILE: tmp } });
  const c = git(D, ["commit-tree", arbre, "-p", "HEAD", "-m", "pseudonymisé"]);
  git(D, ["update-ref", "HEAD", c]);
  rmSync(tmp, { force: true });
  if (ecrireEtat) writeFileSync(cheminEtat(D), JSON.stringify({ realignements: [{ fichier: "note.md", avant, apres }] }));
  return { D, avant, apres };
}

check("rouge — sans réaligneur, le fichier reste modifié à l'index et la copie porte le nom réel", () => {
  const { D } = scene({ ecrireEtat: false });
  att(/^M  note\.md$/m.test(git(D, ["status", "--porcelain"])), git(D, ["status", "--porcelain"]));
  att(readFileSync(join(D, "note.md"), "utf8") === REEL, "la copie ne porte pas le nom réel");
  rmSync(D, { recursive: true, force: true });
});

check("vert — l'index et la copie rejoignent la version commitée, le fichier d'état est retiré", () => {
  const { D } = scene();
  const r = realigner(D);
  att(r.index.includes("note.md") && r.copie.includes("note.md"), JSON.stringify(r));
  att(git(D, ["status", "--porcelain"]) === "", `status : ${git(D, ["status", "--porcelain"])}`);
  att(readFileSync(join(D, "note.md"), "utf8") === PSEUDO, "la copie porte encore le nom réel");
  att(!existsSync(cheminEtat(D)), "le fichier d'état subsiste");
  rmSync(D, { recursive: true, force: true });
});

check("borne — une copie qui porte une ligne d'une autre session reste intacte et se nomme ; l'index se réaligne", () => {
  const { D } = scene();
  writeFileSync(join(D, "note.md"), REEL + "ligne d'une autre session\n");
  const r = realigner(D);
  att(r.index.includes("note.md") && !r.copie.includes("note.md"), JSON.stringify(r));
  att(r.gardes.some((x) => x.fichier === "note.md" && /autre chose/.test(x.motif)), JSON.stringify(r.gardes));
  att(readFileSync(join(D, "note.md"), "utf8").includes("ligne d'une autre session"), "la ligne de l'autre session a été perdue");
  rmSync(D, { recursive: true, force: true });
});

check("borne — un HEAD qui ne porte pas la version pseudonymisée ne fait rien bouger", () => {
  const { D, avant } = scene();
  writeFileSync(cheminEtat(D), JSON.stringify({ realignements: [{ fichier: "note.md", avant, apres: "0".repeat(40) }] }));
  const r = realigner(D);
  att(!r.index.length && !r.copie.length && r.gardes.length === 1, JSON.stringify(r));
  att(readFileSync(join(D, "note.md"), "utf8") === REEL, "la copie a bougé");
  rmSync(D, { recursive: true, force: true });
});

check("sans fichier d'état : rien à faire, aucune erreur", () => {
  const { D } = scene({ ecrireEtat: false });
  const r = realigner(D);
  att(!r.index.length && !r.copie.length && !r.gardes.length, JSON.stringify(r));
  rmSync(D, { recursive: true, force: true });
});

console.log(`post-commit-realigner.test : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);

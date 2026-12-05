#!/usr/bin/env node
/**
 * compter-insecables.test.mjs — le contrôle des espaces insécables écrits (TF-3071, 05/12/2026, leçon L-012).
 *
 * Le fait : l'outil d'écriture de la session a remplacé U+00A0 et U+202F par des espaces ordinaires sans message ; des montants mal composés ont été écrits sans erreur.
 * Rouge : le texte « tel que l'outil l'a écrit » (espaces ordinaires à la place des insécables) porte moins d'insécables qu'attendu : exit 1, le message nomme le remède.
 * Vert : le même texte avec ses insécables passe ; les deux remèdes de la leçon, la séquence d'échappement dans un code et l'entité dans une page, passent aussi (le remède joué, TF-1013).
 * Pas de faux positif : sans `--attendus`, un texte à espaces ordinaires n'est jamais accusé (exit 0) ; seuls un fichier illisible ou un usage faux rendent 2.
 * Les insécables de ce fichier sont écrits en séquences d'échappement : le caractère littéral serait perdu par le geste même que le script contrôle.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { compter } from "./compter-insecables.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "compter-insecables.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (c, m) => { if (!c) throw new Error(m); };
const base = mkdtempSync(join(tmpdir(), "insecables-"));
const lancer = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });
const NBSP = " ", FINE = " ";
const fichier = (nom, texte) => { const f = join(base, nom); writeFileSync(f, texte, "utf8"); return f; };

try {
  const voulu = `Total : 1${FINE}234${NBSP}€, soit 20${NBSP}% du budget.\n`;   // 3 insécables
  const ecrit = voulu.split(NBSP).join(" ").split(FINE).join(" ");             // ce que l'outil d'écriture a produit

  check("la bibliothèque compte les caractères, par code, et les formes écrites", () => {
    const c = compter(voulu);
    att(c.total === 3 && c.caracteres === 3 && c.par_code["U+00A0"] === 2 && c.par_code["U+202F"] === 1 && c.formes_ecrites === 0, JSON.stringify(c));
    const e = compter("1&nbsp;234 20&#8239;% 5\\u00a0€ 7\\xa0€");
    att(e.total === 4 && e.formes_ecrites === 4 && e.caracteres === 0, JSON.stringify(e));
  });
  check("vert — le texte qui a gardé ses 3 insécables passe contre `--attendus 3`", () => {
    const r = lancer(fichier("garde.md", voulu), "--attendus", "3");
    att(r.status === 0 && /3 insécable\(s\)/.test(r.stdout) && /PASS/.test(r.stdout), `${r.status} ${r.stdout} ${r.stderr}`);
  });
  check("rouge — le texte tel que l'outil l'a écrit (espaces ordinaires) rend exit 1, et le message nomme le remède", () => {
    const r = lancer(fichier("perdu.md", ecrit), "--attendus", "3");
    att(r.status === 1 && /0 insécable\(s\)/.test(r.stdout) && /FAIL/.test(r.stdout), `${r.status} ${r.stdout}`);
    att(/INSÉCABLES MANQUANTS/.test(r.stderr) && /\\u00a0/.test(r.stderr) && /&nbsp;/.test(r.stderr), `le remède n'est pas nommé : ${r.stderr}`);
  });
  check("le remède joué — la séquence d'échappement dans un code, l'entité dans une page : comptées, elles passent le contrôle qui les prescrit", () => {
    const code = fichier("montant.mjs", "export const TOTAL = `1\\u202f234\\u00a0€, soit 20\\u00a0%`;\n");
    const page = fichier("page.html", "<p>Total : 1&#8239;234&nbsp;€, soit 20&nbsp;%</p>\n");
    for (const f of [code, page]) {
      const r = lancer(f, "--attendus", "3");
      att(r.status === 0 && /PASS/.test(r.stdout), `${f} : ${r.status} ${r.stdout}`);
    }
  });
  check("pas de faux positif — sans `--attendus`, un texte à espaces ordinaires n'est jamais accusé (exit 0, compte 0 dit)", () => {
    const r = lancer(fichier("simple.md", ecrit));
    att(r.status === 0 && /0 insécable\(s\)/.test(r.stdout) && !/FAIL/.test(r.stdout), `${r.status} ${r.stdout}`);
  });
  check("un seuil à 0 passe sur tout texte ; `--json` rend le compte et le verdict", () => {
    const r = lancer(fichier("zero.md", ecrit), "--attendus", "0", "--json");
    const j = JSON.parse(r.stdout);
    att(r.status === 0 && j.lignes[0].verdict === "PASS" && j.lignes[0].total === 0, r.stdout);
  });
  check("plusieurs fichiers : un seul sous le seuil suffit à rendre 1, chacun est nommé", () => {
    const r = lancer(fichier("a.md", voulu), fichier("b.md", ecrit), "--attendus", "3");
    att(r.status === 1 && /a\.md.*PASS/.test(r.stdout) && /b\.md.*FAIL/.test(r.stdout), `${r.status} ${r.stdout}`);
  });
  check("rouge — usage faux (aucun fichier, seuil non entier) et fichier illisible : exit 2, rien d'accusé", () => {
    att(lancer().status === 2, "aucun fichier : pas 2");
    att(lancer(fichier("x.md", voulu), "--attendus", "beaucoup").status === 2, "seuil non entier : pas 2");
    const r = lancer(join(base, "absent.md"), "--attendus", "1");
    att(r.status === 2 && /illisible/.test(r.stderr), `${r.status} ${r.stderr}`);
  });
} finally {
  try { rmSync(base, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}

console.log(`\ncompter-insecables (TF-3071) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);

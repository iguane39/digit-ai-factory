#!/usr/bin/env node
/**
 * appliquer-marque-squelette.test.mjs — la marque déclarée posée sur un squelette, dans les deux sens (TF-2873, retour du 24/11/2026).
 *
 *   VERT   sur le VRAI squelette du dossier d'architecture : deux sessions qui partent des mêmes jetons rendent le même fichier ; le squelette est
 *          conservé octet pour octet hors du bloc posé ; rejouer le script sur son résultat remplace le bloc au lieu d'en empiler un ;
 *   ROUGE  un jeton que le squelette ne déclare pas est ignoré et nommé, jamais ajouté ; une valeur qui sort de la déclaration (url, @import, accolade,
 *          balise, point-virgule) est refusée, rien n'est écrit ; aucun jeton applicable, squelette sans `:root` : refus ; usage : exit 2.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { appliquer, executer, lireJetons, jetonsDuSqueletteHtml } from "./appliquer-marque-squelette.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const egal = (lu, attendu, quoi) => { if (JSON.stringify(lu) !== JSON.stringify(attendu)) throw new Error(`${quoi} : attendu ${JSON.stringify(attendu)}, lu ${JSON.stringify(lu)}`); };

const ICI = dirname(fileURLToPath(import.meta.url));
const SQUELETTE = join(ICI, "..", "gabarits", "documents", "dossier-architecture-technique", "SQUELETTE.html");
const T = mkdtempSync(join(tmpdir(), "marque-squelette-"));
const JETONS = ":root {\n  /* marque fictive du client */\n  --blue: #B3124A;\n  --ink: #1A1A2E;\n  --jeton-inconnu: #123456;\n}\n";
writeFileSync(join(T, "jetons.css"), JETONS);
const jouer = (sortie, extra = []) => executer([SQUELETTE, "--jetons", join(T, "jetons.css"), "--sortie", sortie, "--marque", "Client fictif", ...extra]);

check("vert — le squelette du pilot reçoit la marque : 2 jetons posés, 1 ignoré et nommé ; le squelette est conservé hors du bloc posé", () => {
  const sortie = join(T, "a.html");
  const r = jouer(sortie, ["--json"]);
  egal(r.code, 0, "exit");
  const j = JSON.parse(r.sortie);
  egal([j.appliques, j.ignores], [["--blue", "--ink"], ["--jeton-inconnu"]], "jetons");
  const html = readFileSync(sortie, "utf8"), origine = readFileSync(SQUELETTE, "utf8");
  if ((html.match(/<style id="marque-declaree"/g) || []).length !== 1 || !/--blue: #B3124A;/.test(html) || /--jeton-inconnu/.test(html)) throw new Error("bloc de marque absent, en double ou fautif");
  const sansPose = html.replace(/[ \t]*<style id="marque-declaree"[\s\S]*?<\/style>[ \t]*\r?\n?/, "").replace(/[ \t]*<meta name="marque-declaree"[^>]*>[ \t]*\r?\n?/, "");
  egal(sansPose.replace(/\r\n/g, "\n"), origine.replace(/\r\n/g, "\n"), "squelette hors bloc");
});

check("vert — deux sessions, mêmes jetons : le même fichier ; rejouer sur le résultat remplace le bloc au lieu d'en empiler un", () => {
  const a = join(T, "s1.html"), b = join(T, "s2.html"), c = join(T, "s3.html");
  jouer(a); jouer(b);
  egal(readFileSync(a, "utf8") === readFileSync(b, "utf8"), true, "deux sessions, même rendu");
  const r = executer([a, "--jetons", join(T, "jetons.css"), "--sortie", c, "--marque", "Client fictif"]);
  egal(r.code, 0, "exit du rejeu");
  egal(readFileSync(c, "utf8"), readFileSync(a, "utf8"), "rejeu identique, un seul bloc");
  writeFileSync(join(T, "jetons2.css"), ":root { --blue: #006644; }");
  executer([a, "--jetons", join(T, "jetons2.css"), "--sortie", c]);
  const html = readFileSync(c, "utf8");
  if ((html.match(/<style id="marque-declaree"/g) || []).length !== 1 || !/--blue: #006644;/.test(html) || /#B3124A/.test(html)) throw new Error("le second jeu de jetons n'a pas remplacé le premier");
});

check("rouge — une valeur qui sort de la déclaration est refusée et rien n'est écrit : url(), @import, accolade, balise, point-virgule", () => {
  for (const [i, valeur] of ["url(http://exemple.invalid/x.png)", "#fff</style><script>1</script>", "@import 'x'", "expression(alert(1))"].entries()) {
    writeFileSync(join(T, `mauvais${i}.css`), `:root { --blue: ${valeur}; }`);
    const sortie = join(T, `mauvais${i}.html`);
    const r = executer([SQUELETTE, "--jetons", join(T, `mauvais${i}.css`), "--sortie", sortie]);
    if (existsSync(sortie)) throw new Error(`rendu écrit malgré la valeur « ${valeur} »`);
    egal(r.code, 1, `exit pour « ${valeur} »`);
  }
  // une déclaration qui tente de fermer le bloc et d'ouvrir une règle : seule la valeur avant le point-virgule est lue, la règle injectée n'atteint jamais le rendu
  writeFileSync(join(T, "injection.css"), ":root { --blue: red; } body { display: none }");
  const sortie = join(T, "injection.html");
  egal(executer([SQUELETTE, "--jetons", join(T, "injection.css"), "--sortie", sortie]).code, 0, "exit de l'injection");
  const html = readFileSync(sortie, "utf8");
  if (/display:\s*none/.test(html) && !/display:\s*none/.test(readFileSync(SQUELETTE, "utf8"))) throw new Error("la règle injectée est dans le rendu");
});

check("rouge — aucun jeton applicable, squelette sans `:root`, jetons illisibles ou options invalides : refus ou exit 2", () => {
  writeFileSync(join(T, "inconnus.css"), ":root { --zzz: #000; }");
  egal(executer([SQUELETTE, "--jetons", join(T, "inconnus.css"), "--sortie", join(T, "x.html")]).code, 1, "aucun jeton applicable");
  const sans = join(T, "sans-root.html"); writeFileSync(sans, "<html><head><style>body{color:red}</style></head></html>");
  egal(executer([sans, "--jetons", join(T, "jetons.css"), "--sortie", join(T, "y.html")]).code, 1, "squelette sans :root");
  writeFileSync(join(T, "vide.css"), "body { color: red }");
  egal(executer([SQUELETTE, "--jetons", join(T, "vide.css"), "--sortie", join(T, "z.html")]).code, 2, "aucun jeton lu");
  egal(executer([]).code, 2, "sans argument");
  egal(executer([SQUELETTE, "--jetons", join(T, "absent.css"), "--sortie", join(T, "w.html")]).code, 2, "jetons absents");
  egal(executer([SQUELETTE, "--jetons", join(T, "jetons.css"), "--sortie", join(T, "w.html"), "--inconnue"]).code, 2, "option inconnue");
});

check("bornes — la lecture des jetons ignore les commentaires et prend tous les blocs ; le contrat du squelette est son `:root`", () => {
  const m = lireJetons("/* --faux: 1 */ :root { --a: 1px; } .x { --b: #fff }");
  egal([...m], [["--a", "1px"], ["--b", "#fff"]], "jetons lus");
  egal(jetonsDuSqueletteHtml("<style>:root { --a: 1; --b: 2 }</style>").size, 2, "jetons du squelette");
  egal(appliquer("<style>:root{--a:1}</style>", new Map([["--a", "2"]])).appliques, ["--a"], "appliquer pure");
});

try { rmSync(T, { recursive: true, force: true }); } catch { /* verrou toléré */ }
console.log(`\nappliquer-marque-squelette (TF-2873) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);

#!/usr/bin/env node
/**
 * reserver-identifiant.test.mjs — recette de la réservation des numéros de retour (TF-2821, 05/12/2026).
 *
 * Le fait : le 15/11/2026, deux sessions d'un même produit ont pris le premier indice libre et leurs RP-41 se sont croisés ; le 27/11/2026, un second lot de même nom
 * est arrivé au sas avec RT-64 à RT-66 déjà définis. Rouge : sans réservation, deux sessions qui demandent leur numéro avant d'écrire reçoivent le MÊME. Vert : avec elle,
 * la seconde saute les numéros de la première, et les lots du produit (copies du pilot et sas compris) fixent le plancher.
 */
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { reserverIdentifiants } from "./reserver-identifiant.mjs";
import { plusGrandId } from "../gabarits/oracle-lot-retours.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => {
  try { fn(); console.log(`  [PASS] ${nom}`); pass++; }
  catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; }
};
const att = (cond, message) => { if (!cond) throw new Error(message); };

const SCRIPT = fileURLToPath(new URL("./reserver-identifiant.mjs", import.meta.url));
const T = mkdtempSync(join(tmpdir(), "reserver-identifiant-"));
const envDe = (id) => { const e = { ...process.env }; delete e.FORGE_SESSION_ID; delete e.CLAUDE_CODE_SESSION_ID; delete e.CLAUDE_PROJECT_DIR; return id ? { ...e, FORGE_SESSION_ID: id } : e; };
const lancer = (args, id, cwd = T) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: "utf8", env: envDe(id) });
const CORPS = (ids) => `# lot\n\n| Réf | gravité | retour |\n|---|---|---|\n${ids.map((i) => `| ${i} | majeur | un retour |`).join("\n")}\n`;

try {
  // Un produit jetable : forge/retours porte un lot qui définit RT-1 à RT-3 ; le pilot voisin porte une copie (sous pseudonyme) et un lot au sas.
  const produit = join(T, "parc", "ProduitJouet");
  const retours = join(produit, "forge", "retours");
  mkdirSync(retours, { recursive: true });
  writeFileSync(join(retours, "ProduitJouet - RETOURS - 20261201a.md"), CORPS(["RT-1", "RT-2", "RT-3"]), "utf8");

  check("TF-2821 rouge — sans réservation, deux sessions qui lisent le même plancher avant d'écrire prennent le MÊME numéro (le défaut du 15/11)", () => {
    const a = plusGrandId(retours, "RT").max + 1, b = plusGrandId(retours, "RT").max + 1;
    att(a === 4 && b === 4, `A ${a}, B ${b} : le plancher seul ne distingue pas les deux sessions`);
  });

  check("TF-2821 vert — avec la réservation, A reçoit RT-4 à RT-6, B saute ces numéros et reçoit RT-7 ; un lot lu n'est pas modifié", () => {
    const a = lancer(["--famille", "RT", "--nombre", "3", "--produit", produit], "session-A");
    const b = lancer(["--famille", "RT", "--produit", produit], "session-B");
    att(a.status === 0 && a.stdout === "RT-4\nRT-5\nRT-6\n", `A : exit ${a.status}, stdout « ${a.stdout} », stderr « ${a.stderr.trim()} »`);
    att(b.status === 0 && b.stdout === "RT-7\n", `B : exit ${b.status}, stdout « ${b.stdout} », stderr « ${b.stderr.trim()} »`);
    const lignes = readFileSync(join(produit, "forge", "sessions.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((l) => l.origine === "reserver-identifiant");
    att(lignes.length === 4 && lignes[0].session === "session-A" && lignes[0].chemin === "ids/RT-4" && lignes[3].session === "session-B" && lignes[3].chemin === "ids/RT-7", JSON.stringify(lignes));
    att(!existsSync(join(produit, "forge", "sessions.jsonl.lock")), "le verrou n'est pas rendu");
  });

  check("TF-2821 vert — un second appel de la MÊME session rend des numéros neufs (jamais les mêmes), et une autre famille repart de son propre plancher", () => {
    const a2 = lancer(["--famille", "RT", "--produit", produit], "session-A");
    att(a2.stdout === "RT-8\n", `A, second appel : « ${a2.stdout} »`);
    const rp = lancer(["--famille", "RP", "--produit", produit], "session-A");
    att(rp.status === 0 && rp.stdout === "RP-1\n", `famille RP : exit ${rp.status}, « ${rp.stdout} »`);
  });

  check("TF-2821 vert — le plancher lit aussi le pilot : la copie reçue (sous pseudonyme) et le lot remis au sas définissent RT-20 et RT-30", () => {
    const parc = join(T, "parc2");
    const p2 = join(parc, "CalculatriceZorglubZAP"), r2 = join(p2, "forge", "retours");
    const pilot = join(parc, "digit-ai-factory"), boite = join(pilot, "input", "00-retours");
    mkdirSync(r2, { recursive: true }); mkdirSync(join(boite, "old"), { recursive: true }); mkdirSync(join(boite, "_arrivee"), { recursive: true }); mkdirSync(join(pilot, "todo"), { recursive: true });
    writeFileSync(join(T, "_noms.json"), JSON.stringify({ noms: ["Zorglub"], identifiants: [], sigles: [], pseudonymes: { Zorglub: "Client-A" } }), "utf8");
    writeFileSync(join(T, "_prod.json"), JSON.stringify({ produits: { "CalculatriceZorglubZAP": "Produit-01" } }), "utf8");
    writeFileSync(join(r2, "CalculatriceZorglubZAP - RETOURS - 20261201a.md"), CORPS(["RT-5"]), "utf8");
    writeFileSync(join(boite, "old", "Produit-01 - RETOURS - 20261130a.md"), CORPS(["RT-20"]), "utf8");
    writeFileSync(join(boite, "_arrivee", "CalculatriceZorglubZAP - RETOURS - 20261201b.md"), CORPS(["RT-30"]), "utf8");
    const env = { ...envDe("session-C"), FORGE_ROOT: parc, FORGE_NOMS_INTERDITS: join(T, "_noms.json"), FORGE_PRODUITS_PSEUDO: join(T, "_prod.json") };
    const r = spawnSync(process.execPath, [SCRIPT, "--famille", "RT", "--produit", p2], { encoding: "utf8", env });
    att(r.status === 0 && r.stdout === "RT-31\n" && /pilot et sas compris/.test(r.stderr), `exit ${r.status}, stdout « ${r.stdout} », stderr « ${r.stderr.trim()} »`);
  });

  check("TF-2821 rouge — hors d'un produit, sans session identifiée, famille ou nombre mal formés : exit 2, rien d'écrit", () => {
    const hors = join(T, "hors-produit"); mkdirSync(hors, { recursive: true });
    const h = lancer(["--famille", "RT", "--produit", hors], "session-A", hors);
    att(h.status === 2 && h.stdout === "" && /n'est pas un produit/.test(h.stderr), `hors produit : ${h.status} ${h.stderr}`);
    const s = lancer(["--famille", "RT", "--produit", produit], null);
    att(s.status === 2 && /session identifiée/.test(s.stderr) && s.stdout === "", `sans session : ${s.status} ${s.stderr}`);
    const f = lancer(["--famille", "X", "--produit", produit], "session-A");
    att(f.status === 2 && /--famille attend/.test(f.stderr), `famille : ${f.status} ${f.stderr}`);
    const n = lancer(["--famille", "RT", "--nombre", "0", "--produit", produit], "session-A");
    att(n.status === 2 && /--nombre attend/.test(n.stderr), `nombre : ${n.status} ${n.stderr}`);
    const o = lancer(["--hasard", "x"], "session-A");
    att(o.status === 2 && /option inconnue/.test(o.stderr) && /Usage/.test(o.stderr), `option : ${o.status} ${o.stderr}`);
  });

  check("TF-2821 vert — `--help` imprime l'usage et sort en 0, sans rien réserver", () => {
    const avant = readFileSync(join(produit, "forge", "sessions.jsonl"), "utf8");
    const r = lancer(["--help"], "session-A");
    att(r.status === 0 && /Usage/.test(r.stdout) && r.stderr === "", `exit ${r.status}, stderr « ${r.stderr} »`);
    att(readFileSync(join(produit, "forge", "sessions.jsonl"), "utf8") === avant, "le registre a changé");
  });

  check("TF-2821 vert — le module : une réservation expirée (session morte depuis 30 minutes) ne compte plus", () => {
    const p3 = join(T, "parc3", "Produit3"), r3 = join(p3, "forge", "retours");
    mkdirSync(r3, { recursive: true });
    writeFileSync(join(r3, "Produit3 - RETOURS - 20261201a.md"), CORPS(["RT-2"]), "utf8");
    const vieille = { schema: "pilot/sessions@1", ev: "revendique", session: "session-morte", ts: new Date(Date.now() - 30 * 60_000).toISOString(), chemin: "ids/RT-50", origine: "reserver-identifiant" };
    writeFileSync(join(p3, "forge", "sessions.jsonl"), JSON.stringify(vieille) + "\n", "utf8");
    const r = reserverIdentifiants({ famille: "RT", produit: p3, session: { id: "session-D", source: "essai" } });
    att(r.ids[0] === "RT-3", `rendu ${r.ids[0]} : une réservation expirée compte encore`);
  });
} finally {
  try { rmSync(T, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* verrou toléré */ }
}

console.log(`\nTF-2821 (réservation des identifiants de retour) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);

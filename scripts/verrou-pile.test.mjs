#!/usr/bin/env node
/**
 * verrou-pile.test.mjs — recette du verrou de pile (TF-2961, 01/12/2026), à double sens, sur produits jetables.
 *
 * Le fait : le 30/11/2026, deux sessions vivantes d'un même produit partageaient sa pile docker locale ; une série `make test` a rendu 6 échecs
 * pendant que l'autre session modifiait un fichier monté, et exit 0 rejouée sur pile calme. Le verrou de pile est une revendication du registre
 * des sessions (`forge/sessions.jsonl`) : cette recette joue la commande réelle, deux sessions, et lit le registre.
 *
 *   · poser : la revendication `pile/<nom>` (origine verrou-pile) porte la série et les dossiers montés ; `--lire` la montre à une autre session ;
 *   · REFUS : une autre session vivante tient la même pile (exit 1, sa série et son heure nommées, rien d'écrit) ; une autre pile, ou une session
 *     expirée (15 minutes sans preuve de vie), ne refuse pas ;
 *   · `--executer` : le verrou tient PENDANT la série (lu depuis la série même), se libère à sa fin, et le code de la série est rendu ;
 *   · `--compose` : les volumes « ./dossier:/conteneur » et « source: ./dossier » deviennent les dossiers montés, les chemins hors racine sont écartés ;
 *   · usage : sans mode, option inconnue, hors d'un produit, sans session identifiée → exit 2.
 * L'avertissement d'écriture (PreToolUse) est joué par oracles/hook-sessions.test.mjs.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const OUTIL = join(ICI, "verrou-pile.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => {
  try { fn(); console.log(`  [PASS] ${nom}`); pass++; }
  catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; }
};
const att = (cond, message) => { if (!cond) throw new Error(message); };
const T = mkdtempSync(join(tmpdir(), "verrou-pile-"));
const A = "aaaa1111-0000-4000-8000-000000000001", B = "bbbb2222-0000-4000-8000-000000000002";
const envDe = (id) => { const e = { ...process.env }; delete e.FORGE_SESSION_ID; delete e.CLAUDE_CODE_SESSION_ID; delete e.CLAUDE_PROJECT_DIR; return id ? { ...e, FORGE_SESSION_ID: id } : e; };
const verrou = (id, args, cwd, plus = {}) => spawnSync(process.execPath, [OUTIL, ...args], { encoding: "utf8", env: { ...envDe(id), ...plus }, ...(cwd ? { cwd } : {}) });
const produit = (nom) => { const p = join(T, nom); mkdirSync(join(p, "forge"), { recursive: true }); return p; };
const registre = (p) => (existsSync(join(p, "forge", "sessions.jsonl")) ? readFileSync(join(p, "forge", "sessions.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const piles = (p) => registre(p).filter((l) => l.origine === "verrou-pile");

try {
  const P = produit("p1");
  check("poser — la revendication `pile/docker` (origine verrou-pile) porte la série et les dossiers montés, au registre du produit", () => {
    const r = verrou(A, ["--poser", "--serie", "make test", "--monte", "backend", "--monte", "frontend/src", "--produit", P]);
    att(r.status === 0 && /posé/.test(r.stderr), `exit ${r.status} ${r.stderr}`);
    const l = piles(P);
    att(l.length === 1 && l[0].ev === "revendique" && l[0].session === A && l[0].chemin === "pile/docker" && l[0].pile === "docker" && l[0].serie === "make test"
      && l[0].monte.join() === "backend,frontend/src", JSON.stringify(l));
  });
  check("lire — une AUTRE session voit le verrou : la pile, la session, la série, les dossiers montés ; --json porte les mêmes faits", () => {
    const r = verrou(B, ["--lire", "--produit", P]);
    att(r.status === 0 && /pile « docker » tenue par la session aaaa1111/.test(r.stdout) && /série « make test »/.test(r.stdout) && /backend, frontend\/src/.test(r.stdout), r.stdout);
    const j = JSON.parse(verrou(B, ["--lire", "--json", "--produit", P]).stdout);
    att(j.verrous.length === 1 && j.verrous[0].serie === "make test" && j.verrous[0].monte.length === 2, JSON.stringify(j));
  });
  check("REFUS rouge — une autre session vivante tient la même pile : exit 1, sa série nommée, RIEN d'écrit au registre", () => {
    const avant = registre(P).length;
    const r = verrou(B, ["--poser", "--serie", "make test-e2e", "--monte", "backend", "--produit", P]);
    att(r.status === 1 && /REFUS/.test(r.stderr) && /aaaa1111/.test(r.stderr) && /make test/.test(r.stderr), `exit ${r.status} ${r.stderr}`);
    att(registre(P).length === avant, "le refus a écrit une ligne");
  });
  check("vert — une autre pile n'est pas refusée ; la session qui TIENT la pile la repose (série à jour, jamais un refus)", () => {
    const autre = verrou(B, ["--poser", "--pile", "e2e", "--serie", "make e2e", "--produit", P]);
    att(autre.status === 0, `autre pile : exit ${autre.status} ${autre.stderr}`);
    const encore = verrou(A, ["--poser", "--serie", "make test (reprise)", "--monte", "backend", "--produit", P]);
    att(encore.status === 0 && /déjà tenu, mis à jour/.test(encore.stderr), `reprise : exit ${encore.status} ${encore.stderr}`);
    att(JSON.parse(verrou(B, ["--lire", "--pile", "docker", "--json", "--produit", P]).stdout).verrous[0].serie === "make test (reprise)", "la série n'est pas à jour");
  });
  check("libérer — la session libère sa pile ; la pile est libre pour les autres ; libérer ce qu'on ne tient pas le dit, sans rien écrire", () => {
    const r = verrou(A, ["--liberer", "--produit", P]);
    att(r.status === 0 && /libéré/.test(r.stdout), `${r.status} ${r.stdout}${r.stderr}`);
    const lu = JSON.parse(verrou(B, ["--lire", "--pile", "docker", "--json", "--produit", P]).stdout);
    att(lu.verrous.length === 0, JSON.stringify(lu));
    const avant = registre(P).length;
    const encore = verrou(A, ["--liberer", "--produit", P]);
    att(encore.status === 0 && /ne tenait pas/.test(encore.stdout) && registre(P).length === avant, `${encore.stdout} ${registre(P).length}/${avant}`);
    att(verrou(B, ["--poser", "--serie", "reprise par B", "--produit", P]).status === 0, "la pile libérée n'est pas reprenable");
  });

  const P2 = produit("p2");
  check("expiration — le verrou d'une session sans preuve de vie depuis 30 minutes ne refuse plus (la série d'une session morte ne tient pas la pile)", () => {
    const vieille = { schema: "pilot/sessions@1", ev: "revendique", session: A, ts: new Date(Date.now() - 30 * 60_000).toISOString(), chemin: "pile/docker", origine: "verrou-pile", pile: "docker", serie: "make test", monte: ["backend"] };
    writeFileSync(join(P2, "forge", "sessions.jsonl"), JSON.stringify(vieille) + "\n", "utf8");
    att(JSON.parse(verrou(B, ["--lire", "--json", "--produit", P2]).stdout).verrous.length === 0, "un verrou expiré est lu comme tenu");
    att(verrou(B, ["--poser", "--serie", "make test", "--produit", P2]).status === 0, "un verrou expiré refuse");
  });

  const P3 = produit("p3");
  check("--executer — le verrou tient PENDANT la série (lu depuis la série), se libère à sa fin, et le code de la série est rendu", () => {
    const marque = join(T, "pendant.json");
    const lecteur = join(T, "lecteur.mjs");
    writeFileSync(lecteur, `import { readFileSync, writeFileSync } from "node:fs";\nconst l = readFileSync(${JSON.stringify(join(P3, "forge", "sessions.jsonl"))}, "utf8").split("\\n").filter(Boolean).map((x) => JSON.parse(x)).filter((x) => x.origine === "verrou-pile");\nwriteFileSync(${JSON.stringify(marque)}, JSON.stringify(l));\nprocess.exit(3);\n`, "utf8");
    const r = verrou(A, ["--executer", "--monte", "src", "--produit", P3, "--", process.execPath, lecteur]);
    att(r.status === 3, `le code de la série (3) n'est pas rendu : exit ${r.status} ${r.stderr}`);
    const pendant = JSON.parse(readFileSync(marque, "utf8"));
    att(pendant.length === 1 && pendant[0].ev === "revendique" && pendant[0].serie.includes("lecteur.mjs") && pendant[0].monte.join() === "src", `pendant la série : ${JSON.stringify(pendant)}`);
    att(JSON.parse(verrou(B, ["--lire", "--json", "--produit", P3]).stdout).verrous.length === 0, "le verrou n'est pas libéré après la série en échec");
    const l = registre(P3).filter((x) => x.chemin === "pile/docker").map((x) => x.ev);
    att(l.join() === "revendique,libere", l.join());
  });
  check("--executer — une série LONGUE garde sa session vivante : un battement de vie s'écrit pendant qu'elle tourne (sans lui, 15 minutes de silence feraient tomber le verrou en pleine série)", () => {
    const P7 = produit("p7");
    const r = verrou(A, ["--executer", "--produit", P7, "--", process.execPath, "-e", "setTimeout(() => {}, 1800)"], undefined, { FORGE_VERROU_PILE_BATTEMENT_MS: "300" });
    att(r.status === 0, `exit ${r.status} ${r.stderr}`);
    const vies = registre(P7).filter((l) => l.ev === "vie" && l.session === A).length;
    att(vies >= 2, `battements de vie écrits pendant la série : ${vies} (attendu 2 au moins sur 1,8 s à 0,3 s)`);
    att(registre(P7).filter((l) => l.chemin === "pile/docker").map((l) => l.ev).join() === "revendique,libere", "le verrou n'est pas libéré à la fin");
  });
  check("--executer rouge — une pile tenue par une autre session : la série n'est PAS lancée (exit 1, aucun effet de bord)", () => {
    const P4 = produit("p4");
    att(verrou(A, ["--poser", "--serie", "série de A", "--produit", P4]).status === 0, "pose de A");
    const effet = join(T, "effet.txt");
    const r = verrou(B, ["--executer", "--produit", P4, "--", process.execPath, "-e", `require("fs").writeFileSync(${JSON.stringify(effet)}, "joue")`]);
    att(r.status === 1 && /REFUS/.test(r.stderr) && !existsSync(effet), `exit ${r.status}, effet ${existsSync(effet)} ${r.stderr}`);
  });

  check("--compose — les volumes `./dossier:/conteneur` et `source: ./dossier` deviennent les dossiers montés ; un chemin hors racine ou absolu est écarté", () => {
    const P5 = produit("p5");
    writeFileSync(join(P5, "docker-compose.yml"), [
      "services:", "  api:", "    volumes:", "      - ./backend:/app", "      - ./frontend/src:/usr/src:ro", "      - \"./conf:/etc/conf\"", "      - pgdata:/var/lib/postgresql",
      "      - ../hors-racine:/x", "      - /abs/ailleurs:/y", "  web:", "    volumes:", "      - type: bind", "        source: ./web", "        target: /srv", ""].join("\n"), "utf8");
    const r = verrou(A, ["--poser", "--serie", "make test", "--compose", "docker-compose.yml", "--produit", P5]);
    att(r.status === 0, `${r.status} ${r.stderr}`);
    att(piles(P5)[0].monte.join() === "backend,conf,frontend/src,web", `monte lu : ${piles(P5)[0].monte}`);
    const sans = produit("p6");
    const r2 = verrou(A, ["--poser", "--serie", "make test", "--produit", sans]);
    att(r2.status === 0 && /AUCUN dossier monté déclaré/.test(r2.stderr), `un verrou sans dossier monté doit le dire : ${r2.stderr}`);
  });

  check("usage — sans mode, option inconnue, hors d'un produit, sans session identifiée : exit 2, rien d'écrit", () => {
    att(verrou(A, ["--produit", P]).status === 2, "sans mode");
    att(verrou(A, ["--hasard", "x", "--produit", P]).status === 2, "option inconnue");
    const hors = join(T, "hors-produit"); mkdirSync(hors, { recursive: true });
    const h = verrou(A, ["--poser", "--serie", "x", "--produit", hors]);
    att(h.status === 2 && /n'est sous aucun produit/.test(h.stderr), `hors produit : ${h.status} ${h.stderr}`);
    const avant = registre(P).length;
    const s = verrou(null, ["--poser", "--serie", "x", "--produit", P]);
    att(s.status === 2 && /session identifiée/.test(s.stderr) && registre(P).length === avant, `sans session : ${s.status} ${s.stderr}`);
    att(verrou(A, ["--poser", "--produit", P]).status === 2, "--poser sans --serie");
  });
} finally {
  try { rmSync(T, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* verrou toléré */ }
}
console.log(`\nverrou-pile (TF-2961) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);

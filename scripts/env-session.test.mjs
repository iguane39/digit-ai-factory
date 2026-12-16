#!/usr/bin/env node
/**
 * env-session.test.mjs — recette de `env-session.mjs`, la voie que propose le refus de `oracles\hook-gardes-commande.mjs` (TF-2721, 22/11/2026).
 *
 * Sens vert : le relevé rend les variables ordinaires en clair, `--noms` rend les seuls noms, `--var` rend une variable ordinaire, `--presente` répond oui ou non.
 * Sens rouge : AUCUNE valeur de jeton (par le nom de la variable ou par la forme de la valeur) n'apparaît sur la sortie standard ni sur la sortie d'erreur, quelle
 * que soit l'option ; une longueur de valeur n'est jamais révélée ; un usage faux est refusé. Les valeurs sont FICTIVES : aucune vraie variable n'est lue pour la preuve.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { aMasquer, MASQUE, nomSecret, principal, releve, valeurAffichable, valeurJeton } from "./env-session.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "env-session.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (c, m) => { if (!c) throw new Error(m); };

// Des valeurs FICTIVES, reconnaissables : si l'une d'elles sort, le script a fui.
const ENV = {
  FORGE_ROOT: "C:\\dev",
  CLAUDE_CODE_MESSAGING_TOKEN: "jeton-fictif-messagerie-0001",
  MON_API_KEY: "cle-fictive-0002",
  PASSWORD_BASE: "mdp-fictif-0003",
  SANS_NOM_EVOCATEUR: "ghp_fictifFICTIFfictifFICTIF0004abcdef",
  VALEUR_OPAQUE: "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789fictif",
  GIT_AUTHOR_NAME: "Auteur Fictif",
  VIDE: "",
  NODE_ENV: "test",
};
const FUITES = ["jeton-fictif-messagerie-0001", "cle-fictive-0002", "mdp-fictif-0003", "ghp_fictif", "AbCdEfGhIjKlMnOp"];
const lancer = (args) => { const e = { ...ENV, PATH: process.env.PATH, SystemRoot: process.env.SystemRoot }; const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", env: e }); return { code: r.status, out: r.stdout || "", err: r.stderr || "" }; };

check("vert — le relevé rend les variables ordinaires en clair (FORGE_ROOT, NODE_ENV, un nom en AUTHOR n'est pas un secret) et une variable vide reste vide", () => {
  const r = lancer([]);
  att(r.code === 0 && /^FORGE_ROOT=C:\\dev$/m.test(r.out) && /^NODE_ENV=test$/m.test(r.out) && /^GIT_AUTHOR_NAME=Auteur Fictif$/m.test(r.out), r.out.slice(0, 300));
  att(/^VIDE=$/m.test(r.out), "une variable vide n'est pas rendue vide");
});
check("rouge — aucune valeur de jeton ne sort, ni par le nom de la variable, ni par la forme de la valeur, dans aucune option", () => {
  for (const args of [[], ["--noms"], ["--var", "CLAUDE_CODE_MESSAGING_TOKEN"], ["--var", "SANS_NOM_EVOCATEUR"], ["--var", "VALEUR_OPAQUE"], ["--filtre", "KEY"], ["--filtre", "token"], ["--presente", "MON_API_KEY"]]) {
    const r = lancer(args);
    for (const f of FUITES) att(!r.out.includes(f) && !r.err.includes(f), `${args.join(" ") || "(sans option)"} : « ${f} » est sorti`);
  }
  const rel = lancer([]).out;
  att(rel.includes(`CLAUDE_CODE_MESSAGING_TOKEN=${MASQUE}`) && rel.includes(`SANS_NOM_EVOCATEUR=${MASQUE}`) && rel.includes(`VALEUR_OPAQUE=${MASQUE}`), "les jetons ne sont pas remplacés par le masque");
  att(!/\*{9,}|\*{7}$/m.test(rel.replace(/\*{8}/g, "")), "la longueur d'une valeur est révélée par le masque");
});
check("vert — `--noms` rend les seuls noms ; `--var` rend une variable ordinaire et dit « absente » pour une inconnue ; `--presente` rend oui (exit 0) ou non (exit 1)", () => {
  const n = lancer(["--noms"]); att(n.out.split("\n").includes("FORGE_ROOT") && !/=/.test(n.out), `noms : ${n.out.slice(0, 200)}`);
  att(lancer(["--var", "NODE_ENV"]).out.trim() === "NODE_ENV=test", "--var d'une variable ordinaire");
  att(/absente/.test(lancer(["--var", "N_EXISTE_PAS"]).out), "--var d'une variable inconnue");
  const oui = lancer(["--presente", "MON_API_KEY"]), non = lancer(["--presente", "N_EXISTE_PAS"]), vide = lancer(["--presente", "VIDE"]);
  att(oui.code === 0 && oui.out.trim() === "oui" && non.code === 1 && non.out.trim() === "non" && vide.code === 1, `presente : ${oui.code}/${non.code}/${vide.code}`);
});
check("le jugement : nom évocateur, forme de jeton (préfixes, valeur opaque de 32 caractères et plus), chemin et phrase jamais pris pour un jeton", () => {
  for (const n of ["X_TOKEN", "GITHUB_PAT", "AWS_SECRET_ACCESS_KEY", "DB_PASSWORD", "MA_CLE_API_KEY", "SIGNING_KEY"]) att(nomSecret(n), `${n} n'est pas jugé secret`);
  for (const n of ["FORGE_ROOT", "GIT_AUTHOR_NAME", "PATH", "NODE_ENV", "KEYBOARD_LAYOUT"]) att(!nomSecret(n), `${n} est jugé secret`);
  att(valeurJeton("ghp_abcdefghijklmnop") && valeurJeton("github_pat_abcdef") && valeurJeton("sk-abcdefghij") && valeurJeton("eyJhbGciOiJIUzI1NiJ9.x") && valeurJeton("A".repeat(40)), "une forme de jeton n'est pas reconnue");
  att(!valeurJeton("C:\\Users\\x\\un\\chemin\\assez\\long\\pour\\depasser\\trente-deux") && !valeurJeton("une phrase ordinaire avec des espaces et plus de trente-deux caractères"), "un chemin ou une phrase est pris pour un jeton");
  att(aMasquer("X_TOKEN", "a") && !aMasquer("FORGE_ROOT", "C:\\dev") && valeurAffichable("VIDE", "") === "", "aMasquer / valeurAffichable");
  const r = releve({ B: "2", A: "1", T_TOKEN: "x" }, { filtre: "t" });
  att(r.lignes.join("|") === `T_TOKEN=${MASQUE}` && r.total === 1, `filtre : ${r.lignes}`);
});
// C-04 (œil critique du 16/12/2026) : une chaîne de connexion, une URL de base ou une URL à signature d'accès s'affichaient en clair (nom ou valeur non reconnus).
check("rouge C-04 — DATABASE_URL, *_CONNECTION_STRING, *_SAS_URL, DB_PWD, *_DSN sont des noms de secret ; une valeur `://utilisateur:mdp@`, `AccountKey=`, `sig=`, `password=` est masquée sous un nom banal", () => {
  for (const n of ["DATABASE_URL", "AZURE_STORAGE_CONNECTION_STRING", "BLOB_SAS_URL", "DB_PWD", "SENTRY_DSN", "SAS_URL", "ConnectionStrings__Default_CONNECTION_STRING"]) att(nomSecret(n), `${n} n'est pas jugé secret`);
  for (const [nom, valeur] of [["MA_BASE", "postgres://app:mdp-fictif-0005@db.exemple.invalide:5432/base"], ["STOCKAGE", "DefaultEndpointsProtocol=https;AccountName=fictif;AccountKey=cle-fictive-0006;EndpointSuffix=core.invalide"],
    ["LIEN_BLOB", "https://fictif.invalide/c/f.csv?sv=2024&sig=signature-fictive-0007"], ["CHAINE", "Server=db.invalide;User=app;Password=mdp-fictif-0008;"], ["CHAINE_MIN", "server=db.invalide;password=mdp-fictif-0009"]]) {
    att(aMasquer(nom, valeur) && valeurAffichable(nom, valeur) === MASQUE, `${nom} : « ${valeur.slice(0, 30)}… » n'est pas masquée`);
  }
  const rel = releve({ DATABASE_URL: "postgres://x", MA_BASE: "postgres://app:mdp-fictif-0005@db.exemple.invalide/base", LIEN_BLOB: "https://f.invalide/a?sig=zz" }).lignes.join("\n");
  att(!/mdp-fictif|postgres:\/\/x|sig=zz/.test(rel), `une valeur est sortie : ${rel}`);
});
check("vert C-04 — PWD et OLDPWD (dossier courant), une URL sans identifiants, un chemin, SASS_LOADER, un nom en DSNS ne sont pas des secrets", () => {
  for (const n of ["PWD", "OLDPWD", "SASS_PATH", "TRANSAS", "KEYBOARD_LAYOUT"]) att(!nomSecret(n), `${n} est jugé secret`);
  for (const [nom, valeur] of [["API_URL", "https://exemple.invalide/api"], ["DEPOT", "https://github.com/iguane39/digit-ai-factory.git"], ["PWD", "C:\\dev\\digit-ai-factory"], ["MA_BASE_SANS_MDP", "postgres://db.exemple.invalide:5432/base"], ["COURRIEL", "nom@exemple.invalide"]]) {
    att(!aMasquer(nom, valeur) && valeurAffichable(nom, valeur) === valeur, `${nom} est masquée à tort`);
  }
});
check("rouge — usage faux : option inconnue, valeur manquante (exit 2), et `principal` n'écrit rien sur la sortie d'erreur en usage normal", () => {
  att(lancer(["--tout"]).code === 2 && lancer(["--var"]).code === 2 && lancer(["--presente"]).code === 2, "un usage faux est accepté");
  const sorties = []; principal(["--noms"], { A: "1" }, (t) => sorties.push(t), () => { throw new Error("écrit sur la sortie d'erreur"); });
  att(sorties.join() === "A", "principal --noms");
});

// ---------------------------------------------------------------------------------------------------
// TF-3099 (06/12/2026) — `--executer NOM -- <commande>` : la valeur d'une variable d'un fichier d'environnement va au SEUL sous-processus
// ---------------------------------------------------------------------------------------------------
// Les valeurs sont FICTIVES et le fichier est écrit ici, dans un dossier jetable : aucun vrai `.env` n'est lu.
const dossier = mkdtempSync(join(tmpdir(), "env-session-executer-"));
const JETON = "jeton-fictif-railway-0007", AUTRE = "autre-valeur-fictive-0008";
writeFileSync(join(dossier, ".env"), `RAILWAY_API_TOKEN=${JETON}\nAUTRE_VARIABLE=${AUTRE}\nVIDE=\n`);
writeFileSync(join(dossier, "ailleurs.env"), `RAILWAY_API_TOKEN=${JETON}\n`);
const executer = (args, cwd = dossier) => { const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", cwd, env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot } }); return { code: r.status, out: r.stdout || "", err: r.stderr || "" }; };
const enfant = (code) => ["--", process.execPath, "-e", code];

check("vert TF-3099 — la commande reçoit la variable nommée (fichier `.env` du dossier courant par défaut), jamais les autres variables du fichier", () => {
  const r = executer(["--executer", "RAILWAY_API_TOKEN", ...enfant(`console.log(process.env.RAILWAY_API_TOKEN === "${JETON}" ? "recu" : "absent"); console.log(process.env.AUTRE_VARIABLE === undefined ? "autre-absente" : "autre-presente")`)]);
  att(r.code === 0 && /^recu$/m.test(r.out) && /^autre-absente$/m.test(r.out), `exit ${r.code} : ${r.out.slice(0, 120)} | ${r.err.slice(0, 120)}`);
});
check("rouge TF-3099 — aucune trace de la valeur : une commande qui l'affiche, sur la sortie standard ou d'erreur, la rend masquée ; l'avis ne cite que le NOM", () => {
  const r = executer(["--executer", "RAILWAY_API_TOKEN", ...enfant(`console.log("v=" + process.env.RAILWAY_API_TOKEN); console.error("e=" + process.env.RAILWAY_API_TOKEN)`)]);
  att(!r.out.includes(JETON) && !r.err.includes(JETON), "la valeur est sortie");
  att(r.out.includes(`v=${MASQUE}`) && r.err.includes(`e=${MASQUE}`), `masque absent : ${r.out.slice(0, 80)} | ${r.err.slice(0, 160)}`);
  att(/RAILWAY_API_TOKEN/.test(r.err), "l'avis ne nomme pas la variable passée");
});
check("vert TF-3099 — `--depuis` désigne un autre fichier, plusieurs noms séparés par des virgules, et le code de sortie du processus est rendu", () => {
  const a = executer(["--executer", "RAILWAY_API_TOKEN", "--depuis", join(dossier, "ailleurs.env"), ...enfant(`process.exit(process.env.RAILWAY_API_TOKEN === "${JETON}" ? 7 : 1)`)], tmpdir());
  att(a.code === 7, `--depuis : exit ${a.code} : ${a.err.slice(0, 160)}`);
  const b = executer(["--executer", "RAILWAY_API_TOKEN,AUTRE_VARIABLE", ...enfant(`process.exit(process.env.AUTRE_VARIABLE === "${AUTRE}" ? 0 : 1)`)]);
  att(b.code === 0, `deux noms : exit ${b.code} : ${b.err.slice(0, 160)}`);
});
check("rouge TF-3099 — un nom absent ou vide, un fichier illisible : exit 1 sans lancer la commande et sans une seule valeur sur la sortie d'erreur", () => {
  for (const [args, cwd] of [[["--executer", "N_EXISTE_PAS"], dossier], [["--executer", "VIDE"], dossier], [["--executer", "RAILWAY_API_TOKEN", "--depuis", join(dossier, "inexistant.env")], dossier], [["--executer", "RAILWAY_API_TOKEN"], tmpdir()]]) {
    const r = executer([...args, ...enfant('console.log("lancee")')], cwd);
    att(r.code === 1 && !/lancee/.test(r.out), `${args.join(" ")} : exit ${r.code}, commande lancée : ${r.out.slice(0, 60)}`);
    for (const f of [JETON, AUTRE]) att(!r.out.includes(f) && !r.err.includes(f), `${args.join(" ")} : « ${f} » est sorti`);
  }
});
check("rouge TF-3099 — usage faux : `--executer` sans nom, sans commande après `--`, option inconnue (exit 2) ; la commande, elle, garde ses propres options", () => {
  for (const args of [["--executer", "--", "node"], ["--executer", "RAILWAY_API_TOKEN"], ["--executer", "RAILWAY_API_TOKEN", "--tout", "--", "node"], ["--executer", "RAILWAY_API_TOKEN", "--depuis"]]) {
    att(executer(args).code === 2, `« ${args.join(" ")} » n'est pas refusé (exit ${executer(args).code})`);
  }
  const r = executer(["--executer", "RAILWAY_API_TOKEN", ...enfant('console.log(process.argv.slice(1).join(","))'), "--", "--var", "x"]);
  att(r.code === 0 && /--var,x/.test(r.out), `les options après \`--\` sont celles de la commande : ${r.out.slice(0, 80)} | ${r.err.slice(0, 120)}`);
});
rmSync(dossier, { recursive: true, force: true });

console.log(`\nenv-session (TF-2721, TF-3099) : ${pass} PASS, ${fail} FAIL — cas rouges : jeton par le nom, jeton par la forme, longueur non révélée, usage faux, valeur passée jamais affichée`);
process.exit(fail ? 1 : 0);

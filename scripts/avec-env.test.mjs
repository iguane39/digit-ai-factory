#!/usr/bin/env node
/**
 * avec-env.test.mjs — recette de `avec-env.mjs`, la voie qui passe une clé à un processus sans l'afficher (TF-2861, 05/12/2026 ;
 * fiche d'accès locale : TF-2990).
 *
 * Sens vert : le processus reçoit les variables (le test le prouve par une sortie qui ne porte PAS la valeur : « présent », la
 * longueur), `--cles` restreint ce qui passe, le code de sortie du processus est rendu, une valeur banale (nombre, adresse sans
 * identifiants) n'est pas masquée, la fiche d'accès locale pose ACCES_IDENTIFIANT, ACCES_MOT_DE_PASSE et ACCES_ROLE.
 * Sens rouge : un processus qui AFFICHE la valeur (sortie standard, sortie d'erreur, forme échappée JSON, forme encodée pour une
 * adresse, valeur coupée en deux écritures) ne la fait jamais sortir ; une clé absente, un fichier illisible, un compte inconnu,
 * un compte en double, une valeur non renseignée sont refusés sans citer une valeur ; un usage faux rend 2.
 * Les fixtures sont FICTIVES (valeurs « FAUX- »), écrites dans un dossier temporaire : aucun vrai `.env` n'est lu.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { aMasquer, masquerValeurs } from "./avec-env.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "avec-env.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const attendre = (cond, msg) => { if (!cond) throw new Error(msg); };

// Des valeurs FICTIVES, reconnaissables : si l'une d'elles sort, le geste a fui.
const MDP = "FAUX-mdp-ne-pas-utiliser-0001";
const CLE = "FAUX-cle-ne-pas-utiliser-0002";
const AVEC_ESPACES = "FAUX valeur avec espaces & signes=0003";
const SPECIAL = 'FAUX"guillemets"et/barre-0004';
const COURTE = "ab1";
const PUBLIC = "8080";
const ADRESSE = "https://localhost:3000/api";
const FAUX_ACCES = ["FAUX-mdp-acces-demo-0005", "FAUX-mdp-acces-admin-0006", "FAUX-cle-acces-0007"];
const TOUTES = [MDP, CLE, AVEC_ESPACES, SPECIAL, ...FAUX_ACCES];

const dossier = mkdtempSync(join(tmpdir(), "avec-env-"));
const env = join(dossier, ".env");
writeFileSync(env, [
  "# fixture fictive", `SMTP_PASSWORD=${MDP}`, `export API_KEY="${CLE}"`, `NOTE_LONGUE='${AVEC_ESPACES}'`, `SPECIAL_SECRET=${SPECIAL}`,
  `PIN_SECRET=${COURTE}`, `PORT=${PUBLIC}`, `API_URL=${ADRESSE}`, "VIDE=",
].join("\r\n") + "\r\n", "utf8");
const fiche = join(dossier, "ACCES-TEST.local.md");
writeFileSync(fiche, [
  "> **FICHE LOCALE — elle porte des VALEURS**", "",
  "| Compte | Identifiant | Rôle | Mot de passe | Adresse | Essai de connexion |", "|---|---|---|---|---|---|",
  `| démo | \`demo\` | lecteur | \`${FAUX_ACCES[0]}\` | https://exemple.invalide/connexion | ouvrir https://exemple.invalide/connexion, saisir l'identifiant puis le mot de passe de cette ligne |`,
  `| admin | \`admin\` | administrateur | \`${FAUX_ACCES[1]}\` | https://exemple.invalide/admin | ouvrir https://exemple.invalide/admin, saisir l'identifiant puis le mot de passe de cette ligne |`,
  `| autre | \`demo2\` | lecteur | (non renseignée : DEMO2_PASSWORD) | adresse non renseignée | adresse non renseignée : rien à essayer |`,
  "", "| Service | Clé |", "|---|---|", `| api | \`${FAUX_ACCES[2]}\` |`, "",
].join("\n"), "utf8");
const ficheDouble = join(dossier, "ACCES-DOUBLE.local.md");
writeFileSync(ficheDouble, ["| Identifiant | Mot de passe |", "|---|---|", "| `demo` | `FAUX-aaaa-0008` |", "| `demo` | `FAUX-bbbb-0009` |", ""].join("\n"), "utf8");
TOUTES.push("FAUX-aaaa-0008", "FAUX-bbbb-0009");

let toutLu = "";
const jouer = (args, { env: sup = {} } = {}) => {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", env: { ...process.env, ...sup } });
  toutLu += (r.stdout || "") + (r.stderr || "");
  return { code: r.status, out: r.stdout || "", err: r.stderr || "" };
};
/** Une commande de test : node -e <code>, qui reçoit les variables. */
const noeud = (code) => [process.execPath, "-e", code];

try {
  // ---- le processus reçoit les variables, sans que la valeur sorte
  check("vert — le processus reçoit les variables du fichier (preuve par « présent » et la longueur, jamais la valeur)", () => {
    const r = jouer([env, "--", ...noeud("console.log(process.env.SMTP_PASSWORD ? 'présent:' + process.env.SMTP_PASSWORD.length : 'absent')")]);
    attendre(r.code === 0, `exit ${r.code} : ${r.err}`);
    attendre(r.out.trim() === `présent:${MDP.length}`, `sortie : ${r.out}`);
    attendre(/SMTP_PASSWORD/.test(r.err) && /variable\(s\) dans l'environnement/.test(r.err), `l'avis des noms manque : ${r.err}`);
  });
  check("vert — une clé exportée entre guillemets et une valeur à espaces passent telles quelles", () => {
    const r = jouer([env, "--cles", "API_KEY,NOTE_LONGUE", "--", ...noeud("console.log(process.env.API_KEY.length, process.env.NOTE_LONGUE.length)")]);
    attendre(r.code === 0 && r.out.trim() === `${CLE.length} ${AVEC_ESPACES.length}`, `exit ${r.code} : ${r.out} ${r.err}`);
  });
  check("vert — --cles restreint : une clé non demandée n'est pas dans l'environnement du processus", () => {
    const r = jouer([env, "--cles", "API_KEY", "--", ...noeud("console.log(process.env.SMTP_PASSWORD === undefined ? 'absente' : 'présente')")]);
    attendre(r.code === 0 && r.out.trim() === "absente", `exit ${r.code} : ${r.out} ${r.err}`);
  });
  check("vert — le code de sortie du processus est rendu", () => {
    attendre(jouer([env, "--", ...noeud("process.exit(3)")]).code === 3, "exit 3 attendu");
    attendre(jouer([env, "--", ...noeud("process.exit(0)")]).code === 0, "exit 0 attendu");
  });
  check("vert — une valeur banale (nombre, adresse sans identifiants) n'est pas masquée : la sortie reste lisible", () => {
    const r = jouer([env, "--cles", "PORT,API_URL", "--", ...noeud("console.log(process.env.PORT, process.env.API_URL)")]);
    attendre(r.code === 0 && r.out.trim() === `${PUBLIC} ${ADRESSE}`, `sortie : ${r.out}`);
  });

  // ---- le processus AFFICHE la valeur : elle ne sort jamais
  check("rouge — un processus qui affiche la valeur sur la sortie standard : ******** à la place", () => {
    const r = jouer([env, "--", ...noeud("console.log('mdp=' + process.env.SMTP_PASSWORD)")]);
    attendre(r.out.trim() === "mdp=********", `sortie : ${r.out}`);
  });
  check("rouge — idem sur la sortie d'erreur du processus", () => {
    const r = jouer([env, "--", ...noeud("console.error('cle=' + process.env.API_KEY)")]);
    attendre(r.err.includes("cle=********") && !r.err.includes(CLE), `erreur : ${r.err}`);
  });
  check("rouge — une valeur à espaces et signes est masquée en entier", () => {
    const r = jouer([env, "--cles", "NOTE_LONGUE", "--", ...noeud("console.log('[' + process.env.NOTE_LONGUE + ']')")]);
    attendre(r.out.trim() === "[********]", `sortie : ${r.out}`);
  });
  check("rouge — la forme échappée JSON et la forme encodée pour une adresse sont masquées aussi", () => {
    const r = jouer([env, "--cles", "SPECIAL_SECRET", "--", ...noeud("console.log(JSON.stringify({ v: process.env.SPECIAL_SECRET })); console.log('https://x.invalide/?q=' + encodeURIComponent(process.env.SPECIAL_SECRET))")]);
    attendre(r.code === 0 && !r.out.includes("guillemets") && !r.out.includes("FAUX%22"), `sortie : ${r.out}`);
    attendre(r.out.split("\n").filter(Boolean).every((l) => l.includes("********")), `sortie : ${r.out}`);
  });
  check("rouge — une valeur écrite en deux fois, sans fin de ligne entre les deux, est masquée", () => {
    const r = jouer([env, "--cles", "SMTP_PASSWORD", "--", ...noeud("const v = process.env.SMTP_PASSWORD; process.stdout.write(v.slice(0, 7)); setTimeout(() => process.stdout.write(v.slice(7) + '\\n'), 150)")]);
    attendre(r.out.trim() === "********", `sortie : ${r.out}`);
  });
  check("rouge — un processus qui relit le fichier d'environnement et l'affiche (cat, node) n'en fait sortir aucune valeur", () => {
    const r = jouer([env, "--", ...noeud(`console.log(require('fs').readFileSync(${JSON.stringify(env)}, 'utf8'))`)]);
    attendre(r.code === 0 && TOUTES.slice(0, 5).every((v) => !r.out.includes(v)), `sortie : ${r.out}`);
    attendre(r.out.includes("SMTP_PASSWORD=********"), `la valeur n'est pas masquée : ${r.out}`);
  });
  check("limite dite — une valeur de moins de 4 caractères n'est pas masquée (ambiguë) : le test le constate et le documente", () => {
    attendre(aMasquer("PIN_SECRET", COURTE) === false, "une valeur de 3 caractères ne se masque pas");
    attendre(aMasquer("PIN_SECRET", "abcd") === true, "dès 4 caractères, une clé à nom de secret se masque");
  });

  // ---- les refus
  check("rouge — une clé demandée et absente du fichier : refus, le NOM est cité, aucune valeur", () => {
    const r = jouer([env, "--cles", "SMTP_PASSWORD,CLE_QUI_N_EXISTE_PAS", "--", ...noeud("console.log('ne doit pas tourner')")]);
    attendre(r.code === 1 && /CLE_QUI_N_EXISTE_PAS/.test(r.err) && !/ne doit pas tourner/.test(r.out), `exit ${r.code} : ${r.err} ${r.out}`);
  });
  check("rouge — une clé vide (VIDE=) compte pour absente", () => {
    const r = jouer([env, "--cles", "VIDE", "--", ...noeud("1")]);
    attendre(r.code === 1 && /VIDE/.test(r.err), `exit ${r.code} : ${r.err}`);
  });
  check("rouge — fichier illisible : refus, le chemin donné seul est cité", () => {
    const r = jouer([join(dossier, "absent.env"), "--", ...noeud("1")]);
    attendre(r.code === 1 && /illisible/.test(r.err), `exit ${r.code} : ${r.err}`);
  });
  check("rouge — usage faux : sans `--`, sans fichier, option inconnue, --cles sans liste : exit 2", () => {
    attendre(jouer([env]).code === 2, "sans commande");
    attendre(jouer(["--", ...noeud("1")]).code === 2, "sans fichier");
    attendre(jouer([env, "--inconnue", "--", ...noeud("1")]).code === 2, "option inconnue");
    attendre(jouer([env, "--cles", "--", ...noeud("1")]).code === 2, "--cles sans liste");
    attendre(jouer(["--aide"]).code === 2, "aide");
  });
  check("rouge — une commande introuvable rend 1 et ne cite aucune valeur", () => {
    const r = jouer([env, "--", "commande-qui-n-existe-pas-0001"]);
    attendre(r.code === 1 && /non lançable/.test(r.err), `exit ${r.code} : ${r.err}`);
  });

  // ---- la fiche d'accès locale
  check("vert — fiche d'accès : le processus reçoit ACCES_IDENTIFIANT, ACCES_ROLE et ACCES_MOT_DE_PASSE du compte demandé", () => {
    const r = jouer(["--fiche-acces", fiche, "--compte", "demo", "--", ...noeud("console.log(process.env.ACCES_IDENTIFIANT, process.env.ACCES_ROLE, process.env.ACCES_MOT_DE_PASSE.length, Object.keys(process.env).filter((k) => k.startsWith('ACCES_')).sort().join('+'))")]);
    attendre(r.code === 0, `exit ${r.code} : ${r.err}`);
    attendre(r.out.trim() === `demo lecteur ${FAUX_ACCES[0].length} ACCES_ADRESSE+ACCES_COMPTE+ACCES_IDENTIFIANT+ACCES_MOT_DE_PASSE+ACCES_ROLE`, `sortie : ${r.out}`);
  });
  check("vert — fiche d'accès : l'identifiant et le rôle se lisent, le mot de passe est masqué dans la sortie du processus", () => {
    const r = jouer(["--fiche-acces", fiche, "--compte", "admin", "--", ...noeud("console.log(process.env.ACCES_IDENTIFIANT + '/' + process.env.ACCES_MOT_DE_PASSE + '/' + process.env.ACCES_ROLE)")]);
    attendre(r.out.trim() === "admin/********/administrateur", `sortie : ${r.out}`);
  });
  check("rouge — fiche d'accès : compte inconnu, les comptes présents sont listés, aucun mot de passe", () => {
    const r = jouer(["--fiche-acces", fiche, "--compte", "inconnu", "--", ...noeud("1")]);
    attendre(r.code === 1 && /demo/.test(r.err) && /admin/.test(r.err) && FAUX_ACCES.every((v) => !r.err.includes(v)), `exit ${r.code} : ${r.err}`);
  });
  check("rouge — fiche d'accès : compte en double refusé (un compte, une ligne)", () => {
    const r = jouer(["--fiche-acces", ficheDouble, "--compte", "demo", "--", ...noeud("1")]);
    attendre(r.code === 1 && /2 lignes/.test(r.err) && !/FAUX-/.test(r.err), `exit ${r.code} : ${r.err}`);
  });
  check("rouge — fiche d'accès : une valeur « non renseignée » est refusée, le NOM de la variable manquante est dit", () => {
    const r = jouer(["--fiche-acces", fiche, "--compte", "demo2", "--", ...noeud("1")]);
    attendre(r.code === 1 && /ACCES_MOT_DE_PASSE/.test(r.err), `exit ${r.code} : ${r.err}`);
  });
  check("rouge — fiche d'accès : --compte absent ou fichier d'environnement en plus : exit 2", () => {
    attendre(jouer(["--fiche-acces", fiche, "--", ...noeud("1")]).code === 2, "sans --compte");
    attendre(jouer(["--fiche-acces", fiche, "--compte", "demo", env, "--", ...noeud("1")]).code === 2, "avec un .env en plus");
  });

  // ---- le masquage pur
  check("unité — masquerValeurs : les formes longues d'abord, les valeurs courtes ignorées, un texte sans valeur est rendu tel quel", () => {
    attendre(masquerValeurs(`a ${MDP} b ${MDP}`, [MDP]) === "a ******** b ********", "deux occurrences");
    attendre(masquerValeurs("rien à cacher ici", [MDP]) === "rien à cacher ici", "texte sans valeur");
    attendre(masquerValeurs("ab1 reste", ["ab1"]) === "ab1 reste", "une valeur de 3 caractères n'est pas une forme masquable");
    attendre(masquerValeurs("x FAUX-abcdef-1 y", ["FAUX-abcdef-1", "FAUX-abcdef"]) === "x ******** y", "la forme la plus longue d'abord");
  });
  check("unité — aMasquer : nom de secret dès 4 caractères, autre nom dès 8 sauf valeur banale", () => {
    attendre(aMasquer("DB_PASSWORD", "abcd") && !aMasquer("DB_PASSWORD", "abc"), "nom de secret");
    attendre(!aMasquer("NODE_ENV", "production") && !aMasquer("PORT", "8080") && !aMasquer("API_URL", "https://x.invalide/api"), "valeurs banales");
    attendre(aMasquer("MONGO", "mongodb://u:motdepasse@h/db") && aMasquer("AUTRE", "Zx9-fictif-1234"), "valeur non banale");
    attendre(!aMasquer("CLE", ""), "valeur vide");
  });

  // ---- la preuve globale
  check("preuve — aucune valeur de fixture n'apparaît nulle part sur ce que ces gestes ont affiché (sortie et erreur)", () => {
    const fuites = TOUTES.filter((v) => toutLu.includes(v));
    attendre(fuites.length === 0, `${fuites.length} valeur(s) de fixture ont fui`);
  });
} finally {
  rmSync(dossier, { recursive: true, force: true });
}

console.log(`\navec-env : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);

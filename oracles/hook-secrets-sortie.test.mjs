#!/usr/bin/env node
/**
 * hook-secrets-sortie.test.mjs — la sortie d'un outil qui porte un secret avertit la session sans jamais recopier la valeur
 * (D-297 (b), 16/12/2026).
 *
 * Sens rouge : une sortie de `Bash`, de `PowerShell`, de `Read` (contenu d'un fichier) ou de `Grep` qui porte un secret rend, sur la sortie du
 * hook, un `additionalContext` qui commence par `[secrets-sortie]`, nomme la forme et la ligne, dit « ne la recopie dans aucune réponse »,
 * et ne porte NI la valeur NI un fragment d'elle. Plusieurs secrets sont comptés ; au-delà de cinq, le reste est compté sans être nommé.
 * Sens vert : une sortie ordinaire, une valeur masquée, un outil que le hook ne couvre pas, un évènement sans réponse d'outil, une entrée
 * illisible ou absente : le hook se tait, exit 0.
 * Les jetons de test sont ASSEMBLÉS À L'EXÉCUTION : aucun faux jeton en clair dans ce fichier (la protection de l'hébergeur le refuse à l'envoi).
 * Les hooks du pilot sont joués en processus, comme le harnais les joue ; la mesure de temps est celle du processus entier et du juge seul.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { jugerSortie } from "./hook-secrets-sortie.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const HOOK = join(ICI, "hook-secrets-sortie.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const j = (...morceaux) => morceaux.join("");
const rep = (c, n) => c.repeat(n);

const V = {
  pwd: j("Tr0ub4dor", "&3xyz"),
  cle: j("abcd", "1234", "efgh"),
  ghp: j("gh", "p_", rep("Ab1Cd2", 5)),
  akia: j("AK", "IA", rep("ABCD", 4)),
  sk: j("sk", "-", rep("a1B2", 6)),
  jwt: j("ey", "Jhbgcioijiuzi1ni", ".", "eyJzdWIiOiIxMjM0NTY3", ".", "SflKxwRJSMeKKF2QT4fwpMeJf36"),
};
const PEM = ["-----BEGIN " + "RSA PRIVATE KEY-----", j("MIIEowIBAAKCAQEA", rep("x9Yz", 4)), "-----END " + "RSA PRIVATE KEY-----"].join("\n");

/** Joue le hook en processus. Rend { code, sortie (JSON lu ou null), brut, ms }. */
function jouer(entree, brutEntree) {
  const t0 = process.hrtime.bigint();
  const r = spawnSync(process.execPath, [HOOK], { encoding: "utf8", input: brutEntree ?? JSON.stringify(entree), maxBuffer: 64 * 1024 * 1024 });
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  let sortie = null;
  try { sortie = r.stdout ? JSON.parse(r.stdout) : null; } catch { /* sortie non JSON */ }
  return { code: r.status, sortie, brut: r.stdout || "", err: r.stderr || "", ms };
}
const contexte = (r) => r.sortie?.hookSpecificOutput?.additionalContext ?? "";
const post = (tool_name, tool_response) => ({ hook_event_name: "PostToolUse", tool_name, tool_input: {}, tool_response });
const sansFragment = (message, valeur) => {
  // Ni la valeur, ni aucun de ses fragments de 6 caractères.
  for (let i = 0; i + 6 <= valeur.length; i++) if (message.includes(valeur.slice(i, i + 6))) throw new Error(`un fragment de la valeur est dans le message : « ${valeur.slice(i, i + 6)} » (position ${i})`);
};

// ---------------------------------------------------------------------------------------------------
// ROUGES — chaque outil couvert avertit, sans la valeur
// ---------------------------------------------------------------------------------------------------
check("rouge — Bash : un mot de passe en sortie standard avertit, forme et ligne nommées, valeur absente", () => {
  const r = jouer(post("Bash", { stdout: `début\nDB_PASSWORD=${V.pwd}\nfin`, stderr: "", interrupted: false }));
  const m = contexte(r);
  if (r.code !== 0) throw new Error(`exit ${r.code}`);
  if (!m.startsWith("[secrets-sortie] la sortie de cette commande porte une valeur de secret (couple nom-valeur, ligne 2) : ne la recopie dans aucune réponse, aucun fichier ni aucun message ; renvoie à la fiche locale."))
    throw new Error(`message : ${m}`);
  sansFragment(r.brut, V.pwd);
  if (r.sortie.hookSpecificOutput.hookEventName !== "PostToolUse") throw new Error("hookEventName absent");
});
check("rouge — PowerShell : un jeton d'API en sortie avertit", () => {
  const r = jouer(post("PowerShell", { stdout: `jeton : ${V.ghp}\n`, stderr: "" }));
  if (!/\(préfixe de clé connu, ligne 1\)/.test(contexte(r))) throw new Error(contexte(r) || r.brut);
  sansFragment(r.brut, V.ghp);
});
check("rouge — Read : le contenu d'un fichier, ligne comptée dans le contenu (pas dans les métadonnées de la réponse)", () => {
  const r = jouer(post("Read", { type: "text", file: { filePath: "C:\\dev\\x\\conf.txt", content: `a\nb\nc\napi_key: ${V.cle}`, numLines: 4, startLine: 1, totalLines: 4 } }));
  const m = contexte(r);
  if (!/la sortie de cet outil porte une valeur de secret \(couple nom-valeur, ligne 4\)/.test(m)) throw new Error(m || r.brut);
  sansFragment(r.brut, V.cle);
});
check("rouge — Grep : une ligne de recherche qui porte un secret avertit", () => {
  const r = jouer(post("Grep", { mode: "content", content: `conf.yml:12:  password: ${V.pwd}`, numLines: 1 }));
  if (!/\(couple nom-valeur, ligne 1\)/.test(contexte(r))) throw new Error(contexte(r) || r.brut);
  sansFragment(r.brut, V.pwd);
});
check("rouge — la sortie d'erreur est jugée aussi, à la suite de la sortie standard", () => {
  const r = jouer(post("Bash", { stdout: "une ligne\nune autre", stderr: `curl: https://u:${V.cle}@hote/` }));
  if (!/\(adresse à identifiants, ligne 3\)/.test(contexte(r))) throw new Error(contexte(r) || r.brut);
  sansFragment(r.brut, V.cle);
});
check("rouge — une réponse en simple chaîne et une forme inconnue de réponse sont jugées", () => {
  const a = jouer(post("Bash", `password=${V.pwd}`));
  const b = jouer(post("Bash", { resultat: { dedans: [`password=${V.pwd}`] } }));
  for (const r of [a, b]) if (!/\(couple nom-valeur, ligne 1\)/.test(contexte(r))) throw new Error(contexte(r) || r.brut);
});
check("rouge — une clé privée PEM : une trouvaille, à la ligne de l'en-tête, aucun fragment du corps", () => {
  const r = jouer(post("Bash", { stdout: `ssh-keygen\n${PEM}\n`, stderr: "" }));
  if (!/une valeur de secret \(clé privée PEM, ligne 2\)/.test(contexte(r))) throw new Error(contexte(r) || r.brut);
  if (r.brut.includes("MIIEow")) throw new Error("un fragment de la clé est dans le message");
});
check("rouge — plusieurs secrets : comptés, et chacun nommé par forme et ligne", () => {
  const r = jouer(post("Bash", { stdout: `password=${V.pwd}\n${V.ghp}\nhttps://u:${V.cle}@h/`, stderr: "" }));
  const m = contexte(r);
  if (!/porte 3 valeurs de secret \(couple nom-valeur, ligne 1 ; préfixe de clé connu, ligne 2 ; adresse à identifiants, ligne 3\)/.test(m)) throw new Error(m || r.brut);
  for (const v of [V.pwd, V.ghp, V.cle]) sansFragment(r.brut, v);
});
check("rouge — plus de cinq secrets : cinq nommés, le reste compté", () => {
  const r = jouer(post("Bash", { stdout: rep(`password=${V.pwd}\n`, 8), stderr: "" }));
  const m = contexte(r);
  if (!/porte 8 valeurs de secret \(.*ligne 5 ; et 3 autre\(s\)\)/.test(m)) throw new Error(m || r.brut);
  if ((m.match(/ligne \d/g) || []).length !== 5) throw new Error(`lignes nommées : ${(m.match(/ligne \d/g) || []).length}`);
});
check("rouge — toutes les formes avertissent par le hook (PEM, adresse, paramètre, préfixe, JWT, couple)", () => {
  const cas = [PEM, `https://u:${V.cle}@h/`, `GET /x?token=${V.cle}XYZ`, V.sk, V.jwt, `secret: ${V.pwd}`];
  for (const texte of cas) {
    const r = jouer(post("Bash", { stdout: texte, stderr: "" }));
    if (!/^\[secrets-sortie\] /.test(contexte(r))) throw new Error(`aucun avertissement pour la forme de « ${texte.slice(0, 20)}… »`);
  }
});
check("rouge — jugerSortie (exporté) : même verdict que le processus, message sans valeur", () => {
  const v = jugerSortie(post("Bash", { stdout: `password=${V.pwd}`, stderr: "" }));
  if (v.decision !== "signale" || v.trouvailles.length !== 1) throw new Error(JSON.stringify(v));
  sansFragment(v.message, V.pwd);
});

// ---------------------------------------------------------------------------------------------------
// VERTS — le hook se tait
// ---------------------------------------------------------------------------------------------------
const SILENCE = [
  ["sortie ordinaire", post("Bash", { stdout: "12 cas, 0 échec\nrien à signaler", stderr: "" })],
  ["phrase sur le mot de passe", post("Bash", { stdout: "le mot de passe se range dans le coffre", stderr: "" })],
  ["nom de variable seul", post("Bash", { stdout: "DB_PASSWORD", stderr: "" })],
  ["valeur déjà masquée", post("Bash", { stdout: "password=********\ntoken=***masqué***", stderr: "" })],
  ["référence de variable", post("PowerShell", { stdout: "$pwd = $env:DB_PASSWORD_LONG", stderr: "" })],
  ["sortie vide", post("Bash", { stdout: "", stderr: "" })],
  ["réponse absente", { hook_event_name: "PostToolUse", tool_name: "Bash", tool_input: {} }],
  ["outil non couvert (WebFetch)", post("WebFetch", { result: `password=${V.pwd}` })],
  ["outil non couvert (Write)", post("Write", { filePath: "x.txt", content: `password=${V.pwd}` })],
  ["évènement sans réponse d'outil (PreToolUse)", { hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: `echo password=${V.pwd}` } }],
];
for (const [nom, entree] of SILENCE) {
  check(`vert — ${nom} : exit 0, aucune sortie`, () => {
    const r = jouer(entree);
    if (r.code !== 0 || r.brut !== "") throw new Error(`exit ${r.code}, sortie « ${r.brut.slice(0, 120)} »`);
  });
}
check("vert — entrée illisible, vide ou absente : exit 0, aucune sortie", () => {
  for (const brut of ["{ pas du json", "", "null", "[]"]) {
    const r = jouer(null, brut);
    if (r.code !== 0 || r.brut !== "") throw new Error(`entrée « ${brut} » : exit ${r.code}, sortie « ${r.brut.slice(0, 80)} »`);
  }
});

// ---------------------------------------------------------------------------------------------------
// La borne de lecture et la rapidité
// ---------------------------------------------------------------------------------------------------
check("borne — une sortie de plus de 2 000 000 de caractères est lue sur ses premiers, et le message le dit", () => {
  const remplissage = rep("ligne ordinaire sans rien\n", 90_000);                // 2 340 000 caractères
  const avant = jouer(post("Bash", { stdout: `password=${V.pwd}\n${remplissage}`, stderr: "" }));
  if (!/premiers caractères seulement/.test(contexte(avant))) throw new Error(contexte(avant) || avant.brut.slice(0, 200));
  const apres = jouer(post("Bash", { stdout: `${remplissage}password=${V.pwd}`, stderr: "" }));
  if (apres.brut !== "") throw new Error("un secret au-delà de la borne a été signalé : la borne ne coupe pas");
});
check("mesure — 100 Ko de sortie : le juge seul sous 300 ms, le processus entier mesuré et rapporté", () => {
  const ligne = "2026-12-16T10:00:00Z INFO service démarré en 123 ms (pid 4567) — rien à signaler ici, juste du texte courant\n";
  const ordinaire = rep(ligne, Math.ceil(100_000 / ligne.length));
  const avecSecret = ordinaire + `password=${V.pwd}\n`;
  const t0 = process.hrtime.bigint();
  const v = jugerSortie(post("Bash", { stdout: avecSecret, stderr: "" }));
  const juge = Number(process.hrtime.bigint() - t0) / 1e6;
  if (v.decision !== "signale") throw new Error("le secret en fin de 100 Ko n'est pas trouvé");
  if (juge >= 300) throw new Error(`le juge seul : ${juge.toFixed(1)} ms (limite 300)`);
  const plein = jouer(post("Bash", { stdout: avecSecret, stderr: "" }));
  const nu = jouer(post("Bash", { stdout: "ok", stderr: "" }));
  if (!/^\[secrets-sortie\]/.test(contexte(plein))) throw new Error("le processus n'avertit pas sur 100 Ko");
  if (plein.ms >= 2000) throw new Error(`processus entier : ${plein.ms.toFixed(0)} ms (garde-fou 2000)`);
  console.log(`         mesuré ici : juge seul ${juge.toFixed(1)} ms ; processus entier sur ${avecSecret.length} car. ${plein.ms.toFixed(0)} ms (sortie vide : ${nu.ms.toFixed(0)} ms, démarrage de Node compris)`);
});

console.log(`\nhook-secrets-sortie : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);

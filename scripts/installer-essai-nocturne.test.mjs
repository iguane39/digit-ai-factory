#!/usr/bin/env node
/**
 * installer-essai-nocturne.test.mjs — recette à double sens de l'installateur de la tâche d'essai nocturne de la porte de version stable (TF-3337, ACT-06, 23/12/2026).
 *
 * Le VRAI planificateur du poste n'est JAMAIS touché : `FORGE_SCHTASKS_SCRIPT` désigne un faux `schtasks` (un script node écrit dans un dossier jetable, qui garde ses tâches dans un fichier
 * JSON et note chaque appel). Comme le vrai, il refuse `/Create` sur une tâche existante sans `/F`, rend un code non nul sur une tâche absente, et écrit la sortie de `/Query /FO CSV /V /NH`
 * sur 28 colonnes avec les guillemets doublés. Le poste est jetable aussi (`--racine`, `--pilot`) : le vrai journal du canal stable n'est pas touché.
 *   · pose — une tâche, une exécution par nuit (`/SC DAILY /ST 03:00`), sous le compte de la session (`/IT`, ni `/RU` ni `/RP` : aucun mot de passe), la console masquée (`conhost.exe --headless`),
 *     la commande nomme le lanceur et la racine ; une seconde pose (autre heure) REMPLACE : une seule tâche, `/F` passé ;
 *   · état — la tâche lue (prochaine exécution, commande) et les 7 derniers essais nocturnes du journal sur 9 écrits ; retrait — la tâche part, un second retrait dit « rien à retirer » sans appel ;
 *   · rouge — heure invalide, pilot qui n'est pas celui du poste, lanceur absent, commande de plus de 261 caractères : exit 2 sans aucun appel à `schtasks` ; une pose refusée : exit 1, aucune tâche,
 *     aucune ligne de pose au journal ; une tâche relue avec une autre commande que celle posée : exit 1 (le défaut de guillemets serait vu à la pose, pas à la première nuit).
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ICI = dirname(fileURLToPath(import.meta.url));
const INSTALLATEUR = join(ICI, "installer-essai-nocturne.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (c, m) => { if (!c) throw new Error(m); };

const base = mkdtempSync(join(tmpdir(), "ie-"));   // court : la commande de la tâche tient en 261 caractères au plus
const poste = join(base, "poste"), pilot = join(poste, "digit-ai-factory"), canal = join(poste, "_stable");
mkdirSync(join(pilot, "scripts"), { recursive: true });
writeFileSync(join(pilot, "scripts", "lancer-essai-nocturne.mjs"), "// lanceur factice\n", "utf8");
const etat = join(base, "taches-fausses.json"), appels = join(base, "appels.jsonl"), faux = join(base, "faux-schtasks.mjs");
const NOM = "DigitAI-EssaiNocturneVersionStable";

writeFileSync(faux, [
  'import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";',
  "const a = process.argv.slice(2);",
  "appendFileSync(process.env.FAUX_SCHTASKS_APPELS, JSON.stringify(a) + String.fromCharCode(10));",
  "const lire = () => (existsSync(process.env.FAUX_SCHTASKS_ETAT) ? JSON.parse(readFileSync(process.env.FAUX_SCHTASKS_ETAT, 'utf8')) : {});",
  "const ecrire = (t) => writeFileSync(process.env.FAUX_SCHTASKS_ETAT, JSON.stringify(t));",
  "const val = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };",
  "const nom = val('/TN'), taches = lire();",
  "if (a[0] === '/Create') {",
  "  if (process.env.FAUX_SCHTASKS_REFUSE === 'create') { console.error('ERREUR : Accès refusé.'); process.exit(1); }",
  "  if (taches[nom] && !a.includes('/F')) { console.error('ERREUR : la tâche existe déjà.'); process.exit(1); }",
  "  if (val('/XML')) {",   // une tâche née d'une définition : le fichier doit être en UTF-16 avec sa marque d'ordre, comme le vrai planificateur le lit
  "    const brut = readFileSync(val('/XML'));",
  "    if (!(brut[0] === 0xff && brut[1] === 0xfe)) { console.error('ERREUR : la définition est illisible (UTF-16 attendu).'); process.exit(1); }",
  "    let x = brut.toString('utf16le').slice(1);",
  "    if (process.env.FAUX_SCHTASKS_OUBLIE === 'rattrapage') x = x.replace('<StartWhenAvailable>true</StartWhenAvailable>', '<StartWhenAvailable>false</StartWhenAvailable>');",
  "    const clair = (s) => s.split('&quot;').join(String.fromCharCode(34)).split('&lt;').join('<').split('&gt;').join('>').split('&amp;').join('&');",
  "    const balise = (n) => { const d = x.indexOf('<' + n + '>'), f = x.indexOf('</' + n + '>'); return d < 0 || f < 0 ? '' : clair(x.slice(d + n.length + 2, f)); };",
  "    const sb = x.indexOf('<StartBoundary>');",
  "    taches[nom] = { sc: 'XML', st: x.slice(sb + 26, sb + 31), tr: process.env.FAUX_SCHTASKS_COMMANDE ? process.env.FAUX_SCHTASKS_COMMANDE : balise('Command') + ' ' + balise('Arguments'), xml: x };",
  "    ecrire(taches); console.log('Opération réussie : la tâche ' + nom + ' a été créée.'); process.exit(0);",
  "  }",
  "  for (const requis of ['/SC', '/ST', '/TR']) if (!val(requis)) { console.error('ERREUR : ' + requis + ' manque'); process.exit(1); }",
  "  taches[nom] = { sc: val('/SC'), st: val('/ST'), tr: process.env.FAUX_SCHTASKS_COMMANDE ? process.env.FAUX_SCHTASKS_COMMANDE : val('/TR') };",
  "  ecrire(taches); console.log('Opération réussie : la tâche ' + nom + ' a été créée.'); process.exit(0);",
  "}",
  "if (a[0] === '/Delete') { if (!taches[nom]) { console.error('ERREUR : introuvable'); process.exit(1); } delete taches[nom]; ecrire(taches); console.log('réussi'); process.exit(0); }",
  "if (a[0] === '/Query') {",
  "  if (!taches[nom]) { console.error('Erreur : Le fichier spécifié est introuvable.'); process.exit(1); }",
  // `/Query /XML` : la définition posée ; une tâche née des drapeaux se relit avec les réglages par défaut de schtasks (un déclencheur, aucun départ manqué rattrapé).
  "  if (a.includes('/XML')) { console.log(taches[nom].xml || '<Task><Triggers><CalendarTrigger></CalendarTrigger></Triggers><Settings><DisallowStartIfOnBatteries>true</DisallowStartIfOnBatteries><StopIfGoingOnBatteries>true</StopIfGoingOnBatteries><StartWhenAvailable>false</StartWhenAvailable></Settings></Task>'); process.exit(0); }",
  "  const t = taches[nom], q = (x) => '\"' + String(x).replace(/\"/g, '\"\"') + '\"';",
  "  const c = new Array(28).fill('N/A'); c[0] = 'POSTE'; c[1] = '\\\\' + nom; c[2] = '24/12/2026 ' + t.st + ':00'; c[3] = 'Prêt'; c[5] = '23/12/2026 18:00:00'; c[6] = '0'; c[8] = t.tr; c[14] = 'POSTE\\\\session';",
  "  console.log(c.map(q).join(',')); process.exit(0);",
  "}",
  "console.error('appel non prévu : ' + a.join(' ')); process.exit(1);",
].join(String.fromCharCode(10)) + String.fromCharCode(10), "utf8");

// Le compte de la session est celui du banc, jamais celui du poste : la définition avec rattrapage le nomme, et une machine sans USERDOMAIN (Linux) joue la même recette.
const env = { ...process.env, FORGE_SCHTASKS_SCRIPT: faux, FAUX_SCHTASKS_ETAT: etat, FAUX_SCHTASKS_APPELS: appels, FORGE_RACINE_POSTE: "", USERDOMAIN: "POSTE", USERNAME: "session" };
delete env.FAUX_SCHTASKS_REFUSE; delete env.FAUX_SCHTASKS_COMMANDE; delete env.FAUX_SCHTASKS_OUBLIE;
const jouer = (args, extraEnv = {}) => {
  const r = spawnSync(process.execPath, [INSTALLATEUR, ...args, "--racine", poste, "--pilot", pilot], { encoding: "utf8", windowsHide: true, env: { ...env, ...extraEnv }, timeout: 120000 });
  return { code: r.status, out: r.stdout || "", err: r.stderr || "" };
};
const lesAppels = () => (existsSync(appels) ? readFileSync(appels, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)) : []);
const lesTaches = () => (existsSync(etat) ? JSON.parse(readFileSync(etat, "utf8")) : {});
const journal = () => (existsSync(join(canal, "journal.jsonl")) ? readFileSync(join(canal, "journal.jsonl"), "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)) : []);

try {
  check("état — sans tâche ni journal : exit 0, la tâche est dite absente, aucun essai ; seul `/Query` est appelé (rien ne s'écrit au planificateur)", () => {
    const r = jouer(["--etat"]);
    att(r.code === 0 && /absente de ce poste/.test(r.out) && /aucun/.test(r.out), `exit ${r.code} : ${r.out}${r.err}`);
    const a = lesAppels();
    att(a.length === 1 && a[0][0] === "/Query" && a[0].includes(NOM), `appels : ${JSON.stringify(a)}`);
  });

  check("pose — UNE tâche, une exécution par nuit à 03:00 par défaut, sous le compte de la session (`/IT`, ni `/RU` ni `/RP`), console masquée, commande nommant le lanceur et la racine ; relue et journalisée", () => {
    const r = jouer(["--poser"]);
    att(r.code === 0 && /posée/.test(r.out) && !/REMPLACÉE/.test(r.out), `exit ${r.code} : ${r.out}${r.err}`);
    const creation = lesAppels().find((a) => a[0] === "/Create");
    att(creation, "aucun appel /Create");
    const v = (n) => creation[creation.indexOf(n) + 1];
    att(v("/TN") === NOM && v("/SC") === "DAILY" && v("/ST") === "03:00" && creation.includes("/IT") && creation.includes("/F") && v("/RL") === "LIMITED", `arguments : ${JSON.stringify(creation)}`);
    att(!creation.includes("/RU") && !creation.includes("/RP") && !creation.some((x) => /^\/(RU|RP|P)$/i.test(x)), `un compte ou un mot de passe est passé : ${JSON.stringify(creation)}`);
    const tr = v("/TR");
    att(tr.startsWith('conhost.exe --headless "') && tr.includes(`"${join(pilot, "scripts", "lancer-essai-nocturne.mjs")}"`) && tr.endsWith(`--racine "${poste}"`) && tr.length <= 261, `commande : ${tr}`);
    att(Object.keys(lesTaches()).length === 1 && lesTaches()[NOM].tr === tr, "la tâche n'est pas posée telle que dite");
    const pose = journal().filter((e) => e.geste === "tache_nocturne_posee");
    att(pose.length === 1 && pose[0].heure === "03:00" && pose[0].remplacee === false, `journal : ${JSON.stringify(pose)}`);
  });

  check("seconde pose (04:30) — la tâche est REMPLACÉE : une seule tâche, `/F` passé, la nouvelle heure, `remplacee: true` au journal", () => {
    const r = jouer(["--poser", "--heure", "04:30"]);
    att(r.code === 0 && /REMPLACÉE \(une seule tâche\)/.test(r.out), `exit ${r.code} : ${r.out}${r.err}`);
    const t = lesTaches();
    att(Object.keys(t).length === 1 && t[NOM].st === "04:30", `tâches : ${JSON.stringify(t)}`);
    const creations = lesAppels().filter((a) => a[0] === "/Create");
    att(creations.length === 2 && creations.every((c) => c.includes("/F")), `créations : ${JSON.stringify(creations)}`);
    const pose = journal().filter((e) => e.geste === "tache_nocturne_posee");
    att(pose.length === 2 && pose[1].heure === "04:30" && pose[1].remplacee === true, `journal : ${JSON.stringify(pose)}`);
  });

  check("état — la tâche lue (prochaine exécution, commande entière malgré les guillemets de la sortie CSV) et les 7 DERNIERS essais nocturnes du journal sur 9 écrits, du plus ancien au plus récent", () => {
    const lignes = [];
    for (let i = 1; i <= 9; i++) lignes.push(JSON.stringify({ ts: new Date(Date.UTC(2026, 11, 10 + i, 2, 0)).toISOString(), geste: "essai_nocturne", nocturne: true, verdict: i % 2 ? "vert" : "rouge", candidat: `stable-202612${10 + i}a`, echecs: i, duree_s: 3000 + i, sortie: `${canal}\\essai-${i}.log` }));
    lignes.push(JSON.stringify({ ts: "2026-12-20T09:00:00.000Z", geste: "essai_nocturne", verdict: "vert", candidat: "stable-manuel", sortie: "x" }));   // sans `nocturne: true` : un essai joué à la main ne compte pas
    writeFileSync(join(canal, "journal.jsonl"), readFileSync(join(canal, "journal.jsonl"), "utf8") + lignes.join("\n") + "\n", "utf8");
    const r = jouer(["--etat", "--json"]);
    att(r.code === 0, `exit ${r.code} : ${r.out}${r.err}`);
    const o = JSON.parse(r.out);
    att(o.tache.etat === "posee" && o.tache.prochaine === "24/12/2026 04:30:00" && o.tache.commande.startsWith('conhost.exe --headless "') && o.tache.commande.includes("lancer-essai-nocturne.mjs"), `tâche : ${JSON.stringify(o.tache)}`);
    att(o.essais.length === 7 && o.essais[0].echecs === 3 && o.essais[6].echecs === 9, `essais : ${JSON.stringify(o.essais.map((e) => e.echecs))}`);
    const texte = jouer(["--etat"]).out;
    att(/posée — prochaine exécution 24\/12\/2026 04:30:00/.test(texte) && /les 7 derniers essais nocturnes/.test(texte) && !/stable-manuel/.test(texte), `texte : ${texte}`);
  });

  check("retrait — la tâche part et se relit absente ; un second retrait dit « rien à retirer », exit 0, sans appel `/Delete`", () => {
    const r = jouer(["--retirer"]);
    att(r.code === 0 && /retirée : relue absente/.test(r.out) && Object.keys(lesTaches()).length === 0, `exit ${r.code} : ${r.out}${r.err}`);
    att(journal().filter((e) => e.geste === "tache_nocturne_retiree").length === 1, "le retrait n'est pas au journal");
    const suppressions = lesAppels().filter((a) => a[0] === "/Delete").length;
    const r2 = jouer(["--retirer"]);
    att(r2.code === 0 && /rien à retirer/.test(r2.out), `second retrait, exit ${r2.code} : ${r2.out}${r2.err}`);
    att(lesAppels().filter((a) => a[0] === "/Delete").length === suppressions, "un second /Delete a été appelé");
  });

  check("rouge — heure invalide, pilot qui n'est pas celui du poste, lanceur absent, commande de plus de 261 caractères, aucun geste, deux gestes : exit 2, AUCUN appel à `schtasks`", () => {
    const avant = lesAppels().length;
    att(jouer(["--poser", "--heure", "25:00"]).code === 2, "heure 25:00 non refusée");
    att(jouer(["--poser", "--heure", "3h"]).code === 2, "heure 3h non refusée");
    const autre = join(base, "autre-dossier");
    mkdirSync(join(autre, "scripts"), { recursive: true });
    writeFileSync(join(autre, "scripts", "lancer-essai-nocturne.mjs"), "// factice\n", "utf8");
    const rp = spawnSync(process.execPath, [INSTALLATEUR, "--poser", "--racine", poste, "--pilot", autre], { encoding: "utf8", windowsHide: true, env });
    att(rp.status === 2 && /n'est pas le pilot du poste/.test(rp.stderr), `pilot autre : exit ${rp.status} ${rp.stderr}`);
    const sans = join(base, "vide", "digit-ai-factory");
    mkdirSync(sans, { recursive: true });
    const rl = spawnSync(process.execPath, [INSTALLATEUR, "--poser", "--racine", poste, "--pilot", sans], { encoding: "utf8", windowsHide: true, env });
    att(rl.status === 2 && /lanceur est absent/.test(rl.stderr), `lanceur absent : exit ${rl.status} ${rl.stderr}`);
    const longue = join(poste, "x".repeat(250));
    const rc = spawnSync(process.execPath, [INSTALLATEUR, "--poser", "--racine", longue, "--pilot", pilot], { encoding: "utf8", windowsHide: true, env });
    att(rc.status === 2 && /261 au plus/.test(rc.stderr), `commande longue : exit ${rc.status} ${rc.stderr}`);
    att(spawnSync(process.execPath, [INSTALLATEUR, "--racine", poste], { encoding: "utf8", windowsHide: true, env }).status === 2, "aucun geste non refusé");
    att(spawnSync(process.execPath, [INSTALLATEUR, "--poser", "--retirer", "--racine", poste], { encoding: "utf8", windowsHide: true, env }).status === 2, "deux gestes non refusés");
    att(lesAppels().length === avant, `${lesAppels().length - avant} appel(s) à schtasks sur des refus d'usage`);
  });

  check("rouge — une pose refusée par schtasks : exit 1, aucune tâche, aucune ligne de pose ajoutée au journal", () => {
    const poses = journal().filter((e) => e.geste === "tache_nocturne_posee").length;
    const r = jouer(["--poser"], { FAUX_SCHTASKS_REFUSE: "create" });
    att(r.code === 1 && /pose REFUSÉE/.test(r.out) && /Accès refusé/.test(r.out), `exit ${r.code} : ${r.out}${r.err}`);
    att(Object.keys(lesTaches()).length === 0 && journal().filter((e) => e.geste === "tache_nocturne_posee").length === poses, "une tâche ou une ligne de journal est née d'une pose refusée");
  });

  check("rouge — une tâche que la relecture montre avec une AUTRE commande que celle posée (guillemets mal passés) : exit 1 « NON conforme », la pose n'est pas journalisée", () => {
    const poses = journal().filter((e) => e.geste === "tache_nocturne_posee").length;
    const r = jouer(["--poser"], { FAUX_SCHTASKS_COMMANDE: "cmd.exe /c rien" });
    att(r.code === 1 && /pose NON conforme à la relecture/.test(r.out), `exit ${r.code} : ${r.out}${r.err}`);
    att(journal().filter((e) => e.geste === "tache_nocturne_posee").length === poses, "la pose non conforme est au journal");
  });

  // ---- le rattrapage à l'ouverture du poste (D-327 (b) du 24/12/2026) ----
  check("rattrapage — `--poser --rattrapage` : la tâche naît d'une DÉFINITION (`/XML`, UTF-16), 2 déclencheurs (heure dite, déverrouillage de la session), départ manqué rattrapé, sans réveil ni départ sur batterie, session ouverte sans mot de passe ; la commande porte `--rattrapage --heure` ; le fichier de définition est retiré ; journal `rattrapage: true`", () => {
    const r = jouer(["--poser", "--rattrapage"]);
    att(r.code === 0 && /rattrapée à l'ouverture du poste/.test(r.out) && /un seul essai par nuit/.test(r.out), `exit ${r.code} : ${r.out}${r.err}`);
    const creation = lesAppels().filter((a) => a[0] === "/Create").pop();
    att(creation.includes("/XML") && creation.includes("/F") && !creation.includes("/SC") && !creation.some((x) => /^\/(RU|RP|P)$/i.test(x)), `arguments : ${JSON.stringify(creation)}`);
    const fichier = creation[creation.indexOf("/XML") + 1];
    att(fichier.startsWith(canal) && !existsSync(fichier), `le fichier de définition est resté, ou n'était pas dans le dossier du canal : ${fichier}`);
    const t = lesTaches()[NOM];
    att(Object.keys(lesTaches()).length === 1 && t.sc === "XML" && t.st === "03:00", `tâche : ${JSON.stringify({ sc: t.sc, st: t.st })}`);
    att(/<CalendarTrigger>[\s\S]*<DaysInterval>1<\/DaysInterval>/.test(t.xml) && /<SessionStateChangeTrigger>[\s\S]*<StateChange>SessionUnlock<\/StateChange>[\s\S]*<UserId>POSTE\\session<\/UserId>/.test(t.xml), "il manque un des 2 déclencheurs, ou le compte du déverrouillage");
    att(/<StartWhenAvailable>true<\/StartWhenAvailable>/.test(t.xml) && /<WakeToRun>false<\/WakeToRun>/.test(t.xml) && /<DisallowStartIfOnBatteries>true<\/DisallowStartIfOnBatteries>/.test(t.xml) && /<StopIfGoingOnBatteries>true<\/StopIfGoingOnBatteries>/.test(t.xml) && /<MultipleInstancesPolicy>IgnoreNew<\/MultipleInstancesPolicy>/.test(t.xml), "réglages : départ manqué, réveil, batterie ou instance unique");
    att(/<LogonType>InteractiveToken<\/LogonType>/.test(t.xml) && /<RunLevel>LeastPrivilege<\/RunLevel>/.test(t.xml) && !/password/i.test(t.xml), "principal : session ouverte, droits ordinaires, aucun mot de passe");
    att(t.tr.startsWith('conhost.exe --headless "') && t.tr.includes(`"${join(pilot, "scripts", "lancer-essai-nocturne.mjs")}"`) && t.tr.endsWith(`--racine "${poste}" --rattrapage --heure 03:00`), `commande : ${t.tr}`);
    const pose = journal().filter((e) => e.geste === "tache_nocturne_posee").pop();
    att(pose.rattrapage === true && pose.heure === "03:00", `journal : ${JSON.stringify(pose)}`);
  });

  check("rattrapage — l'état dit le réglage RELU (« rattrapage à l'ouverture du poste », sans réveil) ; rouge, le retour arrière : une pose SANS `--rattrapage` repasse par les drapeaux, l'état dit « sans rattrapage (réglage le plus sûr) » et la commande ne porte plus `--rattrapage`", () => {
    const e1 = JSON.parse(jouer(["--etat", "--json"]).out);
    att(e1.reglage && e1.reglage.rattrapage === true && e1.reglage.reveil === false && e1.reglage.sur_batterie === false, `réglage : ${JSON.stringify(e1.reglage)}`);
    att(/réglage : rattrapage à l'ouverture du poste/.test(jouer(["--etat"]).out), "l'état ne dit pas le rattrapage");
    const r = jouer(["--poser"]);
    att(r.code === 0 && /sans rattrapage/.test(r.out) && /REMPLACÉE \(une seule tâche\)/.test(r.out), `exit ${r.code} : ${r.out}${r.err}`);
    const derniere = lesAppels().filter((a) => a[0] === "/Create").pop();
    att(derniere.includes("/SC") && !derniere.includes("/XML"), `le retour arrière n'est pas passé par les drapeaux : ${JSON.stringify(derniere)}`);
    const e2 = JSON.parse(jouer(["--etat", "--json"]).out);
    att(e2.reglage && e2.reglage.rattrapage === false && !e2.tache.commande.includes("--rattrapage"), `réglage : ${JSON.stringify(e2.reglage)}, commande : ${e2.tache.commande}`);
    att(/réglage : sans rattrapage \(réglage le plus sûr\)/.test(jouer(["--etat"]).out), "l'état ne dit pas le réglage le plus sûr");
    att(journal().filter((e) => e.geste === "tache_nocturne_posee").pop().rattrapage === false, "le retour arrière n'est pas au journal");
  });

  check("rouge — un planificateur qui relit la définition SANS le départ manqué rattrapé : exit 1 « NON conforme », le réglage relu est dit, la pose n'est pas journalisée", () => {
    const poses = journal().filter((e) => e.geste === "tache_nocturne_posee").length;
    const r = jouer(["--poser", "--rattrapage"], { FAUX_SCHTASKS_OUBLIE: "rattrapage" });
    att(r.code === 1 && /pose NON conforme à la relecture : réglage relu « rattrapage PARTIEL/.test(r.out), `exit ${r.code} : ${r.out}${r.err}`);
    att(journal().filter((e) => e.geste === "tache_nocturne_posee").length === poses, "la pose non conforme est au journal");
  });

  check("rouge — `--rattrapage` sans compte de session lisible (USERNAME vide) : exit 2, AUCUN appel à `schtasks`", () => {
    const avant = lesAppels().length;
    // La variable est vidée, pas retirée : sous Windows, le lancement d'un processus remet USERNAME quand l'environnement donné ne le porte pas.
    const sansCompte = { ...env, USERNAME: "" };
    const r = spawnSync(process.execPath, [INSTALLATEUR, "--poser", "--rattrapage", "--racine", poste, "--pilot", pilot], { encoding: "utf8", windowsHide: true, env: sansCompte });
    att(r.status === 2 && /compte de la session ne se lit pas/.test(r.stderr), `exit ${r.status} : ${r.stderr}`);
    att(lesAppels().length === avant, "schtasks a été appelé sans compte");
  });
} finally {
  rmSync(base, { recursive: true, force: true });
}

console.log(`\nRecette installer-essai-nocturne (tâche planifiée de l'essai nocturne, TF-3337) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);

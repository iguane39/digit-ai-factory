#!/usr/bin/env node
/**
 * relecture-intention.test.mjs — le test du lecteur et son registre, dans les deux sens (D-23 (a) du 18/10/2026, D-308 (b) du 20/12/2026, ISTO 3.2).
 * Pièces SYNTHÉTIQUES en dossier temporaire ; aucune écriture dans le dépôt.
 *   VERT  : `texteHumain` rend les messages humains mot pour mot ; la transcription la plus récente du projet courant donne sa session à --consigner ;
 *           le relevé compte par type et par point, lignes anciennes comprises, et une confirmation s'inscrit ;
 *   ROUGE : un résultat d'outil, un retour de hook, un message système, de pair, de notification, du SDK ou le résumé d'une
 *           compaction n'est PAS un message humain pour `texteHumain` ; un point ou un type inconnu, un identifiant inconnu,
 *           une confirmation sans alerte et une option inconnue rendent 2 sans rien écrire.
 * RETRAITS DU 24/12/2026 (ISTO 3.2, « Ce qui sort » du projet validé le 23/12/2026) : les 3 relectures à verdict (`--preparer fin-de-tour`, `reception`, `coherence`) et l'inscription
 *           de lignes neuves à leurs points rendent 2 avec le retrait, sa date et ce qui le remplace ; le registre d'avant reste lisible et le relevé les dit retirées.
 * TEST DU LECTEUR (D-308 (b) du 20/12/2026, ISTO 3.0.0, section 4) : `--preparer lecteur` rend la consigne d'un relecteur à l'aveugle (les seuls mots du demandeur, cités mot pour mot, et le livrable ;
 *           l'usage, les questions à rejouer, ce qui manque ; 3 vérifications de plus pour une étude) et ne lit aucune transcription ; `--consigner --point lecteur --resultat` inscrit « réussi », « réussi après N
 *           correction(s) » ou « échec » au registre, format existant gardé ; `--releve` compte le test à part. RETRAITS jugés : les règles de cas (contenu visible, livrable corrigé, 2 options, capacité nouvelle),
 *           `--preparer consigne` et ses contrôles, le recalage des sources, l'obligation de la boucle de 2 passes (les lignes anciennes du registre restent lues).
 * LES 2 ENVOIS (ISTO 3.2) : `--preparer lecteur` rend les étapes 1 à 3, ou la seule étape 1 avec `--courant`, et ne porte jamais la capture ni le fil (`--capture` y refuse) ; `--preparer fil` rend les étapes
 *           4 et 5 avec la capture et le fil cités, et avertit d'une capture sans fil.
 * LE FIL (ISTO 3.2, D-321 (a) du 23/12/2026) : `--consigner --point fil` lie la passe 2 à sa passe 1 et inscrit 3 comptes (promesses non tenues, orphelins, liens qui ne tiennent pas) ; un rejeu à écart connu
 *           (`--rejeu`) se compte à part ; une ligne d'avant le lot reste réelle et le relevé d'avant garde ses comptes.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { executer, rubriquesDeConsigne, depotDeConsigne, POINTS, RETIRES, TYPES, texteHumain, etatChaine, releverRegistre, numerosDeDecision, ecrituresParCommande, lireResultatLecteur, lireQuestions, reconnaitreEtude, lireDemande, consigneLecteur, lireFil } from "./relecture-intention.mjs";
import * as RI from "./relecture-intention.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const egal = (a, b, quoi) => { if (a !== b) throw new Error(`${quoi} : « ${String(a).slice(0, 200)} » ≠ attendu « ${String(b).slice(0, 200)} »`); };

const T = mkdtempSync(join(tmpdir(), "relecture-intention-"));
const MAISON = join(T, "maison");
const PROJET = join(T, "monprojet");
mkdirSync(PROJET, { recursive: true });
const slug = PROJET.replace(/[^A-Za-z0-9]/g, "-");

// TF-2146 : le registre est un journal PUBLIC ; --consigner le pseudonymise par les tables du canal. La recette pose ses TABLES JETABLES
// (jamais les tables réelles), noms inventés : un client, deux produits dont un nom de dossier.
const TABLES = join(T, "tables");
mkdirSync(TABLES, { recursive: true });
writeFileSync(join(TABLES, "noms-interdits.json"), JSON.stringify({ noms: ["Zorglub"], pseudonymes: { Zorglub: "Client-A" } }), "utf8");
writeFileSync(join(TABLES, "produits-pseudonymes.json"), JSON.stringify({ produits: { AtelierZetaPrive: "Produit-90", "Mon Produit Fictif": "Produit-91" } }), "utf8");
process.env.FORGE_NOMS_INTERDITS = join(TABLES, "noms-interdits.json");
process.env.FORGE_PRODUITS_PSEUDO = join(TABLES, "produits-pseudonymes.json");

// ---- la transcription synthétique : ses messages humains, et ce qui n'en est pas un (`texteHumain`, que lit le hook de réception) ----------------------------------
const H1 = "Étudie « l'opportunité » d'un relecteur,\navec deux lignes et des accents : œ, é, à — mot pour mot.";
const H2 = "pour chaque liste, pas seulement les longues";
const H3 = "23a + b";
const humain = (texte, extra = {}) => JSON.stringify({ type: "user", origin: { kind: "human" }, timestamp: "2026-10-18T10:00:00Z", message: { role: "user", content: [{ type: "text", text: texte }] }, ...extra });
const assistant = (blocs, ts = "2026-10-18T10:00:05Z") => JSON.stringify({ type: "assistant", timestamp: ts, message: { id: `m${Math.random()}`, role: "assistant", content: blocs } });
const texte = (t) => ({ type: "text", text: t });
const outil = (name, input) => ({ type: "tool_use", id: `t${Math.random()}`, name, input });

// Des chemins seulement : les fichiers que la relecture de fin de tour citait (retirée le 24/12/2026) ne s'écrivent plus.
const GROS = join(T, "gros.md"), PETIT = join(T, "petit.md"), NOTE = join(T, "nb.ipynb"), ENV = join(T, ".env"), ANCIEN = join(T, "ancien.md"), EDITE = join(T, "edite.mjs");

const DECISION = ["Voici la décision :", "", "> **D-23 — Faut-il lancer un essai de 2 semaines ?**", ">", "> - **Le problème** : la dérive naît dans la consigne.", "", "| Option | Ce qui se passe |", "|---|---|", "| (a) Essai | O4 |", "", "> **D-24 — Une autre décision ?**", "> - hors sujet"].join("\n");

const lignes = [
  humain(H1),
  assistant([texte("Je commence."), outil("Write", { file_path: ANCIEN, content: "x" })]),
  JSON.stringify({ type: "user", timestamp: "2026-10-18T10:00:06Z", message: { role: "user", content: [{ type: "tool_result", tool_use_id: "t", content: "RESULTAT-D-OUTIL-A-NE-PAS-CITER" }] } }),
  JSON.stringify({ type: "attachment", attachment: { type: "hook_success", content: "RETOUR-DE-HOOK-A-NE-PAS-CITER" } }),
  JSON.stringify({ type: "user", isMeta: true, timestamp: "2026-10-18T10:00:07Z", message: { role: "user", content: "<system-reminder>MESSAGE-SYSTEME-A-NE-PAS-CITER</system-reminder>" } }),
  JSON.stringify({ type: "user", origin: { kind: "peer", body: "x" }, isMeta: true, message: { role: "user", content: "Another Claude session sent a message: MESSAGE-DE-PAIR-A-NE-PAS-CITER" } }),
  JSON.stringify({ type: "user", origin: { kind: "task-notification" }, message: { role: "user", content: "<task-notification>NOTIFICATION-A-NE-PAS-CITER</task-notification>" } }),
  JSON.stringify({ type: "user", turnOrigin: "sdk", message: { role: "user", content: "# Rubrique figée SDK-A-NE-PAS-CITER" } }),
  JSON.stringify({ type: "user", origin: { kind: "human" }, message: { role: "user", content: "This session is being continued from a previous conversation RESUME-DE-COMPACTION-A-NE-PAS-CITER" } }),
  assistant([texte(DECISION)]),
  humain(H2),
  assistant([texte("Question suivante."), outil("Bash", { command: "node scripts/exemple.mjs --effet" })]),
  humain(H3),
  assistant([outil("Write", { file_path: PETIT, content: "x" }), outil("Edit", { file_path: EDITE, old_string: "a", new_string: "b" }), outil("NotebookEdit", { notebook_path: NOTE, new_source: "x" }),
    outil("Write", { file_path: GROS, content: "x" }), outil("Write", { file_path: ENV, content: "x" }), outil("Write", { file_path: PETIT, content: "doublon" }), outil("Read", { file_path: ANCIEN }), outil("Bash", { command: "node scripts/effet-du-dernier-tour.mjs" })]),
  assistant([texte("Restitution finale du tour.")]),
];
const TRANSCRIPT = join(T, "session.jsonl");
writeFileSync(TRANSCRIPT, lignes.join("\n") + "\n");
const CTX = { cwd: PROJET, maison: MAISON };
const REG = join(T, "registre.jsonl");
const RECORDS = lignes.map((l) => JSON.parse(l));

try {
  // ---- les messages humains ---------------------------------------------------------------------------------------
  check("vert — texteHumain rend les messages humains de la transcription mot pour mot (accents, retour à la ligne), dans l'ordre", () => {
    egal(JSON.stringify(RECORDS.map((r) => texteHumain(r)).filter((t) => t !== null)), JSON.stringify([H1, H2, H3]), "messages humains");
  });
  for (const [marqueur, quoi] of [["RESULTAT-D-OUTIL", "un résultat d'outil"], ["RETOUR-DE-HOOK", "un retour de hook"], ["MESSAGE-SYSTEME", "un message système"], ["MESSAGE-DE-PAIR", "un message d'une autre session"],
    ["NOTIFICATION-A-NE", "une notification de tâche"], ["SDK-A-NE", "un message du SDK"], ["RESUME-DE-COMPACTION", "le résumé d'une compaction"]])
    check(`rouge — ${quoi} n'est pas un message humain`, () => {
      const rec = RECORDS.find((r) => JSON.stringify(r).includes(marqueur));
      if (!rec) throw new Error(`aucune ligne de la transcription synthétique ne porte « ${marqueur} » : le cas ne prouve rien`);
      egal(texteHumain(rec), null, `${quoi} lu comme un message humain`);
    });
  check("rouge — texteHumain refuse un résultat d'outil, un message méta, un message sans origine humaine ; accepte l'ancien format (turnOrigin human)", () => {
    egal(texteHumain({ type: "user", origin: { kind: "human" }, message: { content: [{ type: "tool_result", content: "x" }] } }), null, "résultat d'outil");
    egal(texteHumain({ type: "user", isMeta: true, origin: { kind: "human" }, message: { content: "x" } }), null, "méta");
    egal(texteHumain({ type: "user", message: { content: "x" } }), null, "sans origine");
    egal(texteHumain({ type: "user", turnOrigin: "human", message: { content: "ancien format" } }), "ancien format", "ancien format");
    egal(texteHumain({ type: "user", origin: { kind: "human" }, message: { content: [{ type: "text", text: "<ide_opened_file>un fichier</ide_opened_file>" }, { type: "text", text: "ma demande" }] } }), "ma demande", "balise IDE");
  });


  check("rouge → vert (ISTO 3.2) — le référentiel (3.2.0) ne décrit plus que le test du lecteur en 2 envois, l'outil, le registre et ses comptes, renvoie à INTENTION.md section 4 (texte 3.2.0) et à ISTO-OUTILLAGE.md, et dit ce qui est retiré (D-308 (b), puis les 3 relectures à verdict et leur référentiel des règles le 24/12/2026)", () => {
    const ref = readFileSync(join(RACINE, "references", "RELECTURE-INTENTION.md"), "utf8");
    for (const m of ["version 3.1.0", "version 3.0.0", "`--agent`", "`agent_id`", "24/12/2026", "D-321 (a)", "version 2.1.0", "version 2.0.1", "22/12/2026", "ce qui dessert le message", "20/12/2026", "D-308 (b)", "references\\INTENTION.md", "section 4", "3.2.0", "ISTO-OUTILLAGE.md", "2 envois", "--preparer lecteur", "--courant",
      "--preparer fil", "--capture", "scripts\\capture.mjs --lire", "--demande", "--livrable", "--questions", "--consigner", "--point lecteur", "--point fil", "--test", "--rejeu", "rejeu à écart connu", "`rejeu: true`", "--resultat",
      "réussi après N correction(s)", "todo\\relectures-intention.jsonl", "`resultat`", "`corrections`", "`test`", "`promesses_non_tenues`", "`orphelins`", "`liens_qui_ne_tiennent_pas`", "`detail_fil`", "au même agent",
      "Ce qui est retiré", "`--preparer consigne`", "--actualiser", "--boucle", "règles de cas", "oracles\\hook-flotte.mjs", "--gabarit-consigne", "le Trio", "`relecteur`",
      "relectures à verdict", "`--preparer fin-de-tour`", "`--preparer reception`", "`--preparer coherence`", "RELECTURE-INTENTION-REGLES.json", "`--regles`", "`relectures_a_verdict`", "version 4.3.0",
      // D-352 (a) du 29/12/2026 : la passe allégée est décrite, avec son fait, son repli et le fichier que le second envoi relit.
      "version 3.2.0", "D-352 (a)", "La consigne porte le texte du livrable", "138 416 jetons", "200 000 caractères", "`premier-envoi.json`", "en diff de ses seules lignes changées", "Jusqu'à 12 000 caractères", "un appel de 3 phrases qui nomme le fichier de la consigne", "à un relecteur neuf lancé par l'outil Agent", "oracles\\hook-flotte.mjs` recopie la consigne"])
      if (!ref.includes(m)) throw new Error(`référentiel sans « ${m} »`);
    for (const m of [/## Les relectures qui restent/, /restent en service/, /CONSIGNE_V2/, /version 3\.1\.0\)/]) if (m.test(ref)) throw new Error(`le référentiel décrit encore une relecture retirée : ${m}`);
    if (ref.split(/\r?\n/).length > 90) throw new Error(`référentiel de ${ref.split(/\r?\n/).length} lignes : il doit rester court`);
  });
  // ==== D-308 (b) du 20/12/2026 (ISTO 3.0.0) : les retraits. `--preparer consigne`, le recalage des sources et la boucle de 2 passes n'existent plus ; l'ancien appel reçoit le motif ====
  check("rouge (D-308 (b)) — `--preparer consigne` est retiré : 2, le motif nomme le hook de lancement, `--gabarit-consigne` et `--preparer lecteur` ; rien n'est écrit", () => {
    const c = join(T, "consigne-agent.md"); writeFileSync(c, "Corrige les listes dès 8 lignes.\n");
    const d = join(T, "sortie-consigne-retiree");
    const r = executer(["--preparer", "consigne", "--fichier", c, "--transcript", TRANSCRIPT, "--sortie", d], {}, new Date(), CTX);
    egal(r.code, 2, "exit");
    for (const m of [/retiré/, /hook-flotte/, /--gabarit-consigne/, /--preparer lecteur/]) if (!m.test(r.sortie)) throw new Error(`le motif ne dit pas ${m} : ${r.sortie}`);
    egal(existsSync(d), false, "dossier de sortie créé par un refus");
  });
  check("rouge (D-308 (b)) — les options retirées (--actualiser, --racine, --boucle, --passe, --suite-de, --sans-rubriques, --repartition) rendent 2 avec leur motif, rien n'est écrit ; le script ne porte plus le code des règles de cas ni des contrôles de consigne", () => {
    const reg = join(T, "registre-retraits.jsonl");
    egal(Object.keys(RETIRES).sort().join(), "--actualiser,--boucle,--passe,--racine,--repartition,--sans-rubriques,--suite-de", "la liste des retraits");
    for (const opt of Object.keys(RETIRES)) {
      const r = executer([opt, "x", "--registre", reg], {}, new Date(), CTX);
      egal(r.code, 2, `exit pour ${opt}`);
      if (!/option retirée par D-308 \(b\)/.test(r.sortie) || !r.sortie.includes(opt)) throw new Error(`${opt} : ${r.sortie}`);
    }
    egal(existsSync(reg), false, "registre créé par un refus");
    egal(spawnSync(process.execPath, [join(ICI, "relecture-intention.mjs"), "--boucle", "RI-1", "--registre", join(T, "rien.jsonl")], { encoding: "utf8", cwd: PROJET }).status, 2, "exit en ligne de commande");
    const src = readFileSync(join(ICI, "relecture-intention.mjs"), "utf8");
    for (const absent of ["livrableCorrigeAbsent", "suiteOuPropositionIncomplete", "indicesDatesNonReserves", "mesureClaudePSansProfil", "detteNonDeclaree", "reglesSansTexte", "actualiserSources", "actualiserTexte", "AJOUT_CONTENU_VISIBLE", "AJOUT_LIVRABLE_CORRIGE", "AJOUT_SUITE_FORMATION", "fabriquerLivrablesConsigne", "ajoutPartDeclaree"])
      if (src.includes(absent)) throw new Error(`« ${absent} » subsiste dans le script (retiré par D-308 (b))`);
  });
  check("rouge (D-308 (b)) — `--consigner --point consigne` n'est plus écrit (2, le motif dit que les lignes anciennes restent lues) ; les points qui restent sont lecteur et fil (ISTO 3.2 : les 3 points des relectures à verdict sont retirés le 24/12/2026)", () => {
    const reg = join(T, "registre-point-retire.jsonl");
    const r = executer(["--consigner", join(T, "verdict-retire.json"), "--point", "consigne", "--type", "code", "--registre", reg], {}, new Date(), CTX);
    egal(r.code, 2, "exit"); if (!/retiré par D-308 \(b\)/.test(r.sortie) || !/lignes anciennes restent lues/.test(r.sortie)) throw new Error(r.sortie);
    egal(existsSync(reg), false, "registre créé par un refus");
    egal(POINTS.join(), "lecteur,fil", "points");
  });
  // ==== ISTO 3.2 (24/12/2026, tableau « Ce qui sort » du projet validé le 23/12/2026) : les 3 relectures à verdict sont retirées ; un appel ancien reçoit le retrait, sa date et ce qui le remplace ====
  check("rouge → vert (ISTO 3.2) — les 3 relectures à verdict sont retirées : `--preparer fin-de-tour`, `reception` et `coherence`, et `--consigner` à ces 3 points, rendent 2 avec le retrait, sa date (24/12/2026) et ce qui le remplace (le test du lecteur en 2 envois) ; rien n'est écrit ; une ligne ne s'inscrit plus qu'aux points lecteur et fil", () => {
    const piece = join(T, "piece-retrait.md"); writeFileSync(piece, "# Une pièce\n\nUn contenu.\n");
    const vRetrait = join(T, "verdict-retrait.json"); writeFileSync(vRetrait, JSON.stringify({ verdict: "sert", gravite: "aucune", ecarts: [], confiance: "elevee" }));
    const reg = join(T, "registre-retrait-3.jsonl");
    const ditLeRetrait = (r, quoi) => {
      egal(r.code, 2, `exit (${quoi})`);
      for (const m of [/retiré le 24\/12\/2026/, /relectures à verdict/, /test du lecteur en 2 envois/, /--preparer lecteur/, /--preparer fil/]) if (!m.test(r.sortie)) throw new Error(`${quoi} : le refus ne dit pas ${m} : ${r.sortie.slice(0, 400)}`);
    };
    for (const [mode, extra] of [["fin-de-tour", []], ["reception", ["--fichier", piece]], ["coherence", ["--fichier", piece, "--fichier", piece]]]) {
      const d = join(T, `sortie-retrait-${mode}`);
      ditLeRetrait(executer(["--preparer", mode, ...extra, "--transcript", TRANSCRIPT, "--sortie", d], {}, new Date(), CTX), `--preparer ${mode}`);
      egal(existsSync(d), false, `dossier de sortie créé par le refus de --preparer ${mode}`);
      ditLeRetrait(executer(["--consigner", vRetrait, "--point", mode, "--type", "code", ...(mode === "reception" ? ["--fichier", piece] : []), "--registre", reg, "--session", "sess-retrait"], {}, new Date(), CTX), `--consigner --point ${mode}`);
    }
    egal(existsSync(reg), false, "registre créé par un refus");
    egal(POINTS.join(), "lecteur,fil", "points où une ligne s'inscrit encore");
    const inconnu = executer(["--consigner", vRetrait, "--point", "milieu", "--type", "code", "--registre", reg], {}, new Date(), CTX);
    egal(inconnu.code, 2, "point inconnu"); if (!/--point attend lecteur, fil$/.test(inconnu.sortie)) throw new Error(inconnu.sortie);
    egal(spawnSync(process.execPath, [join(ICI, "relecture-intention.mjs"), "--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--sortie", join(T, "sortie-retrait-cli")], { encoding: "utf8", cwd: PROJET }).status, 2, "exit en ligne de commande");
  });
  check("rouge → vert (ISTO 3.2) — le registre d'avant reste lisible : sur un registre fabriqué qui porte des lignes des 3 points retirés (et du point consigne), `--releve` les compte toujours au tableau, sans erreur, et les dit « relectures à verdict, retirées le 24/12/2026 » ; le relevé JSON les compte à part, sur la même fenêtre de dates", () => {
    const reg = join(T, "registre-verdicts-anciens.jsonl");
    const L = (id, ts, point, type, v, g) => JSON.stringify({ ts, ev: "relecture", id, point, type, verdict: v, gravite: g, ecarts: v === "derive" ? 1 : 0, alerte: v === "derive" && g === "majeure", passe: 0, suite_de: null, chaine: id, projet: "monprojet", session: "sess-a" });
    writeFileSync(reg, [L("RI-20261101-01", "2026-11-01T09:00:00Z", "fin-de-tour", "code", "sert", "aucune"), L("RI-20261101-02", "2026-11-01T10:00:00Z", "fin-de-tour", "code", "derive", "majeure"),
      L("RI-20261102-01", "2026-11-02T09:00:00Z", "reception", "etude", "sert", "mineure"), L("RI-20261103-01", "2026-11-03T09:00:00Z", "coherence", "etude", "derive", "mineure"),
      L("RI-20261104-01", "2026-11-04T09:00:00Z", "consigne", "consigne", "sert", "aucune"),
      JSON.stringify({ ts: "2026-12-22T09:00:00Z", ev: "relecture", id: "RI-20261222-01", point: "lecteur", type: "etude", resultat: "reussi", corrections: 0, alerte: false, passe: 0, suite_de: null, chaine: "RI-20261222-01", projet: "monprojet", session: "sess-a", fichier: "c:/x/a.md" })].join("\n") + "\n");
    const r = executer(["--releve", "--json", "--registre", reg], {}, new Date(), CTX);
    egal(r.code, 0, "exit");
    egal(r.releve.total.relectures, 6, "toutes les lignes d'avant restent au tableau");
    egal(JSON.stringify(r.releve.lignes.map((x) => [x.type, x.point, x.relectures])), JSON.stringify([["code", "fin-de-tour", 2], ["consigne", "consigne", 1], ["etude", "coherence", 1], ["etude", "lecteur", 1], ["etude", "reception", 1]]), "le tableau par type et par point");
    egal(JSON.stringify(r.releve.relectures_a_verdict), JSON.stringify({ retirees_le: "2026-12-24", points: ["fin-de-tour", "reception", "coherence"], relectures: 4, point_consigne: { retire_le: "2026-12-20", relectures: 1 } }), "les relectures à verdict comptées à part");
    egal(r.releve.lecteur.tests, 1, "le test du lecteur garde son compte");
    const texte = executer(["--releve", "--registre", reg], {}, new Date(), CTX);
    egal(texte.code, 0, "exit texte");
    if (!/relectures à verdict, retirées le 24\/12\/2026 \(ISTO 3\.2\) : 4 ligne\(s\) d'avant aux points fin-de-tour, reception, coherence/.test(texte.sortie)) throw new Error(texte.sortie);
    if (!/code\s+fin-de-tour\s+2\s+1/.test(texte.sortie)) throw new Error("le tableau ne compte plus les lignes d'avant : " + texte.sortie);
    egal(executer(["--releve", "--json", "--depuis", "2026-11-03", "--registre", reg], {}, new Date(), CTX).releve.relectures_a_verdict.relectures, 1, "même fenêtre de dates que le tableau");
    egal(executer(["--releve", "--json", "--registre", join(T, "rien-verdicts.jsonl")], {}, new Date(), CTX).releve.relectures_a_verdict.relectures, 0, "registre absent");
  });
  check("rouge → vert (ISTO 3.2) — le référentiel des règles sort avec les 3 relectures à verdict : `--regles` rend 2 avec le retrait, sa date et ce qui le remplace, à tout mode ; le fichier n'est plus au dépôt et le script n'en porte plus le code", () => {
    for (const mode of [["--releve"], ["--preparer", "lecteur", "--demande", "Dis-moi si le plan tient.", "--livrable", TRANSCRIPT]]) {
      const r = executer([...mode, "--regles", join(T, "regles.json")], {}, new Date(), CTX);
      egal(r.code, 2, `exit (${mode[0]})`);
      for (const m of [/option retirée le 24\/12\/2026/, /--regles/, /référentiel des règles/, /relectures à verdict/, /test du lecteur en 2 envois/]) if (!m.test(r.sortie)) throw new Error(`${mode[0]} : le refus ne dit pas ${m} : ${r.sortie}`);
    }
    egal(existsSync(join(RACINE, "references", "RELECTURE-INTENTION-REGLES.json")), false, "references/RELECTURE-INTENTION-REGLES.json est encore au dépôt");
    const src = readFileSync(join(ICI, "relecture-intention.mjs"), "utf8");
    for (const absent of ["problemesReferentiel", "verifierSources", "reglesDesTypes", "REGLES_DEFAUT", "fabriquerRegles", "chargerRegles", "regle: 600"]) if (src.includes(absent)) throw new Error(`« ${absent} » subsiste dans le script`);
    egal(["problemesReferentiel", "verifierSources", "reglesDesTypes", "REGLES_DEFAUT"].filter((n) => n in RI).join(), "", "exports retirés");
  });

  // ---- la transcription par défaut : sans --session, --consigner prend pour session celle de la transcription la plus récente du projet courant ----
  // Elle servait aussi à `--preparer fin-de-tour`, retiré le 24/12/2026 (ISTO 3.2) : les 2 cas se jouent sur la session d'une passe du test du lecteur.
  const profil = join(T, "profil");
  const dossierProjet = join(profil, "projects", slug), autre = join(profil, "projects", "autre-projet");
  mkdirSync(dossierProjet, { recursive: true }); mkdirSync(autre, { recursive: true });
  const ecrire = (f, mot, date) => { writeFileSync(f, humain(mot) + "\n"); utimesSync(f, date, date); };
  ecrire(join(dossierProjet, "vieille.jsonl"), "MESSAGE-DE-LA-VIEILLE", new Date("2026-10-10T10:00:00Z"));
  ecrire(join(dossierProjet, "recente.jsonl"), "MESSAGE-DE-LA-RECENTE", new Date("2026-10-17T10:00:00Z"));
  ecrire(join(autre, "plus-recente-mais-ailleurs.jsonl"), "MESSAGE-D-UN-AUTRE-PROJET", new Date("2026-10-18T10:00:00Z"));
  const LIV_DEFAUT = join(T, "livrable-defaut.md"); writeFileSync(LIV_DEFAUT, "# Un livrable\n");
  const REP_DEFAUT = join(T, "reponse-defaut.md"); writeFileSync(REP_DEFAUT, "1. Le livrable m'a suffi.\n");
  const passeSansSession = (reg, ctx) => executer(["--consigner", REP_DEFAUT, "--point", "lecteur", "--type", "etude", "--fichier", LIV_DEFAUT, "--resultat", "réussi", "--registre", reg], { CLAUDE_CONFIG_DIR: profil }, new Date(), ctx);
  check("vert — par défaut, la transcription la plus récente du projet courant (pas celle d'un autre projet, pas une plus ancienne)", () => {
    const r = passeSansSession(join(T, "registre-session-defaut.jsonl"), CTX);
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    egal(r.ligne.session, "recente", "session tirée de la transcription la plus récente du projet");
  });
  check("rouge — sans transcription pour le projet courant : la session reste « inconnue », et rien n'est inventé", () => {
    const r = passeSansSession(join(T, "registre-session-inconnue.jsonl"), { cwd: join(T, "projet-sans-transcription"), maison: MAISON });
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    egal(r.ligne.session, "inconnue", "session sans transcription");
  });

  // ---- le registre ------------------------------------------------------------------------------------------------
  const verdict = (o) => { const f = join(T, `verdict-${Math.random().toString(36).slice(2)}.json`); writeFileSync(f, typeof o === "string" ? o : JSON.stringify(o)); return f; };
  const lignesReg = () => (existsSync(REG) ? readFileSync(REG, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
  // TF-2146 : le journal public ne reçoit pas le nom réel du dossier ; un projet au nom réel inventé, pour le cas du point lecteur.
  const PRODUIT_REEL = join(T, "AtelierZetaPrive");
  mkdirSync(PRODUIT_REEL, { recursive: true });
  const dirCite = { cwd: PRODUIT_REEL, maison: MAISON };
  // Le registre d'avant, écrit à la main (plus aucune relecture à verdict ne s'écrit depuis le 24/12/2026) : une relecture sans alerte, puis une dérive majeure, l'alerte que --confirmer reçoit.
  writeFileSync(REG, [{ ts: "2026-10-18T12:00:00.000Z", ev: "relecture", id: "RI-20261018-01", point: "fin-de-tour", type: "etude", verdict: "sert", gravite: "mineure", ecarts: 0, alerte: false, passe: 0, suite_de: null, chaine: "RI-20261018-01", projet: "monprojet", session: "sess-1" },
    { ts: "2026-10-18T12:00:00.000Z", ev: "relecture", id: "RI-20261018-02", point: "coherence", type: "code", verdict: "derive", gravite: "majeure", ecarts: 1, alerte: true, passe: 0, suite_de: null, chaine: "RI-20261018-02", projet: "monprojet", session: "sess-1" }].map((l) => JSON.stringify(l)).join("\n") + "\n");
  check("vert — --confirmer : la réponse humaine à une alerte est consignée (oui / non), la dernière fait foi", () => {
    const r = executer(["--confirmer", "RI-20261018-02", "oui", "--registre", REG], {}, new Date("2026-10-18T13:00:00Z"), CTX);
    egal(r.code, 0, "exit"); if (!/CONFIRMÉE/.test(r.sortie)) throw new Error(r.sortie);
    const dernier = lignesReg().pop();
    egal(dernier.ev, "confirmation", "ev"); egal(dernier.id, "RI-20261018-02", "id"); egal(dernier.confirme, true, "confirme");
  });
  check("rouge — --confirmer : identifiant inconnu, relecture sans alerte, réponse autre que oui/non : 2, rien d'écrit", () => {
    const avant = readFileSync(REG, "utf8");
    egal(executer(["--confirmer", "RI-20200101-01", "oui", "--registre", REG], {}, new Date(), CTX).code, 2, "id inconnu");
    egal(executer(["--confirmer", "RI-20261018-01", "oui", "--registre", REG], {}, new Date(), CTX).code, 2, "sans alerte");
    egal(executer(["--confirmer", "RI-20261018-02", "peut-être", "--registre", REG], {}, new Date(), CTX).code, 2, "réponse");
    egal(readFileSync(REG, "utf8"), avant, "registre modifié par un refus");
  });

  // ---- le relevé --------------------------------------------------------------------------------------------------
  check("vert — --releve : par type et par point, relectures, dérives, alertes confirmées et infirmées", () => {
    const reg2 = join(T, "registre-releve.jsonl");
    const L = (id, ts, point, type, verdictV, gravite, alerte) => JSON.stringify({ ts, ev: "relecture", id, point, type, verdict: verdictV, gravite, ecarts: alerte ? 1 : 0, alerte });
    writeFileSync(reg2, [
      L("A", "2026-10-18T09:00:00Z", "fin-de-tour", "etude", "sert", "mineure", false),
      L("B", "2026-10-18T10:00:00Z", "fin-de-tour", "etude", "derive", "majeure", true),
      L("C", "2026-10-19T10:00:00Z", "fin-de-tour", "etude", "derive", "majeure", true),
      L("D", "2026-10-19T11:00:00Z", "consigne", "consigne", "derive", "bloquante", true),
      L("E", "2026-10-20T11:00:00Z", "consigne", "consigne", "sert", "aucune", false),
      JSON.stringify({ ts: "2026-10-19T12:00:00Z", ev: "confirmation", id: "B", confirme: true }),
      JSON.stringify({ ts: "2026-10-19T12:01:00Z", ev: "confirmation", id: "C", confirme: false }),
    ].join("\n") + "\n");
    const r = executer(["--releve", "--json", "--registre", reg2], {}, new Date(), CTX);
    egal(r.code, 0, "exit");
    const etude = r.releve.lignes.find((x) => x.type === "etude" && x.point === "fin-de-tour");
    const cons = r.releve.lignes.find((x) => x.type === "consigne" && x.point === "consigne");
    egal(JSON.stringify([etude.relectures, etude.derives, etude.confirmees, etude.infirmees, etude.sans_reponse]), "[3,2,1,1,0]", "étude");
    egal(JSON.stringify([cons.relectures, cons.derives, cons.confirmees, cons.infirmees, cons.sans_reponse]), "[2,1,0,0,1]", "consigne");
    egal(r.releve.total.relectures, 5, "total");
    const depuis = executer(["--releve", "--json", "--depuis", "2026-10-19", "--registre", reg2], {}, new Date(), CTX).releve;
    egal(depuis.total.relectures, 3, "depuis le 19/10");
    const texteReleve = executer(["--releve", "--registre", reg2], {}, new Date(), CTX).sortie;
    if (!/etude\s+fin-de-tour\s+3\s+2/.test(texteReleve) || !/TOTAL/.test(texteReleve)) throw new Error(texteReleve);
  });
  check("borne — --releve sur un registre absent ou une date invalide : exit 0 toujours, et le dit", () => {
    const r = executer(["--releve", "--registre", join(T, "inexistant.jsonl")], {}, new Date(), CTX);
    egal(r.code, 0, "exit"); if (!/aucune relecture consignée/.test(r.sortie)) throw new Error(r.sortie);
    const d = executer(["--releve", "--depuis", "hier", "--registre", join(T, "inexistant.jsonl")], {}, new Date(), CTX);
    egal(d.code, 0, "exit date invalide"); if (!/--depuis attend AAAA-MM-JJ/.test(d.sortie)) throw new Error(d.sortie);
  });
  check("borne — une option inconnue, ou aucun mode : 2", () => {
    egal(executer(["--inconnue"], {}, new Date(), CTX).code, 2, "option inconnue");
    egal(executer([], {}, new Date(), CTX).code, 2, "aucun mode");
    egal(executer(["--preparer", "milieu"], {}, new Date(), CTX).code, 2, "point inconnu");
  });
  check("vert — --consigner accepte tous les types du mandat (dont presentation et exigences)", () => {
    for (const t of ["etude", "restitution", "code", "page", "lot", "consigne", "presentation", "exigences", "autre"]) if (!TYPES.includes(t)) throw new Error(`type « ${t} » refusé`);
  });

  // ==== D-308 (b) du 20/12/2026 : la boucle de correction à 2 passes n'est plus exigée ; les lignes anciennes (chaînes de D-26 (a)) restent lues ====
  const ecart = (nature, n = 1) => ({ la_demande_dit: `la demande dit ${n}`, le_livrable_fait: `le livrable fait ${n}`, pourquoi: `pourquoi ${n}`, ...(nature ? { nature } : {}) });
  const lireB = (reg) => (existsSync(reg) ? readFileSync(reg, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
  // Les lignes anciennes, écrites à la main : une chaîne de passes (`passe`, `suite_de`, `chaine`) que `--consigner` n'écrit plus.
  const anc = (id, v, g, ecarts, extra = {}) => {
    const detail = ecarts.map((e) => ({ nature: e.nature || "non_precisee", la_demande_dit: e.la_demande_dit, le_livrable_fait: e.le_livrable_fait, pourquoi: e.pourquoi }));
    const natures = { hors_demande: 0, choix_humain: 0, non_precisee: 0 }; for (const d of detail) natures[d.nature]++;
    return { ts: "2026-10-19T12:00:00Z", ev: "relecture", id, point: "fin-de-tour", type: "page", verdict: v, gravite: g, ecarts: ecarts.length, natures, detail_ecarts: detail, confiance: "elevee",
      alerte: v === "derive" && ["majeure", "bloquante"].includes(g), passe: 0, suite_de: null, chaine: id, projet: "monprojet", session: "sess-b", ...extra };
  };
  const ecrireAnc = (nom, lignes) => { const f = join(T, `${nom}.jsonl`); writeFileSync(f, lignes.map((l) => JSON.stringify(l)).join("\n") + "\n"); return f; };
  check("vert (D-308 (b)) — les lignes anciennes restent lues : etatChaine suit une chaîne de 3 relectures levée ; l'écart qui résiste à 2 passes est posé à l'humain, y compris hors_demande ; un choix humain ou une nature non précisée n'ouvre aucune passe", () => {
    const lev = [anc("A", "derive", "majeure", [ecart("hors_demande", 1), ecart("choix_humain", 2)]), anc("B", "derive", "majeure", [ecart("hors_demande", 3)], { passe: 1, suite_de: "A", chaine: "A" }), anc("C", "sert", "aucune", [], { passe: 2, suite_de: "B", chaine: "A" })];
    const eC = etatChaine(lev, "A");   // l'état se lit depuis n'importe quel maillon
    egal(eC.etat, "levee", "état final"); egal(eC.relectures_faites, 3, "3 relectures"); egal(eC.passes_faites, 2, "2 passes"); egal(eC.prochaine_passe_permise, false, "plus de passe");
    egal(eC.derniere.id, "C", "dernière relecture"); egal(eC.relectures.map((x) => x.passe).join(","), "0,1,2", "numéros de passe"); egal(eC.a_poser_a_l_humain.length, 1, "le choix humain de A reste posé");
    egal(etatChaine(lev, "C").chaine, "A", "depuis le dernier maillon");
    const epuisee = [anc("X1", "derive", "bloquante", [ecart("hors_demande", 1)]), anc("X2", "derive", "majeure", [ecart("hors_demande", 2)], { passe: 1, suite_de: "X1" }), anc("X3", "derive", "majeure", [ecart("hors_demande", 3)], { passe: 2, suite_de: "X2" })];
    const e = etatChaine(epuisee, "X1");
    egal(e.etat, "a_poser", "état"); egal(e.prochaine_passe_permise, false, "passe permise"); egal(e.prochaine_passe, null, "prochaine passe");
    egal(e.a_poser_a_l_humain.length, 1, "écarts posés"); egal(e.a_poser_a_l_humain[0].motif, "passes_epuisees", "motif");
    const humain2 = etatChaine([anc("Q", "derive", "majeure", [ecart("choix_humain", 1), ecart("choix_humain", 2)])], "Q");
    egal(humain2.etat, "a_poser", "choix humain : état"); egal(humain2.a_poser_a_l_humain.length, 2, "les deux choix posés"); egal(humain2.prochaine_passe_permise, false, "aucune passe pour un choix humain");
    const np = etatChaine([anc("N", "derive", "majeure", [ecart(null, 1)])], "N");
    egal(np.etat, "a_poser", "nature non précisée : état"); egal(np.a_poser_a_l_humain[0].motif, "nature_non_precisee", "motif");
    const sansDetail = [{ ts: "2026-10-18T10:00:00Z", ev: "relecture", id: "RI-20261018-01", point: "fin-de-tour", type: "etude", verdict: "derive", gravite: "majeure", ecarts: 1, alerte: true }];
    const s = etatChaine(sansDetail, "RI-20261018-01");
    egal(s.etat, "a_poser", "alerte d'avant la v2 : état"); egal(s.prochaine_passe_permise, false, "alerte d'avant la v2 : passe"); egal(s.a_poser_a_l_humain.length, 1, "écart posé");
    egal(etatChaine(sansDetail, "RI-inconnu"), null, "identifiant inconnu");
  });
  check("vert (D-308 (b)) — --releve lit les lignes anciennes : corrigées, chaînes, levées sans l'humain, écarts levés, écarts posés à l'humain, par type ; une alerte corrigée n'est pas « sans réponse »", () => {
    const reg = ecrireAnc("releve-boucle", [
      anc("A1", "derive", "majeure", [ecart("hors_demande", 1), ecart("choix_humain", 2)]), anc("A2", "sert", "aucune", [], { passe: 1, suite_de: "A1", chaine: "A1" }),
      anc("X1", "derive", "majeure", [ecart("hors_demande", 1)]), anc("X2", "derive", "majeure", [ecart("hors_demande", 2)], { passe: 1, suite_de: "X1", chaine: "X1" }), anc("X3", "derive", "majeure", [ecart("hors_demande", 3)], { passe: 2, suite_de: "X2", chaine: "X1" }),
      anc("E1", "sert", "aucune", [], { type: "etude" })]);
    const rel = () => executer(["--releve", "--json", "--registre", reg], {}, new Date(), CTX).releve;
    const page = rel().lignes.find((x) => x.type === "page"), etude = rel().lignes.find((x) => x.type === "etude");
    egal(JSON.stringify([page.relectures, page.derives, page.alertes, page.corrigees, page.sans_reponse, page.confirmees]), "[5,4,4,3,1,0]", "page : relectures, dérives, alertes, corrigées, sans réponse, confirmées");
    egal(JSON.stringify([page.chaines, page.levees, page.ecarts_leves, page.ecarts_poses]), "[2,1,2,2]", "page : chaînes, levées, écarts levés, écarts posés");
    egal(JSON.stringify([etude.chaines, etude.levees, etude.ecarts_poses]), "[1,0,0]", "étude");
    egal(rel().total.levees, 1, "total des chaînes levées");
    executer(["--confirmer", "X3", "oui", "--registre", reg], {}, new Date(), CTX);
    const apres = rel().lignes.find((x) => x.type === "page");
    egal(JSON.stringify([apres.confirmees, apres.sans_reponse, apres.corrigees]), "[1,0,3]", "après --confirmer de l'écart posé");
    const texte = executer(["--releve", "--registre", reg], {}, new Date(), CTX).sortie;
    if (!/levées sans l'humain/.test(texte) || !/écarts posés à l'humain/.test(texte) || !/page\s+fin-de-tour\s+5\s+4\s+4/.test(texte)) throw new Error(texte);
    if (!/retirée par D-308 \(b\) : ses lignes anciennes restent lues/.test(texte)) throw new Error("la légende ne dit pas que la boucle est retirée");
    egal(executer(["--releve", "--json", "--depuis", "2026-10-20", "--registre", reg], {}, new Date(), CTX).releve.total.chaines, 0, "relevé depuis une date postérieure");
    egal(releverRegistre(lireB(reg)).total.chaines, 3, "releverRegistre");
  });

  // ==== D-308 (b) du 20/12/2026 (ISTO 3.0.0, section 4) : LE TEST DU LECTEUR. Le relecteur reçoit les seuls mots du demandeur et le livrable ====
  const LECT = join(T, "lecteur"); mkdirSync(LECT, { recursive: true });
  const DEMANDE_L = "je voudrais savoir pourquoi 6 marchés et pas 7, et ce qu'on peut faire avec ces outils, pour quels usages.\nEt si l'étude doit changer de périmètre.";
  const LIVRABLE_L = join(LECT, "Digit-AI - Note - Les marches - 20261220a.md"); writeFileSync(LIVRABLE_L, "# Les marchés\n\nLa réponse : 6 marchés, parce que le 7e n'a pas de volume.\n");
  const QUESTIONS_L = join(LECT, "questions.md"); writeFileSync(QUESTIONS_L, "# Questions à rejouer\n- Pourquoi 6 marchés et pas 7 ?\n2. Qu'est-ce qu'on peut faire avec ces outils ?\nQ3 : Pour quels usages ?\n\n");
  const lecteur = (extra, ctx = CTX) => executer(["--preparer", "lecteur", ...extra], { CLAUDE_CONFIG_DIR: join(T, "profil-vide") }, new Date("2026-12-20T10:00:00Z"), ctx);
  check("rouge → vert — `--preparer lecteur` : la consigne cite la demande mot pour mot, nomme le livrable, pose les 3 gestes et les questions à rejouer une à une, sans lire aucune transcription ; elle est écrite dans consigne-lecteur.md", () => {
    const d = join(T, "sortie-lecteur");
    const r = lecteur(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--questions", QUESTIONS_L, "--sortie", d]);
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    egal(readFileSync(join(d, "consigne-lecteur.md"), "utf8"), r.consigne, "le fichier est la consigne imprimée");
    for (const m of ["> je voudrais savoir pourquoi 6 marchés et pas 7, et ce qu'on peut faire avec ces outils, pour quels usages.", "> Et si l'étude doit changer de périmètre.",
      "Tu es un relecteur qui n'a pas écrit le livrable", "Accomplir l'usage avec le livrable seul", "Répondre à chaque question à rejouer depuis le livrable", "Dire ce qui te manque pour agir",
      "- Q1. Pourquoi 6 marchés et pas 7 ?", "- Q2. Qu'est-ce qu'on peut faire avec ces outils ?", "- Q3. Pour quels usages ?", "sans réponse dans le livrable",
      "Seuls les contraintes et les interdits explicites de la demande se jugent à la lettre", "un ajout utile n'est pas un défaut", "une restriction que la demande n'autorisait pas en reste un",
      "au plus 600 mots", "N'écris aucun fichier", `LIVRABLE (fichier \`${LIVRABLE_L}\`, recopié en entier) :`])
      if (!r.consigne.includes(m)) throw new Error(`la consigne ne porte pas « ${m} » : ${r.consigne.slice(0, 500)}`);
    if (/Q4\./.test(r.consigne) || /E1\./.test(r.consigne)) throw new Error("une question ou une vérification d'étude en trop");
    if (/transcription|demande\.txt|livrables\.md/.test(r.consigne)) throw new Error("la consigne du lecteur renvoie à la mécanique de la relecture de fin de tour");
    if (!/« lecteur »/.test(r.sortie) || !/Test du lecteur/.test(r.sortie) || !/Trio/.test(r.sortie) || !/`relecteur`/.test(r.sortie) || !/node scripts\\relecture-intention\.mjs --consigner <réponse-du-lecteur\.md> --point lecteur/.test(r.sortie)) throw new Error(r.sortie);
    if (!/--fichier "[^"]*Les marches - 20261220a\.md"/.test(r.sortie)) throw new Error("le chemin du livrable (à espaces) n'est pas entre guillemets dans la commande de consignation : " + r.sortie.slice(-500));
  });
  // A7 (réponse « A6, A7 » du porteur, 22/12/2026, ISTO 3.1.1) : LE POINT 3 JUGE AUSSI L'EFFET DU MESSAGE, à double sens. Le fait : le porteur a refusé une diapositive qui s'ouvrait sur un encadré rouge « Sans ISTO » ;
  // 2 tests du lecteur joués avant la remise n'avaient rien vu, leur consigne jugeant la compréhension du texte et non ce qu'un passage fait au message. VERT : la consigne rendue et la section 4 d'INTENTION.md disent
  // tous deux les deux volets (ce qui manque pour agir ; ce qui dessert le message : contredit ce que le livrable promeut, place trop forte par la position, la taille ou la couleur), et la section 4 garde TROIS points
  // (on amende le point 3, on n'en ajoute pas un quatrième). ROUGE : la consigne d'avant (point 3 sur le seul manque) est refusée par le même contrôle, et un livrable qui n'est pas une étude ne gagne aucun E1.
  const VOLETS_EFFET = [/Dire ce qui te manque pour agir, et ce qui dessert le message/, /contredit ce que le livrable promeut/, /sa position/, /sa taille/, /sa couleur/, /ce que le livrable promeut ou défend/, /\(b\) ce qui dessert le message, ou « rien »/];
  const manqueEffet = (consigne) => VOLETS_EFFET.filter((re) => !re.test(consigne)).map(String);
  check("A7 vert → rouge — la consigne du lecteur (point 3) demande ce qui manque pour agir ET ce qui dessert le message ; l'ancienne consigne du point 3 est refusée par le même contrôle ; la section 4 d'INTENTION.md porte 5 étapes depuis la 3.2.0 et son point 3 dit les deux volets", () => {
    const r = lecteur(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--questions", QUESTIONS_L, "--sortie", join(T, "sortie-effet")]);
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    egal(JSON.stringify(manqueEffet(r.consigne)), "[]", "la consigne rendue porte les deux volets du point 3");
    egal(consigneLecteur({ demande: DEMANDE_L, livrable: LIVRABLE_L, questions: ["Q ?"] }).includes("ce qui dessert le message"), true, "consigneLecteur (fonction pure) porte le volet");
    const ancienne = r.consigne.replace(/3\. \*\*Dire ce qui te manque pour agir, et ce qui dessert le message\.\*\*[^\n]*/, "3. **Dire ce qui te manque pour agir** : liste courte, chaque manque avec la section concernée.");
    if (ancienne === r.consigne) throw new Error("le remplacement de la consigne d'avant n'a rien changé : le rouge ne prouve rien");
    egal(manqueEffet(ancienne).length, VOLETS_EFFET.length, "la consigne d'avant est refusée sur chacun des volets");
    if (/Q4\./.test(r.consigne) || /E1\./.test(r.consigne)) throw new Error("une question ou une vérification d'étude en trop");
    const doctrine = readFileSync(join(RACINE, "references", "INTENTION.md"), "utf8").replace(/\r\n/g, "\n");
    const section4 = doctrine.split(/^## 4\./m)[1].split(/^## 5\./m)[0];
    const points = section4.split("\n").filter((l) => /^\d+\. /.test(l));
    // ISTO 3.2.0 (24/12/2026) : la section 4 gagne les étapes 4 et 5, la descente et la remontée du fil ; le point 3, amendé par A7, ne bouge pas.
    egal(points.length, 5, `la section 4 porte 5 étapes (1 à 3 pour l'usage, 4 et 5 pour le fil) : ${points.join(" | ")}`);
    const bloc3 = section4.split(/^3\. /m)[1].split(/\n\n/)[0].replace(/\s+/g, " ");
    for (const m of ["dire ce qui lui manque pour agir", "ce qui dessert le message", "contredit ce que le livrable promeut", "sa position, sa taille ou sa couleur"])
      if (!bloc3.includes(m)) throw new Error(`le point 3 d'INTENTION.md ne dit pas « ${m} » : ${bloc3}`);
    // L'histoire des versions a quitté la méthode avec la 3.2.0 : la version se lit en tête d'INTENTION.md, l'origine A7 dans l'outillage.
    const outillage = readFileSync(join(RACINE, "references", "ISTO-OUTILLAGE.md"), "utf8").replace(/\r\n/g, "\n");
    if (!/^Version 3\.2\.1/m.test(doctrine)) throw new Error("l'en-tête d'INTENTION.md ne dit pas « Version 3.2.1 »");
    if (!/3\.1\.1 et 3\.1\.0 du 22\/12\/2026, décisions A7 et D-312 \(a\)/.test(outillage)) throw new Error("references/ISTO-OUTILLAGE.md ne porte plus l'origine A7 de la version 3.1.1 dans sa ligne « Versions »");
  });
  check("vert — le lecteur d'une ÉTUDE vérifie 3 choses de plus (réponse et recommandation en tête, usages avec leurs données, bornes avec leur alternative) : par --type etude, par le dossier 03-etudes, ou par « - Etude - » dans le nom", () => {
    const dossierEtudes = join(LECT, "output", "03-etudes"); mkdirSync(dossierEtudes, { recursive: true });
    const nommee = join(LECT, "Digit-AI - Etude - Les marches - 20261220b.md"), rangee = join(dossierEtudes, "Digit-AI - Revue - Les marches - 20261220c.md");
    writeFileSync(nommee, "# E\n"); writeFileSync(rangee, "# R\n");
    for (const [extra, motif] of [[["--livrable", LIVRABLE_L, "--type", "etude"], /--type etude/], [["--livrable", rangee], /dossier 03-etudes/], [["--livrable", nommee], /- Etude -/]]) {
      const r = lecteur(["--demande", DEMANDE_L, ...extra, "--sortie", join(T, `s-etude-${Math.random().toString(36).slice(2)}`)]);
      egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`); egal(r.etude, true, "étude reconnue");
      for (const m of [/E1\. La réponse et sa recommandation sont en tête/, /E2\. Ce qu'on peut faire avec le résultat : les usages possibles, chacun avec les données qu'il demande/, /E3\. Les bornes retenues[^\n]*chacune avec son alternative écartée/, /au plus 750 mots/])
        if (!m.test(r.consigne)) throw new Error(`la consigne d'étude ne porte pas ${m} : ${r.consigne.slice(-700)}`);
      if (!motif.test(r.sortie) || !/ÉTUDE/.test(r.sortie)) throw new Error(`la sortie ne dit pas pourquoi c'est une étude : ${r.sortie.slice(0, 500)}`);
    }
    const ordinaire = lecteur(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--type", "page", "--sortie", join(T, "s-ordinaire")]);
    egal(ordinaire.etude, false, "un livrable ordinaire n'est pas une étude"); if (/E1\./.test(ordinaire.consigne) || !/ordinaire/.test(ordinaire.sortie)) throw new Error(ordinaire.sortie.slice(0, 500));
    egal(reconnaitreEtude({ types: [], livrable: "C:\\p\\Digit-AI - Etude - X - 20261220a.md" }).etude, true, "reconnaitreEtude : nom");
    egal(reconnaitreEtude({ types: ["page", "etude"], livrable: "x.md" }).etude, true, "reconnaitreEtude : --type parmi plusieurs");
    egal(reconnaitreEtude({ types: [], livrable: "C:\\p\\Digit-AI - Etudes de marche.md" }).etude, false, "« Etudes » dans un nom n'est pas « - Etude - »");
  });
  check("vert — sans --questions, le lecteur relève lui-même les questions de la demande (la sortie le dit) ; lireQuestions ôte puces, numéros, « Qn : », titres et lignes vides", () => {
    const r = lecteur(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--sortie", join(T, "s-sans-questions")]);
    egal(r.code, 0, "exit");
    if (!/aucune liste n'est fournie\) Relève toi-même, dans les mots du demandeur, chaque question/.test(r.consigne) || /- Q1\. /.test(r.consigne)) throw new Error(r.consigne.slice(0, 900));
    if (!/relevées par le lecteur dans la demande/.test(r.sortie)) throw new Error(r.sortie.slice(0, 400));
    egal(JSON.stringify(lireQuestions("# T\n- une ?\n* deux ?\n3. trois ?\nQ4 : quatre ?\n  Q5. cinq ?\n\n  - six ?  \n")), JSON.stringify(["une ?", "deux ?", "trois ?", "quatre ?", "cinq ?", "six ?"]), "lireQuestions");
  });
  check("vert — `--demande` est un fichier lu tel quel, ou un texte donné ; un chemin en .md ou .txt qui n'existe pas n'est JAMAIS pris pour le texte de la demande (2)", () => {
    const f = join(LECT, "demande.txt"); writeFileSync(f, "Dis-moi si le plan tient.\nEt pourquoi.\n");
    const r = lecteur(["--demande", f, "--livrable", LIVRABLE_L, "--sortie", join(T, "s-demande-fichier")]);
    egal(r.code, 0, "exit fichier"); if (!r.consigne.includes("> Dis-moi si le plan tient.\n> Et pourquoi.") || !r.sortie.includes(f)) throw new Error(r.consigne.slice(0, 500));
    const texte = lecteur(["--demande", "Dis-moi si le plan tient", "--livrable", LIVRABLE_L, "--sortie", join(T, "s-demande-texte")]);
    egal(texte.code, 0, "exit texte"); if (!/texte donné en argument/.test(texte.sortie)) throw new Error(texte.sortie.slice(0, 300));
    const absent = lecteur(["--demande", join(LECT, "absente.md"), "--livrable", LIVRABLE_L, "--sortie", join(T, "s-demande-absente")]);
    egal(absent.code, 2, "chemin .md absent"); if (!/n'existe pas/.test(absent.sortie)) throw new Error(absent.sortie);
    egal(existsSync(join(T, "s-demande-absente")), false, "dossier créé par un refus");
    const vide = join(LECT, "vide.md"); writeFileSync(vide, "  \n");
    egal(lecteur(["--demande", vide, "--livrable", LIVRABLE_L]).code, 2, "demande vide (fichier)"); egal(lireDemande("   ").ok, false, "lireDemande : texte vide");
  });
  check("rouge — `--preparer lecteur` refuse (2, rien n'est écrit) : sans --demande, sans --livrable, un livrable absent ou un dossier, --fichier (c'est --livrable), --transcript (il ne lit rien), des questions absentes, vides ou trop nombreuses, un --type inconnu", () => {
    const d = join(T, "sortie-refus-lecteur");
    const vides = join(LECT, "questions-vides.md"); writeFileSync(vides, "# Rien\n\n");
    const trop = join(LECT, "questions-trop.md"); writeFileSync(trop, Array.from({ length: 21 }, (_, i) => `Question ${i + 1} ?`).join("\n"));
    for (const [extra, quoi, motif] of [
      [["--livrable", LIVRABLE_L], "sans --demande", /exige --demande/], [["--demande", DEMANDE_L], "sans --livrable", /exige --livrable/],
      [["--demande", DEMANDE_L, "--livrable", join(LECT, "absent.md")], "livrable absent", /absent du disque/], [["--demande", DEMANDE_L, "--livrable", LECT], "livrable = un dossier", /absent du disque/],
      [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--fichier", LIVRABLE_L], "--fichier", /--livrable <fichier>, pas --fichier/], [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--transcript", TRANSCRIPT], "--transcript", /ne lit aucune transcription/],
      [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--questions", join(LECT, "absentes.md")], "questions absentes", /fichier absent du disque/], [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--questions", vides], "questions vides", /aucune question lisible/],
      [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--questions", trop], "21 questions", /21 questions, au plus 20/], [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--type", "poème"], "type inconnu", /--type attend/]]) {
      const r = lecteur([...extra, "--sortie", d]);
      egal(r.code, 2, quoi); if (!motif.test(r.sortie)) throw new Error(`${quoi} : ${r.sortie.slice(0, 300)}`);
    }
    egal(existsSync(d), false, "dossier de sortie créé par un refus");
  });
  check("vert — l'issue d'un test du lecteur se lit : « réussi », « réussi après N correction(s) » (N au moins 1), « échec », casse et accents libres ; tout autre mot est refusé", () => {
    const ok = (brut, resultat, corrections, libelle) => { const x = lireResultatLecteur(brut); egal(x.ok, true, `« ${brut} »`); egal(x.resultat, resultat, `résultat de « ${brut} »`); egal(x.corrections, corrections, `corrections de « ${brut} »`); egal(x.libelle, libelle, `libellé de « ${brut} »`); };
    ok("réussi", "reussi", 0, "réussi"); ok("Reussi", "reussi", 0, "réussi"); ok("échec", "echec", 0, "échec"); ok("ECHEC", "echec", 0, "échec");
    ok("réussi après 1 correction", "reussi_apres_correction", 1, "réussi après 1 correction"); ok("Réussi après 3 corrections", "reussi_apres_correction", 3, "réussi après 3 corrections");
    ok("reussi apres 2 correction(s)", "reussi_apres_correction", 2, "réussi après 2 corrections"); ok("  réussi   après  12  corrections ", "reussi_apres_correction", 12, "réussi après 12 corrections");
    for (const mauvais of ["", "ok", "réussi après 0 correction", "réussi après corrections", "réussi après -1 correction", "échec après 2 corrections", "réussi, mais", "peut-être"]) egal(lireResultatLecteur(mauvais).ok, false, `« ${mauvais} » accepté`);
  });
  // --consigner au point lecteur : la réponse du lecteur fonde l'issue ; le format existant est gardé (id RI-, ev relecture, point, type, projet, session, fichier), avec `resultat` et `corrections`
  const REPONSE_L = join(LECT, "reponse-du-lecteur.md"); writeFileSync(REPONSE_L, "1. Je choisirais 6 marchés ; le livrable m'a suffi.\n2. Q1 : section « La réponse ».\n3. Il me manque la profondeur.\n");
  const REGL = join(T, "registre-lecteur.jsonl");
  const consignerLecteur = (extra, reg = REGL, ctx = CTX, rep = REPONSE_L) => executer(["--consigner", rep, "--point", "lecteur", "--registre", reg, "--session", "sess-l", ...extra], {}, new Date("2026-12-20T12:00:00Z"), ctx);
  check("vert — --consigner --point lecteur : « réussi », « réussi après 2 corrections » et « échec » s'inscrivent au registre dans le format existant, avec `resultat` et `corrections` ; aucune alerte, aucune chaîne ; la sortie dit l'issue", () => {
    const a = consignerLecteur(["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi"]);
    const b = consignerLecteur(["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi après 2 corrections"]);
    const c = consignerLecteur(["--type", "page", "--fichier", LIVRABLE_L, "--resultat", "échec"]);
    egal(a.code + b.code + c.code, 0, `exits : ${a.sortie} / ${b.sortie} / ${c.sortie}`);
    const l = lireB(REGL);
    egal(l.length, 3, "lignes");
    egal(l.map((x) => x.id).join(), "RI-20261220-01,RI-20261220-02,RI-20261220-03", "ids RI-AAAAMMJJ-NN");
    for (const x of l) { egal(x.ev, "relecture", "ev"); egal(x.point, "lecteur", "point"); egal(x.alerte, false, "alerte"); egal(x.passe, 0, "passe"); egal(x.suite_de, null, "suite_de"); egal(x.chaine, x.id, "chaîne"); egal(x.projet, "monprojet", "projet"); egal(x.session, "sess-l", "session"); egal(x.ts, "2026-12-20T12:00:00.000Z", "ts"); egal(x.fichier, LIVRABLE_L.replace(/\\/g, "/"), "fichier testé"); }
    egal(JSON.stringify(l.map((x) => [x.type, x.resultat, x.corrections])), JSON.stringify([["etude", "reussi", 0], ["etude", "reussi_apres_correction", 2], ["page", "echec", 0]]), "types, résultats et corrections");
    if (l.some((x) => "verdict" in x || "gravite" in x || "detail_ecarts" in x)) throw new Error("une ligne de lecteur porte un verdict d'écarts");
    if (!/RI-20261220-02 consignée \(lecteur, etude\) — réussi après 2 corrections/.test(b.sortie) || /ALERTE/.test(b.sortie)) throw new Error(b.sortie);
    if (!/— échec — un échec est un défaut à corriger avant remise ; un nouveau test après correction reste possible, il n'est plus exigé/.test(c.sortie)) throw new Error(c.sortie);
  });
  check("rouge — --consigner --point lecteur refuse (2, registre intact) : sans --resultat, un résultat inconnu, une réponse absente ou vide, sans --fichier ou avec un livrable absent, --resultat hors du point lecteur, un --agent qui n'a pas la forme d'un identifiant ; et --releve compte le test du lecteur à part", () => {
    const avant = readFileSync(REGL, "utf8");
    const vide = join(LECT, "reponse-vide.md"); writeFileSync(vide, " \n");
    for (const [extra, quoi, motif, rep] of [
      [["--type", "etude", "--fichier", LIVRABLE_L], "sans --resultat", /exige --resultat/], [["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "bof"], "résultat inconnu", /--resultat « bof »/],
      [["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi après 0 correction"], "0 correction", /--resultat/], [["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi"], "réponse absente", /réponse du lecteur illisible/, join(LECT, "absente.md")],
      [["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi"], "réponse vide", /est vide/, vide], [["--type", "etude", "--resultat", "réussi"], "sans --fichier", /exige --fichier <livrable testé>/],
      [["--type", "etude", "--fichier", join(LECT, "absent.md"), "--resultat", "réussi"], "livrable absent", /absent du disque/], [["--type", "poème", "--fichier", LIVRABLE_L, "--resultat", "réussi"], "type inconnu", /--type attend/],
      [["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi", "--agent", "agent x"], "--agent mal formé", /--agent attend l'identifiant de l'agent relecteur/]]) {
      const r = consignerLecteur(extra, REGL, CTX, rep);
      egal(r.code, 2, quoi); if (!motif.test(r.sortie)) throw new Error(`${quoi} : ${r.sortie.slice(0, 300)}`);
    }
    const horsPoint = executer(["--consigner", verdict({ verdict: "sert", gravite: "aucune", ecarts: [], confiance: "elevee" }), "--point", "fin-de-tour", "--type", "etude", "--resultat", "réussi", "--registre", REGL], {}, new Date(), CTX);
    egal(horsPoint.code, 2, "--resultat hors du point lecteur"); if (!/--resultat ne vaut qu'au point lecteur/.test(horsPoint.sortie)) throw new Error(horsPoint.sortie);
    egal(readFileSync(REGL, "utf8"), avant, "registre modifié par un refus");
    const rel = executer(["--releve", "--json", "--registre", REGL], {}, new Date(), CTX);
    egal(JSON.stringify(rel.releve.lecteur), JSON.stringify({ tests: 3, reussis: 1, reussis_apres_correction: 1, echecs: 1, corrections: 2 }), "le test du lecteur au relevé");
    const texte = executer(["--releve", "--registre", REGL], {}, new Date(), CTX).sortie;
    if (!/test du lecteur \(point lecteur, D-308 \(b\)\) : 3 test\(s\) — 1 réussi\(s\), 1 réussi\(s\) après correction \(2 correction\(s\) faite\(s\)\), 1 échec\(s\)/.test(texte)) throw new Error(texte);
    const sans = executer(["--releve", "--json", "--registre", join(T, "rien-du-tout.jsonl")], {}, new Date(), CTX).releve;
    egal(JSON.stringify(sans.lecteur), JSON.stringify({ tests: 0, reussis: 0, reussis_apres_correction: 0, echecs: 0, corrections: 0 }), "registre absent");
  });
  check("vert — TF-2146 : le champ projet d'une ligne de lecteur est pseudonymisé comme les autres ; sans tables, rien n'est écrit (2)", () => {
    const reg = join(T, "registre-lecteur-pseudo.jsonl");
    const r = consignerLecteur(["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi"], reg, dirCite);
    egal(r.code, 0, r.sortie); egal(lireB(reg)[0].projet, "Produit-90", "projet pseudonymisé");
    if (/AtelierZetaPrive/i.test(readFileSync(reg, "utf8"))) throw new Error("le nom réel du produit est écrit dans le journal public");
    const noms = process.env.FORGE_NOMS_INTERDITS; process.env.FORGE_NOMS_INTERDITS = join(T, "tables-absentes", "noms.json");
    try {
      const sans = consignerLecteur(["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi"], join(T, "registre-lecteur-sans-tables.jsonl"), dirCite);
      egal(sans.code, 2, "sans tables"); if (!/rien n'est consigné/.test(sans.sortie)) throw new Error(sans.sortie);
    } finally { process.env.FORGE_NOMS_INTERDITS = noms; }
    egal(existsSync(join(T, "registre-lecteur-sans-tables.jsonl")), false, "journal créé malgré le refus");
  });

  // ==== ISTO 3.2 (D-321 (a) du 23/12/2026, section 4 du projet 20261223b) : LE TEST DU LECTEUR EN 2 ENVOIS ====
  // Premier envoi (`--preparer lecteur`) : les étapes 1 à 3 pour un livrable à enjeu, la seule étape 1 pour un livrable courant, code compris (--courant) ; jamais la capture ni le fil.
  // Second envoi (`--preparer fil`) : les étapes 4 et 5, avec la capture et le fil enregistrés, révisions comprises, par le fichier que la session donne. Noms inventés.
  const CAPTURE_L = join(LECT, "capture-et-fil.txt");
  writeFileSync(CAPTURE_L, ["Capture C-ab12cd34-2 · 24/12/2026 10:00:00 · message M-ab12cd34-2 · ordre : à l'heure", "Usage : choisir les marchés à ouvrir (citée)", "Critère de succès : une liste de marchés justifiée (déduite)",
    "Forme du livrable : une note (citée)", "Questions à rejouer : pourquoi 6 et pas 7 (citée)", "Accord : non attendu", "", "Le fil", "| Ligne | Effet visé | Choix | Opérations |", "|---|---|---|---|",
    "| F1 | choisir les marchés | une réponse en tête | section « La réponse » |", "| F2 | justifier le 7e écarté | un tableau des volumes | MARQUEUR-DU-FIL-7Q |", "Révision du 24/12/2026 10:20 : F2 ajoutée (ajout)."].join("\n") + "\n");
  const filPrep = (extra) => executer(["--preparer", "fil", ...extra], { CLAUDE_CONFIG_DIR: join(T, "profil-vide") }, new Date("2026-12-24T10:00:00Z"), CTX);
  check("rouge → vert (ISTO 3.2) — `--preparer fil` : la consigne du second envoi cite les mots du demandeur, nomme le livrable, cite la capture et le fil enregistrés (révisions comprises), fait relever les éléments livrés, pose la descente (4) et la remontée (5), à chaque lien en quoi l'élément réalise le choix et le choix l'effet, et les 3 listes en bloc JSON ; écrite dans consigne-fil.md", () => {
    const d = join(T, "sortie-fil");
    const r = filPrep(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", CAPTURE_L, "--sortie", d]);
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    egal(readFileSync(join(d, "consigne-fil.md"), "utf8"), r.consigne, "le fichier est la consigne imprimée");
    for (const m of ["> je voudrais savoir pourquoi 6 marchés et pas 7", `LIVRABLE (fichier \`${LIVRABLE_L}\`, recopié en entier) :`, "> | F2 | justifier le 7e écarté | un tableau des volumes | MARQUEUR-DU-FIL-7Q |", "> Révision du 24/12/2026 10:20 : F2 ajoutée (ajout).",
      "Relève d'abord toi-même les éléments livrés", "au grain des opérations du fil : une section, un tableau, une décision, un écran, une fonction", "les fichiers modifiés",
      "**À la descente**", "des mots du demandeur aux pièces de la capture", "de l'usage, du critère de succès et de chaque question à leur ligne", "de chaque ligne à ses éléments livrés", "Pour un produit, la descente passe par les exigences et leurs essais quand cette consigne les recopie",
      "**À la remontée**", "de chaque élément livré à sa ligne, de la ligne à sa pièce", "les mots du demandeur, le message relayé, la mesure d'un proxy, ou l'hypothèse marquée « déduite »",
      "en quoi l'élément réalise le choix, et le choix l'effet", "un lien qui ne tient pas se signale", "sont des promesses non tenues", "est un orphelin", "La forme et les contraintes se vérifient sur l'ensemble remis",
      "\"promesses_non_tenues\"", "\"orphelins\"", "\"liens_qui_ne_tiennent_pas\"", "N'écris aucun fichier"])
      if (!r.consigne.includes(m)) throw new Error(`la consigne du second envoi ne porte pas « ${m} » : ${r.consigne.slice(0, 900)}`);
    if (/Accomplir l'usage avec le livrable seul\.\*\*|Répondre à chaque question à rejouer depuis le livrable/.test(r.consigne)) throw new Error("le second envoi refait les étapes 1 à 3");
    for (const m of [/« fil »/, /étapes 4 et 5/, /même agent `relecteur`/, /passe à part/, /--consigner <réponse-du-relecteur\.md> --point fil/, /--test/]) if (!m.test(r.sortie)) throw new Error(`la sortie ne dit pas ${m} : ${r.sortie.slice(-800)}`);
    if (/AVERTISSEMENT/.test(r.sortie)) throw new Error("un avertissement sur une capture qui porte un fil : " + r.sortie.slice(0, 400));
    if (!RI.FORME_JSON_FIL || !r.consigne.includes(RI.FORME_JSON_FIL)) throw new Error("la consigne ne porte pas la forme JSON des 3 listes");
    egal(lireFil(RI.FORME_JSON_FIL).ok, true, "la forme JSON que la consigne demande se lit par --consigner --point fil");
  });
  check("rouge (ISTO 3.2) — `--preparer fil` refuse (2, rien n'est écrit) : sans --capture, une capture absente, vide ou `.env`, sans --demande, sans --livrable, un livrable absent, --questions, --fichier, --transcript, --courant ; une capture sans aucune ligne de fil se prépare, et la sortie l'AVERTIT, sans refus", () => {
    const d = join(T, "sortie-refus-fil");
    const vide = join(LECT, "capture-vide.txt"); writeFileSync(vide, " \n");
    mkdirSync(join(LECT, "env"), { recursive: true }); const envCap = join(LECT, "env", ".env"); writeFileSync(envCap, "CLE=x\n");
    for (const [extra, quoi, motif] of [
      [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L], "sans --capture", /exige --capture/],
      [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", join(LECT, "absente.txt")], "capture absente", /fichier absent du disque/],
      [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", vide], "capture vide", /est vide/],
      [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", envCap], "capture .env", /\.env/],
      [["--livrable", LIVRABLE_L, "--capture", CAPTURE_L], "sans --demande", /exige --demande/],
      [["--demande", DEMANDE_L, "--capture", CAPTURE_L], "sans --livrable", /exige --livrable/],
      [["--demande", DEMANDE_L, "--livrable", join(LECT, "absent.md"), "--capture", CAPTURE_L], "livrable absent", /absent du disque/],
      [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", CAPTURE_L, "--questions", QUESTIONS_L], "--questions", /ne reçoit pas --questions/],
      [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", CAPTURE_L, "--fichier", LIVRABLE_L], "--fichier", /--livrable <fichier>, pas --fichier/],
      [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", CAPTURE_L, "--transcript", TRANSCRIPT], "--transcript", /ne lit aucune transcription/],
      [["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", CAPTURE_L, "--courant"], "--courant", /--courant ne vaut qu'au premier envoi/]]) {
      const r = filPrep([...extra, "--sortie", d]);
      egal(r.code, 2, quoi); if (!motif.test(r.sortie)) throw new Error(`${quoi} : ${r.sortie.slice(0, 300)}`);
    }
    egal(existsSync(d), false, "dossier de sortie créé par un refus");
    const sansFil = join(LECT, "capture-sans-fil.txt"); writeFileSync(sansFil, "Capture C-zz99yy88-1 · usage : choisir les marchés (citée)\n");
    const r = filPrep(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", sansFil, "--sortie", join(T, "sortie-fil-sans-fil")]);
    egal(r.code, 0, "une capture sans fil se prépare"); if (!/AVERTISSEMENT : la capture donnée ne porte aucune ligne de fil/.test(r.sortie)) throw new Error(r.sortie.slice(0, 500));
  });
  check("rouge → vert (ISTO 3.2) — `--preparer lecteur --courant` : un livrable courant, code compris, ne reçoit que l'étape 1 (accomplir l'usage) ; ni questions à rejouer, ni manque, ni message ; la consigne annonce le second envoi, la sortie nomme `--preparer fil` et le même agent `relecteur` ; sans --courant, les étapes 1 à 3 d'un livrable à enjeu", () => {
    const d = join(T, "sortie-lecteur-courant");
    const r = lecteur(["--courant", "--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--sortie", d]);
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    egal(readFileSync(join(d, "consigne-lecteur.md"), "utf8"), r.consigne, "le fichier est la consigne imprimée");
    egal(r.etapes, "1", "étapes rendues");
    for (const m of ["> je voudrais savoir pourquoi 6 marchés et pas 7", "Accomplir l'usage avec le livrable seul", `LIVRABLE (fichier \`${LIVRABLE_L}\`, recopié en entier) :`, "second envoi", "N'écris aucun fichier"])
      if (!r.consigne.includes(m)) throw new Error(`la consigne du livrable courant ne porte pas « ${m} » : ${r.consigne.slice(0, 600)}`);
    for (const m of [/Répondre à chaque question à rejouer/, /Dire ce qui te manque pour agir/, /ce qui dessert le message/, /- Q1\./, /Relève toi-même, dans les mots du demandeur, chaque question/])
      if (m.test(r.consigne)) throw new Error(`la consigne du livrable courant porte ${m} (étapes 2 et 3 : livrable à enjeu)`);
    for (const m of [/« lecteur »/, /livrable courant/, /étape 1 seule/, /--preparer fil/, /même agent `relecteur`/]) if (!m.test(r.sortie)) throw new Error(`la sortie ne dit pas ${m} : ${r.sortie.slice(-700)}`);
    const etude = lecteur(["--courant", "--type", "etude", "--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--sortie", join(T, "sortie-courant-etude")]);
    if (!/E1\. La réponse et sa recommandation sont en tête/.test(etude.consigne) || /- Q1\./.test(etude.consigne)) throw new Error("une étude courante garde ses 3 vérifications, sans les questions : " + etude.consigne.slice(-600));
    const enjeu = lecteur(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--sortie", join(T, "sortie-lecteur-enjeu")]);
    egal(enjeu.etapes, "1-3", "étapes d'un livrable à enjeu (défaut)");
    if (!/étapes 1 à 3/.test(enjeu.sortie) || !/à enjeu/.test(enjeu.sortie) || !/--preparer fil/.test(enjeu.sortie)) throw new Error(enjeu.sortie.slice(-700));
  });
  check("rouge (ISTO 3.2) — le premier envoi ne porte jamais la capture ni le fil : `--preparer lecteur --capture` refuse (2, rien n'est écrit), à enjeu comme courant ; aucune consigne du premier envoi ne porte un mot du fil que le second envoi cite ; --courant avec --questions, ou hors du premier envoi, refuse (2)", () => {
    const d = join(T, "sortie-lecteur-avec-capture");
    for (const extra of [[], ["--courant"]]) {
      const r = lecteur([...extra, "--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", CAPTURE_L, "--sortie", d]);
      egal(r.code, 2, `--capture au premier envoi ${extra.join(" ")}`); if (!/second envoi/.test(r.sortie) || !/--preparer fil/.test(r.sortie)) throw new Error(r.sortie);
    }
    egal(existsSync(d), false, "dossier de sortie créé par un refus");
    const second = filPrep(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", CAPTURE_L, "--sortie", join(T, "s-second-envoi")]);
    if (!String(second.consigne).includes("MARQUEUR-DU-FIL-7Q")) throw new Error("le second envoi ne cite pas le fil : le rouge ne prouve rien");
    for (const extra of [[], ["--courant"], ["--questions", QUESTIONS_L], ["--courant", "--type", "etude"]]) {
      const r = lecteur([...extra, "--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--sortie", join(T, `s-sans-fil-${Math.random().toString(36).slice(2)}`)]);
      egal(r.code, 0, `exit ${extra.join(" ")}`);
      if (/MARQUEUR-DU-FIL-7Q|\| F1 \||C-ab12cd34-2/.test(r.consigne)) throw new Error(`la consigne du premier envoi porte la capture ou le fil (${extra.join(" ")})`);
    }
    const q = lecteur(["--courant", "--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--questions", QUESTIONS_L, "--sortie", join(T, "s-courant-questions")]);
    egal(q.code, 2, "--courant avec --questions"); if (!/--questions ne vaut pas pour un livrable courant/.test(q.sortie)) throw new Error(q.sortie);
    const hors = executer(["--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--courant", "--sortie", join(T, "s-courant-fin")], {}, new Date(), CTX);
    egal(hors.code, 2, "--courant hors du premier envoi"); if (!/--courant ne vaut qu'au premier envoi/.test(hors.sortie)) throw new Error(hors.sortie);
  });

  // ==== D-352 (a) du 29/12/2026 (sujet TF-3492) : LA PASSE ALLÉGÉE — LE LIVRABLE VOYAGE DANS LA CONSIGNE, EN DOUBLE SENS ====
  // Le fait : du 24 au 28/12/2026, 20 passes de relecteur à 138 416 jetons en médiane pour un seuil de 60 000 ; chaque fichier ouvert rejoue une requête sur tout le contexte.
  // Premier envoi : le texte du livrable entre 2 marques, plus de lecture du fichier. Second envoi : rien si le livrable n'a pas changé, ses seules lignes corrigées sinon.
  const TEXTE_L = "# Les marchés\n\nLa réponse : 6 marchés, parce que le 7e n'a pas de volume.";
  const BLOC_L = `[[[ DÉBUT DU LIVRABLE ]]]\n${TEXTE_L}\n[[[ FIN DU LIVRABLE ]]]`;
  const allegee = (c) => String(c).includes(BLOC_L) && /n'ouvre pas son fichier/.test(c) && !/Lis-le en entier/.test(c);
  check("rouge → vert (D-352 (a)) — `--preparer lecteur` recopie le livrable dans la consigne entre 2 marques et ne demande plus de l'ouvrir, courant comme à enjeu ; la consigne d'avant (le seul chemin, « Lis-le en entier ») est refusée par le même contrôle ; le texte parti est gardé dans premier-envoi.json", () => {
    const d = join(T, "sortie-allegee");
    const r = lecteur(["--courant", "--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--sortie", d]);
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`); egal(r.livrable_inclus, true, "livrable_inclus");
    egal(allegee(r.consigne), true, `la consigne courante n'est pas allégée : ${r.consigne.slice(-400)}`);
    if (!r.consigne.endsWith(`${BLOC_L}\n`)) throw new Error("le livrable n'est pas à la fin de la consigne : " + r.consigne.slice(-200));
    if (!/livrable recopié dans la consigne : \d+ caractères, le relecteur n'ouvre pas son fichier/.test(r.sortie) || !/se passe telle quelle dans l'appel de l'agent/.test(r.sortie)) throw new Error(r.sortie.slice(0, 700));
    // L'autre sens : la consigne du code de départ, le livrable par son seul chemin, ne passe pas le contrôle.
    const avant = consigneLecteur({ demande: DEMANDE_L, livrable: LIVRABLE_L, courant: true });
    egal(allegee(avant), false, "la consigne d'avant passe le contrôle : il ne prouve rien");
    if (!avant.includes(`LIVRABLE : \`${LIVRABLE_L}\``) || !/Lis-le en entier/.test(avant)) throw new Error("sans texte, la consigne ne confie plus le livrable par son chemin : " + avant.slice(-300));
    const p = JSON.parse(readFileSync(join(d, RI.PREMIER_ENVOI), "utf8"));
    egal(p.inclus, true, "premier-envoi.inclus"); egal(p.courant, true, "premier-envoi.courant"); egal(p.texte, TEXTE_L, "premier-envoi.texte"); egal(p.livrable, LIVRABLE_L, "premier-envoi.livrable");
    const enjeu = lecteur(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--questions", QUESTIONS_L, "--sortie", join(T, "sortie-allegee-enjeu")]);
    egal(allegee(enjeu.consigne), true, "la consigne à enjeu n'est pas allégée");
    egal(JSON.parse(readFileSync(join(T, "sortie-allegee-enjeu", RI.PREMIER_ENVOI), "utf8")).courant, false, "premier envoi à enjeu gardé comme courant");
    // Fins de ligne et marque d'ordre d'octets : le texte part en fins de ligne Unix, sans la marque.
    const crlf = join(LECT, "note-crlf.md"); writeFileSync(crlf, "\uFEFF" + TEXTE_L.replace(/\n/g, "\r\n") + "\r\n\r\n");
    egal(RI.texteDuLivrable(crlf).texte, TEXTE_L, "texte d'un livrable aux retours chariot");
  });
  check("repli (D-352 (a)) — un livrable qui n'est pas un texte (octet nul, UTF-8 invalide), vide, ou plus long que la borne reste confié par son chemin et la sortie dit pourquoi ; un jeton du livrable part caviardé ; un livrable qui cite les marques en reçoit d'autres", () => {
    const cas = [
      ["maquette.bin", Buffer.from([0x25, 0x50, 0x44, 0x46, 0x00, 0x01, 0x02]), /non recopié : le livrable n'est pas un texte \(octet nul\)/],
      ["latin1.txt", Buffer.from([0x63, 0x61, 0x66, 0xE9, 0x0A]), /non recopié : le livrable n'est pas un texte UTF-8/],
      ["blanc.md", Buffer.from(" \n\n"), /non recopié : le livrable est vide/],
      ["long.md", Buffer.from("ligne de texte\n".repeat(Math.ceil(RI.BORNES.livrableInclus / 15) + 10)), new RegExp(`non recopié : le livrable compte \\d+ caractères, pour une borne de ${RI.BORNES.livrableInclus}`)],
    ];
    for (const [nom, octets, motif] of cas) {
      const f = join(LECT, nom); writeFileSync(f, octets);
      const r = lecteur(["--courant", "--demande", DEMANDE_L, "--livrable", f, "--sortie", join(T, `s-repli-${nom}`)]);
      egal(r.code, 0, `exit ${nom}`); egal(r.livrable_inclus, false, `livrable_inclus ${nom}`);
      if (!motif.test(r.sortie)) throw new Error(`${nom} : la sortie ne dit pas ${motif} : ${r.sortie.slice(0, 400)}`);
      if (!r.consigne.includes(`LIVRABLE : \`${f}\``) || !/Lis-le en entier/.test(r.consigne) || /DÉBUT DU LIVRABLE/.test(r.consigne)) throw new Error(`${nom} : le repli ne confie pas le livrable par son chemin`);
      const second = filPrep(["--demande", DEMANDE_L, "--livrable", f, "--capture", CAPTURE_L, "--sortie", join(T, `s-repli-${nom}`)]);
      egal(second.livrable_mode, "chemin", `mode du second envoi ${nom}`);
      if (!second.consigne.includes(`LIVRABLE : \`${f}\``) || !/Ne lis aucun autre fichier que le livrable/.test(second.consigne)) throw new Error(`${nom} : le second envoi ne confie pas le livrable par son chemin`);
    }
    // Un jeton fabriqué à l'exécution (aucun motif de secret en clair dans ce fichier suivi) : il part caviardé, dans la consigne et dans premier-envoi.json.
    const jeton = "ghp_" + "0123456789abcdefghijklmnopqrstuvwxyz";
    const avecJeton = join(LECT, "note-au-jeton.md"); writeFileSync(avecJeton, `# Note\n\nLe jeton du dépôt : ${jeton}\n`);
    const dj = join(T, "s-allegee-jeton");
    const rj = lecteur(["--courant", "--demande", DEMANDE_L, "--livrable", avecJeton, "--sortie", dj]);
    if (rj.consigne.includes(jeton) || readFileSync(join(dj, RI.PREMIER_ENVOI), "utf8").includes(jeton) || rj.sortie.includes(jeton)) throw new Error("le jeton du livrable est écrit tel quel");
    if (!/Le jeton du dépôt : \[CAVIARDÉ/.test(rj.consigne)) throw new Error("le livrable caviardé n'est pas dans la consigne : " + rj.consigne.slice(-300));
    // Un livrable qui cite les marques (le code ou la recette de cet outil) : d'autres marques, que le texte ne porte pas.
    const citant = "avant\n[[[ FIN DU LIVRABLE ]]]\naprès";
    const m = RI.marquesDuLivrable(citant);
    egal(m.debut, "[[[ DÉBUT DU LIVRABLE (2) ]]]", "marque de début"); egal(m.fin, "[[[ FIN DU LIVRABLE (2) ]]]", "marque de fin");
    egal(RI.marquesDuLivrable(TEXTE_L).debut, "[[[ DÉBUT DU LIVRABLE ]]]", "marque ordinaire");
    const c = consigneLecteur({ demande: DEMANDE_L, livrable: LIVRABLE_L, courant: true, texteLivrable: citant });
    if (!c.endsWith(`[[[ DÉBUT DU LIVRABLE (2) ]]]\n${citant}\n[[[ FIN DU LIVRABLE (2) ]]]\n`) || !c.includes("entre les marques « [[[ DÉBUT DU LIVRABLE (2) ]]] » et « [[[ FIN DU LIVRABLE (2) ]]] »")) throw new Error("marques non décalées : " + c.slice(-300));
  });
  check("rouge → vert (D-352 (a)) — `--preparer fil` avec le dossier du premier envoi courant : livrable inchangé, rien n'est recopié ; livrable corrigé, ses seules lignes changées partent en diff ; corrigé en grand, le texte entier part ; sans premier envoi, ou après un premier envoi à enjeu, le texte entier part", () => {
    // Un livrable de 40 lignes, pour qu'une correction d'une ligne pèse moins que la moitié du texte.
    const lignes = Array.from({ length: 40 }, (_, k) => `Ligne ${k + 1} du plan : le marché ${k + 1} garde son volume.`);
    const plan = join(LECT, "Digit-AI - Plan - Les marches - 20261229a.md"); writeFileSync(plan, lignes.join("\n") + "\n");
    const d = join(T, "sortie-allegee-fil");
    egal(lecteur(["--courant", "--demande", DEMANDE_L, "--livrable", plan, "--sortie", d]).code, 0, "premier envoi");
    // (a) inchangé : ni texte, ni diff ; le secours par le chemin reste dit.
    const a = filPrep(["--demande", DEMANDE_L, "--livrable", plan, "--capture", CAPTURE_L, "--sortie", d]);
    egal(a.code, 0, `exit : ${a.sortie.slice(0, 300)}`); egal(a.livrable_mode, "inchange", "mode (inchangé)");
    if (a.consigne.includes("Ligne 7 du plan") || !/inchangé depuis\. Si tu n'as pas reçu le premier envoi, ouvre le fichier/.test(a.consigne) || !/inchangé depuis le premier envoi, non recopié/.test(a.consigne)) throw new Error("inchangé : " + a.consigne.slice(-400));
    if (!/livrable inchangé depuis le premier envoi de ce dossier : non recopié/.test(a.sortie) || !/N'ouvre aucun fichier et n'appelle aucun outil/.test(a.consigne)) throw new Error(a.sortie.slice(0, 500));
    // (b) une ligne corrigée : le diff, et lui seul.
    const corrige = lignes.slice(); corrige[6] = "Ligne 7 du plan : le marché 7 est écarté, faute de volume.";
    writeFileSync(plan, corrige.join("\r\n") + "\r\n");
    const b = filPrep(["--demande", DEMANDE_L, "--livrable", plan, "--capture", CAPTURE_L, "--sortie", d]);
    egal(b.livrable_mode, "diff", "mode (corrigé)");
    for (const m2 of ["[[[ DÉBUT DES CORRECTIONS ]]]", "@@ ligne 6 du premier envoi, ligne 6 de la version corrigée @@", "-Ligne 7 du plan : le marché 7 garde son volume.", "+Ligne 7 du plan : le marché 7 est écarté, faute de volume.", " Ligne 6 du plan", " Ligne 8 du plan", "[[[ FIN DES CORRECTIONS ]]]", "une ligne « - » est retirée", "Suis le fil sur le livrable ainsi corrigé"])
      if (!b.consigne.includes(m2)) throw new Error(`corrigé : la consigne ne porte pas « ${m2} » : ${b.consigne.slice(-600)}`);
    if (b.consigne.includes("Ligne 20 du plan") || b.consigne.includes("\r")) throw new Error("corrigé : le texte entier, ou un retour chariot, est parti avec le diff");
    if (!/livrable corrigé depuis le premier envoi de ce dossier : 2 ligne\(s\) changée\(s\) recopiée\(s\) en diff/.test(b.sortie)) throw new Error(b.sortie.slice(0, 500));
    // L'autre sens : sans la passe allégée, la consigne du second envoi confie le fichier par son chemin et ne porte aucun diff.
    const avant = RI.consigneFil({ demande: DEMANDE_L, livrable: plan, capture: "F1", fichierCapture: CAPTURE_L });
    if (!avant.includes(`LIVRABLE : \`${plan}\``) || /DÉBUT DES CORRECTIONS|DÉBUT DU LIVRABLE/.test(avant)) throw new Error("la consigne d'avant porte le texte ou le diff : le contrôle ne prouve rien");
    // (c) corrigé en grand : le texte entier.
    writeFileSync(plan, corrige.map((l) => l.replace("garde son volume", "est revu ligne par ligne")).join("\n") + "\n");
    const c = filPrep(["--demande", DEMANDE_L, "--livrable", plan, "--capture", CAPTURE_L, "--sortie", d]);
    egal(c.livrable_mode, "entier", "mode (corrigé en grand)");
    if (!c.consigne.includes("[[[ DÉBUT DU LIVRABLE ]]]\nLigne 1 du plan : le marché 1 est revu ligne par ligne.") || !/cette version le remplace/.test(c.consigne) || !/le diff pèse plus de la moitié du texte/.test(c.sortie)) throw new Error(c.sortie.slice(0, 500));
    // (d) sans premier envoi dans le dossier, et (e) après un premier envoi à enjeu : le texte entier.
    const e1 = filPrep(["--demande", DEMANDE_L, "--livrable", plan, "--capture", CAPTURE_L, "--sortie", join(T, "sortie-fil-sans-premier")]);
    egal(e1.livrable_mode, "entier", "mode (sans premier envoi)"); if (!/aucun premier envoi courant de ce livrable/.test(e1.sortie)) throw new Error(e1.sortie.slice(0, 500));
    const de = join(T, "sortie-allegee-fil-enjeu");
    egal(lecteur(["--demande", DEMANDE_L, "--livrable", plan, "--sortie", de]).code, 0, "premier envoi à enjeu");
    egal(filPrep(["--demande", DEMANDE_L, "--livrable", plan, "--capture", CAPTURE_L, "--sortie", de]).livrable_mode, "entier", "mode (après un premier envoi à enjeu)");
    // (f) le premier envoi d'un AUTRE livrable dans le même dossier ne vaut pas premier envoi de celui-ci.
    egal(filPrep(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", CAPTURE_L, "--sortie", d]).livrable_mode, "entier", "mode (premier envoi d'un autre livrable)");
    // Le diff, fonction pure : textes égaux, ajout en fin, retrait en tête.
    egal(RI.diffDuLivrable("a\nb", "a\nb"), "", "diff de 2 textes égaux");
    egal(RI.diffDuLivrable("a\nb", "a\nb\nc"), "@@ ligne 2 du premier envoi, ligne 2 de la version corrigée @@\n b\n+c", "diff d'un ajout en fin");
    egal(RI.diffDuLivrable("a\nb\nc", "b\nc"), "@@ ligne 1 du premier envoi, ligne 1 de la version corrigée @@\n-a\n b", "diff d'un retrait en tête");
  });
  // La remise de la consigne (D-352 (a), première passe réelle du 29/12/2026) : recopiée par la session, une consigne longue lui coûte ses jetons de sortie, que la fiche du
  // relecteur ne compte pas. Courte, elle se passe en ligne ; longue, la sortie ne la recopie pas et donne un appel de 3 phrases qui nomme son fichier.
  check("rouge → vert (D-352 (a)) — une consigne de plus de 12 000 caractères se remet par son fichier : la sortie donne un appel court qui le nomme et ne recopie ni la consigne ni le livrable ; courte, elle reste recopiée en ligne ; de même au second envoi", () => {
    const longTexte = Array.from({ length: 300 }, (_, k) => `Ligne ${k + 1} du dossier : le marché ${k + 1} garde son volume, mesuré au relevé.`).join("\n");
    const dossierLong = join(LECT, "Digit-AI - Dossier - Les marches - 20261229b.md"); writeFileSync(dossierLong, longTexte + "\n");
    const d = join(T, "sortie-remise-fichier");
    const r = lecteur(["--courant", "--demande", DEMANDE_L, "--livrable", dossierLong, "--sortie", d]);
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`); egal(r.remise, "par_fichier", "remise d'une consigne longue");
    if (r.consigne.length <= RI.BORNES.consigneEnLigne) throw new Error("la fixture n'est pas plus longue que la borne : le cas ne prouve rien");
    const fichier = join(d, "consigne-lecteur.md");
    egal(r.appel, `Ta consigne complète, livrable compris, est dans le fichier \`${fichier}\`. Lis ce fichier en entier, en un seul appel de lecture, puis suis-la à la lettre. N'ouvre aucun autre fichier que ceux qu'elle autorise.`, "appel court");
    if (!r.sortie.includes(r.appel) || !/--- APPEL À PASSER AU LECTEUR .* elle se remet par son fichier ---/.test(r.sortie) || !/--- FIN DE L'APPEL ---/.test(r.sortie)) throw new Error("la sortie ne donne pas l'appel court : " + r.sortie.slice(0, 600));
    if (r.sortie.includes("Ligne 150 du dossier") || /--- CONSIGNE À PASSER/.test(r.sortie)) throw new Error("la sortie recopie la consigne longue : la session la relirait, puis la recopierait");
    if (!readFileSync(fichier, "utf8").includes("Ligne 150 du dossier")) throw new Error("le fichier de la consigne ne porte pas le livrable");
    // Courte : en ligne, comme avant, et l'appel EST la consigne.
    const court1 = lecteur(["--courant", "--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--sortie", join(T, "sortie-remise-ligne")]);
    egal(court1.remise, "en_ligne", "remise d'une consigne courte"); egal(court1.appel, court1.consigne.replace(/\n+$/, ""), "appel d'une consigne courte");
    if (!/--- CONSIGNE À PASSER AU LECTEUR/.test(court1.sortie) || !court1.sortie.includes(TEXTE_L) || /--- APPEL À PASSER/.test(court1.sortie)) throw new Error("la consigne courte n'est pas recopiée en ligne : " + court1.sortie.slice(0, 400));
    // Second envoi : un fil court tient en ligne après un premier envoi du même dossier ; sans premier envoi, le texte entier part et la remise passe par le fichier.
    const s1 = filPrep(["--demande", DEMANDE_L, "--livrable", dossierLong, "--capture", CAPTURE_L, "--sortie", d]);
    egal(s1.livrable_mode, "inchange", "mode du second envoi"); egal(s1.remise, "en_ligne", "remise du second envoi court");
    const s2 = filPrep(["--demande", DEMANDE_L, "--livrable", dossierLong, "--capture", CAPTURE_L, "--sortie", join(T, "sortie-remise-fil-seul")]);
    egal(s2.livrable_mode, "entier", "mode du second envoi sans premier"); egal(s2.remise, "par_fichier", "remise du second envoi long");
    if (!s2.appel.startsWith("Second envoi du test du lecteur. Ta consigne complète est dans le fichier `") || !/--- APPEL À PASSER AU RELECTEUR \(second envoi/.test(s2.sortie) || s2.sortie.includes("Ligne 150 du dossier") || !/à un agent `relecteur` NEUF/.test(s2.sortie) || !/Ne l'envoie pas au relecteur du premier envoi/.test(s2.sortie) || s2.relecteur_neuf !== true) throw new Error(s2.sortie.slice(0, 700));
    // Un second envoi qui dépasserait la borne ne retourne pas au relecteur du premier (il relirait 2 fois son contexte : 136 882 jetons mesurés le 29/12/2026) : le livrable,
    // corrigé d'une ligne, part ENTIER à un relecteur neuf, et non en diff. Témoin : avec un fil court, le même livrable corrigé part en diff, en ligne, au même relecteur.
    writeFileSync(dossierLong, longTexte.replace("Ligne 7 du dossier : le marché 7 garde son volume", "Ligne 7 du dossier : le marché 7 est écarté") + "\n");
    const captureLongue = join(LECT, "capture-et-fil-longs.txt");
    writeFileSync(captureLongue, readFileSync(CAPTURE_L, "utf8") + Array.from({ length: 220 }, (_, k) => `Révision ${k + 1} du 24/12/2026 : F2 révisée, le tableau des volumes change.`).join("\n") + "\n");
    const s3 = filPrep(["--demande", DEMANDE_L, "--livrable", dossierLong, "--capture", captureLongue, "--sortie", d]);
    egal(s3.livrable_mode, "entier", "mode d'un second envoi long"); egal(s3.remise, "par_fichier", "remise d'un second envoi long"); egal(s3.relecteur_neuf, true, "relecteur neuf");
    if (!s3.consigne.includes("Ligne 150 du dossier") || !s3.consigne.includes("Ligne 7 du dossier : le marché 7 est écarté") || /DÉBUT DES CORRECTIONS/.test(s3.consigne) || !/il part entier à un relecteur neuf/.test(s3.sortie)) throw new Error("second envoi long : " + s3.sortie.slice(0, 600));
    const s4 = filPrep(["--demande", DEMANDE_L, "--livrable", dossierLong, "--capture", CAPTURE_L, "--sortie", d]);
    egal(s4.livrable_mode, "diff", "mode du témoin au fil court"); egal(s4.remise, "en_ligne", "remise du témoin au fil court"); egal(s4.relecteur_neuf, false, "témoin : même relecteur");
    if (!/au même agent `relecteur` que le premier envoi/.test(s4.sortie)) throw new Error("témoin : la sortie ne nomme plus le même relecteur : " + s4.sortie.slice(-500));
    // Fonction pure, aux 2 bords de la borne.
    egal(RI.remiseDeLaConsigne("c.md", "x".repeat(RI.BORNES.consigneEnLigne)).mode, "en_ligne", "à la borne");
    egal(RI.remiseDeLaConsigne("c.md", "x".repeat(RI.BORNES.consigneEnLigne + 1)).mode, "par_fichier", "au-delà de la borne");
  });

  // ==== ISTO 3.2 (D-321 (a) du 23/12/2026, section 4 du projet 20261223b) : LE REGISTRE LIE LES 2 PASSES D'UN MÊME TEST ET COMPTE LE FIL ====
  // La passe 2 (point fil, étapes 4 et 5) porte 3 comptes lus dans le bloc JSON du relecteur : promesses non tenues, orphelins, liens qui ne tiennent pas ; `test` la lie à sa passe 1 (point lecteur).
  // Un rejeu à écart connu (--rejeu, champ `rejeu`) se compte à part, jamais dans les comptes réels ; une ligne d'avant le lot, sans ce champ, est réelle. Noms inventés.
  const REGF = join(T, "registre-fil.jsonl");
  const reponseFil = (o, nom) => { const f = join(LECT, `reponse-fil-${nom}.md`); writeFileSync(f, typeof o === "string" ? o : `Descente : F1 vers L1, la section « La réponse » réalise le choix.\n\n\`\`\`json\n${JSON.stringify(o)}\n\`\`\`\n`); return f; };
  const FIL_2P_1O = { elements_livres: ["L1 section « La réponse »", "L2 tableau des volumes", "L3 annexe"], promesses_non_tenues: [{ quoi: "Q1 pourquoi 6 et pas 7", pourquoi: "aucune ligne ne la porte, chez Zorglub comme ailleurs" }, { quoi: "F2", pourquoi: "ligne sans élément livré" }], orphelins: [{ quoi: "L3 annexe", pourquoi: "aucune ligne du fil" }], liens_qui_ne_tiennent_pas: [] };
  const consignerFil = (extra, reg = REGF, rep = reponseFil(FIL_2P_1O, "2p1o"), session = "sess-f") => executer(["--consigner", rep, "--point", "fil", "--registre", reg, "--session", session, ...extra], {}, new Date("2026-12-24T12:00:00Z"), CTX);
  const consignerPasse1 = (extra, reg = REGF, session = "sess-f") => executer(["--consigner", REPONSE_L, "--point", "lecteur", "--registre", reg, "--session", session, "--type", "code", "--fichier", LIVRABLE_L, "--resultat", "réussi", ...extra], {}, new Date("2026-12-24T11:00:00Z"), CTX);
  check("rouge → vert (ISTO 3.2) — `--consigner --point fil` lie la passe 2 à sa passe 1 et inscrit les 3 comptes lus dans le bloc JSON du relecteur (promesses non tenues, orphelins, liens qui ne tiennent pas) ; format existant gardé, détail pseudonymisé ; sans --test, la passe 1 du même livrable et de la même session, sinon aucune et la sortie l'avertit", () => {
    const p1 = consignerPasse1([]);
    egal(p1.code, 0, p1.sortie);
    const r = consignerFil(["--type", "code", "--fichier", LIVRABLE_L, "--test", p1.ligne.id]);
    egal(r.code, 0, r.sortie);
    const l = lireB(REGF);
    egal(l.length, 2, "lignes");
    const x = l[1];
    egal(x.ev, "relecture", "ev"); egal(x.point, "fil", "point"); egal(x.test, p1.ligne.id, "test lié"); egal(x.id, "RI-20261224-02", "id");
    egal(JSON.stringify([x.promesses_non_tenues, x.orphelins, x.liens_qui_ne_tiennent_pas, x.elements_livres]), "[2,1,0,3]", "les 3 comptes et les éléments livrés");
    egal(x.alerte, false, "alerte"); egal(x.suite_de, null, "suite_de"); egal(x.chaine, x.id, "chaîne"); egal(x.fichier, LIVRABLE_L.replace(/\\/g, "/"), "fichier"); egal("rejeu" in x || "rejeu" in l[0], false, "rejeu absent par défaut");
    egal(x.detail_fil.promesses_non_tenues.length, 2, "détail des promesses"); egal(x.detail_fil.orphelins[0].quoi, "L3 annexe", "détail de l'orphelin");
    if (/Zorglub/.test(readFileSync(REGF, "utf8")) || !/Client-A/.test(x.detail_fil.promesses_non_tenues[0].pourquoi)) throw new Error("le détail du fil n'est pas pseudonymisé : " + JSON.stringify(x.detail_fil));
    for (const m of [/RI-20261224-02 consignée \(fil, code\)/, /2 promesse\(s\) non tenue\(s\), 1 orphelin\(s\), 0 lien\(s\) qui ne tiennent pas/, new RegExp(`passe 1 ${p1.ligne.id}`)]) if (!m.test(r.sortie)) throw new Error(`la sortie ne dit pas ${m} : ${r.sortie}`);
    const auto = consignerFil(["--type", "code", "--fichier", LIVRABLE_L], REGF, reponseFil({ promesses_non_tenues: [], orphelins: [], liens_qui_ne_tiennent_pas: [{ quoi: "L1 vers F1", pourquoi: "la section ne justifie pas le choix" }] }, "1l"));
    egal(auto.code, 0, auto.sortie); egal(lireB(REGF)[2].test, p1.ligne.id, "lien par défaut : même livrable, même session"); if (!/liée par défaut/.test(auto.sortie)) throw new Error(auto.sortie);
    const seule = consignerFil(["--type", "code", "--fichier", LIVRABLE_L], REGF, reponseFil(FIL_2P_1O, "seule"), "sess-autre");
    egal(seule.code, 0, seule.sortie); egal(lireB(REGF)[3].test, null, "sans passe 1 : aucun test lié"); if (!/SANS TEST LIÉ/.test(seule.sortie)) throw new Error(seule.sortie);
  });
  // ==== D-355 (a) du 29/12/2026 (sujet TF-3496) : LES LECTURES SONT FERMÉES — DOUBLE SENS ====
  // Le fait : sur les 7 passes réelles du matin du 29/12/2026, les 2 passes sans appel d'outil ont coûté 39 331 et 49 864 jetons, les 5 passes avec appel d'outil de 58 975 à 158 705 ; chaque appel d'outil rejoue une requête
  // sur tout le contexte. La règle : le relecteur n'ouvre aucun fichier (livrable recopié) ou ce seul fichier, en un appel (repli) ; il liste ce qu'il n'a pas pu vérifier dans une section « Non vérifié »,
  // et un agent `verificateur` la rejoue. ROUGE : le code de départ permettait « au plus 5 vérifications » et « au plus 5 lectures » ; VERT : plus aucun des 5 modes de livrable ne les porte.
  const LECTURES_OUVERTES = (c) => /au plus 5 (?:vérifications|lectures)/.test(c);
  const ANCIENNE_VERIFS = "Ne lis aucun autre fichier, sauf pour vérifier une citation que le livrable attribue à un fichier précis (au plus 5 vérifications, dis lesquelles).";
  const ANCIENNE_LECTURES = "N'ouvre aucun fichier, sauf pour suivre une exigence ou un essai qu'une ligne du fil nomme (au plus 5 lectures, dis lesquelles).";
  const NON_VERIFIE_DANS_LA_CONSIGNE = ["section titrée « Non vérifié »", "Chaque ligne y nomme un fichier et ce qu'il faudrait y lire pour vérifier une affirmation du livrable", "Non vérifié : rien.", "Au plus 5 points, les plus utiles à l'usage du demandeur", "ne compte pas dans le plafond de mots"];
  check("rouge → vert (D-355 (a)) — la consigne du premier envoi ne permet plus « au plus 5 vérifications » : livrable recopié, il n'ouvre aucun fichier et n'appelle aucun outil ; livrable confié par son chemin, il ouvre ce seul fichier en un appel ; dans les 2 cas, la section « Non vérifié » (au plus 5 points, « Non vérifié : rien. » sans point), hors du plafond de mots, à enjeu comme courant, étude comprise", () => {
    egal(LECTURES_OUVERTES(ANCIENNE_VERIFS), true, "le contrôle refuse la phrase d'avant : sinon il ne prouve rien");
    for (const courant of [true, false]) for (const etude of [false, true]) {
      const plafond = courant ? (etude ? 450 : 300) : (etude ? 750 : 600);
      const recopie = consigneLecteur({ demande: DEMANDE_L, livrable: LIVRABLE_L, questions: ["Q ?"], etude, courant, texteLivrable: TEXTE_L });
      const chemin = consigneLecteur({ demande: DEMANDE_L, livrable: LIVRABLE_L, questions: ["Q ?"], etude, courant, texteLivrable: null });
      for (const [mode, c] of [["recopié", recopie], ["par son chemin", chemin]]) {
        const quoi = `${mode}, ${courant ? "courant" : "à enjeu"}, ${etude ? "étude" : "ordinaire"}`;
        if (LECTURES_OUVERTES(c)) throw new Error(`${quoi} : la consigne permet encore « au plus 5 vérifications »`);
        for (const m of [...NON_VERIFIE_DANS_LA_CONSIGNE, `au plus ${plafond} mots, la section « Non vérifié » non comprise`]) if (!c.includes(m)) throw new Error(`${quoi} : la consigne ne porte pas « ${m} »`);
      }
      if (!recopie.includes("n'ouvre pas son fichier") || !/N'ouvre aucun fichier et n'appelle aucun outil/.test(recopie) || /Lis-le en entier/.test(recopie)) throw new Error(`recopié : la consigne ne ferme pas les lectures : ${recopie.slice(0, 900)}`);
      if (!/Ouvre ce seul fichier, en un seul appel de lecture, et aucun autre/.test(chemin) || /N'ouvre aucun fichier et n'appelle aucun outil/.test(chemin)) throw new Error(`par son chemin : la consigne ne dit pas « ce seul fichier, en un appel » : ${chemin.slice(0, 900)}`);
    }
  });
  check("rouge → vert (D-355 (a)) — la consigne du second envoi ne permet plus « au plus 5 lectures », dans chacun de ses 4 modes de livrable (inchangé, diff, entier, par son chemin) ; la descente d'un produit passe par les exigences quand la consigne les recopie, sinon chacune se range dans les points non vérifiés ; l'ancienne phrase n'y est plus ; la forme JSON porte `non_verifies`", () => {
    egal(LECTURES_OUVERTES(ANCIENNE_LECTURES), true, "le contrôle refuse la phrase d'avant : sinon il ne prouve rien");
    const base = { demande: DEMANDE_L, livrable: LIVRABLE_L, capture: "F1 : un effet", fichierCapture: CAPTURE_L };
    const modes = { inchange: { mode: "inchange" }, diff: { mode: "diff", diff: "@@ ligne 2 du premier envoi, ligne 2 de la version corrigée @@\n-a\n+b", lignes: 2 }, entier: { mode: "entier", texte: TEXTE_L, raison: "banc" }, chemin: null };
    for (const [nom, dans] of Object.entries(modes)) {
      const c = RI.consigneFil({ ...base, dans });
      if (LECTURES_OUVERTES(c)) throw new Error(`mode ${nom} : la consigne permet encore « au plus 5 lectures »`);
      for (const m of ["la liste `non_verifies` du bloc JSON", "`quoi`", "`ou`", "une liste vide se rend []", "Au plus 5 points, les plus utiles à l'usage du demandeur", "ne compte pas dans le plafond de mots", "Un agent `verificateur` les rejoue après toi",
        "la descente passe par les exigences et leurs essais quand cette consigne les recopie ; sinon, chaque exigence ou essai qu'une ligne du fil nomme se range dans `non_verifies`"]) if (!c.includes(m)) throw new Error(`mode ${nom} : la consigne ne porte pas « ${m} »`);
      if (/la descente passe par les exigences et leurs essais\./.test(c)) throw new Error(`mode ${nom} : l'ancienne phrase « la descente passe par les exigences et leurs essais. » est restée`);
      if (!c.includes(RI.FORME_JSON_FIL) || !/"non_verifies": \[\{"quoi"/.test(c)) throw new Error(`mode ${nom} : la forme JSON ne porte pas non_verifies`);
      if (nom === "chemin" ? !/Ne lis aucun autre fichier que le livrable, en un seul appel de lecture/.test(c) : !/N'ouvre aucun fichier et n'appelle aucun outil/.test(c)) throw new Error(`mode ${nom} : la phrase de fermeture des lectures manque`);
    }
    egal(lireFil(RI.FORME_JSON_FIL).ok, true, "la forme JSON que la consigne demande se lit encore");
  });
  check("vert (D-355 (a)) — l'extraction des points non vérifiés : une réponse en texte à 2 points, « Non vérifié : rien. », une section absente, un bloc JSON à 1 point, un bloc JSON ancien sans la clé ; une section qui s'arrête au titre suivant ; une clé qui n'est pas une liste est refusée à la consignation", () => {
    const lire = RI.lireNonVerifies;
    if (typeof lire !== "function") throw new Error("lireNonVerifies n'est pas exportée");
    const deux = lire("1. Je choisirais 6 marchés.\n\n## Non vérifié\n\n- `references/ISTO-OUTILLAGE.md` : y lire le seuil de 60 000 jetons que le livrable cite.\n- `scripts/relecture-intention.mjs` : y lire la borne de 12 000 caractères.\n\n## Autre titre\n\n- ceci n'est pas un point\n");
    egal(deux.length, 2, "2 points en texte"); egal(deux[0].ou, "references/ISTO-OUTILLAGE.md", "fichier du point 1"); egal(deux[1].ou, "scripts/relecture-intention.mjs", "fichier du point 2");
    if (!/seuil de 60 000 jetons/.test(deux[0].quoi) || /ceci n'est pas/.test(JSON.stringify(deux))) throw new Error(JSON.stringify(deux));
    egal(lire("Réponse.\n\n**Non vérifié** : 1. `a.md` : y lire X ;\n").length, 1, "titre en gras, point numéroté sur la ligne");
    for (const [brut, quoi] of [["Réponse.\n\nNon vérifié : rien.\n", "rien"], ["Réponse.\n\n## Non vérifié\n\nRien.\n", "rien sous le titre"], ["Réponse sans section. Un passage non vérifié dans une phrase.\n- point\n", "section absente"], ["", "réponse vide"], [undefined, "réponse absente"]])
      egal(lire(brut).length, 0, quoi);
    const un = lire("Descente.\n\n```json\n" + JSON.stringify({ elements_livres: ["L1"], promesses_non_tenues: [], orphelins: [], liens_qui_ne_tiennent_pas: [], non_verifies: [{ quoi: "le seuil de 60 000 jetons du livrable", ou: "references/ISTO-OUTILLAGE.md" }] }) + "\n```\n");
    egal(un.length, 1, "bloc JSON à 1 point"); egal(un[0].ou, "references/ISTO-OUTILLAGE.md", "fichier du point JSON"); egal(un[0].quoi, "le seuil de 60 000 jetons du livrable", "quoi du point JSON");
    egal(lire("Descente.\n\n```json\n" + JSON.stringify(FIL_2P_1O) + "\n```\n").length, 0, "bloc JSON ancien, sans la clé : 0 point");
    egal(lire("```json\n" + JSON.stringify({ promesses_non_tenues: [], orphelins: [], liens_qui_ne_tiennent_pas: [], non_verifies: [] }) + "\n```").length, 0, "liste vide");
    const mauvaise = lireFil(JSON.stringify({ promesses_non_tenues: [], orphelins: [], liens_qui_ne_tiennent_pas: [], non_verifies: "rien" }));
    egal(mauvaise.ok, false, "non_verifies qui n'est pas une liste"); if (!/non_verifies/.test(mauvaise.raison)) throw new Error(mauvaise.raison);
    egal(lireFil(JSON.stringify(FIL_2P_1O)).ok, true, "un bloc ancien se lit toujours");
  });
  const POINTS_V = "Réponse du relecteur.\n\n## Non vérifié\n\n- `references/ISTO-OUTILLAGE.md` : y lire le seuil de 60 000 jetons que le livrable cite.\n- `scripts/relecture-intention.mjs` : y lire la borne de 12 000 caractères.\n";
  const verification = (extra) => executer(["--preparer", "verification", ...extra], {}, new Date("2026-12-29T12:00:00Z"), CTX);
  check("rouge → vert (D-355 (a)) — `--preparer verification --reponse` : la consigne du vérificateur numérote V1 et V2, nomme chaque fichier, donne les 3 verdicts (confirmé, infirmé, introuvable) avec la ligne lue pour preuve, interdit d'écrire et de corriger, et s'écrit dans consigne-verificateur.md ; un jeton y est caviardé", () => {
    const rep = join(LECT, "reponse-a-rejouer.md"); writeFileSync(rep, POINTS_V);
    const d = join(T, "sortie-verification");
    const r = verification(["--reponse", rep, "--sortie", d]);
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    egal(readFileSync(join(d, "consigne-verificateur.md"), "utf8"), r.consigne, "le fichier est la consigne imprimée");
    for (const m of ["V1.", "V2.", "references/ISTO-OUTILLAGE.md", "scripts/relecture-intention.mjs", "seuil de 60 000 jetons", "« confirmé »", "« infirmé »", "« introuvable »", "la ligne lue", "N'écris aucun fichier", "ne corrige rien"])
      if (!r.consigne.includes(m)) throw new Error(`la consigne du vérificateur ne porte pas « ${m} » : ${r.consigne.slice(0, 700)}`);
    if (/V3\./.test(r.consigne)) throw new Error("un point de trop");
    if (!/V1\. Fichier : `references\/ISTO-OUTILLAGE\.md`\. Point : y lire le seuil/.test(r.consigne)) throw new Error("le fichier est redit dans le point, ou le point est perdu : " + r.consigne.slice(-500));
    for (const m of [/2 point\(s\) non vérifié\(s\)/, /agent `verificateur`/, /--- CONSIGNE À PASSER AU VÉRIFICATEUR/, /--- FIN DE LA CONSIGNE ---/, /jamais par le relecteur/]) if (!m.test(r.sortie)) throw new Error(`la sortie ne dit pas ${m} : ${r.sortie.slice(0, 800)}`);
    const jeton = "ghp_" + "0123456789abcdefghijklmnopqrstuvwxyz";
    const repJ = join(LECT, "reponse-au-jeton.md"); writeFileSync(repJ, `## Non vérifié\n\n- \`var/a.md\` : y lire le jeton ${jeton}.\n`);
    const j = verification(["--reponse", repJ, "--sortie", join(T, "sortie-verification-jeton")]);
    egal(j.code, 0, j.sortie); if (j.consigne.includes(jeton) || j.sortie.includes(jeton) || !/CAVIARDÉ/.test(j.consigne)) throw new Error("le jeton est écrit tel quel dans la consigne du vérificateur");
  });
  check("rouge (D-355 (a)) — `--preparer verification` sans point à rejouer ne produit aucune consigne : une ligne, code 0, aucun fichier ni dossier écrit ; une réponse absente du disque, sans --reponse, ou avec une option d'un autre envoi est refusée (2) ; --reponse hors de `verification` aussi", () => {
    const rien = join(LECT, "reponse-sans-point.md"); writeFileSync(rien, "Je choisirais 6 marchés.\n\nNon vérifié : rien.\n");
    const d = join(T, "sortie-verification-vide");
    const r = verification(["--reponse", rien, "--sortie", d]);
    egal(r.code, 0, r.sortie); egal(r.sortie.split("\n").length, 1, "une ligne"); if (!/aucun point non vérifié/.test(r.sortie) || !/aucune consigne écrite/.test(r.sortie)) throw new Error(r.sortie);
    egal(existsSync(d), false, "un dossier est créé sans point à rejouer");
    const ancienne = join(LECT, "reponse-ancienne.md"); writeFileSync(ancienne, "Descente.\n\n```json\n" + JSON.stringify(FIL_2P_1O) + "\n```\n");
    egal(verification(["--reponse", ancienne, "--sortie", d]).code, 0, "réponse ancienne : 0 point, code 0"); egal(existsSync(d), false, "réponse ancienne : dossier créé");
    for (const [extra, quoi, motif] of [
      [["--reponse", join(LECT, "absente.md"), "--sortie", d], "réponse absente du disque", /fichier absent du disque/], [["--sortie", d], "sans --reponse", /exige --reponse/],
      [["--reponse", rien, "--demande", DEMANDE_L], "avec --demande", /ne reçoit que --reponse/], [["--reponse", rien, "--livrable", LIVRABLE_L], "avec --livrable", /ne reçoit que --reponse/],
      [["--reponse", rien, "--capture", CAPTURE_L], "avec --capture", /--capture ne vaut qu'au second envoi/], [["--reponse", rien, "--courant"], "avec --courant", /--courant ne vaut qu'au premier envoi/]]) {
      const x = verification(extra); egal(x.code, 2, quoi); if (!motif.test(x.sortie)) throw new Error(`${quoi} : ${x.sortie.slice(0, 300)}`);
    }
    egal(existsSync(d), false, "dossier de sortie créé par un refus");
    const hors = lecteur(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--reponse", rien, "--sortie", join(T, "s-reponse-hors")]);
    egal(hors.code, 2, "--reponse hors de verification"); if (!/--reponse ne vaut que pour --preparer verification/.test(hors.sortie)) throw new Error(hors.sortie);
  });
  check("rouge → vert (D-355 (a), rejeux réels du 29/12/2026) — la consigne du vérificateur dit d'où se lisent les chemins relatifs, fait chercher avant de lire et rejouer une recette par sa commande ; un point qui nomme 2 fichiers reste entier, un point à un seul fichier ne le redit pas", () => {
    const points = RI.lireNonVerifies("Usage accompli.\n\nNon vérifié\n- `a/un.mjs` et `a/deux.mjs` : l'historique entre les 2 enregistrements.\n- `b/seul.md` : la ligne du seuil.\n");
    egal(points.length, 2, "2 points lus");
    const c = RI.consigneVerificateur({ points, racine: "C:\\racine-du-projet" });
    const ligne = (v) => c.split("\n").find((l) => l.startsWith(v)) || "(ligne absente)";
    if (!c.includes("V1. Fichier : `a/un.mjs`. Point : `a/un.mjs` et `a/deux.mjs` : l'historique entre les 2 enregistrements.")) throw new Error("le point à 2 fichiers est amputé : " + ligne("V1."));
    if (!c.includes("V2. Fichier : `b/seul.md`. Point : la ligne du seuil.")) throw new Error("le point à un fichier redit son fichier : " + ligne("V2."));
    if (!c.includes("Les chemins relatifs se lisent depuis `C:\\racine-du-projet`.")) throw new Error("la racine des chemins relatifs n'est pas dite");
    if (!/une recherche d'abord/.test(c) || !/se rejoue par cette commande/.test(c)) throw new Error("la consigne ne dit pas de chercher avant de lire, ni de rejouer une recette par sa commande");
    if (/ouvre le fichier nommé, en un seul appel de lecture/.test(c)) throw new Error("la consigne fait encore lire chaque fichier en entier");
    if (RI.consigneVerificateur({ points }).includes("Les chemins relatifs")) throw new Error("sans racine donnée, la consigne en invente une");
  });
  check("rouge → vert (D-355 (a)) — `--consigner` aux points lecteur et fil écrit `non_verifies`, le nombre de points (0 sans point, y compris sur une ligne dont la réponse est ancienne), et nomme alors la commande du rejeu `--preparer verification` ; sans point, la sortie ne la nomme pas ; un registre jetable, jamais celui du dépôt", () => {
    const reg = join(T, "registre-non-verifies.jsonl");
    const repL = join(LECT, "reponse-lecteur-2-points.md"); writeFileSync(repL, POINTS_V);
    const a = consignerLecteur(["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi"], reg, CTX, repL);
    egal(a.code, 0, a.sortie); egal(a.ligne.non_verifies, 2, "non_verifies du lecteur"); egal(lireB(reg)[0].non_verifies, 2, "non_verifies écrit au registre");
    if (!/2 point\(s\) non vérifié\(s\)/.test(a.sortie) || !/--preparer verification --reponse/.test(a.sortie) || !/agent `verificateur`/.test(a.sortie)) throw new Error(a.sortie);
    const b = consignerLecteur(["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi"], reg, CTX, REPONSE_L);
    egal(b.code, 0, b.sortie); egal(b.ligne.non_verifies, 0, "lecteur sans section : 0"); egal("non_verifies" in lireB(reg)[1], true, "le champ est écrit à 0"); if (/--preparer verification/.test(b.sortie)) throw new Error("la sortie nomme le rejeu sans point : " + b.sortie);
    const avecUn = reponseFil({ ...FIL_2P_1O, non_verifies: [{ quoi: "la borne de 12 000 caractères", ou: "scripts/relecture-intention.mjs" }] }, "1nv");
    const c = consignerFil(["--type", "code", "--fichier", LIVRABLE_L], reg, avecUn);
    egal(c.code, 0, c.sortie); egal(c.ligne.non_verifies, 1, "non_verifies du fil"); if (!/1 point\(s\) non vérifié\(s\)/.test(c.sortie) || !/--preparer verification --reponse/.test(c.sortie)) throw new Error(c.sortie);
    const d = consignerFil(["--type", "code", "--fichier", LIVRABLE_L], reg, reponseFil(FIL_2P_1O, "ancienne-nv"));
    egal(d.code, 0, d.sortie); egal(d.ligne.non_verifies, 0, "fil ancien sans la clé : 0 point"); if (/--preparer verification/.test(d.sortie)) throw new Error("la sortie nomme le rejeu sans point : " + d.sortie);
    const rel = executer(["--releve", "--json", "--registre", reg], {}, new Date(), CTX).releve;
    egal(rel.lecteur.tests, 2, "le relevé compte toujours les tests du lecteur"); egal(rel.fil.passes, 2, "et les passes du fil");
    egal(reg === RI.REGISTRE_DEFAUT, false, "jamais le registre du dépôt");
  });
  check("vert (D-355 (a)) — les sorties de `--preparer lecteur` et `--preparer fil` disent la suite : un point non vérifié se rejoue par un agent `verificateur`, jamais par le relecteur", () => {
    const l = lecteur(["--courant", "--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--sortie", join(T, "s-suite-lecteur")]);
    const f = filPrep(["--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--capture", CAPTURE_L, "--sortie", join(T, "s-suite-fil")]);
    for (const [x, quoi] of [[l, "premier envoi"], [f, "second envoi"]]) if (!/Un point non vérifié se rejoue par un agent `verificateur` \(--preparer verification --reponse <réponse>\), jamais par le relecteur/.test(x.sortie)) throw new Error(`${quoi} : ${x.sortie.slice(-900)}`);
  });
  check("vert (D-355 (a)) — les documents de l'outil et le texte d'ISTO disent les lectures fermées : INTENTION.md (3.2.1, D-355 (a)) et sa section 4, RELECTURE-INTENTION.md (4.3.0), ISTO-OUTILLAGE.md", () => {
    const lis = (...p) => readFileSync(join(RACINE, ...p), "utf8").replace(/\r\n/g, "\n");
    const doctrine = lis("references", "INTENTION.md"), ref = lis("references", "RELECTURE-INTENTION.md"), outillage = lis("references", "ISTO-OUTILLAGE.md");
    const section4 = doctrine.split(/^## 4\./m)[1].split(/^## 5\./m)[0].replace(/\s+/g, " ").toLowerCase();
    for (const m of ["D-355 (a)", "29/12/2026", "Version 3.2.0, mise en service le 24/12/2026"]) if (!doctrine.includes(m)) throw new Error(`INTENTION.md sans « ${m} »`);
    for (const m of ["reçoit ses pièces dans sa consigne et n'ouvre aucun fichier", "ce qu'il ne peut pas vérifier, il le liste", "agent `verificateur` le rejoue", "un second envoi trop long pour être passé en ligne part entier à un relecteur neuf, et non au relecteur du premier envoi",
      "chez un produit, la descente ne suit les exigences et leurs essais que s'ils sont joints à la consigne"]) if (!section4.includes(m)) throw new Error(`la section 4 d'INTENTION.md ne dit pas « ${m} »`);
    if (!/en 2 envois au même agent `relecteur`[^|]*relecteur neuf/.test(section4)) throw new Error("la ligne du tableau « en 2 envois au même agent `relecteur` » ne précise pas le relecteur neuf");
    for (const m of ["version 3.3.0", "version 4.3.0", "D-355 (a)", "29/12/2026", "Non vérifié", "--preparer verification", "--reponse", "consigne-verificateur.md", "`non_verifies`", "agent `verificateur`", "V1", "confirmé", "infirmé", "introuvable", "n'ouvre aucun fichier", "Non jugé", "Aucun point"])
      if (!ref.includes(m)) throw new Error(`RELECTURE-INTENTION.md sans « ${m} »`);
    for (const m of ["D-355 (a)", "Non vérifié", "verificateur"]) if (!outillage.includes(m)) throw new Error(`ISTO-OUTILLAGE.md sans « ${m} »`);
    if (ref.split(/\r?\n/).length > 90) throw new Error("RELECTURE-INTENTION.md dépasse 90 lignes");
  });

  // ==== ISTO 3.2, intégration de la vague B (24/12/2026) : UNE PASSE GARDE L'IDENTIFIANT DE SON RELECTEUR ====
  // Le relevé mensuel (`scripts/premier-coup-juste.mjs`, `rattacherFiches`) rattache le coût d'une passe à la fiche de son agent par le champ `agent_id` d'abord, par
  // inférence sinon ; aucune ligne `lecteur` ou `fil` ne le portait, et 3 passes réelles sur 9 seulement trouvaient une fiche, sans preuve que ce soit la bonne.
  // `--agent <identifiant>` l'écrit aux 2 points du test du lecteur. Facultatif : sans lui, la ligne s'écrit comme avant. Il n'inscrit rien sur la fiche de l'agent.
  check("rouge → vert (ISTO 3.2) — `--consigner --point lecteur|fil --agent <identifiant>` écrit `agent_id` sur la ligne ; sans --agent, la ligne ne porte pas le champ ; la sortie nomme le relecteur ; le relevé compte les passes identifiées", () => {
    const reg = join(T, "registre-agent.jsonl");
    const p1 = consignerPasse1(["--agent", "a0caf8f4f1a20b627"], reg);
    egal(p1.code, 0, p1.sortie); egal(p1.ligne.agent_id, "a0caf8f4f1a20b627", "agent_id de la passe 1");
    const p2 = consignerFil(["--type", "code", "--fichier", LIVRABLE_L, "--test", p1.ligne.id, "--agent", "a0caf8f4f1a20b627"], reg);
    egal(p2.code, 0, p2.sortie); egal(p2.ligne.agent_id, "a0caf8f4f1a20b627", "agent_id de la passe 2");
    for (const r of [p1, p2]) if (!/relecteur a0caf8f4f1a20b627/.test(r.sortie)) throw new Error(`la sortie ne nomme pas le relecteur : ${r.sortie}`);
    const sans1 = consignerPasse1([], reg), sans2 = consignerFil(["--type", "code", "--fichier", LIVRABLE_L, "--test", sans1.ligne.id], reg);
    egal(sans1.code + sans2.code, 0, `${sans1.sortie} / ${sans2.sortie}`);
    egal("agent_id" in sans1.ligne || "agent_id" in sans2.ligne, false, "sans --agent, le champ est absent (une ligne d'avant reste de la même forme)");
    const l = lireB(reg);
    egal(JSON.stringify(l.map((x) => x.agent_id ?? null)), JSON.stringify(["a0caf8f4f1a20b627", "a0caf8f4f1a20b627", null, null]), "le registre");
    const rel = executer(["--releve", "--json", "--registre", reg], {}, new Date(), CTX).releve;
    egal(JSON.stringify(rel.relecteurs), JSON.stringify({ passes: 4, identifiees: 2, sans_identifiant: 2 }), "le relevé compte les passes du test du lecteur qui nomment leur relecteur");
    const texte = executer(["--releve", "--registre", reg], {}, new Date(), CTX).sortie;
    if (!/relecteur nommé \(--agent\) : 2 passe\(s\) sur 4/.test(texte)) throw new Error(texte);
  });
  check("rouge (ISTO 3.2) — `--agent` refuse (2, registre intact) : une valeur vide, une valeur qui n'a pas la forme d'un identifiant (espace, barre, trop courte, trop longue), et un point retiré, dont le refus dit le retrait", () => {
    const reg = join(T, "registre-agent-refus.jsonl");
    for (const [valeur, quoi] of [["", "vide"], ["agent x", "espace"], ["../fiche", "barre"], ["abc", "moins de 6 caractères"], ["a".repeat(65), "plus de 64 caractères"]]) {
      const a = consignerPasse1(["--agent", valeur], reg), b = consignerFil(["--type", "code", "--fichier", LIVRABLE_L, "--agent", valeur], reg);
      for (const r of [a, b]) { egal(r.code, 2, `--agent ${quoi}`); if (!/--agent attend l'identifiant de l'agent relecteur/.test(r.sortie)) throw new Error(`${quoi} : ${r.sortie.slice(0, 300)}`); }
    }
    const retire = executer(["--consigner", REPONSE_L, "--point", "reception", "--type", "code", "--fichier", LIVRABLE_L, "--agent", "a0caf8f4f1a20b627", "--registre", reg], {}, new Date(), CTX);
    egal(retire.code, 2, "point retiré"); if (!/le point « reception » est retiré/.test(retire.sortie)) throw new Error(retire.sortie);
    egal(existsSync(reg), false, "registre créé par un refus");
  });
  check("vert (ISTO 3.2) — le relevé d'un registre d'avant, dont aucune ligne ne nomme son relecteur, les compte sans identifiant, sans erreur ; un rejeu identifié se compte parmi les rejeux, pas parmi les passes réelles", () => {
    const reg = join(T, "registre-agent-rejeu.jsonl");
    const avant = consignerPasse1([], reg);
    const rj1 = consignerPasse1(["--rejeu", "--agent", "aa7a73ab7c3254f76"], reg);
    const rj2 = consignerFil(["--type", "code", "--fichier", LIVRABLE_L, "--test", rj1.ligne.id, "--agent", "aa7a73ab7c3254f76"], reg);
    egal(avant.code + rj1.code + rj2.code, 0, `${avant.sortie} / ${rj1.sortie} / ${rj2.sortie}`);
    egal(JSON.stringify([rj2.ligne.rejeu, rj2.ligne.agent_id]), JSON.stringify([true, "aa7a73ab7c3254f76"]), "la passe 2 hérite du rejeu et garde son relecteur");
    const rel = executer(["--releve", "--json", "--registre", reg], {}, new Date(), CTX).releve;
    egal(JSON.stringify(rel.relecteurs), JSON.stringify({ passes: 1, identifiees: 0, sans_identifiant: 1 }), "les rejeux n'entrent pas au compte des passes réelles");
  });
  check("rouge (ISTO 3.2) — `--consigner --point fil` refuse (2, registre intact) : une réponse vide ou sans bloc JSON lisible, une des 3 listes absente ou qui n'est pas une liste, sans --fichier, --resultat, un --test inconnu ou qui n'est pas une passe 1, --test hors du point fil", () => {
    const avant = readFileSync(REGF, "utf8");
    const vide = join(LECT, "reponse-fil-vide.md"); writeFileSync(vide, "  \n");
    for (const [extra, quoi, motif, rep] of [
      [["--type", "code", "--fichier", LIVRABLE_L], "réponse vide", /est vide/, vide],
      [["--type", "code", "--fichier", LIVRABLE_L], "sans bloc JSON", /aucun bloc JSON lisible/, reponseFil("Je n'ai rien trouvé, tout tient.", "sans-json")],
      [["--type", "code", "--fichier", LIVRABLE_L], "liste absente", /liste « orphelins » absente/, reponseFil({ promesses_non_tenues: [], liens_qui_ne_tiennent_pas: [] }, "sans-orphelins")],
      [["--type", "code", "--fichier", LIVRABLE_L], "pas une liste", /liste « liens_qui_ne_tiennent_pas » qui n'est pas une liste/, reponseFil({ promesses_non_tenues: [], orphelins: [], liens_qui_ne_tiennent_pas: 2 }, "nombre")],
      [["--type", "code"], "sans --fichier", /exige --fichier <livrable testé>/],
      [["--type", "code", "--fichier", LIVRABLE_L, "--resultat", "réussi"], "--resultat", /--resultat ne vaut qu'au point lecteur/],
      [["--type", "code", "--fichier", LIVRABLE_L, "--test", "RI-20991231-01"], "test inconnu", /aucune passe 1 du test du lecteur/],
      [["--type", "code", "--fichier", LIVRABLE_L, "--test", lireB(REGF)[1].id], "test = une passe du fil", /aucune passe 1 du test du lecteur/]]) {
      const r = consignerFil(extra, REGF, rep);
      egal(r.code, 2, quoi); if (!motif.test(r.sortie)) throw new Error(`${quoi} : ${r.sortie.slice(0, 300)}`);
    }
    const horsPoint = executer(["--consigner", REPONSE_L, "--point", "lecteur", "--type", "code", "--fichier", LIVRABLE_L, "--resultat", "réussi", "--test", "RI-20261224-01", "--registre", REGF], {}, new Date(), CTX);
    egal(horsPoint.code, 2, "--test hors du point fil"); if (!/--test ne vaut qu'au point fil/.test(horsPoint.sortie)) throw new Error(horsPoint.sortie);
    egal(readFileSync(REGF, "utf8"), avant, "registre modifié par un refus");
  });
  check("vert (ISTO 3.2) — `--releve` compte le fil à part (passes, liées à leur passe 1, sans test lié, les 3 comptes, ruptures, passes avec rupture) ; une passe du fil n'entre ni au tableau ni aux tests du lecteur ; un registre d'avant le lot garde ses comptes", () => {
    const avant = releverRegistre(lireB(REGL));
    egal(JSON.stringify(avant.lecteur), JSON.stringify({ tests: 3, reussis: 1, reussis_apres_correction: 1, echecs: 1, corrections: 2 }), "le registre d'avant garde ses tests du lecteur");
    egal(JSON.stringify(avant.fil), JSON.stringify({ passes: 0, liees: 0, sans_test: 0, promesses_non_tenues: 0, orphelins: 0, liens_qui_ne_tiennent_pas: 0, ruptures: 0, passes_avec_rupture: 0 }), "aucun fil dans un registre d'avant");
    const rel = executer(["--releve", "--json", "--registre", REGF], {}, new Date(), CTX).releve;
    egal(rel.total.relectures, 1, "une seule ligne au tableau : la passe 1"); egal(rel.lecteur.tests, 1, "une passe 2 n'est pas un second test");
    egal(JSON.stringify([rel.fil.passes, rel.fil.liees, rel.fil.sans_test, rel.fil.promesses_non_tenues, rel.fil.orphelins, rel.fil.liens_qui_ne_tiennent_pas, rel.fil.ruptures, rel.fil.passes_avec_rupture]), "[3,2,1,4,2,1,7,3]", "le fil au relevé");
    if (rel.lignes.some((x) => x.point === "fil")) throw new Error("une ligne de point fil au tableau");
    const texte = executer(["--releve", "--registre", REGF], {}, new Date(), CTX).sortie;
    if (!/fil du test du lecteur \(point fil, ISTO 3\.2\) : 3 passe\(s\), 2 liée\(s\) à leur passe 1, 1 sans test lié — 7 rupture\(s\) : 4 promesse\(s\) non tenue\(s\), 2 orphelin\(s\), 1 lien\(s\) qui ne tiennent pas ; 3 passe\(s\) avec au moins une rupture/.test(texte)) throw new Error(texte);
    egal(executer(["--releve", "--json", "--depuis", "2026-12-25", "--registre", REGF], {}, new Date(), CTX).releve.fil.passes, 0, "relevé depuis une date postérieure");
  });
  check("rouge → vert (ISTO 3.2, rejeu à écart connu) — une ligne marquée `rejeu` (--rejeu, aux 2 passes) n'entre dans aucun compte réel : ni au tableau, ni aux tests du lecteur, ni aux ruptures du fil ; elle se compte dans son propre total ; une ligne d'avant le lot, sans ce champ, compte comme réelle ; --rejeu hors des points lecteur et fil refuse (2)", () => {
    const reg = join(T, "registre-rejeu.jsonl");
    writeFileSync(reg, JSON.stringify({ ts: "2026-12-22T07:11:02.464Z", ev: "relecture", id: "RI-20261222-01", point: "lecteur", type: "etude", resultat: "reussi_apres_correction", corrections: 11, alerte: false, passe: 0, suite_de: null, chaine: "RI-20261222-01", projet: "monprojet", session: "s-ancienne", fichier: "c:/x/ancien.md" }) + "\n");
    const p1 = consignerPasse1(["--rejeu"], reg, "sess-r");
    egal(p1.code, 0, p1.sortie); egal(p1.ligne.rejeu, true, "passe 1 marquée rejeu"); if (!/rejeu à écart connu/.test(p1.sortie)) throw new Error(p1.sortie);
    const p2 = consignerFil(["--type", "code", "--fichier", LIVRABLE_L, "--test", p1.ligne.id], reg, reponseFil(FIL_2P_1O, "rejeu"), "sess-r");
    egal(p2.code, 0, p2.sortie); egal(p2.ligne.rejeu, true, "passe 2 marquée par héritage de sa passe 1"); if (!/hérité de sa passe 1/.test(p2.sortie)) throw new Error(p2.sortie);
    const rel = executer(["--releve", "--json", "--registre", reg], {}, new Date(), CTX).releve;
    egal(rel.total.relectures, 1, "le tableau ne compte que la ligne réelle d'avant le lot");
    egal(JSON.stringify(rel.lecteur), JSON.stringify({ tests: 1, reussis: 0, reussis_apres_correction: 1, echecs: 0, corrections: 11 }), "tests du lecteur réels");
    egal(JSON.stringify([rel.fil.passes, rel.fil.ruptures]), "[0,0]", "aucune rupture réelle");
    egal(JSON.stringify(rel.rejeux), JSON.stringify({ lignes: 2, tests: 1, passes_fil: 1, promesses_non_tenues: 2, orphelins: 1, liens_qui_ne_tiennent_pas: 0, ruptures: 3 }), "le total propre des rejeux");
    const texte = executer(["--releve", "--registre", reg], {}, new Date(), CTX).sortie;
    if (!/rejeux à écart connu \(--rejeu, comptés à part, hors des comptes ci-dessus\) : 2 ligne\(s\) — 1 test\(s\) du lecteur, 1 passe\(s\) du fil — 3 rupture\(s\)/.test(texte)) throw new Error(texte);
    const refus = executer(["--consigner", verdict({ verdict: "sert", gravite: "aucune", ecarts: [], confiance: "elevee" }), "--point", "fin-de-tour", "--type", "code", "--rejeu", "--registre", reg], {}, new Date(), CTX);
    egal(refus.code, 2, "--rejeu hors des points lecteur et fil"); if (!/--rejeu ne vaut qu'aux points lecteur et fil/.test(refus.sortie)) throw new Error(refus.sortie);
    egal(lireB(reg).length, 3, "un refus a écrit au registre");
  });

  // Un dépôt git jetable et des fichiers datés : les pièces du test du lecteur de TF-2160, plus bas (le relevé du dépôt de la fin de tour, qui s'en servait aussi, est retiré le 24/12/2026).
  const date = (hhmm) => new Date(`2026-10-18T${hhmm}:00Z`);
  const mkRepo = (nom) => {
    const d = join(T, nom); mkdirSync(d, { recursive: true });
    const g = (args, quand) => spawnSync("git", ["-c", "core.longpaths=true", ...args], { cwd: d, encoding: "utf8", env: { ...process.env, ...(quand ? { GIT_AUTHOR_DATE: quand, GIT_COMMITTER_DATE: quand } : {}) } });
    g(["init", "-q"]); g(["config", "user.email", "t@t.t"]); g(["config", "user.name", "t"]); g(["config", "core.autocrlf", "false"]); g(["config", "commit.gpgsign", "false"]);
    return { d, g };
  };
  const ecrireA = (f, contenu, quand) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, contenu); utimesSync(f, quand, quand); };

  // ==== D-26 (a), point 7 : la reconnaissance des réponses de décision, que lit le hook de réception (`oracles/hook-lexique.mjs`) ====
  const H_A = "24a + comment faire pour améliorer la relecture sur les travaux ? Et est-ce que les alertes sont prises en compte automatiquement par la flotte d'agents pour améliorer le résultat final ? Si non, comment peut-on mettre ça en place ?";
  const H_B = "25 relever le seuil à 4 millions. 26 : a";
  const H_C = "23a + b";
  check("vert — numerosDeDecision : les formes de réponse brève, longues ou en mots, désignent leurs décisions", () => {
    const cas = [[H_A, ["24"]], [H_B, ["25", "26"]], [H_C, ["23"]], ["24a, 25a, 26a, 27a, 28a", ["24", "25", "26", "27", "28"]], ["26a, 25a, 24b, 15b, 17a, 18a, 19a, 20a, 21b", ["26", "25", "24", "15", "17", "18", "19", "20", "21"]],
      ["51 détaille", ["51"]], ["D-51 détaille", ["51"]], ["je prends 23a", ["23"]], ["24 (a)", ["24"]], ["Réponse : 24a", ["24"]], ["25 : relever le seuil. 26 relever aussi. 27 non", ["25", "26", "27"]]];
    for (const [t, attendu] of cas) egal(numerosDeDecision(t).sort().join(","), [...attendu].sort().join(","), `« ${t.slice(0, 50)} »`);
    egal(H_A.length > 200, true, "H_A est bien plus long que l'ancienne borne de 200 caractères");
  });
  check("rouge — numerosDeDecision : un nombre au milieu d'une phrase, un décimal, une liste numérotée « 1. », un message trop long ne désignent aucune décision", () => {
    for (const t of ["Étudie l'opportunité 2 fois", "Relève le seuil à 4 millions de jetons", "Relève le seuil. 4 millions de jetons par jour", "version 2.1 du plan, 3 fichiers", "25 relever à 4,5 millions", "1. Fais A.\n2. Fais B.", "il y a 3 cas", "", "24a " + "x".repeat(2100)])
      egal(numerosDeDecision(t).join(","), t === "25 relever à 4,5 millions" ? "25" : "", `« ${t.slice(0, 50)} »`);
  });
  check("vert — la ligne de commande : --preparer imprime la consigne (exit 0) ; --releve sur un registre absent rend 0", () => {
    const p = spawnSync(process.execPath, [join(ICI, "relecture-intention.mjs"), "--preparer", "lecteur", "--demande", DEMANDE_L, "--livrable", LIVRABLE_L, "--sortie", join(T, "sortie-cli")], { encoding: "utf8", cwd: PROJET });
    egal(p.status, 0, "exit --preparer"); if (!/CONSIGNE À PASSER AU LECTEUR/.test(p.stdout)) throw new Error(p.stdout.slice(0, 300));
    const q = spawnSync(process.execPath, [join(ICI, "relecture-intention.mjs"), "--releve", "--registre", join(T, "rien.jsonl")], { encoding: "utf8", cwd: PROJET });
    egal(q.status, 0, "exit --releve");
    const r = spawnSync(process.execPath, [join(ICI, "relecture-intention.mjs"), "--inconnue"], { encoding: "utf8", cwd: PROJET });
    egal(r.status, 2, "exit option inconnue");
  });
  check("vert — TF-1941 (d) : les écritures par commande se lisent (redirection, tee, sed -i, Out-File, cp) sans prendre une chaîne pour une redirection, et un cd se suit dans sa commande (la lecture que reprend le hook de fin de tour)", () => {
    const e = ecrituresParCommande(["echo a > sortie.txt", "node -e \"if (x > 2) console.log(1)\" 2>&1", "cat note.md | tee -a journal.md", "sed -i 's/a/b/' conf.ini", "Get-Date | Out-File -FilePath C:/tmp/h.txt", "cp a.txt /c/dev/b.txt", "cd sous && echo b >> c.txt", "git log > /dev/null"]);
    egal(e.map((x) => x.cible).join(","), "sortie.txt,journal.md,conf.ini,C:/tmp/h.txt,/c/dev/b.txt,c.txt", "cibles");
    egal(e.find((x) => x.cible === "c.txt").dossier, "sous", "cd suivi dans la commande");
  });
  check("rouge → vert — un pipe simple coupe la commande : la cible d'un sed -i ou d'un cp suivi d'un pipe reste la cible, pas le dernier mot du pipeline (revue de code de l'œil critique, 26/10/2026)", () => {
    const e = ecrituresParCommande(["sed -i s/a/b/ f.txt | head", "cp a.txt b.txt 2>&1 | tail -2"]);
    egal(e.map((x) => x.cible).join(","), "f.txt,b.txt", "cibles avant le pipe");
  });
  // ==== TF-2160 : le test du lecteur ne confie ni un fichier ignoré par git, ni var/, secrets/, *.cle, et caviarde les motifs de secret ====
  // Les « secrets » sont fabriqués à l'exécution (aucun motif de secret ne figure en clair dans ce fichier suivi).
  const JETON_GH = "ghp_" + "0123456789abcdefghijklmnopqrstuvwxyz";
  const { d: REPO2, g: gitS } = mkRepo("depot-secrets");
  writeFileSync(join(REPO2, ".gitignore"), "ignore-par-git.txt\n");
  writeFileSync(join(REPO2, "base.txt"), "base\n");
  gitS(["add", "-A"]); gitS(["commit", "-q", "-m", "base"], "2026-10-18T09:00:00Z");
  const F2 = { ignore: join(REPO2, "ignore-par-git.txt"), sousVar: join(REPO2, "var", "secrets", "pentest_cle.txt"), sousSecrets: join(REPO2, "secrets", "a.txt"), cle: join(REPO2, "docs", "serveur.cle"),
    ordinaire: join(REPO2, "ordinaire.txt"), neufVar: join(REPO2, "var", "etat.txt") };
  ecrireA(F2.ignore, "VALEUR-IGNOREE-PAR-GIT\n", date("10:20")); ecrireA(F2.sousVar, "VALEUR-SOUS-VAR\n", date("10:20")); ecrireA(F2.sousSecrets, "VALEUR-SOUS-SECRETS\n", date("10:20"));
  ecrireA(F2.cle, "VALEUR-FICHIER-CLE\n", date("10:20")); ecrireA(F2.ordinaire, "VALEUR-ORDINAIRE-CONSERVEE\n", date("10:20")); ecrireA(F2.neufVar, "VALEUR-NEUF-SOUS-VAR\n", date("10:20"));
  check("rouge — TF-2160 : `--preparer lecteur` ne confie à un lecteur ni un fichier ignoré par git, ni var/ ou secrets/, ni *.cle, qu'il soit le livrable, la demande ou la liste de questions : 2, et rien n'est écrit", () => {
    for (const f of [F2.ignore, F2.cle, F2.sousSecrets]) {
      for (const [extra, quoi] of [[["--demande", "Une demande ordinaire.", "--livrable", f], "livrable"], [["--demande", f, "--livrable", F2.ordinaire], "demande"], [["--demande", "Une demande ordinaire.", "--livrable", F2.ordinaire, "--questions", f], "questions"]]) {
        const d = join(T, `sortie-refus-lecteur-${Math.random().toString(36).slice(2)}`);
        const r = executer(["--preparer", "lecteur", ...extra, "--sortie", d], {}, new Date(), { cwd: REPO2, maison: MAISON });
        egal(r.code, 2, `exit pour ${quoi} ${f}`); if (!/n'est pas confié|ne transite jamais|ignoré par git|fichier de secret/.test(r.sortie)) throw new Error(`${quoi} : ${r.sortie}`);
        egal(existsSync(d), false, "dossier de sortie créé par un refus");
      }
    }
  });
  check("vert — TF-2160 : un livrable ordinaire du même dépôt passe, et un jeton collé dans la demande est caviardé dans la consigne du lecteur (la sortie le dit)", () => {
    const d = join(T, "sortie-lecteur-jeton");
    const r = executer(["--preparer", "lecteur", "--demande", `Mon jeton : ${JETON_GH}, ne le recopie pas ; dis-moi si le plan tient.`, "--livrable", F2.ordinaire, "--sortie", d], {}, new Date(), { cwd: REPO2, maison: MAISON });
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    if (r.consigne.includes(JETON_GH) || readFileSync(join(d, "consigne-lecteur.md"), "utf8").includes(JETON_GH) || r.sortie.includes(JETON_GH)) throw new Error("le jeton est écrit tel quel");
    if (!/CAVIARDÉ/.test(r.consigne) || !/1 motif\(s\) de secret caviardé\(s\)/.test(r.sortie) || !r.consigne.includes("dis-moi si le plan tient")) throw new Error(r.sortie.slice(0, 400));
  });
  // ==== TF-2235 : l'invite d'ouverture d'une session non interactive est un message humain pour `texteHumain`, que lit le hook de réception ; un message du SDK en cours de session ne l'est pas ====
  // Forme relevée le 06/11/2026 dans la transcription d'une session ouverte avec son invite (de1103cb) : pas de champ `origin`, `turnOrigin` et
  // `promptSource` à « sdk », `turnPosition.promptIndex` à 0, contenu en chaîne. Les quatre sessions du juge externe portent la même forme
  // (« Rubrique figée ») : leur invite d'ouverture est la demande de LEUR session, et seule elle.
  const ouvertureSdk = (texte, extra = {}) => JSON.stringify({ type: "user", isSidechain: false, promptSource: "sdk", turnOrigin: "sdk", turnPosition: { promptIndex: 0, turnIndex: 1 }, timestamp: "2026-11-06T10:05:22.854Z", message: { role: "user", content: texte }, cwd: PROJET, ...extra });
  check("rouge — TF-2235 : un message du SDK en cours de session, sans position d'ouverture, n'est toujours pas une demande", () => {
    egal(texteHumain(JSON.parse(ouvertureSdk("# Rubrique figée SDK-EN-COURS-DE-SESSION-A-NE-PAS-CITER", { turnPosition: undefined, promptSource: undefined, timestamp: "2026-11-06T10:06:00.000Z" }))), null, "message du SDK en cours de session");
    egal(texteHumain(JSON.parse(ouvertureSdk("x", { turnPosition: { promptIndex: 3, turnIndex: 4 } }))), null, "promptIndex 3");
    egal(texteHumain(JSON.parse(ouvertureSdk("x", { promptSource: "system" }))), null, "promptSource system");
    egal(texteHumain(JSON.parse(ouvertureSdk("x", { isMeta: true }))), null, "méta");
    egal(texteHumain(JSON.parse(ouvertureSdk("ma demande"))), "ma demande", "forme d'ouverture");
  });
  // ==== TF-2663 (16/11/2026) : une consigne d'agent part avec les quatre rubriques que le contrat exige ====
  // Le fait (Produit-82, RT-45) : une consigne de constructeur sans dossier temporaire, sans raison d'affectation à Opus, dont la version de départ précédait le commit qui la portait.
  // Dépôt git RÉEL jetable : deux commits, c1 puis c2.
  {
    const DEPOT = join(T, "depot-rubriques"); mkdirSync(DEPOT, { recursive: true });
    const g = (...a) => spawnSync("git", ["-C", DEPOT, "-c", "user.email=t@t", "-c", "user.name=t", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8" });
    g("init", "-q", "-b", "main");
    writeFileSync(join(DEPOT, "a.txt"), "a\n"); g("add", "-A"); g("commit", "-q", "-m", "c1"); const C1 = g("rev-parse", "--short=8", "HEAD").stdout.trim();
    writeFileSync(join(DEPOT, "b.txt"), "b\n"); g("add", "-A"); g("commit", "-q", "-m", "c2"); const C2 = g("rev-parse", "--short=8", "HEAD").stdout.trim();
    const AGENT = String.raw`C:\Users\x\Temp\session\scratchpad\agent-lot`;
    const base = (extra = {}) => [
      `Lot « lot » de la campagne. Dépôt cible : ${DEPOT}.`,
      extra.dossier === null ? "Ton dossier de travail : le dossier courant." : `Dossier temporaire de l'agent : ${AGENT}`,
      extra.affectation ?? "",
      extra.depart === null ? "" : `Arbre : ${DEPOT}, branche camp-lot, départ ${extra.depart ?? C2}.`,
      extra.commit ?? "",
    ].filter(Boolean).join("\n") + "\n";
    // D-308 (b) du 20/12/2026 : `--preparer consigne` est retiré ; le contrôle des rubriques reste, parce que le hook de lancement (`oracles/hook-flotte.mjs`) le lit. La recette le joue donc sur
    // `rubriquesDeConsigne` et `depotDeConsigne` directement : même texte de consigne, même dépôt désigné, même refus (code 1 quand une rubrique manque).
    const jouer = (nom, texte, ctx = {}) => {
      const depot = depotDeConsigne(texte, ctx.cwd ?? PROJET, { racine: ctx.racineParc ?? null });
      const m = rubriquesDeConsigne(texte, { depot });
      return { r: { code: m.manquantes.length ? 1 : 0, sortie: [...m.manquantes.map((x) => `- ${x.id} : ${x.constat}. Remède : ${x.remede}.`), ...m.notes].join("\n"), rubriques: m } };
    };
    const refuse = (nom, texte, id, motif) => {
      const { r } = jouer(nom, texte);
      egal(r.code, 1, `exit (${nom})`);
      if (!r.sortie.includes(id) || !motif.test(r.sortie)) throw new Error(`le refus ne nomme pas « ${id} » ou son constat : ${r.sortie.slice(0, 400)}`);
    };
    check("vert (TF-2663) — une consigne qui porte les quatre rubriques (dossier agent-, départ qui est un commit du dépôt) passe, sans raison d'affectation exigée hors constructeur", () => {
      const { r } = jouer("conforme", base());
      egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    });
    check("rouge (TF-2663) — sans dossier temporaire : refusée, la rubrique et son remède nommés, rien n'est préparé", () => refuse("sans-dossier", base({ dossier: null }), "dossier-temporaire", /agent-/));
    check("rouge (TF-2663) — constructeur nommé sans raison d'affectation : refusée ; avec la raison (complexité manifeste), elle passe", () => {
      refuse("sans-raison", base({ affectation: "Agent : constructeur, modèle Opus." }), "raison-affectation", /Opus/);
      const { r } = jouer("avec-raison", base({ affectation: "Agent : constructeur (Opus), raison de l'affectation : complexité manifeste, code neuf d'ampleur." }));
      egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    });
    check("rouge (TF-2663) — sans version de départ : refusée", () => refuse("sans-depart", base({ depart: null }), "version-depart", /départ/));
    check("rouge (TF-2663) — la version de départ PRÉCÈDE le commit qui la porte (le cas du retour) : refusée, les deux commits nommés ; le remède (partir du commit porteur) passe", () => {
      const texte = base({ depart: C1, commit: `Le commit qui porte la décision : ${C2}.` });
      refuse("depart-precede", texte, "commit-porteur", new RegExp(`${C1}.*${C2}|${C2}.*${C1}`));
      const { r } = jouer("depart-corrige", base({ depart: C2, commit: `Le commit qui porte la décision : ${C2}.` }));
      egal(r.code, 0, `le remède proposé ne passe pas : ${r.sortie.slice(0, 300)}`);
    });
    check("rouge (TF-2663) — un départ qui n'est pas un commit du dépôt désigné par « Arbre : » est refusé", () => refuse("depart-inconnu", base({ depart: "deadbee1" }), "version-depart", /n'est pas un commit/));
    // TF-3111 (07/12/2026, Produit-82, RT-158) : la consigne d'un agent qui vise un AUTRE dépôt que celui de la session le désigne par son NOM, et son départ est un commit de CE dépôt.
    // La session (cwd) est un dépôt git qui ignore ce commit ; le dépôt cible, `depot-rubriques`, est un frère sous la racine du parc (`racineParc`).
    {
      const AUTRE = join(T, "depot-session"); mkdirSync(AUTRE, { recursive: true });
      const ga = (...a) => spawnSync("git", ["-C", AUTRE, "-c", "user.email=t@t", "-c", "user.name=t", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8" });
      ga("init", "-q", "-b", "main"); writeFileSync(join(AUTRE, "z.txt"), "z\n"); ga("add", "-A"); ga("commit", "-q", "-m", "z1");
      const nomme = (cible, depart = C2) => [`Lot « lot » de la campagne. Dépôt cible : ${cible}.`, `Dossier temporaire de l'agent : ${AGENT}`, `Départ ${depart}, le commit qui porte la décision : ${depart}.`].join("\n") + "\n";
      const jouerAutre = (nom, texte) => jouer(nom, texte, { cwd: AUTRE, racineParc: T }).r;
      check("rouge (TF-3111) — le départ est un commit du dépôt cible NOMMÉ (« Dépôt cible : depot-rubriques »), pas de celui de la session : la consigne passe", () => {
        const r = jouerAutre("depot-nomme", nomme("depot-rubriques"));
        egal(r.code, 0, `le départ du dépôt cible nommé est cherché dans le dépôt de la session : ${r.sortie.slice(0, 400)}`);
      });
      check("vert (TF-3111) — la forme « <racine>\\depot-rubriques » désigne le même dépôt cible", () => {
        const r = jouerAutre("depot-racine", nomme("<racine>\\depot-rubriques"));
        egal(r.code, 0, `la forme <racine>\\nom n'est pas lue : ${r.sortie.slice(0, 400)}`);
      });
      check("vert (TF-3111) — un départ qui n'est pas un commit du dépôt cible nommé reste refusé", () => {
        const r = jouerAutre("depot-nomme-inconnu", nomme("depot-rubriques", "deadbee1"));
        egal(r.code, 1, "exit");
        if (!/version-depart/.test(r.sortie) || !/depot-rubriques/.test(r.sortie)) throw new Error(`le refus ne vise pas le dépôt cible nommé : ${r.sortie.slice(0, 400)}`);
      });
      check("vert (TF-3111) — un nom qui n'est pas un dépôt du parc laisse la recherche au dépôt de la session (comme avant) : le départ du dépôt cible y est refusé", () => {
        const r = jouerAutre("depot-absent", nomme("absent-du-parc"));
        egal(r.code, 1, "exit");
        if (!/version-depart/.test(r.sortie)) throw new Error(`le refus attendu manque : ${r.sortie.slice(0, 300)}`);
      });
    }
    // TF-2991 (01/12/2026, Produit-82, RT-95) : une consigne qui demande la recette d'un produit dit si elle appelle des fournisseurs payants et comment les masquer.
    check("rouge (TF-2991) — `make test` demandé sans rubrique des appels payants : refusée, la rubrique et son remède nommés ; avec la rubrique, elle passe", () => {
      refuse("payants-absents", base({ affectation: "Joue make test en série complète avant chaque commit." }), "appels-payants", /fournisseurs payants/);
      const { r } = jouer("payants-dits", base({ affectation: "Joue make test en série complète avant chaque commit. Appels payants : possibles, les clés fournisseurs sont retirées de l'environnement de la commande." }));
      egal(r.code, 0, `la rubrique écrite ne passe pas : ${r.sortie.slice(0, 300)}`);
      const { r: aucun } = jouer("payants-aucun", base({ affectation: "Lance pytest. Appels payants : aucun, la recette est simulée." }));
      egal(aucun.code, 0, `« aucun » ne passe pas : ${aucun.sortie.slice(0, 300)}`);
    });
    check("vert (TF-2991) — une consigne sans recette de produit n'a rien à dire des appels payants : la rubrique n'est pas exigée, et la note le dit", () => {
      const r = rubriquesDeConsigne(`Dossier : C:\\t\\agent-x\\ ; départ abcdef12 ; commit abcdef12.\nCorrige la liste.\n`, { depot: null });
      egal(r.manquantes.length, 0, "manquantes");
      if (!r.notes.some((n) => /appels payants non exigés/.test(n))) throw new Error(`la note est absente : ${JSON.stringify(r.notes)}`);
    });
    check("pur (TF-2991) — rubriquesDeConsigne : chaque commande de recette de produit exige la rubrique, le mot « payants » seul ne la remplit pas", () => {
      const tete = "Dossier : C:\\t\\agent-x\\ ; départ abcdef12 ; commit abcdef12.\n";
      for (const cmd of ["make test", "pytest -q", "npm test", "npm run test", "pnpm test", "vitest run", "jest", "npx playwright test", "go test ./...", "cargo test", "dotnet test"]) {
        const r = rubriquesDeConsigne(`${tete}Vérification : ${cmd}.\n`, { depot: null });
        if (!r.manquantes.some((m) => m.id === "appels-payants")) throw new Error(`« ${cmd} » n'exige pas la rubrique`);
      }
      const trop = rubriquesDeConsigne(`${tete}Vérification : make test. Pas de paiement sur ce lot, les payants sont à la charge de la session.\n`, { depot: null });
      if (!trop.manquantes.some((m) => m.id === "appels-payants")) throw new Error("une phrase qui ne dit aucun état des appels payants remplit la rubrique");
    });
    check("pur (TF-2663) — rubriquesDeConsigne : une consigne vide manque dossier et départ ; sans dépôt, la vérification dans git est dite non faite", () => {
      const r = rubriquesDeConsigne("Corrige les listes.\n");
      egal(r.manquantes.map((m) => m.id).sort().join(), "commit-porteur,dossier-temporaire,version-depart", "manquantes");
      const sans = rubriquesDeConsigne("Dossier : C:\\t\\agent-x\\ ; départ abcdef12.\n", { depot: null });
      egal(sans.manquantes.length, 0, "manquantes"); if (!sans.notes.some((n) => /non vérifiés dans git/.test(n))) throw new Error("la vérification manquante n'est pas dite");
    });
  }

  // ==== TF-3008 (RP-112 de Produit-82, 01/12/2026) : le gabarit d'une consigne d'agent, pré-rempli ====
  // Le fait : 2 consignes d'agents sans les rubriques de TF-2663 ni relecture d'intention jouée. Le gabarit remplit ce que la machine relève (arbre, dossier, départ, commit)
  // et marque le reste ; le contrôle des rubriques (que lit le hook de lancement) refuse un marqueur resté, puis accepte la consigne complétée.
  {
    const GAB = join(T, "gabarit-consigne.md");
    const jouerGabarit = (extra) => executer(["--gabarit-consigne", "--lot", "p9z", "--arbre", RACINE, "--sortie", GAB, ...extra], {}, new Date("2026-12-05T10:00:00Z"), CTX);
    const preparerConsigne = () => { const texte = readFileSync(GAB, "utf8"); const m = rubriquesDeConsigne(texte, { depot: depotDeConsigne(texte, RACINE) }); return { code: m.manquantes.length ? 1 : 0, sortie: m.manquantes.map((x) => `${x.id} : ${x.constat}`).join("\n") }; };
    check("rouge → vert (TF-3008) — le gabarit pré-remplit dossier, départ et commit ; le marqueur resté est REFUSÉ par le contrôle des rubriques que lit le hook de lancement ; la consigne complétée passe", () => {
      const g = jouerGabarit(["--modele", "opus"]);
      egal(g.code, 0, `exit : ${g.sortie.slice(0, 300)}`);
      const texte = readFileSync(GAB, "utf8");
      const depart = spawnSync("git", ["-C", RACINE, "log", "-1", "--format=%h"], { encoding: "utf8" }).stdout.trim();
      if (!texte.includes(`départ ${depart}`) || !/[\\/]agent-p9z\\/.test(texte) || !texte.includes(`Arbre : ${RACINE}`)) throw new Error(`rubriques non pré-remplies : ${texte.slice(0, 600)}`);
      if (!/Raison de l'affectation à Opus : <à écrire/.test(texte)) throw new Error("la raison de l'affectation à Opus n'est pas marquée à écrire");
      if (!/hook de lancement/.test(g.sortie) || /--preparer consigne --fichier/.test(g.sortie)) throw new Error("la sortie ne nomme pas le hook de lancement, ou renvoie à la commande retirée");
      const r = preparerConsigne();
      egal(r.code, 1, "un marqueur resté doit être refusé");
      if (!/gabarit-non-rempli/.test(r.sortie)) throw new Error(`le refus ne nomme pas « gabarit-non-rempli » : ${r.sortie.slice(0, 400)}`);
      writeFileSync(GAB, texte.replace(/<à écrire : complexité[^>]*>/, "complexité manifeste : 3 fichiers couplés et un oracle à fixture double").replace(/<à écrire : sujets[^>]*>/, "Corriger les trois sujets du lot, recette ciblée."));
      const ok = preparerConsigne();
      egal(ok.code, 0, `la consigne complétée doit passer : ${ok.sortie.slice(0, 500)}`);
    });
    check("vert (TF-3008) — sans --modele fort, aucune raison d'affectation n'est exigée ; --lot ou --arbre invalide rend 2 sans rien écrire ; --lot hors du mode gabarit rend 2", () => {
      const g = jouerGabarit([]);
      egal(g.code, 0, `exit : ${g.sortie.slice(0, 300)}`);
      if (/Raison de l'affectation/.test(readFileSync(GAB, "utf8"))) throw new Error("une raison d'affectation est marquée sans modèle fort");
      rmSync(GAB, { force: true });
      egal(executer(["--gabarit-consigne", "--lot", "a b", "--arbre", RACINE, "--sortie", GAB], {}, new Date(), CTX).code, 2, "lot invalide");
      egal(executer(["--gabarit-consigne", "--lot", "p9z", "--arbre", join(T, "inexistant"), "--sortie", GAB], {}, new Date(), CTX).code, 2, "arbre introuvable");
      egal(existsSync(GAB), false, "un refus a écrit le gabarit");
      egal(executer(["--lot", "p9z", "--releve"], {}, new Date(), CTX).code, 2, "--lot hors du mode gabarit");
    });
    // ISTO 3.2, ligne F3 (24/12/2026) : le squelette porte les rubriques « Usage » et « Ligne du fil », à recopier par la session. Elles se marquent entre CROCHETS, jamais entre chevrons :
    // le contrôle « gabarit-non-rempli » ne lit que `<à écrire … >`, et une rubrique vide ne refuse aucun lancement (seul l'avertissement du hook de lancement la dit).
    check("rouge → vert (double sens, ISTO 3.2 F3) — le gabarit porte « Usage » et « Ligne du fil » marquées « [à recopier … ] » ; laissées vides, elles ne sont PAS refusées par le contrôle des rubriques, alors que le marqueur « <à écrire … > » l'est toujours", () => {
      for (const modele of [["--modele", "opus"], []]) {
        const g = jouerGabarit(modele);
        egal(g.code, 0, `exit : ${g.sortie.slice(0, 300)}`);
        const texte = readFileSync(GAB, "utf8");
        if (!/^\*\*Usage\*\*[^\n]*\[à recopier[^\]\n]*\]/m.test(texte)) throw new Error(`la rubrique Usage manque ou n'est pas à recopier : ${texte.slice(-700)}`);
        if (!/^\*\*Ligne du fil\*\*[^\n]*\[à recopier[^\]\n]*\]/m.test(texte)) throw new Error(`la rubrique Ligne du fil manque ou n'est pas à recopier : ${texte.slice(-700)}`);
        // Le hook de lancement lit « lecture seule » dans un prompt comme une consigne de lecteur et n'avertit plus : le squelette ne porte jamais cette expression (vu à la première version du texte).
        if (/lecture\s+seule|aucune\s+[ée]criture|rel(?:ecteur|ecture)\s+aveugle/i.test(texte)) throw new Error("le squelette porte une expression de lecture seule : le hook de lancement ne jugerait plus l'usage et la ligne du fil de la consigne");
        const chevrons = texte.match(/<à (?:écrire|remplir)\b[^>\n]*>/gi) || [];
        egal(chevrons.length, modele.length ? 2 : 1, `les 2 rubriques neuves ne doivent pas porter de marqueur de refus (chevrons trouvés : ${chevrons.join(" | ")})`);
      }
      jouerGabarit(["--modele", "opus"]);
      const texte = readFileSync(GAB, "utf8");
      writeFileSync(GAB, texte.replace(/<à écrire : complexité[^>]*>/, "complexité manifeste : 3 fichiers couplés").replace(/<à écrire : sujets[^>]*>/, "Corriger les trois sujets du lot."));
      const ok = preparerConsigne();
      egal(ok.code, 0, `les 2 rubriques laissées vides font refuser la consigne : ${ok.sortie.slice(0, 400)}`);
      if (!/\[à recopier/.test(readFileSync(GAB, "utf8"))) throw new Error("le cas ne laisse plus les rubriques vides : il ne prouve rien");
      writeFileSync(GAB, readFileSync(GAB, "utf8") + "\n<à écrire : un marqueur resté>\n");
      egal(preparerConsigne().code, 1, "un marqueur « <à écrire … > » resté n'est plus refusé");
    });
  }
  check("borne — le registre du pilot n'a pas été touché par la recette", () => {
    const pilote = join(RACINE, "todo", "relectures-intention.jsonl");
    // Les sessions des lignes que la recette écrit : « sess-… » (--session) et « recente », tirée de sa transcription synthétique ; un registre réel n'en porte aucune.
    // (Avant le 24/12/2026, la marque était RI-20261018-01 et 02 de la session sess-1, qu'écrivaient les relectures à verdict de la recette, retirées.)
    if (existsSync(pilote) && /"session":"(?:sess-[\w-]+|recente)"/.test(readFileSync(pilote, "utf8"))) throw new Error("la recette a écrit au registre du pilot");
  });
} finally {
  rmSync(T, { recursive: true, force: true });
}
console.log(`\nrelecture-intention : ${pass} PASS, ${fail} FAIL — recette à double sens (cas rouges et verts)`);
process.exit(fail ? 1 : 0);

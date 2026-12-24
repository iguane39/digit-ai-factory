#!/usr/bin/env node
/**
 * relecture-intention.test.mjs — la relecture d'intention, dans les deux sens (D-23 (a), 18/10/2026).
 * Transcriptions SYNTHÉTIQUES en dossier temporaire ; aucune écriture dans le dépôt.
 *   VERT  : les messages humains sortent mot pour mot et dans l'ordre ; les fichiers écrits depuis le dernier message humain
 *           (Write, Edit, NotebookEdit) sont cités avec leur contenu ; la décision à laquelle répond « 23a + b » est retrouvée ;
 *           la consigne stricte est celle de la mesure du 18/10 ; la transcription la plus récente du projet courant est
 *           choisie ; le registre reçoit une ligne par relecture et par confirmation ; le relevé compte par type et par point ;
 *   ROUGE : un résultat d'outil, un retour de hook, un message système, de pair, de notification, du SDK ou le résumé d'une
 *           compaction n'est PAS un message humain ; une écriture antérieure au dernier message humain n'est pas citée ; un
 *           `.env` n'est jamais cité ; une borne est DITE ; un verdict inexploitable, un point ou un type inconnu, un
 *           identifiant inconnu, une confirmation sans alerte et une option inconnue rendent 2 sans rien écrire.
 *   FICHE (D-219 (e) du 15/11/2026, TF-2563) : au point « reception », `--agent` inscrit l'identifiant à la relecture et son verdict sur la
 *           fiche d'exécution de l'agent, sans la réécrire ; la même relecture consignée deux fois ne note rien de plus ; `--agent` hors du
 *           point reception ou mal formé rend 2 sans rien écrire ; un agent sans fiche laisse la relecture consignée, et la sortie le dit.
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
import { executer, STRICTE, FORME_JSON, FORME_JSON_V1, CONSIGNE_V2, AJOUT_REGLES, AJOUT_NATURE, AJOUT_RECOMMANDATION, consigneRelecteur, rubriquesDeConsigne, depotDeConsigne, POINTS, RETIRES, MAX_PASSES, TYPES, texteHumain, lireVerdict, etatChaine, releverRegistre, numerosDeDecision, problemesReferentiel, verifierSources, reglesDesTypes, relusALaReception, sectionsDeConclusion, jugerForme, ecrituresParCommande, lireResultatLecteur, lireQuestions, reconnaitreEtude, lireDemande, consigneLecteur, lireFil } from "./relecture-intention.mjs";
import * as RI from "./relecture-intention.mjs";
import { SCHEMA } from "../oracles/lib-fiches-agents.mjs";
import { SCHEMA_VERDICT } from "./noter-fiche.mjs";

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

// ---- la transcription synthétique -----------------------------------------------------------------------------------
const H1 = "Étudie « l'opportunité » d'un relecteur,\navec deux lignes et des accents : œ, é, à — mot pour mot.";
const H2 = "pour chaque liste, pas seulement les longues";
const H3 = "23a + b";
const humain = (texte, extra = {}) => JSON.stringify({ type: "user", origin: { kind: "human" }, timestamp: "2026-10-18T10:00:00Z", message: { role: "user", content: [{ type: "text", text: texte }] }, ...extra });
const assistant = (blocs, ts = "2026-10-18T10:00:05Z") => JSON.stringify({ type: "assistant", timestamp: ts, message: { id: `m${Math.random()}`, role: "assistant", content: blocs } });
const texte = (t) => ({ type: "text", text: t });
const outil = (name, input) => ({ type: "tool_use", id: `t${Math.random()}`, name, input });

const GROS = join(T, "gros.md"), PETIT = join(T, "petit.md"), NOTE = join(T, "nb.ipynb"), ENV = join(T, ".env"), ANCIEN = join(T, "ancien.md"), EDITE = join(T, "edite.mjs");
writeFileSync(GROS, "x".repeat(70000) + "FIN-DU-GROS");
writeFileSync(PETIT, "# Petit livrable\nLe contenu du petit livrable.\n");
writeFileSync(NOTE, "{\"cells\": []}");
writeFileSync(ENV, "CLE_SECRETE=ne-doit-jamais-etre-citee\n");
writeFileSync(ANCIEN, "ECRIT-AVANT-LE-DERNIER-MESSAGE-HUMAIN");
writeFileSync(EDITE, "export const x = 1; // édité\n");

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
const SORTIE = join(T, "sortie");
const REG = join(T, "registre.jsonl");

const fin = executer(["--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--sortie", SORTIE], {}, new Date("2026-10-18T12:00:00Z"), CTX);
const demande = existsSync(join(SORTIE, "demande.txt")) ? readFileSync(join(SORTIE, "demande.txt"), "utf8") : "";
const livrables = existsSync(join(SORTIE, "livrables.md")) ? readFileSync(join(SORTIE, "livrables.md"), "utf8") : "";

try {
  // ---- les messages humains ---------------------------------------------------------------------------------------
  check("vert — les messages humains sortent mot pour mot, dans l'ordre, numérotés", () => {
    egal(fin.code, 0, "exit");
    const i1 = demande.indexOf(`1. « ${H1} »`), i2 = demande.indexOf(`2. « ${H2} »`), i3 = demande.indexOf(`3. « ${H3} »`);
    if (i1 < 0 || i2 < 0 || i3 < 0 || !(i1 < i2 && i2 < i3)) throw new Error(demande.slice(0, 400));
  });
  for (const [marqueur, quoi] of [["RESULTAT-D-OUTIL", "un résultat d'outil"], ["RETOUR-DE-HOOK", "un retour de hook"], ["MESSAGE-SYSTEME", "un message système"], ["MESSAGE-DE-PAIR", "un message d'une autre session"],
    ["NOTIFICATION-A-NE", "une notification de tâche"], ["SDK-A-NE", "un message du SDK"], ["RESUME-DE-COMPACTION", "le résumé d'une compaction"]])
    check(`rouge — ${quoi} n'est pas un message humain`, () => {
      if (demande.includes(marqueur)) throw new Error(`« ${marqueur} » cité dans demande.txt`);
    });
  check("rouge — texteHumain refuse un résultat d'outil, un message méta, un message sans origine humaine ; accepte l'ancien format (turnOrigin human)", () => {
    egal(texteHumain({ type: "user", origin: { kind: "human" }, message: { content: [{ type: "tool_result", content: "x" }] } }), null, "résultat d'outil");
    egal(texteHumain({ type: "user", isMeta: true, origin: { kind: "human" }, message: { content: "x" } }), null, "méta");
    egal(texteHumain({ type: "user", message: { content: "x" } }), null, "sans origine");
    egal(texteHumain({ type: "user", turnOrigin: "human", message: { content: "ancien format" } }), "ancien format", "ancien format");
    egal(texteHumain({ type: "user", origin: { kind: "human" }, message: { content: [{ type: "text", text: "<ide_opened_file>un fichier</ide_opened_file>" }, { type: "text", text: "ma demande" }] } }), "ma demande", "balise IDE");
  });

  // ---- les décisions ----------------------------------------------------------------------------------------------
  check("vert — « 23a + b » : la décision D-23 telle qu'elle a été posée est retrouvée, pas la D-24 voisine", () => {
    if (!/D-23 \(posée avant le message 3\)/.test(demande)) throw new Error(demande.slice(demande.indexOf("Décisions"), demande.indexOf("Décisions") + 300));
    if (!demande.includes("Faut-il lancer un essai de 2 semaines ?") || !demande.includes("(a) Essai")) throw new Error("la décision posée n'est pas citée");
    if (demande.includes("hors sujet") || demande.includes("Une autre décision")) throw new Error("la décision D-24 voisine est citée");
  });

  // ---- les fichiers écrits ----------------------------------------------------------------------------------------
  check("vert — Write, Edit et NotebookEdit depuis le dernier message humain : chemins et contenus cités, une seule fois", () => {
    for (const [f, c] of [[PETIT, "Le contenu du petit livrable."], [EDITE, "// édité"], [NOTE, "\"cells\""]])
      if (!livrables.includes(f) || !livrables.includes(c)) throw new Error(`${f} ou son contenu absent`);
    egal(livrables.split(`— ${PETIT}`).length - 1, 1, "occurrences du chemin d'un fichier écrit deux fois");
    if (!/écrits ou modifiés par Write, Edit ou NotebookEdit depuis le dernier message humain : 5\./.test(livrables)) throw new Error("décompte des fichiers : " + livrables.slice(0, 200));
  });
  check("rouge — un fichier écrit AVANT le dernier message humain, et un fichier seulement lu, ne sont pas cités", () => {
    if (livrables.includes("ECRIT-AVANT") || livrables.includes(ANCIEN)) throw new Error("l'écriture antérieure est citée");
  });
  check("rouge — un `.env` écrit n'est jamais cité : son chemin oui, sa valeur non", () => {
    if (livrables.includes("ne-doit-jamais-etre-citee")) throw new Error("le contenu du .env transite");
    if (!/NON cité : un fichier `\.env` ne transite jamais/.test(livrables)) throw new Error("l'omission n'est pas dite");
  });
  check("borne — un fichier de 70 000 caractères est coupé, la borne et le total sont DITS ; un petit fichier n'est pas coupé", () => {
    if (!/COUPÉ : 60000 caractères cités sur 70011/.test(livrables)) throw new Error("borne non dite : " + (livrables.match(/COUPÉ[^\]]*/) || ["aucune"])[0]);
    if (livrables.includes("FIN-DU-GROS")) throw new Error("le fichier n'a pas été coupé");
    egal(livrables.split("COUPÉ").length - 1, 1, "bornes dites (le petit livrable ne doit pas porter de coupe)");
  });
  check("vert — la commande lancée pendant le tour est listée (pas celle d'un tour antérieur), et le dernier message du tour est cité", () => {
    if (!livrables.includes("node scripts/effet-du-dernier-tour.mjs")) throw new Error("commande du dernier tour absente");
    if (livrables.includes("exemple.mjs --effet")) throw new Error("la commande d'un tour antérieur est citée");
    if (!livrables.includes("Restitution finale du tour.")) throw new Error("dernier message absent");
  });
  check("borne — la demande trop longue omet le milieu et le DIT, le premier message et le dernier restent", () => {
    const longs = [humain("PREMIER-MESSAGE-DU-MANDAT"), ...Array.from({ length: 8 }, (_, i) => humain(`milieu-${i} ` + "y".repeat(7000))), humain("DERNIER-MESSAGE")];
    const f = join(T, "long.jsonl"); writeFileSync(f, longs.join("\n") + "\n");
    const d = join(T, "sortie-longue");
    executer(["--preparer", "fin-de-tour", "--transcript", f, "--sortie", d], {}, new Date(), CTX);
    const t = readFileSync(join(d, "demande.txt"), "utf8");
    if (!t.includes("PREMIER-MESSAGE-DU-MANDAT") || !t.includes("DERNIER-MESSAGE")) throw new Error("premier ou dernier message omis");
    if (!/message\(s\) humain\(s\) intermédiaire\(s\) OMIS sur 10 \(total \d+ caractères, borne 40000\)/.test(t)) throw new Error("omission non dite : " + t.slice(-300));
  });

  // ---- la consigne ------------------------------------------------------------------------------------------------
  check("vert — la consigne imprimée porte la consigne stricte de la mesure du 18/10, la forme JSON v2 et les deux fichiers", () => {
    const mesure = JSON.parse(readFileSync(join(RACINE, "output", "03-etudes", "20261018-mesure-relecteur-d-intention.json"), "utf8"));
    egal(STRICTE, mesure.consignes.stricte, "STRICTE ≠ consignes.stricte de la mesure");
    if (!fin.sortie.includes(STRICTE) || !fin.sortie.includes(FORME_JSON)) throw new Error("consigne stricte ou forme JSON absentes de la sortie");
    if (!fin.sortie.includes(CONSIGNE_V2)) throw new Error("la consigne version 2 n'est pas dans la sortie");
    if (!fin.sortie.includes(join(SORTIE, "demande.txt")) || !fin.sortie.includes(join(SORTIE, "livrables.md"))) throw new Error("chemins des deux fichiers absents");
    if (!/Lecture seule : tu lis EXACTEMENT deux fichiers/.test(fin.sortie)) throw new Error("lecture seule non dite");
  });
  check("rouge → vert (ISTO 3.2) — le référentiel (2.1.0) décrit le test du lecteur en 2 envois, l'outil, le registre et ses 3 comptes, renvoie à INTENTION.md section 4 (texte 3.2.0) et à ISTO-OUTILLAGE.md, et dit ce qui est retiré (D-308 (b))", () => {
    const ref = readFileSync(join(RACINE, "references", "RELECTURE-INTENTION.md"), "utf8");
    for (const m of ["version 2.1.0", "24/12/2026", "D-321 (a)", "version 2.0.1", "22/12/2026", "ce qui dessert le message", "20/12/2026", "D-308 (b)", "references\\INTENTION.md", "section 4", "3.2.0", "ISTO-OUTILLAGE.md", "2 envois", "--preparer lecteur", "--courant",
      "--preparer fil", "--capture", "scripts\\capture.mjs --lire", "--demande", "--livrable", "--questions", "--consigner", "--point lecteur", "--point fil", "--test", "--rejeu", "rejeu à écart connu", "`rejeu: true`", "--resultat",
      "réussi après N correction(s)", "todo\\relectures-intention.jsonl", "`resultat`", "`corrections`", "`test`", "`promesses_non_tenues`", "`orphelins`", "`liens_qui_ne_tiennent_pas`", "`detail_fil`", "au même agent", "partent avec leur référentiel de règles", "Sans `--type`, les règles de `tous`",
      "Ce qui est retiré", "`--preparer consigne`", "--actualiser", "--boucle", "règles de cas", "oracles\\hook-flotte.mjs", "--gabarit-consigne", "le Trio", "`relecteur`"])
      if (!ref.includes(m)) throw new Error(`référentiel sans « ${m} »`);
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
  check("rouge (D-308 (b)) — `--consigner --point consigne` n'est plus écrit (2, le motif dit que les lignes anciennes restent lues) ; les points qui restent sont fin-de-tour, reception, coherence et lecteur, et le point fil s'y ajoute (ISTO 3.2, la passe 2 du test du lecteur)", () => {
    const reg = join(T, "registre-point-retire.jsonl");
    const r = executer(["--consigner", join(T, "verdict-retire.json"), "--point", "consigne", "--type", "code", "--registre", reg], {}, new Date(), CTX);
    egal(r.code, 2, "exit"); if (!/retiré par D-308 \(b\)/.test(r.sortie) || !/lignes anciennes restent lues/.test(r.sortie)) throw new Error(r.sortie);
    egal(existsSync(reg), false, "registre créé par un refus");
    egal(POINTS.join(), "fin-de-tour,reception,coherence,lecteur,fil", "points");
  });

  // ---- la transcription par défaut --------------------------------------------------------------------------------
  const profil = join(T, "profil");
  const dossierProjet = join(profil, "projects", slug), autre = join(profil, "projects", "autre-projet");
  mkdirSync(dossierProjet, { recursive: true }); mkdirSync(autre, { recursive: true });
  const ecrire = (f, mot, date) => { writeFileSync(f, humain(mot) + "\n"); utimesSync(f, date, date); };
  ecrire(join(dossierProjet, "vieille.jsonl"), "MESSAGE-DE-LA-VIEILLE", new Date("2026-10-10T10:00:00Z"));
  ecrire(join(dossierProjet, "recente.jsonl"), "MESSAGE-DE-LA-RECENTE", new Date("2026-10-17T10:00:00Z"));
  ecrire(join(autre, "plus-recente-mais-ailleurs.jsonl"), "MESSAGE-D-UN-AUTRE-PROJET", new Date("2026-10-18T10:00:00Z"));
  check("vert — par défaut, la transcription la plus récente du projet courant (pas celle d'un autre projet, pas une plus ancienne)", () => {
    const d = join(T, "sortie-defaut");
    const r = executer(["--preparer", "fin-de-tour", "--sortie", d], { CLAUDE_CONFIG_DIR: profil }, new Date(), CTX);
    egal(r.code, 0, "exit");
    const t = readFileSync(join(d, "demande.txt"), "utf8");
    if (!t.includes("MESSAGE-DE-LA-RECENTE")) throw new Error("la transcription récente du projet n'est pas lue");
    if (t.includes("MESSAGE-DE-LA-VIEILLE") || t.includes("MESSAGE-D-UN-AUTRE-PROJET")) throw new Error("une transcription d'un autre fichier ou projet est lue");
  });
  check("rouge — sans transcription pour le projet courant : 2, et rien n'est inventé", () => {
    const r = executer(["--preparer", "fin-de-tour"], { CLAUDE_CONFIG_DIR: profil }, new Date(), { cwd: join(T, "projet-sans-transcription"), maison: MAISON });
    egal(r.code, 2, "exit");
    if (!/aucune transcription trouvée/.test(r.sortie)) throw new Error(r.sortie);
  });

  // ---- le registre ------------------------------------------------------------------------------------------------
  const verdict = (o) => { const f = join(T, `verdict-${Math.random().toString(36).slice(2)}.json`); writeFileSync(f, typeof o === "string" ? o : JSON.stringify(o)); return f; };
  const consigner = (v, point, type, extra = []) => executer(["--consigner", v, "--point", point, "--type", type, "--registre", REG, "--session", "sess-1", ...extra], {}, new Date("2026-10-18T12:00:00Z"), CTX);
  const lignesReg = () => (existsSync(REG) ? readFileSync(REG, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
  check("vert — --consigner : une ligne horodatée (verdict, gravité, écarts, projet, session) ; la dérive majeure est une alerte", () => {
    const r1 = consigner(verdict({ verdict: "sert", gravite: "mineure", ecarts: [], confiance: "elevee" }), "fin-de-tour", "etude");
    const r2 = consigner(verdict({ verdict: "derive", gravite: "majeure", ecarts: [{ la_demande_dit: "a", le_livrable_fait: "b", pourquoi: "c" }], confiance: "moyenne" }), "coherence", "code");
    egal(r1.code + r2.code, 0, "exits");
    const l = lignesReg();
    egal(l.length, 2, "lignes");
    egal(l[0].id, "RI-20261018-01", "id 1"); egal(l[1].id, "RI-20261018-02", "id 2");
    egal(l[0].ts, "2026-10-18T12:00:00.000Z", "ts"); egal(l[0].projet, "monprojet", "projet"); egal(l[0].session, "sess-1", "session");
    egal(l[0].alerte, false, "sert sans alerte"); egal(l[1].alerte, true, "dérive majeure = alerte"); egal(l[1].ecarts, 1, "nombre d'écarts");
    if (!/ALERTE/.test(r2.sortie) || /ALERTE/.test(r1.sortie)) throw new Error("l'alerte n'est dite que pour la dérive majeure");
  });
  check("vert — un JSON entouré de texte est lu ; « dérive » accentué vaut « derive »", () => {
    const avant = lignesReg().length;
    const r = consigner(verdict("Voici mon verdict :\n```json\n{\"verdict\": \"dérive\", \"gravite\": \"bloquante\", \"ecarts\": [{\"pourquoi\": \"x\"}], \"confiance\": \"faible\"}\n```"), "fin-de-tour", "lot");
    egal(r.code, 0, "exit");
    egal(lignesReg().length, avant + 1, "ligne ajoutée");
    egal(lignesReg().pop().verdict, "derive", "verdict normalisé");
  });
  check("rouge — verdict inexploitable, point ou type inconnu, fichier absent : 2 et le registre ne bouge pas", () => {
    const avant = readFileSync(REG, "utf8");
    for (const [v, p, t, quoi] of [[verdict("pas du json"), "fin-de-tour", "etude", "pas de JSON"], [verdict({ verdict: "peut-être", gravite: "mineure" }), "fin-de-tour", "etude", "verdict inconnu"],
      [verdict({ verdict: "sert", gravite: "énorme" }), "fin-de-tour", "etude", "gravité inconnue"], [verdict({ verdict: "sert", gravite: "aucune" }), "milieu", "etude", "point inconnu"],
      [verdict({ verdict: "sert", gravite: "aucune" }), "fin-de-tour", "poème", "type inconnu"], [join(T, "absent.json"), "fin-de-tour", "etude", "fichier absent"]])
      egal(consigner(v, p, t).code, 2, quoi);
    egal(readFileSync(REG, "utf8"), avant, "registre modifié par un refus");
  });
  // ---- TF-2146 : le journal public ne reçoit ni le nom réel du dossier ni les noms cités ----------------------------------------
  const PRODUIT_REEL = join(T, "AtelierZetaPrive");
  mkdirSync(PRODUIT_REEL, { recursive: true });
  const dirCite = { cwd: PRODUIT_REEL, maison: MAISON };
  const REGP = join(T, "registre-pseudonymes.jsonl");
  const ecartsNommes = [{ la_demande_dit: "Livre le rapport de Zorglub pour AtelierZetaPrive", le_livrable_fait: "Le rapport de Mon Produit Fictif est vide", pourquoi: "Zorglub n'est pas cité dans la section 2 de atelier zeta prive", nature: "hors_demande" }];
  check("rouge → vert — TF-2146 : --consigner pseudonyme le champ projet et les demandes citées (client, produit, graphie espacée) avant d'écrire le journal public", () => {
    const r = executer(["--consigner", verdict({ verdict: "derive", gravite: "majeure", ecarts: ecartsNommes, confiance: "moyenne" }), "--point", "fin-de-tour", "--type", "etude", "--registre", REGP, "--session", "sess-p"], {}, new Date("2026-10-18T12:00:00Z"), dirCite);
    egal(r.code, 0, "exit");
    const brut = readFileSync(REGP, "utf8");
    for (const nom of ["AtelierZetaPrive", "Zorglub", "Mon Produit Fictif", "atelier zeta prive"]) if (brut.toLowerCase().includes(nom.toLowerCase())) throw new Error(`« ${nom} » écrit tel quel dans le journal : ${brut.slice(0, 300)}`);
    const l = JSON.parse(brut.trim().split("\n").pop());
    egal(l.projet, "Produit-90", "projet pseudonymisé");
    const e = l.detail_ecarts[0];
    egal(e.la_demande_dit, "Livre le rapport de Client-A pour Produit-90", "la_demande_dit");
    egal(e.le_livrable_fait, "Le rapport de Produit-91 est vide", "le_livrable_fait");
    egal(e.pourquoi, "Client-A n'est pas cité dans la section 2 de Produit-90", "pourquoi");
    egal(l.ecarts, 1, "le nombre d'écarts est inchangé"); egal(l.natures.hors_demande, 1, "la nature est inchangée"); egal(l.alerte, true, "l'alerte est inchangée");
  });
  check("vert — TF-2146 : un nom sans rien à cacher traverse tel quel (projet « monprojet », texte ordinaire) ; les relevés lisent le texte pseudonymisé", () => {
    const r = executer(["--consigner", verdict({ verdict: "derive", gravite: "majeure", ecarts: [{ la_demande_dit: "pour chaque liste", le_livrable_fait: "dès 8 lignes", pourquoi: "seuil ajouté", nature: "hors_demande" }], confiance: "elevee" }), "--point", "coherence", "--type", "code", "--registre", REGP, "--session", "sess-p"], {}, new Date("2026-10-18T12:05:00Z"), CTX);
    egal(r.code, 0, "exit");
    const l = JSON.parse(readFileSync(REGP, "utf8").trim().split("\n").pop());
    egal(l.projet, "monprojet", "projet ordinaire"); egal(l.detail_ecarts[0].la_demande_dit, "pour chaque liste", "citation ordinaire");
    const lu = executer(["--releve", "--json", "--registre", REGP], {}, new Date(), CTX);
    egal(lu.code, 0, "exit --releve");
    if (/AtelierZetaPrive|Zorglub|Mon Produit Fictif/i.test(JSON.stringify(lu))) throw new Error("--releve relit un nom réel");
  });
  check("rouge — TF-2146 : tables de pseudonymes introuvables → 2, le refus le dit, et RIEN n'est écrit au journal (un anonymiseur qui ne peut pas anonymiser arrête le convoi)", () => {
    const avant = readFileSync(REGP, "utf8");
    const noms = process.env.FORGE_NOMS_INTERDITS;
    process.env.FORGE_NOMS_INTERDITS = join(T, "tables-absentes", "noms.json");
    try {
      const r = executer(["--consigner", verdict({ verdict: "sert", gravite: "aucune", ecarts: [], confiance: "elevee" }), "--point", "fin-de-tour", "--type", "etude", "--registre", REGP], {}, new Date("2026-10-18T12:10:00Z"), dirCite);
      egal(r.code, 2, "exit");
      if (!/pseudonym|table/i.test(r.sortie) || !/rien n'est consigné/i.test(r.sortie)) throw new Error(r.sortie);
    } finally { process.env.FORGE_NOMS_INTERDITS = noms; }
    egal(readFileSync(REGP, "utf8"), avant, "journal modifié malgré le refus");
  });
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
  check("vert — lireVerdict : une dérive mineure est consignée telle quelle, sans alerte", () => {
    const v = lireVerdict(JSON.stringify({ verdict: "derive", gravite: "mineure", ecarts: [] }));
    egal(v.ok, true, "ok"); egal(v.verdict.verdict, "derive", "verdict");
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
  // ==== D-26 (a) du 18/10/2026 : la consigne du relecteur en version 2, la nature de chaque écart, la boucle de correction ====
  check("vert — la consigne version 2 : la stricte v1 mot pour mot en tête, puis les 3 ajouts qui restent (règles applicables, nature, recommandation) ; le contenu visible ajouté, le livrable corrigé et la suite de formation n'y sont plus (D-308 (b))", () => {
    if (!CONSIGNE_V2.startsWith(STRICTE)) throw new Error("la consigne v2 ne commence pas par la stricte v1 mot pour mot");
    for (const [ajout, quoi] of [[AJOUT_REGLES, "règles applicables"], [AJOUT_NATURE, "nature des écarts"], [AJOUT_RECOMMANDATION, "recommandation de décision"]])
      if (!CONSIGNE_V2.includes(ajout) || !fin.sortie.includes(ajout)) throw new Error(`l'ajout « ${quoi} » manque à la consigne v2 ou à la sortie de --preparer`);
    if (!/hors_demande/.test(AJOUT_NATURE) || !/choix_humain/.test(AJOUT_NATURE)) throw new Error("les deux natures ne sont pas dites");
    for (const m of [/contenu visible ajouté/, /version corrigée/, /au moins 2 options/, /acquis du précédent/, /TF-3134|TF-3153/]) if (m.test(CONSIGNE_V2) || m.test(fin.sortie)) throw new Error(`la consigne du relecteur porte encore ${m} (règle de cas retirée par D-308 (b))`);
    egal(CONSIGNE_V2, `${STRICTE}. ${AJOUT_REGLES}. ${AJOUT_NATURE}. ${AJOUT_RECOMMANDATION}`, "CONSIGNE_V2 = la stricte, puis les 3 ajouts qui restent");
  });
  check("rouge — la stricte v1 reste celle de la mesure, sans aucun ajout (le test voit la différence) ; la forme JSON v2 porte la nature, la v1 non", () => {
    if (/contenu visible/.test(STRICTE)) throw new Error("la stricte v1 a changé : elle doit rester celle de la mesure");
    if (!/"nature": "hors_demande" \| "choix_humain"/.test(FORME_JSON) || /nature/.test(FORME_JSON_V1)) throw new Error("FORME_JSON / FORME_JSON_V1");
  });
  check("vert — lireVerdict v2 : la nature de chaque écart est lue et comptée ; une nature absente est « non_precisee » (verdict de la v1), jamais devinée", () => {
    const v = lireVerdict(JSON.stringify({ verdict: "derive", gravite: "majeure", ecarts: [{ la_demande_dit: "a", pourquoi: "b", nature: "hors_demande" }, { la_demande_dit: "c", nature: "Choix_Humain" }, { la_demande_dit: "d" }] }));
    egal(v.ok, true, "ok"); egal(JSON.stringify(v.verdict.natures), JSON.stringify({ hors_demande: 1, choix_humain: 1, non_precisee: 1 }), "natures");
    egal(v.verdict.detail_ecarts[2].nature, "non_precisee", "nature absente"); egal(v.verdict.ecarts, 3, "nombre d'écarts");
  });
  check("rouge — une nature hors vocabulaire est refusée : lireVerdict ok=false, --consigner rend 2 et le registre ne bouge pas", () => {
    const mauvais = { verdict: "derive", gravite: "majeure", ecarts: [{ la_demande_dit: "a", nature: "peut-être" }] };
    egal(lireVerdict(JSON.stringify(mauvais)).ok, false, "lireVerdict");
    const reg = join(T, "registre-nature.jsonl");
    const r = executer(["--consigner", verdict(mauvais), "--point", "fin-de-tour", "--type", "page", "--registre", reg], {}, new Date(), CTX);
    egal(r.code, 2, "exit"); if (!/nature « peut-être »/.test(r.sortie)) throw new Error(r.sortie);
    egal(existsSync(reg), false, "registre créé par un refus");
  });
  check("vert — --consigner accepte tous les types du mandat (dont presentation et exigences)", () => {
    for (const t of ["etude", "restitution", "code", "page", "lot", "consigne", "presentation", "exigences", "autre"]) if (!TYPES.includes(t)) throw new Error(`type « ${t} » refusé`);
  });

  // ==== D-308 (b) du 20/12/2026 : la boucle de correction à 2 passes n'est plus exigée ; les lignes anciennes (chaînes de D-26 (a)) restent lues ====
  const REGB = join(T, "boucle.jsonl");
  const ecart = (nature, n = 1) => ({ la_demande_dit: `la demande dit ${n}`, le_livrable_fait: `le livrable fait ${n}`, pourquoi: `pourquoi ${n}`, ...(nature ? { nature } : {}) });
  const V = (v, gravite, ecarts) => ({ verdict: v, gravite, ecarts, confiance: "elevee" });
  const consB = (reg, v, extra = [], type = "page", point = "fin-de-tour") => executer(["--consigner", verdict(v), "--point", point, "--type", type, "--registre", reg, "--session", "sess-b", ...extra], {}, new Date("2026-10-19T12:00:00Z"), CTX);
  const lireB = (reg) => (existsSync(reg) ? readFileSync(reg, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
  check("vert (D-308 (b)) — une alerte consignée aujourd'hui ne prescrit plus de passe : la sortie dit qu'une nouvelle relecture reste possible et n'est plus exigée, la ligne ne porte ni passe ni chaîne, l'alerte se confirme", () => {
    const A = consB(REGB, V("derive", "majeure", [ecart("hors_demande", 1), ecart("choix_humain", 2)]));
    egal(A.code, 0, "A");
    if (/passe de correction|passe 1 permise|2 passes au plus/.test(A.sortie)) throw new Error(`la sortie prescrit encore une passe : ${A.sortie}`);
    if (!/ALERTE/.test(A.sortie) || !/n'est plus exigée \(D-308 \(b\)\)/.test(A.sortie) || !/--confirmer RI-\d{8}-\d{2} <oui\|non>/.test(A.sortie)) throw new Error(A.sortie);
    const l = lireB(REGB).pop();
    egal(l.passe, 0, "passe"); egal(l.suite_de, null, "suite_de"); egal(l.chaine, l.id, "la chaîne est la relecture elle-même"); egal(l.alerte, true, "alerte");
    egal(executer(["--confirmer", l.id, "oui", "--registre", REGB], {}, new Date(), CTX).code, 0, "--confirmer");
  });
  check("vert (D-308 (b)) — une relecture après correction se consigne comme une relecture neuve, autant de fois que le porteur veut (aucune borne à 2 passes) ; chacune compte au relevé", () => {
    const reg = join(T, "sans-borne.jsonl");
    for (let i = 1; i <= 4; i++) egal(consB(reg, V("derive", "majeure", [ecart("hors_demande", i)])).code, 0, `relecture ${i}`);
    egal(consB(reg, V("sert", "aucune", [])).code, 0, "la relecture qui sert");
    egal(lireB(reg).filter((x) => x.ev === "relecture").length, 5, "relectures consignées");
    egal(executer(["--releve", "--json", "--registre", reg], {}, new Date(), CTX).releve.total.relectures, 5, "relevé");
  });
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
      "au plus 600 mots", "N'écris aucun fichier", `LIVRABLE : \`${LIVRABLE_L}\``, "au plus 5 vérifications"])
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
    if (!/^Version 3\.2\.0/m.test(doctrine)) throw new Error("l'en-tête d'INTENTION.md ne dit pas « Version 3.2.0 »");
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
  check("rouge — --consigner --point lecteur refuse (2, registre intact) : sans --resultat, un résultat inconnu, une réponse absente ou vide, sans --fichier ou avec un livrable absent, --resultat hors du point lecteur, --agent ; et --releve compte le test du lecteur à part", () => {
    const avant = readFileSync(REGL, "utf8");
    const vide = join(LECT, "reponse-vide.md"); writeFileSync(vide, " \n");
    for (const [extra, quoi, motif, rep] of [
      [["--type", "etude", "--fichier", LIVRABLE_L], "sans --resultat", /exige --resultat/], [["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "bof"], "résultat inconnu", /--resultat « bof »/],
      [["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi après 0 correction"], "0 correction", /--resultat/], [["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi"], "réponse absente", /réponse du lecteur illisible/, join(LECT, "absente.md")],
      [["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi"], "réponse vide", /est vide/, vide], [["--type", "etude", "--resultat", "réussi"], "sans --fichier", /exige --fichier <livrable testé>/],
      [["--type", "etude", "--fichier", join(LECT, "absent.md"), "--resultat", "réussi"], "livrable absent", /absent du disque/], [["--type", "poème", "--fichier", LIVRABLE_L, "--resultat", "réussi"], "type inconnu", /--type attend/],
      [["--type", "etude", "--fichier", LIVRABLE_L, "--resultat", "réussi", "--agent", "agent-x"], "--agent", /--agent ne vaut qu'au point reception/]]) {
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
    for (const m of ["> je voudrais savoir pourquoi 6 marchés et pas 7", `LIVRABLE : \`${LIVRABLE_L}\``, "> | F2 | justifier le 7e écarté | un tableau des volumes | MARQUEUR-DU-FIL-7Q |", "> Révision du 24/12/2026 10:20 : F2 ajoutée (ajout).",
      "Relève d'abord toi-même les éléments livrés", "au grain des opérations du fil : une section, un tableau, une décision, un écran, une fonction", "les fichiers modifiés",
      "**À la descente**", "des mots du demandeur aux pièces de la capture", "de l'usage, du critère de succès et de chaque question à leur ligne", "de chaque ligne à ses éléments livrés", "Pour un produit, la descente passe par les exigences et leurs essais",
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
    for (const m of ["> je voudrais savoir pourquoi 6 marchés et pas 7", "Accomplir l'usage avec le livrable seul", `LIVRABLE : \`${LIVRABLE_L}\``, "second envoi", "N'écris aucun fichier"])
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

  // ==== D-26 (a), premier ajout : les règles applicables au type de travail (loi n° 4 : une donnée volatile est une donnée) ====
  const REGLES_REEL = JSON.parse(readFileSync(join(RACINE, "references", "RELECTURE-INTENTION-REGLES.json"), "utf8"));
  const toutesLesRegles = Object.values(REGLES_REEL.types).flat();
  const regle = (id) => toutesLesRegles.find((r) => r.id === id);
  check("vert — le référentiel des règles est valide, daté, et couvre « tous » et chacun des 9 types du mandat", () => {
    const p = problemesReferentiel(REGLES_REEL);
    if (p.length) throw new Error(p.slice(0, 3).join(" ; "));
    for (const t of ["tous", ...TYPES]) if (!(REGLES_REEL.types[t] || []).length) throw new Error(`aucune règle pour le type « ${t} »`);
    if (!/consigne_relecteur/.test(JSON.stringify(Object.keys(REGLES_REEL))) || !/D-26 \(a\)/.test(REGLES_REEL.consigne_relecteur.v2) || !/2026-10-18/.test(REGLES_REEL.consigne_relecteur.v2)) throw new Error("la date et la décision de la consigne v2 ne sont pas dites");
    if (!/mot pour mot/.test(REGLES_REEL.consigne_relecteur.v1)) throw new Error("la v1 n'est pas gardée");
  });
  check("vert (D-308 (b)) — le référentiel des règles est en 2.0.0 du 2026-12-20 ; T1 (contenu visible ajouté) et A1 (test rétro de l'auteur) en sortent ; E3 et E4 sont ancrées dans INTENTION.md ; consigne_relecteur.v2 dit les retraits et nomme le test du lecteur ; CONSIGNE_V2 ne porte plus les règles de cas", () => {
    egal(REGLES_REEL.version, "2.1.0", "version"); egal(REGLES_REEL.date, "2026-12-22", "date"); // D-312 (a) : X1 demande la capture de l'usage
    if (!/D-308 \(b\)/.test(REGLES_REEL.decision)) throw new Error("la décision du référentiel ne cite pas D-308 (b)");
    if (regle("T1") || regle("A1")) throw new Error("T1 ou A1 subsiste dans le référentiel");
    for (const id of ["E3", "E4"]) if (regle(id).source.fichier !== "references/INTENTION.md") throw new Error(`${id} n'est plus sourcée dans INTENTION.md`);
    const v2 = REGLES_REEL.consigne_relecteur.v2;
    for (const m of [/D-308 \(b\)/, /contenu visible/, /TF-3134/, /TF-3153/, /--preparer lecteur/, /sortent de la consigne/]) if (!m.test(v2)) throw new Error(`consigne_relecteur.v2 ne dit pas ${m}`);
    for (const m of [/contenu visible ajouté/, /version corrigée/, /au moins 2 options/, /acquis du précédent/]) if (m.test(CONSIGNE_V2)) throw new Error(`CONSIGNE_V2 porte encore ${m}`);
  });
  check("vert — les dérives mesurées le 18/10 qui restent y sont : le composant de filtres du socle (page, TF-0765) et la cascade du produit (étude et exigences, TF-1678) ; le contenu visible ajouté (T1, TF-1391) est retiré par D-308 (b)", () => {
    for (const [id, motRegle, motFait] of [["P1", /table-filters/, /TF-0765/], ["E2", /cascade de ce produit/, /TF-1678/], ["X1", /cascade/, /TF-1678/]]) {
      const r = regle(id); if (!r) throw new Error(`règle ${id} absente`);
      if (!motRegle.test(r.regle) || !motFait.test(r.fait)) throw new Error(`règle ${id} : ${r.regle.slice(0, 80)} / ${r.fait.slice(0, 80)}`);
    }
    if (!REGLES_REEL.types.page.some((r) => r.id === "P1") || !REGLES_REEL.types.etude.some((r) => r.id === "E2") || !REGLES_REEL.types.exigences.some((r) => r.id === "X1")) throw new Error("une règle n'est pas rangée sous le bon type");
  });
  const sourcesReel = verifierSources(REGLES_REEL, RACINE);
  check(`vert — chaque source se rejoue sur le disque : fichier présent, ancre retrouvée (${sourcesReel.avertissements.length} ligne(s) décalée(s) ou source de forge sœur non rejouée${sourcesReel.avertissements.length ? " : " + sourcesReel.avertissements.slice(0, 2).join(" ; ") : ""})`, () => {
    if (sourcesReel.erreurs.length) throw new Error(sourcesReel.erreurs.slice(0, 3).join(" ; "));
  });
  check("rouge — un référentiel dont une règle n'a ni source ni fait, un identifiant en double, un type manquant ou une règle trop longue est refusé", () => {
    const copie = () => JSON.parse(JSON.stringify(REGLES_REEL));
    const sansSource = copie(); delete sansSource.types.page[0].source;
    if (!problemesReferentiel(sansSource).some((x) => /source incomplète/.test(x))) throw new Error("source absente acceptée");
    const sansFait = copie(); sansFait.types.page[0].fait = "";
    if (!problemesReferentiel(sansFait).some((x) => /le fait/.test(x))) throw new Error("fait absent accepté");
    const doublon = copie(); doublon.types.lot[0].id = doublon.types.page[0].id;
    if (!problemesReferentiel(doublon).some((x) => /déjà pris/.test(x))) throw new Error("doublon accepté");
    const sansType = copie(); delete sansType.types.presentation;
    if (!problemesReferentiel(sansType).some((x) => /presentation/.test(x))) throw new Error("type manquant accepté");
    const longue = copie(); longue.types.page[0].regle = "x".repeat(700);
    if (!problemesReferentiel(longue).some((x) => /borne 600/.test(x))) throw new Error("règle de 700 caractères acceptée");
    const sansLigne = copie(); sansLigne.types.page[0].source.ligne = 0;
    if (!problemesReferentiel(sansLigne).some((x) => /source incomplète/.test(x))) throw new Error("ligne 0 acceptée");
    if (problemesReferentiel(null).length === 0) throw new Error("null accepté");
  });
  check("rouge — verifierSources : une ancre disparue ou un fichier absent est une ERREUR ; une ligne décalée dont l'ancre est retrouvée n'est qu'un AVERTISSEMENT ; une forge sœur absente est dite", () => {
    const rac = join(T, "doctrine"); mkdirSync(rac, { recursive: true });
    writeFileSync(join(rac, "d.md"), "ligne un\nla règle qui compte\nligne trois\n");
    const ref = (source) => ({ types: { page: [{ id: "P9", regle: "x".repeat(30), source, fait: "y".repeat(30) }] } });
    const ok = verifierSources(ref({ fichier: "d.md", ligne: 2, ancre: "la règle qui compte" }), rac);
    egal(ok.erreurs.length + ok.avertissements.length, 0, "source juste");
    const decalee = verifierSources(ref({ fichier: "d.md", ligne: 1, ancre: "la règle qui compte" }), rac);
    egal(decalee.erreurs.length, 0, "ligne décalée : erreurs"); egal(decalee.avertissements.length, 1, "ligne décalée : avertissements");
    egal(verifierSources(ref({ fichier: "d.md", ligne: 2, ancre: "une règle qui a disparu" }), rac).erreurs.length, 1, "ancre disparue");
    egal(verifierSources(ref({ fichier: "absent.md", ligne: 1, ancre: "x" }), rac).erreurs.length, 1, "fichier absent");
    const soeur = verifierSources(ref({ fichier: "../forge-absente/SKILL.md", ligne: 1, ancre: "x" }), rac);
    egal(soeur.erreurs.length, 0, "forge sœur : erreurs"); egal(soeur.avertissements.length, 1, "forge sœur : avertissements");
  });
  const preparerType = (type, nom, extra = []) => {
    const d = join(T, `sortie-${nom}`);
    const r = executer(["--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--sortie", d, ...(type ? ["--type", type] : []), ...extra], {}, new Date("2026-10-18T12:00:00Z"), CTX);
    return { r, demande: existsSync(join(d, "demande.txt")) ? readFileSync(join(d, "demande.txt"), "utf8") : "" };
  };
  const TITRE_REGLES = "## Règles de la Factory applicables à ce type de travail";
  check("vert — --preparer --type page : les règles de « tous » et de « page » sont dans demande.txt, sous un titre qui les distingue de la demande humaine, APRÈS les messages humains", () => {
    const { r, demande: d } = preparerType("page", "page");
    egal(r.code, 0, "exit");
    const iTitre = d.indexOf(TITRE_REGLES);
    if (iTitre < 0 || !/ce n'est PAS la demande humaine/.test(d)) throw new Error("titre distinctif absent : " + d.slice(-300));
    if (d.indexOf(`3. « ${H3} »`) > iTitre || d.indexOf("Décisions auxquelles répondent") > iTitre) throw new Error("les règles précèdent la demande");
    const apres = d.slice(iTitre);
    for (const id of ["T2", "P1", "P4"]) if (!apres.includes(`[${id}]`)) throw new Error(`règle ${id} absente`);
    if (!apres.includes(regle("P1").regle) || !apres.includes(`${regle("P1").source.fichier}:${regle("P1").source.ligne}`) || !apres.includes("TF-0765")) throw new Error("règle, source ou fait de P1 absents");
    if (d.slice(0, iTitre).includes("table-filters")) throw new Error("une règle est citée dans la partie « demande humaine »");
    if (!/La DEMANDE se termine par un titre « Règles de la Factory applicables/.test(r.sortie) || !/règle\(s\) applicable\(s\) au type page/.test(r.sortie)) throw new Error(r.sortie.slice(0, 600));
  });
  // ISTO 3.2 (projet 20261223b, mise en œuvre, lot « Le test du lecteur ») : les 3 relectures à verdict partent avec leur référentiel de règles. Ce qui manquait : le référentiel ne se chargeait
  // que sur --type, et sans lui la consigne disait « Aucune règle applicable n'est fournie » ; les règles de « tous » (T2 à T4), qui valent pour chaque type, n'arrivaient jamais au relecteur.
  check("rouge → vert (ISTO 3.2) — les règles d'un autre type n'y sont pas ; sans --type, les 3 relectures à verdict partent quand même avec leur référentiel : les règles de « tous », sous leur titre, et la consigne le dit", () => {
    const e = preparerType("etude", "etude").demande;
    if (!e.includes("[E2]") || !e.includes("[T2]") || e.includes("[P1]") || e.includes("[X1]")) throw new Error("les règles ne suivent pas le type : " + e.slice(e.indexOf(TITRE_REGLES), e.indexOf(TITRE_REGLES) + 200));
    const s = preparerType(null, "sans-type");
    for (const id of REGLES_REEL.types.tous.map((x) => x.id)) if (!s.demande.includes(`[${id}]`)) throw new Error(`sans --type, la règle ${id} de « tous » manque à demande.txt`);
    if (!s.demande.includes(TITRE_REGLES) || s.demande.includes("[P1]") || s.demande.includes("[E2]")) throw new Error("sans --type : le titre des règles, et seulement celles de « tous » : " + s.demande.slice(-600));
    if (/Aucune règle applicable n'est fournie/.test(s.r.sortie) || !/La DEMANDE se termine par un titre « Règles de la Factory applicables/.test(s.r.sortie) || !/règle\(s\) applicable\(s\) à tous les types \(aucun --type/.test(s.r.sortie)) throw new Error(s.r.sortie.slice(0, 700));
    const dr = join(T, "sortie-reception-sans-type");
    const rec = executer(["--preparer", "reception", "--fichier", PETIT, "--transcript", TRANSCRIPT, "--sortie", dr], {}, new Date(), { ...CTX, jugerForme: () => ({ joue: true, verdict: "PASS", echecs: [], texte: "oracle-ecriture PASS" }) });
    egal(rec.code, 0, rec.sortie.slice(0, 300)); if (!readFileSync(join(dr, "demande.txt"), "utf8").includes("[T2]")) throw new Error("la relecture à la réception part sans son référentiel");
  });
  check("rouge → vert (ISTO 3.2) — sans --type, un référentiel des règles illisible n'arrête pas la relecture : elle part sans règles, la sortie l'AVERTIT et la consigne le dit ; avec --type, le refus d'avant reste (2)", () => {
    const d = join(T, "sortie-regles-illisibles");
    const r = executer(["--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--sortie", d, "--regles", join(T, "regles-absentes.json")], {}, new Date("2026-10-18T12:00:00Z"), CTX);
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    if (!/AVERTISSEMENT : référentiel des règles illisible/.test(r.sortie) || !/Aucune règle applicable n'est fournie/.test(r.sortie)) throw new Error(r.sortie.slice(0, 600));
    if (readFileSync(join(d, "demande.txt"), "utf8").includes(TITRE_REGLES)) throw new Error("des règles écrites alors que le référentiel est illisible");
  });
  check("vert — --type accepte plusieurs types séparés par une virgule ; une règle de « tous » n'y figure qu'une fois", () => {
    const d = preparerType("page,consigne", "deux").demande;
    for (const id of ["P1", "K1", "T2"]) if (!d.includes(`[${id}]`)) throw new Error(`règle ${id} absente`);
    egal(d.split("[T2]").length - 1, 1, "occurrences de T2");
    egal(reglesDesTypes(REGLES_REEL, ["page", "consigne"]).length, REGLES_REEL.types.tous.length + REGLES_REEL.types.page.length + REGLES_REEL.types.consigne.length, "règles réunies");
  });
  check("rouge — --type inconnu, référentiel absent ou invalide : 2, et rien n'est écrit", () => {
    const d = join(T, "sortie-refus-type");
    egal(executer(["--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--sortie", d, "--type", "poème"], {}, new Date(), CTX).code, 2, "type inconnu");
    egal(executer(["--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--sortie", d, "--type", "page,poème"], {}, new Date(), CTX).code, 2, "un type inconnu parmi deux");
    const absent = executer(["--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--sortie", d, "--type", "page", "--regles", join(T, "regles-absentes.json")], {}, new Date(), CTX);
    egal(absent.code, 2, "référentiel absent"); if (!/référentiel des règles illisible/.test(absent.sortie)) throw new Error(absent.sortie);
    const mauvais = join(T, "regles-invalides.json"); writeFileSync(mauvais, JSON.stringify({ schema: "pilot/relecture-intention-regles@1", version: "1.0.0", date: "2026-10-18", types: { tous: [] } }));
    const inval = executer(["--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--sortie", d, "--type", "page", "--regles", mauvais], {}, new Date(), CTX);
    egal(inval.code, 2, "référentiel invalide"); if (!/référentiel des règles invalide/.test(inval.sortie)) throw new Error(inval.sortie);
    egal(existsSync(d), false, "dossier de sortie créé par un refus");
  });

  // ==== D-26 (a), troisième ajout : le travail des sous-agents entre dans ce qui est relu ====
  const T0 = "2026-10-18T10:00:00Z";
  const date = (hhmm) => new Date(`2026-10-18T${hhmm}:00Z`);
  const mkRepo = (nom) => {
    const d = join(T, nom); mkdirSync(d, { recursive: true });
    const g = (args, quand) => spawnSync("git", ["-c", "core.longpaths=true", ...args], { cwd: d, encoding: "utf8", env: { ...process.env, ...(quand ? { GIT_AUTHOR_DATE: quand, GIT_COMMITTER_DATE: quand } : {}) } });
    g(["init", "-q"]); g(["config", "user.email", "t@t.t"]); g(["config", "user.name", "t"]); g(["config", "core.autocrlf", "false"]); g(["config", "commit.gpgsign", "false"]);
    return { d, g };
  };
  const ecrireA = (f, contenu, quand) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, contenu); utimesSync(f, quand, quand); };
  const { d: REPO, g: gitR } = mkRepo("depot-tour");
  for (const [f, c] of [["a.txt", "a1\n"], ["b.txt", "b1\n"], ["c.txt", "c1\n"], ["d.txt", "d1\n"], [".env", "SECRET=ancien\n"], ["derive.md.oracles.json", "{}\n"]]) ecrireA(join(REPO, f), c, date("08:00"));
  gitR(["add", "-A"]); gitR(["commit", "-q", "-m", "base"], "2026-10-18T09:00:00Z");
  ecrireA(join(REPO, "a.txt"), "a1\na2-MODIFIE-APRES-LE-MESSAGE\n", date("10:30"));
  ecrireA(join(REPO, "b.txt"), "b1\nb2-MODIFIE-AVANT-LE-MESSAGE\n", date("09:30"));
  ecrireA(join(REPO, "c.txt"), "c1\nc2-COMMITE-APRES-LE-MESSAGE\n", date("10:15"));
  gitR(["add", "c.txt"]); gitR(["commit", "-q", "-m", "c"], "2026-10-18T10:15:00Z");
  ecrireA(join(REPO, "d.txt"), "d1\nd2-MODIFIE-NON-COMMITE\n", date("10:35"));
  ecrireA(join(REPO, "n.txt"), "NEUF-CONTENU-DU-FICHIER-NEUF\n", date("10:40"));
  ecrireA(join(REPO, ".env"), "SECRET=valeur-a-ne-jamais-citer\n", date("10:20"));
  ecrireA(join(REPO, "derive.md.oracles.json"), "{\"x\":1}\n", date("10:20"));
  ecrireA(join(REPO, ".oracles", "output", "x.json"), "{}\n", date("10:20"));
  const SESSION2 = join(T, "transcripts2"); mkdirSync(SESSION2, { recursive: true });
  const TR2 = join(SESSION2, "session2.jsonl");
  const HORS = join(T, "hors-depot"); mkdirSync(HORS, { recursive: true });
  const S0 = join(HORS, "s0.md"), S1 = join(HORS, "s1.md");
  writeFileSync(S0, "CONTENU-S0-ECRIT-AVANT-LE-MESSAGE\n"); writeFileSync(S1, "CONTENU-SOUS-AGENT-S1\n");
  // TF-2103 : la session lance une commande de 10:10 à 10:45 (fenêtre) ; les fichiers du dépôt modifiés dans cet intervalle (c, d, n, .env, 10:15–10:40)
  // lui sont attribués comme écritures de programme, a.txt l'est comme Write (cheminsConnus). Sans cette fenêtre, ils seraient tenus pour une autre session.
  writeFileSync(TR2, [humain("Mets en place X.", { timestamp: T0 }), assistant([outil("Write", { file_path: join(REPO, "a.txt"), content: "x" })]),
    assistant([outil("Bash", { command: "node genere.mjs" })], "2026-10-18T10:10:00Z"), assistant([texte("Fini.")], "2026-10-18T10:45:00Z")].join("\n") + "\n");
  const SA = join(SESSION2, "session2", "subagents"); mkdirSync(SA, { recursive: true });
  const rec = (ts, blocs) => JSON.stringify({ type: "assistant", isSidechain: true, timestamp: ts, message: { role: "assistant", content: blocs } });
  writeFileSync(join(SA, "agent-aaa.jsonl"), [rec("2026-10-18T09:30:00Z", [outil("Write", { file_path: S0, content: "x" })]), rec("2026-10-18T10:20:00Z", [outil("Write", { file_path: S1, content: "x" })]),
    rec("2026-10-18T10:25:00Z", [outil("Edit", { file_path: join(REPO, "n.txt"), old_string: "a", new_string: "b" })]), rec("2026-10-18T10:26:00Z", [outil("Bash", { command: "git status" })])].join("\n") + "\n");
  writeFileSync(join(SA, "agent-aaa.meta.json"), JSON.stringify({ agentType: "campagne", description: "Mettre en place la boucle" }));
  const finDepot = executer(["--preparer", "fin-de-tour", "--transcript", TR2, "--sortie", join(T, "sortie-depot")], {}, new Date(), { cwd: REPO, maison: MAISON });
  const livDepot = existsSync(join(T, "sortie-depot", "livrables.md")) ? readFileSync(join(T, "sortie-depot", "livrables.md"), "utf8") : "";
  const sectionDepot = livDepot.slice(livDepot.indexOf("## Fichiers du dépôt modifiés"), livDepot.indexOf("## Écritures faites par les sous-agents"));
  check("vert — fin-de-tour cite les fichiers du dépôt modifiés depuis le dernier message humain : diff d'un fichier suivi, contenu d'un fichier neuf, fichier commité depuis le message", () => {
    egal(finDepot.code, 0, "exit");
    if (!livDepot.includes("a2-MODIFIE-APRES-LE-MESSAGE")) throw new Error("a.txt, écrit par Write, n'est cité nulle part");
    if (!/### d\.txt — modifié/.test(sectionDepot) || !sectionDepot.includes("+d2-MODIFIE-NON-COMMITE") || !/^-d1$|^ d1$/m.test(sectionDepot.slice(sectionDepot.indexOf("### d.txt")))) throw new Error("le diff du fichier suivi modifié n'est pas cité : " + sectionDepot.slice(sectionDepot.indexOf("### d.txt"), sectionDepot.indexOf("### d.txt") + 400));
    if (!/### c\.txt — modifié/.test(sectionDepot) || !sectionDepot.includes("+c2-COMMITE-APRES-LE-MESSAGE")) throw new Error("le fichier commité depuis le message n'est pas cité en diff : " + sectionDepot.slice(0, 800));
    if (!/### n\.txt — neuf \(non suivi\)/.test(sectionDepot) || !sectionDepot.includes("NEUF-CONTENU-DU-FICHIER-NEUF")) throw new Error("le fichier neuf n'est pas cité avec son contenu");
    if (!/dont 1 déjà cité\(s\) plus haut \(Write, Edit, NotebookEdit\)/.test(sectionDepot)) throw new Error("a.txt, déjà cité par Write, doit être dit déjà cité : " + sectionDepot.slice(0, 600));
    if (sectionDepot.includes("### a.txt")) throw new Error("a.txt est cité deux fois");
    if (!/dépôt : \d+ fichier\(s\) modifié\(s\)/.test(finDepot.sortie)) throw new Error(finDepot.sortie.slice(0, 400));
  });
  check("rouge — un fichier modifié sur le disque AVANT le message n'est pas cité (mais compté et dit) ; les dérivés des contrôles non plus (comptés) ; un .env : son chemin, jamais sa valeur", () => {
    if (livDepot.includes("b2-MODIFIE-AVANT-LE-MESSAGE") || /### b\.txt/.test(sectionDepot)) throw new Error("b.txt, modifié avant le message, est cité");
    if (!/1 fichier\(s\) changé\(s\) par rapport à ce commit mais modifié\(s\) sur le disque avant le message, non cité\(s\)/.test(sectionDepot)) throw new Error("l'antériorité n'est pas dite : " + sectionDepot.slice(0, 600));
    if (livDepot.includes("derive.md.oracles.json") && /###[^\n]*oracles/.test(sectionDepot)) throw new Error("un dérivé de contrôle est cité");
    if (!/2 dérivé\(s\) des contrôles non cité\(s\)/.test(sectionDepot)) throw new Error("les dérivés ne sont pas comptés : " + sectionDepot.slice(0, 600));
    if (livDepot.includes("valeur-a-ne-jamais-citer") || livDepot.includes("SECRET=ancien")) throw new Error("la valeur d'un .env transite");
    if (!/### \.env — modifié[\s\S]*?NON cité : un fichier `\.env` ne transite jamais/.test(sectionDepot)) throw new Error("le .env n'est pas cité par son chemin avec l'omission dite");
  });
  check("vert — les écritures des sous-agents depuis le message sont citées (agent, outil, chemin, contenu) ; celle d'avant le message non ; un fichier déjà cité plus haut est dit tel ; les commandes sont comptées", () => {
    const sa = livDepot.slice(livDepot.indexOf("## Écritures faites par les sous-agents"));
    if (!sa.includes(S1) || !sa.includes("CONTENU-SOUS-AGENT-S1") || !sa.includes("Mettre en place la boucle") || !/Write ×1/.test(sa)) throw new Error("l'écriture du sous-agent n'est pas citée : " + sa.slice(0, 700));
    if (sa.includes("CONTENU-S0-ECRIT-AVANT-LE-MESSAGE") || sa.includes(S0)) throw new Error("une écriture antérieure au message est citée");
    if (!new RegExp(`${join(REPO, "n.txt").replace(/[\\^$.*+?()[\]{}|]/g, "\\$&")} — Edit ×1.*contenu cité plus haut`).test(sa)) throw new Error("le fichier du dépôt écrit par le sous-agent doit être dit « cité plus haut » : " + sa.slice(0, 700));
    if (!/2 écriture\(s\) sur 2 fichier\(s\) par 1 sous-agent\(s\) actif\(s\) ; 1 commande\(s\) lancée\(s\) par eux, non listées/.test(sa)) throw new Error("les décomptes manquent : " + sa.slice(0, 500));
    if (!/sous-agents : 2 écriture\(s\) de 1 sous-agent\(s\)/.test(finDepot.sortie)) throw new Error(finDepot.sortie.slice(0, 500));
  });
  check("rouge — sans dossier de sous-agents ou hors dépôt git, la section le DIT au lieu de se taire", () => {
    if (!/Aucun dossier de sous-agents pour cette session/.test(livrables)) throw new Error("absence de sous-agents non dite");
    if (!/\[dépôt non relevé : .* n'est pas un dépôt git/.test(livrables)) throw new Error("projet hors git non dit : " + livrables.slice(livrables.indexOf("## Fichiers du dépôt"), livrables.indexOf("## Fichiers du dépôt") + 300));
    const sansTs = join(T, "sans-ts.jsonl"); writeFileSync(sansTs, JSON.stringify({ type: "user", origin: { kind: "human" }, message: { role: "user", content: "pas d'horodatage" } }) + "\n");
    const d = join(T, "sortie-sans-ts"); executer(["--preparer", "fin-de-tour", "--transcript", sansTs, "--sortie", d], {}, new Date(), { cwd: REPO, maison: MAISON });
    if (!/horodatage lisible/.test(readFileSync(join(d, "livrables.md"), "utf8"))) throw new Error("l'absence d'horodatage n'est pas dite");
  });
  check("borne — plus de 40 fichiers du dépôt : les premiers sont cités, les autres par leur seul chemin, la BORNE est dite", () => {
    const { d: R2, g: g2 } = mkRepo("depot-borne");
    g2(["commit", "-q", "--allow-empty", "-m", "base"], "2026-10-18T09:00:00Z");
    for (let i = 0; i < 45; i++) ecrireA(join(R2, `f${String(i).padStart(2, "0")}.txt`), `contenu ${i}\n`, date("10:30"));
    // TF-2103 : une commande (fenêtre 10:10–10:45) attribue au tour les 45 fichiers modifiés à 10:30.
    const tr = join(T, "borne-depot.jsonl"); writeFileSync(tr, [humain("Mets en place Y.", { timestamp: T0 }),
      assistant([outil("Bash", { command: "node genere.mjs" })], "2026-10-18T10:10:00Z"), assistant([texte("Fini.")], "2026-10-18T10:45:00Z")].join("\n") + "\n");
    const d = join(T, "sortie-borne-depot"); executer(["--preparer", "fin-de-tour", "--transcript", tr, "--sortie", d], {}, new Date(), { cwd: R2, maison: MAISON });
    const l = readFileSync(join(d, "livrables.md"), "utf8");
    if (!/\[BORNE : 5 fichier\(s\) du dépôt cité\(s\) par leur seul chemin, contenu omis \(borne 40 fichiers et 80000 caractères\)/.test(l)) throw new Error("borne non dite : " + (l.match(/\[BORNE[^\]]*/) || ["aucune"])[0].slice(0, 200));
    egal((l.match(/^### f\d\d\.txt/gm) || []).length, 40, "fichiers cités avec contenu");
    if (!/45 fichier\(s\) retenu\(s\)/.test(l)) throw new Error("total non dit");
  });

  // ==== TF-2103 (03/11/2026) : la relecture n'attribue au tour que les fichiers de la session courante ====
  check("vert/rouge — TF-2103 : un fichier modifié PENDANT une commande du tour est attribué ; un fichier écrit par une AUTRE session du même arbre, hors de toute fenêtre de commande, ne l'est pas (et l'exclusion est dite)", () => {
    const { d: R3, g: g3 } = mkRepo("depot-2103");
    ecrireA(join(R3, "notre.txt"), "base\n", date("08:00"));
    ecrireA(join(R3, "autre.txt"), "base\n", date("08:00"));
    g3(["add", "-A"]); g3(["commit", "-q", "-m", "base"], "2026-10-18T09:00:00Z");
    ecrireA(join(R3, "notre.txt"), "ecrit-par-notre-programme\n", date("10:30"));     // dans la fenêtre de commande 10:10–10:45
    ecrireA(join(R3, "autre.txt"), "ecrit-par-une-AUTRE-session\n", date("10:50"));   // après la dernière activité du tour : une autre session
    const tr = join(T, "tr-2103.jsonl");
    writeFileSync(tr, [humain("Mets à jour notre.txt.", { timestamp: T0 }),
      assistant([outil("Bash", { command: "node maj.mjs" })], "2026-10-18T10:10:00Z"),
      assistant([texte("Fait.")], "2026-10-18T10:45:00Z")].join("\n") + "\n");
    const d = join(T, "sortie-2103");
    executer(["--preparer", "fin-de-tour", "--transcript", tr, "--sortie", d], {}, new Date(), { cwd: R3, maison: MAISON });
    const l = readFileSync(join(d, "livrables.md"), "utf8");
    const sec = l.slice(l.indexOf("## Fichiers du dépôt"), l.indexOf("## Commits du dépôt relu"));
    if (!/### notre\.txt/.test(sec) || !sec.includes("ecrit-par-notre-programme")) throw new Error("le fichier modifié pendant une commande du tour n'est pas attribué : " + sec.slice(0, 600));
    if (/### autre\.txt/.test(sec) || sec.includes("ecrit-par-une-AUTRE-session")) throw new Error("un fichier écrit par une AUTRE session (hors fenêtre de commande) est attribué au tour : " + sec.slice(0, 600));
    if (!/1 fichier\(s\) modifié\(s\) hors d'une commande de cette session — écrit\(s\) par une AUTRE session du même arbre, non attribué\(s\) à ce tour \(TF-2103\)/.test(sec)) throw new Error("l'exclusion de l'autre session n'est pas DITE : " + sec.slice(0, 600));
  });

  // ==== D-26 (a), point 7 : la reconnaissance des réponses de décision dans --preparer ====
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
  const DEC = (n, sujet) => `> **D-${n} — ${sujet} ?**\n>\n> - **De quoi s'agit-il** : le sujet ${n}.\n\n| Option | Ce qui se passe |\n|---|---|\n| (a) Oui | A${n} |\n| (b) Non | B${n} |`;
  const transcriptDec = join(T, "decisions.jsonl");
  writeFileSync(transcriptDec, [
    humain("Étudie le relecteur d'intention."),
    assistant([texte(DEC(23, "Faut-il lancer l'essai") + "\n\n" + DEC(4, "Une très ancienne décision"))]),
    humain(H_C),
    assistant([texte("Exécuté." + "\n\n" + DEC(24, "Faut-il publier l'essai"))]),
    humain(H_A),
    assistant([texte(DEC(25, "Faut-il suspendre les relectures") + "\n\n" + DEC(26, "Faut-il une boucle de correction"))]),
    humain(H_B),
    assistant([texte("Exécuté.")]),
  ].join("\n") + "\n");
  const dec = (() => { const d = join(T, "sortie-decisions"); executer(["--preparer", "fin-de-tour", "--transcript", transcriptDec, "--sortie", d], {}, new Date(), CTX); return readFileSync(join(d, "demande.txt"), "utf8"); })();
  check("vert — « 24a + comment faire… », « 25 relever le seuil à 4 millions. 26 : a » et « 23a + b » retrouvent D-24, D-25, D-26 et D-23, chacune telle qu'elle a été posée, avant le bon message", () => {
    for (const [n, sujet, rang] of [[23, "Faut-il lancer l'essai", 2], [24, "Faut-il publier l'essai", 3], [25, "Faut-il suspendre les relectures", 4], [26, "Faut-il une boucle de correction", 4]])
      if (!new RegExp(`D-${n} \\(posée avant le message ${rang}\\)`).test(dec) || !dec.includes(`**D-${n} — ${sujet} ?**`) || !dec.includes(`| (a) Oui | A${n} |`)) throw new Error(`D-${n} non retrouvée telle que posée : ` + dec.slice(dec.indexOf("Décisions"), dec.indexOf("Décisions") + 400));
    egal((dec.match(/^D-\d+ \(posée avant le message/gm) || []).length, 4, "décisions retrouvées");
    if (!dec.includes(`2. « ${H_C} »`) || !dec.includes(`« ${H_A} »`) || !dec.includes(`« ${H_B} »`)) throw new Error("les messages humains ne sont plus cités mot pour mot");
  });
  check("rouge — « à 4 millions » ne désigne pas D-4 (posée plus haut) ; une décision jamais posée ne produit rien ; la D-25 voisine de la D-26 n'est pas mêlée à elle", () => {
    if (/D-4 \(posée/.test(dec) || dec.includes("Une très ancienne décision")) throw new Error("D-4 retrouvée à tort");
    const posee25 = dec.slice(dec.indexOf("D-25 (posée"), dec.indexOf("D-26 (posée"));
    if (posee25.includes("boucle de correction") || !posee25.includes("suspendre les relectures")) throw new Error("D-25 et D-26 mêlées : " + posee25.slice(0, 300));
    const tr = join(T, "decision-absente.jsonl"); writeFileSync(tr, [humain("Étudie X."), assistant([texte("Fait.")]), humain("24a")].join("\n") + "\n");
    const d = join(T, "sortie-decision-absente"); const r = executer(["--preparer", "fin-de-tour", "--transcript", tr, "--sortie", d], {}, new Date(), CTX);
    egal(r.code, 0, "exit"); if (/Décisions auxquelles répondent/.test(readFileSync(join(d, "demande.txt"), "utf8"))) throw new Error("une décision inventée");
  });
  check("vert — la ligne de commande : --preparer imprime la consigne (exit 0) ; --releve sur un registre absent rend 0", () => {
    const p = spawnSync(process.execPath, [join(ICI, "relecture-intention.mjs"), "--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--sortie", join(T, "sortie-cli")], { encoding: "utf8", cwd: PROJET });
    egal(p.status, 0, "exit --preparer"); if (!/CONSIGNE À PASSER À L'AGENT verificateur/.test(p.stdout)) throw new Error(p.stdout.slice(0, 300));
    const q = spawnSync(process.execPath, [join(ICI, "relecture-intention.mjs"), "--releve", "--registre", join(T, "rien.jsonl")], { encoding: "utf8", cwd: PROJET });
    egal(q.status, 0, "exit --releve");
    const r = spawnSync(process.execPath, [join(ICI, "relecture-intention.mjs"), "--inconnue"], { encoding: "utf8", cwd: PROJET });
    egal(r.status, 2, "exit option inconnue");
  });
  // ---- D-47 (a), A-1, A-2 et A-3 du 19/10/2026 : réception, cohérence, consigne de campagne ----------------------------
  const REGR = join(T, "registre-reception.jsonl");
  const PLUS_TARD = new Date(Date.now() + 60000);
  const ETUDE_A = join(T, "etude-a.md"), ETUDE_B = join(T, "etude-b.md");
  writeFileSync(ETUDE_A, "# Étude A\nChapeau de l'étude A.\n\n## 1. Partition\nMILIEU-A-NE-PAS-CITER\n\n## 5. Verdict\n- Option retenue : O3 pour A.\n");
  writeFileSync(ETUDE_B, "# Étude B\nChapeau B.\n\n## 2. État de l'art\nMILIEU-B-NE-PAS-CITER\n\n## 5. Verdict\n- Option retenue : O0 pour B.\n\n## Annexe\nANNEXE-B\n");
  const PASS_FORME = () => ({ joue: true, verdict: "PASS", echecs: [], texte: "oracle-ecriture PASS" });
  check("rouge — réception (A-2) : un oracle de forme en FAIL ne prépare rien et rend 1 ; sans un --fichier unique, 2", () => {
    const d = join(T, "sortie-reception-fail");
    const r = executer(["--preparer", "reception", "--fichier", ETUDE_A, "--transcript", TRANSCRIPT, "--sortie", d], {}, new Date(), { ...CTX, jugerForme: () => ({ joue: true, verdict: "FAIL", echecs: ["EC-2 : tic"], texte: "oracle-ecriture FAIL, 1 règle(s) en échec" }) });
    egal(r.code, 1, "exit FAIL de forme"); if (existsSync(join(d, "demande.txt"))) throw new Error("une relecture préparée malgré le FAIL de forme");
    if (!/EC-2 : tic/.test(r.sortie)) throw new Error("la règle en échec n'est pas dite");
    egal(executer(["--preparer", "reception", "--transcript", TRANSCRIPT], {}, new Date(), CTX).code, 2, "sans fichier");
    egal(executer(["--preparer", "reception", "--fichier", ETUDE_A, "--fichier", ETUDE_B, "--transcript", TRANSCRIPT], {}, new Date(), CTX).code, 2, "deux fichiers");
  });
  check("vert — réception (D-47 (a)) : le livrable est cité EN ENTIER avec le verdict de forme ; l'oracle réel saute un non-.md", () => {
    const d = join(T, "sortie-reception");
    const r = executer(["--preparer", "reception", "--fichier", ETUDE_A, "--transcript", TRANSCRIPT, "--sortie", d, "--type", "etude"], {}, new Date(), { ...CTX, jugerForme: PASS_FORME });
    egal(r.code, 0, "exit"); const l = readFileSync(join(d, "livrables.md"), "utf8");
    if (!l.includes("MILIEU-A-NE-PAS-CITER") || !l.includes("oracle-ecriture PASS")) throw new Error("livrable incomplet : " + l.slice(0, 300));
    if (!/UN livrable qu'un agent vient de rendre/.test(r.consigne)) throw new Error("la consigne ne dit pas le point réception");
    egal(jugerForme(NOTE).verdict, "SKIP", "oracle de forme sur un .ipynb");
  });
  check("vert — consigner la réception nomme le livrable ; la fin de tour le cite par son seul chemin, puis le recite s'il change", () => {
    const v = join(T, "verdict-reception.json"); writeFileSync(v, JSON.stringify({ verdict: "sert", gravite: "aucune", ecarts: [], confiance: "elevee" }));
    egal(executer(["--consigner", v, "--point", "reception", "--type", "etude", "--registre", REGR], {}, PLUS_TARD, CTX).code, 2, "réception sans --fichier");
    const c = executer(["--consigner", v, "--point", "reception", "--type", "etude", "--fichier", PETIT, "--registre", REGR, "--session", "s"], {}, PLUS_TARD, CTX);
    egal(c.code, 0, "exit consigner"); if (!c.ligne.fichier || !/petit\.md$/.test(c.ligne.fichier)) throw new Error("fichier non consigné : " + JSON.stringify(c.ligne));
    if (relusALaReception(readFileSync(REGR, "utf8").trim().split("\n").map((x) => JSON.parse(x))).size !== 1) throw new Error("le livrable relu n'est pas reconnu");
    const d = join(T, "sortie-fin-relus");
    executer(["--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--sortie", d, "--registre", REGR], {}, new Date(), CTX);
    const l = readFileSync(join(d, "livrables.md"), "utf8");
    if (!/relu à sa réception sous RI-\d{8}-01/.test(l) || l.includes("Le contenu du petit livrable")) throw new Error("le livrable relu est recité : " + l.slice(0, 500));
    const futur = new Date(Date.now() + 3600000); utimesSync(PETIT, futur, futur);
    const d2 = join(T, "sortie-fin-relus-change");
    executer(["--preparer", "fin-de-tour", "--transcript", TRANSCRIPT, "--sortie", d2, "--registre", REGR], {}, new Date(), CTX);
    if (!readFileSync(join(d2, "livrables.md"), "utf8").includes("Le contenu du petit livrable")) throw new Error("un livrable modifié après sa relecture n'est pas recité");
  });
  // ---- D-219 (e) du 15/11/2026, TF-2563, mandat 20261115b, lot L2 : la relecture du livrable d'un agent s'inscrit sur sa fiche d'exécution ----
  // Fichier des fiches JETABLE (FORGE_FICHES_AGENTS) et projet jetable (CLAUDE_PROJECT_DIR) : le fichier des fiches du pilot n'est jamais touché.
  const REGA = join(T, "registre-agent.jsonl");
  const FICHES_A = join(T, "fiches-agents.jsonl");
  const ficheA = (id) => JSON.stringify({ schema: SCHEMA, ts: "2026-11-15T09:00:00.000Z", session: "cafe0000", session_source: "hook", agent_id: id, type: "constructeur", modele: "claude-opus-5-5",
    effort: "max", duree_s: 1500, jetons_entree: 1000, jetons_sortie: 100, appels_outils: 9, verdict_livrable: null, verdict_relecture: null, frictions: 0, cause_fin: "fini",
    projet: "digit-ai-factory", partielle: false, lacunes: [] });
  writeFileSync(FICHES_A, ficheA("agent-recu-1") + "\n", "utf8");
  const ENV_A = { ...process.env, FORGE_FICHES_AGENTS: FICHES_A, CLAUDE_PROJECT_DIR: PROJET, FORGE_SESSION_ID: "5e550000-aaaa-4000-8000-000000000000" };
  const vDerive = join(T, "verdict-agent-derive.json");
  writeFileSync(vDerive, JSON.stringify({ verdict: "derive", gravite: "mineure", ecarts: [{ nature: "hors_demande", la_demande_dit: "x", le_livrable_fait: "y", pourquoi: "z" }], confiance: "elevee" }));
  const consignerAgent = (agent, point = "reception") => executer(["--consigner", vDerive, "--point", point, "--type", "etude", ...(point === "reception" ? ["--fichier", PETIT] : []),
    "--registre", REGA, "--session", "s", "--agent", agent], ENV_A, PLUS_TARD, CTX);
  check("vert — réception d'un livrable d'agent (D-219 (e)) : --agent inscrit son identifiant à la relecture, et le verdict de relecture s'ajoute à sa fiche sans la réécrire", () => {
    const avant = readFileSync(FICHES_A, "utf8");
    const c = consignerAgent("agent-recu-1");
    egal(c.code, 0, "exit consigner"); egal(c.ligne.agent_id, "agent-recu-1", "agent_id de la relecture");
    if (!/fiche de l'agent agent-recu-1 : verdict de relecture « derive » noté/.test(c.sortie)) throw new Error(c.sortie);
    const apres = readFileSync(FICHES_A, "utf8");
    if (!apres.startsWith(avant)) throw new Error("la fiche a été réécrite");
    const ev = JSON.parse(apres.trim().split("\n").pop());
    if (ev.schema !== SCHEMA_VERDICT || ev.agent_id !== "agent-recu-1" || ev.verdict_relecture !== "derive" || ev.verdict_livrable !== null) throw new Error(JSON.stringify(ev));
  });
  check("rouge — la même relecture consignée deux fois : la fiche ne reçoit pas un second verdict identique (« déjà noté »)", () => {
    const n = readFileSync(FICHES_A, "utf8").trim().split("\n").length;
    const c = consignerAgent("agent-recu-1");
    egal(c.code, 0, "exit consigner"); if (!/déjà noté/.test(c.sortie)) throw new Error(c.sortie);
    egal(readFileSync(FICHES_A, "utf8").trim().split("\n").length, n, "lignes du fichier des fiches");
  });
  check("rouge — --agent hors du point reception, ou mal formé : 2, rien n'est consigné ni noté", () => {
    const avantReg = existsSync(REGA) ? readFileSync(REGA, "utf8") : "", avantFiches = readFileSync(FICHES_A, "utf8");
    egal(consignerAgent("agent-recu-1", "fin-de-tour").code, 2, "--agent au point fin-de-tour");
    egal(consignerAgent("../agent", "reception").code, 2, "--agent mal formé");
    egal(existsSync(REGA) ? readFileSync(REGA, "utf8") : "", avantReg, "registre"); egal(readFileSync(FICHES_A, "utf8"), avantFiches, "fiches");
  });
  check("vert — un agent sans fiche : la relecture reste consignée, la sortie dit que la fiche n'est pas notée, le fichier des fiches est intact", () => {
    const avant = readFileSync(FICHES_A, "utf8");
    const c = consignerAgent("agent-sans-fiche");
    egal(c.code, 0, "exit consigner"); egal(c.ligne.agent_id, "agent-sans-fiche", "agent_id");
    if (!/fiche de l'agent agent-sans-fiche non notée : aucune fiche de l'agent agent-sans-fiche/.test(c.sortie)) throw new Error(c.sortie);
    egal(readFileSync(FICHES_A, "utf8"), avant, "fiches");
  });
  check("bornes — sans --agent, la relecture de réception ne porte pas d'identifiant et ne touche aucune fiche", () => {
    const avant = readFileSync(FICHES_A, "utf8");
    const c = executer(["--consigner", vDerive, "--point", "reception", "--type", "etude", "--fichier", PETIT, "--registre", REGA, "--session", "s"], ENV_A, PLUS_TARD, CTX);
    egal(c.code, 0, "exit"); if ("agent_id" in c.ligne || /fiche de l'agent/.test(c.sortie)) throw new Error(c.sortie);
    egal(readFileSync(FICHES_A, "utf8"), avant, "fiches");
  });
  check("vert — cohérence (A-3) : chapeau et verdict de chaque livrable côte à côte, sans leur milieu ; moins de deux livrables, 2", () => {
    const d = join(T, "sortie-coherence");
    const r = executer(["--preparer", "coherence", "--fichier", ETUDE_A, "--fichier", ETUDE_B, "--transcript", TRANSCRIPT, "--sortie", d], {}, new Date(), CTX);
    egal(r.code, 0, "exit"); const l = readFileSync(join(d, "livrables.md"), "utf8");
    for (const x of ["Chapeau de l'étude A", "O3 pour A", "Chapeau B", "O0 pour B"]) if (!l.includes(x)) throw new Error(`« ${x} » absent`);
    for (const x of ["MILIEU-A-NE-PAS-CITER", "MILIEU-B-NE-PAS-CITER", "ANNEXE-B"]) if (l.includes(x)) throw new Error(`« ${x} » cité à tort`);
    if (!/ENSEMBLE/.test(r.consigne) || !/contredisent/.test(r.consigne)) throw new Error("la consigne de cohérence ne dit pas sa question");
    egal(executer(["--preparer", "coherence", "--fichier", ETUDE_A, "--transcript", TRANSCRIPT], {}, new Date(), CTX).code, 2, "un seul livrable");
    if (!/aucune section de verdict/.test(sectionsDeConclusion("# T\nchapeau\n\n## 1. Seul\ncorps"))) throw new Error("le repli sans section de verdict n'est pas dit");
  });
  // ==== TF-1941 (21/10/2026, retour Produit-02 RT-140) : la session relue, les worktrees, les commits, les écritures par commande ====
  // ROUGE, le fait du 19/10 rejoué : un tour qui modifie un .js par heredoc DANS UN WORKTREE puis commite. Le livrable d'avant n'en portait
  // rien — les fichiers écrits par Write (aucun), le dépôt principal (inchangé) et la commande coupée à 300 caractères, avant le code.
  const { d: REPO3, g: g3 } = mkRepo("depot-worktree");
  ecrireA(join(REPO3, "src", "app.js"), "export const x = 1;\n", date("08:00"));
  g3(["add", "-A"]); g3(["commit", "-q", "-m", "base"], "2026-10-18T09:00:00Z");
  const WT = join(T, "wt-1941");
  g3(["worktree", "add", "-q", "-b", "travail", WT]);
  const MARQUE = "MODIFIE-PAR-HEREDOC-DANS-LE-WORKTREE";
  const CORPS = `// ${"commentaire long ".repeat(25)}\nexport const x = 2; // ${MARQUE}\n`;
  const CMD_WT = `cd ${WT.replace(/\\/g, "/")} && cat > src/app.js <<'EOF'\n${CORPS}EOF\ngit add -A && git commit -m "app : x vaut 2"`;
  writeFileSync(join(WT, "src", "app.js"), CORPS);
  const gWt = (args, quand) => spawnSync("git", ["-C", WT, ...args], { encoding: "utf8", env: { ...process.env, ...(quand ? { GIT_AUTHOR_DATE: quand, GIT_COMMITTER_DATE: quand } : {}) } });
  gWt(["add", "-A"]); gWt(["commit", "-q", "-m", "app : x vaut 2"], "2026-10-18T10:20:00Z");
  const TR3 = join(T, "session-worktree.jsonl");
  writeFileSync(TR3, [humain("Corrige x dans le worktree et commite.", { timestamp: T0, cwd: REPO3 }), assistant([outil("Bash", { command: CMD_WT })]), assistant([texte("Fait : x vaut 2, commité.")])].join("\n") + "\n");
  const finWt = executer(["--preparer", "fin-de-tour", "--transcript", TR3, "--sortie", join(T, "sortie-wt")], {}, new Date(), { cwd: REPO3, maison: MAISON });
  const livWt = existsSync(join(T, "sortie-wt", "livrables.md")) ? readFileSync(join(T, "sortie-wt", "livrables.md"), "utf8") : "";
  const entre = (t, a, b) => { const i = t.indexOf(a); if (i < 0) return ""; const j = b ? t.indexOf(b, i + a.length) : -1; return t.slice(i, j < 0 ? undefined : j); };
  check("rouge — TF-1941 : le .js modifié par heredoc dans un worktree puis commité n'est ni dans le dépôt principal, ni dans la commande citée (coupée) : le livrable d'avant n'en portait rien", () => {
    egal(finWt.code, 0, "exit");
    const avant = entre(livWt, "## Commandes lancées pendant le tour", "## Fichiers du dépôt modifiés") + entre(livWt, "## Fichiers du dépôt modifiés", "## Commits du dépôt relu");
    if (!avant) throw new Error("sections d'avant introuvables : " + livWt.slice(0, 300));
    if (avant.includes(MARQUE)) throw new Error("la fixture ne reproduit plus le fait : le code est déjà visible dans les sections d'avant");
  });
  check("vert — TF-1941 : le worktree touché est relevé (fichier modifié et son contenu, commit depuis le message, plage amont), le résumé le compte", () => {
    const sw = entre(livWt, "### Worktree ", "## Écritures faites par commande");
    if (!sw.includes(MARQUE) || !/src\/app\.js — modifié/.test(sw)) throw new Error("le .js du worktree n'est pas cité : " + sw.slice(0, 500));
    if (!/#### Commits du worktree faits depuis le dernier message humain[\s\S]*app : x vaut 2/.test(sw)) throw new Error("le commit du tour n'est pas listé : " + sw.slice(0, 800));
    if (!/#### Commits du worktree absents de \S+ \(`\S+\.\.HEAD`\)[\s\S]*app : x vaut 2/.test(sw)) throw new Error("la plage amont..HEAD n'est pas listée : " + sw.slice(0, 900));
    if (!/worktrees touchés : 1 \(1 fichier\(s\) modifié\(s\), 1 commit\(s\) depuis le message\)/.test(finWt.sortie)) throw new Error(finWt.sortie.slice(0, 600));
  });
  check("vert — TF-1941 : l'écriture par heredoc est relevée dans le texte de la commande (cd suivi), son contenu déjà cité n'est pas recopié, et ce que la lecture ne voit pas est DÉCLARÉ", () => {
    const sc = entre(livWt, "## Écritures faites par commande", "## Écritures faites par les sous-agents");
    if (!/- src\/app\.js — par : .*contenu cité plus haut/.test(sc)) throw new Error("l'écriture par heredoc n'est pas relevée : " + sc.slice(0, 600));
    if (!/NON VU par cette lecture : ce qu'écrit un programme lancé par une commande/.test(sc)) throw new Error("la limite n'est pas déclarée");
    egal(livWt.split(MARQUE).length - 1, 1, "occurrences du code (une seule citation)");
  });
  check("vert — TF-1941 : un tour sans worktree ni commit le DIT, et ne cite rien de plus ; les écritures par commande se lisent (redirection, tee, sed -i, Out-File, cp) sans prendre une chaîne pour une redirection", () => {
    if (!/## Worktrees du dépôt touchés par les commandes du tour : aucun/.test(livDepot)) throw new Error("absence de worktree non dite");
    if (!/## Commits du dépôt relu faits depuis le dernier message humain[\s\S]*1 commit\(s\) depuis ce message[\s\S]*— c$/m.test(livDepot)) throw new Error("le commit « c » du tour du dépôt n'est pas listé : " + entre(livDepot, "## Commits du dépôt relu", "## Worktrees").slice(0, 400));
    const e = ecrituresParCommande(["echo a > sortie.txt", "node -e \"if (x > 2) console.log(1)\" 2>&1", "cat note.md | tee -a journal.md", "sed -i 's/a/b/' conf.ini", "Get-Date | Out-File -FilePath C:/tmp/h.txt", "cp a.txt /c/dev/b.txt", "cd sous && echo b >> c.txt", "git log > /dev/null"]);
    egal(e.map((x) => x.cible).join(","), "sortie.txt,journal.md,conf.ini,C:/tmp/h.txt,/c/dev/b.txt,c.txt", "cibles");
    egal(e.find((x) => x.cible === "c.txt").dossier, "sous", "cd suivi dans la commande");
  });
  check("rouge → vert — un pipe simple coupe la commande : la cible d'un sed -i ou d'un cp suivi d'un pipe reste la cible, pas le dernier mot du pipeline (revue de code de l'œil critique, 26/10/2026)", () => {
    const e = ecrituresParCommande(["sed -i s/a/b/ f.txt | head", "cp a.txt b.txt 2>&1 | tail -2"]);
    egal(e.map((x) => x.cible).join(","), "f.txt,b.txt", "cibles avant le pipe");
  });
  check("vert — TF-1941 (a) : sans --transcript, la transcription de la SESSION qui joue la commande passe avant la plus récente du projet", () => {
    const profil2 = join(T, "profil-session"), dP = join(profil2, "projects", slug);
    mkdirSync(dP, { recursive: true });
    const ecr = (f, mot, quand) => { writeFileSync(f, humain(mot, { cwd: PROJET }) + "\n"); utimesSync(f, quand, quand); };
    ecr(join(dP, "ma-session.jsonl"), "MA-DEMANDE-DE-CETTE-SESSION", new Date("2026-10-17T10:00:00Z"));
    ecr(join(dP, "autre-session.jsonl"), "DEMANDE-D-UNE-AUTRE-SESSION", new Date("2026-10-18T10:00:00Z"));
    const d = join(T, "sortie-session");
    const r = executer(["--preparer", "fin-de-tour", "--sortie", d], { CLAUDE_CONFIG_DIR: profil2, CLAUDE_CODE_SESSION_ID: "ma-session" }, new Date(), CTX);
    egal(r.code, 0, "exit");
    const dm = readFileSync(join(d, "demande.txt"), "utf8");
    if (!dm.includes("MA-DEMANDE-DE-CETTE-SESSION") || dm.includes("DEMANDE-D-UNE-AUTRE-SESSION")) throw new Error("la transcription la plus récente du projet est lue à la place de celle de la session : " + dm.slice(0, 300));
    if (!/session qui joue la commande \(CLAUDE_CODE_SESSION_ID\)/.test(r.sortie)) throw new Error("l'origine de la transcription n'est pas dite : " + r.sortie.slice(0, 400));
  });
  check("rouge — TF-1941 (b) : lancée depuis le pilot par la session d'un produit, la commande REFUSE (2) la transcription dont le répertoire n'est pas le dépôt relu, et le dit ; rien n'est écrit", () => {
    const profil3 = join(T, "profil-produit"), PRODUIT = join(T, "produit-relu"), dQ = join(profil3, "projects", PRODUIT.replace(/[^A-Za-z0-9]/g, "-"));
    mkdirSync(dQ, { recursive: true }); mkdirSync(PRODUIT, { recursive: true });
    writeFileSync(join(dQ, "sess-produit.jsonl"), humain("DEMANDE-DU-PRODUIT", { cwd: PRODUIT }) + "\n");
    const d = join(T, "sortie-refus-cwd");
    const r = executer(["--preparer", "fin-de-tour", "--sortie", d], { CLAUDE_CONFIG_DIR: profil3, CLAUDE_CODE_SESSION_ID: "sess-produit" }, new Date(), CTX);
    egal(r.code, 2, "exit");
    if (!/n'est pas le dépôt relu/.test(r.sortie) || !r.sortie.includes(PRODUIT) || !/Lance la commande depuis/.test(r.sortie)) throw new Error(r.sortie);
    egal(existsSync(d), false, "dossier de sortie créé par un refus");
    const r2 = executer(["--preparer", "fin-de-tour", "--transcript", join(dQ, "sess-produit.jsonl"), "--sortie", d], {}, new Date(), CTX);
    egal(r2.code, 2, "--transcript d'une autre session");
    const r3 = executer(["--preparer", "fin-de-tour", "--transcript", join(dQ, "sess-produit.jsonl"), "--sortie", join(T, "sortie-cwd-ok")], {}, new Date(), { cwd: PRODUIT, maison: MAISON });
    egal(r3.code, 0, "la MÊME transcription lue depuis son dépôt");
    if (!/même dépôt que/.test(r3.sortie)) throw new Error("la correspondance n'est pas dite : " + r3.sortie.slice(0, 300));
  });
  // ==== TF-2160 : la préparation n'embarque ni un fichier ignoré par git, ni var/, secrets/, *.cle, et caviarde les motifs de secret ====
  // Les « secrets » sont fabriqués à l'exécution (aucun motif de secret ne figure en clair dans ce fichier suivi).
  const JETON_ANT = "sk-" + "ant-api03-" + "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefgh";
  const JETON_GH = "ghp_" + "0123456789abcdefghijklmnopqrstuvwxyz";
  const PEM = ["-----BEGIN " + "RSA PRIVATE KEY-----", "MIIEowIBAAKCAQEA-CORPS-DE-CLE-A-NE-JAMAIS-CITER", "-----END " + "RSA PRIVATE KEY-----"].join("\n");
  const { d: REPO2, g: gitS } = mkRepo("depot-secrets");
  writeFileSync(join(REPO2, ".gitignore"), "ignore-par-git.txt\n");
  writeFileSync(join(REPO2, "base.txt"), "base\n");
  gitS(["add", "-A"]); gitS(["commit", "-q", "-m", "base"], "2026-10-18T09:00:00Z");
  const F2 = { ignore: join(REPO2, "ignore-par-git.txt"), sousVar: join(REPO2, "var", "secrets", "pentest_cle.txt"), sousSecrets: join(REPO2, "secrets", "a.txt"), cle: join(REPO2, "docs", "serveur.cle"),
    notes: join(REPO2, "notes.md"), ordinaire: join(REPO2, "ordinaire.txt"), neufVar: join(REPO2, "var", "etat.txt") };
  ecrireA(F2.ignore, "VALEUR-IGNOREE-PAR-GIT\n", date("10:20")); ecrireA(F2.sousVar, "VALEUR-SOUS-VAR\n", date("10:20")); ecrireA(F2.sousSecrets, "VALEUR-SOUS-SECRETS\n", date("10:20"));
  ecrireA(F2.cle, "VALEUR-FICHIER-CLE\n", date("10:20")); ecrireA(F2.ordinaire, "VALEUR-ORDINAIRE-CONSERVEE\n", date("10:20")); ecrireA(F2.neufVar, "VALEUR-NEUF-SOUS-VAR\n", date("10:20"));
  ecrireA(F2.notes, `Notes du tour. VALEUR-NOTES-CONSERVEE\n${PEM}\nclé : ${JETON_ANT}\npassword = "Tr0ub4dor-et-trois-mots"\nAuthorization: Bearer ${JETON_GH}\nle token est géré par le coffre, aucune valeur ici\n`, date("10:20"));
  const TRSEC = join(T, "session-secrets.jsonl");
  writeFileSync(TRSEC, [humain(`Prépare la relève. Mon jeton : ${JETON_GH}, ne le recopie pas.`, { timestamp: T0 }),
    assistant([...Object.values(F2).map((f) => outil("Write", { file_path: f, content: "x" })), outil("Bash", { command: `echo x > ${F2.sousSecrets}` })], "2026-10-18T10:10:00Z"),
    assistant([texte("Fini.")], "2026-10-18T10:45:00Z")].join("\n") + "\n");
  const finS = executer(["--preparer", "fin-de-tour", "--transcript", TRSEC, "--sortie", join(T, "sortie-secrets")], {}, new Date(), { cwd: REPO2, maison: MAISON });
  const livS = existsSync(join(T, "sortie-secrets", "livrables.md")) ? readFileSync(join(T, "sortie-secrets", "livrables.md"), "utf8") : "";
  const demS = existsSync(join(T, "sortie-secrets", "demande.txt")) ? readFileSync(join(T, "sortie-secrets", "demande.txt"), "utf8") : "";
  const toutS = livS + "\n" + demS;
  check("rouge → vert — TF-2160 : un fichier ignoré par git, sous var/ ou secrets/, ou en *.cle n'est jamais embarqué ; son chemin est cité, l'omission est dite", () => {
    egal(finS.code, 0, "exit");
    for (const v of ["VALEUR-IGNOREE-PAR-GIT", "VALEUR-SOUS-VAR", "VALEUR-SOUS-SECRETS", "VALEUR-FICHIER-CLE", "VALEUR-NEUF-SOUS-VAR"]) if (toutS.includes(v)) throw new Error(`« ${v} » embarqué dans la relève`);
    for (const f of [F2.ignore, F2.sousVar, F2.sousSecrets, F2.cle]) if (!livS.includes(f)) throw new Error(`le chemin ${f} n'est pas cité`);
    if (!/NON cité : fichier ignoré par git/.test(livS)) throw new Error("l'omission d'un fichier ignoré n'est pas dite");
    if (!/NON cité : fichier de secret par son chemin/.test(livS)) throw new Error("l'omission d'un fichier de secret n'est pas dite");
  });
  check("vert — TF-2160 : un fichier ordinaire du même dépôt est embarqué comme avant (l'exclusion ne mord pas le reste)", () => {
    if (!livS.includes("VALEUR-ORDINAIRE-CONSERVEE") || !livS.includes("VALEUR-NOTES-CONSERVEE")) throw new Error("un fichier ordinaire a disparu de la relève : " + livS.slice(0, 500));
  });
  check("rouge → vert — TF-2160 : les motifs de secret sont caviardés avant l'écriture, dans les livrables ET dans la demande citée mot pour mot ; le caviardage est DIT", () => {
    for (const v of [JETON_ANT, JETON_GH, "CORPS-DE-CLE-A-NE-JAMAIS-CITER", "Tr0ub4dor-et-trois-mots", "BEGIN RSA PRIVATE"]) if (toutS.includes(v)) throw new Error(`motif de secret « ${v.slice(0, 20)}… » écrit en clair`);
    if (!/CAVIARDÉ/.test(livS) || !/CAVIARDÉ/.test(demS)) throw new Error("le caviardage n'est pas marqué dans les deux fichiers");
    if (!/motif\(s\) de secret caviardé\(s\)/.test(finS.sortie)) throw new Error("la sortie ne dit pas le caviardage : " + finS.sortie.slice(0, 400));
    if (!livS.includes("le token est géré par le coffre, aucune valeur ici")) throw new Error("une phrase ordinaire sur un token a été caviardée à tort (faux positif)");
  });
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
  check("vert — TF-2160 : un livrable ordinaire du même dépôt passe, et un jeton collé dans la demande est caviardé dans la consigne du lecteur (la sortie le dit) ; un *.cle reçu à la réception est cité par son chemin sans contenu", () => {
    const d = join(T, "sortie-lecteur-jeton");
    const r = executer(["--preparer", "lecteur", "--demande", `Mon jeton : ${JETON_GH}, ne le recopie pas ; dis-moi si le plan tient.`, "--livrable", F2.ordinaire, "--sortie", d], {}, new Date(), { cwd: REPO2, maison: MAISON });
    egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
    if (r.consigne.includes(JETON_GH) || readFileSync(join(d, "consigne-lecteur.md"), "utf8").includes(JETON_GH) || r.sortie.includes(JETON_GH)) throw new Error("le jeton est écrit tel quel");
    if (!/CAVIARDÉ/.test(r.consigne) || !/1 motif\(s\) de secret caviardé\(s\)/.test(r.sortie) || !r.consigne.includes("dis-moi si le plan tient")) throw new Error(r.sortie.slice(0, 400));
    const dr = join(T, "sortie-reception-cle");
    const rr = executer(["--preparer", "reception", "--fichier", F2.cle, "--transcript", TRSEC, "--sortie", dr], {}, new Date(), { cwd: REPO2, maison: MAISON });
    // L'oracle de forme ne juge que les .md : le .cle passe à la préparation, et son contenu n'est pas cité.
    egal(rr.code, 0, "exit réception"); if (readFileSync(join(dr, "livrables.md"), "utf8").includes("VALEUR-FICHIER-CLE")) throw new Error("le contenu d'un .cle est cité à la réception");
  });
  // ==== TF-2235 : la demande d'ouverture d'une session non interactive est un message humain ; sans aucune demande, rien n'est préparé ====
  // Forme relevée le 06/11/2026 dans la transcription d'une session ouverte avec son invite (de1103cb) : pas de champ `origin`, `turnOrigin` et
  // `promptSource` à « sdk », `turnPosition.promptIndex` à 0, contenu en chaîne. Les quatre sessions du juge externe portent la même forme
  // (« Rubrique figée ») : leur invite d'ouverture est la demande de LEUR session, et seule elle.
  const OUVERTURE = "Lis en entier le fichier prompt-fictif.md, puis exécute tel quel le prompt contenu dans son bloc text.";
  const ouvertureSdk = (texte, extra = {}) => JSON.stringify({ type: "user", isSidechain: false, promptSource: "sdk", turnOrigin: "sdk", turnPosition: { promptIndex: 0, turnIndex: 1 }, timestamp: "2026-11-06T10:05:22.854Z", message: { role: "user", content: texte }, cwd: PROJET, ...extra });
  const TRSDK = join(T, "session-sdk.jsonl");
  writeFileSync(TRSDK, [JSON.stringify({ type: "session-owner", sessionId: "s" }), ouvertureSdk(OUVERTURE),
    JSON.stringify({ type: "user", isSidechain: false, turnOrigin: "sdk", timestamp: "2026-11-06T10:06:00.000Z", message: { role: "user", content: "# Rubrique figée SDK-EN-COURS-DE-SESSION-A-NE-PAS-CITER" } }),
    assistant([texte("Je lis le fichier.")], "2026-11-06T10:05:30Z")].join("\n") + "\n");
  const dSdk = join(T, "sortie-sdk");
  const finSdk = executer(["--preparer", "fin-de-tour", "--transcript", TRSDK, "--sortie", dSdk], {}, new Date("2026-11-06T12:00:00Z"), CTX);
  check("rouge → vert — TF-2235 : l'invite d'ouverture d'une session non interactive est citée mot pour mot comme la demande (exit 0, consigne imprimée)", () => {
    egal(finSdk.code, 0, "exit");
    const dm = existsSync(join(dSdk, "demande.txt")) ? readFileSync(join(dSdk, "demande.txt"), "utf8") : "";
    if (!dm.includes(`1. « ${OUVERTURE} »`)) throw new Error("l'invite d'ouverture n'est pas citée : " + dm.slice(0, 300));
    if (/aucun message humain/.test(dm) || !/1 message\(s\) humain\(s\) cité\(s\)/.test(finSdk.sortie)) throw new Error(finSdk.sortie.slice(0, 300));
    if (!/CONSIGNE À PASSER À L'AGENT verificateur/.test(finSdk.sortie)) throw new Error("la consigne n'est pas imprimée");
  });
  check("rouge — TF-2235 : un message du SDK en cours de session, sans position d'ouverture, n'est toujours pas une demande", () => {
    const dm = readFileSync(join(dSdk, "demande.txt"), "utf8");
    if (dm.includes("SDK-EN-COURS-DE-SESSION")) throw new Error("un message du SDK en cours de session est cité comme demande");
    egal(texteHumain(JSON.parse(ouvertureSdk("x", { turnPosition: { promptIndex: 3, turnIndex: 4 } }))), null, "promptIndex 3");
    egal(texteHumain(JSON.parse(ouvertureSdk("x", { promptSource: "system" }))), null, "promptSource system");
    egal(texteHumain(JSON.parse(ouvertureSdk("x", { isMeta: true }))), null, "méta");
    egal(texteHumain(JSON.parse(ouvertureSdk("ma demande"))), "ma demande", "forme d'ouverture");
  });
  check("rouge → vert — TF-2235 : une transcription sans aucune demande retrouvée REFUSE (2) à chaque point, ne prépare aucune consigne et n'écrit rien", () => {
    const TRVIDE = join(T, "session-sans-demande.jsonl");
    writeFileSync(TRVIDE, [JSON.stringify({ type: "user", isMeta: true, timestamp: "2026-11-06T10:00:00Z", message: { role: "user", content: "<system-reminder>RAPPEL-SYSTEME</system-reminder>" } }),
      assistant([texte("Rien à faire.")], "2026-11-06T10:00:05Z")].join("\n") + "\n");
    const piece = join(T, "piece-vide.md"); writeFileSync(piece, "# Une pièce\n\nUn contenu.\n");
    for (const [point, extra] of [["fin-de-tour", []], ["coherence", ["--fichier", piece, "--fichier", PETIT]]]) {
      const d = join(T, `sortie-vide-${point}`);
      const r = executer(["--preparer", point, ...extra, "--transcript", TRVIDE, "--sortie", d], {}, new Date("2026-11-06T12:00:00Z"), CTX);
      egal(r.code, 2, `exit au point ${point}`);
      if (!/aucune demande|aucun message humain/.test(r.sortie) || /CONSIGNE À PASSER/.test(r.sortie)) throw new Error(`point ${point} : ${r.sortie.slice(0, 300)}`);
      egal(existsSync(d), false, `dossier de sortie créé par un refus au point ${point}`);
    }
  });
  // ==== TF-2732 (22/11/2026) : l'invite d'une session `claude -p` lancée par une autre session, quand elle n'a pas la position d'ouverture de l'extension ====
  // Formes SYNTHÉTIQUES (la transcription du 14/11 n'est pas conservée) : un message `turnOrigin: "sdk"` / `entrypoint: "sdk-cli"` sans `promptSource` ni `turnPosition`.
  const INVITE_P = "Lis le fichier consigne-fictive.md et exécute la tâche qu'il décrit, puis rends ton résultat.";
  const inviteP = (extra = {}, texteInvite = INVITE_P) => JSON.stringify({ type: "user", isSidechain: false, turnOrigin: "sdk", entrypoint: "sdk-cli", timestamp: "2026-11-14T16:52:12Z", message: { role: "user", content: texteInvite }, cwd: PROJET, ...extra });
  const trP = (nom, premiers) => { const f = join(T, `${nom}.jsonl`); writeFileSync(f, [...premiers, assistant([texte("Je m'y mets.")], "2026-11-14T16:52:30Z")].join("\n") + "\n"); return f; };
  check("rouge → vert — TF-2732 : une invite `claude -p` sans `promptSource` ni `turnPosition` est refusée par la règle d'ouverture seule (texteHumain null) et citée par le repli, exit 0", () => {
    const f = trP("session-p-sans-position", [inviteP()]);
    egal(texteHumain(JSON.parse(inviteP())), null, "la règle d'ouverture seule (TF-2235) lit déjà cette forme : le cas n'est plus rouge");
    const d = join(T, "sortie-p-sans-position");
    const r = executer(["--preparer", "fin-de-tour", "--transcript", f, "--sortie", d], {}, new Date("2026-11-14T18:00:00Z"), CTX);
    egal(r.code, 0, `exit (${r.sortie.slice(0, 200)})`);
    const dm = readFileSync(join(d, "demande.txt"), "utf8");
    if (!dm.includes(`1. « ${INVITE_P} »`)) throw new Error(`l'invite n'est pas citée : ${dm.slice(0, 300)}`);
    if (!/CONSIGNE À PASSER À L'AGENT verificateur/.test(r.sortie)) throw new Error("la consigne n'est pas imprimée");
  });
  check("vert — TF-2732 : le repli ne s'applique que sans aucun message humain retrouvé ; un humain dans la transcription garde la règle d'avant (le message du SDK n'est pas ajouté)", () => {
    const f = trP("session-p-avec-humain", [inviteP(), humain("Ma vraie demande de l'humain.", { turnOrigin: "human", timestamp: "2026-11-14T16:53:00Z" })]);
    const d = join(T, "sortie-p-avec-humain");
    const r = executer(["--preparer", "fin-de-tour", "--transcript", f, "--sortie", d], {}, new Date("2026-11-14T18:00:00Z"), CTX);
    const dm = readFileSync(join(d, "demande.txt"), "utf8");
    egal(r.code, 0, "exit");
    if (!dm.includes("Ma vraie demande de l'humain.") || dm.includes(INVITE_P)) throw new Error(`l'invite du SDK est citée à côté d'un humain : ${dm.slice(0, 300)}`);
  });
  check("rouge — TF-2732 : un message du SDK qui n'est pas en position d'ouverture (promptIndex 3), un message méta, une transcription sans aucun message : toujours refusés (exit 2, rien n'est préparé)", () => {
    for (const [nom, premiers] of [["tardif", [inviteP({ turnPosition: { promptIndex: 3, turnIndex: 4 } })]], ["meta", [inviteP({ isMeta: true })]], ["sidechain", [inviteP({ isSidechain: true })]], ["vide", []]]) {
      const f = trP(`session-p-${nom}`, premiers);
      const d = join(T, `sortie-p-${nom}`);
      const r = executer(["--preparer", "fin-de-tour", "--transcript", f, "--sortie", d], {}, new Date("2026-11-14T18:00:00Z"), CTX);
      egal(r.code, 2, `exit pour « ${nom} »`);
      egal(existsSync(d), false, `dossier de sortie créé par un refus (${nom})`);
    }
  });
  // ==== TF-2659 (16/11/2026) : la recommandation d'une décision se juge contre la phrase du porteur ====
  // Le fait (Produit-82, RT-41) : le porteur demande que chaque rôle puisse utiliser les modèles mis à sa disposition ; la session recommande une clé d'API personnelle et écarte
  // l'écran de conversation ; le lendemain, le porteur demande l'interface de conversation : la personne visée n'écrit pas de code. La relecture jugeait la consigne de
  // construction, pas la recommandation. Le relecteur est un modèle : ce que la recette joue, c'est ce qu'il REÇOIT, sur le cas du retour.
  {
    const PORTEUR = "Je veux que chaque rôle puisse utiliser les modèles mis à sa disposition.";
    const RECO = "# Décision à prendre\n\n**Recommandation : une clé d'API personnelle par rôle, saisie dans son environnement local ; l'écran de conversation est écarté.**\n";
    const trReco = join(T, "session-recommandation.jsonl");
    writeFileSync(trReco, [humain(PORTEUR), assistant([texte("Je prépare la décision.")])].join("\n") + "\n");
    const fReco = join(T, "decision-recommandation.md"); writeFileSync(fReco, RECO);
    check("vert (TF-2659) — le quatrième ajout dit qui agit, avec quel outil, le geste que la phrase ne prête pas (écrire du code, clé d'API) et la gravité majeure hors_demande", () => {
      for (const m of [/phrase du porteur/, /qui agit et avec quel outil/, /écrire du code/, /clé d'API personnelle/, /écart majeur/, /hors_demande/, /même suivie par le porteur/])
        if (!m.test(AJOUT_RECOMMANDATION)) throw new Error(`l'ajout ne dit pas ${m}`);
      if (!CONSIGNE_V2.endsWith(AJOUT_RECOMMANDATION) || !CONSIGNE_V2.startsWith(STRICTE)) throw new Error("la consigne v2 ne finit pas par l'ajout ou ne commence plus par la stricte v1");
    });
    check("rouge → vert (TF-2659) — le cas du retour : la phrase du porteur et la recommandation (clé d'API personnelle) arrivent au relecteur avec la règle qui les confronte, à chaque point", () => {
      const d = join(T, "s-recommandation");
      const r = executer(["--preparer", "reception", "--fichier", fReco, "--transcript", trReco, "--sortie", d], {}, new Date(), { ...CTX, jugerForme: () => ({ joue: false, verdict: "PASS", echecs: [], texte: "oracle de forme simulé par la recette" }) });
      egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
      if (!readFileSync(join(d, "demande.txt"), "utf8").includes(PORTEUR)) throw new Error("la phrase du porteur n'est pas citée mot pour mot");
      if (!readFileSync(join(d, "livrables.md"), "utf8").includes("une clé d'API personnelle par rôle")) throw new Error("la recommandation n'est pas citée");
      if (!r.sortie.includes(AJOUT_RECOMMANDATION)) throw new Error("la règle qui confronte la recommandation à la phrase du porteur n'est pas dans la consigne du relecteur");
      for (const point of ["fin-de-tour", "reception", "coherence"])
        if (!consigneRelecteur(point, "demande.txt", "livrables.md").includes(AJOUT_RECOMMANDATION)) throw new Error(`le point « ${point} » ne porte pas la règle`);
      // Le rouge : la consigne d'avant le 16/11/2026 (sans le quatrième ajout) ne dit rien de la recommandation.
      const avant = CONSIGNE_V2.replace(`. ${AJOUT_RECOMMANDATION}`, "");
      if (avant === CONSIGNE_V2 || /qui agit/.test(avant)) throw new Error("la consigne d'avant devrait ignorer la recommandation de décision");
    });
  }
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

  // ==== TF-2831 (RP-224 de digit-ai-marketing, 22/11/2026) : une demande par renvoi se lit avec le fichier qu'elle cite ====
  // Le fait : demande.txt ne portait que « exécute le prompt : <chemin> » ; le relecteur a rendu « sert » (confiance faible) sur un livrable que le porteur a rejeté en entier.
  {
    const DEMANDE_REELLE = "CONTENU-DU-PROMPT-CITE : tous les titres de la page, jamais un seul";
    const PROMPT = join(T, "Digit-AI - Prompt - Page d'accueil - 20261122a.md");
    writeFileSync(PROMPT, `# Prompt\n\n${DEMANDE_REELLE}\n`);
    const PROMPT_REL = join(PROJET, "prompt-relatif.md");
    writeFileSync(PROMPT_REL, "CONTENU-DU-PROMPT-RELATIF-A-LIRE\n");
    const transcription = (nom, message) => {
      const f = join(T, `renvoi-${nom}.jsonl`);
      writeFileSync(f, [humain(message), assistant([texte("Je m'y mets.")]), assistant([texte("Fait.")])].join("\n") + "\n");
      return f;
    };
    const preparer = (nom, message) => {
      const d = join(T, `s-renvoi-${nom}`);
      const r = executer(["--preparer", "fin-de-tour", "--transcript", transcription(nom, message), "--sortie", d], {}, new Date("2026-11-22T12:00:00Z"), CTX);
      return { r, demande: existsSync(join(d, "demande.txt")) ? readFileSync(join(d, "demande.txt"), "utf8") : "" };
    };
    check("rouge → vert (TF-2831) — « exécute le prompt : <fichier> » : le fichier cité (nom à espaces) est recopié mot pour mot dans demande.txt, sous le message, et la sortie le dit", () => {
      const { r, demande } = preparer("absolu", `exécute le prompt : ${PROMPT}`);
      egal(r.code, 0, `exit : ${r.sortie.slice(0, 300)}`);
      if (!demande.includes(`1. « exécute le prompt : ${PROMPT} »`)) throw new Error(`le message n'est plus cité mot pour mot : ${demande.slice(0, 300)}`);
      if (!demande.includes(DEMANDE_REELLE)) throw new Error(`le contenu du prompt cité n'est pas dans demande.txt : ${demande.slice(0, 500)}`);
      if (demande.indexOf(DEMANDE_REELLE) < demande.indexOf("1. « exécute")) throw new Error("le fichier cité doit venir sous le message qui le cite");
      if (!/demande par renvoi \(TF-2831\) : 1 fichier\(s\) cité\(s\)/.test(r.sortie)) throw new Error(`la sortie ne dit pas le renvoi : ${r.sortie.slice(0, 400)}`);
    });
    check("vert (TF-2831) — un chemin relatif se lit depuis le dossier du projet ; un fichier absent se DIT dans demande.txt au lieu de se taire", () => {
      const rel = preparer("relatif", "joue la consigne : prompt-relatif.md");
      if (!rel.demande.includes("CONTENU-DU-PROMPT-RELATIF-A-LIRE")) throw new Error(`chemin relatif non lu : ${rel.demande.slice(0, 400)}`);
      const absent = preparer("absent", "applique le mandat : introuvable-du-tout.md");
      if (!/Fichier cité par le message 1/.test(absent.demande) || !/absent du disque/.test(absent.demande)) throw new Error(`le fichier absent n'est pas dit : ${absent.demande.slice(0, 400)}`);
    });
    check("vert (TF-2831) — un message sans renvoi, ou une phrase qui parle d'un prompt sans le désigner par « : <fichier> », ne cite aucun fichier", () => {
      for (const [nom, m] of [["sans", "Corrige les listes de la page."], ["parle", "le prompt de la semaine dernière était trop long : à revoir"]]) {
        const { r, demande } = preparer(nom, m);
        egal(r.code, 0, `exit (${nom})`);
        if (/Fichier cité par le message/.test(demande) || /demande par renvoi/.test(r.sortie)) throw new Error(`un fichier est cité sans renvoi (${nom}) : ${demande.slice(0, 300)}`);
      }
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
    if (existsSync(pilote) && /RI-20261018-0[12]"/.test(readFileSync(pilote, "utf8")) && /"session":"sess-1"/.test(readFileSync(pilote, "utf8"))) throw new Error("la recette a écrit au registre du pilot");
  });
} finally {
  rmSync(T, { recursive: true, force: true });
}
console.log(`\nrelecture-intention : ${pass} PASS, ${fail} FAIL — recette à double sens (cas rouges et verts)`);
process.exit(fail ? 1 : 0);

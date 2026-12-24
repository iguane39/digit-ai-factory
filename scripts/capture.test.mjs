#!/usr/bin/env node
/**
 * capture.test.mjs — la capture à la réception d'ISTO 3.2 (vague A, D-321 (a) du 23/12/2026), dans les deux sens, sur des données
 * FABRIQUÉES. Chaque cas a son dossier de l'utilisateur jetable (`FORGE_UTILISATEUR_DIR`) : aucun cas n'écrit sous le vrai `~/.digit-ai`,
 * et le dernier cas le vérifie. Les messages sont gardés par `garderMessage` du hook de réception (`oracles/hook-lexique.mjs`), le même
 * contrat de données que le hook réel, jamais une copie de son format.
 *   VERT  : citation retrouvée après normalisation, fragments d'une ellipse tous retrouvés ; à l'heure ; fichier de capture, appel de
 *           capture.mjs et agent de lecture seule non comptés ; suite et héritage ; révision jugée sur la première ; tours et relevé ;
 *   ROUGE : paraphrase introuvable ; capture entièrement déduite ; en retard (Write hors du dossier temporaire, `git commit`, agent qui
 *           écrit) ; indéterminé (transcription absente, illisible, sans entrée du tour, fenêtre trop courte) ; jeton inconnu ou absent,
 *           fichier illisible, pièce absente hors --suite (exit 2) ; dossier non inscriptible (exit 1) ; tour de travail sans capture.
 * Joué par `oracles\self-tests.mjs` (I2, recette des scripts).
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { garderMessage } from "../oracles/hook-lexique.mjs";

const SCRIPT = fileURLToPath(new URL("./capture.mjs", import.meta.url));
let C = {};
try { C = await import(new URL("./capture.mjs", import.meta.url).href); } catch (e) { console.error(`  [IMPORT] scripts/capture.mjs : ${e.message}`); }

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const egal = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m || "écart"} : attendu ${JSON.stringify(b)}, obtenu ${JSON.stringify(a)}`); };
const vrai = (x, m) => { if (!x) throw new Error(m); };

const vraiesCaptures = join(homedir(), ".digit-ai", "captures");
const etatReel = () => { try { return JSON.stringify(readdirSync(vraiesCaptures, { recursive: true }).sort()); } catch { return "absent"; } };
const reelAvant = etatReel();

// ───────────────────────── les fabriques ─────────────────────────
const S = "d1e2f3a4-0000-4000-8000-000000000001";
const S2 = "f9e8d7c6-0000-4000-8000-000000000002";
const T0 = Date.now() - 120 * 60000;            // il y a deux heures : la ligne de commande capture « maintenant », après tout le tour
const a = (min) => new Date(T0 + min * 60000);
const iso = (min) => a(min).toISOString();
let n = 0;
const E = {
  // l'entrée du message humain précède l'heure du hook de 0,65 s (mesure de la consigne) : -0.011 minute
  humain: (min, texte, plus = {}) => ({ type: "user", timestamp: iso(min), message: { role: "user", content: texte }, ...plus }),
  outil: (min, name, input, plus = {}) => ({ type: "assistant", timestamp: iso(min), message: { id: `m${++n}`, role: "assistant", content: [{ type: "tool_use", id: `t${n}`, name, input }] }, ...plus }),
  texte: (min, t) => ({ type: "assistant", timestamp: iso(min), message: { id: `m${++n}`, role: "assistant", content: [{ type: "text", text: t }] } }),
  sansHeure: () => ({ type: "summary", summary: "entrée sans horodatage" }),
};
const ECRIT_DEPOT = "C:\\dev\\projet-essai\\src\\page.js";
function poste() {
  const U = mkdtempSync(join(tmpdir(), "capture-u-"));
  const env = { FORGE_UTILISATEUR_DIR: U };
  return {
    U, env,
    transcript(entrees, nom = `${S}.jsonl`) {
      const p = join(U, "transcripts", nom); mkdirSync(dirname(p), { recursive: true });
      writeFileSync(p, entrees.map((e) => (typeof e === "string" ? e : JSON.stringify(e))).join("\n") + "\n"); return p;
    },
    garder(min, message, { session = S, transcript = "", projet = "C:\\dev\\projet-essai" } = {}) {
      return garderMessage({ message, sessionId: session, transcript, projet, env, maintenant: a(min) }).id;
    },
    fichier(obj) { const p = join(U, `capture-${++n}.json`); writeFileSync(p, typeof obj === "string" ? obj : JSON.stringify(obj)); return p; },
  };
}
const piece = (texte, citations = [], marque) => ({ texte, citations, ...(marque ? { marque } : {}) });
const capture = (pieces = {}, plus = {}) => ({ pieces: { usage: piece("u"), succes: piece("s"), forme: piece("f"), questions: piece("q"), ...pieces },
  accord: { attendu: false, motif: "correction directe" }, parties_prenantes: [], ...plus });
const poser = (P, fichier, jeton, min, plus = {}) => C.poserCapture({ dir: P.U, fichier, jeton, maintenant: a(min), ...plus });
const cli = (P, ...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", env: { ...process.env, ...P.env } });

console.log("capture.test.mjs");

// ───────────────────────── les citations ─────────────────────────
const DEMANDE = "Je veux savoir pourquoi 6 marchés et pas 7.\nL’usage : « je choisis les marchés à couvrir, sans écrire de code », avant jeudi.";
check("VERT — une citation retrouvée après normalisation (casse, espaces, apostrophe et guillemets typographiques) fait la pièce citée", () => {
  const P = poste();
  const t = P.transcript([E.humain(-0.011, DEMANDE)]);
  const j = P.garder(0, DEMANDE, { transcript: t });
  const r = poser(P, P.fichier(capture({ usage: piece("choisir les marchés", ["POURQUOI  6 marchés et pas 7", "l'usage : \"je choisis les marchés à couvrir, sans écrire de code\""]) })), j, 2);
  egal(r.code, 0, r.erreur);
  egal([r.capture.pieces.usage.marque, r.capture.pieces.usage.introuvables], ["citee", []]);
  egal(r.capture.entierement_deduite, false);
});
check("VERT — l'espace typographique avant la ponctuation ne fait pas une citation introuvable (« pas 7 ? » cité « pas 7? », « code », avant » cité « code, avant »)", () => {
  const P = poste();
  const j = P.garder(0, "Je veux savoir pourquoi 6 marchés et pas 7 ?\n" + DEMANDE);
  const r = poser(P, P.fichier(capture({ succes: piece("la raison", ["pourquoi 6 marchés et pas 7?"]), forme: piece("f", ["sans écrire de code, avant jeudi"]) })), j, 2);
  egal([r.capture.pieces.succes.marque, r.capture.pieces.forme.marque], ["citee", "citee"], JSON.stringify(r.capture.avertissements));
  egal(C.normaliserCitation("Pourquoi  6 marchés et pas 7 ?"), C.normaliserCitation("pourquoi 6 marchés et pas 7?"));
});
check("ROUGE — une paraphrase est introuvable : l'avertissement la nomme, la pièce sans citation retrouvée devient déduite", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const r = poser(P, P.fichier(capture({ succes: piece("la raison des marchés", ["savoir la raison des six marchés"]) })), j, 2);
  egal(r.code, 0, r.erreur);
  egal(r.capture.pieces.succes.marque, "deduite");
  egal(r.capture.pieces.succes.introuvables, ["savoir la raison des six marchés"]);
  vrai(r.capture.avertissements.some((x) => x.includes("savoir la raison des six marchés")), `avertissement : ${JSON.stringify(r.capture.avertissements)}`);
});
check("VERT et ROUGE — une ellipse coupe la citation : tous les fragments retrouvés font une pièce citée, un seul manquant la rend introuvable", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const r = poser(P, P.fichier(capture({ usage: piece("u", ["je choisis les marchés … sans écrire de code"]), forme: piece("f", ["je choisis les marchés [...] avant vendredi"]) })), j, 2);
  egal([r.capture.pieces.usage.marque, r.capture.pieces.forme.marque], ["citee", "deduite"]);
});
check("ROUGE — une lettre seule, un mot de 2 lettres et un morceau de mot ne font pas une pièce citée : la citation est dite trop courte ou introuvable (défaut relevé le 23/12/2026 par la revue de code d'une autre session)", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const r = poser(P, P.fichier(capture({ usage: piece("u", ["e"]), succes: piece("s", ["de"]), forme: piece("f", ["arché"]), questions: piece("q", ["hoisis les march"]) })), j, 2);
  egal(r.code, 0, r.erreur);
  egal([r.capture.pieces.usage.marque, r.capture.pieces.succes.marque, r.capture.pieces.forme.marque, r.capture.pieces.questions.marque], ["deduite", "deduite", "deduite", "deduite"]);
  egal(r.capture.entierement_deduite, true);
  vrai(r.capture.avertissements.some((x) => /trop courte/.test(x) && x.includes("« e »")), JSON.stringify(r.capture.avertissements));
  vrai(r.capture.avertissements.some((x) => /introuvable/.test(x) && x.includes("« arché »")), JSON.stringify(r.capture.avertissements));
  egal(C.citationRetrouvee("arché", [C.normaliserCitation(DEMANDE)]), false, "un morceau de mot");
});
check("ROUGE — des fragments retrouvés dans l'ordre inverse ne font pas une citation ; dans l'ordre du message, si", () => {
  const n = [C.normaliserCitation(DEMANDE)];
  egal(C.citationRetrouvee("sans écrire de code … je choisis les marchés", n), false, "ordre inverse");
  egal(C.citationRetrouvee("je choisis les marchés … sans écrire de code", n), true, "ordre du message");
});
check("VERT — un sélecteur court (« A1 », « 321a »), un mot entier de 4 lettres et une citation à la ponctuation près restent retrouvés", () => {
  const n = [C.normaliserCitation("321a, puis A1, A2 et le TODO. Pourquoi 6 marchés et pas 7 ?")];
  egal([C.citationRetrouvee("321a", n), C.citationRetrouvee("A1", n), C.citationRetrouvee("TODO", n), C.citationRetrouvee("A1, A2", n), C.citationRetrouvee("pourquoi 6 marchés et pas 7?", n)], [true, true, true, true, true]);
  egal([C.citationRetrouvee("A", n), C.citationRetrouvee("et", n), C.citationRetrouvee("21a", n)], [false, false, false], "trop court, ou morceau de mot");
});
check("ROUGE — aucune pièce citée : la capture s'annonce entièrement déduite, en avertissement, et s'enregistre (code 0)", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const r = poser(P, P.fichier(capture()), j, 2);
  egal([r.code, r.capture.entierement_deduite], [0, true]);
  vrai(r.capture.avertissements.some((x) => /entièrement déduite/.test(x)), JSON.stringify(r.capture.avertissements));
  vrai(Object.values(r.capture.pieces).every((p) => p.marque === "deduite"), "une pièce n'est pas déduite");
});
check("VERT — les marques relayee et proxy déclarées sont gardées ; une autre marque déclarée est ignorée avec un avertissement", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const r = poser(P, P.fichier(capture({ usage: piece("la gestionnaire relit le brouillon", [], "relayee"), succes: piece("questionnaire de sortie", [], "proxy"), forme: piece("f", [], "citee") })), j, 2);
  egal([r.capture.pieces.usage.marque, r.capture.pieces.succes.marque, r.capture.pieces.forme.marque], ["relayee", "proxy", "deduite"]);
  vrai(r.capture.avertissements.some((x) => /marque « citee » ignorée/.test(x)), JSON.stringify(r.capture.avertissements));
});

// ───────────────────────── l'ordre ─────────────────────────
const tourAvec = (P, avant, apres = []) => {
  const t = P.transcript([E.humain(-0.011, "Corrige la page."), E.texte(0.5, "Je capture d'abord."), ...avant, ...apres]);
  return { t, j: P.garder(0, "Corrige la page.", { transcript: t }) };
};
check("VERT — à l'heure : aucune écriture avant la capture ; une écriture postérieure à son heure ne compte pas", () => {
  const P = poste();
  const { j } = tourAvec(P, [E.outil(1, "Read", { file_path: ECRIT_DEPOT }), E.outil(2, "Bash", { command: "git status --porcelain" })], [E.outil(20, "Write", { file_path: ECRIT_DEPOT, content: "x" })]);
  const r = poser(P, P.fichier(capture()), j, 10);
  egal([r.capture.ordre, r.capture.premiere_ecriture], ["a_l_heure", null], r.capture.ordre_motif);
});
check("ROUGE — en retard : un Write hors du dossier temporaire avant la capture, nommé comme première écriture avec son heure", () => {
  const P = poste();
  const { j } = tourAvec(P, [E.outil(2, "Read", { file_path: ECRIT_DEPOT }), E.outil(3, "Write", { file_path: ECRIT_DEPOT, content: "x" }), E.outil(4, "Bash", { command: "git commit -m correctif" })]);
  const r = poser(P, P.fichier(capture()), j, 10);
  egal(r.capture.ordre, "en_retard", r.capture.ordre_motif);
  egal(r.capture.premiere_ecriture, { quoi: `Write de ${ECRIT_DEPOT}`, ts: iso(3) });
});
check("ROUGE — en retard : un `git commit` avant la capture", () => {
  const P = poste();
  const { j } = tourAvec(P, [E.outil(3, "Bash", { command: "git -C C:/dev/projet-essai commit -m correctif" })]);
  const r = poser(P, P.fichier(capture()), j, 10);
  egal(r.capture.ordre, "en_retard", r.capture.ordre_motif);
  vrai(/git commit/.test(r.capture.premiere_ecriture.quoi), r.capture.premiere_ecriture.quoi);
});
check("ROUGE — en retard : le lancement d'un agent qui peut écrire avant la capture", () => {
  const P = poste();
  const { j } = tourAvec(P, [E.outil(3, "Agent", { subagent_type: "constructeur", description: "lot", prompt: "construis" })]);
  const r = poser(P, P.fichier(capture()), j, 10);
  egal(r.capture.ordre, "en_retard", r.capture.ordre_motif);
  vrai(/Agent lancé/.test(r.capture.premiere_ecriture.quoi), r.capture.premiere_ecriture.quoi);
});
check("VERT — un agent de lecture seule, une écriture d'un sous-agent (isSidechain), une entrée sans heure et l'appel de capture.mjs ne comptent pas", () => {
  const P = poste();
  const f = P.fichier(capture());
  const { j } = tourAvec(P, [E.outil(2, "Agent", { subagent_type: "Explore", prompt: "cherche" }), E.outil(3, "Write", { file_path: ECRIT_DEPOT, content: "x" }, { isSidechain: true }), E.sansHeure(),
    E.outil(4, "Write", { file_path: f, content: "{}" }), E.outil(5, "Bash", { command: `node "C:\\dev\\digit-ai-factory\\scripts\\capture.mjs" --poser "${f}" --message M-d1e2f3a4-1` })]);
  const r = poser(P, f, j, 10);
  egal(r.capture.ordre, "a_l_heure", `${r.capture.ordre_motif} ${JSON.stringify(r.capture.premiere_ecriture)}`);
});
check("VERT et ROUGE — un agent de lecture seule de la flotte (relecteur, explorateur, verificateur, analyste-echecs) lancé avant la capture ne compte pas ; un agent campagne, qui écrit, compte", () => {
  for (const type of ["relecteur", "explorateur", "verificateur", "analyste-echecs"]) {
    const P = poste();
    const { j } = tourAvec(P, [E.outil(2, "Agent", { subagent_type: type, description: "lecture", prompt: "lis et rends un relevé" })]);
    const r = poser(P, P.fichier(capture()), j, 10);
    egal(r.capture.ordre, "a_l_heure", `${type} : ${r.capture.ordre_motif}`);
  }
  const P = poste();
  const { j } = tourAvec(P, [E.outil(2, "Agent", { subagent_type: "campagne", description: "lot", prompt: "corrige" })]);
  egal(poser(P, P.fichier(capture()), j, 10).capture.ordre, "en_retard");
});
check("VERT — le fichier passé à --poser, écrit HORS du dossier temporaire, et l'appel de capture.mjs ne comptent pas (fonction pure) ; un autre fichier du même dossier compte", () => {
  const pose = "D:\\projet-essai\\capture.json";
  const lecture = { ok: true, coupe: false, entrees: [E.humain(-0.011, "x"), E.outil(1, "Write", { file_path: pose, content: "{}" }),
    E.outil(2, "Bash", { command: `cd D:/projet-essai && node "C:/dev/digit-ai-factory/scripts/capture.mjs" --poser "${pose}" --message M-d1e2f3a4-1 --json` })] };
  const o = C.ordreDeLaCapture({ lecture, debut: iso(0), fin: iso(10) });
  egal(o.ordre, "a_l_heure", `${o.ordre_motif} ${JSON.stringify(o.premiere_ecriture)}`);
  const autre = { ...lecture, entrees: [...lecture.entrees, E.outil(3, "Write", { file_path: "D:\\projet-essai\\page.html", content: "x" })] };
  egal(C.ordreDeLaCapture({ lecture: autre, debut: iso(0), fin: iso(10) }).ordre, "en_retard");
});
check("VERT — une écriture du tour suivant (après le message gardé suivant de la session) ne compte pas", () => {
  const P = poste();
  const t = P.transcript([E.humain(-0.011, "Premier"), E.texte(1, "ok"), E.humain(4.989, "Second"), E.outil(6, "Write", { file_path: ECRIT_DEPOT, content: "x" })]);
  const j1 = P.garder(0, "Premier", { transcript: t });
  P.garder(5, "Second", { transcript: t });
  const r = poser(P, P.fichier(capture()), j1, 10);
  egal(r.capture.ordre, "a_l_heure", r.capture.ordre_motif);
});
check("ROUGE — indéterminé, jamais à l'heure : transcription absente, illisible, sans entrée du tour", () => {
  const P = poste();
  const absente = P.garder(0, "a", { transcript: join(P.U, "absente.jsonl") });
  const sansChemin = P.garder(1, "b", { session: S2 });
  const illisible = P.garder(2, "c", { session: "a0a0a0a0-0000-4000-8000-00000000000a", transcript: P.transcript(["pas du json", "{ casse"], "illisible.jsonl") });
  const ancien = P.garder(3, "d", { session: "b0b0b0b0-0000-4000-8000-00000000000b", transcript: P.transcript([E.humain(-30, "ancien"), E.outil(-29, "Write", { file_path: ECRIT_DEPOT, content: "x" })], "ancien.jsonl") });
  const motifs = [absente, sansChemin, illisible, ancien].map((j) => poser(P, P.fichier(capture()), j, 10).capture);
  egal(motifs.map((c) => c.ordre), ["indetermine", "indetermine", "indetermine", "indetermine"]);
  vrai(/absente/.test(motifs[0].ordre_motif) && /absente/.test(motifs[1].ordre_motif), `${motifs[0].ordre_motif} | ${motifs[1].ordre_motif}`);
  vrai(/illisible/.test(motifs[2].ordre_motif), motifs[2].ordre_motif);
  vrai(/aucune entrée du tour/.test(motifs[3].ordre_motif), motifs[3].ordre_motif);
});
check("ROUGE — indéterminé : une fenêtre de lecture qui ne remonte pas avant le début du tour ; la même transcription lue en entier rend à l'heure", () => {
  const P = poste();
  const remplissage = Array.from({ length: 40 }, (_, i) => E.texte(1 + i * 0.1, `phrase de transition ${i} `.repeat(4)));
  const { t, j } = tourAvec(P, remplissage);
  const courte = poser(P, P.fichier(capture()), j, 10, { fenetre: 2000 });
  egal(courte.capture.ordre, "indetermine", courte.capture.ordre_motif);
  vrai(/fenêtre de lecture/.test(courte.capture.ordre_motif), courte.capture.ordre_motif);
  egal(C.ordreDeLaCapture({ lecture: C.lireFenetre(t), debut: iso(0), fin: iso(10) }).ordre, "a_l_heure", "lue en entier");
});
check("VERT et ROUGE — le message humain d'ouverture, écrit 0,65 s avant l'heure du hook, prouve que la transcription porte le tour (à l'heure) ; écrit 10 min avant, non (indéterminé)", () => {
  const seul = (min) => ({ ok: true, coupe: false, entrees: [E.humain(min, "Corrige la page.")] });
  egal(C.ordreDeLaCapture({ lecture: seul(-0.011), debut: iso(0), fin: iso(1) }).ordre, "a_l_heure");
  const loin = C.ordreDeLaCapture({ lecture: seul(-10), debut: iso(0), fin: iso(1) });
  egal(loin.ordre, "indetermine");
  vrai(/aucune entrée du tour/.test(loin.ordre_motif), loin.ordre_motif);
  const resultat = { ok: true, coupe: false, entrees: [{ type: "user", timestamp: iso(-0.011), message: { role: "user", content: [{ type: "tool_result", tool_use_id: "x", content: "ok" }] } }] };
  egal(C.ordreDeLaCapture({ lecture: resultat, debut: iso(0), fin: iso(1) }).ordre, "indetermine", "un résultat d'outil n'est pas un message humain");
});
check("VERT — lireFenetre lit la fin d'une transcription : la première ligne coupée est retirée, la coupure est dite", () => {
  const P = poste();
  const t = P.transcript([E.texte(1, "a".repeat(500)), E.texte(2, "b"), E.texte(3, "c")], "fenetre.jsonl");
  const l = C.lireFenetre(t, { fenetre: 320 });
  vrai(l.ok && l.coupe, JSON.stringify({ ok: l.ok, coupe: l.coupe }));
  egal(l.entrees.map((e) => e.message.content[0].text), ["b", "c"]);
  const tout = C.lireFenetre(t);
  vrai(tout.ok && !tout.coupe && tout.entrees.length === 3, "lecture entière");
  egal(C.FENETRE_OCTETS, 16 * 1024 * 1024);
});

// ───────────────────────── suite, héritage, révision ─────────────────────────
check("VERT — --suite : une pièce absente est héritée de la capture citée, et une citation se confronte au message d'origine de la chaîne", () => {
  const P = poste();
  const j1 = P.garder(0, "Refais la page d'accueil pour les gestionnaires, sans jargon.");
  const c1 = poser(P, P.fichier(capture({ usage: piece("les gestionnaires lisent", ["pour les gestionnaires"]), succes: piece("aucun jargon", ["sans jargon"]) })), j1, 2).capture;
  const j2 = P.garder(20, "Oui, garde le bleu.");
  const sansSucces = { pieces: { usage: piece("les gestionnaires, sans jargon", ["sans jargon"]), forme: piece("la page en bleu", ["garde le bleu"]) }, accord: { attendu: false, motif: "réponse reçue" } };
  const r = poser(P, P.fichier(sansSucces), j2, 22, { suite: c1.id });
  egal(r.code, 0, r.erreur);
  egal(r.capture.suite, c1.id);
  egal([r.capture.pieces.usage.marque, r.capture.pieces.forme.marque], ["citee", "citee"], "citation du message d'origine retrouvée par la chaîne");
  egal([r.capture.pieces.succes.heritee_de, r.capture.pieces.succes.marque, r.capture.pieces.succes.texte], [c1.id, "citee", "aucun jargon"]);
  egal(r.capture.pieces.questions.heritee_de, c1.id);
});
check("ROUGE — sans --suite, une pièce absente est une erreur d'usage (code 2) ; --suite vers une capture inconnue aussi", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const r = poser(P, P.fichier({ pieces: { usage: piece("u") }, accord: { attendu: false, motif: "" } }), j, 2);
  egal(r.code, 2);
  vrai(/pièce absente/.test(r.erreur), r.erreur);
  const s = poser(P, P.fichier(capture()), j, 3, { suite: "C-00000000-9" });
  egal(s.code, 2);
  vrai(/C-00000000-9/.test(s.erreur), s.erreur);
});
check("VERT — une seconde capture pour un même message est une révision : revision_de nomme la première, l'ordre se juge sur elle", () => {
  const P = poste();
  const { j } = tourAvec(P, [], [E.outil(3, "Write", { file_path: ECRIT_DEPOT, content: "x" })]);
  const premiere = poser(P, P.fichier(capture()), j, 2).capture;
  const revision = poser(P, P.fichier(capture()), j, 5).capture;
  egal([premiere.ordre, premiere.revision_de], ["a_l_heure", null]);
  egal([revision.revision_de, revision.ordre], [premiere.id, "a_l_heure"]);
  egal(revision.id, "C-d1e2f3a4-2");
  vrai(/révision/.test(revision.ordre_motif), revision.ordre_motif);
});

// ───────────────────────── l'enregistrement et la ligne de commande ─────────────────────────
check("VERT — l'enregistrement porte ses champs dans l'ordre du contrat, la demande mot pour mot, et s'écrit au fichier de la session", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const r = poser(P, P.fichier({ ...capture(), demande: "un autre texte que la session voudrait faire passer" }), j, 2);
  egal(Object.keys(r.capture), ["v", "id", "ts", "message", "session", "projet", "suite", "revision_de", "demande", "pieces", "parties_prenantes", "accord",
    "entierement_deduite", "ordre", "ordre_motif", "premiere_ecriture", "avertissements"]);
  egal([r.capture.v, r.capture.id, r.capture.ts, r.capture.message, r.capture.session, r.capture.projet], [1, "C-d1e2f3a4-1", iso(2), j, S, "C:\\dev\\projet-essai"]);
  egal(r.capture.demande, DEMANDE, "la demande enregistrée est le message gardé");
  vrai(r.capture.avertissements.some((x) => /champ « demande » ignoré/.test(x)), JSON.stringify(r.capture.avertissements));
  const lignes = readFileSync(join(P.U, "captures", "captures", `${S}.jsonl`), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  egal(lignes.map((l) => l.id), ["C-d1e2f3a4-1"]);
});
check("VERT — CLI --poser : code 0, la capture en 5 lignes avec son identifiant, son heure et son ordre ; --json rend l'enregistrement ; --lire la réaffiche", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const p = cli(P, "--poser", P.fichier(capture({ usage: piece("choisir les marchés", ["je choisis les marchés à couvrir"]) })), "--message", j);
  egal(p.status, 0, p.stderr);
  const l = p.stdout.split("\n");
  vrai(/^Capture C-d1e2f3a4-1 · \d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2} · message M-d1e2f3a4-1 · ordre : /.test(l[0]), l[0]);
  egal(l.slice(1, 6).map((x) => x.split(" : ")[0]), ["Usage", "Critère de succès", "Forme du livrable", "Questions à rejouer", "Accord"]);
  vrai(/\(citée\)/.test(l[1]) && /\(déduite\)/.test(l[2]), `${l[1]} | ${l[2]}`);
  const js = cli(P, "--poser", P.fichier(capture()), "--message", j, "--json");
  egal(js.status, 0, js.stderr);
  egal(JSON.parse(js.stdout).revision_de, "C-d1e2f3a4-1");
  const lu = cli(P, "--lire", "C-d1e2f3a4-1");
  egal(lu.status, 0, lu.stderr);
  vrai(lu.stdout.split("\n")[0].startsWith("Capture C-d1e2f3a4-1 · "), lu.stdout);
  egal(cli(P, "--lire", "C-d1e2f3a4-9").status, 2);
});
check("ROUGE — CLI : jeton inconnu, jeton absent, fichier illisible, pièce absente, mode absent : code 2", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const bon = P.fichier(capture());
  egal(cli(P, "--poser", bon, "--message", "M-d1e2f3a4-7").status, 2, "jeton inconnu");
  egal(cli(P, "--poser", bon).status, 2, "jeton absent");
  egal(cli(P, "--poser", P.fichier("{ pas du json"), "--message", j).status, 2, "fichier illisible");
  egal(cli(P, "--poser", join(P.U, "n-existe-pas.json"), "--message", j).status, 2, "fichier absent");
  egal(cli(P, "--poser", P.fichier({ pieces: {} }), "--message", j).status, 2, "pièces absentes");
  egal(cli(P).status, 2, "aucun mode");
  egal(cli(P, "--bidon").status, 2, "option inconnue");
});
check("ROUGE — CLI : un dossier de l'utilisateur où la capture ne s'écrit pas rend le code 1", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  writeFileSync(join(P.U, "captures", "captures"), "un fichier à la place du dossier\n");
  const p = cli(P, "--poser", P.fichier(capture()), "--message", j);
  egal(p.status, 1, p.stdout + p.stderr);
  vrai(/dossier de l'utilisateur (?:illisible|non inscriptible)/.test(p.stderr), `le code 1 ne dit pas sa cause : ${p.stderr}`);
});
check("VERT — CLI --gabarit : le modèle JSON du fichier de capture, lisible, aux 4 pièces", () => {
  const p = cli(poste(), "--gabarit");
  egal(p.status, 0, p.stderr);
  const g = JSON.parse(p.stdout);
  // Version 1.1.0 (ISTO 3.2, vague B) : le modèle porte aussi le fil, rempli dans le même fichier que la capture.
  egal(Object.keys(g), ["pieces", "accord", "parties_prenantes", "fil"]);
  egal(Object.keys(g.pieces), ["usage", "succes", "forme", "questions"]);
  egal(g.pieces.usage, { texte: "", citations: [] });
  egal(g.parties_prenantes, []);
});

// ───────────────────────── les tours et le relevé ─────────────────────────
check("ROUGE — --tours voit un tour de travail sans capture (« aucune »), et un tour sans transcription est indéterminé", () => {
  const P = poste();
  const t = P.transcript([E.humain(-0.011, "Ajoute le filtre.", { entrypoint: "cli" }), E.outil(2, "Write", { file_path: ECRIT_DEPOT, content: "x" })]);
  const j = P.garder(0, "Ajoute le filtre.", { transcript: t });
  const sans = P.garder(30, "Autre session", { session: S2 });
  const lignes = C.tours(P.U);
  const t1 = lignes.find((x) => x.jeton === j), t2 = lignes.find((x) => x.jeton === sans);
  egal([t1.a_ecrit, t1.capture, t1.interactif, t1.premiere_ecriture?.quoi], [true, null, true, `Write de ${ECRIT_DEPOT}`]);
  egal([t2.a_ecrit, t2.interactif], [null, null]);
  const p = cli(P, "--tours");
  egal(p.status, 0, p.stderr);
  vrai(p.stdout.includes(j) && /aucune/.test(p.stdout) && /indéterminé/.test(p.stdout), p.stdout);
  const d = cli(P, "--tours", "--derniers", "1", "--json");
  egal(JSON.parse(d.stdout).tours.map((x) => x.jeton), [sans]);
  vrai(/1 tour\(s\) affiché\(s\) sur 2/.test(cli(P, "--tours", "--derniers", "1").stdout), "le total n'est pas dit à côté de la borne");
});
// Le relevé lit des enregistrements fabriqués : 3 mois, une session par mois, 10 tours de travail en octobre et en novembre, 3 en décembre.
function posteDeReleve() {
  const P = poste();
  const mois = [["2026-10", 10, 8], ["2026-11", 10, 7], ["2026-12", 3, 3]];
  const captures = [];
  mois.forEach(([m, nb, aLHeure], k) => {
    const session = `${["10", "11", "12"][k]}aaaaaa-0000-4000-8000-00000000000${k}`;
    const jour = (i) => new Date(`${m}-${String(5 + i).padStart(2, "0")}T10:00:00.000Z`);
    const entrees = [];
    for (let i = 0; i < nb; i++) {
      const d = jour(i);
      entrees.push({ type: "user", timestamp: new Date(d.getTime() - 650).toISOString(), entrypoint: "cli", message: { role: "user", content: `demande ${i}` } });
      entrees.push({ type: "assistant", timestamp: new Date(d.getTime() + 120000).toISOString(), message: { id: `r${k}${i}`, role: "assistant", content: [{ type: "tool_use", id: `w${k}${i}`, name: "Write", input: { file_path: ECRIT_DEPOT, content: "x" } }] } });
    }
    const t = P.transcript(entrees, `${session}.jsonl`);
    for (let i = 0; i < nb; i++) {
      const j = garderMessage({ message: `demande ${i}`, sessionId: session, transcript: t, projet: "C:\\dev\\projet-essai", env: P.env, maintenant: jour(i) }).id;
      captures.push({ v: 1, id: `C-${session.slice(0, 8)}-${i + 1}`, ts: new Date(jour(i).getTime() + 60000).toISOString(), message: j, session, revision_de: null,
        entierement_deduite: i === 0, ordre: i < aLHeure ? "a_l_heure" : "en_retard" });
      if (i === 1) captures.push({ v: 1, id: `C-${session.slice(0, 8)}-r`, ts: new Date(jour(i).getTime() + 90000).toISOString(), message: j, session, revision_de: `C-${session.slice(0, 8)}-${i + 1}`, entierement_deduite: false, ordre: "a_l_heure" });
    }
    mkdirSync(join(P.U, "captures", "captures"), { recursive: true });
    writeFileSync(join(P.U, "captures", "captures", `${session}.jsonl`), captures.filter((c) => c.session === session).map((c) => JSON.stringify(c)).join("\n") + "\n");
  });
  return P;
}
check("VERT — relevé mensuel : tours de travail, captures, à l'heure, en retard, déduites, taux, et le seuil tenu à 8 sur 10, non tenu à 7 sur 10, indéterminé sous 10", () => {
  const r = C.releve(posteDeReleve().U);
  egal(r.mois.map((m) => m.mois), ["2026-10", "2026-11", "2026-12"]);
  const [oct, nov, dec] = r.mois;
  egal([oct.tours, oct.tours_de_travail, oct.tours_indetermines, oct.captures, oct.revisions, oct.a_l_heure, oct.en_retard, oct.indeterminees, oct.entierement_deduites], [10, 10, 0, 10, 1, 8, 2, 0, 1]);
  egal([oct.taux_a_l_heure_captures, oct.taux_a_l_heure_tours_de_travail, oct.seuil], [0.8, 0.8, "tenu"]);
  egal([oct.travail_a_l_heure, oct.travail_en_retard, oct.travail_ordre_indetermine, oct.travail_sans_capture], [8, 2, 0, 0], "les tours de travail d'octobre, par état de leur capture");
  egal([nov.a_l_heure, nov.taux_a_l_heure_captures, nov.seuil], [7, 0.7, "non tenu"]);
  egal([dec.captures, dec.seuil], [3, "indéterminé"]);
  egal([r.total.captures, r.total.a_l_heure, r.total.seuil], [23, 18, "non tenu"]);
});
check("ROUGE — le seuil se compte sur les tours de travail : 10 captures à l'heure pour 20 tours de travail ne le tiennent pas, 9 tours de travail tous à l'heure restent indéterminés", () => {
  const P = poste();
  const fabriquer = (mois, session, nbTours, nbCaptures) => {
    const jour = (i) => new Date(`${mois}-${String(3 + i).padStart(2, "0")}T10:00:00.000Z`);
    const entrees = [];
    for (let i = 0; i < nbTours; i++) {
      entrees.push({ type: "user", timestamp: new Date(jour(i).getTime() - 650).toISOString(), entrypoint: "cli", message: { role: "user", content: `demande ${i}` } });
      entrees.push({ type: "assistant", timestamp: new Date(jour(i).getTime() + 120000).toISOString(), message: { id: `s${session.slice(0, 2)}${i}`, role: "assistant", content: [{ type: "tool_use", id: `v${session.slice(0, 2)}${i}`, name: "Write", input: { file_path: ECRIT_DEPOT, content: "x" } }] } });
    }
    const t = P.transcript(entrees, `${session}.jsonl`);
    const captures = [];
    for (let i = 0; i < nbTours; i++) {
      const j = garderMessage({ message: `demande ${i}`, sessionId: session, transcript: t, projet: "C:\\dev\\projet-essai", env: P.env, maintenant: jour(i) }).id;
      if (i < nbCaptures) captures.push({ v: 1, id: `C-${session.slice(0, 8)}-${i + 1}`, ts: new Date(jour(i).getTime() + 60000).toISOString(), message: j, session, revision_de: null, entierement_deduite: false, ordre: "a_l_heure" });
    }
    mkdirSync(join(P.U, "captures", "captures"), { recursive: true });
    writeFileSync(join(P.U, "captures", "captures", `${session}.jsonl`), captures.map((c) => JSON.stringify(c)).join("\n") + "\n");
  };
  fabriquer("2027-01", "21cccccc-0000-4000-8000-000000000021", 20, 10);
  fabriquer("2027-02", "22dddddd-0000-4000-8000-000000000022", 9, 9);
  const [jan, fev] = C.releve(P.U).mois;
  egal([jan.tours_de_travail, jan.captures, jan.a_l_heure, jan.taux_a_l_heure_captures, jan.taux_a_l_heure_tours_de_travail, jan.seuil], [20, 10, 10, 1, 0.5, "non tenu"]);
  egal([fev.tours_de_travail, fev.captures, fev.taux_a_l_heure_tours_de_travail, fev.seuil], [9, 9, 1, "indéterminé"]);
  egal([jan.travail_a_l_heure, jan.travail_en_retard, jan.travail_ordre_indetermine, jan.travail_sans_capture], [10, 0, 0, 10], "les 20 tours de travail de janvier, par état de leur capture");
});
check("VERT — le relevé en texte nomme ses colonnes en entier, et chaque ligne compte les tours de travail par état de leur capture (test du lecteur du 23/12/2026)", () => {
  const lignes = C.formaterReleve(C.releve(posteDeReleve().U)).split("\n");
  vrai(/^Seuil : « 8 captures sur 10 précèdent la première écriture », compté sur les tours de travail, jugé dès 10 tours de travail\.$/.test(lignes[1]), lignes[1]);
  const cellules = (l) => l.split("|").map((x) => x.trim());
  // Second passage du lecteur : « tours non jugés » se lit contre les messages gardés, pas contre les tours de travail ; la colonne de référence le précède.
  egal(cellules(lignes[2]), ["mois", "messages gardés", "tours de travail", "capture à l'heure", "capture en retard", "capture à l'ordre indéterminé", "sans capture", "taux à l'heure", "seuil", "captures entièrement déduites", "tours non jugés"]);
  egal(cellules(lignes[3]), ["2026-10", "10", "10", "8", "2", "0", "0", "80.0 %", "tenu", "1", "0"]);
  egal(cellules(lignes[4]).slice(0, 9), ["2026-11", "10", "10", "7", "3", "0", "0", "70.0 %", "non tenu"]);
  egal(cellules(lignes[6])[0], "total");
  vrai(lignes.some((l) => /Un message gardé ouvre un tour\./.test(l) && /Tour non jugé : [^.]*il ne compte pas dans les tours de travail/.test(l)), lignes[lignes.length - 1]);
  vrai(lignes.some((l) => /^Tours avec une capture : 23 ; révisions : 3\./.test(l)), lignes.slice(-3).join(" | "));
});
check("VERT — relevé : --depuis et --jusqua bornent la plage ; un tour d'une session non interactive n'est pas un tour de travail", () => {
  const P = posteDeReleve();
  egal(C.releve(P.U, { depuis: "2026-11", jusqua: "2026-11" }).mois.map((m) => m.mois), ["2026-11"]);
  const session = "13bbbbbb-0000-4000-8000-000000000009";
  const d = new Date("2026-12-20T10:00:00.000Z");
  const t = P.transcript([{ type: "user", timestamp: new Date(d.getTime() - 650).toISOString(), entrypoint: "sdk-cli", message: { role: "user", content: "lot" } },
    { type: "assistant", timestamp: new Date(d.getTime() + 60000).toISOString(), message: { id: "x", role: "assistant", content: [{ type: "tool_use", id: "y", name: "Write", input: { file_path: ECRIT_DEPOT, content: "x" } }] } }], `${session}.jsonl`);
  garderMessage({ message: "lot", sessionId: session, transcript: t, projet: "C:\\dev\\projet-essai", env: P.env, maintenant: d });
  const dec = C.releve(P.U).mois.find((m) => m.mois === "2026-12");
  egal([dec.tours, dec.tours_de_travail], [4, 3]);
});
check("VERT — CLI --releve : code 0, JSON lisible ; sans aucun message gardé, il le dit et rend une liste de mois vide", () => {
  const p = cli(posteDeReleve(), "--releve", "--json");
  egal(p.status, 0, p.stderr);
  egal(JSON.parse(p.stdout).mois.length, 3);
  const t = cli(posteDeReleve(), "--releve");
  vrai(/8 captures sur 10/.test(t.stdout) && /tenu/.test(t.stdout), t.stdout);
  const vide = cli(poste(), "--releve", "--json");
  egal(vide.status, 0, vide.stderr);
  const j = JSON.parse(vide.stdout);
  egal([j.messages_gardes, j.mois], [0, []]);
  vrai(/aucun message gardé/.test(cli(poste(), "--releve").stdout), "le relevé vide ne le dit pas");
  egal(cli(poste(), "--releve", "--depuis", "2026-13").status, 2);
});

check("VERT — de bout en bout : le hook réel garde le message et donne le jeton ; la commande que cite son rappel enregistre la capture du tour", () => {
  const P = poste();
  const projet = mkdtempSync(join(tmpdir(), "capture-projet-"));
  mkdirSync(join(projet, ".git")); mkdirSync(join(projet, "references")); writeFileSync(join(projet, "references", "INTENTION.md"), "# fixture\n");
  const demande = "Corrige le pied de page : le lien des mentions légales est cassé.";
  const t = P.transcript([{ type: "user", timestamp: new Date(Date.now() - 650).toISOString(), entrypoint: "cli", message: { role: "user", content: demande } }], "e2e.jsonl");
  const env = { ...process.env, ...P.env }; delete env.CLAUDE_PROJECT_DIR; delete env.FORGE_SANS_OBSERVATION;
  const hook = spawnSync(process.execPath, [join(dirname(SCRIPT), "..", "oracles", "hook-lexique.mjs")], { encoding: "utf8", cwd: projet, env,
    input: JSON.stringify({ hook_event_name: "UserPromptSubmit", session_id: S, transcript_path: t, prompt: demande, cwd: projet }) });
  const rappel = hook.stdout.split("\n").find((l) => l.startsWith("[isto]")) || "";
  const m = /node "([^"]+)" --poser <fichier\.json de ton dossier temporaire> --message (M-[\w-]+) /.exec(rappel);
  vrai(m, `rappel sans commande ni jeton : ${hook.stdout} ${hook.stderr}`);
  egal([m[1], m[2]], [SCRIPT, "M-d1e2f3a4-1"], "la commande citée est ce script, le jeton celui du message gardé");
  const p = spawnSync(process.execPath, [m[1], "--poser", P.fichier(capture({ usage: piece("le lien des mentions légales", ["le lien des mentions légales est cassé"]) })), "--message", m[2]], { encoding: "utf8", env });
  egal(p.status, 0, p.stderr);
  vrai(p.stdout.startsWith(`Capture C-d1e2f3a4-1 · `) && /ordre : à l'heure/.test(p.stdout.split("\n")[0]) && /\(citée\)/.test(p.stdout.split("\n")[1]), p.stdout);
});
// ───────────────────────── sujet 1 (vague B) : le jugement d'un tour, enregistré à son premier jugement ─────────────────────────
// Le fait : le 24/12/2026, 2 tours jugés la veille sont devenus « non jugés », leur transcription ayant dépassé la fenêtre de 16 Mo.
const deuxTours = (P) => {
  const t = P.transcript([E.humain(-0.011, "Premier", { entrypoint: "cli" }), E.outil(1, "Write", { file_path: ECRIT_DEPOT, content: "x" }),
    E.humain(4.989, "Second", { entrypoint: "cli" }), E.texte(5.5, "Je capture d'abord, sans écrire.")]);
  return { t, j1: P.garder(0, "Premier", { transcript: t }), j2: P.garder(5, "Second", { transcript: t }) };
};
const jugementsDe = (P, session = S) => readFileSync(join(P.U, "captures", "jugements", `${session}.jsonl`), "utf8").trim().split("\n").map((l) => JSON.parse(l));
check("ROUGE puis VERT — un tour jugé une fois le reste : --tours enregistre le jugement d'un tour clos ; quand la fenêtre ne le couvre plus, --tours et --releve le relisent au lieu de « non jugé »", () => {
  const P = poste();
  const { j1, j2 } = deuxTours(P);
  egal(C.tours(P.U, { fenetre: 200 }).find((x) => x.jeton === j1).a_ecrit, null, "sans jugement enregistré, la fenêtre trop courte laisse le tour non jugé");
  C.tours(P.U, { enregistrer: true, maintenant: a(10) });
  egal(jugementsDe(P).map((j) => [j.jeton, j.a_ecrit, j.clos, j.source]), [[j1, true, true, "tours"]], "seul le tour clos qui a écrit s'enregistre");
  const apres = C.tours(P.U, { fenetre: 200 });
  const t1 = apres.find((x) => x.jeton === j1), t2 = apres.find((x) => x.jeton === j2);
  egal([t1.a_ecrit, t1.premiere_ecriture, t1.interactif, t1.jugement], [true, { quoi: `Write de ${ECRIT_DEPOT}`, ts: iso(1) }, true, "enregistre"]);
  egal([t2.a_ecrit, t2.jugement], [null, "indetermine"], "un tour encore ouvert qui n'a pas écrit ne s'enregistre pas « non » : il reste indéterminé");
  const r = C.releve(P.U, { fenetre: 200 });
  egal([r.total.tours, r.total.tours_de_travail, r.total.tours_indetermines], [2, 1, 1]);
});
check("ROUGE puis VERT — --poser enregistre le jugement des tours clos de sa session : la transcription disparue, --tours relit le tour qui a écrit", () => {
  const P = poste();
  const { t, j1, j2 } = deuxTours(P);
  const r = poser(P, P.fichier(capture()), j2, 6);
  egal([r.code, r.capture.ordre], [0, "a_l_heure"], r.erreur || r.capture?.ordre_motif);
  rmSync(t);
  const x = C.tours(P.U);
  const t1 = x.find((y) => y.jeton === j1), t2 = x.find((y) => y.jeton === j2);
  egal([t1.a_ecrit, t1.premiere_ecriture?.quoi, t1.jugement], [true, `Write de ${ECRIT_DEPOT}`, "enregistre"]);
  egal([t2.capture, t2.ordre, t2.a_ecrit], [r.capture.id, "a_l_heure", null]);
  egal(jugementsDe(P).map((j) => [j.jeton, j.source]), [[j1, "poser"]]);
});
check("ROUGE puis VERT — un ordre « indéterminé » enregistré se remplace par un ordre lu ; un jugement lu ne se dégrade jamais, même la transcription disparue, et la capture n'est pas réécrite", () => {
  const P = poste();
  const t = P.transcript([E.humain(-0.011, "Corrige la page.", { entrypoint: "cli" }), E.texte(1, "Je capture."), E.outil(3, "Write", { file_path: ECRIT_DEPOT, content: "x" })]);
  const j = P.garder(0, "Corrige la page.", { transcript: t });
  mkdirSync(join(P.U, "captures", "captures"), { recursive: true });
  const fichierCaptures = join(P.U, "captures", "captures", `${S}.jsonl`);
  writeFileSync(fichierCaptures, JSON.stringify({ v: 1, id: "C-d1e2f3a4-1", ts: iso(2), message: j, session: S, revision_de: null, entierement_deduite: false,
    ordre: "indetermine", ordre_motif: "aucune entrée du tour dans la transcription", premiere_ecriture: null }) + "\n");
  const lu = C.tours(P.U, { enregistrer: true, maintenant: a(10) }).find((x) => x.jeton === j);
  egal([lu.ordre, lu.a_ecrit], ["a_l_heure", true], "l'ordre se rejuge sur la transcription qui porte maintenant le tour");
  rmSync(t);
  const plusTard = C.tours(P.U).find((x) => x.jeton === j);
  egal([plusTard.ordre, plusTard.a_ecrit, plusTard.premiere_ecriture?.ts, plusTard.jugement], ["a_l_heure", true, iso(3), "enregistre"], "le jugement lu reste");
  egal(readFileSync(fichierCaptures, "utf8").trim().split("\n").length, 1, "la capture n'est pas réécrite");
});
check("VERT et ROUGE — les appels --tours et --releve enregistrent les jugements ; releve() appelé sans option, comme par premier-coup-juste, n'écrit rien", () => {
  for (const mode of ["--tours", "--releve"]) {
    const P = poste();
    deuxTours(P);
    C.releve(P.U);
    vrai(!existsSync(join(P.U, "captures", "jugements")), "releve() sans option a écrit un jugement");
    const p = cli(P, mode);
    egal(p.status, 0, p.stderr);
    vrai(existsSync(join(P.U, "captures", "jugements", `${S}.jsonl`)) && jugementsDe(P).every((j) => j.source === mode.slice(2)), `${mode} n'a rien enregistré`);
  }
});
check("VERT — une capture de la version 1.0.1 se relit : --lire en texte et en JSON (fil null), le relevé garde ses comptes et ne compte aucun fil", () => {
  const P = posteDeReleve();
  const r = C.releve(P.U);
  egal([r.total.captures, r.total.a_l_heure, r.total.tours_de_travail, r.total.captures_avec_fil], [23, 18, 23, 0]);
  const js = cli(P, "--lire", "C-10aaaaaa-1", "--json");
  egal(js.status, 0, js.stderr);
  egal([JSON.parse(js.stdout).id, JSON.parse(js.stdout).fil], ["C-10aaaaaa-1", null]);
  const tx = cli(P, "--lire", "C-10aaaaaa-1");
  egal(tx.status, 0, tx.stderr);
  vrai(/^Fil : aucun enregistré pour cette capture\.$/m.test(tx.stdout), tx.stdout);
});

// ───────────────────────── sujet 2 (vague B) : le fil enregistré avec la capture ─────────────────────────
const ligneFil = (n, pieces, strategie, choix, operations, plus = {}) => ({ n, pieces, strategie, tactique: { choix, raison: "", ecarte: "" }, operations, ...plus });
const FIL = { lignes: [ligneFil("F1", ["usage", "succes"], "la gestionnaire choisit ses marchés", "comparer 6 marchés", ["1 tableau", "3 constats"]),
  ligneFil("F2", ["questions"], "elle sait pourquoi pas 7", "partir des refus passés", ["1 section"])], contraintes: [], non_objectifs: ["la version stable"] };
const ecritALaMinute = (P, minute) => {
  const t = P.transcript([E.humain(-0.011, "Refais la page.", { entrypoint: "cli" }), E.texte(1, "Une question d'abord."),
    E.humain(9.989, "Oui, garde le bleu.", { entrypoint: "cli" }), E.texte(11, "Je pose le fil."), E.outil(minute, "Write", { file_path: ECRIT_DEPOT, content: "x" })]);
  const j1 = P.garder(0, "Refais la page.", { transcript: t });
  const c1 = poser(P, P.fichier(capture({}, { accord: { attendu: true, motif: "une question posée au demandeur" } })), j1, 2).capture;
  return { t, j1, c1, j2: P.garder(10, "Oui, garde le bleu.", { transcript: t }) };
};
check("VERT — --poser avec un fil : le fil s'enregistre dans le même appel, rattaché à la capture et à son ordre ; --lire le rend avec la capture, en texte et en JSON", () => {
  const P = poste();
  const { j } = tourAvec(P, [], [E.outil(20, "Write", { file_path: ECRIT_DEPOT, content: "x" })]);
  const r = poser(P, P.fichier(capture({}, { fil: FIL })), j, 10);
  egal(r.code, 0, r.erreur);
  vrai(r.fil, "aucun fil rendu par poserCapture");
  egal([r.fil.id, r.fil.capture, r.fil.type, r.fil.message, r.fil.ordre, r.fil.avertissements], ["F-d1e2f3a4-1", r.capture.id, "fil", j, "a_l_heure", []]);
  egal(r.fil.lignes.map((l) => [l.n, l.marque]), [["F1", "initiale"], ["F2", "initiale"]]);
  egal(readFileSync(join(P.U, "captures", "fils", `${S}.jsonl`), "utf8").trim().split("\n").length, 1);
  egal(Object.keys(r.capture).includes("fil"), false, "la ligne de capture garde son format 1.0.1");
  const lu = cli(P, "--lire", r.capture.id);
  egal(lu.status, 0, lu.stderr);
  vrai(/^Fil de C-d1e2f3a4-1 · fil F-d1e2f3a4-1 · enregistré le \d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2} · ordre : à l'heure/m.test(lu.stdout), lu.stdout);
  vrai(/^F1 · sert : usage, critère de succès · stratégie : la gestionnaire choisit ses marchés · tactique : comparer 6 marchés · opérations : 1 tableau ; 3 constats$/m.test(lu.stdout), lu.stdout);
  vrai(/^Contraintes : aucun$/m.test(lu.stdout) && /^Non-objectifs : la version stable$/m.test(lu.stdout), lu.stdout);
  const js = JSON.parse(cli(P, "--lire", r.capture.id, "--json").stdout);
  egal([js.id, js.fil.capture, js.fil.en_vigueur.map((l) => l.n), js.fil.contraintes, js.fil.non_objectifs, js.fil.evenements.length], [r.capture.id, r.capture.id, ["F1", "F2"], [], ["la version stable"], 1]);
});
check("VERT et ROUGE — --fil après une capture qui pose une question : le fil se rattache à la capture d'origine, son ordre se juge sur le tour de --message (à l'heure avant toute écriture, en retard après) ; ordreDuFil le rend par tour", () => {
  const P = poste();
  const { j1, c1, j2 } = ecritALaMinute(P, 13);
  const f = C.poserFil({ dir: P.U, fichier: P.fichier({ fil: FIL }), jeton: j2, capture: c1.id, maintenant: a(12) });
  egal(f.code, 0, f.erreur);
  egal([f.fil.capture, f.fil.message, f.fil.type, f.fil.ordre], [c1.id, j2, "fil", "a_l_heure"], f.fil.ordre_motif);
  egal([C.ordreDuFil(P.U, j2).fil, C.ordreDuFil(P.U, j2).ordre, C.ordreDuFil(P.U, j2).capture], [f.fil.id, "a_l_heure", null]);
  egal([C.ordreDuFil(P.U, j1).fil, C.ordreDuFil(P.U, j1).ordre, C.ordreDuFil(P.U, j1).fil_de_la_capture], [null, null, f.fil.id], "aucun fil enregistré dans le tour de la question");
  const P2 = poste();
  const d = ecritALaMinute(P2, 11.5);
  const g = C.poserFil({ dir: P2.U, fichier: P2.fichier({ fil: FIL }), jeton: d.j2, capture: d.c1.id, maintenant: a(12) });
  egal(g.fil.ordre, "en_retard", g.fil.ordre_motif);
  egal(g.fil.premiere_ecriture, { quoi: `Write de ${ECRIT_DEPOT}`, ts: iso(11.5) });
  egal(C.ordreDuFil(P2.U, d.j2).ordre, "en_retard");
});
check("VERT — une révision s'ajoute, datée, marquée « révisée » ou « ajout », sans effacer la ligne qu'elle reprend ; --lire rend les deux versions, et le fil en vigueur", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const c = poser(P, P.fichier(capture({}, { fil: FIL })), j, 2).capture;
  const rev = C.poserFil({ dir: P.U, fichier: P.fichier({ lignes: [ligneFil("F2", ["questions"], "elle sait pourquoi pas 7, chiffres à l'appui", "partir des refus passés", ["1 section", "1 tableau des refus"]),
    ligneFil("", ["succes"], "un orphelin relevé au test du lecteur", "le garder", ["1 annexe"])] }), jeton: j, capture: c.id, maintenant: a(30) });
  egal(rev.code, 0, rev.erreur);
  egal([rev.fil.type, rev.fil.lignes.map((l) => [l.n, l.marque])], ["revision", [["F2", "revisee"], ["F3", "ajout"]]]);
  const fil = C.filDeLaCapture(P.U, c.id);
  egal(fil.lignes.map((l) => [l.n, l.marque]), [["F1", "initiale"], ["F2", "initiale"], ["F2", "revisee"], ["F3", "ajout"]]);
  // l'ordre du fil est celui de son premier enregistrement (ici sans transcription : indéterminé, jamais à l'heure)
  egal([fil.en_vigueur.map((l) => [l.n, l.operations.length]), fil.revisions, fil.ordre, fil.id], [[["F1", 2], ["F2", 2], ["F3", 1]], 1, "indetermine", "F-d1e2f3a4-1"]);
  egal(fil.non_objectifs, ["la version stable"], "une révision sans non-objectifs les garde");
  const lu = cli(P, "--lire", c.id).stdout;
  vrai(/^F2 · sert : questions à rejouer · stratégie : elle sait pourquoi pas 7 ·/m.test(lu) && /^F2 révisée le \d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2} · sert : questions à rejouer · stratégie : elle sait pourquoi pas 7, chiffres/m.test(lu), lu);
  vrai(/^F3 ajout le \d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2} · sert : critère de succès/m.test(lu), lu);
});
check("VERT — --gabarit montre le fil ; des contraintes ou des non-objectifs vides ou absents se lisent « aucun » ; le fil du gabarit laissé vide ne s'enregistre pas", () => {
  const g = JSON.parse(cli(poste(), "--gabarit").stdout);
  egal([Object.keys(g.fil), Object.keys(g.fil.lignes[0]), g.fil.lignes[0].tactique], [["lignes", "contraintes", "non_objectifs"], ["n", "pieces", "strategie", "tactique", "operations", "partie_prenante"], { choix: "", raison: "", ecarte: "" }]);
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const r = poser(P, P.fichier(capture({}, { fil: { lignes: FIL.lignes } })), j, 2);
  egal([r.fil.contraintes, r.fil.non_objectifs], [[], []]);
  const t = C.afficherFil(C.filDeLaCapture(P.U, r.capture.id));
  vrai(/^Contraintes : aucun$/m.test(t) && /^Non-objectifs : aucun$/m.test(t), t);
  const vide = poser(P, P.fichier({ ...capture(), fil: g.fil }), P.garder(5, "Autre demande"), 6);
  egal([vide.code, vide.fil], [0, null]);
  vrai(vide.capture.avertissements.some((x) => /fil sans ligne remplie/.test(x)), JSON.stringify(vide.capture.avertissements));
});
check("VERT — --releve compte les captures qui portent un fil (JSON par mois et au total, une ligne en texte)", () => {
  const P = poste();
  const j1 = P.garder(0, DEMANDE);
  poser(P, P.fichier(capture({}, { fil: FIL })), j1, 2);
  poser(P, P.fichier(capture()), P.garder(30, "Autre demande"), 32);
  const r = C.releve(P.U);
  egal([r.total.captures, r.total.captures_avec_fil, r.mois[0].captures_avec_fil], [2, 1, 1]);
  vrai(/^Captures qui portent un fil : 1 sur 2\.$/m.test(C.formaterReleve(r)), C.formaterReleve(r));
});
check("VERT — le fichier passé à --fil et l'appel de capture.mjs --fil ne comptent pas comme écriture ; un autre fichier du même dossier, si", () => {
  const pose = "D:\\projet-essai\\fil.json";
  const lecture = { ok: true, coupe: false, entrees: [E.humain(-0.011, "x"), E.outil(1, "Write", { file_path: pose, content: "{}" }),
    E.outil(2, "Bash", { command: `node "C:/dev/digit-ai-factory/scripts/capture.mjs" --fil "${pose}" --message M-d1e2f3a4-2 --capture C-d1e2f3a4-1` })] };
  const o = C.ordreDeLaCapture({ lecture, debut: iso(0), fin: iso(10) });
  egal(o.ordre, "a_l_heure", `${o.ordre_motif} ${JSON.stringify(o.premiere_ecriture)}`);
  const autre = { ...lecture, entrees: [...lecture.entrees, E.outil(3, "Write", { file_path: "D:\\projet-essai\\page.html", content: "x" })] };
  egal(C.ordreDeLaCapture({ lecture: autre, debut: iso(0), fin: iso(10) }).ordre, "en_retard");
});
check("ROUGE — ordreDuFil : null sans fil enregistré dans le tour ; indéterminé sur une trace incomplète, jamais à l'heure", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE, { transcript: join(P.U, "absente.jsonl") });
  const c = poser(P, P.fichier(capture()), j, 2).capture;
  egal([C.ordreDuFil(P.U, j).fil, C.ordreDuFil(P.U, j).ordre], [null, null]);
  const f = C.poserFil({ dir: P.U, fichier: P.fichier({ fil: FIL }), jeton: j, maintenant: a(3) });
  egal([f.code, f.fil?.ordre, f.fil?.capture], [0, "indetermine", c.id], f.erreur);
  const o = C.ordreDuFil(P.U, j);
  egal([o.fil, o.ordre, o.capture, o.type], [f.fil.id, "indetermine", c.id, "fil"]);
  vrai(/absente/.test(o.ordre_motif), o.ordre_motif);
});
check("ROUGE — CLI --fil : sans --message, aucune capture pour le message, capture inconnue, fichier illisible : code 2 ; avec une capture, code 0 et le fil affiché", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const f = P.fichier({ fil: FIL });
  egal(cli(P, "--fil", f).status, 2, "sans --message");
  egal(cli(P, "--fil", f, "--message", j).status, 2, "aucune capture pour ce message");
  poser(P, P.fichier(capture()), j, 2);
  egal(cli(P, "--fil", f, "--message", j, "--capture", "C-00000000-9").status, 2, "capture inconnue");
  egal(cli(P, "--fil", P.fichier("{ pas du json"), "--message", j).status, 2, "fichier illisible");
  egal(cli(P, "--fil", f, "--poser", f, "--message", j).status, 2, "deux modes");
  const ok = cli(P, "--fil", f, "--message", j);
  egal(ok.status, 0, ok.stderr);
  vrai(/^Fil de C-d1e2f3a4-1 · fil F-d1e2f3a4-1 · /m.test(ok.stdout), ok.stdout);
  egal(JSON.parse(cli(P, "--fil", f, "--message", j, "--json").stdout).type, "revision");
});

// ───────────────────────── sujet 3 (vague B) : le fil avertit, sans jamais refuser ─────────────────────────
check("ROUGE — le fil avertit, sans refuser : l'usage, le critère de succès ou une question à rejouer qu'aucune ligne ne sert ; une pièce servie, non", () => {
  const P = poste();
  const j = P.garder(0, "Pourquoi 6 marchés ? Et pourquoi pas à Valcrest ? Je choisis les marchés à couvrir.");
  const cap = capture({ questions: piece("2 questions", ["Pourquoi 6 marchés ?", "pourquoi pas à Valcrest ?"]) },
    { fil: { lignes: [ligneFil("F1", ["questions:1"], "elle sait pourquoi 6", "comparer les marchés", ["1 tableau"])] } });
  const r = poser(P, P.fichier(cap), j, 2);
  egal([r.code, r.fil?.lignes.length], [0, 1], r.erreur);
  const av = r.fil.avertissements;
  vrai(av.some((x) => /^l'usage n'est servi par aucune ligne du fil/.test(x)), JSON.stringify(av));
  vrai(av.some((x) => /^le critère de succès n'est servi par aucune ligne du fil/.test(x)), JSON.stringify(av));
  vrai(av.some((x) => /^la question à rejouer n° 2 \(« pourquoi pas à Valcrest \? »\) n'est servie par aucune ligne du fil/.test(x)), JSON.stringify(av));
  vrai(!av.some((x) => /n° 1/.test(x)), `la question 1 est servie : ${JSON.stringify(av)}`);
  vrai(/^Avertissement du fil : l'usage n'est servi/m.test(C.afficherFil(C.filDeLaCapture(P.U, r.capture.id))), "l'avertissement ne s'affiche pas avec le fil");
});
check("ROUGE — le fil avertit d'une ligne qui ne dit pas sa tactique ou ne nomme pas ses opérations ; une ligne complète, non", () => {
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const lignes = [ligneFil("F1", ["usage", "succes", "questions"], "un effet", "", ["1 tableau"]), ligneFil("F2", ["usage"], "un effet", "un choix", []),
    { n: "F3", pieces: ["usage"], strategie: "un effet" }, ligneFil("F4", ["usage"], "un effet", "un choix", ["1 section"])];
  const r = poser(P, P.fichier(capture({}, { fil: { lignes } })), j, 2);
  egal(r.code, 0, r.erreur);
  const av = r.fil.avertissements;
  egal(av.filter((x) => /^ligne F\d/.test(x)), ["ligne F1 : la tactique (le choix retenu) n'est pas dite", "ligne F2 : les opérations (les éléments à produire) ne sont pas nommées",
    "ligne F3 : la tactique (le choix retenu) n'est pas dite", "ligne F3 : les opérations (les éléments à produire) ne sont pas nommées"]);
});
check("ROUGE — le fil de plus d'une page (3 000 signes) avertit avec sa borne et s'enregistre quand même (code 0) ; un fil court, non", () => {
  egal(C.BORNE_FIL_SIGNES, 3000);
  const P = poste();
  const j = P.garder(0, DEMANDE);
  const longue = (i) => ligneFil(`F${i}`, ["usage", "succes", "questions"], "un effet visé décrit avec soin ".repeat(5), "un choix pesé ".repeat(8), ["un élément nommé ".repeat(6)]);
  const r = poser(P, P.fichier(capture({}, { fil: { lignes: Array.from({ length: 10 }, (_, i) => longue(i + 1)) } })), j, 2);
  egal([r.code, r.fil?.lignes?.length], [0, 10], r.erreur);
  vrai(r.fil.signes > 3000, `signes : ${r.fil.signes}`);
  const signes = String(r.fil.signes).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  vrai(r.fil.avertissements.some((x) => x.startsWith(`fil de plus d'une page : ${signes} signes pour une borne de 3 000`)), JSON.stringify(r.fil.avertissements));
  const court = poser(P, P.fichier(capture({}, { fil: FIL })), P.garder(5, "Autre"), 6);
  vrai(!court.fil.avertissements.some((x) => /plus d'une page/.test(x)), JSON.stringify(court.fil.avertissements));
});
check("aucun cas n'a écrit sous le vrai ~/.digit-ai/captures", () => { egal(etatReel(), reelAvant); });
console.log(`\n${pass} PASS, ${fail} FAIL — recette dans les deux sens (double sens : cas VERT et cas ROUGE)`);
process.exit(fail ? 1 : 0);

#!/usr/bin/env node
// Recette de hook-suivi-agents.mjs et lib-suivi-agents.mjs (prompt 20261112g, ÉTAPE 3) : chaque état et chaque garde joués
// sur une session fictive écrite dans un dossier temporaire, à double sens quand la règle a deux côtés.
// Horloge : les instants sont passés en argument (`maintenant`), aucune attente réelle ; FORGE_SUIVI_POLL_MS=1 pour la veille.
import { mkdtempSync, mkdirSync, writeFileSync, appendFileSync, utimesSync, rmSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

process.env.FORGE_SUIVI_POLL_MS = "1";
const ETAT = mkdtempSync(join(tmpdir(), "suivi-etat-"));
process.env.FORGE_SUIVI_ETAT = ETAT;
const { estPointDeSuivi, etatSuivi, redigerPoint, agentsDeSession } = await import("./lib-suivi-agents.mjs");
const { veiller, enTour } = await import("./hook-suivi-agents.mjs");

const M = 60000;
let ok = 0, ko = 0;
const verifier = (nom, cond, detail = "") => { if (cond) ok++; else { ko++; console.log(`ÉCHEC — ${nom}${detail ? ` : ${detail}` : ""}`); } };

const T0 = Date.parse("2026-11-12T20:00:00Z");
const iso = (t) => new Date(t).toISOString();
const racine = mkdtempSync(join(tmpdir(), "suivi-session-"));

function session(nom, { humainA = T0, points = [] } = {}) {
  const dir = join(racine, nom);
  mkdirSync(join(dir, nom, "subagents"), { recursive: true });
  const lignes = [
    JSON.stringify({ type: "user", timestamp: iso(humainA), message: { role: "user", content: "Lance les agents de banc." } }),
    JSON.stringify({ type: "assistant", timestamp: iso(humainA + 30000), message: { role: "assistant", content: [{ type: "text", text: "Lancé." }] } }),
    ...points.map((t) => JSON.stringify({ type: "assistant", timestamp: iso(t), message: { role: "assistant", content: [{ type: "text", text: "Suivi agents\n- banc · actif (preuve de vie il y a 1 min) · faits : a · restants : b" }] } })),
  ];
  const transcript = join(dir, `${nom}.jsonl`);
  writeFileSync(transcript, lignes.join("\n") + "\n");
  return { transcript, sub: join(dir, nom, "subagents"), dir };
}

function agent(s, id, { lance, derniere, fini = false, av = null, description = "banc" }) {
  const avChemin = av ? join(s.dir, `avancement-${id}.jsonl`).replace(/\\/g, "/") : null;
  const lignes = [JSON.stringify({ type: "user", timestamp: iso(lance), agentId: id, message: { role: "user", content: `Banc. Fichier d'avancement : ${avChemin || "aucun"}` } })];
  lignes.push(JSON.stringify({ type: "assistant", timestamp: iso(derniere), agentId: id, message: { role: "assistant", content: [{ type: "tool_use", name: "Bash", input: {} }] } }));
  const f = join(s.sub, `agent-${id}.jsonl`);
  writeFileSync(f, lignes.join("\n") + "\n");
  writeFileSync(join(s.sub, `agent-${id}.meta.json`), JSON.stringify({ agentType: "general-purpose", description, finished: fini }));
  const recent = Math.max(derniere, Date.now() - 60000); // mtime récent : l'agent est lu (fenêtre de 48 h)
  utimesSync(f, recent / 1000, recent / 1000);
  if (av) {
    writeFileSync(avChemin, av.map((l) => JSON.stringify(l)).join("\n") + "\n");
    const tDernier = Date.parse(av[av.length - 1].ts);
    utimesSync(avChemin, tDernier / 1000, tDernier / 1000);
  }
  return f;
}

// 1. Forme du point de suivi, à double sens.
const vrai = "Suivi agents\n- banc (general-purpose) · actif (preuve de vie il y a 2 min) · faits : 3 étapes · restants : 2 étapes";
verifier("point vrai reconnu", estPointDeSuivi(vrai));
verifier("faux point (motif sans ligne d'agent mesurée) refusé", !estPointDeSuivi("Suivi agents\nTout va bien, les agents avancent."));
verifier("point dont l'âge manque refusé", !estPointDeSuivi("Suivi agents\n- banc · actif · faits : a · restants : b"));
verifier("synthèse titrée refusée même si elle commence par le motif", !estPointDeSuivi(`${vrai}\n## 2. Verdict\nPASS`));
verifier("motif hors première ligne refusé", !estPointDeSuivi(`Bonjour\n${vrai}`));
verifier("point qui pose une décision refusé", !estPointDeSuivi(`${vrai}\n> **D-12 — faut-il arrêter ?**`));
verifier("état « présumé arrêté » reconnu", estPointDeSuivi("Suivi agents\n- banc · présumé arrêté (preuve de vie il y a 18 min) · faits : a · restants : b"));

// 2. États mesurés de l'extérieur.
const s1 = session("s-etats");
const now = T0 + 30 * M;
agent(s1, "actif01", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 28 * M), faits: ["e1", "e2"], restants: ["e3"] }], description: "actif" });
agent(s1, "fige001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 12 * M), faits: ["e1"], restants: ["e2"] }], description: "fige" });
agent(s1, "cmdlong", { lance: T0 + 10 * M, derniere: T0 + 11 * M, av: [{ ts: iso(T0 + 11 * M), commande: "recette", fin_attendue: iso(T0 + 35 * M), faits: [], restants: ["recette"] }], description: "commande" });
agent(s1, "silenc1", { lance: T0, derniere: T0 + 22 * M, description: "silencieux" });
agent(s1, "court01", { lance: T0 + 10 * M, derniere: T0 + 20 * M, fini: true, description: "court" });
const ags = Object.fromEntries(agentsDeSession(s1.transcript, now).map((a) => [a.nom.split(",")[0], a]));
verifier("actif : preuve de vie par l'avancement il y a 2 min", ags.actif?.etat === "actif", ags.actif?.etat);
verifier("figé : 18 min sans écriture → présumé arrêté", ags.fige?.etat === "présumé arrêté", ags.fige?.etat);
verifier("commande longue annoncée et non échue", ags.commande?.etat === "commande longue", ags.commande?.etat);
verifier("silencieux de 5 à 15 min", ags.silencieux?.etat === "silencieux", ags.silencieux?.etat);
verifier("fini noté par le harnais", ags.court?.etat === "fini", ags.court?.etat);
verifier("faits et restants lus à l'avancement", ags.actif?.faits === "e1, e2" && ags.actif?.restants === "e3");
// Œil critique du 16/12/2026 : l'ancien cas affirmait que l'agent sans avancement rendait « non déclaré par l'agent » deux fois par ligne ; la règle a changé à la demande du porteur
// (ces champs vides n'apprenaient rien, 280 occurrences dans une session) : la ligne se réduit au nom et à l'état. Le cas devient celui de la nouvelle forme, son témoin suit.
const pointS1 = redigerPoint(etatSuivi(s1.transcript, now), now);
const ligneSilencieux = pointS1.split("\n").find((l) => /silencieux/.test(l) && /· silencieux \(/.test(l)) || "";
verifier("œil critique 16/12 — sans avancement : la ligne se réduit au nom et à l'état, sans champ vide", /^- silencieux, general-purpose · silencieux \(preuve de vie il y a \d+ min\) · sans avancement déclaré$/.test(ligneSilencieux), ligneSilencieux);
verifier("œil critique 16/12 — le point ne répète plus « non déclaré par l'agent » pour l'agent sans avancement", !/non déclaré par l'agent/.test(pointS1) && !/faits : non|restants : non/.test(ligneSilencieux), pointS1);
verifier("œil critique 16/12 — témoin : l'agent avec avancement garde ses faits et ses restants", /^- actif, general-purpose · actif \(preuve de vie il y a \d+ min\) · faits : e1, e2 · restants : e3$/.test(pointS1.split("\n").find((l) => /^- actif,/.test(l)) || ""), pointS1);
const cmdApres = Object.fromEntries(agentsDeSession(s1.transcript, T0 + 36 * M).map((a) => [a.nom.split(",")[0], a]));
verifier("commande longue échue → plus « commande longue »", cmdApres.commande?.etat === "présumé arrêté", cmdApres.commande?.etat);

// 2 bis. TF-3059 : journal nommé par un chemin RELATIF à paramètre, résolu contre la copie de travail citée ; une fin de
// ligne de `git status` échappée en JSON n'est jamais prise pour un chemin absolu. TF-3058 : borne de 90 min de course.
{
  const { cheminAvancement, ligneDe, BORNE_COURSE_MIN } = await import("./lib-suivi-agents.mjs");
  const s = session("s-relatif");
  const copie = join(s.dir, "copie-wpa");
  const etape = join(copie, "forge", "etapes", "v1");
  mkdirSync(etape, { recursive: true });
  writeFileSync(join(etape, "CONSIGNE-WP-A.md"), "consigne");
  writeFileSync(join(etape, "avancement-wpa.jsonl"), JSON.stringify({ ts: iso(T0 + 3 * M), faits: ["IU-01"], restants: ["IU-02"] }) + "\n");
  const consigne = `Ta consigne est le fichier \`${join(etape, "CONSIGNE-WP-A.md")}\`. Journal d'avancement : \`forge\\etapes\\v1\\avancement-<lot>.jsonl\`.`;
  const sortieGit = " M forge/avancement.jsonl\\n M forge/couts-poste.jsonl";
  const f = join(s.sub, "agent-rel0001.jsonl");
  writeFileSync(f, [
    JSON.stringify({ type: "user", timestamp: iso(T0), cwd: s.dir, message: { role: "user", content: consigne } }),
    JSON.stringify({ type: "user", timestamp: iso(T0 + M), message: { role: "user", content: [{ type: "tool_result", content: sortieGit }] } }),
  ].join("\n") + "\n");
  const trouve = cheminAvancement(f);
  verifier("TF-3059 : chemin relatif à paramètre résolu contre la copie citée", trouve && trouve.replace(/\\/g, "/").endsWith("copie-wpa/forge/etapes/v1/avancement-wpa.jsonl"), trouve);
  verifier("TF-3059 : la fin de ligne de git status n'est pas un chemin", !/couts-poste/.test(String(trouve)), trouve);
  const sansJournal = join(s.sub, "agent-rel0002.jsonl");
  writeFileSync(sansJournal, JSON.stringify({ type: "user", timestamp: iso(T0), cwd: s.dir, message: { role: "user", content: sortieGit } }) + "\n");
  verifier("TF-3059 : sortie git seule → aucun journal inventé", cheminAvancement(sansJournal) === null, cheminAvancement(sansJournal));
  const base = { nom: "lot", etat: "actif", ageVieMin: 1, aAvancement: true, faits: "a", restants: "b" };
  const long = ligneDe({ ...base, courseMin: BORNE_COURSE_MIN + 5 });
  verifier("TF-3058 : au-delà de 90 min, la ligne dit la borne et le relais", /borne de 90 min dépassée/.test(long) && estPointDeSuivi(`Suivi agents\n${long}`), long);
  verifier("TF-3058 : sous 90 min, aucune mention de borne", !/borne/.test(ligneDe({ ...base, courseMin: 80 })));
  verifier("TF-3058 : un agent fini n'est pas relancé", !/borne/.test(ligneDe({ ...base, etat: "fini", finA: T0, courseMin: 200 }, T0 + M)));
  // Œil critique du 16/12/2026 : une ligne sans avancement déclaré se réduit au nom et à l'état ; une ligne avec avancement garde ses champs.
  const sans = { nom: "explorateur lot 3", etat: "actif", ageVieMin: 4, aAvancement: false, faits: null, restants: null, courseMin: 20 };
  const ligneSans = ligneDe(sans);
  verifier("œil critique 16/12 — sans avancement : nom, état et âge, « sans avancement déclaré », aucun champ vide", ligneSans === "- explorateur lot 3 · actif (preuve de vie il y a 4 min) · sans avancement déclaré", ligneSans);
  verifier("œil critique 16/12 — la forme réduite reste un point de suivi (estPointDeSuivi)", estPointDeSuivi(`Suivi agents\n${ligneSans}`), ligneSans);
  verifier("œil critique 16/12 — un fichier d'avancement qui ne déclare ni faits ni restants vaut sans avancement", ligneDe({ ...sans, aAvancement: true }) === "- explorateur lot 3 · actif (preuve de vie il y a 4 min) · sans avancement déclaré", ligneDe({ ...sans, aAvancement: true }));
  verifier("œil critique 16/12 — témoin : avancement qui ne déclare qu'un champ, l'autre reste dit non déclaré", ligneDe({ ...sans, aAvancement: true, faits: "a" }) === "- explorateur lot 3 · actif (preuve de vie il y a 4 min) · faits : a · restants : non déclaré par l'agent");
  verifier("œil critique 16/12 — témoin : avancement complet garde ses faits et ses restants", ligneDe({ ...sans, aAvancement: true, faits: "a", restants: "b" }) === "- explorateur lot 3 · actif (preuve de vie il y a 4 min) · faits : a · restants : b");
  const fini = ligneDe({ ...sans, etat: "fini", finA: T0, courseMin: 30 }, T0 + 3 * M);
  verifier("œil critique 16/12 — agent fini sans avancement : l'état « fini (fin il y a 3 min) » suffit", fini === "- explorateur lot 3 · fini (fin il y a 3 min) · sans avancement déclaré" && estPointDeSuivi(`Suivi agents\n${fini}`), fini);
  const cmd = ligneDe({ ...sans, etat: "commande longue", fin: Date.parse("2026-11-12T20:40:00Z") });
  verifier("œil critique 16/12 — commande longue sans avancement : la fin attendue reste dite", /^- explorateur lot 3 · commande longue \(fin attendue \d{2}:\d{2}, preuve de vie il y a 4 min\) · sans avancement déclaré$/.test(cmd), cmd);
  const longSans = ligneDe({ ...sans, courseMin: BORNE_COURSE_MIN + 5 });
  verifier("œil critique 16/12 — sans avancement, la borne de 90 min reste dite", /^- explorateur lot 3 · actif \(preuve de vie il y a 4 min\) · sans avancement déclaré · borne de 90 min dépassée/.test(longSans) && estPointDeSuivi(`Suivi agents\n${longSans}`), longSans);
  const faux = "Suivi agents\n- explorateur lot 3 · sans avancement déclaré";
  verifier("œil critique 16/12 — une ligne sans état ni âge n'est toujours pas une ligne d'agent mesurée (faux point refusé)", !estPointDeSuivi(faux));
}

// 3. Cadence : premier point à 15 min, puis 15 min après le dernier point couvrant ; agent court jamais montré.
const s2 = session("s-cadence");
agent(s2, "e2e0001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 13 * M), faits: ["a"], restants: ["b"] }] });
const e14 = etatSuivi(s2.transcript, T0 + 14 * M);
verifier("échéance du premier point à 15 min", e14.echeance === T0 + 15 * M, iso(e14.echeance));
const s3 = session("s-cadence2", { points: [T0 + 15.2 * M] });
agent(s3, "e2e0002", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 16 * M), faits: ["a"], restants: ["b"] }] });
verifier("échéance suivante 15 min après le point", etatSuivi(s3.transcript, T0 + 20 * M).echeance === T0 + 30.2 * M);
const s4 = session("s-court");
agent(s4, "court02", { lance: T0, derniere: T0 + 10 * M, fini: true });
const e4 = etatSuivi(s4.transcript, T0 + 16 * M);
verifier("agent fini avant 15 min : aucun agent en course, aucun point", e4.enCourse.length === 0 && redigerPoint(e4, T0 + 16 * M) === null);
const s5 = session("s-fini", { points: [T0 + 15 * M] });
agent(s5, "long001", { lance: T0, derniere: T0 + 20 * M, fini: true, av: [{ ts: iso(T0 + 20 * M), faits: ["tout"], restants: [] }] });
agent(s5, "long002", { lance: T0, derniere: T0 + 29 * M, av: [{ ts: iso(T0 + 29 * M), faits: ["a"], restants: ["b"] }] });
const p30 = redigerPoint(etatSuivi(s5.transcript, T0 + 30 * M), T0 + 30 * M) || "";
verifier("agent fini après le dernier point : une dernière ligne « fini »", /· fini \(fin il y a/.test(p30), p30);
const s6 = session("s-fini2", { points: [T0 + 15 * M, T0 + 30 * M] });
agent(s6, "long003", { lance: T0, derniere: T0 + 20 * M, fini: true });
agent(s6, "long004", { lance: T0, derniere: T0 + 44 * M, av: [{ ts: iso(T0 + 44 * M), faits: ["a"], restants: ["b"] }] });
verifier("agent fini déjà montré : plus jamais", !/long003|fini \(/.test(redigerPoint(etatSuivi(s6.transcript, T0 + 45 * M), T0 + 45 * M) || ""));

const s7 = session("s-fini3");
agent(s7, "vieux01", { lance: T0, derniere: T0 + 20 * M, fini: true, description: "vieux" });
agent(s7, "vivant1", { lance: T0 + 200 * M, derniere: T0 + 214 * M });
verifier("sans point antérieur, agent fini depuis plus de 17 min : jamais montré", !/vieux/.test(redigerPoint(etatSuivi(s7.transcript, T0 + 215 * M), T0 + 215 * M) || ""));
const s8 = session("s-fini4");
agent(s8, "recent1", { lance: T0, derniere: T0 + 20 * M, fini: true, description: "recent" });
verifier("sans point antérieur, agent fini il y a 5 min : une ligne « fini »", /recent.* · fini \(/.test(redigerPoint(etatSuivi(s8.transcript, T0 + 25 * M), T0 + 25 * M) || ""));

// 4. Veille (hook Stop asyncRewake) : code 2 au point dû, 0 sans agent, remplacée par une plus récente.
const sv = session("s-veille");
agent(sv, "veil001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 14 * M), faits: ["a"], restants: ["b"] }] });
let horloge = T0 + 10 * M;
const r1 = await veiller({ session_id: "sv", transcript_path: sv.transcript }, { maintenant: () => horloge, dormirMs: async () => { horloge += 1 * M; } });
verifier("veille : réveil en code 2 à l'échéance", r1.code === 2 && horloge >= T0 + 15 * M && horloge <= T0 + 16 * M, `${r1.code} à ${iso(horloge)}`);
verifier("veille : le réveil porte un point de suivi", estPointDeSuivi(r1.point || ""), r1.point);
const s0 = session("s-vide");
const r0 = await veiller({ session_id: "s0", transcript_path: s0.transcript }, { maintenant: () => T0 });
verifier("veille : aucun agent → sortie 0 muette", r0.code === 0);
const sg = session("s-gen");
agent(sg, "gen0001", { lance: T0, derniere: T0 + 1 * M });
let hg = T0 + 2 * M;
const { ecrireEtat } = await import("./hook-suivi-agents.mjs");
const r2 = await veiller({ session_id: "sg", transcript_path: sg.transcript }, { maintenant: () => hg, dormirMs: async () => { ecrireEtat("sg", { generation_veille: "plus-recente" }); hg += M; } });
verifier("veille : remplacée par une veille plus récente → 0", r2.code === 0 && /remplacée/.test(r2.motif || ""), JSON.stringify(r2));
let hr = T0 + 15 * M;
const r3 = await veiller({ session_id: "sv", transcript_path: sv.transcript }, { maintenant: () => hr, dormirMs: async () => { hr += M; } });
verifier("veille : deux réveils espacés d'au moins 4 min", r3.code === 2 && hr - (T0 + 15 * M) >= 0, `${r3.code} ${iso(hr)}`);

// 4 bis. TF-2656 (16/11/2026) : après un point rendu, les fins de tour suivantes n'en redemandent pas avant 15 minutes. Le retour du 13/11 décrit 6 fins de tour de suite, chacune
// suivie du même point, avec un agent actif. Joué ici : 6 fins de tour consécutives, le point rendu absent du transcript (une session VS Code ne l'y écrit pas) puis présent.
// Le premier point est dû tout de suite (l'agent a 16 min de course) ; chacun des 5 suivants attend son échéance, 14 min au moins d'attente de la veille.
for (const auTranscript of [false, true]) {
  const s6 = session(`s-six-${auTranscript}`);
  agent(s6, "six0001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 14 * M), faits: ["a"], restants: ["b"] }] });
  let h = T0 + 16 * M;
  const reveils = [];
  for (let tour = 1; tour <= 6; tour++) {
    // TF-2733 : l'agent de ce cas est ACTIF (le retour du 13/11 le dit) : il émet son avancement avant chaque fin de tour. Sans cela, sa dernière preuve de vie
    // (14 min de course) vieillit de 90 minutes, il devient « présumé arrêté », et il n'a plus qu'un point : c'est le cas TF-2733 plus bas, pas celui-ci.
    appendFileSync(join(s6.dir, "avancement-six0001.jsonl"), JSON.stringify({ ts: iso(h - 30000), faits: ["a"], restants: ["b"] }) + "\n");
    const debut = h;
    const r = await veiller({ session_id: `six-${auTranscript}`, transcript_path: s6.transcript }, { maintenant: () => h, dormirMs: async () => { h += M / 2; } });
    reveils.push({ code: r.code, attente_min: (h - debut) / M });
    if (r.code === 2 && auTranscript)
      appendFileSync(s6.transcript, JSON.stringify({ type: "assistant", timestamp: iso(h + 5000), message: { role: "assistant", content: [{ type: "text", text: r.point }] } }) + "\n");
    h += 30000;
  }
  verifier(`veille : 6 fins de tour consécutives, point ${auTranscript ? "écrit au transcript" : "absent du transcript"} — le premier point est dû tout de suite, chacun des 5 suivants attend son échéance`,
    reveils[0].code === 2 && reveils[0].attente_min === 0 && reveils.slice(1).every((x) => x.code === 2 && x.attente_min >= 14), JSON.stringify(reveils));
}

// 4 bis bis. TF-2958 (01/12/2026, récidive de TF-2656) : le point déjà donné ne se redemande pas, même quand le fichier d'état se perd. Le 27/11/2026 le hook a redemandé le point 4 fois de suite, alors que 4 bis
// (état intact) tient : la mémoire des points demandés vit dans un fichier d'état, et la recette d'avant ne le perdait jamais. Ici, après UN point conforme, 6 fins de tour consécutives (50 secondes d'horloge chacune) ;
// avant chacune, l'état subit la perte. Attendu : 0 demande. Rouge avant le correctif : l'état dans un autre dossier, tronqué ou supprimé rend le point à la première fin de tour qui suit (la veille croit
// qu'aucun point n'a été donné, l'échéance du lancement étant passée depuis 16 minutes). Vert : le double de l'état dans `subagents\`, ou la consigne du hook relue au transcript, tient la cadence.
// La dernière perte (état et double effacés) n'est tenue que par la trace de la demande au transcript : sans elle, elle redemande (non tenu, dit).
{
  const { consignePoint, MARQUEUR_DEMANDE } = await import("./lib-suivi-agents.mjs");
  const pertes = {
    "état dans un autre dossier temporaire": (ctx) => { process.env.FORGE_SUIVI_ETAT = mkdtempSync(join(tmpdir(), "suivi-etat-autre-")); },
    "fichier d'état tronqué (lecture pendant l'écriture)": (ctx) => { writeFileSync(join(process.env.FORGE_SUIVI_ETAT, `${ctx.id}.json`), '{"points_demandes":["2026-11-27T10:1'); },
    "fichier d'état supprimé": (ctx) => { rmSync(join(process.env.FORGE_SUIVI_ETAT, `${ctx.id}.json`), { force: true }); },
    "état et double effacés, demande tracée au transcript": (ctx) => {
      rmSync(join(process.env.FORGE_SUIVI_ETAT, `${ctx.id}.json`), { force: true });
      rmSync(join(ctx.sub, `.suivi-agents-${ctx.id}.json`), { force: true });
    },
  };
  const etatInitial = process.env.FORGE_SUIVI_ETAT;
  for (const [nom, perdre] of Object.entries(pertes)) {
    const id = `perte-${Object.keys(pertes).indexOf(nom)}`;
    const s = session(`s-${id}`);
    const avc = agent(s, `p${id.slice(-1)}000001`, { lance: T0, derniere: T0 + 14 * M, av: [{ ts: iso(T0 + 14 * M), faits: ["a"], restants: ["b"] }] });
    const avancement = join(s.dir, `avancement-p${id.slice(-1)}000001.jsonl`);
    process.env.FORGE_SUIVI_ETAT = mkdtempSync(join(tmpdir(), "suivi-etat-perte-"));
    let h = T0 + 16 * M;
    const unTour = async () => {
      appendFileSync(avancement, JSON.stringify({ ts: iso(h - 5000), faits: ["a"], restants: ["b"] }) + "\n");
      let polls = 0;
      const r = await veiller({ session_id: id, transcript_path: s.transcript }, { maintenant: () => h, dormirMs: async () => { h += M / 6; if (++polls >= 3) ecrireEtat(id, { generation_veille: "remplacante" }, s.transcript); } });
      return r;
    };
    const premier = await unTour();
    // Le harnais écrit au transcript la consigne que le hook a injectée (preuve de la demande, dont l'état peut se perdre).
    appendFileSync(s.transcript, JSON.stringify({ type: "attachment", timestamp: iso(h), attachment: { type: "hook_additional_context", content: consignePoint(premier.point || "Suivi agents") } }) + "\n");
    let apres = 0;
    for (let tour = 1; tour <= 6; tour++) {
      if (tour === 2) perdre({ id, sub: s.sub });
      h += M / 3;
      const r = await unTour();
      if (r.code === 2) apres++;
    }
    verifier(`TF-2958 — après un point conforme, 6 fins de tour consécutives, ${nom} : aucune nouvelle demande`, premier.code === 2 && apres === 0, `premier=${premier.code}, redemandes=${apres}`);
    process.env.FORGE_SUIVI_ETAT = etatInitial;
  }
  verifier("TF-2958 — le marqueur de la consigne est celui que le hook injecte", consignePoint("Suivi agents\n- a · actif (preuve de vie il y a 1 min) · faits : x · restants : y").startsWith(MARQUEUR_DEMANDE));
  // La lecture du marqueur ne s'étend pas à un résultat d'outil qui cite le fichier source, ni à un message de l'assistant.
  const sm = session("s-marqueur-cite");
  agent(sm, "marq0001", { lance: T0, derniere: T0 + 14 * M, av: [{ ts: iso(T0 + 14 * M), faits: ["a"], restants: ["b"] }] });
  appendFileSync(sm.transcript, JSON.stringify({ type: "user", timestamp: iso(T0 + 15 * M), message: { role: "user", content: [{ type: "tool_result", content: `lecture : ${MARQUEUR_DEMANDE}` }] } }) + "\n"
    + JSON.stringify({ type: "assistant", timestamp: iso(T0 + 15 * M), message: { role: "assistant", content: [{ type: "text", text: `la consigne dit « ${MARQUEUR_DEMANDE} »` }] } }) + "\n");
  verifier("TF-2958 — un résultat d'outil ou un texte de l'assistant qui CITE la consigne ne date aucune demande", etatSuivi(sm.transcript, T0 + 16 * M).points.length === 0, JSON.stringify(etatSuivi(sm.transcript, T0 + 16 * M).points));
}

// 4 ter. TF-2733 (22/11/2026) : un agent présumé arrêté n'a QU'UN point, et une session non interactive (`claude -p`) n'a qu'UNE veille. Le 14/11/2026, une session `-p` a été
// relancée à 17:24 et 17:39 pour un explorateur présumé arrêté depuis 25 puis 40 min et ne s'est jamais terminée.
const { sessionNonInteractive } = await import("./lib-suivi-agents.mjs");
{
  const sa = session("s-arrete");
  agent(sa, "arret001", { lance: T0, derniere: T0 + 1 * M, description: "explorateur" });
  const avantPoint = etatSuivi(sa.transcript, T0 + 25 * M);
  verifier("TF-2733 rouge — avant tout point, un agent présumé arrêté depuis 24 min est en course et montré", avantPoint.enCourse.length === 1 && /présumé arrêté/.test(redigerPoint(avantPoint, T0 + 25 * M) || ""));
  const apresPoint = etatSuivi(sa.transcript, T0 + 40 * M, { pointsDemandes: [iso(T0 + 25 * M)] });
  verifier("TF-2733 vert — après un point émis quand il était déjà présumé arrêté, il sort des agents en course, de l'échéance et des lignes montrées",
    apresPoint.enCourse.length === 0 && apresPoint.echeance === null && redigerPoint(apresPoint, T0 + 40 * M) === null, JSON.stringify({ n: apresPoint.enCourse.length, e: apresPoint.echeance }));
  const tot = etatSuivi(sa.transcript, T0 + 25 * M, { pointsDemandes: [iso(T0 + 10 * M)] });
  verifier("TF-2733 vert — un point émis AVANT qu'il soit présumé arrêté (à 10 min, il avait 9 min de silence) ne le couvre pas : il reste suivi", tot.enCourse.length === 1);
  const sb = session("s-revit");
  agent(sb, "revit001", { lance: T0, derniere: T0 + 38 * M, description: "ranimé" });
  const revit = etatSuivi(sb.transcript, T0 + 40 * M, { pointsDemandes: [iso(T0 + 25 * M)] });
  verifier("TF-2733 vert — un agent qui reprend vie après le point (preuve de vie à 38 min) redevient suivi", revit.enCourse.length === 1 && revit.agents[0].etat === "actif", JSON.stringify(revit.agents.map((a) => a.etat)));
  // La veille de bout en bout : deux fins de tour de suite sur le même agent présumé arrêté.
  const sv2 = session("s-arret-veille");
  agent(sv2, "arret002", { lance: T0, derniere: T0 + 1 * M, description: "explorateur" });
  let h2 = T0 + 16 * M;
  const v1 = await veiller({ session_id: "arret-veille", transcript_path: sv2.transcript }, { maintenant: () => h2, dormirMs: async () => { h2 += M; } });
  h2 = T0 + 40 * M;
  const v2 = await veiller({ session_id: "arret-veille", transcript_path: sv2.transcript }, { maintenant: () => h2, dormirMs: async () => { h2 += M; } });
  verifier("TF-2733 — veille : un premier réveil (code 2) pour l'agent présumé arrêté, aucun second 24 min plus tard (code 0, aucun agent en course)", v1.code === 2 && v2.code === 0 && /aucun agent en course/.test(v2.motif || ""), `${v1.code}/${v2.code} ${v2.motif}`);
}
{
  const sdk = (nom, champs) => {
    const s = session(nom);
    const l = readFileSync(s.transcript, "utf8").split("\n");
    l[0] = JSON.stringify({ ...JSON.parse(l[0]), ...champs });
    writeFileSync(s.transcript, l.join("\n"));
    return s;
  };
  const cas = [
    ["sdk-cli : message d'ouverture `turnOrigin: sdk` et `entrypoint: sdk-cli`", { turnOrigin: "sdk", entrypoint: "sdk-cli", promptSource: "sdk" }, true],
    ["session -p lancée depuis l'extension : `entrypoint: claude-vscode` mais `turnOrigin: sdk` seul (TF-2280)", { turnOrigin: "sdk", entrypoint: "claude-vscode", promptSource: "sdk" }, true],
    ["session interactive de l'extension : `promptSource: sdk` mais `turnOrigin: human`", { turnOrigin: "human", entrypoint: "claude-vscode", promptSource: "sdk", origin: { kind: "human" } }, false],
    ["transcription sans aucun de ces champs (versions anciennes) : lue comme interactive", {}, false],
  ];
  for (const [nom, champs, attendu] of cas) {
    const s = sdk(`s-ni-${nom.slice(0, 8)}`, champs);
    verifier(`TF-2733 — sessionNonInteractive : ${nom}`, sessionNonInteractive(s.transcript, {}) === attendu, String(sessionNonInteractive(s.transcript, {})));
  }
  verifier("TF-2733 — sessionNonInteractive : transcript absent → interactive ; FORGE_SUIVI_NON_INTERACTIF force dans les deux sens", sessionNonInteractive(join(racine, "absent.jsonl"), {}) === false
    && sessionNonInteractive(join(racine, "absent.jsonl"), { FORGE_SUIVI_NON_INTERACTIF: "1" }) === true && sessionNonInteractive(sdk("s-force", { turnOrigin: "sdk" }).transcript, { FORGE_SUIVI_NON_INTERACTIF: "0" }) === false);
  // Une session -p avec un agent actif : un premier réveil au point dû, puis plus aucune veille ; la même session interactive est veillée à nouveau (cas r3 plus haut).
  const sp = sdk("s-p-une-veille", { turnOrigin: "sdk", entrypoint: "sdk-cli", promptSource: "sdk" });
  agent(sp, "pveil001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 16 * M), faits: ["a"], restants: ["b"] }], description: "explorateur" });
  let hp = T0 + 16 * M;
  const p1 = await veiller({ session_id: "p-une-veille", transcript_path: sp.transcript }, { maintenant: () => hp, dormirMs: async () => { hp += M; } });
  hp = T0 + 32 * M;
  const p2 = await veiller({ session_id: "p-une-veille", transcript_path: sp.transcript }, { maintenant: () => hp, dormirMs: async () => { hp += M; } });
  verifier("TF-2733 rouge → vert — session `claude -p` : le premier réveil rend le point (code 2), la veille suivante se tait (code 0, « une seule veille »), alors qu'un agent est toujours en course", p1.code === 2 && p2.code === 0 && /une seule veille/.test(p2.motif || ""), `${p1.code}/${p2.code} ${p2.motif}`);
  const si = session("s-i-deux-veilles");
  agent(si, "iveil001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 16 * M), faits: ["a"], restants: ["b"] }], description: "explorateur" });
  let hi = T0 + 16 * M;
  await veiller({ session_id: "i-deux-veilles", transcript_path: si.transcript }, { maintenant: () => hi, dormirMs: async () => { hi += M; } });
  hi = T0 + 32 * M;
  const i2 = await veiller({ session_id: "i-deux-veilles", transcript_path: si.transcript }, { maintenant: () => hi, dormirMs: async () => { hi += M; } });
  verifier("TF-2733 vert — session interactive : la veille se réarme comme avant (second réveil, code 2)", i2.code === 2, `${i2.code} ${i2.motif}`);
}

// 4 quater. A-6 (16/12/2026, réponse « A6, A7, A8 » du porteur) : un point dont les lignes sont identiques au dernier point émis n'est plus redemandé en entier. Le réveil muet
// (une veille qui se réarme sans rendre la main au modèle) n'existe pas dans le hook : le champ `asyncRewake` « réveille le modèle sur le code de sortie 2 » et rien d'autre ne relance
// la veille que la fin du tour suivant ; la forme livrée est donc un point d'UNE ligne, « Suivi agents · inchangé depuis HH:MM », à la même échéance (la chaîne tient), et le point
// entier dès qu'une ligne change. ROUGES sur le code d'avant : identique, chaîne gardée, trois heures « depuis », ligne réduite reconnue, état perdu ; les cas de changement et le
// premier point sont des témoins (déjà verts avant : le point entier était toujours demandé).
{
  const lib = await import("./lib-suivi-agents.mjs");
  const hhmmT = (t) => new Date(t).toTimeString().slice(0, 5);
  const veille = async (s, id, debut) => {
    let h = debut;
    const r = await veiller({ session_id: id, transcript_path: s.transcript }, { maintenant: () => h, dormirMs: async () => { h += M / 2; } });
    return { r, h };
  };
  // La date de modification du fichier suit l'heure simulée de la ligne : la preuve de vie lit aussi cette date (lireAvancement), et une date réelle de 2026-12 rendrait l'agent actif à jamais.
  const avancer = (s, idAgent, h, champs = { faits: ["a"], restants: ["b"] }) => {
    const f = join(s.dir, `avancement-${idAgent}.jsonl`);
    appendFileSync(f, JSON.stringify({ ts: iso(h - 30000), ...champs }) + "\n");
    utimesSync(f, (h - 30000) / 1000, (h - 30000) / 1000);
  };

  // Identique : trois points d'un agent actif dont rien ne change (seul l'âge de la preuve de vie bouge).
  const sA = session("s-a6-identique");
  agent(sA, "a6id001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 14 * M), faits: ["a"], restants: ["b"] }] });
  avancer(sA, "a6id001", T0 + 16 * M);
  const a1 = await veille(sA, "a6-identique", T0 + 16 * M);
  verifier("A-6 témoin — le PREMIER point est toujours demandé en entier (faits et restants)", a1.r.code === 2 && /faits : a · restants : b/.test(a1.r.texte || "") && !a1.r.inchange, JSON.stringify(a1.r));
  avancer(sA, "a6id001", T0 + 31.5 * M);
  const a2 = await veille(sA, "a6-identique", T0 + 31.5 * M);
  verifier("A-6 rouge → vert — un point identique au précédent (seul l'âge change) n'est plus redemandé en entier : une ligne « Suivi agents · inchangé depuis HH:MM »",
    a2.r.code === 2 && a2.r.point === `Suivi agents · inchangé depuis ${hhmmT(T0 + 16 * M)}` && !/faits :/.test(a2.r.texte || ""), JSON.stringify(a2.r));
  verifier("A-6 — la demande réduite garde le marqueur du hook (elle date toujours la demande, TF-2958) et dit de ne rien ajouter",
    String(a2.r.texte || "").startsWith(lib.MARQUEUR_DEMANDE) && /Suivi agents · inchangé depuis/.test(a2.r.texte || ""), a2.r.texte);
  avancer(sA, "a6id001", T0 + 47 * M);
  const a3 = await veille(sA, "a6-identique", T0 + 47 * M);
  verifier("A-6 rouge → vert — le troisième point identique dit toujours « depuis » l'heure du dernier point ENTIER, pas celle du point réduit",
    a3.r.code === 2 && a3.r.point === `Suivi agents · inchangé depuis ${hhmmT(T0 + 16 * M)}`, JSON.stringify(a3.r));
  verifier("A-6 rouge → vert — la ligne réduite est un point de suivi pour les juges de fin de tour et le relevé (estPointDeSuivi)",
    lib.estPointDeSuivi(a2.r.point || ""), a2.r.point);

  // Chaîne gardée : après un point réduit, l'agent qui se tait est signalé « présumé arrêté » à l'échéance suivante, en point entier.
  const sB = session("s-a6-chaine");
  agent(sB, "a6ch001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 14 * M), faits: ["a"], restants: ["b"] }], description: "chaîne" });
  avancer(sB, "a6ch001", T0 + 16 * M);
  const b1 = await veille(sB, "a6-chaine", T0 + 16 * M);
  avancer(sB, "a6ch001", T0 + 31.5 * M);
  const b2 = await veille(sB, "a6-chaine", T0 + 31.5 * M);
  const b3 = await veille(sB, "a6-chaine", T0 + 47.6 * M); // plus aucune écriture de l'agent depuis 31 min : présumé arrêté, point dû à 46,5 min
  verifier("A-6 rouge → vert — la chaîne tient : point entier, puis réveil réduit à l'échéance, puis l'agent devenu présumé arrêté est signalé en point entier",
    b1.r.code === 2 && b2.r.code === 2 && /^Suivi agents · inchangé depuis/.test(b2.r.point || "") && b3.r.code === 2 && /présumé arrêté/.test(b3.r.texte || "") && /faits : a/.test(b3.r.texte || "") && !b3.r.inchange,
    JSON.stringify([b1.r.code, b2.r.point, b3.r.code, String(b3.r.texte).slice(0, 160)]));

  // Une ligne change : le point entier est redemandé. Un agent X reste actif et inchangé, l'autre cas modifie UNE ligne entre les deux points.
  const cas = [
    ["les faits de l'agent changent", (s) => avancer(s, "a6x0001", T0 + 31.5 * M, { faits: ["a", "c"], restants: ["b"] }), /faits : a, c/],
    ["les restants de l'agent changent", (s) => avancer(s, "a6x0001", T0 + 31.5 * M, { faits: ["a"], restants: ["b", "d"] }), /restants : b, d/],
    ["une commande longue démarre", (s) => avancer(s, "a6x0001", T0 + 31.5 * M, { commande: "recette", fin_attendue: iso(T0 + 50 * M), faits: ["a"], restants: ["b"] }), /commande longue \(fin attendue/],
    ["un agent finit", (s) => { agent(s, "a6y0001", { lance: T0, derniere: T0 + 20 * M, fini: true, description: "finisseur", av: [{ ts: iso(T0 + 20 * M), faits: ["tout"], restants: [] }] }); avancer(s, "a6x0001", T0 + 31.5 * M); }, /finisseur.* · fini \(fin il y a/],
  ];
  for (const [nom, change, attendu] of cas) {
    const id = `a6-chg-${cas.findIndex((c) => c[0] === nom)}`;
    const sC = session(`s-${id}`);
    agent(sC, "a6x0001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 14 * M), faits: ["a"], restants: ["b"] }], description: "témoin" });
    agent(sC, "a6y0001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 14 * M), faits: ["tout"], restants: [] }], description: "finisseur" });
    avancer(sC, "a6y0001", T0 + 16 * M, { faits: ["tout"], restants: [] });
    avancer(sC, "a6x0001", T0 + 16 * M);
    const c1 = await veille(sC, id, T0 + 16 * M);
    change(sC);
    avancer(sC, "a6y0001", T0 + 31.5 * M, { faits: ["tout"], restants: [] });
    const c2 = await veille(sC, id, T0 + 31.5 * M);
    verifier(`A-6 témoin — ${nom} : le point entier est redemandé`, c1.r.code === 2 && c2.r.code === 2 && !c2.r.inchange && attendu.test(c2.r.texte || "") && /faits :/.test(c2.r.texte || ""), JSON.stringify([c1.r.code, c2.r.code, String(c2.r.texte).slice(0, 200)]));
  }
  // La borne de 90 min : le point qui la franchit est entier, le suivant (rien d'autre ne change) est réduit.
  const sD = session("s-a6-borne");
  agent(sD, "a6bo001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 14 * M), faits: ["a"], restants: ["b"] }], description: "borne" });
  avancer(sD, "a6bo001", T0 + 80 * M);
  const d1 = await veille(sD, "a6-borne", T0 + 80 * M);
  avancer(sD, "a6bo001", T0 + 96 * M);
  const d2 = await veille(sD, "a6-borne", T0 + 96 * M);
  avancer(sD, "a6bo001", T0 + 111.5 * M);
  const d3 = await veille(sD, "a6-borne", T0 + 111.5 * M);
  verifier("A-6 — la borne de 90 min franchie change la ligne : point entier ; au point suivant la ligne est la même : une ligne",
    d1.r.code === 2 && !/borne de 90/.test(d1.r.texte || "") && d2.r.code === 2 && /borne de 90 min dépassée/.test(d2.r.texte || "") && !d2.r.inchange && d3.r.code === 2 && /^Suivi agents · inchangé depuis/.test(d3.r.point || ""),
    JSON.stringify([d1.r.inchange, String(d2.r.texte).slice(-120), d3.r.point]));

  // Mémoire perdue : la signature du dernier point est dans le fichier d'état ; sans elle, jamais un « inchangé » sur une mémoire absente.
  const sE = session("s-a6-perte");
  agent(sE, "a6pe001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 14 * M), faits: ["a"], restants: ["b"] }] });
  avancer(sE, "a6pe001", T0 + 16 * M);
  await veille(sE, "a6-perte", T0 + 16 * M);
  rmSync(join(process.env.FORGE_SUIVI_ETAT, "a6-perte.json"), { force: true });
  rmSync(join(sE.sub, ".suivi-agents-a6-perte.json"), { force: true });
  avancer(sE, "a6pe001", T0 + 31.5 * M);
  const e2 = await veille(sE, "a6-perte", T0 + 31.5 * M);
  verifier("A-6 témoin — état et double perdus : la signature du point précédent est inconnue, le point est demandé en entier", e2.r.code === 2 && !e2.r.inchange && /faits : a/.test(e2.r.texte || ""), JSON.stringify(e2.r));

  // En tour (PostToolUse) : la ligne « session principale » porte les tâches du modèle, que le hook ne connaît pas ; elle n'est jamais jugée inchangée.
  const sF = session("s-a6-entour", { humainA: T0 });
  agent(sF, "a6en001", { lance: T0, derniere: T0 + 1 * M, av: [{ ts: iso(T0 + 14 * M), faits: ["a"], restants: ["b"] }] });
  avancer(sF, "a6en001", T0 + 16 * M);
  await veille(sF, "a6-entour", T0 + 16 * M);
  avancer(sF, "a6en001", T0 + 32 * M);
  const f = enTour({ session_id: "a6-entour", transcript_path: sF.transcript, tool_name: "Bash" }, T0 + 32 * M);
  verifier("A-6 témoin — en tour, agents inchangés mais ligne « session principale » : le point entier reste demandé (non jugé : les tâches du modèle)",
    /Suivi agents\n- session principale/.test(f?.hookSpecificOutput?.additionalContext || "") && /faits : a · restants : b/.test(f?.hookSpecificOutput?.additionalContext || ""), JSON.stringify(f));

  // Unités : la signature ignore l'âge, voit tout le reste ; la ligne réduite est étroite.
  const base = { id: "u1", nom: "lot", etat: "actif", ageVieMin: 1, aAvancement: true, faits: "a", restants: "b", courseMin: 40 };
  const sig = (a) => (typeof lib.empreinteLigne === "function" ? lib.empreinteLigne(a) : null);
  verifier("A-6 — signature d'une ligne : l'âge de la preuve de vie et les minutes de course sous la borne n'y comptent pas",
    sig(base) !== null && sig(base) === sig({ ...base, ageVieMin: 4, courseMin: 55 }), `${sig(base)} / ${sig({ ...base, ageVieMin: 4, courseMin: 55 })}`);
  verifier("A-6 — signature d'une ligne : l'état, les faits, les restants, la borne de 90 min et la fin d'une commande la changent",
    sig(base) !== null && [{ etat: "silencieux" }, { faits: "z" }, { restants: "z" }, { courseMin: 91 }, { etat: "commande longue", fin: T0 }, { etat: "fini", finA: T0 }].every((m) => sig({ ...base, ...m }) !== sig(base)));
  verifier("A-6 — signature d'une ligne : sans avancement, les faits et restants (non montrés) n'y comptent pas",
    sig({ ...base, aAvancement: false, faits: null, restants: null }) !== null && sig({ ...base, aAvancement: false, faits: null, restants: null }) === sig({ ...base, aAvancement: true, faits: null, restants: null }));
  const estI = lib.estInchange;
  verifier("A-6 — inchangé : mêmes lignes ou lignes en moins oui ; une ligne neuve ou modifiée non ; mémoire absente ou liste vide non",
    typeof estI === "function" && estI(["x", "y"], ["x", "y"]) === true && estI(["x", "y"], ["x"]) === true && estI(["x"], ["x", "z"]) === false && estI(["x"], ["z"]) === false
    && estI(null, ["x"]) === false && estI(undefined, ["x"]) === false && estI(["x"], []) === false && estI(["x"], null) === false);
  const ok1 = "Suivi agents · inchangé depuis 16:20";
  verifier("A-6 rouge → vert — forme réduite : reconnue seule sur sa ligne, refusée avec une autre ligne, sans heure, avec un titre ou après une phrase",
    lib.estPointDeSuivi(ok1) && lib.estPointDeSuivi(`${ok1}\n`) && !lib.estPointDeSuivi(`${ok1}\nTout va bien.`) && !lib.estPointDeSuivi("Suivi agents · inchangé") && !lib.estPointDeSuivi("Suivi agents · inchangé depuis hier")
    && !lib.estPointDeSuivi(`## ${ok1}`) && !lib.estPointDeSuivi(`Bonjour\n${ok1}`) && !lib.estPointDeSuivi("Suivi agents · inchangé depuis 16:20 · D-12 — arrêter ?"));
}

// 5. En tour (PostToolUse) : rappel au point dû, silence avant ; consigne d'agent sans avancement signalée.
const st = session("s-tour", { humainA: T0 });
const avant = enTour({ session_id: "st1", transcript_path: st.transcript, tool_name: "Bash" }, T0 + 10 * M);
verifier("en tour : rien avant 15 min", avant === null);
const apres = enTour({ session_id: "st2", transcript_path: st.transcript, tool_name: "Bash" }, T0 + 16 * M);
verifier("en tour : tour de plus de 15 min → point au contexte", /Suivi agents\n- session principale/.test(apres?.hookSpecificOutput?.additionalContext || ""));
// L'outil d'un sous-agent porte `agent_id` : aucun rappel dans son contexte, et l'échéance de la session reste due.
const sousAgent = enTour({ session_id: "st5", transcript_path: st.transcript, tool_name: "Bash", agent_id: "a1b2c3", agent_type: "campagne" }, T0 + 16 * M);
verifier("en tour : outil d'un sous-agent → aucun rappel", sousAgent === null);
verifier("en tour : rappel encore dû à la session après l'outil du sous-agent", /Suivi agents/.test(enTour({ session_id: "st5", transcript_path: st.transcript, tool_name: "Bash" }, T0 + 16.2 * M)?.hookSpecificOutput?.additionalContext || ""));
const rep = enTour({ session_id: "st2", transcript_path: st.transcript, tool_name: "Bash" }, T0 + 16.5 * M);
verifier("en tour : vérification au plus une fois par minute", rep === null);
const encore = enTour({ session_id: "st2", transcript_path: st.transcript, tool_name: "Bash" }, T0 + 22 * M);
verifier("en tour : point demandé absent du transcript, pas de nouveau rappel avant 15 min", encore === null);
const ensuite = enTour({ session_id: "st2", transcript_path: st.transcript, tool_name: "Bash" }, T0 + 31.5 * M);
verifier("en tour : nouveau rappel 15 min après le point demandé", /Suivi agents/.test(ensuite?.hookSpecificOutput?.additionalContext || ""));
// Résumé de compaction écrit après le message humain, à une heure ANTÉRIEURE : il ne déplace pas le début du tour.
const sc = session("s-compact", { humainA: T0 + 60 * M });
appendFileSync(sc.transcript, JSON.stringify({ type: "user", isCompactSummary: true, isVisibleInTranscriptOnly: true, timestamp: iso(T0), message: { role: "user", content: "This session is being continued from a previous conversation." } }) + "\n");
verifier("en tour : résumé de compaction ignoré, tour neuf muet", enTour({ session_id: "sc1", transcript_path: sc.transcript, tool_name: "Bash" }, T0 + 61 * M) === null);
appendFileSync(sc.transcript, JSON.stringify({ type: "user", timestamp: iso(T0 + 62 * M), message: { role: "user", content: [{ type: "text", text: "A1 & A2" }] } }) + "\n");
verifier("en tour : message humain après le résumé → début de tour", enTour({ session_id: "sc2", transcript_path: sc.transcript, tool_name: "Bash" }, T0 + 78 * M) !== null);
const sansAv = enTour({ session_id: "st3", transcript_path: st.transcript, tool_name: "Agent", tool_input: { prompt: "Fais X." } }, T0 + 1 * M);
verifier("Agent sans fichier d'avancement signalé", /ne nomme aucun fichier d'avancement/.test(sansAv?.hookSpecificOutput?.additionalContext || ""));
verifier("œil critique 16/12 — l'avertissement annonce la forme réduite, plus « non déclaré par l'agent »", /sans avancement déclaré/.test(sansAv?.hookSpecificOutput?.additionalContext || "") && !/non déclaré par l'agent/.test(sansAv?.hookSpecificOutput?.additionalContext || ""));
const avecAv = enTour({ session_id: "st4", transcript_path: st.transcript, tool_name: "Agent", tool_input: { prompt: "Écris dans C:/t/campagne-x/avancement.jsonl" } }, T0 + 1 * M);
verifier("Agent avec fichier d'avancement : silence", avecAv === null);

// 6. Par le lanceur d'un produit (gabarits/hooks-factory.mjs copié en forge/hooks/factory.mjs) : la veille sort en code 2 et
// son point traverse le lanceur (sortie d'erreur), en temps réel — l'agent fictif a 16 min de course.
{
  const { spawnSync } = await import("node:child_process");
  const { copyFileSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const { dirname: dn } = await import("node:path");
  const ici = dn(fileURLToPath(import.meta.url));
  const produit = mkdtempSync(join(tmpdir(), "suivi-produit-"));
  mkdirSync(join(produit, "forge", "hooks"), { recursive: true });
  copyFileSync(join(ici, "..", "gabarits", "hooks-factory.mjs"), join(produit, "forge", "hooks", "factory.mjs"));
  const sr = session("s-lanceur", { humainA: Date.now() - 17 * M });
  agent(sr, "lanc001", { lance: Date.now() - 16 * M, derniere: Date.now() - 15 * M, av: [{ ts: iso(Date.now() - M), faits: ["a"], restants: ["b"] }], description: "lanceur" });
  const r = spawnSync(process.execPath, [join(produit, "forge", "hooks", "factory.mjs"), "suivi-agents", "--veille"], {
    input: JSON.stringify({ session_id: "s-lanceur-reel", transcript_path: sr.transcript }), encoding: "utf8",
    env: { ...process.env, FORGE_ROOT: join(ici, "..", ".."), FORGE_SUIVI_POLL_MS: "50" }, timeout: 60000 });
  verifier("par le lanceur d'un produit : code 2 et point « Suivi agents » en sortie d'erreur", r.status === 2 && /Suivi agents\n- lanceur/.test(r.stderr || ""), `code ${r.status} ${String(r.stderr).slice(0, 200)}`);
  rmSync(produit, { recursive: true, force: true });
}

// 7. Les juges de fin de tour (S116) : le point vrai passe, le « faux point » est jugé, un tour d'écriture clos sur un point reste jugé.
{
  const { spawnSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  const { dirname: dn } = await import("node:path");
  const ici = dn(fileURLToPath(import.meta.url));
  const d = mkdtempSync(join(tmpdir(), "suivi-juge-"));
  const vraiF = join(d, "vrai.md"), fauxF = join(d, "faux.md");
  writeFileSync(vraiF, "Suivi agents\n- banc e2e, general-purpose · actif (preuve de vie il y a 2 min) · faits : étape 1, étape 2 · restants : étape 3\n");
  writeFileSync(fauxF, "Suivi agents\nLes agents avancent bien, tout est en ordre.\n");
  const jouer = (f) => spawnSync(process.execPath, [join(ici, "oracle-synthese.mjs"), f], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  const rv = jouer(vraiF), rf = jouer(fauxF);
  verifier("oracle-synthese : point de suivi vrai → exit 0 (S116)", rv.status === 0 && /S116/.test(rv.stdout), `code ${rv.status}`);
  verifier("oracle-synthese : faux point → jugé comme une restitution, exit 1", rf.status === 1 && !/"S116"/.test(rf.stdout), `code ${rf.status}`);
  const { jugeable } = await import("./hook-restitution.mjs");
  const pt = "Suivi agents\n- banc · présumé arrêté (preuve de vie il y a 18 min) · faits : tests PASS · restants : rapport";
  verifier("hook-restitution : point sans écriture dans le tour → non jugé", jugeable({ travail: false, dernierTexte: pt }).juge === false);
  verifier("hook-restitution : point après un affichage, rien d'écrit depuis → non jugé", jugeable({ travail: true, dernierTexte: pt, depuisDernierAffichage: { ecritures: 0, commandes: 9 } }).juge === false);
  verifier("hook-restitution : tour d'écriture clos sur un point → jugé", jugeable({ travail: true, ecritures: 2, dernierTexte: pt, depuisDernierAffichage: { ecritures: 2, commandes: 0 } }).juge === true);
  verifier("hook-restitution : faux point sans écriture, porteur d'un verdict → jugé", jugeable({ travail: false, dernierTexte: "Suivi agents\nTout est PASS." }).juge === true);
  // Œil critique du 16/12/2026 : la ligne réduite (sans champs « faits » ni « restants ») est reconnue des deux juges. Témoins : la reconnaissance ne dépendait pas de ces champs, aucun rouge possible sur le code d'avant.
  const reduit = "Suivi agents\n- explorateur lot 3 · actif (preuve de vie il y a 4 min) · sans avancement déclaré\n- banc · fini (fin il y a 3 min) · sans avancement déclaré";
  const reduitF = join(d, "reduit.md");
  writeFileSync(reduitF, reduit + "\n");
  const rr = jouer(reduitF);
  verifier("œil critique 16/12 — oracle-synthese : point de lignes réduites → exit 0 (S116)", rr.status === 0 && /S116/.test(rr.stdout), `code ${rr.status}`);
  verifier("œil critique 16/12 — hook-restitution : point de lignes réduites sans écriture → non jugé", jugeable({ travail: false, dernierTexte: reduit }).juge === false);
  verifier("œil critique 16/12 — hook-restitution : point de lignes réduites après un affichage, rien d'écrit depuis → non jugé", jugeable({ travail: true, dernierTexte: reduit, depuisDernierAffichage: { ecritures: 0, commandes: 9 } }).juge === false);
  verifier("œil critique 16/12 — hook-restitution : tour d'écriture clos sur un point de lignes réduites → toujours jugé", jugeable({ travail: true, ecritures: 2, dernierTexte: reduit, depuisDernierAffichage: { ecritures: 2, commandes: 0 } }).juge === true);
  rmSync(d, { recursive: true, force: true });
}

// TF-3427 (24/12/2026) : hors de Windows, un chemin absolu commence par « / ». Rouge sur le code d'avant : seuls « C:\… » et « /c/… » passaient, et la machine
// hébergée (Linux) rendait « présumé arrêté » tout agent dont le journal vivait sous /tmp. La plateforme s'injecte : les 2 systèmes se jugent sur ce poste.
{
  const { estAbsoluNomme, motifAbsolu, versWindows } = await import("./lib-suivi-agents.mjs");
  verifier("TF-3427 vert — hors de Windows, « /tmp/s/avancement-a.jsonl » est un chemin absolu nommé ; rouge — sous Windows, il ne l'est pas, et « C:\\… » et « /c/… » le restent partout",
    estAbsoluNomme("/tmp/s/avancement-a.jsonl", "linux") && !estAbsoluNomme("/tmp/s/avancement-a.jsonl", "win32")
      && estAbsoluNomme("C:\\dev\\x\\avancement.jsonl", "win32") && estAbsoluNomme("/c/dev/x/avancement.jsonl", "linux") && !estAbsoluNomme("forge/avancement.jsonl", "linux"));
  const cites = (plateforme) => [..."Copie : /tmp/parc/copie-a, journal forge/avancement.jsonl, page https://exemple.fr/x".matchAll(motifAbsolu(plateforme))].map((m) => m[0]);
  verifier("TF-3427 vert — hors de Windows, la copie citée « /tmp/parc/copie-a, » sert de base à un chemin relatif ; rouge — ni un chemin relatif ni une adresse n'y passent, et sous Windows rien n'est relevé",
    cites("linux").join("|") === "/tmp/parc/copie-a," && cites("win32").length === 0, JSON.stringify([cites("linux"), cites("win32")]));
  verifier("TF-3427 — « /c/dev » ne devient « c:/dev » que sous Windows", versWindows("/c/dev/x", "win32") === "c:/dev/x" && versWindows("/c/dev/x", "linux") === "/c/dev/x");
}

// TF-3427, second passage sur la machine hébergée (24/12/2026) : les 2 cas TF-3059 y rendaient « /avancement.jsonl ». Le motif du journal n'avait aucune borne
// devant sa barre : dans « forge/avancement.jsonl », il lisait « /avancement.jsonl », que `estAbsoluNomme` tient pour absolu hors de Windows. Et un chemin
// relatif écrit avec des barres inverses ne se découpait pas sous Linux. Rouge sur le code d'avant : le motif de Windows, appliqué à Linux, rend le faux chemin.
{
  const { estAbsoluNomme, motifAvancement, motifEtiquette, relatifDuSysteme } = await import("./lib-suivi-agents.mjs");
  const sortieGit = " M forge/avancement.jsonl\n M forge/couts-poste.jsonl";
  const lus = (texte, motif) => [...texte.matchAll(motif)].map((m) => m[1] || m[0]);
  const avant = lus(sortieGit, motifAvancement("win32")).filter((x) => estAbsoluNomme(x, "linux"));
  verifier("TF-3427 rouge — témoin : le motif d'avant, lu sous Linux, prend « /avancement.jsonl » dans une ligne de git status", avant.join("|") === "/avancement.jsonl", JSON.stringify(avant));
  verifier("TF-3427 vert — hors de Windows, « forge/avancement.jsonl » ne rend plus aucun chemin absolu, et « /tmp/x/avancement-wpa.jsonl » reste lu en entier",
    lus(sortieGit, motifAvancement("linux")).length === 0 && lus("Journal : /tmp/x/avancement-wpa.jsonl.", motifAvancement("linux")).join("|") === "/tmp/x/avancement-wpa.jsonl",
    JSON.stringify([lus(sortieGit, motifAvancement("linux")), lus("Journal : /tmp/x/avancement-wpa.jsonl.", motifAvancement("linux"))]));
  verifier("TF-3427 vert — hors de Windows, l'étiquette « Avancement : `/tmp/camp/L1.jsonl` » rend son chemin ; rouge — « avancement.jsonl M forge/couts.jsonl » n'en rend aucun",
    lus("Avancement : `/tmp/camp/L1.jsonl`", motifEtiquette("linux")).join("|") === "/tmp/camp/L1.jsonl" && lus("forge/avancement.jsonl M forge/couts.jsonl", motifEtiquette("linux")).length === 0,
    JSON.stringify([lus("Avancement : `/tmp/camp/L1.jsonl`", motifEtiquette("linux")), lus("forge/avancement.jsonl M forge/couts.jsonl", motifEtiquette("linux"))]));
  verifier("TF-3427 — sous Windows, les 2 motifs sont ceux d'avant : « C:\\… » et « /c/… » lus, la barre nue écartée par le filtre",
    lus("Journal : C:\\dev\\x\\avancement-a.jsonl", motifAvancement("win32")).join("|") === "C:\\dev\\x\\avancement-a.jsonl"
      && lus(sortieGit, motifAvancement("win32")).filter((x) => estAbsoluNomme(x, "win32")).length === 0
      && lus("Avancement : `C:\\camp\\L1.jsonl`", motifEtiquette("win32")).join("|") === "C:\\camp\\L1.jsonl");
  verifier("TF-3427 — un chemin relatif à barres inverses se lit avec des barres obliques hors de Windows, et reste tel quel sous Windows",
    relatifDuSysteme("forge\\etapes\\v1\\avancement-<lot>.jsonl", "linux") === "forge/etapes/v1/avancement-<lot>.jsonl"
      && relatifDuSysteme("forge\\etapes\\v1\\avancement-<lot>.jsonl", "win32") === "forge\\etapes\\v1\\avancement-<lot>.jsonl");
}

rmSync(racine, { recursive: true, force: true });
rmSync(ETAT, { recursive: true, force: true });
console.log(`hook-suivi-agents.test : ${ok}/${ok + ko} PASS — à double sens : cas rouges joués (faux point refusé, synthèse titrée refusée, point qui pose une décision refusé, `
  + "faux point jugé exit 1 par oracle-synthese, tour d'écriture clos sur un point jugé, agent fini depuis plus de 17 min jamais montré) et leurs cas verts");
process.exit(ko ? 1 : 0);

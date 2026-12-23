#!/usr/bin/env node
/**
 * relever-usages.test.mjs — le capteur des usages, dans les deux sens (TF-3340, ACT-09). Transcriptions fictives, écrites dans le dossier
 * temporaire du système, supprimées à la fin ; aucune transcription du poste n'est lue.
 *   REGLES : chaque règle de la table `USAGES` a un cas VERT (le tour est classé par elle) et un cas ROUGE (un tour voisin, qu'elle ne
 *            doit pas prendre, tombe dans l'usage d'après) ; l'ordre des règles est prouvé (3 agents et une écriture : campagne) ;
 *   DEMANDE: une demande acceptée au premier coup (0 reprise, durée du message à la fin de la réponse) ; une demande reprise 2 fois (durée
 *            jusqu'à la dernière réponse, attentes entre reprises comprises) ; le même message sans le vocabulaire de correction ouvre une
 *            autre demande ; un tour sans réponse reste dans la demande ;
 *   AUTOMATIQUE : les mêmes lignes comptent dans un projet ordinaire et sont écartées, comptées à part, dans un projet de banc ;
 *            une session sans message humain est écartée ;
 *   REFUS  : un refus du hook `Stop` pendant le tour le compte une fois ; un refus d'un autre hook, ou hors tour, ne le compte pas ;
 *   ATTENTE: l'attente se pose sur le tour qui précède le message (le script jetable la posait sur le tour d'avant : cas rouge rejoué) ;
 *   NOM    : ni le nom du dossier d'un projet ni l'identifiant entier d'une session ne sort, par le JSON comme par le texte.
 * Joué par `oracles\self-tests.mjs`.
 */
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { USAGES, classerUsage, lecteurDeSession, grouperDemandes, relever, executer, formaterTexte, categorieDeProjet, estHumain } from "./relever-usages.mjs";
import { lireLignes } from "./lib-lecture-flux.mjs";
import { correctionHumaine } from "../oracles/lib-frictions.mjs";
import { dossiersParDefaut } from "./relever-contexte-sessions.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const egal = (a, b, quoi) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${quoi} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };

// ───────── les transcriptions fictives ─────────
const BASE = Date.parse("2026-12-01T10:00:00Z");
const ts = (min) => new Date(BASE + min * 60000).toISOString();
let n = 0;
const ligne = (type, min, reste) => JSON.stringify({ parentUuid: `u${n++}`, type, timestamp: ts(min), ...reste });
const humain = (min, texte) => ligne("user", min, { origin: { kind: "human" }, message: { role: "user", content: texte } });
const reponse = (min, blocs = [{ type: "text", text: "Fait." }]) => ligne("assistant", min, { message: { role: "assistant", model: "modele-fictif", content: blocs } });
const texte = (mots) => ({ type: "text", text: Array.from({ length: mots }, () => "mot").join(" ") });
const outil = (name, input = {}) => ({ type: "tool_use", id: `t${n++}`, name, input });
const refus = (min, hookEvent = "Stop") => ligne("attachment", min, { attachment: { type: "hook_blocking_error", hookEvent, blockingError: "refus fictif" } });

const T = mkdtempSync(join(tmpdir(), "relever-usages-"));
let cas = 0;
/** Un profil fictif neuf : { profil, ecrire(projet, session, lignes) → fichier, dossiers() }. */
function profilNeuf() {
  const profil = join(T, `profil-${cas++}`);
  return {
    profil,
    ecrire(projet, session, lignes) { const d = join(profil, ".claude", "projects", projet); mkdirSync(d, { recursive: true }); const f = join(d, `${session}.jsonl`); writeFileSync(f, lignes.join("\n") + "\n", "utf8"); return f; },
    dossiers() { return dossiersParDefaut({}, profil); },
  };
}
const FENETRE = { depuis: BASE - 3600e3, jusqu: BASE + 86400e3 };
const usage = (r, nom) => r.usages.find((u) => u.usage === nom);
const PILOT = "c--dev-digit-ai-factory", PRODUIT = "c--dev-produit-fictif-un", BANC = "c--dev--stable-banc-fictif";

try {
  // ───────── REGLES : chaque règle de la table, dans les deux sens ─────────
  const classer = (c) => {
    const l = lecteurDeSession(c.categorie || "pilot");
    l.ligne(humain(0, c.texte ?? "bonjour"));
    l.ligne(reponse(1, [...(c.outils || []), c.mots === null ? { type: "tool_use", id: "x", name: "Read", input: {} } : texte(c.mots ?? 1)]));
    return l.fin().tours[0].usage;
  };
  const ecritureHors = outil("Write", { file_path: "C:/dev/pilot/scripts/a.mjs" });
  const CAS = [
    // [règle visée, vert : tour classé par la règle, rouge : tour voisin que la règle ne doit pas prendre → son usage]
    ["reecrire_un_prompt", { texte: "Optimise le prompt suivant : …" }, { texte: "Optimise la requête SQL suivante" }, "question_courte"],
    ["reecrire_un_prompt", { texte: "regarde ça", outils: [outil("Skill", { skill: "prompt-analyzer-l99" })] }, { texte: "regarde ça", outils: [outil("Skill", { skill: "autre-skill" })] }, "question_courte"],
    ["traiter_retours_registre", { texte: "TODO avance" }, { texte: "todolist de demain" }, "question_courte"],
    ["traiter_retours_registre", { texte: "Vide la boîte des retours" }, { texte: "Vide la poubelle" }, "question_courte"],
    ["publier_version_stable", { texte: "Publie la stable" }, { texte: "la version instable plante" }, "question_courte"],
    ["publier_version_stable", { texte: "go", outils: [outil("Bash", { command: "node scripts/porte-stable.mjs --lancer" })] }, { texte: "go", outils: [outil("Bash", { command: "node scripts/lister.mjs" })] }, "question_courte"],
    ["publier_version_stable", { texte: "go", outils: [outil("PowerShell", { command: "node scripts/stable/publier.mjs" })] }, { texte: "go", outils: [outil("Bash", { command: "node scripts/instable/publier.mjs" })] }, "question_courte"],
    ["trier_une_veille", { texte: "Regarde cette vidéo youtube" }, { texte: "Je veux veiller tard" }, "question_courte"],
    ["trier_une_veille", { texte: "vois ça", outils: [outil("Skill", { skill: "regarde-une-video:regarde-une-video" })] }, { texte: "vois ça", outils: [outil("Skill", { skill: "autre-skill" })] }, "question_courte"],
    ["oeil_critique", { texte: "Lance l'œil critique" }, { texte: "L'oeil du cyclone" }, "question_courte"],
    ["campagne_d_agents", { texte: "vas-y", outils: [outil("Agent"), outil("Task"), outil("Agent")] }, { texte: "vas-y", outils: [outil("Agent"), outil("Task")] }, "question_courte"],
    ["construire_chez_un_produit", { categorie: "produit", outils: [ecritureHors] }, { categorie: "pilot", outils: [ecritureHors] }, "modifier_la_factory"],
    ["produire_etude_ou_document", { outils: [outil("Write", { file_path: "C:\\dev\\pilot\\output\\03-etudes\\x.md" })] }, { outils: [outil("Write", { file_path: "C:/sessions/scratchpad/output/x.md" })] }, "modifier_la_factory"],
    ["produire_etude_ou_document", { outils: [outil("Write", { file_path: "C:/dev/pilot/output/04-plans/y.md" })] }, { outils: [outil("Write", { file_path: "C:/Windows/Temp/output/y.md" })] }, "modifier_la_factory"],
    ["modifier_la_factory", { outils: [outil("Edit", { file_path: "C:/dev/pilot/oracles/a.mjs" })] }, { outils: [outil("Read", { file_path: "C:/dev/pilot/oracles/a.mjs" })] }, "question_courte"],
    ["question_courte", { mots: 250 }, { mots: 251 }, "question_longue"],
    ["question_longue", { mots: 251 }, { mots: 250 }, "question_courte"],
    ["question_longue", { mots: null }, { mots: 3 }, "question_courte"],
  ];
  for (const [regle, vert, rouge, ailleurs] of CAS) {
    const detail = [vert.texte, vert.outils?.map((o) => o.name).join("+"), vert.mots != null ? `${vert.mots} mots` : null, vert.categorie].filter(Boolean).join(" | ");
    check(`règle ${regle} — vert (${detail}) classé par elle ; rouge (le voisin) classé ${ailleurs}`, () => {
      egal(classer(vert), regle, "cas vert");
      egal(classer(rouge), ailleurs, "cas rouge");
    });
  }
  check("règles — toutes les règles de la table sont couvertes par un cas vert, et la table compte 11 usages", () => {
    const couvertes = new Set(CAS.map((c) => c[0]));
    const manque = USAGES.filter((u) => !couvertes.has(u.nom)).map((u) => u.nom);
    if (manque.length) throw new Error(`règles sans cas : ${manque.join(", ")}`);
    egal(USAGES.length, 11, "nombre d'usages");
    egal(new Set(USAGES.map((u) => u.nom)).size, 11, "noms distincts");
  });
  check("règles — l'ordre compte : 3 agents et une écriture donnent la campagne, un prompt à réécrire passe avant les agents", () => {
    const trois = [outil("Agent"), outil("Agent"), outil("Agent")];
    egal(classer({ outils: [...trois, ecritureHors] }), "campagne_d_agents", "agents puis écriture");
    egal(classer({ texte: "optimise le prompt", outils: trois }), "reecrire_un_prompt", "prompt puis agents");
  });
  check("règles — les blocs de l'éditeur sont retirés du texte avant le classement ; une commande /nom se classe par son nom", () => {
    const l = lecteurDeSession("pilot");
    l.ligne(humain(0, "<ide_opened_file>le fichier ouvert parle de la version stable</ide_opened_file>\nbonjour"));
    l.ligne(reponse(1));
    l.ligne(humain(5, "<command-name>/todo</command-name><command-args>avance</command-args>"));
    l.ligne(reponse(6));
    egal(l.fin().tours.map((t) => t.usage), ["question_courte", "traiter_retours_registre"], "usages");
  });
  check("règles — la catégorie du projet se lit à son nom, sans que le nom sorte : pilot, forge, banc, produit, défaut automate", () => {
    egal([PILOT, "c--dev-digit-ai-forge-fictive", "c--dev--wt-lot-fictif", BANC, PRODUIT, "c--users-iguan-temp"].map(categorieDeProjet), ["pilot", "forge", "forge", "automate", "produit", "automate"], "catégories");
  });

  // ───────── DEMANDE ─────────
  check("demande — acceptée au premier coup : 0 reprise, durée du message à la fin de la réponse, sans reprise comptée", () => {
    const p = profilNeuf();
    p.ecrire(PRODUIT, "11111111-aaaa", [humain(0, "Ajoute un graphique"), reponse(8), humain(60, "Maintenant ajoute un tableau"), reponse(70)]);
    const r = relever({ dossiers: p.dossiers(), ...FENETRE });
    const e = r.ensemble;
    egal([e.tours, e.demandes.n, e.demandes.reprises_mediane, e.demandes.acceptees_au_premier_coup_pct], [2, 2, 0, 100], "tours, demandes, reprises, 1er coup");
    egal(e.demandes.duree_min, { mediane: 9, q90: 10 }, "durée des demandes (8 et 10 minutes)");
  });

  check("demande — reprise 2 fois : sa durée court du premier message à la dernière réponse, attentes comprises ; la suivante est une autre demande", () => {
    const p = profilNeuf();
    p.ecrire(PRODUIT, "22222222-bbbb", [
      humain(0, "Ajoute un graphique"), reponse(5),
      humain(20, "Non, ce n'est pas ce que j'ai demandé"), reponse(25),
      humain(40, "Toujours pas, tu as oublié la légende"), reponse(47),
      humain(120, "Passe aux tests"), reponse(130),
    ]);
    const e = relever({ dossiers: p.dossiers(), ...FENETRE }).ensemble;
    egal(e.tours, 4, "tours");
    egal(e.demandes.n, 2, "demandes");
    egal(e.demandes.duree_min, { mediane: 28.5, q90: 47 }, "durées 47 et 10 minutes");
    egal([e.demandes.reprises_mediane, e.demandes.acceptees_au_premier_coup_pct], [1, 50], "reprises 2 et 0, une demande sur deux au premier coup");
  });

  check("demande — rouge : le même second message sans le vocabulaire de correction ouvre une autre demande, 0 reprise", () => {
    egal(correctionHumaine("Non, ce n'est pas ce que j'ai demandé") !== null, true, "le vocabulaire de lib-frictions reconnaît la reprise");
    egal(correctionHumaine("Ajoute aussi un tableau"), null, "…et ne prend pas une nouvelle consigne pour une reprise");
    const p = profilNeuf();
    p.ecrire(PRODUIT, "33333333-cccc", [humain(0, "Ajoute un graphique"), reponse(5), humain(20, "Ajoute aussi un tableau"), reponse(25)]);
    const e = relever({ dossiers: p.dossiers(), ...FENETRE }).ensemble;
    egal([e.demandes.n, e.demandes.reprises_mediane, e.demandes.acceptees_au_premier_coup_pct], [2, 0, 100], "demandes, reprises, 1er coup");
  });

  check("demande — un tour sans réponse reste une reprise de la demande ouverte, il ne compte pas comme tour ; sans demande ouverte, une reprise en ouvre une", () => {
    const p = profilNeuf();
    p.ecrire(PRODUIT, "44444444-dddd", [humain(0, "Ajoute un graphique"), humain(5, "Non, refais-le autrement"), reponse(9)]);
    const r = relever({ dossiers: p.dossiers(), ...FENETRE });
    egal([r.ensemble.tours, r.ensemble.demandes.n, r.ensemble.demandes.reprises_mediane], [1, 1, 1], "tours, demandes, reprises");
    egal(r.ensemble.demandes.duree_min.mediane, 9, "durée de 0 à 9 minutes");
    const d = grouperDemandes([{ t0: 1, t_fin: 2, usage: "question_courte", categorie: "pilot", reprise: true }]);
    egal([d.length, d[0].reprises], [1, 0], "une première reprise ouvre une demande");
  });

  // ───────── AUTOMATIQUE ─────────
  check("automatique — mêmes lignes : comptées dans un projet ordinaire, écartées et comptées à part dans un projet de banc ; une session sans message humain est écartée", () => {
    const lignes = [humain(0, "Ajoute un graphique"), reponse(4)];
    const ordinaire = profilNeuf();
    ordinaire.ecrire(PRODUIT, "55555555-eeee", lignes);
    const vert = relever({ dossiers: ordinaire.dossiers(), ...FENETRE });
    egal([vert.ensemble.tours, vert.sessions.ouvertes, vert.sessions.automatiques], [1, 1, {}], "projet ordinaire");
    const banc = profilNeuf();
    banc.ecrire(BANC, "66666666-ffff", lignes);
    banc.ecrire(PRODUIT, "77777777-0000", [reponse(0), reponse(3)]);   // aucun message humain : un appel automatique
    const rouge = relever({ dossiers: banc.dossiers(), ...FENETRE });
    egal([rouge.ensemble.tours, rouge.sessions.ouvertes, rouge.ensemble.demandes.n], [0, 0, 0], "projet de banc et session sans humain");
    egal(rouge.sessions.automatiques, { automate: 1, produit: 1 }, "sessions automatiques comptées à part");
  });

  check("automatique — une ligne `user` sans origine humaine (invite d'un appel, retour de hook, résultat d'outil) n'ouvre aucun tour", () => {
    const l = lecteurDeSession("pilot");
    l.ligne(ligne("user", 0, { message: { role: "user", content: "invite d'un appel automatique" } }));
    l.ligne(ligne("user", 1, { origin: { kind: "task-notification" }, message: { role: "user", content: "fin de tâche" } }));
    l.ligne(ligne("user", 2, { origin: { kind: "human" }, isMeta: true, message: { role: "user", content: "Stop hook feedback: …" } }));
    l.ligne(ligne("user", 3, { origin: { kind: "human" }, message: { role: "user", content: [{ type: "tool_result", tool_use_id: "z", content: "ok" }] } }));
    l.ligne(reponse(4));
    const s = l.fin();
    egal([s.humains, s.tours.length], [0, 0], "messages humains, tours");
    egal(estHumain(JSON.parse(humain(0, "bonjour"))), true, "le même texte, avec l'origine humaine, ouvre un tour");
  });

  // ───────── REFUS ─────────
  check("refus — le refus du hook Stop pendant le tour le compte une fois ; un autre hook, ou un refus hors tour, ne le compte pas", () => {
    const p = profilNeuf();
    p.ecrire(PRODUIT, "88888888-1111", [
      refus(-5),                                                                  // avant tout message humain : aucun tour ouvert
      humain(0, "Ajoute un graphique"), refus(2), reponse(3), refus(4), reponse(5),   // deux refus dans un tour : un tour refusé
      humain(30, "Ajoute un tableau"), refus(32, "PreToolUse"), reponse(33),         // un autre hook : pas un refus de fin de tour
      humain(60, "Ajoute un titre"), reponse(61),
    ]);
    const e = relever({ dossiers: p.dossiers(), ...FENETRE }).ensemble;
    egal([e.tours, e.refus_fin_de_tour.tours_refuses, e.refus_fin_de_tour.pct_tours], [3, 1, 33.3], "tours, refusés, part");
  });

  // ───────── ATTENTE ─────────
  check("attente — posée sur le tour qui précède le message (10 puis 30 minutes) ; au-delà de 12 heures, écartée", () => {
    const p = profilNeuf();
    p.ecrire(PRODUIT, "99999999-2222", [
      humain(0, "Un"), reponse(1), humain(11, "Deux"), reponse(12), humain(42, "Trois"), reponse(43), humain(43 + 13 * 60, "Quatre"), reponse(43 + 13 * 60 + 1),
    ]);
    const e = relever({ dossiers: p.dossiers(), ...FENETRE }).ensemble;
    egal(e.attente_humain_min, { n: 2, mediane: 20, q90: 30 }, "attentes 10 et 30 (la 3e, de 13 heures, est écartée)");
  });

  check("attente — rouge : le pairage du script jetable (message N avec la fin du tour N-2) rend 41 minutes pour le même cas, d'où l'écart déclaré", () => {
    const l = lecteurDeSession("produit");
    for (const x of [humain(0, "Un"), reponse(1), humain(11, "Deux"), reponse(12), humain(42, "Trois"), reponse(43)]) l.ligne(x);
    const tours = l.fin().tours;
    // Le script jetable posait l'attente sur `precedent`, le tour fermé au message d'avant : à chaque message N, il rapportait la fin du tour N-2.
    const jetable = [];
    for (let i = 2; i < tours.length; i++) jetable.push((tours[i].t0 - tours[i - 2].t_fin) / 60000);
    egal(jetable, [41], "pairage du script jetable");
    egal(tours.slice(0, 2).map((t) => t.attente_ms / 60000), [10, 30], "pairage du capteur");
  });

  // ───────── FENETRE ─────────
  check("fenêtre — un tour hors de la fenêtre et un fichier modifié avant elle ne comptent pas", () => {
    const p = profilNeuf();
    p.ecrire(PRODUIT, "aaaaaaaa-3333", [humain(0, "Dans la fenêtre"), reponse(2), humain(60 * 30, "Après la fenêtre"), reponse(60 * 30 + 2)]);
    const vieux = p.ecrire(PRODUIT, "bbbbbbbb-4444", [humain(0, "Fichier ancien"), reponse(2)]);
    const ancien = new Date("2026-11-01T00:00:00Z"); utimesSync(vieux, ancien, ancien);
    const r = relever({ dossiers: p.dossiers(), ...FENETRE });
    egal([r.ensemble.tours, r.lectures.transcriptions_lues], [1, 1], "tours, fichiers lus");
  });

  // ───────── NOM ─────────
  check("nom — ni le dossier du projet ni l'identifiant entier d'une session ne sort (JSON, texte, fichier non lu nommé par ses 8 premiers caractères)", () => {
    const projet = "c--dev-produit-fictif-zorglub-secret";
    const session = "abcdef12-3456-7890-abcd-ef1234567890";
    const p = profilNeuf();
    p.ecrire(projet, "cccccccc-5555", [humain(0, "Ajoute un graphique"), reponse(4)]);
    p.ecrire(projet, session, [humain(0, "illisible")]);
    // Un lecteur qui échoue sur une transcription (verrouillée) et lit les autres par la lecture en flux.
    const sauteur = (fichier, surLigne) => (fichier.includes("abcdef12") ? { erreur: "EBUSY", lignes_trop_longues: 0 } : lireLignes(fichier, surLigne));
    const r = relever({ dossiers: p.dossiers(), ...FENETRE, lecteur: sauteur });
    const sortie = JSON.stringify(r) + "\n" + formaterTexte(r);
    for (const interdit of ["zorglub", "secret", session, "3456-7890"]) if (sortie.includes(interdit)) throw new Error(`« ${interdit} » est sorti : ${sortie.slice(0, 200)}`);
    egal(r.lectures.sautes.map((s) => s.session), ["abcdef12"], "fichier non lu, désigné par ses 8 premiers caractères");
    egal(r.lectures.fichiers_sautes, 1, "fichiers sautés");
    if (!sortie.includes("ATTENTION")) throw new Error("le texte ne dit pas le fichier non lu");
    // Par la ligne de commande aussi.
    const cli = executer(["--transcripts", p.dossiers()[0], "--json", "--depuis", ts(-60), "--jusqua", ts(24 * 60)]);
    if (/zorglub|secret/.test(cli.sortie)) throw new Error("le nom du projet sort par la ligne de commande");
    egal(cli.code, 0, "code de sortie");
  });

  // ───────── LIGNE DE COMMANDE ─────────
  check("ligne de commande — le relevé rend les 11 usages même sans tour ; code 1 sans transcription ; code 2 sur un usage faux", () => {
    const p = profilNeuf();
    p.ecrire(PRODUIT, "dddddddd-6666", [humain(0, "Ajoute un graphique"), reponse(4)]);
    const ok = executer(["--transcripts", p.dossiers()[0], "--json", "--depuis", ts(-60), "--jusqua", ts(24 * 60)]);
    egal(ok.code, 0, "code");
    const r = JSON.parse(ok.sortie);
    egal(r.usages.map((u) => u.usage), USAGES.map((u) => u.nom), "les 11 usages, dans l'ordre de la table");
    egal(r.usages.reduce((s, u) => s + u.tours, 0), r.ensemble.tours, "la somme des usages égale l'ensemble");
    const vide = profilNeuf();
    mkdirSync(join(vide.profil, "vide"), { recursive: true });
    egal(executer(["--transcripts", join(vide.profil, "vide"), "--depuis", ts(-60), "--jusqua", ts(60)]).code, 1, "aucune transcription lue");
    for (const argv of [["--inconnue"], ["--jours", "0"], ["--jours"], ["--depuis", "pas-une-date"], ["--depuis", ts(60), "--jusqua", ts(0)]]) egal(executer(argv).code, 2, `usage ${argv.join(" ")}`);
  });
} finally {
  rmSync(T, { recursive: true, force: true });
}

console.log(`\nRecette relever-usages (TF-3340, ACT-09) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);

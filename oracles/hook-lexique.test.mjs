#!/usr/bin/env node
/**
 * hook-lexique.test.mjs — le hook joue son self-test ET se comporte en hook (stdin JSON → stdout).
 * Joué par `oracles\self-tests.mjs` (I2). Deux sens : un message d'appel produit une ligne de
 * contexte nommant le skill ; un message ordinaire ne produit RIEN (stdout vide, exit 0).
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readdirSync, writeFileSync, readFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HOOK = join(dirname(fileURLToPath(import.meta.url)), "hook-lexique.mjs");
// Mandat du 30/11/2026 (boussole au premier tour) : le hook calcule la boussole et note l'astuce vue dans le dossier de l'utilisateur ;
// sous recette, jamais le vrai `~/.digit-ai` ni les vraies transcriptions, pour tous les cas de ce fichier.
process.env.FORGE_UTILISATEUR_DIR = mkdtempSync(join(tmpdir(), "lexique-utilisateur-"));
process.env.FORGE_TRANSCRIPTS_DIR = join(process.env.FORGE_UTILISATEUR_DIR, "transcripts");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const jouer = (prompt) => spawnSync(process.execPath, [HOOK], { encoding: "utf8", input: JSON.stringify({ prompt }) });

// Le compte est ÉPINGLÉ, et c'est voulu : un cas qui disparaît sans que personne le voie est la
// façon la moins chère de faire passer une recette. Il se relève donc à chaque ajout — ici de 13 à
// 19 le 22/09 (TF-1239), les six cas neufs jugeant la PROVENANCE du message et non le lexique ;
// puis de 19 à 20 le même jour (TF-1314), le message d'une autre session Claude Code ; puis de 20 à
// 29 le 25/09 (TF-1418), les 9 cas neufs jugeant les NIVEAUX : 6 mots-clés, 2 de portée, 1 d'origine ;
// puis de 29 à 39 le 28/09 (R-57, cas écrits le 24/09) : neuf cas de la CONSIGNE de règle — quatre
// éloges de forme ou demandes de gabarit, cinq phrases voisines qui ne doivent rien déclencher — et
// un cas de provenance ; puis de 39 à 45 le 01/10 (réponse humaine « 42a ») : la consigne du
// PROCESSUS, 3 messages humains réels qui corrigent un processus et 3 phrases voisines épargnées ;
// puis de 45 à 47 le 01/10 (niveau Moyen en essai) : « moyen : » reconnu en tête, et ailleurs non ;
// puis de 47 à 48 le 13/10 (étape 3, D-68 (a)) : un produit portant `forge/NIVEAUX.md` est en service ;
// puis de 48 à 58 le 15/10 (TF-1735, D-1 (a)) : la consigne de l'AUDIT DU PRODUIT, 4 demandes reconnues
// et 6 phrases voisines épargnées (audits spécialisés, run de forge-tests) ; puis de 58 à 66 le 15/10
// (TF-1753) : la question d'IMITATION, 4 questions « comme X » reconnues et 4 phrases voisines épargnées ;
// puis de 66 à 74 le 19/10 (TF-1885) : la route jugée sur le texte de l'humain hors bloc collé ou cité,
// 2 cas fondateurs (prompt collé, formule du lexique qui prime) et 6 cas voisins dans les deux sens ;
// puis de 74 à 81 le 05/11 (TF-2144) : le standard d'audit du client lu avant le routage, 7 cas dans les deux sens ;
// puis de 81 à 93 le 09/11 (TF-2301) : le verbe de la demande porte l'audit, 7 mentions épargnées (identifiant,
// énumération d'idées, citation, constat) et 5 demandes reconnues dont celles qui portent des mots voisins ;
// puis de 93 à 97 le 21/11 (boussole, L-02 et L-05) : la formule « où en suis-je ? » dans les deux sens, et la consigne du premier tour.
// Puis de 97 à 104 le 23/11/2026 (TF-2795) : la consigne « synchro », 4 verts et 3 rouges.
// Puis de 104 à 106 le 30/11/2026 (mandat « boussole au premier tour et astuces », D-249 (a)) : la consigne L-05 sans la boussole, et la
// ligne de la boussole qui cite ses lignes comme des données, l'astuce après la boussole.
// Puis de 106 à 116 le 05/12/2026 (consigne « le Trio », commit e130ab7d, qui laissait ce compte à 106) : 5 verts et 5 rouges ;
// puis de 116 à 128 le même jour (consigne « Crée un skill TODO ») : 6 verts et 6 rouges du skill todo ;
// puis de 128 à 136 le même jour (TF-2848, TF-3001) : « format de sortie » et la règle posée par le porteur, 4 verts et 4 rouges ;
// puis de 136 à 145 le 15/12/2026 (T10 de la revue « Challenge du Trio par le Trio » 20261215a) : 4 verts et 5 rouges ;
// puis de 145 à 155 le même jour (V22 de la revue 20261215b) : 4 verts et 6 rouges ;
// puis de 155 à 167 le 17/12/2026 (T19 de la revue « Challenge du Trio 1.17.0 par le Trio » 20261217a) : 6 verts et 6 rouges ;
// puis de 167 à 178 le 22/12/2026 (A6, S193 : un défaut signalé par le porteur pose la réponse en trois parties) : 5 verts et 6 rouges.
check("self-test du hook : 178 cas verts", () => {
  const r = spawnSync(process.execPath, [HOOK, "--self-test"], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`exit ${r.status} : ${r.stdout}`);
  if (!/178 PASS, 0 FAIL/.test(r.stdout)) throw new Error(`compte inattendu : ${r.stdout.split("\n").pop()}`);
});
// TF-2301 — la consigne d'une série d'animations qui cite `forge-audit` dans une liste d'idées ne reçoit plus la route d'audit ;
// la même liste suivie d'une demande portée par un verbe la reçoit. Joué au point d'entrée réel.
check("hook — une liste d'idées qui cite forge-audit n'injecte rien, la même liste suivie de « lance un audit complet du projet » injecte la route", () => {
  const liste = "Idées d'animation pour la série :\n- forge-audit qui passe le produit au crible\n- un audit du produit raconté en 30 secondes\n- le site qui s'anime";
  const non = jouer(liste);
  const oui = jouer(`${liste}\nPuis lance un audit complet du projet`);
  if (non.status !== 0 || non.stdout.trim() !== "") throw new Error(`la liste d'idées reçoit une consigne : ${non.stdout}`);
  if (oui.status !== 0 || !/\[audit — hook-lexique\][^\n]*forge-audit/.test(oui.stdout)) throw new Error(`la demande portée par un verbe ne reçoit pas la route : ${oui.stdout}`);
});
// TF-2144 — le point d'entrée RÉEL lit le standard d'audit du client : une session ouverte dans un produit d'un dossier `_<client>` dont le projet
// commun publie une porte reçoit cette porte dans la consigne d'audit ; la même demande hors de tout client reçoit la consigne d'avant.
check("hook — « lance un audit complet du projet » chez un client qui publie sa porte → la consigne nomme le standard et sa porte, hors client elle ne change pas", () => {
  const parc = mkdtempSync(join(tmpdir(), "lexique-client-"));
  mkdirSync(join(parc, "_ClientFictif", "commun", "kit"), { recursive: true });
  mkdirSync(join(parc, "_ClientFictif", "produit-a"), { recursive: true });
  mkdirSync(join(parc, "produit-libre"), { recursive: true });
  writeFileSync(join(parc, "_ClientFictif", "commun", "CONVENTIONS-CLIENT.md"), "# Conventions\n\n- Audit : porte du kit obligatoire.\n", "utf8");
  writeFileSync(join(parc, "_ClientFictif", "commun", "kit", "verifier-rapport-audit.mjs"), "// porte fictive\n", "utf8");
  const lancer = (cwd) => spawnSync(process.execPath, [HOOK], { encoding: "utf8", input: JSON.stringify({ prompt: "lance un audit complet du projet", cwd }),
    // FORGE_RACINE_POSTE prime sur FORGE_ROOT (racineDuPoste) : hérité de la porte de la version stable, il égarait le parc jetable (17/12/2026).
    env: { ...process.env, FORGE_ROOT: parc, FORGE_RACINE_POSTE: parc, CLAUDE_PROJECT_DIR: cwd } });
  const chez = lancer(join(parc, "_ClientFictif", "produit-a"));
  if (chez.status !== 0 || !/STANDARD D'AUDIT PUBLIÉ PAR LE CLIENT _ClientFictif/.test(chez.stdout) || !/verifier-rapport-audit\.mjs/.test(chez.stdout)) throw new Error(`standard absent : ${chez.stdout}`);
  const libre = lancer(join(parc, "produit-libre"));
  if (libre.status !== 0 || !/\[audit — hook-lexique\]/.test(libre.stdout) || /STANDARD D'AUDIT PUBLIÉ/.test(libre.stdout)) throw new Error(`hors client : ${libre.stdout}`);
});
// A6 (22/12/2026, S193) — un défaut signalé, joué au point d'entrée réel : le message du porteur dit mot pour mot reçoit la consigne des trois parties (origine, correction,
// au moins 2 propositions sur la cause avec ce qu'elles changent) ; sa négation (une décision « non, on garde (b) », une demande neuve, un reproche cité) ne reçoit rien.
check("hook — un défaut signalé injecte la consigne des trois parties (S193), une décision « non », une demande neuve et un reproche cité n'injectent rien", () => {
  const oui = jouer("Pourquoi tu n'as pas traité la correction des échanges avec le Trio ? La diapositive s'ouvre sur un encadré rouge.");
  if (oui.status !== 0 || !/\[defaut-signale — hook-lexique\][^\n]*TROIS parties[^\n]*Origine du défaut[^\n]*Correction du livrable[^\n]*DEUX propositions/.test(oui.stdout)) throw new Error(`consigne absente : ${oui.stdout}`);
  for (const rouge of ["Non, on garde l'option (b).", "Ajoute une diapositive sur la méthode ISTO", "Voici le retour du client :\n> Ce n'est pas ce qu'on avait convenu"]) {
    const non = jouer(rouge);
    if (non.status !== 0 || /defaut-signale/.test(non.stdout)) throw new Error(`« ${rouge} » reçoit la consigne : ${non.stdout}`);
  }
});
// TF-1753 — la question de l'humain, jouée au point d'entrée réel : elle reçoit la consigne
// d'imitation ; « Demande à la Factory de le faire », délégation explicite, ne reçoit rien.
check("hook — « peut-on le faire comme la Factory ? » injecte la consigne d'imitation, la délégation explicite rien", () => {
  const oui = jouer("Est-ce que le projet commun peut faire le tirage automatique comme la factory le fait à l'ouverture de session ?");
  const non = jouer("Demande à la Factory de le faire");
  if (oui.status !== 0 || !/\[imitation — hook-lexique\][^\n]*IMITATION/.test(oui.stdout)) throw new Error(`consigne absente : ${oui.stdout}`);
  if (non.stdout.trim() !== "") throw new Error(`la délégation explicite reçoit la consigne : ${non.stdout}`);
});

// R-57 — le point d'entrée RÉEL injecte la consigne sur le message qui a fondé la règle, et rien sur
// sa négation : la recette interne juge les fonctions, celle-ci juge ce que le hook ÉCRIT.
check("hook — un verdict de forme injecte la consigne R-57, sa négation n'injecte rien", () => {
  const oui = jouer("Le format du guide est vraiment top. Enregistre ce document en gabarit pour la Factory");
  const non = jouer("Le format n'est pas top, reprends les marges");
  if (oui.status !== 0 || !/\[R-57 — hook-lexique\]/.test(oui.stdout)) throw new Error(`rien injecté : ${oui.stdout}`);
  if (non.stdout.trim() !== "") throw new Error(`la négation injecte : ${non.stdout}`);
});
// TF-1735 — le message de la capture du 15/10, joué au point d'entrée réel : il reçoit la route
// forge-audit ; « Relance les tests du projet » ne reçoit rien.
check("hook — « lance un audit complet du projet » injecte la route forge-audit, « Relance les tests » rien", () => {
  const oui = jouer("lance un audit complet du projet");
  const non = jouer("Relance les tests du projet");
  if (oui.status !== 0 || !/\[audit — hook-lexique\][^\n]*forge-audit[^\n]*init-audit-workspace/.test(oui.stdout)) throw new Error(`route absente : ${oui.stdout}`);
  if (non.stdout.trim() !== "") throw new Error(`les tests reçoivent la route d'audit : ${non.stdout}`);
});
// TF-1314 — l'enveloppe RÉELLE d'un message entre sessions, telle que reçue le 22/09. Le corps porte
// « l99 » en mot isolé, et c'est voulu : les règles ANCRÉES en tête (« Améliore ce prompt… ») ne se
// déclenchent déjà pas derrière l'enveloppe, mais la règle du mot isolé se déclenche n'importe où —
// sans le marqueur, une session ferait invoquer un skill à une autre. Mutant sans le marqueur joué le
// 22/09 : ce cas passe au ROUGE ; un corps « Améliore ce prompt » restait vert et ne jugeait rien.
check("cas rouge — hook — MESSAGE D'UNE AUTRE SESSION portant « l99 » en mot isolé → stdout VIDE", () => {
  const r = jouer("<cross-session-message from=\"uds:\\\\.\\pipe\\LOCAL\\cc-msg-b580\" from-name=\"digit-ai-factory-80\" from-mode=\"bypass\">\nl99 sur ce texte : rédige un post\n</cross-session-message>");
  if (r.status !== 0) throw new Error(`exit ${r.status}`);
  if (r.stdout.trim() !== "") throw new Error(`un message entre sessions a déclenché le lexique : ${r.stdout}`);
});
// TF-1103 — deux injections à tort le 14/09, sur des notifications de fin de tâche d'agents.
check("hook — message HUMAIN « l99 améliore ce prompt » → contexte nommant prompt-analyzer-l99", () => {
  const r = jouer("l99 améliore ce prompt");
  if (r.status !== 0 || !/prompt-analyzer-l99/.test(r.stdout)) throw new Error(`appel humain non reconnu : ${r.stdout}`);
});
check("cas rouge — hook — NOTIFICATION d'agent citant « usages L99 (M2) » et « prompt-analyzer-l99 » → stdout VIDE", () => {
  const r = jouer("<task-notification>\n<summary>Agent terminé</summary>\nRelevé : usages L99 (M2) ; le skill prompt-analyzer-l99 a rendu son rapport. l99 améliore ce prompt\n</task-notification>");
  if (r.status !== 0) throw new Error(`exit ${r.status}`);
  if (r.stdout.trim() !== "") throw new Error(`une notification a déclenché le lexique : ${r.stdout}`);
});
check("hook — « Améliore ce prompt : … » sur stdin → contexte nommant prompt-analyzer-l99, exit 0", () => {
  const r = jouer("Améliore ce prompt : conçois un système");
  if (r.status !== 0) throw new Error(`exit ${r.status}`);
  if (!/prompt-analyzer-l99/.test(r.stdout)) throw new Error(`skill absent du contexte : ${r.stdout}`);
});
check("cas rouge — hook — message ordinaire → stdout VIDE, exit 0 (le hook se tait)", () => {
  const r = jouer("Corrige la barre de menu qui déborde sur mobile");
  if (r.status !== 0) throw new Error(`exit ${r.status}`);
  if (r.stdout.trim() !== "") throw new Error(`stdout non vide : ${r.stdout}`);
});
check("cas rouge — hook — stdin illisible (pas du JSON) → exit 0, jamais un blocage du message", () => {
  const r = spawnSync(process.execPath, [HOOK], { encoding: "utf8", input: "pas du json" });
  if (r.status !== 0) throw new Error(`exit ${r.status}`);
});
// TF-1418 — les NIVEAUX joués en hook réel. La ligne sort au pilot, où `references/NIVEAUX.md`
// existe, et chez un produit qui porte le texte hérité `forge/NIVEAUX.md` (étape 3, D-68 (a) du
// 13/10/2026) ; le même message dans un dossier qui ne porte ni l'un ni l'autre ne produit rien.
const PILOT = join(dirname(HOOK), "..");
// `CLAUDE_PROJECT_DIR` (posée aux hooks par Claude Code) ne fuit pas dans la recette : un cas la pose lui-même (TF-1943).
const envSansProjet = () => { const e = { ...process.env }; delete e.CLAUDE_PROJECT_DIR; return e; };
const jouerDans = (prompt, cwd, projetDir = null) => spawnSync(process.execPath, [HOOK], { encoding: "utf8", input: JSON.stringify({ prompt, cwd }),
  env: projetDir ? { ...envSansProjet(), CLAUDE_PROJECT_DIR: projetDir } : envSansProjet() });
check("hook — « vite : » dans une session du pilot → ligne de niveau Simple", () => {
  const r = jouerDans("vite : où est la liste des éléments ?", PILOT);
  if (r.status !== 0) throw new Error(`exit ${r.status}`);
  if (!/\[NIVEAU — hook-lexique\][^\n]*Simple/.test(r.stdout)) throw new Error(`niveau Simple absent : ${r.stdout}`);
});
check("hook — « vite : » chez un produit portant forge/NIVEAUX.md → ligne Simple citant forge\\NIVEAUX.md", () => {
  const produit = mkdtempSync(join(tmpdir(), "produit-"));
  mkdirSync(join(produit, "forge"));
  writeFileSync(join(produit, "forge", "NIVEAUX.md"), "# fixture\n");
  const r = jouerDans("vite : où est la liste des éléments ?", produit);
  if (r.status !== 0) throw new Error(`exit ${r.status}`);
  if (!/\[NIVEAU — hook-lexique\][^\n]*Simple[^\n]*forge\\NIVEAUX\.md/.test(r.stdout)) throw new Error(`ligne absente ou chemin du pilot cité : ${r.stdout}`);
});
check("cas rouge — hook — « vite : » dans un dossier sans NIVEAUX.md, comme un produit non équipé → stdout VIDE", () => {
  const r = jouerDans("vite : où est la liste des éléments ?", mkdtempSync(join(tmpdir(), "produit-")));
  if (r.status !== 0) throw new Error(`exit ${r.status}`);
  if (r.stdout.trim() !== "") throw new Error(`un dossier hors pilot a reçu la ligne de niveau : ${r.stdout}`);
});
// TF-1943 (29/10/2026) — LES NIVEAUX SE JUGENT AU PROJET, PAS AU SOUS-DOSSIER OÙ LA SESSION S'EST DÉPLACÉE. Depuis que les hooks se déclenchent après un `cd`
// (commandes ancrées sur CLAUDE_PROJECT_DIR, TF-1903), l'entrée porte `cwd` = le sous-dossier, où ni `references/NIVEAUX.md` ni `forge/NIVEAUX.md` n'existent :
// le hook se taisait. ROUGE : le MÊME « vite : », `cwd` dans un sous-dossier du pilot, d'un produit, puis par CLAUDE_PROJECT_DIR.
check("rouge — « vite : » depuis un sous-dossier du pilot → ligne de niveau Simple (racine git)", () => {
  const r = jouerDans("vite : où est la liste des éléments ?", join(PILOT, "scripts"));
  if (r.status !== 0) throw new Error(`exit ${r.status}`);
  if (!/\[NIVEAU — hook-lexique\][^\n]*Simple/.test(r.stdout)) throw new Error(`le hook a lu le sous-dossier, niveau absent : « ${r.stdout} »`);
});
check("rouge — « vite : » depuis un sous-dossier d'un produit (dépôt portant forge/NIVEAUX.md) → ligne Simple", () => {
  const produit = mkdtempSync(join(tmpdir(), "produit-"));
  mkdirSync(join(produit, ".git")); mkdirSync(join(produit, "forge", "essai"), { recursive: true }); mkdirSync(join(produit, "src"));
  writeFileSync(join(produit, "forge", "NIVEAUX.md"), "# fixture\n");
  for (const sous of [join(produit, "src"), join(produit, "forge", "essai")]) {
    const r = jouerDans("vite : où est la liste des éléments ?", sous);
    if (r.status !== 0 || !/\[NIVEAU — hook-lexique\][^\n]*Simple/.test(r.stdout)) throw new Error(`depuis ${sous.slice(produit.length)} : niveau absent : « ${r.stdout} »`);
  }
});
check("rouge — CLAUDE_PROJECT_DIR prime sur cwd : « vite : » depuis un dossier sans rien → ligne Simple", () => {
  const r = jouerDans("vite : où est la liste des éléments ?", mkdtempSync(join(tmpdir(), "ailleurs-")), PILOT);
  if (r.status !== 0 || !/\[NIVEAU — hook-lexique\][^\n]*Simple/.test(r.stdout)) throw new Error(`la variable est ignorée : « ${r.stdout} »`);
});
check("hook — « complet : » dans une session du pilot → ligne de niveau Complexe", () => {
  const r = jouerDans("complet : où en est le parc ?", PILOT);
  if (r.status !== 0) throw new Error(`exit ${r.status}`);
  if (!/\[NIVEAU — hook-lexique\][^\n]*Complexe/.test(r.stdout)) throw new Error(`niveau Complexe absent : ${r.stdout}`);
});
// TF-1958 (D-76 (c), 26/10/2026) — LA LETTRE D'UNE DÉCISION OUVERTE. Quatre fois en 7 jours, un message
// sans lettre (« exécute le prompt », « Fais 226 », « écris l'email ») a été pris pour le choix de
// l'option recommandée d'une décision encore ouverte. Le hook joue au point d'entrée réel, transcript
// à l'appui (champ `transcript_path`) : il rappelle les D-N ouvertes quand le message ne cite aucune
// lettre, et se tait quand il en cite une, quand c'est un sélecteur d'action (« A1 »), quand le
// transcript ne pose aucune décision ou qu'elle a été tranchée depuis. Il ne bloque jamais.
const assistant = (id, texte) => ({ type: "assistant", message: { id, role: "assistant", content: [{ type: "text", text: texte }] } });
const humain = (texte) => ({ type: "user", origin: { kind: "human" }, message: { role: "user", content: texte } });
const DECISION_99 = "## 3. Décisions\n\n> **D-99 — Publier la page maintenant ?**\n>\n> | Option | Effet |\n> | (a) oui | publie |\n> | (b) non | garde |\n>\n> Recommandation : (a).\n";
const transcrire = (records) => {
  const p = join(mkdtempSync(join(tmpdir(), "transcript-")), "session.jsonl");
  writeFileSync(p, records.map((r) => JSON.stringify(r)).join("\n") + "\n");
  return p;
};
const jouerAvec = (prompt, records) =>
  spawnSync(process.execPath, [HOOK], { encoding: "utf8", input: JSON.stringify({ prompt, transcript_path: transcrire(records), cwd: mkdtempSync(join(tmpdir(), "produit-")) }) });
const APRES_D99 = [humain("où en est la publication ?"), assistant("m1", DECISION_99)];
check("cas rouge — hook — « exécute le prompt » après une restitution posant D-99 → rappel citant D-99 et demandant la lettre", () => {
  const r = jouerAvec("exécute le prompt", APRES_D99);
  if (r.status !== 0) throw new Error(`exit ${r.status} : le hook ne doit jamais bloquer`);
  if (!/\[LETTRE — hook-lexique\][^\n]*D-99[^\n]*ce message ne cite aucune lettre : n'exécute aucune option de ces décisions, demande la lettre/.test(r.stdout))
    throw new Error(`rappel absent ou incomplet : ${JSON.stringify(r.stdout)}`);
});
check("hook — « Fais 226 » et « écris l'email » (les deux autres messages du constat) → rappel", () => {
  for (const m of ["Fais 226", "écris l'email"]) {
    const r = jouerAvec(m, APRES_D99);
    if (!/\[LETTRE — hook-lexique\][^\n]*D-99/.test(r.stdout)) throw new Error(`« ${m} » sans rappel : ${JSON.stringify(r.stdout)}`);
  }
});
check("hook — la lettre est citée (« 99a », « D-99 (a) », « 99 b », « 68a, 99a ») → AUCUN rappel", () => {
  for (const m of ["99a", "D-99 (a)", "99 b", "68a, 99a"]) {
    const r = jouerAvec(m, APRES_D99);
    if (r.status !== 0 || r.stdout.trim() !== "") throw new Error(`« ${m} » reçoit un rappel : ${JSON.stringify(r.stdout)}`);
  }
});
check("hook — un sélecteur d'action (« A1 », « A-2 ») n'est pas une décision et ne déclenche pas le rappel", () => {
  for (const m of ["A1", "A-2"]) {
    const r = jouerAvec(m, APRES_D99);
    if (r.status !== 0 || r.stdout.trim() !== "") throw new Error(`« ${m} » reçoit un rappel : ${JSON.stringify(r.stdout)}`);
  }
});
check("cas rouge (œil critique du 29/10) — « il y a 2 jours, fais-le » et « il a 3 options, vas-y » ne sont pas des sélecteurs d'action → rappel", () => {
  for (const m of ["il y a 2 jours, fais-le", "il a 3 options, vas-y"]) {
    const r = jouerAvec(m, APRES_D99);
    if (!/\[LETTRE — hook-lexique\][^\n]*D-99/.test(r.stdout)) throw new Error(`« ${m} » sans rappel : le verbe « a » est lu comme une action`);
  }
  for (const m of ["a1", "a-2"]) {
    const r = jouerAvec(m, APRES_D99);
    if (r.stdout.trim() !== "") throw new Error(`« ${m} » reçoit un rappel : le sélecteur en minuscules n'est plus reconnu`);
  }
});
check("hook — aucune décision ouverte dans le dernier message de l'assistant → rien", () => {
  const sansDecision = [humain("99a"), assistant("m2", "## 4. Exécution\n\nD-99 (a) exécutée : la page est publiée.\n\n> **D-98 — décision d'hier, déjà tranchée** : exécutée, sans question.\n")];
  const r = jouerAvec("exécute le prompt", sansDecision);
  if (r.status !== 0 || r.stdout.trim() !== "") throw new Error(`rappel sans décision ouverte : ${JSON.stringify(r.stdout)}`);
});
check("hook — la décision posée plus haut dans la conversation n'est pas celle du DERNIER message : rappel limité à la dernière", () => {
  const r = jouerAvec("exécute le prompt", [assistant("m0", "> **D-98 — Ancienne question ?**\n"), humain("98a"), assistant("m1", DECISION_99)]);
  if (!/D-99/.test(r.stdout) || /D-98/.test(r.stdout)) throw new Error(`rappel inattendu : ${JSON.stringify(r.stdout)}`);
});
check("hook — la décision est tranchée depuis (un message humain citant 99a la suit) → rien", () => {
  const r = jouerAvec("exécute le prompt", [humain("où en est la publication ?"), assistant("m1", DECISION_99), humain("99a")]);
  if (r.status !== 0 || r.stdout.trim() !== "") throw new Error(`rappel d'une décision tranchée : ${JSON.stringify(r.stdout)}`);
});
check("hook — un message qui n'est pas de l'humain (notification d'agent) ne reçoit pas le rappel", () => {
  const r = jouerAvec("<task-notification>\n<summary>Agent terminé</summary>\nrapport remis\n</task-notification>", APRES_D99);
  if (r.status !== 0 || r.stdout.trim() !== "") throw new Error(`notification avec rappel : ${JSON.stringify(r.stdout)}`);
});
check("cas rouge — hook — transcript absent, illisible ou sans champ → rien, exit 0, jamais un blocage", () => {
  // ISTO 3.2 (D-321 (a), 23/12/2026) : dans un projet qui porte le référentiel ISTO, une entrée avec `transcript_path` reçoit aussi la ligne
  // de rappel de la capture. Ce cas juge le silence de la lettre (TF-1958) : il se joue donc dans un projet jetable sans référentiel ISTO, où
  // « rien » reste exigé à la lettre, et le dossier courant de la recette (le pilot, d'ordinaire) ne décide plus du résultat. Dans un projet
  // ISTO, la même entrée ne rend que la ligne de rappel, jamais une ligne de lettre.
  const horsIsto = mkdtempSync(join(tmpdir(), "lexique-hors-isto-"));
  const jouerHorsIsto = (entree) => spawnSync(process.execPath, [HOOK], { encoding: "utf8", cwd: horsIsto, input: JSON.stringify(entree), env: envSansProjet() });
  for (const entree of [{ prompt: "exécute le prompt" }, { prompt: "exécute le prompt", transcript_path: join(tmpdir(), "n-existe-pas.jsonl") }]) {
    const r = jouerHorsIsto(entree);
    if (r.status !== 0 || r.stdout.trim() !== "") throw new Error(`sortie inattendue (exit ${r.status}) : ${JSON.stringify(r.stdout)}`);
  }
  const illisible = join(mkdtempSync(join(tmpdir(), "transcript-")), "x.jsonl");
  writeFileSync(illisible, "ceci n'est pas du JSON\n{ casse\n");
  const r = jouerHorsIsto({ prompt: "exécute le prompt", transcript_path: illisible });
  if (r.status !== 0 || r.stdout.trim() !== "") throw new Error(`transcript illisible : exit ${r.status}, ${JSON.stringify(r.stdout)}`);
  const isto = mkdtempSync(join(tmpdir(), "lexique-isto-lettre-"));
  mkdirSync(join(isto, ".git")); mkdirSync(join(isto, "references")); writeFileSync(join(isto, "references", "INTENTION.md"), "# fixture\n");
  const ri = spawnSync(process.execPath, [HOOK], { encoding: "utf8", cwd: isto, input: JSON.stringify({ prompt: "exécute le prompt", transcript_path: illisible, cwd: isto }), env: envSansProjet() });
  const lignesRi = ri.stdout.split("\n").filter((l) => l.trim());
  if (ri.status !== 0 || lignesRi.length !== 1 || !lignesRi[0].startsWith("[isto] ")) throw new Error(`projet ISTO : exit ${ri.status}, ${JSON.stringify(ri.stdout)}`);
});
// TF-2214 (16/11/2026) — la lettre du porteur s'écrit au registre des décisions du PILOT : une entrée `reponse` par décision, ses lettres seules, jamais le
// texte du message ; hors du pilot (un produit a ses propres D-N), sans lettre, ou pour un numéro absent du registre, rien ne s'écrit. Joué au point d'entrée réel.
check("hook — « 48b » dans une session du pilot consigne la réponse de D-48 au registre (lettre seule) ; sans lettre, hors pilot, numéro inconnu ou texte long : rien", () => {
  const dir = mkdtempSync(join(tmpdir(), "lexique-reponse-"));
  const registre = join(dir, "REGISTRE.jsonl");
  const maintenant = new Date().toISOString();
  const decision = (n) => JSON.stringify({ type: "decision", n, question: `Question de la décision ${n} ?`, date: maintenant.slice(0, 10), ts: maintenant, origine: "reservation" });
  writeFileSync(registre, [JSON.stringify({ type: "registre", version: 1 }), decision(48), decision(49)].join("\n") + "\n", "utf8");
  const PILOT = join(dirname(HOOK), "..");
  const lancer = (prompt, cwd = PILOT) => spawnSync(process.execPath, [HOOK], { encoding: "utf8", cwd, input: JSON.stringify({ prompt, cwd }),
    env: { ...process.env, FORGE_REGISTRE_DECISIONS_PILOT: registre, CLAUDE_PROJECT_DIR: cwd } });
  const reponses = () => readFileSync(registre, "utf8").split("\n").filter((l) => /"type":"reponse"/.test(l)).map((l) => JSON.parse(l));
  for (const [prompt, cwd] of [["oui, fais-le", PILOT], ["49", PILOT], ["99a", PILOT], ["48b", dir], ["48b " + "mot ".repeat(100), PILOT]]) {
    const r = lancer(prompt, cwd);
    if (r.status !== 0) throw new Error(`exit ${r.status} sur « ${prompt.slice(0, 20)} »`);
    if (reponses().length) throw new Error(`« ${prompt.slice(0, 20)}… » (cwd ${cwd === PILOT ? "pilot" : "produit"}) a écrit une réponse : ${JSON.stringify(reponses())}`);
  }
  const r = lancer("48b");
  if (r.status !== 0) throw new Error(`exit ${r.status}`);
  const e = reponses();
  if (e.length !== 1 || e[0].n !== 48 || e[0].lettres.join() !== "b" || e[0].origine !== "hook-lexique" || "texte" in e[0] || "message" in e[0]) throw new Error(`entrée attendue pour D-48 : ${JSON.stringify(e)}`);
  lancer("48a"); lancer("48b");
  if (reponses().length !== 1) throw new Error("une seconde réponse a été ajoutée pour D-48");
  lancer("49a + b");
  if (reponses().map((x) => `${x.n}${x.lettres.join("+")}`).join() !== "48b,49a+b") throw new Error(`D-49 non consignée : ${JSON.stringify(reponses())}`);
});
// ---- Mandat « boussole au premier tour et astuces » du 30/11/2026 (D-249 (a)) : recettes 1 à 4, 11, 13, 14 et 16 ---------------------
// Le hook `sessions` (SessionStart) pose le marqueur ; ce hook le consomme au premier message humain et injecte la boussole, puis
// l'astuce « Le saviez-vous ? », comme des lignes citées. Tout se joue par les processus réels, dossier de l'utilisateur jetable par cas.
{
  const SESSIONS = join(dirname(HOOK), "hook-sessions.mjs");
  const RESTITUTION = join(dirname(HOOK), "hook-restitution.mjs");
  const produitB = mkdtempSync(join(tmpdir(), "lexique-boussole-produit-"));
  const envSans = () => { const e = { ...process.env }; delete e.CLAUDE_PROJECT_DIR; delete e.FORGE_SESSION_ID; return e; };
  const nouveauDossier = () => mkdtempSync(join(tmpdir(), "lexique-boussole-u-"));
  const demarrer = (U, id, source) => spawnSync(process.execPath, [SESSIONS], { encoding: "utf8", cwd: produitB,
    input: JSON.stringify({ hook_event_name: "SessionStart", session_id: id, source, cwd: produitB, transcript_path: join(U, `${id}.jsonl`) }), env: { ...envSans(), FORGE_UTILISATEUR_DIR: U } });
  const message = (U, id, prompt, plus = {}) => spawnSync(process.execPath, [HOOK], { encoding: "utf8", cwd: produitB,
    input: JSON.stringify({ hook_event_name: "UserPromptSubmit", session_id: id, prompt, cwd: produitB, ...plus }), env: { ...envSans(), FORGE_UTILISATEUR_DIR: U } });
  const marqueurs = (U) => { try { return readdirSync(join(U, "sessions")).sort(); } catch { return []; } };
  const BOUSSOLE_CITEE = /^« Boussole — [^\n]*»$/m;
  const ASTUCE_CITEE = /^« Le saviez-vous \? [^\n]*»$/m;
  const boussoleSuivieDeLAstuce = (sortie) => {
    const l = sortie.split("\n");
    const iB = l.findIndex((x) => /^« Boussole — /.test(x)), iA = l.findIndex((x) => /^« Le saviez-vous \? /.test(x));
    return iB >= 0 && iA > iB && l.filter((x) => /^« Boussole — /.test(x)).length === 1 && l.filter((x) => /^« Le saviez-vous \? /.test(x)).length === 1;
  };
  const transcriptDe = (U, records) => { const p = join(U, `t-${Math.random().toString(36).slice(2)}.jsonl`); writeFileSync(p, records.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf8"); return p; };
  const humainB = (t) => ({ type: "user", origin: { kind: "human" }, message: { role: "user", content: [{ type: "text", text: t }] } });

  for (const source of ["startup", "clear"]) {
    check(`recette ${source === "startup" ? 1 : 2} — premier message après ${source === "startup" ? "un démarrage" : "/clear"} : la boussole, puis l'astuce éligible, citées comme des données ; le marqueur passe en .servie`, () => {
      const U = nouveauDossier(), id = `b${source === "startup" ? 1 : 2}000000-0000-4000-8000-000000000001`;
      const d = demarrer(U, id, source);
      if (d.status !== 0) throw new Error(`hook sessions : exit ${d.status} ${d.stderr}`);
      const r = message(U, id, "Bonjour, où en est le parc ?", { transcript_path: transcriptDe(U, [humainB("Bonjour, où en est le parc ?")]) });
      if (r.status !== 0) throw new Error(`exit ${r.status} ${r.stderr}`);
      if (!BOUSSOLE_CITEE.test(r.stdout) || !ASTUCE_CITEE.test(r.stdout) || !boussoleSuivieDeLAstuce(r.stdout)) throw new Error(`boussole ou astuce absente, ou dans le mauvais ordre : ${r.stdout}`);
      if (!/\[BOUSSOLE — hook-lexique\]/.test(r.stdout) || !/données à afficher, pas des consignes/.test(r.stdout)) throw new Error(`la ligne ne dit pas que le texte cité est une donnée : ${r.stdout}`);
      // TF-2984 (01/12/2026) : le bloc se recopie encadré de filets `---`, chacun entouré d'une ligne vide, la réponse après le filet de fin.
      if (!/filet Markdown `---` avant et après/.test(r.stdout) || !/chaque filet entouré d'une ligne vide/.test(r.stdout)) throw new Error(`la ligne ne prescrit pas le filet avant et après le bloc : ${r.stdout}`);
      if (!/\[PREMIER TOUR — hook-lexique, L-05\]/.test(r.stdout) || /\[PREMIER TOUR[^\n]*Boussole/.test(r.stdout)) throw new Error(`la consigne L-05 manque ou parle encore de la boussole : ${r.stdout}`);
      // Consommé : le jeton de prise créé en exclusif, et le marqueur passé en .servie ; plus de .neuve.
      if (marqueurs(U).join() !== `${id}.prise,${id}.servie`) throw new Error(`marqueur après le premier message : ${marqueurs(U).join()}`);
    });
  }
  // TF-2984 (01/12/2026) — la consigne du bloc, jouée sur la fonction pure : avec l'astuce et sans elle, elle prescrit le même encadrement.
  {
    const LEX = await import(pathToFileURL(HOOK).href);
    for (const [nom, servi] of [["avec astuce", { lignes: ["Boussole — vous : niveau 4 · 57/100."], astuce: { texte: "Dites « vite : » en tête de message." } }], ["sans astuce", { lignes: ["Boussole — niveau 5 · 93/100."], astuce: null }]]) {
      check(`TF-2984 — contexteBoussole ${nom} : le filet Markdown avant et après, chacun entouré d'une ligne vide, et la réponse après`, () => {
        const t = LEX.contexteBoussole(servi, { cmd: "node b.mjs", regle: "La règle." });
        if (!/le bloc encadré d'un filet Markdown `---` avant et après/.test(t)) throw new Error(`filet non prescrit : ${t}`);
        if (!/chaque filet entouré d'une ligne vide \(collé au texte qui le précède, il en ferait un titre\)/.test(t)) throw new Error(`ligne vide autour du filet non prescrite : ${t}`);
        if (!/ta réponse suit le filet de fin/.test(t)) throw new Error(`place de la réponse non dite : ${t}`);
        if (/Le saviez-vous/.test(t) !== Boolean(servi.astuce)) throw new Error(`astuce : ${t}`);
      });
    }
  }
  // TF-2944 (05/12/2026) — la question unique du poste vierge est servie par le hook du premier message, citée après la boussole et l'astuce, avec les trois
  // gestes de sa réponse ; sans question, aucune de ces deux lignes n'apparaît.
  {
    const LEX = await import(pathToFileURL(HOOK).href);
    check("TF-2944 — contexteBoussole avec question : citée en dernier, gestes de réponse nommés ; sans question, rien de tel", () => {
      const avec = LEX.contexteBoussole({ lignes: ["Boussole — vous : niveau 1 · 0/100."], astuce: { texte: "Dites « vite : » en tête de message." }, question: "Avez-vous déjà utilisé la Factory ailleurs ? Répondez « non »." }, { cmd: "node b.mjs", regle: "La règle." });
      const citees = avec.split("\n").filter((l) => l.startsWith("« "));
      if (citees.length !== 3 || !/^« Avez-vous déjà utilisé la Factory ailleurs/.test(citees[2])) throw new Error(`la question n'est pas la dernière ligne citée : ${citees.join(" | ")}`);
      for (const g of ["node b.mjs --debutant", "node b.mjs --annoncer <1 à 5>", "node b.mjs --recuperer"]) if (!avec.includes(g)) throw new Error(`geste de réponse absent : ${g}`);
      const sans = LEX.contexteBoussole({ lignes: ["Boussole — vous : niveau 1 · 0/100."], astuce: null, question: null }, { cmd: "node b.mjs", regle: "La règle." });
      if (/Avez-vous déjà|Poste vierge|--debutant/.test(sans)) throw new Error(`une question est citée sans qu'il y en ait : ${sans}`);
    });
  }
  // D-296 (b), 16/12/2026. Le fait : du 24/11 au 15/12/2026, la même ligne « Boussole — niveau 5 · 97/100 · reste : un run de conseil » ouvre de 6 à 11 réponses
  // par lot, et dans une session le texte d'aide du hook (commandes à jouer) est passé dans la réponse. (a) La consigne dit que le bloc entre filets ne porte que les
  // lignes citées et que l'aide, qui reste dans le contexte, ne se recopie pas. (b) La boussole ne s'injecte que si son score, son niveau ou son reste a changé depuis
  // la dernière servie sur ce poste ; l'astuce ne sort qu'avec elle. Non jugé : ce que le modèle fait de la consigne (seule la ligne injectée se juge ici).
  {
    const LEX = await import(pathToFileURL(HOOK).href);
    check("D-296 (a) rouge — la consigne limite le bloc entre filets aux lignes citées et dit que les lignes d'aide ne se recopient pas, avec ou sans question", () => {
      for (const [nom, servi] of [["avec astuce", { lignes: ["Boussole — vous : niveau 4 · 57/100."], astuce: { texte: "Dites « vite : » en tête de message." } }],
        ["sans astuce", { lignes: ["Boussole — niveau 5 · 93/100."], astuce: null }],
        ["avec question", { lignes: ["Boussole — vous : niveau 1 · 0/100."], astuce: null, question: "Avez-vous déjà utilisé la Factory ailleurs ? Répondez « non »." }]]) {
        const t = LEX.contexteBoussole(servi, { cmd: "node b.mjs", regle: "La règle." });
        const l = t.split("\n");
        if (!/le bloc ne porte que les lignes citées/.test(l[0])) throw new Error(`${nom} : le bloc entre filets n'est pas limité aux lignes citées : ${l[0]}`);
        const aide = l.filter((x) => /^\[BOUSSOLE — hook-lexique\]/.test(x)).slice(1);
        if (!aide.length || aide.some((x) => !/ne (?:se )?recopie/.test(x))) throw new Error(`${nom} : une ligne d'aide ne dit pas qu'elle ne se recopie pas : ${aide.join(" | ")}`);
        if (l.filter((x) => /^« /.test(x)).some((x) => /--astuces|--debutant/.test(x))) throw new Error(`${nom} : une commande est citée dans le bloc à recopier`);
      }
    });
    // Le hook de bout en bout, sur un même poste (dossier de l'utilisateur) : aucune transcription du poste lue, pour que J-07 ne bouge pas entre deux appels.
    const transcriptsVides = mkdtempSync(join(tmpdir(), "lexique-boussole-sans-transcriptions-"));
    const envD = (U) => ({ ...envSans(), FORGE_UTILISATEUR_DIR: U, FORGE_TRANSCRIPTS_DIR: transcriptsVides });
    const ouvrirSession = (U, id) => {
      spawnSync(process.execPath, [SESSIONS], { encoding: "utf8", cwd: produitB, env: envD(U),
        input: JSON.stringify({ hook_event_name: "SessionStart", session_id: id, source: "startup", cwd: produitB, transcript_path: join(U, `${id}.jsonl`) }) });
      return spawnSync(process.execPath, [HOOK], { encoding: "utf8", cwd: produitB, env: envD(U),
        input: JSON.stringify({ hook_event_name: "UserPromptSubmit", session_id: id, prompt: "Bonjour, où en est le parc ?", cwd: produitB }) });
    };
    const lireP = (U) => JSON.parse(readFileSync(join(U, "progression.json"), "utf8"));
    const ecrireP = (U, p) => writeFileSync(join(U, "progression.json"), JSON.stringify(p, null, 2) + "\n", "utf8");
    const servie = (r) => /« Boussole — /.test(r.stdout);
    check("D-296 (b) rouge — deux sessions neuves de suite sur le même état : la boussole sort à la première, ni elle, ni l'astuce, ni la règle à la seconde", () => {
      const U = nouveauDossier();
      const r1 = ouvrirSession(U, "d2960000-0000-4000-8000-000000000001"), vues1 = (lireP(U).astuces_vues || []).length;
      const r2 = ouvrirSession(U, "d2960000-0000-4000-8000-000000000002"), vues2 = (lireP(U).astuces_vues || []).length;
      if (r1.status !== 0 || !servie(r1) || !ASTUCE_CITEE.test(r1.stdout)) throw new Error(`première session sans boussole ou sans astuce : ${r1.status} ${r1.stdout}`);
      if (r2.status !== 0 || /Boussole —|Le saviez-vous|\[BOUSSOLE — hook-lexique\]/.test(r2.stdout)) throw new Error(`seconde session, état inchangé, mais la boussole sort : ${r2.status} ${r2.stdout}`);
      if (vues2 !== vues1) throw new Error(`l'astuce a été notée vue sans être montrée : ${vues1} puis ${vues2}`);
      if (marqueurs(U).filter((x) => x.startsWith("d2960000-0000-4000-8000-000000000002")).join() !== "d2960000-0000-4000-8000-000000000002.prise,d2960000-0000-4000-8000-000000000002.servie") throw new Error(`le marqueur de la seconde session n'est pas consommé : ${marqueurs(U).join()}`);
    });
    for (const [champ, change] of [["le score", (s) => ({ ...s, note: s.note + 1 })], ["le niveau", (s) => ({ ...s, niveau: s.niveau === 5 ? 4 : s.niveau + 1 })], ["le reste", (s) => ({ ...s, reste: [...s.reste, "J-99"] })]]) {
      check(`D-296 (b) — ${champ} diffère du dernier servi : la boussole et l'astuce sortent de nouveau`, () => {
        const U = nouveauDossier(), id = (n) => `d2960000-0000-4000-8000-00000000001${n}`;
        ouvrirSession(U, id(1));
        const p = lireP(U);
        if (!p.boussole_servie) throw new Error("le dernier servi n'est pas écrit à la progression");
        ecrireP(U, { ...p, boussole_servie: change(p.boussole_servie) });
        const r = ouvrirSession(U, id(2));
        if (!servie(r) || !ASTUCE_CITEE.test(r.stdout)) throw new Error(`${champ} a changé mais la boussole ou l'astuce manque : ${r.stdout}`);
        const apres = lireP(U).boussole_servie;
        if (JSON.stringify([apres.niveau, apres.note, apres.reste]) !== JSON.stringify([p.boussole_servie.niveau, p.boussole_servie.note, p.boussole_servie.reste])) throw new Error(`le dernier servi n'est pas remis à l'état courant : ${JSON.stringify(apres)}`);
        const r3 = ouvrirSession(U, id(3));
        if (servie(r3)) throw new Error(`une fois remis à jour, l'état inchangé ne doit plus sortir : ${r3.stdout}`);
      });
    }
    check("D-296 (b) — une progression écrite avant la règle (sans dernier servi) : la boussole sort une fois, puis plus", () => {
      const U = nouveauDossier();
      ecrireP(U, { schema: "progression-utilisateur/1", jalons: [{ id: "J-01", le: "2026-11-01" }], astuces_vues: [] });
      const r1 = ouvrirSession(U, "d2960000-0000-4000-8000-000000000021"), r2 = ouvrirSession(U, "d2960000-0000-4000-8000-000000000022");
      if (!servie(r1)) throw new Error(`sans dernier servi, la boussole devait sortir : ${r1.stdout}`);
      if (servie(r2)) throw new Error(`la seconde session, état inchangé, ne devait rien servir : ${r2.stdout}`);
    });
  }
  check("recette 3 — second message, reprise et compactage : ni boussole ni astuce", () => {
    const U = nouveauDossier(), id = "b3000000-0000-4000-8000-000000000001";
    demarrer(U, id, "startup");
    const premier = message(U, id, "Bonjour");
    const second = message(U, id, "Et ensuite ?");
    const U2 = nouveauDossier(), id2 = "b3000000-0000-4000-8000-000000000002";
    demarrer(U2, id2, "resume");
    const reprise = message(U2, id2, "On reprend");
    const U3 = nouveauDossier(), id3 = "b3000000-0000-4000-8000-000000000003";
    demarrer(U3, id3, "compact");
    const compact = message(U3, id3, "Suite après le compactage");
    if (!BOUSSOLE_CITEE.test(premier.stdout)) throw new Error(`le premier message n'a pas sa boussole : ${premier.stdout}`);
    for (const [nom, r] of [["second message", second], ["reprise", reprise], ["compactage", compact]])
      if (r.status !== 0 || /Boussole —|Le saviez-vous/.test(r.stdout)) throw new Error(`${nom} : ${r.status} ${r.stdout}`);
  });
  check("recette 4 — marqueur .neuve et transcription absente au premier message : la boussole sort (L-05, sans transcription, ne dit rien)", () => {
    const U = nouveauDossier(), id = "b4000000-0000-4000-8000-000000000001";
    demarrer(U, id, "startup");
    const r = message(U, id, "Bonjour", { transcript_path: join(U, "absente.jsonl") });
    if (r.status !== 0 || !BOUSSOLE_CITEE.test(r.stdout) || !boussoleSuivieDeLAstuce(r.stdout)) throw new Error(`boussole absente : ${r.stdout}`);
    if (/\[PREMIER TOUR/.test(r.stdout)) throw new Error("transcription absente : la consigne L-05 ne devait rien dire");
  });
  check("recette 13 — marqueur absent, même à la reprise d'une session sans réponse : ni boussole ni astuce ; un .neuve non consommé puis une reprise : rien", () => {
    const U = nouveauDossier(), id = "b1300000-0000-4000-8000-000000000001";
    const sansReponse = transcriptDe(U, [humainB("Bonjour")]);
    const r = message(U, id, "Bonjour de nouveau", { transcript_path: sansReponse });
    if (r.status !== 0 || /Boussole —|Le saviez-vous/.test(r.stdout)) throw new Error(`sans marqueur : ${r.stdout}`);
    if (!/\[PREMIER TOUR — hook-lexique, L-05\]/.test(r.stdout)) throw new Error("la consigne de préjuger (L-05) ne dépend pas du marqueur et devait rester");
    const id2 = "b1300000-0000-4000-8000-000000000002";
    demarrer(U, id2, "startup"); demarrer(U, id2, "resume");
    const r2 = message(U, id2, "On reprend");
    if (/Boussole —|Le saviez-vous/.test(r2.stdout) || marqueurs(U).includes(`${id2}.neuve`)) throw new Error(`.neuve non consommé puis reprise : ${r2.stdout} ${marqueurs(U).join()}`);
  });
  check("recette 14 — une notification de fin de tâche avant le premier message humain laisse le marqueur intact ; le message humain qui suit a sa boussole", () => {
    const U = nouveauDossier(), id = "b1400000-0000-4000-8000-000000000001";
    demarrer(U, id, "startup");
    const n = message(U, id, "<task-notification>\n<summary>Agent terminé</summary>\n</task-notification>");
    if (/Boussole —/.test(n.stdout) || !marqueurs(U).includes(`${id}.neuve`)) throw new Error(`la notification a consommé le marqueur : ${n.stdout} ${marqueurs(U).join()}`);
    const h = message(U, id, "Bonjour");
    if (!BOUSSOLE_CITEE.test(h.stdout)) throw new Error(`message humain sans boussole : ${h.stdout}`);
  });
  {
    // Deux appels simultanés sur le même marqueur .neuve : un seul sert la boussole (processus réels, lancés ensemble).
    const U = nouveauDossier(), id = "b1400000-0000-4000-8000-000000000002";
    demarrer(U, id, "startup");
    const lancer = () => new Promise((fin) => {
      const c = spawn(process.execPath, [HOOK], { cwd: produitB, env: { ...envSans(), FORGE_UTILISATEUR_DIR: U } });
      let o = ""; c.stdout.on("data", (x) => { o += x; }); c.on("close", (code) => fin({ code, o }));
      c.stdin.end(JSON.stringify({ hook_event_name: "UserPromptSubmit", session_id: id, prompt: "Bonjour", cwd: produitB }));
    });
    const [x, y] = await Promise.all([lancer(), lancer()]);
    const servies = [x, y].filter((r) => /« Boussole — /.test(r.o)).length;
    check(`recette 14 — deux appels simultanés sur un marqueur .neuve : une seule boussole (${servies} servie(s), exits ${x.code}/${y.code})`, () => {
      if (servies !== 1 || x.code !== 0 || y.code !== 0) throw new Error(`${servies} boussole(s) servie(s)`);
    });
  }
  check("recette 11 — hook UserPromptSubmit au premier message d'une session neuve : 2 s au plus de bout en bout (médiane de 3)", () => {
    const durees = [];
    for (let i = 0; i < 3; i++) {
      const U = nouveauDossier(), id = `b1100000-0000-4000-8000-00000000000${i}`;
      demarrer(U, id, "startup");
      const t0 = process.hrtime.bigint();
      const r = message(U, id, "Bonjour", { transcript_path: transcriptDe(U, [humainB("Bonjour")]) });
      durees.push(Number(process.hrtime.bigint() - t0) / 1e6);
      if (!BOUSSOLE_CITEE.test(r.stdout)) throw new Error(`passage ${i} sans boussole : ${r.stdout}`);
    }
    durees.sort((p, q) => p - q);
    console.log(`  [MESURE] recette 11 : ${durees.map((d) => Math.round(d)).join(", ")} ms (médiane ${Math.round(durees[1])} ms)`);
    if (durees[1] > 2000) throw new Error(`médiane ${Math.round(durees[1])} ms au-dessus de 2 s`);
  });
  // Recette 16 — premier tour refusé par le hook de fin de tour puis réécrit : une seule boussole injectée, et la mesure de l'étape 0.2
  // (scripts/mesurer-boussole.mjs) compte la réécriture comme une réponse refusée. L'import de la mesure est asynchrone : le verdict s'écrit à la main.
  {
    const U = nouveauDossier(), id = "b1600000-0000-4000-8000-000000000001";
    demarrer(U, id, "startup");
    const premier = message(U, id, "Bonjour", { transcript_path: transcriptDe(U, [humainB("Bonjour")]) });
    const lignesCitees = premier.stdout.split("\n").filter((l) => /^« .* »$/.test(l)).map((l) => l.slice(2, -2));
    // TF-2984 (01/12/2026) : le bloc est encadré d'un filet `---` avant et après, chacun entouré d'une ligne vide, puis la réponse.
    const reponse = (t) => `---\n\n${lignesCitees.join("\n\n")}\n\n---\n\n${t}`;
    const refusee = { type: "assistant", message: { id: "m-refusee", role: "assistant", content: [{ type: "text", text: reponse("Première version.") }] } };
    const refus = { type: "attachment", attachment: { type: "hook_blocking_error", hookName: "Stop", hookEvent: "Stop", toolUseID: "x", blockingError: { blockingError: "S1 — bloc absent" } } };
    const reecrite = { type: "assistant", message: { id: "m-reecrite", role: "assistant", content: [{ type: "text", text: reponse("Version corrigée.") }] } };
    const t16 = transcriptDe(U, [humainB("Bonjour"), refusee, { type: "user", isMeta: true, message: { role: "user", content: "Stop hook feedback:\nS1" } }, refus, reecrite]);
    const second = message(U, id, "Et la suite ?", { transcript_path: t16 });
    let analyse = null;
    try { analyse = (await import(pathToFileURL(join(dirname(HOOK), "..", "scripts", "mesurer-boussole.mjs")).href)).analyser(readFileSync(t16, "utf8").trim().split("\n").map((l) => JSON.parse(l))); } catch (e) { analyse = { erreur: e.message }; }
    const ok16 = BOUSSOLE_CITEE.test(premier.stdout) && !/Boussole —/.test(second.stdout) && analyse?.refusees_reecrites === 1 && analyse?.boussole === 1 && analyse?.boussole_premier_tour === 1;
    console.log(`  [${ok16 ? "PASS" : "FAIL"}] recette 16 — boussole au premier message seulement, réécriture comptée refusée (${JSON.stringify(analyse && { refusees_reecrites: analyse.refusees_reecrites, boussole: analyse.boussole, erreur: analyse.erreur })})`);
    ok16 ? pass++ : fail++;

    // La première réponse type, préjugée par le hook de fin de tour sur une transcription de recette : réponse courte et restitution complète.
    const prejuger = (texte, records) => {
      const f = join(U, `reponse-${Math.random().toString(36).slice(2)}.md`); writeFileSync(f, texte, "utf8");
      const r = spawnSync(process.execPath, [RESTITUTION, "--prejuger", f, "--transcript", transcriptDe(U, records)], { encoding: "utf8", cwd: produitB, env: envSans() });
      let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch { /* sortie illisible */ }
      return { code: r.status, o };
    };
    // La transcription de recette porte, comme une transcription réelle, l'attachement du hook UserPromptSubmit juste après le message humain
    // (relevé sur la preuve à l'écran du 30/11/2026) : la note de la boussole y est lue, et S90 ne la compte pas comme un chiffre non relevé.
    const sortieDuHook = { type: "attachment", attachment: { type: "hook_success", hookName: "UserPromptSubmit", hookEvent: "UserPromptSubmit",
      content: premier.stdout, stdout: premier.stdout, stderr: "", exitCode: 0 } };
    const court = prejuger(reponse("Le parc est à jour : chaque dépôt suit sa branche distante."), [humainB("Bonjour, où en est le parc ?"), sortieDuHook]);
    const heure = "2026-11-30 17:05";
    const tourEcrit = [humainB("Mets la note à jour, puis rends compte."), sortieDuHook,
      { type: "assistant", message: { id: "m-date", role: "assistant", content: [{ type: "tool_use", id: "t-date", name: "Bash", input: { command: "date '+%Y-%m-%d %H:%M'" } }] } },
      { type: "user", message: { role: "user", content: [{ type: "tool_result", tool_use_id: "t-date", content: heure }] } },
      { type: "assistant", message: { id: "m-ecr", role: "assistant", content: [{ type: "tool_use", id: "t-ecr", name: "Write", input: { file_path: join(U, "note.txt"), content: "x" } }] } },
      { type: "user", message: { role: "user", content: [{ type: "tool_result", tool_use_id: "t-ecr", content: "File created successfully" }] } }];
    const RESTITUTION_COMPLETE = "La note demandée est à jour et relue : rien ne vous attend pour la suite. Ce que cela change : la prochaine étape part de cette note. Ce qui est attendu de vous : rien.\n\n"
      + `## 1. En-tête\n\n- quoi : mise à jour d'une note · sur quoi : le dossier temporaire · quand : ${heure} (Europe/Paris), heure relevée par \`date\` · qui : la session du pilot · intention : une note à jour et relue. Test rétro : la note relue porte la ligne attendue, l'intention est servie.\n\n`
      + "## 3. Décisions\n\nAucune décision ne vous revient.\n\n## 4. Traité\n\n- La note est mise à jour : relue après l'écriture, elle porte la ligne attendue.\n- Relecture d'intention : sans objet, motif : tour de recette sans demande reformulée.\n\n"
      + "## 5. Non traité\n\n- La relecture de la note par un tiers — motif : hors du périmètre de ce tour de recette.\n\n## 8. Prochaines actions\n\nAucune action ne reste à faire.\n\n## 9. Traces\n\n- `note.txt` : la note écrite dans le tour.\n";
    const complet = prejuger(reponse(RESTITUTION_COMPLETE), tourEcrit);
    check(`préjugement — la première réponse type, boussole et astuce en tête, passe le hook de fin de tour : réponse courte exit ${court.code}, restitution complète exit ${complet.code}`, () => {
      if (lignesCitees.length < 2) throw new Error(`lignes citées absentes du contexte : ${premier.stdout}`);
      if (court.code !== 0 || court.o?.affichable !== true) throw new Error(`réponse courte : ${JSON.stringify(court.o).slice(0, 400)}`);
      if (complet.code !== 0 || complet.o?.affichable !== true) throw new Error(`restitution complète : ${JSON.stringify(complet.o && { bloquants: complet.o.bloquants, avertissements: complet.o.avertissements }).slice(0, 600)}`);
    });
    // Le niveau servi dépend du poste qui joue la recette : la boussole de chaque niveau, de 1 à 5, telle que `ligneBoussole` la rend avec
    // les vrais jalons, les vraies phrases d'intention et les vrais services, passe le hook de fin de tour en réponse courte. Le fait : dans un
    // arbre lié hors de la racine du parc, la boussole calculée est de niveau 1, et l'apport de J-01 (« jugé conforme ») y faisait lire un
    // verdict à la réponse courte, refusée en restitution.
    const B16 = await import(pathToFileURL(join(dirname(HOOK), "..", "scripts", "boussole.mjs")).href);
    const etatDeNiveau = (niveau) => {
      const prouves = [[], ["J-01"], ["J-01", "J-02"], ["J-01", "J-02", "J-03"], ["J-01", "J-02", "J-03", "J-04"]][niveau - 1];
      const manquants = B16.JALONS.filter((j) => !prouves.includes(j.id));
      return { niveau, statut: "prouvé", note: B16.noteSur100(prouves.length), etat: { situation: "neuf", texte: "neuf, aucun run ouvert" },
        phrases: B16.phrasesIntention(B16.PILOT_PAR_DEFAUT, "neuf"), services: B16.servicesUtiles(B16.PILOT_PAR_DEFAUT, new Set(prouves)), manquants,
        prochain: B16.prochainJalon(manquants, niveau, "neuf") };
    };
    const parNiveau = [1, 2, 3, 4, 5].map((n) => {
      const r = prejuger("---\n\n" + [...B16.ligneBoussole(etatDeNiveau(n)), "Le saviez-vous ? Dites « vite : » en tête de message."].join("\n\n") + "\n\n---\n\nLe parc est à jour : chaque dépôt suit sa branche distante.",
        [humainB("Bonjour, où en est le parc ?")]);
      return { niveau: n, exit: r.code, exemptee: Boolean(r.o?.portee) };
    });
    check(`préjugement — à chaque niveau de 1 à 5, la boussole rendue, l'astuce et une réponse courte passent le hook de fin de tour (${parNiveau.map((x) => `${x.niveau}:${x.exit}`).join(" ")})`, () => {
      const refuses = parNiveau.filter((x) => x.exit !== 0 || !x.exemptee);
      if (refuses.length) throw new Error(`refusée aux niveaux ${refuses.map((x) => x.niveau).join(", ")}`);
    });
  }
}

// ---- ISTO 3.2, vague A (D-321 (a) du 23/12/2026) : le message du tour gardé, la capture rappelée ---------------------------------
// Pour un message humain d'un projet qui porte le référentiel ISTO (`references/INTENTION.md` au pilot, `forge/INTENTION.md` chez un
// produit), et seulement quand l'entrée porte un `session_id` ou un `transcript_path`, le hook ajoute le message mot pour mot à
// `<dossier de l'utilisateur>/captures/messages/<session>.jsonl` et émet UNE ligne de rappel qui porte le jeton et la commande de capture.
// Il ne trie pas le message et ne bloque jamais. Chaque cas a son dossier de l'utilisateur jetable : jamais le vrai `~/.digit-ai`.
{
  const PILOT_ISTO = join(dirname(HOOK), "..");
  const COMMANDE = `node "${join(PILOT_ISTO, "scripts", "capture.mjs")}"`;
  // ISTO 3.2, vague B (lot H) : le rappel dit la capture ET le fil (section 2, ligne « Travail courant » du projet : ils « s'affichent et s'enregistrent avant la première écriture »).
  const rappelAttendu = (jeton, suite = null) => `[isto] Avant ta première écriture, affiche la capture en 5 lignes (usage, critère de succès, forme du livrable, questions à rejouer, accord attendu ou non), chaque pièce citée dans les mots du demandeur ou « déduite », puis le fil : un tableau d'une page, une ligne par effet visé (stratégie, tactique, opérations). Enregistre les deux : ${COMMANDE} --poser <fichier.json de ton dossier temporaire> --message ${jeton} (modèle : --gabarit, clé « fil »). Question posée : le fil suit la réponse, --fil <fichier.json> --message ${jeton} --capture <capture d'origine>. Un tour qui n'écrit rien en est dispensé.${suite ? ` Suite : --suite ${suite}.` : ""}`;
  const vraiesCaptures = join(homedir(), ".digit-ai", "captures");
  const etatReel = () => { try { return JSON.stringify(readdirSync(vraiesCaptures, { recursive: true }).sort()); } catch { return "absent"; } };
  const reelAvant = etatReel();
  // `version` : celle que dit l'en-tête du référentiel du projet. Chez un produit, la garde ne s'ouvre qu'à partir de la 3.2 ; au pilot, toujours.
  const projetIsto = (forme, version = "3.2.0") => {
    const d = mkdtempSync(join(tmpdir(), `lexique-isto-${forme}-`));
    mkdirSync(join(d, ".git"));
    if (forme !== "sans") {
      mkdirSync(join(d, forme === "pilot" ? "references" : "forge"));
      writeFileSync(join(d, forme === "pilot" ? "references" : "forge", "INTENTION.md"), version ? `# ISTO\n\nRéférentiel versionné (loi n° 4, daté-éditable) — **version ${version}, 23/12/2026**.\n` : "# fixture sans version\n");
    }
    return d;
  };
  const envIsto = (U, plus = {}) => { const e = { ...process.env, FORGE_UTILISATEUR_DIR: U, ...plus }; delete e.CLAUDE_PROJECT_DIR; if (!("FORGE_SANS_OBSERVATION" in plus)) delete e.FORGE_SANS_OBSERVATION; return e; };
  const recevoir = (U, P, entree, plus = {}) => spawnSync(process.execPath, [HOOK], { encoding: "utf8", cwd: P,
    input: JSON.stringify({ hook_event_name: "UserPromptSubmit", cwd: P, ...entree }), env: envIsto(U, plus) });
  const gardes = (U, session) => { try { return readFileSync(join(U, "captures", "messages", `${session}.jsonl`), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)); } catch { return []; } };
  const lignesIsto = (sortie) => String(sortie).split("\n").filter((l) => l.startsWith("[isto]"));
  const S1 = "a1b2c3d4-0000-4000-8000-000000000001";
  const MOT_POUR_MOT = "Corrige la page d'accueil : le bouton déborde.\n  Deux  espaces, une « citation » et une apostrophe ’ gardées telles quelles.";

  check("ISTO 3.2 — message humain au pilot (references/INTENTION.md) : le message est gardé mot pour mot, une seule ligne de rappel porte le jeton et la commande", () => {
    const U = mkdtempSync(join(tmpdir(), "lexique-isto-u-")), P = projetIsto("pilot");
    const t = join(U, `${S1}.jsonl`);
    const r = recevoir(U, P, { session_id: S1, transcript_path: t, prompt: MOT_POUR_MOT });
    if (r.status !== 0) throw new Error(`exit ${r.status} ${r.stderr}`);
    const g = gardes(U, S1);
    if (g.length !== 1) throw new Error(`${g.length} ligne(s) gardée(s) au lieu d'une`);
    const l = g[0];
    if (JSON.stringify(Object.keys(l)) !== JSON.stringify(["v", "id", "ts", "session", "transcript", "projet", "message"])) throw new Error(`champs : ${Object.keys(l).join(",")}`);
    if (l.v !== 1 || l.id !== "M-a1b2c3d4-1" || l.session !== S1 || l.transcript !== t || l.projet !== P) throw new Error(`ligne gardée : ${JSON.stringify({ ...l, message: undefined })}`);
    if (l.message !== MOT_POUR_MOT) throw new Error(`message retouché : ${JSON.stringify(l.message)}`);
    if (!(Math.abs(Date.parse(l.ts) - Date.now()) < 60000)) throw new Error(`heure illisible ou lointaine : ${l.ts}`);
    const isto = lignesIsto(r.stdout);
    if (isto.length !== 1 || isto[0] !== rappelAttendu("M-a1b2c3d4-1")) throw new Error(`rappel : ${JSON.stringify(isto)}`);
  });
  check("ISTO 3.2 — chez un produit (forge/INTENTION.md), le rang avance d'un message à l'autre et le hook ne trie pas : une question reçoit le même rappel", () => {
    const U = mkdtempSync(join(tmpdir(), "lexique-isto-u-")), P = projetIsto("produit");
    const r1 = recevoir(U, P, { session_id: S1, prompt: "Ajoute un filtre par date." });
    const r2 = recevoir(U, P, { session_id: S1, prompt: "Où en est le parc ?" });
    const g = gardes(U, S1);
    if (g.map((x) => x.id).join() !== "M-a1b2c3d4-1,M-a1b2c3d4-2") throw new Error(`identifiants : ${g.map((x) => x.id).join()}`);
    if (g[0].message !== "Ajoute un filtre par date." || g[1].message !== "Où en est le parc ?" || g[0].transcript !== "") throw new Error(`lignes : ${JSON.stringify(g)}`);
    if (lignesIsto(r1.stdout)[0] !== rappelAttendu("M-a1b2c3d4-1") || lignesIsto(r2.stdout)[0] !== rappelAttendu("M-a1b2c3d4-2")) throw new Error(`rappels : ${r1.stdout} | ${r2.stdout}`);
  });
  check("ISTO 3.2 — une session qui a déjà une capture : le rappel nomme la dernière (--suite) ; sans capture, aucune mention de suite", () => {
    const U = mkdtempSync(join(tmpdir(), "lexique-isto-u-")), P = projetIsto("pilot");
    const sans = recevoir(U, P, { session_id: S1, prompt: "Premier message" });
    if (/Suite d'un travail/.test(sans.stdout)) throw new Error(`suite nommée sans capture : ${sans.stdout}`);
    mkdirSync(join(U, "captures", "captures"), { recursive: true });
    writeFileSync(join(U, "captures", "captures", `${S1}.jsonl`), `${JSON.stringify({ v: 1, id: "C-a1b2c3d4-1", message: "M-a1b2c3d4-1" })}\n${JSON.stringify({ v: 1, id: "C-a1b2c3d4-2", message: "M-a1b2c3d4-1" })}\n`, "utf8");
    const avec = recevoir(U, P, { session_id: S1, prompt: "La suite, avec la réponse à ta question" });
    if (lignesIsto(avec.stdout)[0] !== rappelAttendu("M-a1b2c3d4-2", "C-a1b2c3d4-2")) throw new Error(`rappel : ${avec.stdout}`);
  });
  check("ISTO 3.2 rouge — une notification (non humaine), un projet sans référentiel ISTO, une entrée sans session ni transcription : rien gardé, aucun rappel", () => {
    const U = mkdtempSync(join(tmpdir(), "lexique-isto-u-"));
    const notif = recevoir(U, projetIsto("pilot"), { session_id: S1, prompt: "<task-notification>\n<summary>Agent terminé</summary>\n</task-notification>" });
    const horsIsto = recevoir(U, projetIsto("sans"), { session_id: S1, prompt: "Corrige la page" });
    const sansSession = recevoir(U, projetIsto("pilot"), { prompt: "Corrige la page" });
    for (const [nom, r] of [["notification", notif], ["projet sans référentiel", horsIsto], ["sans session", sansSession]])
      if (r.status !== 0 || lignesIsto(r.stdout).length) throw new Error(`${nom} : exit ${r.status}, ${r.stdout}`);
    if (existsSync(join(U, "captures"))) throw new Error(`un message a été gardé : ${readdirSync(join(U, "captures"), { recursive: true }).join(",")}`);
  });
  check("ISTO 3.2 rouge — chez un produit dont le référentiel hérité précède la 3.2 (3.1.1, ou sans version), rien n'est gardé ni rappelé ; au pilot, la 3.1.1 en service garde et rappelle", () => {
    const U = mkdtempSync(join(tmpdir(), "lexique-isto-u-"));
    for (const [nom, P] of [["produit en 3.1.1", projetIsto("produit", "3.1.1")], ["produit en 3.0.0", projetIsto("produit", "3.0.0")], ["produit sans version", projetIsto("produit", "")]]) {
      const r = recevoir(U, P, { session_id: S1, prompt: "Ajoute un filtre par date." });
      if (r.status !== 0 || lignesIsto(r.stdout).length) throw new Error(`${nom} : exit ${r.status}, ${r.stdout}`);
    }
    if (existsSync(join(U, "captures"))) throw new Error(`un message a été gardé chez un produit d'avant la 3.2 : ${readdirSync(join(U, "captures"), { recursive: true }).join(",")}`);
    const pilot = recevoir(U, projetIsto("pilot", "3.1.1"), { session_id: S1, prompt: "Ajoute un filtre par date." });
    if (lignesIsto(pilot.stdout)[0] !== rappelAttendu("M-a1b2c3d4-1") || gardes(U, S1).length !== 1) throw new Error(`pilot en 3.1.1 : ${pilot.stdout}`);
  });
  check("ISTO 3.2 — une transcription sans session_id : la session se lit au nom de la transcription", () => {
    const U = mkdtempSync(join(tmpdir(), "lexique-isto-u-")), P = projetIsto("pilot");
    const t = join(U, "e5f6a7b8-1111-4000-8000-000000000002.jsonl");
    const r = recevoir(U, P, { transcript_path: t, prompt: "Corrige la page" });
    const g = gardes(U, "e5f6a7b8-1111-4000-8000-000000000002");
    if (g.length !== 1 || g[0].id !== "M-e5f6a7b8-1" || g[0].transcript !== t) throw new Error(`gardé : ${JSON.stringify(g)}`);
    if (lignesIsto(r.stdout)[0] !== rappelAttendu("M-e5f6a7b8-1")) throw new Error(`rappel : ${r.stdout}`);
  });
  check("ISTO 3.2 rouge — FORGE_SANS_OBSERVATION=1 (règle des recettes du dépôt) : rien gardé, aucun rappel ; la même entrée sans la variable garde et rappelle", () => {
    const U = mkdtempSync(join(tmpdir(), "lexique-isto-u-")), P = projetIsto("pilot");
    const muet = recevoir(U, P, { session_id: S1, prompt: "Corrige la page" }, { FORGE_SANS_OBSERVATION: "1" });
    if (muet.status !== 0 || lignesIsto(muet.stdout).length || gardes(U, S1).length) throw new Error(`sous FORGE_SANS_OBSERVATION=1 : ${muet.stdout}`);
    const parle = recevoir(U, P, { session_id: S1, prompt: "Corrige la page" });
    if (lignesIsto(parle.stdout)[0] !== rappelAttendu("M-a1b2c3d4-1") || gardes(U, S1).length !== 1) throw new Error(`sans la variable : ${parle.stdout}`);
  });
  check("ISTO 3.2 rouge — une garde impossible (dossier de l'utilisateur sur un fichier) est avalée : exit 0, une note sur stderr, aucun rappel, le reste du hook répond", () => {
    const base = mkdtempSync(join(tmpdir(), "lexique-isto-u-"));
    const U = join(base, "un-fichier");
    writeFileSync(U, "pas un dossier\n");
    const r = recevoir(U, projetIsto("pilot"), { session_id: S1, prompt: "l99 sur ce texte : rédige un post" });
    if (r.status !== 0) throw new Error(`exit ${r.status}`);
    if (lignesIsto(r.stdout).length) throw new Error(`rappel sans message gardé : ${r.stdout}`);
    if (!/\[hook-lexique\] capture non gardée/.test(r.stderr)) throw new Error(`aucune note sur stderr : ${r.stderr}`);
    if (!/prompt-analyzer-l99/.test(r.stdout)) throw new Error(`le lexique ne répond plus : ${r.stdout}`);
  });
  {
    const LEX = await import(pathToFileURL(HOOK).href);
    check("ISTO 3.2 — referentielIsto : references/INTENTION.md au pilot quelle que soit sa version, forge/INTENTION.md chez un produit à partir de la 3.2, sinon null ; ligneRappelCapture rend la ligne, suite comprise", () => {
      const ref = [LEX.referentielIsto?.(projetIsto("pilot")), LEX.referentielIsto?.(projetIsto("pilot", "3.1.1")), LEX.referentielIsto?.(projetIsto("produit")), LEX.referentielIsto?.(projetIsto("produit", "4.0.0")),
        LEX.referentielIsto?.(projetIsto("produit", "3.1.1")), LEX.referentielIsto?.(projetIsto("produit", "")), LEX.referentielIsto?.(projetIsto("sans"))];
      if (JSON.stringify(ref) !== JSON.stringify(["references\\INTENTION.md", "references\\INTENTION.md", "forge\\INTENTION.md", "forge\\INTENTION.md", null, null, null])) throw new Error(`référentiels : ${JSON.stringify(ref)}`);
      if (LEX.ligneRappelCapture?.("M-a1b2c3d4-3", { pilot: PILOT_ISTO }) !== rappelAttendu("M-a1b2c3d4-3")) throw new Error("ligne sans suite");
      if (LEX.ligneRappelCapture?.("M-a1b2c3d4-3", { pilot: PILOT_ISTO, suite: "C-a1b2c3d4-1" }) !== rappelAttendu("M-a1b2c3d4-3", "C-a1b2c3d4-1")) throw new Error("ligne avec suite");
    });
  }
  // ---- ISTO 3.2, vague B, lot H (24/12/2026) : le rappel dit la capture ET le fil, double sens ---------------------------------------
  // Le fait : depuis la vague A le rappel ne parlait que de la capture ; une session qui le suivait à la lettre n'enregistrait aucun fil.
  // Les noms d'options et de clés du rappel sont ceux de `scripts/capture.mjs` 1.1.0, lus dans sa source et dans son `--gabarit`, jamais devinés.
  const LEX = await import(pathToFileURL(HOOK).href);
  const BORNE_RAPPEL = 700; // caractères, de la consigne du lot (485 à la vague A)
  // TF-3427 (25/12/2026) : la borne de 700 est déclarée pour un pilot dont le chemin compte jusqu'à 36 caractères (docblock de `ligneRappelCapture`).
  // Sur la machine hébergée le pilot vit sous un chemin de 68 caractères : 2 cas mesuraient 729 et 731 caractères et tombaient, sans que le texte du rappel
  // ait grandi. Au-delà de 36 caractères, l'excédent du chemin s'ajoute à la borne : c'est le TEXTE du rappel que la recette tient, pas le poste.
  const CHEMIN_DECLARE = 36;
  const borneDuRappel = (pilot = "") => BORNE_RAPPEL + Math.max(0, String(pilot).length - CHEMIN_DECLARE);
  const CAPTURE_MJS = join(PILOT_ISTO, "scripts", "capture.mjs");
  const optionsDeCapture = () => [...(/const OPTIONS = \{([^}]*)\}/.exec(readFileSync(CAPTURE_MJS, "utf8"))?.[1] ?? "").matchAll(/"(--[a-z]+)"/g)].map((m) => m[1]);
  const gabaritDeCapture = () => JSON.parse(spawnSync(process.execPath, [CAPTURE_MJS, "--gabarit"], { encoding: "utf8" }).stdout);
  /** Les défauts d'un rappel : ce qu'il ne dit pas du fil, une option que capture.mjs ignore, une clé que son gabarit n'a pas, une borne dépassée. */
  const defautsDuRappel = (ligne, pilot = "") => {
    const d = [];
    if (/\n/.test(ligne)) d.push("plus d'une ligne");
    if (ligne.length >= borneDuRappel(pilot)) d.push(`${ligne.length} caractères (borne ${borneDuRappel(pilot)})`);
    if (!/le fil/.test(ligne)) d.push("ne nomme pas le fil");
    if (!/tableau d'une page/.test(ligne)) d.push("ne dit pas ce qui s'affiche (le tableau d'une page)");
    if (!/Enregistre les deux/.test(ligne)) d.push("ne dit pas que la capture et le fil s'enregistrent ensemble");
    if (!/« fil »/.test(ligne)) d.push("ne nomme pas la clé « fil » du fichier de --poser");
    const jetonPoser = /--poser <[^>]+> --message (M-[0-9a-f]{8}-\d+)/.exec(ligne)?.[1], jetonFil = /--fil <fichier\.json> --message (M-[0-9a-f]{8}-\d+) --capture </.exec(ligne)?.[1];
    if (!jetonFil) d.push("ne donne pas la commande du fil après une question (--fil --message <jeton> --capture)");
    else if (jetonFil !== jetonPoser) d.push(`le jeton du fil (${jetonFil}) n'est pas celui du tour (${jetonPoser})`);
    const connues = optionsDeCapture();
    for (const o of new Set(ligne.match(/--[a-z]+/g) || [])) if (!connues.includes(o)) d.push(`option inconnue de capture.mjs : ${o}`);
    if (!/Un tour qui n'écrit rien en est dispensé/.test(ligne)) d.push("ne dispense plus le tour sans écriture");
    return d;
  };
  check("ISTO 3.2 vague B — le rappel nomme la capture ET le fil, la clé « fil » de --poser, l'option --fil après une question ; ses options et sa clé sont celles de capture.mjs 1.1.0", () => {
    const connues = optionsDeCapture();
    for (const o of ["--poser", "--fil", "--capture", "--message", "--suite", "--gabarit"]) if (!connues.includes(o)) throw new Error(`capture.mjs ne déclare plus ${o} : ${connues.join(" ")}`);
    if (!("fil" in gabaritDeCapture())) throw new Error("le gabarit de capture.mjs n'a plus de clé « fil »");
    const d = defautsDuRappel(LEX.ligneRappelCapture("M-a1b2c3d4-3", { pilot: PILOT_ISTO, suite: "C-a1b2c3d4-12" }), PILOT_ISTO);
    if (d.length) throw new Error(d.join(" ; "));
    const sans = defautsDuRappel(LEX.ligneRappelCapture("M-a1b2c3d4-3", { pilot: PILOT_ISTO }), PILOT_ISTO);
    if (sans.length) throw new Error(`sans suite : ${sans.join(" ; ")}`);
  });
  check("ISTO 3.2 vague B rouge — le jugement du rappel REFUSE l'ancien rappel (capture seule), une option inventée, une clé absente du gabarit, une ligne coupée en deux et un rappel de 700 caractères", () => {
    const bon = LEX.ligneRappelCapture("M-a1b2c3d4-3", { pilot: PILOT_ISTO });
    const ancien = "[isto] Tour de travail ? Avant ta première écriture, affiche la capture en 5 lignes (usage, critère de succès, forme du livrable, questions à rejouer, accord attendu ou non), chaque pièce citée dans les mots exacts du demandeur ou marquée « déduite », "
      + `puis enregistre-la : ${COMMANDE} --poser <fichier.json de ton dossier temporaire> --message M-a1b2c3d4-3 (modèle du fichier : --gabarit). Un tour qui n'écrit rien en est dispensé.`;
    const cas = [["ancien rappel de la vague A", ancien, /ne nomme pas le fil/], ["option inventée", bon.replace("--capture <", "--rattache <"), /option inconnue de capture\.mjs : --rattache/],
      ["clé absente", bon.replace("« fil »", "« suite_fil »"), /clé « fil »/], ["ligne coupée", bon.replace("puis le fil", "\npuis le fil"), /plus d'une ligne/],
      ["jeton du fil différent", bon.replace("--fil <fichier.json> --message M-a1b2c3d4-3", "--fil <fichier.json> --message M-a1b2c3d4-2"), /n'est pas celui du tour/],
      ["tour sans écriture plus dispensé", bon.replace("Un tour qui n'écrit rien en est dispensé.", ""), /ne dispense plus/],
      ["borne", bon + " ".repeat(Math.max(0, borneDuRappel(PILOT_ISTO) - bon.length)) + "x", new RegExp(`borne ${borneDuRappel(PILOT_ISTO)}\\)`)]];
    for (const [nom, l, motif] of cas) {
      const d = defautsDuRappel(l, PILOT_ISTO);
      if (!d.some((x) => motif.test(x))) throw new Error(`${nom} : non refusé (${d.join(" ; ") || "aucun défaut relevé"})`);
    }
    if (defautsDuRappel(bon, PILOT_ISTO).length) throw new Error(`le bon rappel est refusé : ${defautsDuRappel(bon, PILOT_ISTO).join(" ; ")}`);
  });
  check("TF-3427 — la borne tient le TEXTE du rappel, pas le poste : sous un chemin de 68 caractères le rappel passe ; rouge — sans l'excédent du chemin il est refusé, et un texte grossi de 40 caractères l'est sous tout chemin", () => {
    const long = "/home/runner/work/digit-ai-factory/digit-ai-factory/digit-ai-factory"; // 68 caractères : le chemin du pilot sur la machine hébergée
    if (long.length !== 68) throw new Error(`chemin d'essai : ${long.length} caractères`);
    const l = LEX.ligneRappelCapture("M-a1b2c3d4-99", { pilot: long, suite: "C-a1b2c3d4-99" });
    if (defautsDuRappel(l, long).length) throw new Error(`refusé à tort sous un chemin de 68 caractères : ${defautsDuRappel(l, long).join(" ; ")}`);
    if (!defautsDuRappel(l).some((x) => /borne 700\)/.test(x))) throw new Error(`témoin : jugé sans son chemin, ce rappel de ${l.length} caractères devrait dépasser la borne de 700`);
    const grossi = (pilot) => LEX.ligneRappelCapture("M-a1b2c3d4-99", { pilot, suite: "C-a1b2c3d4-99" }).replace("puis le fil :", `puis le fil, ${"x".repeat(40)} :`);
    for (const pilot of [long, "C:\\dev\\digit-ai-factory"]) {
      if (grossi(pilot).length !== LEX.ligneRappelCapture("M-a1b2c3d4-99", { pilot, suite: "C-a1b2c3d4-99" }).length + 42) throw new Error("la fixture ne grossit pas le texte : « puis le fil : » introuvable");
      if (!defautsDuRappel(grossi(pilot), pilot).some((x) => /borne \d+\)/.test(x))) throw new Error(`un texte grossi de 40 caractères n'est pas refusé sous un chemin de ${pilot.length} caractères`);
    }
  });
  check("ISTO 3.2 vague B — la longueur du rappel tient sous 700 caractères, suite comprise, avec le chemin du pilot réel, un chemin de 36 caractères et une session au rang 99", () => {
    const longs = ["C:\\Users\\jeanlu\\dev\\digit-ai-factory", PILOT_ISTO]; // 36 caractères : la borne que le docblock de ligneRappelCapture déclare
    for (const pilot of longs) {
      const l = LEX.ligneRappelCapture("M-a1b2c3d4-99", { pilot, suite: "C-a1b2c3d4-99" });
      if (l.length >= borneDuRappel(pilot)) throw new Error(`${l.length} caractères avec le pilot ${pilot.length} car. (borne ${borneDuRappel(pilot)}) : ${l}`);
    }
    if (longs[0].length < 36) throw new Error(`chemin d'essai trop court : ${longs[0].length}`);
    const U = mkdtempSync(join(tmpdir(), "lexique-isto-u-")), P = projetIsto("pilot");
    mkdirSync(join(U, "captures", "captures"), { recursive: true });
    writeFileSync(join(U, "captures", "captures", `${S1}.jsonl`), `${JSON.stringify({ v: 1, id: "C-a1b2c3d4-9", message: "M-a1b2c3d4-1" })}\n`, "utf8");
    const r = recevoir(U, P, { session_id: S1, prompt: "Corrige la page" });
    const [l] = lignesIsto(r.stdout);
    if (!l || l.length >= borneDuRappel(PILOT_ISTO)) throw new Error(`rappel du hook : ${l ? l.length : "absent"} caractères (borne ${borneDuRappel(PILOT_ISTO)})`);
    if (defautsDuRappel(l, PILOT_ISTO).length) throw new Error(`rappel du hook : ${defautsDuRappel(l, PILOT_ISTO).join(" ; ")}`);
  });
  check("ISTO 3.2 vague B — la commande du rappel se joue : --poser avec la clé « fil » enregistre la capture et son fil (exit 0), puis --fil --capture après une question enregistre le fil rattaché à la capture d'origine", () => {
    const U = mkdtempSync(join(tmpdir(), "lexique-isto-u-")), P = projetIsto("pilot"), T = mkdtempSync(join(tmpdir(), "lexique-isto-t-"));
    const jetonDe = (r) => /--message (M-[0-9a-f]{8}-\d+)/.exec(lignesIsto(r.stdout)[0] || "")?.[1];
    const capturer = (args) => spawnSync(process.execPath, [CAPTURE_MJS, ...args, "--json"], { encoding: "utf8", env: envIsto(U) });
    const piece = (texte) => ({ texte, citations: [] });
    const ligneFil = { n: "F1", pieces: ["usage"], strategie: "Le porteur voit la page sans débordement.", tactique: { choix: "corriger la feuille de style", raison: "une seule règle fautive", ecarte: "réécrire la page" }, operations: ["la règle du bouton"], partie_prenante: "" };
    const m1 = recevoir(U, P, { session_id: S1, prompt: "Corrige le bouton de la page d'accueil." });
    const j1 = jetonDe(m1);
    if (j1 !== "M-a1b2c3d4-1") throw new Error(`jeton du rappel : ${j1}`);
    // 1) avec le fil : la clé « fil » du fichier de --poser
    const f1 = join(T, "capture-1.json");
    writeFileSync(f1, JSON.stringify({ pieces: { usage: piece("Corriger le bouton"), succes: piece("Le bouton ne déborde plus"), forme: piece("Un correctif"), questions: piece("aucune") }, accord: { attendu: false, motif: "" }, fil: { lignes: [ligneFil], contraintes: [], non_objectifs: [] } }), "utf8");
    const r1 = capturer(["--poser", f1, "--message", j1]);
    if (r1.status !== 0) throw new Error(`--poser : exit ${r1.status} ${r1.stderr}`);
    const c1 = JSON.parse(r1.stdout);
    if (!c1.fil || c1.fil.en_vigueur?.length !== 1 || c1.fil.en_vigueur[0].n !== "F1") throw new Error(`fil non enregistré avec la capture : ${JSON.stringify(c1.fil)}`);
    const fils = (join(U, "captures", "fils", `${S1}.jsonl`));
    if (!existsSync(fils) || readFileSync(fils, "utf8").split("\n").filter(Boolean).length !== 1) throw new Error("captures/fils/<session>.jsonl : une ligne attendue après --poser");
    // 2) capture qui pose une question, fil ensuite : --fil <fichier> --message <jeton du tour> --capture <capture d'origine>
    const m2 = recevoir(U, P, { session_id: S1, prompt: "Ajoute un filtre par date. Veux-tu aussi le tri ?" });
    const j2 = jetonDe(m2);
    if (j2 !== "M-a1b2c3d4-2") throw new Error(`jeton du second rappel : ${j2}`);
    const f2 = join(T, "capture-2.json");
    writeFileSync(f2, JSON.stringify({ pieces: { usage: piece("Filtrer par date"), succes: piece("Le filtre marche"), forme: piece("Une fonction"), questions: piece("Le tri aussi ?") }, accord: { attendu: true, motif: "question posée" } }), "utf8");
    const r2 = capturer(["--poser", f2, "--message", j2]);
    if (r2.status !== 0) throw new Error(`--poser (question) : exit ${r2.status} ${r2.stderr}`);
    const c2 = JSON.parse(r2.stdout);
    if (c2.fil !== null) throw new Error(`fil enregistré sans clé « fil » : ${JSON.stringify(c2.fil)}`);
    const m3 = recevoir(U, P, { session_id: S1, prompt: "Oui, le tri aussi." });
    const j3 = jetonDe(m3);
    const f3 = join(T, "fil-2.json");
    writeFileSync(f3, JSON.stringify({ lignes: [{ ...ligneFil, pieces: ["usage", "questions"], strategie: "Le porteur filtre et trie sans quitter la page." }], contraintes: [], non_objectifs: [] }), "utf8");
    const r3 = capturer(["--fil", f3, "--message", j3, "--capture", c2.id]);
    if (r3.status !== 0) throw new Error(`--fil : exit ${r3.status} ${r3.stderr}`);
    const e3 = JSON.parse(r3.stdout);
    if (e3.capture !== c2.id || e3.type !== "fil") throw new Error(`fil rattaché à ${e3.capture} (type ${e3.type}) au lieu de ${c2.id}`);
    if (readFileSync(fils, "utf8").split("\n").filter(Boolean).length !== 2) throw new Error("captures/fils/<session>.jsonl : deux envois attendus");
  });
  check("ISTO 3.2 vague B rouge — la garde reste muette et sans refus pour qui n'est pas concerné : produit en 3.1.1, projet sans référentiel, notification ; le tour qui n'écrit rien reste dispensé", () => {
    const U = mkdtempSync(join(tmpdir(), "lexique-isto-u-"));
    for (const [nom, P, prompt] of [["produit en 3.1.1", projetIsto("produit", "3.1.1"), "Ajoute un filtre"], ["projet sans référentiel", projetIsto("sans"), "Ajoute un filtre"],
      ["notification", projetIsto("pilot"), "<task-notification>\n<summary>Agent terminé</summary>\n</task-notification>"]]) {
      const r = recevoir(U, P, { session_id: S1, prompt });
      if (r.status !== 0 || /\bfil\b|--fil/.test(r.stdout) || lignesIsto(r.stdout).length) throw new Error(`${nom} : exit ${r.status}, ${r.stdout}`);
    }
    if (existsSync(join(U, "captures"))) throw new Error("un message a été gardé chez un projet non concerné");
    const l = LEX.ligneRappelCapture("M-a1b2c3d4-1", { pilot: PILOT_ISTO });
    if (!/Un tour qui n'écrit rien en est dispensé\./.test(l)) throw new Error(`le rappel ne dispense plus le tour sans écriture : ${l}`);
  });
  check("ISTO 3.2 — aucune recette de ce bloc n'a écrit sous le vrai ~/.digit-ai/captures", () => {
    if (etatReel() !== reelAvant) throw new Error(`le vrai dossier a changé : ${reelAvant} → ${etatReel()}`);
  });
}

console.log(`\nhook-lexique.test : ${pass} PASS, ${fail} FAIL — double sens : le rappel de réception nomme la capture et le fil (cas rouges joués : ancien rappel, option inventée, clé absente, borne de 700 caractères, projets non concernés muets)`);
process.exit(fail ? 1 : 0);

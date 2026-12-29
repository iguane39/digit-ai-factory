#!/usr/bin/env node
/**
 * lib-selecteurs-actions.test.mjs — entre deux messages humains, un sélecteur A-N désigne toujours la même action (TF-2936, 01/12/2026).
 *
 * Le fait : le 30/11/2026, la restitution de 19:52 portait A-1 (lire le rendu) et A-2 (corriger les 2 gabarits) ; celle de 19:56, ouverte par une
 * notification de tâche et non par le porteur, a fait A-1 puis renuméroté l'ancienne A-2 en A-1. Le porteur : « Pourquoi proposer A2 en plus de A1,
 * alors qu'il n'y a pas de A2 ? » Le cas rouge rejoue les 2 tableaux réels, relevés au transcript de la session. Les cas verts prouvent que la règle
 * ne gêne ni une action reformulée, ni une action dont l'identifiant change, ni une numérotation rouverte par un message humain.
 */
import { actionsDuBloc8, actionsAnterieuresDuTour, controlerSelecteurs, memeAction, SEUIL_MEME_ACTION } from "./lib-selecteurs-actions.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => {
  try { fn(); console.log(`  [PASS] ${nom}`); pass++; }
  catch (e) { console.log(`  [FAIL] ${nom} — ${e.message}`); fail++; }
};
const egal = (a, b, quoi) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${quoi} : attendu ${JSON.stringify(b)}, obtenu ${JSON.stringify(a)}`); };

const ENTETE = "| Sél. | Action | Identifiant | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |\n|---|---|---|---|---|---|---|";
const restitution = (lignes) => `## 0. Synthèse d'ouverture\n\nTexte.\n\n## 8. Prochaines actions\n\nOrdre : dit.\n\n${ENTETE}\n${lignes.join("\n")}\n\n## 9. Traces\n\n- rien\n\nRéponse recommandée : A1`;
// Les 2 tableaux réels du 30/11/2026, 19:52 et 19:56 (heure de Paris), relevés au transcript de la session.
const A1_RENDU = "| A-1 | Lire le verdict du rendu des instances de gabarit et rattacher sa cause | TF-2935 | auto_ia | programmée, départ : fin du rendu, que la session attend sans vous | `node scripts/verifier-rendu-instances.mjs` | si rien n'est fait, un défaut de rendu resterait sans cause |";
const A2_GABARITS = "| A-2 | Développer « ADR-001 » et « RF-18 » dans les 2 gabarits, puis rejouer leur juge | TF-2935 | auto_ia | gate_gouvernance, un candidat attend votre décision, que votre réponse vaut | `node oracles/oracle-gabarits-documents.mjs` | si rien n'est fait, la recette entière du pilot reste rouge et masque le prochain défaut |";
const A1_RENUMEROTEE = "| A-1 | Corriger les 2 gabarits rouges et le guide de référence rogné, puis rejouer leurs juges | TF-2935 | auto_ia | gate_gouvernance, un candidat attend votre décision, que votre réponse vaut | `node oracles/oracle-gabarits-documents.mjs` | si rien n'est fait, la recette entière du pilot reste rouge et masque le prochain défaut |";
const A2_GARDEE = A1_RENUMEROTEE.replace("| A-1 |", "| A-2 |");
const R1952 = restitution([A1_RENDU, A2_GABARITS]);
const R1956 = restitution([A1_RENUMEROTEE]);

let horloge = 0;
const ts = () => new Date(Date.UTC(2026, 10, 30, 18, 40 + horloge++)).toISOString();
const humain = (texte) => ({ type: "user", timestamp: ts(), message: { role: "user", content: texte } });
const notification = () => ({ type: "user", timestamp: ts(), origin: { kind: "task_notification" }, message: { role: "user", content: "<task-notification><status>completed</status></task-notification>" } });
const assistant = (texte) => ({ type: "assistant", timestamp: ts(), message: { role: "assistant", content: [{ type: "text", text: texte }] } });
const outil = () => ({ type: "assistant", timestamp: ts(), message: { role: "assistant", content: [{ type: "tool_use", id: "t1", name: "Bash", input: { command: "ls" } }] } });

console.log("lib-selecteurs-actions — un sélecteur A-N garde son sens entre deux messages humains (TF-2936)\n");

check("actionsDuBloc8 lit un tableau par sa colonne « Action » et ignore l'en-tête et le bloc 9", () => {
  const a = actionsDuBloc8(R1952);
  egal(a.map((x) => x.n), ["1", "2"], "numéros");
  egal(a[0].action, "Lire le verdict du rendu des instances de gabarit et rattacher sa cause", "phrase de A-1");
  egal(a[1].action, "Développer « ADR-001 » et « RF-18 » dans les 2 gabarits, puis rejouer leur juge", "phrase de A-2");
});

check("actionsDuBloc8 lit aussi une liste à puces (« - **A-3** — … ») et rend [] sans bloc 8", () => {
  const liste = "## 8. Prochaines actions\n\n- **A-3** — Publier le pilot après la recette (TF-12) ; auto_ia\n- A4 : Relire la note ; manuelle_utilisateur\n\n## 9. Traces\n";
  const a = actionsDuBloc8(liste);
  egal(a.map((x) => x.n), ["3", "4"], "numéros");
  if (!/^Publier le pilot/.test(a[0].action)) throw new Error(`phrase de A-3 : ${a[0].action}`);
  egal(actionsDuBloc8("## 4. Traité\n\n- **A-1** — rien\n"), [], "hors bloc 8");
});

check("CAS ROUGE DU 30/11 — une notification de tâche entre 19:52 et 19:56, A-1 change de sens : FAIL qui nomme les 2 actions et le numéro libre", () => {
  const entrees = [humain("A1"), outil(), assistant(R1952), notification(), outil(), assistant(R1956)];
  const r = controlerSelecteurs({ anterieures: actionsAnterieuresDuTour(entrees), dernierTexte: R1956 });
  egal(r.verdict, "FAIL", "verdict");
  egal(r.changes.map((c) => c.n), ["1"], "numéros changés");
  if (!/Lire le verdict du rendu/.test(r.ecarts[0]) || !/Corriger les 2 gabarits/.test(r.ecarts[0]) || !/A-3/.test(r.ecarts[0])) throw new Error(r.ecarts[0]);
});

check("même tour, forme juste — l'action faite sort, l'autre garde A-2 : PASS", () => {
  const juste = restitution([A2_GARDEE]);
  const entrees = [humain("A1"), assistant(R1952), notification(), assistant(juste)];
  egal(controlerSelecteurs({ anterieures: actionsAnterieuresDuTour(entrees), dernierTexte: juste }).verdict, "PASS", "verdict");
});

check("une action neuve prend le numéro libre suivant (A-3) : PASS", () => {
  const neuve = restitution([A2_GARDEE, "| A-3 | Écrire la règle au gabarit des restitutions | TF-2936 | auto_ia | gate_gouvernance | `node oracles/oracle-synthese.mjs --self-test` | rien |"]);
  const entrees = [humain("A1"), assistant(R1952), notification(), assistant(neuve)];
  egal(controlerSelecteurs({ anterieures: actionsAnterieuresDuTour(entrees), dernierTexte: neuve }).verdict, "PASS", "verdict");
});

check("un message humain entre les deux rouvre la numérotation : SANS_OBJET", () => {
  const entrees = [humain("A1"), assistant(R1952), humain("fais A2"), outil(), assistant(R1956)];
  const ant = actionsAnterieuresDuTour(entrees);
  if (ant !== null) throw new Error(`antérieures lues par-delà un message humain : ${JSON.stringify(ant)}`);
  egal(controlerSelecteurs({ anterieures: ant, dernierTexte: R1956 }).verdict, "SANS_OBJET", "verdict");
});

check("au préjugement (brouillon hors transcript), la dernière restitution affichée est la référence", () => {
  const entrees = [humain("A1"), assistant(R1952), notification(), outil()];
  const r = controlerSelecteurs({ anterieures: actionsAnterieuresDuTour(entrees, { dernierEstJuge: false }), dernierTexte: R1956 });
  egal(r.verdict, "FAIL", "verdict");
});

check("au hook de fin de tour, le message jugé n'est pas sa propre référence : une seule restitution dans le tour, SANS_OBJET", () => {
  const entrees = [humain("A1"), outil(), assistant(R1956)];
  egal(controlerSelecteurs({ anterieures: actionsAnterieuresDuTour(entrees), dernierTexte: R1956 }).verdict, "SANS_OBJET", "verdict");
});

check("une action reformulée, ou dont l'identifiant change quand son lot avance, reste la même action (cas réel du 26/11, ressemblance 0,88)", () => {
  const avant = { n: "1", action: "Rejouer la recette de chaque agent à son retour, puis publier les 2 forges restantes et le pilot", ids: ["TF-2886"] };
  const apres = { n: "1", action: "Rejouer la recette de chaque agent à son retour, puis publier forge-design et le pilot", ids: ["TF-2888"] };
  if (!memeAction(avant, apres)) throw new Error("action reformulée lue comme une autre");
  if (memeAction({ action: "Lire le résultat de la seconde campagne de tests" }, { action: "Pousser les commits locaux de la journée vers le dépôt distant" }))
    throw new Error("deux actions sans mot commun lues comme la même (cas réel du 30/11, 18:13)");
  if (SEUIL_MEME_ACTION !== 0.4) throw new Error(`seuil ${SEUIL_MEME_ACTION} : la mesure d'entrée a été faite à 0,4`);
});

// A-22 (29/12/2026, TF-3538) — le titre du bloc 8 en gras se lit comme en Markdown : le contrôle SÉLECTEURS jugeait un titre « ## 8. » et se taisait sur « **8. Prochaines actions** ».
// Chaque cas a son jumeau aux titres Markdown ; l'écriture en gras est ROUGE contre le code d'avant (aucune action lue, SANS_OBJET), VERTE contre le code d'après (mêmes actions, même verdict que le jumeau).
const enGras = (t) => t.replace(/^## (\d\. .*)$/gm, "**$1**");
const R1952_GRAS = enGras(R1952), R1956_GRAS = enGras(R1956);

check("A-22 — le bloc 8 aux titres en gras rend les mêmes actions que son jumeau en Markdown (rouge contre le code d'avant : aucune)", () => {
  if (R1952_GRAS === R1952 || !/^\*\*8\. Prochaines actions\*\*$/m.test(R1952_GRAS)) throw new Error("la fixture en gras n'a pas été construite");
  egal(actionsDuBloc8(R1952_GRAS), actionsDuBloc8(R1952), "actions du jumeau en gras");
  egal(actionsDuBloc8(R1952_GRAS).map((x) => x.n), ["1", "2"], "numéros");
});

check("A-22 — le titre en gras suivi du contenu sur la même ligne ouvre le bloc 8 : le point dans le gras (« **8. Prochaines actions.** Ordre : dit. ») et le deux-points après le gras", () => {
  const liste = (titre8) => `## 4. Traité\n\n- rien\n\n${titre8}\n\n- **A-3** — Publier le pilot après la recette (TF-12) ; auto_ia\n\n**9. Traces**\n\n- **A-9** — hors bloc 8\n`;
  for (const titre8 of ["**8. Prochaines actions.** Ordre : dit.", "**8. Prochaines actions** : dans l'ordre."])
    egal(actionsDuBloc8(liste(titre8)).map((x) => x.n), ["3"], `numéros sous « ${titre8} » (le bloc 9, en gras, referme le bloc 8)`);
});

check("A-22 — A-1 renumérotée après une notification est dite aux titres en gras comme aux titres Markdown (même verdict, mêmes écarts)", () => {
  const jouer = (premiere, seconde) => controlerSelecteurs({ anterieures: actionsAnterieuresDuTour([humain("A1"), assistant(premiere), notification(), assistant(seconde)]), dernierTexte: seconde });
  const md = jouer(R1952, R1956), gras = jouer(R1952_GRAS, R1956_GRAS);
  egal(md.verdict, "FAIL", "verdict du jumeau en Markdown");
  egal(gras.verdict, md.verdict, "verdict aux titres en gras");
  const sansHeure = (ecarts) => ecarts.map((e) => e.replace(/ \(\d\d:\d\d\)/, ""));   // l'heure de la restitution précédente vient de l'horloge de la fixture
  egal(sansHeure(gras.ecarts), sansHeure(md.ecarts), "écarts aux titres en gras");
  egal(jouer(R1952, R1956_GRAS).verdict, "FAIL", "première restitution en Markdown, seconde en gras");
  egal(jouer(R1952_GRAS, R1956).verdict, "FAIL", "première restitution en gras, seconde en Markdown");
});

check("A-22 — témoins : un titre non numéroté, un nombre en gras sans séparateur, des soulignés ou un séparateur long après le gras n'ouvrent pas le bloc 8", () => {
  for (const titre of ["**Prochaines actions**", "**8 actions restent ouvertes**", "__8. Prochaines actions__", "**8. Prochaines actions** — voir plus bas"])
    egal(actionsDuBloc8(`Ouverture.\n\n${titre}\n\n- **A-1** — Publier le pilot ; auto_ia\n`), [], `« ${titre} »`);
});

console.log(`\nlib-selecteurs-actions : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);

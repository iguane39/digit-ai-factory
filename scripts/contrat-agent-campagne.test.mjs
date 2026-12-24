#!/usr/bin/env node
/**
 * contrat-agent-campagne.test.mjs — les phrases du contrat d'agent (`gabarits/AGENT-CAMPAGNE.md`) que des décisions ont ajoutées
 * se lisent encore au contrat, dans les deux sens : vert sur le fichier réel, rouge sur le même fichier privé de la phrase.
 *   TF-2619 (16/11/2026) : une copie de dossier exclut les fichiers d'environnement, et leur absence se vérifie.
 *   TF-2625 (16/11/2026) : la critique d'implémentation sur l'instance servie pour tout écran écrit, et la rubrique
 *     `relecture_independante` du rapport (déclarée absente quand aucune relecture indépendante n'a eu lieu).
 *   TF-2621 (16/11/2026) : le marqueur d'occupation d'une copie de travail (le code vit dans `oracles/hook-flotte.mjs`).
 *   TF-2663 (16/11/2026) : les quatre rubriques d'une consigne d'agent, contrôlées au lancement par `oracles/hook-flotte.mjs` (D-308 (b) du 20/12/2026 :
 *     plus par `relecture-intention.mjs --preparer consigne`, dont les contrôles de consigne sortent avec ISTO 3.0).
 *   D-308 (b) (20/12/2026) : la relecture de chaque consigne d'agent et sa boucle de 2 passes sont retirées du contrat, le test du lecteur les remplace.
 * Un contrat sans sa phrase redevient muet sur le défaut : la phrase est la seule preuve que l'agent sait.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const CONTRAT = readFileSync(join(RACINE, "gabarits", "AGENT-CAMPAGNE.md"), "utf8").replace(/\r\n/g, "\n");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const vrai = (c, m) => { if (!c) throw new Error(m); };

/** Le contrat privé du paragraphe ou de la section qui porte `motif` (jusqu'au titre ou paragraphe suivant). */
const sansBloc = (texte, motif) => texte.split(/\n{2,}/).filter((b) => !motif.test(b)).join("\n\n");

// ---- TF-2619 : la copie récursive d'un dossier ----------------------------------------------------------------------
const COPIE = {
  section: /^## Une copie de dossier n'emporte aucun fichier d'environnement \(TF-2619/m,
  exclusion: /Toute copie de dossier exclut les fichiers d'environnement/,
  motifs: /`\.env` et `\.env\.\*`/,
  verification: /L'absence se vérifie après la copie/,
  commande: /Get-ChildItem -Recurse -Force -Filter "\.env\*"/,
  chemin_seul: /son chemin seul, jamais son contenu, entre aux `restes`/,
};
check("vert (TF-2619) — le contrat exclut les fichiers d'environnement de toute copie de dossier et en vérifie l'absence", () => {
  for (const [nom, motif] of Object.entries(COPIE)) vrai(motif.test(CONTRAT), `le contrat ne porte plus « ${nom} » (${motif})`);
});
check("rouge (TF-2619) — le contrat privé de la règle ne la porte plus : le contrôle voit la différence", () => {
  const mutant = sansBloc(CONTRAT, /Toute copie de dossier exclut/);
  vrai(mutant !== CONTRAT, "la chirurgie n'a rien retiré");
  vrai(!COPIE.exclusion.test(mutant), "la règle d'exclusion subsiste dans le mutant");
});

// ---- TF-2621 : le marqueur d'occupation d'une copie de travail ---------------------------------------------------------
const OCCUPATION = {
  section: /^## Une copie de travail occupée porte son marqueur \(TF-2621/m,
  pose: /La session qui crée une copie y pose son marqueur/,
  commande: /node scripts\\occuper-copie\.mjs --poser <copie> --session <identifiant>/,
  hook: /`oracles\\hook-flotte\.mjs` le lit avant tout lancement d'agent/,
  refus: /refuse \(exit 2\) quand une autre session vivante occupe la copie/,
  agent: /L'agent ne pose ni ne retire le marqueur/,
};
check("vert (TF-2621) — le contrat prescrit la pose du marqueur à la création d'une copie et sa lecture par hook-flotte avant tout lancement d'agent", () => {
  for (const [nom, motif] of Object.entries(OCCUPATION)) vrai(motif.test(CONTRAT), `le contrat ne porte plus « ${nom} » (${motif})`);
});
check("vert (TF-2621) — les fichiers que le contrat nomme existent : le script de pose et le hook", () => {
  for (const f of ["scripts/occuper-copie.mjs", "oracles/hook-flotte.mjs"]) vrai(existsSync(join(RACINE, f)), `${f} est prescrit par le contrat et absent`);
  vrai(/export function jugerOccupation/.test(readFileSync(join(RACINE, "oracles", "hook-flotte.mjs"), "utf8")), "hook-flotte ne porte plus jugerOccupation");
});
check("rouge (TF-2621) — le contrat privé de la section ne prescrit plus le marqueur : le contrôle voit la différence", () => {
  const mutant = sansBloc(CONTRAT, /Une copie de travail occupée porte son marqueur|La session qui crée une copie|oracles\\hook-flotte\.mjs` le lit|L'agent ne pose ni ne retire/);
  vrai(mutant !== CONTRAT && !OCCUPATION.pose.test(mutant) && !OCCUPATION.hook.test(mutant), "la chirurgie n'a pas retiré la section");
});

// ---- TF-2625 : la critique d'implémentation d'un écran écrit, et la relecture indépendante déclarée au rapport ------------
const MODELE_RAPPORT = CONTRAT.slice(CONTRAT.indexOf("**Rapport final (le livrable).**"), CONTRAT.indexOf("**Mesurer, et rendre une mesure"));
const CRITIQUE = {
  section: /^## Un écran écrit se juge sur l'instance servie, et le rapport dit s'il a été relu \(TF-2625/m,
  critique: /Tout écran écrit passe la critique d'implémentation sur la page telle que l'instance la sert/,
  commande: /run-oracles-design\.mjs <page> --rendu/,
  relecture: /Le rapport déclare la relecture indépendante/,
  absence: /« absente — non jouée par l'agent »/,
};
const RUBRIQUES_RAPPORT = [/^relecture_independante: /m, /^critique_rendu: /m];
check("vert (TF-2625) — le contrat prescrit la critique d'implémentation de tout écran écrit et la déclaration de la relecture indépendante", () => {
  for (const [nom, motif] of Object.entries(CRITIQUE)) vrai(motif.test(CONTRAT), `le contrat ne porte plus « ${nom} » (${motif})`);
});
check("vert (TF-2625) — le gabarit de rapport porte les rubriques relecture_independante et critique_rendu, dans le bloc du rapport final", () => {
  vrai(MODELE_RAPPORT.length > 200, "le bloc du rapport final n'a pas été retrouvé");
  for (const m of RUBRIQUES_RAPPORT) vrai(m.test(MODELE_RAPPORT), `le gabarit de rapport ne porte plus ${m}`);
  vrai(/absente — non jouée par l'agent/.test(MODELE_RAPPORT), "le gabarit de rapport ne dit plus l'absence déclarée");
});
check("rouge (TF-2625) — le gabarit de rapport d'avant (sans les deux rubriques) est vu : le contrôle ne passe pas", () => {
  const avant = MODELE_RAPPORT.split("\n").filter((l) => !/^(relecture_independante|critique_rendu): /.test(l)).join("\n");
  vrai(avant !== MODELE_RAPPORT, "la chirurgie n'a rien retiré");
  vrai(RUBRIQUES_RAPPORT.every((m) => !m.test(avant)), "les rubriques subsistent dans le gabarit d'avant");
  const sansSection = sansBloc(CONTRAT, /Un écran écrit se juge sur l'instance servie|Tout écran écrit passe la critique|Le rapport déclare la relecture indépendante/);
  vrai(sansSection !== CONTRAT && !CRITIQUE.critique.test(sansSection), "le contrat privé de la section prescrit encore la critique");
});

// ---- D-308 (b) du 20/12/2026 (ISTO 3.0) : la relecture de chaque consigne d'agent est retirée, le test du lecteur la remplace -----------------
const LECTEUR = {
  titre: /\*\*Depuis le 20\/12\/2026 \(D-308 \(b\), ISTO 3\.0\), la consigne n'est plus relue avant chaque lancement\.\*\*/,
  retrait: /[Ll]a relecture de chaque\s+consigne d'agent \(D-23 \(a\) du 18\/10\/2026\), la relecture d'une campagne en trois temps \(D-47 \(a\) du 19\/10\/2026\) et la boucle de\s+correction à 2 passes \(D-26 \(a\) du 18\/10\/2026\) sont retirées/,
  remplacant: /Leur remplaçant est le test du lecteur, joué avant\s+remise sur les travaux à enjeu seulement/,
  commande: /node scripts\\relecture-intention\.mjs --preparer lecteur --demande <f> --livrable <f>/,
};
check("vert (D-308 (b)) — le contrat dit que la relecture de chaque consigne et sa boucle de 2 passes sont retirées, et nomme le test du lecteur qui les remplace", () => {
  for (const [nom, motif] of Object.entries(LECTEUR)) vrai(motif.test(CONTRAT), `le contrat ne porte plus « ${nom} » (${motif})`);
});
check("vert (D-308 (b)) — le contrat ne prescrit plus de relire chaque consigne avant son lancement, ni la boucle de correction, ni la relecture en trois temps", () => {
  vrai(!/la consigne est relue avant le lancement/.test(CONTRAT), "le contrat prescrit encore la relecture de la consigne avant le lancement");
  vrai(!/node scripts\\relecture-intention\.mjs --preparer consigne --fichier <consigne\.md>`/.test(CONTRAT), "le contrat prescrit encore `--preparer consigne --fichier` comme relecture");
  vrai(!/--preparer reception|--preparer coherence|--boucle <identifiant>/.test(CONTRAT), "le contrat prescrit encore la relecture à la réception, la cohérence ou la boucle");
  vrai(!/2 passes de correction au plus/.test(CONTRAT), "le contrat prescrit encore la boucle de 2 passes");
});
check("rouge (D-308 (b)) — le contrat privé du paragraphe ne dit plus le retrait ni le remplaçant : le contrôle voit la différence", () => {
  const mutant = sansBloc(CONTRAT, /Depuis le 20\/12\/2026 \(D-308 \(b\), ISTO 3\.0\)/);
  vrai(mutant !== CONTRAT && !LECTEUR.titre.test(mutant) && !LECTEUR.commande.test(mutant), "la chirurgie n'a pas retiré le paragraphe");
});

// ---- TF-2663 : les quatre rubriques d'une consigne d'agent, jugées au lancement par le hook (D-308 (b) : plus par le script de relecture) -----------------
const RUBRIQUES_CONSIGNE = {
  section: /^## La consigne d'un agent porte ses quatre rubriques \(TF-2663/m,
  commande: /Le hook de lancement `oracles\\hook-flotte\.mjs` \(PreToolUse sur `Agent\|Task`\) contrôle quatre rubriques dans le `prompt` de l'appel/,
  refus: /refuse le lancement \(exit 2, motif sur stderr qui nomme les rubriques absentes\) quand l'une manque/,
  dossier: /\*\*le dossier temporaire\*\* de l'agent/,
  raison: /\*\*la raison de l'affectation au modèle\*\*, exigée dès que la consigne nomme `constructeur` ou Opus/,
  depart: /\*\*la version de départ\*\*/,
  commit: /\*\*le commit qui la porte\*\*/,
  avertissement: /restent en avertissement/,
};
check("vert (TF-2663) — le contrat nomme les quatre rubriques, le refus du hook de lancement et ce qui reste en avertissement", () => {
  for (const [nom, motif] of Object.entries(RUBRIQUES_CONSIGNE)) vrai(motif.test(CONTRAT), `le contrat ne porte plus « ${nom} » (${motif})`);
});
check("vert (TF-2663) — le hook que le contrat nomme porte le contrôle des rubriques (jugerRubriques) et le script porte le squelette de consigne (--gabarit-consigne)", () => {
  vrai(/export function jugerRubriques/.test(readFileSync(join(RACINE, "oracles", "hook-flotte.mjs"), "utf8")), "hook-flotte ne porte plus jugerRubriques");
  vrai(/--gabarit-consigne/.test(readFileSync(join(RACINE, "scripts", "relecture-intention.mjs"), "utf8")), "relecture-intention.mjs ne porte plus --gabarit-consigne, que le contrat nomme");
});
check("rouge (TF-2663) — le contrat privé de la section ne nomme plus les rubriques : le contrôle voit la différence", () => {
  const mutant = sansBloc(CONTRAT, /La consigne d'un agent porte ses quatre rubriques|contrôle quatre rubriques|le dossier temporaire\*\* de l'agent/);
  vrai(mutant !== CONTRAT && !RUBRIQUES_CONSIGNE.section.test(mutant) && !RUBRIQUES_CONSIGNE.commande.test(mutant), "la chirurgie n'a pas retiré la section");
});

// ---- TF-3171 : le hook de lancement refuse la consigne qui n'a pas ses rubriques -----------------------------------------------------
const HOOK_REFUSE = {
  titre: /\*\*Qui est refusé, qui est averti \(TF-3171/,
  refus: /refuse le lancement \(exit 2, motif sur stderr qui nomme les rubriques absentes et la commande `--gabarit-consigne`\)/,
  cible: /d'un agent `constructeur`, ou de tout agent dont l'appel porte `model: opus`/,
  avertissement: /restent en avertissement/,
};
check("vert (TF-3171) — le contrat dit que le hook de lancement refuse (exit 2) la consigne de constructeur ou d'Opus sans ses rubriques, et ce qui reste en avertissement", () => {
  for (const [nom, motif] of Object.entries(HOOK_REFUSE)) vrai(motif.test(CONTRAT), `le contrat ne porte plus « ${nom} » (${motif})`);
  vrai(!/que le hook ne signale qu'en alerte/.test(CONTRAT), "le contrat dit encore que le hook ne signale qu'en alerte");
});
check("rouge (TF-3171) — le contrat privé du paragraphe ne dit plus que le hook refuse : le contrôle voit la différence", () => {
  const mutant = sansBloc(CONTRAT, /Qui est refusé, qui est averti/);
  vrai(mutant !== CONTRAT && !HOOK_REFUSE.refus.test(mutant), "la chirurgie n'a pas retiré le paragraphe");
});

// ---- TF-3168 : un nom de livrable daté imposé à un agent porte un indice réservé ---------------------------------------------------------
const NOM_RESERVE = {
  titre: /\*\*Un nom de livrable daté imposé à un agent porte un indice réservé \(TF-3168/,
  commande: /node scripts\\allouer-indice\.mjs --dossier <dossier> --prefixe "<radical> - " --jour <AAAAMMJJ> --extension <\.ext> --reserver/,
  registre: /registre des sessions du produit \(`forge\/sessions\.jsonl`\)/,
  refus: /Le refus de `--preparer consigne` pour un nom du jour que ce registre ne porte pas est retiré avec ISTO 3\.0 \(D-308 \(b\) du 20\/12\/2026\)/,
};
check("vert (TF-3168) — le contrat prescrit de réserver l'indice de chaque nom daté imposé (allouer-indice --reserver) et dit que le refus de --preparer consigne est retiré", () => {
  for (const [nom, motif] of Object.entries(NOM_RESERVE)) vrai(motif.test(CONTRAT), `le contrat ne porte plus « ${nom} » (${motif})`);
  vrai(/--reserver/.test(readFileSync(join(RACINE, "scripts", "allouer-indice.mjs"), "utf8")), "allouer-indice ne porte plus --reserver");
});
check("rouge (TF-3168) — le contrat privé du paragraphe ne prescrit plus la réservation : le contrôle voit la différence", () => {
  const mutant = sansBloc(CONTRAT, /Un nom de livrable daté imposé à un agent porte un indice réservé/);
  vrai(mutant !== CONTRAT && !NOM_RESERVE.commande.test(mutant) && !NOM_RESERVE.refus.test(mutant), "la chirurgie n'a pas retiré le paragraphe");
});

// ---- TF-3170 : une mesure par `claude -p` tourne dans un profil isolé dès son premier appel -------------------------------------------
const PROFIL_ISOLE = {
  section: /^## Une mesure par `claude -p` tourne dans un profil isolé dès son premier appel \(TF-3170/m,
  fait: /leurs transcriptions sont restées sous `~\\\.claude\\projects\\`/,
  variable: /désigné par `CLAUDE_CONFIG_DIR` \(la variable que Claude Code lit pour cela\), et un dossier de téléchargements à part/,
  premier: /Le profil isolé existe avant le premier appel/,
  refus: /Le refus de `--preparer consigne` qui la jugeait est retiré avec ISTO 3\.0 \(D-308 \(b\) du 20\/12\/2026\)/,
};
check("vert (TF-3170) — le contrat prescrit le profil isolé dès le premier appel de toute mesure `claude -p`, avec son fait, et dit que le refus de --preparer consigne est retiré", () => {
  for (const [nom, motif] of Object.entries(PROFIL_ISOLE)) vrai(motif.test(CONTRAT), `le contrat ne porte plus « ${nom} » (${motif})`);
});
check("rouge (TF-3170) — le contrat privé de la section ne prescrit plus le profil isolé : le contrôle voit la différence", () => {
  const mutant = sansBloc(CONTRAT, /Une mesure par `claude -p` tourne dans un profil isolé|Le fait, le 08\/12\/2026\.\*\* Un agent a lancé|Le profil isolé existe avant|La consigne le nomme/);
  vrai(mutant !== CONTRAT && !PROFIL_ISOLE.section.test(mutant) && !PROFIL_ISOLE.premier.test(mutant) && !PROFIL_ISOLE.refus.test(mutant), "la chirurgie n'a pas retiré la section");
});

// ---- TF-2705, TF-2720 : FORGE_ROOT hérité, jugé avant la première recette -----------------------------------------------
const RACINE_HERITEE = {
  titre: /\*\*Variables héritées : `FORGE_ROOT` se juge avant la première recette \(TF-2705, TF-2720/,
  commande: /node <pilot>\\oracles\\lib-racine-parc\.mjs --juger/,
  contournement: /Une racine sans pilot se contourne par la valeur de ta consigne/,
  refus: /`node oracles\\self-tests\.mjs` refuse de se jouer\*\* \(exit 3/,
};
check("vert (TF-2705, TF-2720) — le contrat prescrit de juger FORGE_ROOT avant la première recette, de poser la valeur de la consigne, et dit le refus de la recette agrégée", () => {
  for (const [nom, motif] of Object.entries(RACINE_HERITEE)) vrai(motif.test(CONTRAT), `le contrat ne porte plus « ${nom} » (${motif})`);
});
check("vert (TF-2705, TF-2720) — les fichiers que le contrat nomme existent et portent la garde : la commande --juger et le refus d'exit 3", () => {
  const lib = readFileSync(join(RACINE, "oracles", "lib-racine-parc.mjs"), "utf8");
  vrai(/--juger/.test(lib) && /export function jugerForgeRoot/.test(lib), "lib-racine-parc.mjs ne porte plus --juger");
  vrai(/process\.exit\(3\)/.test(readFileSync(join(RACINE, "oracles", "self-tests.mjs"), "utf8")), "self-tests.mjs ne refuse plus (exit 3) sous une racine sans pilot");
});
check("rouge (TF-2705, TF-2720) — le contrat privé du paragraphe ne prescrit plus de juger FORGE_ROOT : le contrôle voit la différence", () => {
  const mutant = sansBloc(CONTRAT, /Variables héritées : `FORGE_ROOT` se juge/);
  vrai(mutant !== CONTRAT && !RACINE_HERITEE.commande.test(mutant) && !RACINE_HERITEE.refus.test(mutant), "la chirurgie n'a pas retiré le paragraphe");
});

// ---- TF-2721, TF-2689, TF-2731, TF-2725, TF-2735, TF-2703, TF-2693 : les gestes que le contrat interdit ou prescrit, chacun avec le fichier qui l'exécute -----------------
const GESTES = [
  { tf: "TF-2721", titre: /Un relevé de l'environnement ne s'affiche jamais en entier \(TF-2721/, phrases: [/`env`, `printenv` sans nom, `set`, `export -p`, `Get-ChildItem env:`/, /node <pilot>\\scripts\\env-session\.mjs/, /--presente NOM/],
    fichiers: ["scripts/env-session.mjs", "oracles/hook-gardes-commande.mjs"], motif: /Un relevé de l'environnement ne s'affiche jamais/ },
  { tf: "TF-2689 et TF-2731", titre: /Un processus se vise par le PID noté à son lancement \(TF-2689, TF-2731/, phrases: [/\*\*Arrêt par PID seulement\*\*/, /processus-par-pid\.mjs lancer --fichier-pid/, /L'arrêt se vérifie par la liste des processus\*\*, jamais par le statut de la tâche/],
    fichiers: ["scripts/processus-par-pid.mjs", "oracles/hook-gardes-commande.mjs"], motif: /Un processus se vise par le PID noté/ },
  { tf: "TF-2725", titre: /Une table de noms ne se sonde pas \(TF-2725/, phrases: [/node <pilot>\\scripts\\structure-table-noms\.mjs --clients \| --produits \| <fichier>/, /jamais une clé ni une valeur de la table/],
    fichiers: ["scripts/structure-table-noms.mjs"], motif: /Une table de noms ne se sonde pas/ },
  { tf: "TF-2735", titre: /`ListAgents` est absent d'une session `claude -p` : le repli se prévoit \(TF-2735/, phrases: [/sessions-par-transcriptions\.mjs/, /mesuré par inférence sur les transcriptions/],
    fichiers: ["scripts/sessions-par-transcriptions.mjs"], motif: /`ListAgents` est absent d'une session/ },
  { tf: "TF-2703", titre: /Une consigne qui interdit des fichiers déclare les erreurs qu'ils portent déjà \(TF-2703/, phrases: [/« référence admise » \(fichier, règle, nombre\)/, /retire ce contrôle de consigne du script, et la règle reste due à la lettre/],
    fichiers: [], motif: /Une consigne qui interdit des fichiers déclare/ },
  // TF-2693, remplacé le 24/12/2026 (ISTO 3.2, ligne F3) : la section « La part de cette campagne dans la demande » sort, la ligne du fil recopiée la remplace.
  { tf: "TF-2693", titre: /La consigne d'un lot déclare sa part par la ligne du fil \(TF-2693/, phrases: [/La ligne du fil,\s+recopiée dans la consigne/, /attribue à un autre lot n'est pas un écart/],
    fichiers: [], motif: /La consigne d'un lot déclare sa part par la ligne du fil/ },
];
for (const g of GESTES) {
  check(`vert (${g.tf}) — le contrat porte la règle et ses phrases-clés, et les fichiers qu'il nomme existent`, () => {
    vrai(g.titre.test(CONTRAT), `le contrat ne porte plus le titre (${g.titre})`);
    for (const p of g.phrases) vrai(p.test(CONTRAT), `le contrat ne porte plus la phrase ${p}`);
    for (const f of g.fichiers) vrai(existsSync(join(RACINE, f)), `${f} est nommé par le contrat et absent`);
  });
  check(`rouge (${g.tf}) — le contrat privé du paragraphe ne porte plus la règle : le contrôle voit la différence`, () => {
    const mutant = sansBloc(CONTRAT, g.motif);
    vrai(mutant !== CONTRAT && !g.titre.test(mutant), "la chirurgie n'a pas retiré le paragraphe");
  });
}
check("vert (TF-2689, TF-2721) — le hook que le contrat nomme est câblé au PreToolUse du pilot, sur Bash et PowerShell", () => {
  const reglages = JSON.parse(readFileSync(join(RACINE, ".claude", "settings.json"), "utf8"));
  const groupe = (reglages.hooks?.PreToolUse || []).find((x) => (x.hooks || []).some((h) => /hook-gardes-commande\.mjs/.test(h.command || "")));
  vrai(groupe && /Bash/.test(groupe.matcher) && /PowerShell/.test(groupe.matcher), "hook-gardes-commande.mjs n'est pas câblé sur Bash et PowerShell");
});

// ---- TF-2826, TF-2827, TF-2828, TF-2991 : la campagne du 05/12/2026, lot p1b ----------------------------------------------
const LOT_P1B = [
  { id: "TF-2826", motif: /Au pilot, un commit de code joue aussi le contrôle des caractères invisibles \(TF-2826/, titre: /un commit de code joue aussi le contrôle des caractères invisibles/,
    phrases: [/node oracles\\oracle-caracteres-controle\.mjs --fichiers <fichiers modifiés ou ajoutés>/, /U\+FEFF hors tête de fichier/, /Les 56 lignes déjà présentes au parc/] },
  { id: "TF-2827", motif: /\*\*comment \(TF-2827/, titre: /\*\*comment \(TF-2827/, phrases: [/scripts\\avancement\.mjs --vers <avancement\.jsonl>/, /`--ligne -`/, /jamais\s+en argument de ligne de commande/] },
  { id: "TF-2828", motif: /Aucun appel à une API tierce payante/, titre: /depuis TF-2828/, phrases: [/oracles\\hook-gardes-commande\.mjs. le refuse chez un agent, exit 2/] },
  { id: "TF-2991", motif: /\*\*les appels payants\*\* \(TF-2991/, titre: /\*\*les appels payants\*\* \(TF-2991/, phrases: [/« Appels payants : aucun » ou « possibles »/, /exigée seulement quand la consigne demande la recette d'un produit/] },
];
for (const g of LOT_P1B) {
  check(`vert (${g.id}) — le contrat porte la prescription et ses phrases`, () => {
    vrai(g.titre.test(CONTRAT), `le contrat ne porte plus le titre de ${g.id}`);
    for (const m of g.phrases) vrai(m.test(CONTRAT), `le contrat ne porte plus « ${m} »`);
  });
  check(`rouge (${g.id}) — le contrat privé de la prescription ne la porte plus : le contrôle voit la différence`, () => {
    const mutant = sansBloc(CONTRAT, g.motif);
    vrai(mutant !== CONTRAT && !g.titre.test(mutant), "la chirurgie n'a pas retiré le paragraphe");
  });
}
check("vert (TF-2826, TF-2827) — les fichiers que le contrat nomme existent et portent le mode : `--fichiers` de l'oracle, `--ligne` du script d'avancement", () => {
  const oracle = readFileSync(join(RACINE, "oracles", "oracle-caracteres-controle.mjs"), "utf8");
  vrai(/export function jugerFichiers/.test(oracle) && /--fichiers/.test(oracle), "oracle-caracteres-controle.mjs ne porte plus le mode --fichiers");
  const avancement = readFileSync(join(RACINE, "scripts", "avancement.mjs"), "utf8");
  vrai(/export function jugerLigne/.test(avancement) && /--ligne/.test(avancement), "avancement.mjs ne porte plus la ligne par fichier ou entrée standard");
});

// ---- ISTO 3.2, ligne F3 (24/12/2026) : la consigne d'un agent qui écrit porte l'usage et sa ligne du fil, le hook avertit ; ce qui sort ne se prescrit plus ----------------
const FIL_AGENT = {
  section: /^## La consigne d'un agent qui écrit porte l'usage et sa ligne du fil \(ISTO 3\.2, ligne F3/m,
  texte: /la consigne d'un agent qui écrit recopie l'usage et sa ligne du fil en entier\. Un relecteur\s+ne les reçoit qu'après avoir essayé l'usage/,
  renvoi: /Le texte 3\.2\.0 de la méthode \(`references\\INTENTION\.md`, section 3\)/,
  usage: /\*\*L'usage\*\* : les mots du demandeur/,
  ligne: /\*\*La ligne du fil\*\* : la ligne de la capture\s+ou de la demande, recopiée en entier/,
  qui: /\*\*Qui les reçoit\.\*\* Tout agent qui écrit/,
  pas: /\*\*Qui ne les reçoit pas\.\*\* Les agents de lecture seule/,
  avertit: /\*\*Le hook de lancement avertit, il ne refuse pas\.\*\*/,
  hors: /Ce contrôle se juge hors des 4 rubriques qui font refuser/,
  constructeur: /un `constructeur` aux 4 rubriques remplies mais sans usage est lancé, averti/,
  prompt: /\*\*Le hook ne lit que le `prompt`\.\*\*/,
  fichier: /recopie quand même l'usage et la ligne du fil dans le `prompt` de l'appel/,
  lecture_seule: /pour `campagne`, `constructeur` et `redacteur`,\s+ces mots ne dispensent de rien/,
  squelette: /porte les 2 rubriques, marquées `\[à recopier : …\]` entre crochets/,
};
check("vert (ISTO 3.2 F3) — le contrat décrit les 2 rubriques, dit qui les reçoit et qui ne les reçoit pas, que le hook avertit sans refuser, qu'il ne lit que le `prompt`, et renvoie au texte 3.2.0", () => {
  for (const [nom, motif] of Object.entries(FIL_AGENT)) vrai(motif.test(CONTRAT), `le contrat ne porte plus « ${nom} » (${motif})`);
});
check("vert (ISTO 3.2 F3) — le hook et le script que le contrat nomme portent le contrôle (jugerUsageEtFil) et le squelette des 2 rubriques (« [à recopier »)", () => {
  vrai(/export function jugerUsageEtFil/.test(readFileSync(join(RACINE, "oracles", "hook-flotte.mjs"), "utf8")), "hook-flotte ne porte plus jugerUsageEtFil, que le contrat nomme");
  vrai(/\*\*Usage\*\*[^\n]*\[à recopier/.test(readFileSync(join(RACINE, "scripts", "relecture-intention.mjs"), "utf8")), "le squelette de relecture-intention.mjs ne porte plus la rubrique Usage à recopier");
});
check("rouge (ISTO 3.2 F3) — le contrat privé de la section ne décrit plus l'usage ni la ligne du fil : le contrôle voit la différence", () => {
  const mutant = sansBloc(CONTRAT, /La consigne d'un agent qui écrit porte l'usage et sa ligne du fil|Le texte 3\.2\.0 de la méthode|\*\*2 rubriques\*\*/);
  vrai(mutant !== CONTRAT && !FIL_AGENT.section.test(mutant) && !FIL_AGENT.texte.test(mutant) && !FIL_AGENT.avertit.test(mutant), "la chirurgie n'a pas retiré la section");
});
// Ce qui sort : la section « La part de cette campagne dans la demande » et les 3 relectures à verdict (`--preparer fin-de-tour`, `reception`, `coherence`) et leur `--consigner … --agent`.
const SORTI = [
  [/Une consigne de lot déclare sa part : une section/, "la section « La part de cette campagne dans la demande » est encore prescrite"],
  [/--preparer\s+(?:fin-de-tour|reception|coherence)/, "une relecture à verdict (`--preparer fin-de-tour`, `reception` ou `coherence`) est encore prescrite"],
  [/--point\s+(?:fin-de-tour|reception|coherence)/, "un point de relecture à verdict (`--point fin-de-tour`, `reception` ou `coherence`) est encore prescrit"],
  [/--consigner <verdict\.json>/, "`--consigner <verdict.json>` (verdict de relecture) est encore prescrit"],
  [/--agent <identifiant>/, "`--agent <identifiant>` (inscription d'un verdict à la fiche d'un agent) est encore prescrit"],
  [/Le verdict de ta remise s'inscrit sur ta fiche/, "le verdict de remise sur la fiche d'exécution est encore prescrit"],
];
check("vert (ISTO 3.2 F3) — le contrat ne prescrit plus la section « La part de cette campagne dans la demande », ni les 3 relectures à verdict, ni `--consigner … --agent` ; il nomme `--consigner … --point lecteur`", () => {
  for (const [motif, message] of SORTI) vrai(!motif.test(CONTRAT), message);
  vrai(/--consigner <réponse> --point lecteur/.test(CONTRAT), "le contrat ne nomme plus `--consigner <réponse> --point lecteur`, ce qui reste du test du lecteur");
  for (const m of CONTRAT.matchAll(/part de cette campagne/g)) vrai(/remplace|sort\b|remplacé/.test(CONTRAT.slice(Math.max(0, m.index - 250), m.index + 250)), `« part de cette campagne » est cité sans dire qu'elle sort, vers « ${CONTRAT.slice(m.index - 40, m.index + 40).replace(/\n/g, " ")} »`);
});
check("rouge (ISTO 3.2 F3) — un contrat qui prescrirait encore la section, une relecture à verdict ou `--consigner … --agent` est vu : chaque motif de sortie attrape sa phrase", () => {
  const anciens = ["Une consigne de lot déclare sa part : une section « La part de cette campagne dans la demande »", "node scripts\\relecture-intention.mjs --preparer fin-de-tour", "--preparer reception --fichier <livrable>",
    "--preparer coherence --fichier <a> --fichier <b>", "--consigner x --point reception --type etude", "node scripts\\relecture-intention.mjs --consigner <verdict.json> --agent <identifiant>", "Le verdict de ta remise s'inscrit sur ta fiche d'exécution"];
  for (const phrase of anciens) vrai(SORTI.some(([motif]) => motif.test(phrase)), `aucun motif de sortie n'attrape « ${phrase} »`);
});

console.log(`\ncontrat-agent-campagne.test : ${pass} PASS, ${fail} FAIL — recette à double sens (cas rouges et verts)`);
process.exit(fail ? 1 : 0);

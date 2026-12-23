#!/usr/bin/env node
/**
 * hook-gates — redit les gates de la session après un compactage (TF-3330, 23/12/2026).
 *
 * LE FAIT, mesuré le 23/12/2026 avec `claude.exe -p --prompt-suggestions --output-format stream-json`
 * (Claude Code 2.1.353, Opus 5.5), sur une session d'essai portée à 159 914 jetons puis compactée :
 *   - session longue, non compactée : la suggestion de saisie reprend les sélecteurs de la ligne
 *     « Réponse recommandée » 12 fois sur 12 ;
 *   - compactée, le résumé reprenant la consigne de lui-même : 6 sur 6 ;
 *   - compactée, le résumé ne la reprenant pas : 0 sur 6 (4 phrases sans rapport, 2 silences) ;
 *   - compactée, la consigne réinjectée par un hook SessionStart au matcher « compact » : 6 sur 6.
 * Les gates n'entrent au contexte que par le relevé d'ouverture (matcher « startup|resume ») : après un
 * compactage, leur survie dépendait de la rédaction du résumé. Ce hook les réinjecte, eux seuls.
 *
 * CÂBLAGE : SessionStart, matcher « compact », SYNCHRONE (le texte doit être au contexte dès le tour
 * qui suit le compactage). Au pilot : `node "${CLAUDE_PROJECT_DIR}/oracles/hook-gates.mjs"` ; chez un
 * produit : `node "${CLAUDE_PROJECT_DIR}/forge/hooks/factory.mjs" gates` (gabarits/settings-produit.json).
 *
 * Il ne tire rien, ne fusionne aucun réglage, n'écrit aucun fichier : il appelle
 * `hook-ouverture.mjs --gates-seuls`, source unique du texte des gates, et rend sa sortie en
 * `hookSpecificOutput.additionalContext`. Ne bloque jamais : un échec se tait (exit 0).
 *
 * Usage : node oracles/hook-gates.mjs [--texte]     (--texte : sortie lisible, pour la recette)
 */
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const PILOT = resolve(ICI, "..");
// La racine de la session : celle du projet, jamais le sous-dossier où un `cd` l'a menée (TF-1903).
const RACINE = resolve(process.env.CLAUDE_PROJECT_DIR || process.cwd());
const memeDossier = (a, b) => resolve(a).toLowerCase() === resolve(b).toLowerCase();
// Chez un produit, les gates se disent avec les chemins du pilot : même option que le relevé d'ouverture.
const options = ["--gates-seuls", "--sans-bootstrap", ...(memeDossier(RACINE, PILOT) ? [] : ["--pilot", PILOT])];
const r = spawnSync(process.execPath, [join(ICI, "hook-ouverture.mjs"), ...options], { encoding: "utf8", cwd: RACINE, timeout: 20000 });
const texte = String(r.stdout || "").trim();
if (r.status !== 0 || !texte) process.exit(0);
if (process.argv.includes("--texte")) console.log(texte);
else process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: texte } }) + "\n");
process.exit(0);

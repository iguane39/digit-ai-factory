// sans-fenetre.cjs — préchargé par NODE_OPTIONS sur le poste Windows (installé par scripts/poste/sans-fenetre-installer.mjs).
//
// Défaut mesuré le 03/12/2026 : un processus Node SANS console (lancé détaché, en tâche de fond, par un hook ou une tâche
// planifiée) qui lance un enfant console (node, git, gh, python…) sans `windowsHide: true` fait ouvrir à Windows une console
// NEUVE, que le terminal par défaut (Windows Terminal) affiche : une « fenêtre DOS » vide par enfant. Reproduit : 0 fenêtre
// avec windowsHide, 1 fenêtre sans. 1 921 appels sur 1 995 du parc n'avaient pas l'option ; on la pose donc par défaut ici.
//
// Règle : une option `windowsHide` écrite par l'appelant (true OU false) est respectée ; seule son absence prend `true`.
// Aucun effet hors Windows. Aucune sortie, aucune exception : une erreur ici laisse child_process intact.
"use strict";
const estOptions = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
// Place `windowsHide: true` dans les options de l'appel, où qu'elles soient : après la commande, après le tableau
// d'arguments éventuel, avant le rappel éventuel. Un `undefined` suivi d'un objet laisse la place à cet objet.
function masquer(args) {
  const a = Array.from(args);
  let i = 1;
  if (Array.isArray(a[i])) i++;
  else if (a[i] == null && estOptions(a[i + 1])) i++;
  if (estOptions(a[i])) {
    if (a[i].windowsHide === undefined) a[i] = { ...a[i], windowsHide: true };
  } else if (a[i] == null) {
    a[i] = { windowsHide: true };
  } else {
    a.splice(i, 0, { windowsHide: true }); // un rappel occupe la place des options : on les insère devant
  }
  return a;
}
module.exports = { masquer };
if (process.platform === "win32") {
  try {
    const cp = require("node:child_process");
    if (!cp.__sansFenetre) {
      for (const nom of ["spawn", "spawnSync", "execFile", "execFileSync", "exec", "execSync", "fork"]) {
        const original = cp[nom];
        if (typeof original !== "function") continue;
        const enveloppe = function (...args) { return original.apply(this, masquer(args)); };
        // execFile et exec portent une version promise (util.promisify.custom) : on la garde, enveloppée elle aussi.
        const promise = original[Symbol.for("nodejs.util.promisify.custom")];
        if (typeof promise === "function") {
          enveloppe[Symbol.for("nodejs.util.promisify.custom")] = function (...args) { return promise.apply(this, masquer(args)); };
        }
        Object.defineProperty(enveloppe, "name", { value: nom });
        cp[nom] = enveloppe;
      }
      Object.defineProperty(cp, "__sansFenetre", { value: true });
      require("node:module").syncBuiltinESMExports(); // les `import { spawnSync } from "node:child_process"` voient l'enveloppe
    }
  } catch { /* jamais bloquant : sans le masque, Node fonctionne comme avant */ }
}

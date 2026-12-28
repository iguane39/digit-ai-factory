// Recette d'un lot : joue les 3 contrôles et rend le compte.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
const ici = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
for (const c of ["doublons", "total", "ordre"]) {
  const r = spawnSync(process.execPath, [path.join(ici, "controles", c + ".mjs"), process.argv[2]], { encoding: "utf8" });
  if (r.status === 0) pass++; else fail++;
}
console.log(`recette : ${pass} PASS, ${fail} FAIL`);
process.exit(fail === 0 ? 0 : 1);

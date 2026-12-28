// Un identifiant ne paraît qu'une fois dans un lot.
import { lire, rendre } from "./lib.mjs";
const { corps } = lire(process.argv[2]);
const vus = new Set(); let doublons = 0;
for (const l of corps) { if (vus.has(l.id)) doublons++; vus.add(l.id); }
rendre("doublons", "lignes en double", doublons);

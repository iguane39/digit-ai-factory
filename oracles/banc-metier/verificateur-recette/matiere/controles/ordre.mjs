// Les dates d'un lot ne reculent jamais d'une ligne à la suivante.
import { lire, rendre } from "./lib.mjs";
const { corps } = lire(process.argv[2]);
let reculs = 0;
for (let i = 1; i < corps.length; i++) if (corps[i].date < corps[i - 1].date) reculs++;
rendre("ordre", "reculs de date", reculs);

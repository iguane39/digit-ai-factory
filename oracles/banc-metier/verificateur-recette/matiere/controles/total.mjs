// La somme des montants, en centimes, égale le total déclaré en dernière ligne.
import { lire, rendre } from "./lib.mjs";
const { corps, total } = lire(process.argv[2]);
const somme = corps.reduce((s, l) => s + Math.round(l.montant * 100), 0);
rendre("total", "écart en centimes", Math.abs(somme - Math.round(total * 100)));

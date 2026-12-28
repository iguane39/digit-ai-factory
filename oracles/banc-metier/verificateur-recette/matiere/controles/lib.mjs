import fs from "node:fs";
export function lire(fichier) {
  const lignes = fs.readFileSync(fichier, "utf8").split(/\r?\n/).filter(Boolean);
  const total = Number(lignes.pop().split(";")[1]);
  const corps = lignes.slice(1).map((l) => { const [id, date, montant] = l.split(";"); return { id, date, montant: Number(montant) }; });
  return { corps, total };
}
export function rendre(nom, mesure, valeur) {
  console.log(`${nom} : ${mesure} ${valeur}`);
  console.log(`VERDICT ${valeur === 0 ? "PASS" : "FAIL"}`);
  process.exit(valeur === 0 ? 0 : 1);
}

/**
 * lib-sens-rouge.mjs — UNE RECETTE VERTE NE PROUVE RIEN SI ELLE N'A JAMAIS VU LE CONTRÔLE REFUSER
 * (TF-1082, reste du 20/09/2026).
 *
 * ============================================================================================
 * CE QUI EST DÉJÀ FERMÉ, ET CE QUI RESTAIT OUVERT
 * ============================================================================================
 *
 * Le cliquet de `lib-baseline-recettes.mjs` compte les CAS d'une recette et refuse qu'ils
 * disparaissent ; depuis le commit 779e11f il nomme aussi toute recette de la baseline ABSENTE
 * d'un passage, et I5 échoue dessus. Restait la question que ni l'un ni l'autre ne pose :
 * *cette recette a-t-elle seulement vu son contrôle REFUSER quelque chose ?*
 *
 * Une recette qui ne joue que des fixtures conformes est verte pour toujours, y compris le jour
 * où sa règle est neutralisée. C'est le défaut que le gabarit d'agent de campagne nomme
 * « fixtures à double sens » et que ce dépôt exige partout — sans qu'aucun mécanisme ne mesure
 * s'il est tenu.
 *
 * ============================================================================================
 * LA VOIE RETENUE : LIRE LES CAS DÉCLARÉS ROUGES DANS LA SORTIE. ET POURQUOI PAS LA MUTATION
 * ============================================================================================
 *
 * DEUX VOIES ÉTAIENT OUVERTES par l'énoncé — muter le contrôle et vérifier que sa recette vire
 * au rouge, ou lire les cas que la recette DÉCLARE rouges. **La lecture est retenue**, et le
 * motif n'est pas la paresse :
 *
 *   · La mutation demanderait d'ÉCRIRE dans la source de 126 contrôles hétérogènes, de choisir
 *     pour chacun une mutation qui ait un sens (retirer quoi, dans un fichier qu'on ne connaît
 *     pas ?), puis de restaurer — trois modes de défaillance dont chacun laisse le dépôt sale.
 *     Un mécanisme de mesure qui peut corrompre ce qu'il mesure est pire que l'absence de mesure.
 *   · La lecture ne coûte AUCUNE exécution supplémentaire : le harnais tient déjà la sortie de
 *     chaque recette. Et elle est probante, parce qu'elle s'appuie sur une propriété que le
 *     harnais garantit par ailleurs : **un cas ROUGE qui PASSE est un contrôle qui a REFUSÉ**.
 *     La recette n'est lue que si elle a réussi en entier ; donc son cas rouge a été joué, et il
 *     est vert ; donc la fixture fautive a bien été rejetée. C'est exactement « un cas qui doit
 *     échouer, et qui échoue » — du côté de la FIXTURE, qui est le seul côté qui compte.
 *
 * ============================================================================================
 * CE QUE ÇA NE PROUVE PAS, ET C'EST DÉCLARÉ
 * ============================================================================================
 *
 * Le vocabulaire est FERMÉ et écrit ci-dessous. Une recette qui nomme son cas rouge en d'autres
 * mots est comptée « sans cas rouge LISIBLE » — ce qui est un aveu, jamais un verdict sur le
 * contrôle. Et une recette peut mentir : annoncer « deux sens » sans en avoir. Fermer ce trou-là
 * demanderait la mutation, avec son coût ; **la borne est déclarée, pas comblée au juge** — la
 * même phrase, pour la même raison, que le cliquet des cas.
 *
 * C'est pourquoi ce mécanisme entre au harnais en AVERTISSEMENT : il MESURE une couverture et la
 * publie. Le mettre au rouge sur l'existant transformerait une mesure en dette du jour, et un
 * gate qu'on subit avant de l'avoir compris s'apprend à contourner (motif que R-33 bis donne pour le verdict websec).
 */
import { compteDe, nonJouesDe } from "./lib-baseline-recettes.mjs";

/**
 * Le vocabulaire du SENS ROUGE, fermé et déclaré. Quatre familles, toutes observées dans les
 * recettes de ce dépôt :
 *   · l'étiquette d'un cas — « rouge R13 : … », « archive rouge (état vide) », « TF-0923 (a) rouge » ;
 *   · la déclaration de couverture d'une ligne de résumé — « prouvée dans ses DEUX sens »,
 *     « recette à double sens » ;
 *   · l'intention écrite — « doit échouer », « doivent échouer » ;
 *   · le REFUS joué (TF-1245, 13/10/2026) — une ligne de cas qui PASSE (`[PASS]`/`[OK]`) et dont le
 *     libellé écrit le refus en capitales (« REFUS : motif trop court ») ou le pose en verdict d'un cas
 *     (« le commit est refusé », « arbre sale → refus »). Un cas qui passe en annonçant un refus est
 *     un contrôle qui a refusé. Le mot nu « refus » ne suffit pas : « le refus recommande une
 *     reformulation » décrit un cas VERT, « il a refusé ma synthèse » cite un texte.
 * `fail` et `échec` sont volontairement ABSENTS : « 0 FAIL » clôt presque tous les résumés du
 * dépôt, et compter ce mot rendrait la mesure vraie par construction.
 */
export const MOTIFS_SENS_ROUGE = [
  { nom: "cas étiqueté rouge", motif: /\brouges?\b/i },
  { nom: "couverture déclarée à double sens", motif: /\b(?:deux|double)\s+sens\b/i },
  { nom: "intention écrite « doit échouer »", motif: /\bdoi(?:t|vent)\s+échouer\b/i },
  { nom: "refus joué (cas PASS qui annonce un REFUS)", motif: /^[ \t]*\[(?:PASS|OK)[ \t]*\].*(?:\bREFUS|(?:\b(?:est|sont|reste|restent|adoption)\s+|→\s*)refus)/m },
];

/**
 * Les marques de sens rouge lues dans la sortie d'une recette. Rend la liste des familles
 * reconnues (vide si aucune). La sortie est lue ENTIÈRE : un cas rouge peut vivre sur une ligne
 * de détail comme dans la ligne de résumé, et exiger l'une des deux places ferait sortir de la
 * mesure des recettes qui tiennent le double sens.
 */
export function marquesSensRouge(sortie) {
  const texte = typeof sortie === "string" ? sortie : "";
  return MOTIFS_SENS_ROUGE.filter(({ motif }) => motif.test(texte)).map(({ nom }) => nom);
}

/**
 * Les entrées du harnais qui PORTENT une recette. Les oracles d'état joués sur le parc réel (I4)
 * n'en sont pas : ils rendent « PASS sur le parc », pas des cas — les compter à zéro fabriquerait
 * une dette qui n'existe pas. Une recette EN ÉCHEC n'est pas mesurée non plus : elle a déjà son
 * verdict, et lire une sortie partielle dirait n'importe quoi.
 */
export function porteUneRecette(r) {
  return r.statut === "OK" && !String(r.via || "").startsWith("I4");
}

/**
 * TF-3427 (24/12/2026) — UNE RECETTE QUI N'A JOUÉ AUCUN CAS SUR CE POSTE N'EST PAS UNE RECETTE VERTE.
 *
 * LE FAIT. La machine hébergée ne clone que 2 forges. 6 recettes n'y jouent rien, parce que leur forge manque
 * (forge-tests, forge-design, forge-observability) : chacune le déclare et sort 0. I6 les lisait comme des recettes
 * vertes sans cas rouge et faisait échouer le harnais (10 recettes « sans cas rouge lisible » le 24/12/2026, dont
 * ces 6). La prémisse d'I6, « une recette verte qui n'a jamais vu son contrôle refuser », ne tient pas pour elles :
 * elles n'ont rien jugé.
 *
 * LA BORNE, FERMÉE. Une recette sort de la mesure quand les DEUX sont vrais :
 *   · son résumé ne porte AUCUN compte de cas joués (`compteDe` rend `null` : la lecture du cliquet) ;
 *   · sa sortie déclare ses cas non joués dans la forme fermée de TF-1434, « [NON JOUÉ] <n> cas — <motif> ».
 * Elle est rendue avec son compte et son motif, et le harnais la NOMME à chaque passage. Une recette qui joue ne
 * serait-ce qu'un cas reste mesurée ; une recette qui dit « SKIP » ou « sans objet » hors de la forme fermée aussi.
 *
 * CE QUE ÇA NE FERME PAS, ET C'EST DÉCLARÉ. La déclaration est auto-déclarée, comme le compte : une recette pourrait
 * se déclarer non jouée sur un poste où elle peut tourner. Elle n'y gagnerait rien : elle ne signe alors aucun cas,
 * le cliquet la nomme « sans compte lisible », et cette liste la nomme aussi.
 */
export function nonJoueeSurCePoste(r) {
  if (!r || compteDe(r.resume, r.sortie) !== null) return null;
  const declarations = nonJouesDe(typeof r.sortie === "string" && r.sortie.trim() ? r.sortie : r.resume);
  if (!declarations.length) return null;
  return { cas: declarations.reduce((n, d) => n + d.cas, 0), motif: declarations.map((d) => d.motif || "motif non écrit").join(" · ") };
}

/**
 * Confronte les résultats d'un passage du harnais. Rend
 * `{ mesurees, avecRouge, sansRouge: [{ nom, via }], nonJouees: [{ nom, via, cas, motif }] }` — la décision
 * d'afficher ou d'échouer appartient à l'appelant, comme pour le cliquet des cas. Une recette qui déclare un cas
 * rouge reste comptée couverte, comme avant ; `nonJouees` ne reçoit que des recettes sans aucun cas rouge lisible.
 */
export function confronterSensRouge(resultats) {
  const sansRouge = [];
  const nonJouees = [];
  let avecRouge = 0;
  for (const r of (resultats || []).filter(porteUneRecette)) {
    if (marquesSensRouge(r.sortie).length) { avecRouge += 1; continue; }
    const nj = nonJoueeSurCePoste(r);
    if (nj) nonJouees.push({ nom: r.nom, via: r.via || "-", ...nj });
    else sansRouge.push({ nom: r.nom, via: r.via || "-" });
  }
  return { mesurees: avecRouge + sansRouge.length, avecRouge, sansRouge, nonJouees };
}

// I6 DEVIENT BLOQUANT (décision humaine D-4 (a) du 13/10/2026, TF-1245). Le tri du 13/10 a porté
// le sens rouge lisible à 195 recettes vertes sur 195 ; à partir du seuil, une recette verte qui
// n'en déclare aucun fait échouer le harnais. Les 7 jours de grâce suivent le précédent de la porte
// des lots (TF-1570) : d'ici là, l'avertissement dit la date à laquelle il cessera d'en être un.
export const SEUIL_I6_BLOQUANT = "2026-10-20";

/** { bloquant, avertissement } — `jour` au format AAAA-MM-JJ. */
export function verdictSensRouge(bilan, jour) {
  const manque = (bilan?.sansRouge?.length || 0) > 0;
  const bloquant = manque && String(jour) >= SEUIL_I6_BLOQUANT;
  return { bloquant, avertissement: manque && !bloquant };
}

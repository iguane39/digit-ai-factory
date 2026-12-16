/**
 * lib-secrets-texte.mjs — LES SECRETS QU'UN TEXTE PORTE : la liste des endroits où une valeur de secret s'écrit en clair, jamais la
 * valeur elle-même (D-297 (b), 16/12/2026).
 *
 * D-297 (b), 16/12/2026 — LE FAIT. Du 24/11 au 15/12/2026, environ 12 secrets sont apparus en clair dans des sessions : la clé d'une
 * fonction de qualification affichée 2 fois, des mots de passe de production rendus par une commande puis répétés dans la réponse,
 * des valeurs de clés dans un courriel à 4 destinataires. Le refus de fin de tour (`oracle-secrets-hors-perimetre`, `hook-restitution`)
 * arrive APRÈS l'affichage ; seul un avertissement avant la rédaction empêche la recopie. Cette bibliothèque est la brique commune :
 * le hook `oracles/hook-secrets-sortie.mjs` l'applique à la sortie d'un outil, le volet « fin de tour » de la campagne R l'applique
 * à ce que la session s'apprête à écrire.
 *
 * LA RÈGLE. `secretsDansTexte(texte)` rend un tableau `[{ forme, ligne }]`, une entrée par secret, triée par ligne. `forme` est le nom
 * de la forme reconnue (liste `FORMES`), `ligne` le numéro (à partir de 1) de la ligne qui le porte. JAMAIS la valeur, ni sa
 * longueur, ni un fragment : un appelant qui affiche une trouvaille ne peut pas recopier ce qu'il ne reçoit pas.
 *
 * LES FORMES (chacune se juge ligne à ligne, hors la clé privée qui court sur plusieurs lignes) :
 *   · clé privée PEM — `-----BEGIN … PRIVATE KEY-----` ; son corps, jusqu'à `-----END …` ou la fin du texte, n'est pas rejugé ;
 *   · adresse à identifiants — `://utilisateur:mot-de-passe@` ;
 *   · paramètre d'adresse — `?code=`, `&sig=`, `key=`, `token=`, `access_token=`, `client_secret=` suivis de 8 caractères ou plus ;
 *   · préfixe de clé connu — `sk-` (et `sk-ant-`), `ghp_`, `gho_`, `ghu_`, `ghs_`, `ghr_`, `github_pat_`, `xoxa-`, `xoxb-`, `xoxp-`,
 *     `xoxr-`, `xoxs-`, `AKIA` + 16, `AIza` + 30 ou plus ;
 *   · jeton JWT — `eyJ….….…` ;
 *   · couple nom-valeur — `password`, `passwd`, `pwd`, `mot de passe`, `mdp`, `secret`, `client_secret`, `api_key`, `apikey`,
 *     `access_key`, `accountkey`, `token`, `jeton`, suivis de `=` ou `:` (guillemets et espaces admis) et d'une valeur de 6 caractères au
 *     moins. Le nom peut être le bout d'un nom de variable (`DB_PASSWORD=…`) ; il ne peut pas être le bout d'un mot (`monpassword=…`).
 * Un secret est compté UNE fois : un jeton JWT derrière `token=` n'est pas rendu deux fois (la forme la plus précise passe d'abord).
 *
 * CE QUI NE SORT PAS (les témoins de la recette). Une phrase qui parle du mot de passe sans `=` ni `:` (« le mot de passe se range dans le
 * coffre »), un nom de variable seul (`DB_PASSWORD`), une valeur déjà masquée (`***`, `********`, `***masqué***`, `<redacted>`,
 * `[REDACTED]`), une référence (`$DB_PASSWORD`, `${X}`, `%X%`, `{{ x }}`, `$(cat f)`, `process.env.X`, `this.x`), un chemin ou une expression
 * régulière (`secret=/run/secrets/db`, `const RE_SECRET = /mdp|password/i;`, relevé le 16/12/2026 : 3 des 9 trouvailles d'un affichage de
 * code du pilot), un appel de fonction
 * (`getpass()`), un nom de type ou de gabarit (`string`, `undefined`, `your-api-key`, `changeme`), une valeur de moins de 6 caractères
 * (8 pour un paramètre d'adresse), une adresse sans mot de passe ou au mot de passe de gabarit (`user:password@`).
 *
 * NON JUGÉ (dit) :
 *   · un secret sans forme reconnaissable : un mot de passe seul sur sa ligne, une valeur donnée en prose (« le mot de passe est
 *     Tr0ub4dor »), une valeur en camelCase (`dbPassword: …`), un secret en base64 sans préfixe connu, un secret coupé sur deux lignes ;
 *   · un secret réécrit par la commande (encodé, tronqué, scindé) ;
 *   · le sens de la valeur : un `token: 12345678` de pagination est signalé comme un secret, un mot de passe qui ressemble à un nom de
 *     type ou de variable (`password: string`, `password: motdepasse`) ne l'est pas ;
 *   · un mot de passe de moins de 6 caractères derrière un nom, ou une valeur de gabarit réelle (`user:password@` laissé tel quel).
 *
 * Le modèle des motifs vient de `masquerSecrets` (digit-ai-forge-agents, skill oeil-critique, `extraire.mjs`), qui MASQUE ; celle-ci
 * LOCALISE sans masquer, d'où les témoins de référence et de type que le masquage n'avait pas à juger.
 */

/** Les noms des formes, dans l'ordre de priorité : une zone déjà prise par une forme plus précise n'est pas rendue deux fois. */
export const FORMES = [
  "clé privée PEM",
  "adresse à identifiants",
  "paramètre d'adresse",
  "préfixe de clé connu",
  "jeton JWT",
  "couple nom-valeur",
];

const PEM_DEBUT = /-----BEGIN [A-Z ]*PRIVATE KEY-----/;
const PEM_FIN = /-----END [A-Z ]*PRIVATE KEY-----/;

/** Les valeurs qui ne sont pas un secret : masque, référence, appel, type ou mot de gabarit. */
const MASQUEE = /^(?:[*xX•.#_-]+|\*.*)$/;                                   // `***`, `xxxxxx`, `******masqué***`
const REFERENCE = /^(?:[$%{[(</]|(?:process\.env|os\.environ|self|this|args|opts|options|config|settings|secrets|ctx|env|req|cfg|vars|params)[.[])/i;
const APPEL = /^[A-Za-z_$][\w$.]*\(/;                                       // `getpass()`, `os.environ.get(`
const MOT_DE_GABARIT = /^(?:string|number|boolean|bool|null|none|nil|undefined|true|false|required|optional|hidden|secret|password|passwd|pass|pwd|mdp|token|value|valeur|input|bearer|basic|changeme|change-?me|redacted|masque|masqué|todo|example|exemple|motdepasse|your[-_].*)$/i;

/** Vrai quand la valeur est déjà neutre : rien à signaler. */
function valeurNeutre(valeur) {
  return MASQUEE.test(valeur) || REFERENCE.test(valeur) || APPEL.test(valeur) || MOT_DE_GABARIT.test(valeur);
}

const PARAMETRE = /[?&](?:code|sig|key|token|access_token|client_secret)=([^\s&"'<>]{8,})/gi;
const ADRESSE = /:\/\/[^\s:/@]+:([^\s@/]+)@/g;
const PREFIXES = /\b(?:sk-(?:ant-)?[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[abprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})/g;
const JWT = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g;
const COUPLE = /(?<![A-Za-z])(?:password|passwd|pwd|mot de passe|mdp|secret|client_secret|api[_-]?key|apikey|access[_-]?key|accountkey|token|jeton)\s*["']?\s*[:=]\s*["']?([^\s"',;<>]{6,})/gi;

/** Les règles par ordre de priorité : [forme, motif, groupe de la valeur à juger (ou 0 : le motif suffit)]. */
const REGLES = [
  [FORMES[1], ADRESSE, 1],
  [FORMES[2], PARAMETRE, 1],
  [FORMES[3], PREFIXES, 0],
  [FORMES[4], JWT, 0],
  [FORMES[5], COUPLE, 1],
];

/**
 * Les secrets que porte un texte : `[{ forme, ligne }]`, triés par ligne, jamais la valeur. Une entrée qui n'est pas du texte
 * (undefined, null, nombre, objet) est lue comme le texte de sa conversion, ou vide : la fonction ne lève jamais.
 */
export function secretsDansTexte(texte) {
  let s;
  try { s = typeof texte === "string" ? texte : (texte == null ? "" : String(texte)); } catch { s = ""; }
  const trouves = [];
  let dansPem = false;
  const lignes = s.split(/\r?\n/);
  for (let i = 0; i < lignes.length; i++) {
    const ligne = lignes[i];
    if (dansPem) { if (PEM_FIN.test(ligne)) dansPem = false; continue; }
    if (PEM_DEBUT.test(ligne)) {
      trouves.push({ forme: FORMES[0], ligne: i + 1 });
      dansPem = !PEM_FIN.test(ligne);                                         // en-tête et pied sur la même ligne : rien à sauter
      continue;
    }
    const prises = [];                                                       // zones [début, fin[ déjà rendues sur cette ligne
    for (const [forme, motif, groupe] of REGLES) {
      for (const m of ligne.matchAll(motif)) {
        const debut = m.index, fin = m.index + m[0].length;
        if (prises.some(([a, b]) => debut < b && fin > a)) continue;
        if (groupe && valeurNeutre(m[groupe])) continue;
        prises.push([debut, fin]);
        trouves.push({ forme, ligne: i + 1 });
      }
    }
  }
  return trouves.sort((a, b) => a.ligne - b.ligne);
}

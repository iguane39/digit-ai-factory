#!/usr/bin/env node
/**
 * lib-secrets-texte.test.mjs — la recette de `lib-secrets-texte.mjs` : ce que la bibliothèque trouve dans un texte, ce qu'elle laisse
 * passer, et le fait qu'elle ne rend jamais une valeur (D-297 (b), 16/12/2026).
 *
 * Sens rouge : une clé privée PEM, une adresse à identifiants, les paramètres `code=`, `sig=`, `key=`, `token=`, `client_secret=`, les couples
 * `password`, `pwd`, `mot de passe`, `secret`, `api_key`, `accountkey`, `token`, `jeton` suivis de `=` ou `:` et d'une valeur de 6 caractères
 * au moins, et les préfixes connus (`sk-`, `ghp_`, `github_pat_`, `xox?-`, `AKIA`, `AIza`, jeton JWT).
 * Sens vert (témoins) : une phrase qui parle du mot de passe, un nom de variable seul, une valeur déjà masquée, une référence de variable,
 * un appel de fonction, un nom de type, une adresse sans mot de passe, une valeur trop courte, un mot qui contient `sk-` sans le préfixe.
 * Les jetons de test sont ASSEMBLÉS À L'EXÉCUTION : aucun faux jeton en clair dans ce fichier (la protection de l'hébergeur le refuse à l'envoi).
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { secretsDansTexte, FORMES } from "./lib-secrets-texte.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const egal = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg} : attendu ${JSON.stringify(b)}, obtenu ${JSON.stringify(a)}`); };
const j = (...morceaux) => morceaux.join("");
const rep = (c, n) => c.repeat(n);

// Les valeurs de test, assemblées ici : jamais écrites d'un bloc dans ce fichier.
const V = {
  pwd: j("Tr0ub4dor", "&3xyz"),
  sk: j("sk", "-", rep("a1B2", 6)),
  skAnt: j("sk", "-ant-", rep("Z9y8", 6)),
  ghp: j("gh", "p_", rep("Ab1Cd2", 5)),
  ghs: j("gh", "s_", rep("Qw3Er4", 5)),
  pat: j("github", "_pat_", rep("Xy7Zw8", 5)),
  xox: j("xo", "xb-", rep("1234", 4), "abcd"),
  akia: j("AK", "IA", rep("ABCD", 4)),
  aiza: j("AI", "za", rep("Sy1_", 9)),
  jwt: j("ey", "Jhbgcioijiuzi1ni", ".", "eyJzdWIiOiIxMjM0NTY3", ".", "SflKxwRJSMeKKF2QT4fwpMeJf36"),
  cle: j("abcd", "1234", "efgh"),
  code: j("4/0Ab", "CdEf", "GhIjKl"),
};
const PEM = (n) => ["-----BEGIN " + "RSA PRIVATE KEY-----", ...Array.from({ length: n }, (_, i) => j("MIIEowIBAAKCAQEA", String(i), rep("x9Yz", 4))), "-----END " + "RSA PRIVATE KEY-----"].join("\n");

const trouve = (texte) => secretsDansTexte(texte);
const unique = (texte, forme, ligne) => {
  const r = trouve(texte);
  egal(r, [{ forme, ligne }], `texte ${JSON.stringify(texte).slice(0, 60)}`);
};
const aucun = (texte) => {
  const r = trouve(texte);
  if (r.length) throw new Error(`faux positif sur ${JSON.stringify(texte).slice(0, 80)} : ${JSON.stringify(r)}`);
};

// ---------------------------------------------------------------------------------------------------
// Les formes, une à une (sens rouge)
// ---------------------------------------------------------------------------------------------------
check("la liste des formes nomme les six formes", () => {
  egal([...FORMES].sort(), ["adresse à identifiants", "clé privée PEM", "couple nom-valeur", "jeton JWT", "paramètre d'adresse", "préfixe de clé connu"], "formes");
});

check("rouge — clé privée PEM : une seule trouvaille, à la ligne de l'en-tête, le corps n'est pas rejugé", () => {
  unique(`avant\n${PEM(6)}\naprès`, "clé privée PEM", 2);
});
check("rouge — clé privée PEM : un bloc sans fin (sortie coupée) est trouvé", () => {
  const sansFin = PEM(3).split("\n").slice(0, 3).join("\n");
  unique(sansFin, "clé privée PEM", 1);
});
check("rouge — clé privée PEM OPENSSH et EC", () => {
  unique("-----BEGIN " + "OPENSSH PRIVATE KEY-----\nabc\n-----END " + "OPENSSH PRIVATE KEY-----", "clé privée PEM", 1);
  unique("-----BEGIN " + "EC PRIVATE KEY-----\nabc\n-----END " + "EC PRIVATE KEY-----", "clé privée PEM", 1);
});
check("rouge — adresse à identifiants : `://utilisateur:mdp@`", () => {
  unique(`DATABASE_URL=postgres://app:${V.pwd}@db.interne:5432/prod`, "adresse à identifiants", 1);
  unique(`git clone https://jean:${V.cle}@depot.exemple/org/x.git`, "adresse à identifiants", 1);
});
check("rouge — paramètres d'adresse : code, sig, key, token, client_secret", () => {
  for (const p of ["code", "sig", "key", "token", "client_secret", "access_token"]) {
    unique(`GET https://api.exemple/v1/x?a=1&${p}=${V.cle}XYZ HTTP/1.1`, "paramètre d'adresse", 1);
  }
  unique(`https://exemple/cb?code=${V.code}`, "paramètre d'adresse", 1);
});
check("rouge — couples nom-valeur : password, pwd, mot de passe, secret, api_key, accountkey, token, jeton", () => {
  for (const nom of ["password", "pwd", "mot de passe", "secret", "api_key", "accountkey", "token", "jeton", "passwd", "mdp", "client_secret", "access_key"]) {
    unique(`${nom}=${V.pwd}`, "couple nom-valeur", 1);
    unique(`${nom.toUpperCase()}: ${V.pwd}`, "couple nom-valeur", 1);
  }
  unique(`mot de passe : ${V.pwd}`, "couple nom-valeur", 1);
});
check("rouge — couples : nom de variable préfixé (DB_PASSWORD=…), JSON entre guillemets, YAML", () => {
  unique(`DB_PASSWORD=${V.pwd}`, "couple nom-valeur", 1);
  unique(`{"password": "${V.pwd}"}`, "couple nom-valeur", 1);
  unique(`  api_key: '${V.pwd}'`, "couple nom-valeur", 1);
  unique(`$env:AZURE_STORAGE_KEY = "x"; $secret = '${V.pwd}'`, "couple nom-valeur", 1);
});
check("rouge — préfixes connus : sk-, sk-ant-, ghp_, ghs_, github_pat_, xox?-, AKIA, AIza", () => {
  for (const v of [V.sk, V.skAnt, V.ghp, V.ghs, V.pat, V.xox, V.akia, V.aiza]) unique(`la valeur est ${v} et voilà`, "préfixe de clé connu", 1);
});
check("rouge — jeton JWT", () => {
  unique(`Authorization: Bearer ${V.jwt}`, "jeton JWT", 1);
});

// ---------------------------------------------------------------------------------------------------
// Le numéro de ligne, la nature du résultat, le dédoublonnage
// ---------------------------------------------------------------------------------------------------
check("la ligne est celle du secret dans un texte de plusieurs lignes, fins de ligne CRLF comprises", () => {
  const texte = ["ok", "encore ok", `password=${V.pwd}`, "ok", `ghp: ${V.ghp}`].join("\r\n");
  egal(trouve(texte), [{ forme: "préfixe de clé connu", ligne: 5 }, { forme: "couple nom-valeur", ligne: 3 }].sort((a, b) => a.ligne - b.ligne), "lignes");
});
check("JAMAIS la valeur : le résultat ne porte que `forme` et `ligne`, et aucune valeur de test n'y figure", () => {
  const texte = [`password=${V.pwd}`, `x ${V.sk}`, `${V.jwt}`, `https://u:${V.cle}@h/`, PEM(2), `?token=${V.cle}`, `${V.ghp} ${V.akia}`].join("\n");
  const r = trouve(texte);
  if (r.length < 7) throw new Error(`trop peu de trouvailles : ${r.length}`);
  for (const t of r) egal(Object.keys(t).sort(), ["forme", "ligne"], "clés d'une trouvaille");
  const sortie = JSON.stringify(r);
  for (const [nom, v] of Object.entries(V)) if (sortie.includes(v)) throw new Error(`la valeur ${nom} est dans le résultat`);
  if (sortie.includes("MIIEow")) throw new Error("un fragment de clé PEM est dans le résultat");
});
check("un secret = une trouvaille : un jeton JWT derrière `token=` n'est compté qu'une fois", () => {
  const r = trouve(`token=${V.jwt}`);
  if (r.length !== 1) throw new Error(`${r.length} trouvailles : ${JSON.stringify(r)}`);
});
check("deux secrets sur une même ligne = deux trouvailles", () => {
  const r = trouve(`${V.ghp} puis ${V.akia}`);
  if (r.length !== 2 || r.some((t) => t.ligne !== 1)) throw new Error(JSON.stringify(r));
});
check("une entrée qui n'est pas du texte (undefined, null, nombre, objet) ne lève pas et ne trouve rien", () => {
  for (const x of [undefined, null, 42, {}, ""]) egal(trouve(x), [], `entrée ${String(x)}`);
});

// ---------------------------------------------------------------------------------------------------
// Les témoins : ce qui ne sort pas (sens vert)
// ---------------------------------------------------------------------------------------------------
const TEMOINS = [
  ["phrase sur le mot de passe", "le mot de passe se range dans le coffre"],
  ["phrase sur le mot de passe, forme longue", "Le mot de passe du compte se range dans le coffre de reprise, jamais dans un fichier."],
  ["nom de variable seul", "DB_PASSWORD"],
  ["nom de variable dans une phrase", "la variable DB_PASSWORD est lue au démarrage"],
  ["valeur masquée par des étoiles", "password=********"],
  ["valeur masquée ***", "password: ***"],
  ["valeur masquée par le masque de la factory", "password=***masqué***"],
  ["valeur masquée <redacted>", "password: <redacted>"],
  ["valeur masquée [REDACTED]", "token = [REDACTED]"],
  ["valeur masquée entre guillemets", 'secret: "********"'],
  ["référence de variable shell", "password=$DB_PASSWORD"],
  ["référence de variable à accolades", 'password: "${DB_PASSWORD}"'],
  ["référence de variable PowerShell", "$pwd = $env:DB_PASSWORD_LONG"],
  ["référence de variable Windows", "set secret=%MON_SECRET%"],
  ["référence de gabarit", "api_key: {{ secrets.api_key }}"],
  ["substitution de commande", "password=$(cat /run/secrets/pwd_file)"],
  ["expression régulière affectée à un nom de secret", "const RE_MOTCLE_SECRET = /mdp|motdepasse|secret|password/i;"],
  ["chemin d'un fichier de secret", "password=/run/secrets/db_password"],
  ["appel de fonction", "password = getpass()"],
  ["appel de fonction avec module", "token = os.environ.get('TOKEN')"],
  ["lecture de l'environnement Node", "const secret = process.env.API_SECRET;"],
  ["propriété d'objet", "password: this.motDePasse"],
  ["nom de type", "password: string"],
  ["nom de type, jeton", "token: undefined"],
  ["valeur booléenne", "secret: true"],
  ["mot de gabarit", "api_key: your-api-key-here"],
  ["valeur trop courte", "password=abc12"],
  ["valeur absente", "password="],
  ["adresse sans identifiants", "https://exemple.fr/chemin/page?x=1"],
  ["adresse avec utilisateur seul", "ssh://git@depot.exemple/org/x.git"],
  ["adresse avec mot de passe de gabarit", "postgres://utilisateur:password@localhost:5432/base"],
  ["adresse avec mot de passe masqué", "postgres://app:***@db:5432/base"],
  ["adresse avec port seulement", "http://localhost:8080/api"],
  ["adresse scp de git", "git@github.com:org/depot.git"],
  ["paramètre d'adresse trop court", "https://exemple.fr/cb?code=abc"],
  ["paramètre d'adresse masqué", "https://exemple.fr/cb?token=********"],
  ["paramètre qui contient key sans l'être", "https://exemple.fr/?monkey=abcdefghijkl"],
  ["mot qui finit par sk- (task-, risk-)", "task-assessment-framework-for-the-risk-register-2026"],
  ["prose avec un identifiant de tâche", "ask-the-user-about-the-thing-before-answering"],
  ["empreinte hexadécimale", "commit 36ac80727f1b9c0d4e5a6b7c8d9e0f1a2b3c4d5e"],
  ["compteur de jetons", "max_tokens=1024 tokens: 12"],
  ["texte ordinaire", "Résultat : 12 cas, 0 échec. Rien à signaler."],
  ["en-tête sans clé", "-----BEGIN CERTIFICATE-----\nabc\n-----END CERTIFICATE-----"],
];
for (const [nom, texte] of TEMOINS) check(`vert — témoin : ${nom}`, () => aucun(texte));

// ---------------------------------------------------------------------------------------------------
// La rapidité : sous 300 ms sur une sortie de 100 Ko (D-297 (b)), secrets compris
// ---------------------------------------------------------------------------------------------------
check("mesure — 100 Ko de sortie ordinaire, une seule ligne de 100 Ko, et 100 Ko avec des secrets : chacune sous 300 ms", () => {
  const ligne = "2026-12-16T10:00:00Z INFO service démarré en 123 ms (pid 4567) — rien à signaler ici, juste du texte courant\n";
  const ordinaire = rep(ligne, Math.ceil(100_000 / ligne.length));
  const unePremiere = rep("abcdefgh ", 11_200);
  const avecSecrets = rep(`${ligne}password=${V.pwd}\n`, Math.ceil(100_000 / (ligne.length + 30)));
  const mesures = {};
  for (const [nom, texte] of [["ordinaire", ordinaire], ["une ligne", unePremiere], ["avec secrets", avecSecrets]]) {
    const t0 = process.hrtime.bigint();
    const r = trouve(texte);
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    mesures[nom] = `${texte.length} car. en ${ms.toFixed(1)} ms, ${r.length} trouvaille(s)`;
    if (ms >= 300) throw new Error(`${nom} : ${ms.toFixed(1)} ms (limite 300) — ${JSON.stringify(mesures)}`);
  }
  console.log(`         mesuré ici : ${JSON.stringify(mesures)}`);
});

console.log(`\nlib-secrets-texte : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);

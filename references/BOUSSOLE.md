# Boussole de l'utilisateur — niveau, note sur 100 et état du projet

La boussole dit à chaque utilisateur de la Factory où il en est et quoi faire ensuite, sur tous ses projets et tous ses postes. Elle est née de l'étude `output/03-etudes/Digit-AI - Étude - Parcours d accueil des nouveaux utilisateurs - 20261121h.md` et de sa démarche `output/03-etudes/Digit-AI - Proposition - Lots du parcours d accueil - 20261121i.md`, construites sur le GO du porteur « Go L01 à L06 » du 21/11/2026. Le calcul vit dans `scripts/boussole.mjs` ; sa recette est `scripts/boussole.test.mjs`.

## 1. L'affichage de la boussole, une fois par session neuve

La boussole s'affiche une fois par session neuve, au premier tour après un démarrage ou un /clear, et seulement si son score, son niveau ou son reste à faire ont changé depuis la dernière fois (D-296 (b)). Seul le hook du premier message humain l'injecte ; la reprise, le compactage et les tours suivants ne la redisent pas.

Le mécanisme vient du mandat du 30/11/2026, « boussole au premier tour et astuces ». Au démarrage et après /clear, le hook `sessions` (`oracles/hook-sessions.mjs`, SessionStart synchrone) pose un marqueur `<session>.neuve` sous `~/.digit-ai/sessions/`. À la reprise et après un compactage, il pose `<session>.servie`, au pilot comme chez les produits. Le hook du premier message (`oracles/hook-lexique.mjs`) consomme le marqueur `.neuve` d'un message humain, calcule la boussole et choisit une astuce (section 8).

Le hook du premier message les injecte comme des lignes citées, à recopier en tête du dernier message de ce premier tour, chacune en paragraphe propre. **Le bloc est encadré d'un filet Markdown `---` avant et après** (TF-2984, demande du porteur du 01/12/2026) : chaque filet est entouré d'une ligne vide, car un `---` collé à la ligne qui le précède en ferait un titre (setext) ; la réponse commence après le filet de fin, sans que le bloc paraisse collé à elle. Le cadre est le même avec l'astuce et sans elle. Sans marqueur (produit sans le groupe SessionStart `sessions`, hook en panne), rien n'est servi. Le relevé d'ouverture (`oracles/hook-ouverture.mjs`) porte encore une section « Boussole de l'utilisateur », pour information, sans consigne de la recopier. Exemple :

```text
---

Boussole — vous : niveau 4 · 57/100. Ce projet : neuf, aucun run ouvert.

Services utiles pour aller plus loin : Audit forge-tests (forge-tests) · Sécurité du livrable (forge-websec).

Prochain jalon : premier run complet (nouveau produit) (+3).

Le saviez-vous ? Dites « lance un audit complet du projet » : forge-audit rend un état chiffré du produit et la liste de ses corrections.

---

<la réponse du tour>
```

Au niveau 5, la boussole tient en une ligne, sans mode d'emploi, dans le même cadre :

```text
---

Boussole — niveau 5 · 93/100 · reste : forge-data, forge-seo-geo.

---

<la réponse du tour>
```

**Séparée de la réponse, montrée au seul changement** (D-296 (a) et (b) du 16/12/2026). Le fait : du 24/11 au 15/12/2026, la même ligne « Boussole — niveau 5 · 97/100 · reste : un run de conseil » ouvrait de 6 à 11 réponses par lot, et dans une session le texte d'aide du hook, les commandes à jouer, est passé dans la réponse.

- **Le bloc** (la boussole et l'astuce) se rend entre deux filets `---`, une ligne vide de chaque côté, avant la réponse. La consigne injectée dit qu'il ne porte que les lignes citées : les lignes d'aide (commandes `--astuces off`, `--debutant`…) restent dans le contexte et ne se recopient pas (`contexteBoussole`).
- **Le changement** : la boussole n'est injectée que si son niveau, sa note ou son reste à faire (les jalons absents, par identifiant) diffère du dernier servi sur ce poste. Le dernier servi est `boussole_servie` (niveau, note, reste, date) dans `~/.digit-ai/progression.json` : il s'écrit sous le verrou avec ce qui est servi (`servirPremierTour`) et ne part jamais au dossier synchronisé, car il dit ce que CE poste a montré. Inchangée, le hook n'injecte rien et consomme le marqueur de session neuve comme avant. Si 2 sessions neuves s'ouvrent ensemble sur le même état, la seconde trouve le dernier servi écrit par la première.
- **Elle sort toujours** quand aucun dernier servi n'existe (poste neuf, progression écrite avant la règle), quand le verrou n'est pas obtenu (rien ne se relit ni ne se note), et quand la question du poste vierge est due (section 4).
- **L'astuce** ne sort qu'avec la boussole : une astuce choisie sans être montrée serait notée vue pour rien. Conséquence : « remets les astuces » ne montre une astuce qu'à la prochaine boussole qui sort.
- **Non jugé** : un changement du seul « Ce projet : … » (le projet ouvert) ne fait pas ressortir la boussole, la décision nomme le score, le niveau et le reste ; ce que le modèle fait de la consigne ne se juge pas, seule la ligne injectée se juge.

La règle se mesure par `node scripts/mesurer-boussole.mjs --depuis <AAAA-MM-JJ>`. Il compte, sur les transcriptions des profils du poste, les sessions où la boussole sort hors du seul premier tour, et les astuces servies (section 7).

Ce que la boussole dit dépend du niveau seul, jamais de la situation du projet : le 22/11/2026, un utilisateur au niveau 5 et à 87/100 recevait encore « Dites par exemple : … » dans un produit existant (synthèse `output/04-plans/Digit-AI - Synthese Conseil - Textes de la boussole selon le niveau - 20261122a.md`, GO « A1 » du porteur).

Les phrases d'intention sont lues dans le tableau de routage de `references/ACCUEIL.md`, et les services dans `catalogues/catalogue.jsonl` (prouvés seulement, dans les forges que l'utilisateur n'a pas encore mobilisées) : rien n'est recopié dans le code.

## 2. Les deux dimensions

La boussole sépare ce qui suit l'utilisateur de ce qui appartient au projet ouvert.

- **Le niveau de l'utilisateur** se calcule sur les journaux de run (`forge/ledger.jsonl`) de tous les projets instrumentés de la racine du poste, plus le projet ouvert. Les copies d'un même projet (début de journal identique) comptent une fois.
- **L'état du projet** dit seulement le projet ouvert : neuf, existant, run en cours, ou le pilot.

## 3. Niveaux et note

Le tableau se lit du niveau 1 au niveau 5 : le niveau suivant s'atteint par le jalon de la dernière colonne, et chaque passage exige les précédents.

| Niveau | Nom | Ce que la boussole ajoute | Passage au suivant |
|---|---|---|---|
| 1 | Découverte | 3 phrases d'intention, le prochain jalon avec ce qu'il apporte | J-01 premier livrable vert |
| 2 | Premiers résultats | lire les blocs 0 et 3, trouver ses livrables, 3 phrases d'intention | J-02 première décision tranchée |
| 3 | Décideur | trancher une décision par sa lettre | J-03 premier run clos |
| 4 | Praticien | 5 services utiles | J-04 premier lot de retours, ou J-08 second run ouvert |
| 5 | Autonome | une seule ligne : la note et les jalons restants | — |

**Le prochain jalon** se choisit par pertinence (`prochainJalon`). Jusqu'au niveau 3, c'est l'ordre de la liste : les gestes de base d'abord. À partir du niveau 4 : d'abord un jalon que le projet ouvert peut prouver (une étape en cours de run, un run de version ou un audit dans un produit existant, un run complet dans un projet neuf, un conseil au pilot), puis une forge jamais mobilisée, les gestes de débutant en dernier.

**J-07 se prouve aussi par l'historique** (`skillDansHistorique`) : un appel du skill dans une transcription de session du poste (`~/.claude/projects`, `FORGE_TRANSCRIPTS_DIR` sous recette). La lecture va du plus ancien au plus récent, s'arrête au premier appel, ne dépasse pas 400 ms par ouverture et reprend après le dernier fichier lu (`historique_lu_le` dans la progression). Seule une date est gardée.

La **note** vaut le nombre de jalons prouvés sur 30, ramené sur 100 et arrondi ; chaque jalon vaut donc environ 3 points. Les 30 jalons : 8 gestes (J-01 à J-08), 5 étapes closes (J-09 conception à J-13 mise en production), 4 types de run (J-14 complet, J-15 version, J-16 mandat, J-17 conseil), 13 forges mobilisées (J-18 à J-30). La liste fait foi dans `JALONS` de `scripts/boussole.mjs`.

## 4. Niveau annoncé, question unique, contradiction

Trois règles tiennent la boussole honnête quand les traces manquent.

- **Annoncé** : l'utilisateur peut dire son niveau ; la session joue `node <pilot>/scripts/boussole.mjs --annoncer <1-5>`. Le niveau affiché porte « annoncé » ; la note ne compte que des jalons prouvés.
- **Contredit** : une décision ouverte tranchée sans sa lettre (hook du lexique, TF-1958) fait redescendre un niveau annoncé d'un cran ; l'annonce disparaît quand elle rejoint le prouvé.
- **Poste vierge** : sans aucune trace, aucune progression ni dossier synchronisé, la boussole demande une seule fois « Avez-vous déjà utilisé la Factory ailleurs ? » ; la réponse se joue par `--debutant`, `--annoncer <n>` ou `--recuperer`. La question est servie avec la boussole par le hook du premier message d'une session neuve, et sa date s'écrit à ce moment seulement (TF-2944) : le relevé d'ouverture ne la pose ni ne la note, une session fermée avant son premier message ne la consomme pas.

## 5. Progression et dossier synchronisé

La progression de l'utilisateur vit hors de tout dépôt, dans `~/.digit-ai/progression.json` (`FORGE_UTILISATEUR_DIR` le remplace sous recette) : niveau, note, jalons datés avec la nature de leur preuve, **aucun nom de projet ni chemin**. Quand l'utilisateur nomme un dossier synchronisé (Google Drive, OneDrive, Dropbox), la session joue `--declarer-canal "<dossier>"` ; à chaque calcul, la boussole lit `<dossier>/digit-ai-progression.json`, fait l'union des jalons (la date la plus ancienne gagne, aucun jalon ne se perd) et réécrit les deux copies. C'est le modèle du canal de reprise R-64, sans aucune API de service tiers : le dossier est synchronisé par le client du service.

## 6. Ce qui s'y raccorde

Chaque lot du 21/11/2026 se câble sur un fichier existant ; le tableau se lit par lot.

| Lot | Câblage |
|---|---|
| L-01 Boussole sur tous les projets | `scripts/boussole.mjs`, section du relevé dans `oracles/hook-ouverture.mjs` |
| L-02 Niveau annoncé et contenus | `--annoncer`, `--debutant`, `--contredire` ; skill `ou-en-suis-je` de forge-agents ; formule « où en suis-je ? » au lexique de `oracles/hook-lexique.mjs` |
| L-03 Traces normalisées | `gabarits/ledger.py` : `--type_run` à `run_open` et `--etape_norme` à `etape_close`, refusés hors liste, avertis absents ; lecture normalisée des journaux passés dans `scripts/boussole.mjs` |
| L-04 Progression synchronisée | `--declarer-canal`, `--recuperer` ; union des jalons à chaque calcul |
| L-05 Friction de premier tour | `estPremierTour` et `consignePremierTour` de `oracles/hook-lexique.mjs` : au premier message humain d'une session, la consigne de préjuger la réponse avant de l'afficher |
| L-06 Préférences par utilisateur | `fichierPreferences` de `scripts/boussole.mjs` : `~/.digit-ai/PREFERENCES-UTILISATEUR.md`, quand il existe, remplace `references/PREFERENCES-PORTEUR.md` dans le relevé |
| Boussole au premier tour (mandat du 30/11/2026) | marqueur de session neuve : `oracles/lib-marqueurs-session.mjs`, posé par `oracles/hook-sessions.mjs` ; prédicat `boussoleDue` et ligne `contexteBoussole` de `oracles/hook-lexique.mjs` ; `servirPremierTour`, `signatureBoussole` (D-296 (b), le dernier servi) et `REGLE_BOUSSOLE` de `scripts/boussole.mjs` ; mesure : `scripts/mesurer-boussole.mjs` |
| Astuce « Le saviez-vous ? » (D-249 (a)) | référentiel `catalogues/astuces.jsonl`, juge `oracles/oracle-astuces.mjs` ; sélection `astucesEligibles`, verrou `ecrireProgression`, coupure `--astuces off\|on` de `scripts/boussole.mjs` |

## 7. Suivi des bénéfices

La première revue est fixée au 2027-01-15 dans la démarche par lots : sessions de produit au premier tour refusé (départ : 50 sur 76 du 22/10 au 21/11/2026), ouvertures de run qui déclarent leur type (départ : 8 sur 29), sessions dont le relevé porte la boussole, postes qui lisent un fichier de progression.

Le mandat du 30/11/2026 ajoute trois agrégats sans nom ni contenu, revus le même 2027-01-15. Ils se relèvent par `node scripts/mesurer-boussole.mjs --depuis <date>`, sur les transcriptions de session des profils du poste :

- sessions où la boussole sort hors du premier tour, rang calculé sur la transcription entière : départ 10 sur 128 sessions, dont 47 portaient la boussole. Parmi les 10, elle apparaît 7 fois après le premier tour et sort 5 fois plus d'une fois, 2 sessions cumulant les deux. Mesure du 30/11/2026 à 16:12, sur les sessions modifiées depuis le 22/11/2026 ;
- astuces servies et astuces distinctes : départ 0 et 0 ;
- coupures demandées (« plus d'astuces ») : départ 0.

## 8. L'astuce « Le saviez-vous ? »

Une astuce suit la boussole, une fois au plus par session neuve et jamais en cours de session (décision D-249, réponse « a » du 30/11/2026) ; elle ne sort qu'avec la boussole, donc seulement quand celle-ci a changé (D-296 (b), section 1). Elle prend place dans le bloc de la boussole, avant le filet `---` de fin (section 1, TF-2984) ; sans astuce, le même filet clôt la boussole. Elle propose un geste, une fonctionnalité ou un comportement de la Factory, de ses forges ou de Claude Code. Le choix suit l'usage de l'utilisateur, tel que la boussole le mesure.

- **La donnée** : `catalogues/astuces.jsonl`, une astuce par ligne, éditable, datée et sourcée. Ses champs : `id`, `texte` (45 mots au plus, nommant le geste : plafond relevé de 30 à 45 par D-261 (a) du 01/12/2026), `domaine`, `niveaux` (1 à 5), `signal`, `preuve`, `source`, `verifie_le`, et `apport` pour les domaines `factory` et forge (le livrable, le contrôle ou la trace que la Factory ajoute, repris mot pour mot par le texte après le geste : règle AS9 du juge). Le domaine vaut `claude`, `factory` ou le nom d'une forge. La preuve est typée : `chemin` d'un fichier du pilot ou d'une forge, `skill` installé, ou `documentation` lue à l'écriture, avec la version de `claude --version`. Son juge : `node oracles/oracle-astuces.mjs catalogues/astuces.jsonl`.
- **Les signaux** : `jalon_absent:<J-NN>`, prioritaire, et `toujours`, le repli. Les forges jamais mobilisées et les types de run jamais joués sont déjà des jalons ; rien d'autre ne se lit.
- **La sélection** : sont éligibles les astuces au signal vrai, au niveau couvert, jamais vues et vérifiées depuis 90 jours au plus. Les `jalon_absent` passent avant les `toujours`. Dans chaque classe, le plancher le plus haut passe devant (le plus petit des `niveaux`), puis l'ordre du fichier. En servant, seule une preuve `chemin` ou `skill` se vérifie, par existence locale. Rien d'éligible : aucune ligne.
- **La graduation** (demande du porteur du 01/12/2026) : une astuce `toujours` qui couvre le niveau 5 commence au niveau 4 au plus tôt (règle AS8 du juge). Au niveau 5, à 97/100, la boussole servait « où en suis-je ? », /clear puis /compact : les dix astuces `toujours` couvraient les cinq niveaux. Les gestes de débutant s'arrêtent désormais au niveau 2, 3 ou 4 ; 13 astuces d'expert les remplacent aux niveaux 4 et 5 (contre-expertise, la-boucle, write-an-oracle, /rewind, /branch, /code-review ultra, ultracode…).
- **La mémoire** : `astuces_vues` (identifiant, date de la première vue) dans `~/.digit-ai/progression.json`, unies par identifiant d'une copie à l'autre. Une astuce est notée vue dès que le hook la choisit, avant de l'émettre : un arrêt du hook entre les deux la perd, perte acceptée.
- **Le verrou** : toute écriture de la progression prend `progression.json.lock`, attendu 1 s au plus, puis relit, fusionne, écrit un temporaire et le renomme. Un verrou dont le processus n'existe plus se reprend ; un écrivain vivant n'est jamais évincé. Verrou non obtenu : la boussole sort seule, et le hook le dit sur sa sortie d'erreur (« verrou occupé »).
- **La coupure** : « plus d'astuces » se joue par `node scripts/boussole.mjs --astuces off`, « remets les astuces » par `--astuces on`.
- **Ce qui n'entre jamais** : une astuce composée en séance par le modèle, une commande du catalogue exécutée, une donnée d'usage individuelle ou un nom de produit dans un dépôt.

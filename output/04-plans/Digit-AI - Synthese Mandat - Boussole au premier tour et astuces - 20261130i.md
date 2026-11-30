---
destinataire: humain
---

# Synthèse Mandat — boussole au premier tour et astuces (30/11/2026)

## 0. Synthèse d'ouverture

La boussole ne s'affiche plus qu'une fois, au premier message d'une session neuve, et une astuce « Le saviez-vous ? » la suit, choisie d'après les jalons qui vous manquent. Les deux preuves à l'écran tiennent sur l'état final : au pilot et chez un produit de fixture, la première réponse porte une ligne de boussole puis une ligne d'astuce, et la reprise de la même session n'en porte aucune. Les trois premiers enregistrements sont déjà publiés, par les envois d'autres sessions sur la branche commune ; le dernier, qui ne touche qu'une recette, attend avec cette synthèse, prêt à pousser. Rien ne vous attend ; 4 projets du poste recevront le changement quand chacun lancera la recopie de son héritage.

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 30/11/2026, de 16:00 à 21:31, heure de Paris relevée par `date`. Agent `constructeur` en Claude Opus 5.5, effort max, lancé par la session pilote pour complexité manifeste ; départ `cfa92f94`, commits locaux seulement.

Intention : que la boussole n'interrompe plus que le premier tour d'une session neuve, et qu'une astuce courte, tirée de votre usage, vous fasse découvrir un geste de la Factory, de ses forges ou de Claude Code.

Test rétro : une session neuve ouverte puis reprise montre la boussole et une astuce une seule fois, au premier tour ; la reprise n'en montre aucune. Les deux preuves à l'écran, rejouées sur le dernier état du code, le constatent.

## 2. Verdict en une ligne

Preuve à l'écran tenue au pilot et au produit de fixture sur `798fc8dc`, dont le code est celui de l'état final : 1 ligne de boussole et 1 ligne d'astuce au premier tour, 0 à la reprise. Recette entière jouée sur `798fc8dc` : 309 recettes vertes sur 313. La recette du lexique, rouge hors de la racine du parc, est corrigée par `8d2d1e92` et rejouée verte dans le même arbre ; les 3 autres défauts, d'état du parc, sont sans lien avec le mandat.

## 3. Décisions attendues

Aucune décision ne vous revient.

Les bloquants qui retiennent la suite :
- l'inscription du juge au registre de `quality-oracles` : la session pilote, qui écrit `digit-ai-forge-agents`, la lève en versant l'entrée prête (A-2) ; sans elle, la barrière de ce registre signale un juge du pilot non inscrit ;
- l'ajout du juge à l'état du parc de la recette entière : la session qui travaille encore sur la liste de cette recette le lève en y ajoutant une entrée (A-3) ; sans lui, le catalogue réel n'est jugé que par la recette de la boussole ;
- la recopie de l'héritage chez 4 projets du poste : chaque produit la lève en la lançant depuis sa propre session (A-4) ; sans elle, ces projets n'affichent ni boussole ni astuce.

- D-231 : confier à Codex et Antigravity le code borné de Produit-79, posée le 21/11 à 17:36, inchangée.
- D-246 : jetons de pages HTML du dépôt marketing sur la charte du socle, posée le 26/11 à 15:09, inchangée.
- D-255 : rejouer l'essai du conseiller sur un banc de tâches réelles, posée le 30/11 à 18:22, inchangée.
- D-256 : une clé « accès des agents » dans la surface implicite, posée le 30/11 à 18:23, inchangée.

## 4. Traité

- **La mesure avant le code.** Sur 128 sessions des deux profils du poste modifiées depuis le 22/11/2026, 47 portaient la boussole, et 10 la montraient hors du seul premier tour. Dans 7, elle apparaissait après lui ; dans 5, elle sortait plus d'une fois ; 2 cumulaient les deux. Le rang se calcule sur la transcription entière, par un script vérifié d'abord sur une transcription annotée à la main.
- **La boussole au premier tour.** Le hook des sessions pose un marqueur de session neuve au démarrage et après /clear, au pilot comme chez les produits ; la reprise et le compactage posent un marqueur déjà servi. Le hook du premier message prend ce marqueur sur un message humain seulement, par la création exclusive d'un jeton, et injecte la boussole par une ligne séparée de la consigne de préjuger. Le relevé d'ouverture garde la boussole pour information, sans consigne de la recopier.
- **L'astuce.** Le référentiel `catalogues/astuces.jsonl` porte 27 astuces : 17 liées à un jalon absent, qui couvrent les 4 familles de jalons, et 10 toujours éligibles, qui couvrent les 5 niveaux. Le choix se fait sous un verrou de la progression, qui relit, note l'astuce vue, puis écrit ; « plus d'astuces » les coupe.
- **Le juge du référentiel.** `oracles/oracle-astuces.mjs`, né du squelette du skill `write-an-oracle`, juge 7 règles ; sa recette passe 18 cas, dont une rouge par règle et le même défaut rangé sous une autre catégorie.
- **Les recettes.** Les 16 recettes du mandat ont été jouées rouges avant le code, puis vertes : boussole 54 contrôles, lexique 106 en interne et 41 au point d'entrée, sessions 31, relevé d'ouverture 112, lanceur des produits 66.
- **3 défauts trouvés après le premier enregistrement, corrigés chacun par un cas de recette rouge devenu vert.** Le premier tour faisait taire la question d'accueil d'un poste vierge. Deux appels simultanés servaient parfois 2 boussoles : sur 30 manches de 2 processus, le renommage seul en laisse 11 prendre 2 fois, le jeton exclusif aucune. Au niveau 1, l'apport du prochain jalon contenait « conforme », qui faisait refuser la première réponse courte.
- **Le préjugement.** Une première réponse type, boussole et astuce en tête, passe le hook de fin de tour en réponse courte comme en restitution complète, et à chacun des 5 niveaux, exit 0.
- **La preuve au pilot.** Sur un arbre lié de `798fc8dc`, une session `claude -p` sur l'abonnement (`apiKeySource` à `none`) a servi l'astuce du run de conseil. C'est le seul jalon absent du calcul complet, 11 projets du poste compris. Le dernier message du premier tour porte 1 ligne de boussole puis 1 ligne d'astuce, préjugé exit 0 ; la reprise n'en porte aucune.
- **La preuve au produit de fixture.** Même résultat par le relais d'un produit dont le réglage du gabarit est réduit aux hooks des sessions, du lexique et de la restitution.
- **La transition.** Un produit de fixture au réglage incomplet et à l'ancien relais reçoit le groupe, le nom et son marqueur après la recopie de l'héritage puis l'ouverture. Sur le poste, 4 des 11 projets instrumentés n'ont encore ni le groupe ni le nom.
- **L'enregistrement.** Commits locaux `42a8c494`, `8d7f89ba`, `798fc8dc` et `8d2d1e92`, puis celui de cette synthèse. Les trois premiers sont publiés par les envois d'autres sessions sur la branche commune ; les deux derniers ne le sont pas.

Relecture d'intention : sans objet, motif : la relecture de ce livrable revient à la session qui reçoit le rapport de l'agent.

## 5. Non traité

- **L'inscription du juge au registre de `quality-oracles`** — motif : garde_fou, ce registre vit dans `digit-ai-forge-agents`, que le contrat d'agent interdit d'écrire ; l'entrée est prête dans le dossier temporaire de l'agent.
- **L'ajout du juge à l'état du parc de la recette entière** — motif : garde_fou, `oracles/self-tests.mjs` porte le travail non enregistré d'une autre session.
- **La recopie de l'héritage chez les 4 projets incomplets** — motif : garde_fou, seul le produit lance sa propre recopie.
- **Le /clear et le compactage d'une session réelle à l'écran** — motif : non mesurés, `claude -p` ne les joue pas ; les recettes les simulent, et le compactage figure 84 fois dans les transcriptions du poste, /clear jamais.

## 6. Écarts à la lettre

- Le mandat demandait de jouer `node bootstrap.mjs --pull` ; l'agent ne l'a pas joué, parce que ce geste met à jour les forges et installe les skills, hors du seul dépôt qu'il écrit. La fraîcheur du pilot est prouvée autrement : `git fetch` rend 0, le retard sur la branche distante vaut 0.
- Le mandat disait « poussé » ; l'agent livre « prêt à pousser », comme sa consigne le prévoit.
- Le mandat voulait une prise par renommage atomique ; sous Windows, deux renommages du même marqueur réussissent parfois tous les deux. La prise se fait donc par la création exclusive d'un jeton, puis le renommage.
- La consigne de préjuger ne parle plus de la boussole : les 3 textes qui disent la même règle sont le relevé d'ouverture, la ligne du hook du premier message et la section 1 de `references/BOUSSOLE.md`.
- La source `fork`, documentée par Claude Code et absente du mandat, pose un marqueur déjà servi, comme une reprise.
- La preuve au pilot s'est jouée sur un arbre lié posé sous la racine du parc, pour que le calcul compte les projets du poste ; celle du produit, sur un arbre lié sous `C:\tmp`.
- La recette entière n'a pas été rejouée après `8d2d1e92`, qui ne change qu'un fichier de recette : ce fichier a été rejoué vert seul, dans le même arbre lié.

## 7. Risques

- **Le code du pilot agit dès son écriture.** Les sessions vivantes du pilot ont joué le hook modifié avant l'enregistrement : un marqueur est apparu à 16:39 dans le vrai dossier de l'utilisateur. Signal : un fichier sous `~/.digit-ai/sessions/`. Parade : le marqueur ne sert qu'une boussole, et il se purge à 7 jours.
- **Une astuce peut se perdre.** Elle est notée vue avant d'être servie : un arrêt du hook entre les deux la perd, perte acceptée par le mandat. Signal : une astuce vue jamais affichée. Parade : la mesure de suivi compte les astuces servies.

## 8. Prochaines actions

Ordre : d'abord la publication, parce que la recette du lexique reste rouge hors de la racine du parc tant que son correctif n'est pas publié ; ensuite les deux inscriptions du juge, puis la recopie chez les produits.

| Sélecteur | Action | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|
| A-1 | Publier le dernier enregistrement et cette synthèse après relecture du rapport | neuve | auto_ia | hors_mandat : le contrat d'agent interdit le push | `git log --oneline @{u}..HEAD`, puis `git push` | si rien n'est fait : la recette du lexique reste rouge dans un arbre lié hors de la racine du parc |
| A-2 | Inscrire `oracle-astuces` au registre de `quality-oracles` | neuve | auto_ia | garde_fou : le contrat d'agent n'écrit que le pilot, et le registre vit dans `digit-ai-forge-agents` | entrée prête dans le dossier temporaire de l'agent | si rien n'est fait : la barrière du registre de `quality-oracles` signale un juge du pilot non inscrit |
| A-3 | Ajouter `oracle-astuces` à l'état du parc de la recette entière | neuve | auto_ia | garde_fou : `oracles/self-tests.mjs` porte le travail non enregistré d'une autre session | `oracles/self-tests.mjs`, liste `ETAT_DU_PARC` | si rien n'est fait : le catalogue réel n'est jugé que par la recette de la boussole |
| A-4 | Lancer la recopie de l'héritage chez chacun des 4 projets incomplets, depuis leur session | neuve | auto_ia | garde_fou : seul le produit lance sa propre recopie | `node <pilot>/scripts/recopier-heritage.mjs .` depuis la racine du produit | si rien n'est fait : ces 4 projets n'affichent ni boussole ni astuce |

Réponse recommandée : A1, A2, A3, A4

## 9. Traces

- Prompt du mandat : `output/04-plans/Digit-AI - Prompt - Mandat boussole au premier tour et astuces - 20261130d.md` (commit `cfa92f94`).
- Commits du code : `42a8c494` (17 chemins), `8d7f89ba` et `798fc8dc` (correctifs), `8d2d1e92` (recette) ; doctrine : `references/BOUSSOLE.md`, sections 1, 7 et 8.
- Mesure : `scripts/mesurer-boussole.mjs` ; référentiel : `catalogues/astuces.jsonl` ; juge : `oracles/oracle-astuces.mjs`.
- Marqueur : `oracles/lib-marqueurs-session.mjs` ; hooks : `oracles/hook-sessions.mjs`, `oracles/hook-lexique.mjs`.
- Décision : D-249 (a), consignée au registre le 30/11/2026.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Boussole au premier tour et astuces - 20261130i.md`.

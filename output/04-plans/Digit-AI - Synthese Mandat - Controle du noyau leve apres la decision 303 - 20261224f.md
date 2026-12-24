## Guide — Retirer 2 skills de page de votre compte claude.ai

Source officielle : `https://support.claude.com/fr/articles/12512180-getting-started-with-skills-on-claude-ai`, section « Supprimer les compétences personnalisées », lue le 24/12/2026. Les libellés sont vérifiés par recherche exacte dans le texte brut (`curl`, HTTP 200), le 24/12/2026.

1. Ouvrir la liste de vos compétences.
   - Dans le navigateur, ouvrir `https://claude.ai/customize/skills/yours`.
   - Résultat attendu : la liste s'affiche, avec `digit-ai-page-html` et `digit-ai-fiches-html`.
2. Supprimer `digit-ai-page-html`.
   - Cliquer sur la compétence pour afficher ses détails.
   - La désactiver par le bouton bascule, en haut à droite.
   - Cliquer sur le bouton « ... », à côté du bouton bascule, puis sur « Supprimer ».
   - Cliquer sur « Supprimer » dans l'invite de confirmation.
   - Résultat attendu : la compétence a quitté la liste.
3. Supprimer `digit-ai-fiches-html`.
   - Cliquer sur la compétence pour afficher ses détails.
   - La désactiver par le bouton bascule, en haut à droite.
   - Cliquer sur le bouton « ... », à côté du bouton bascule, puis sur « Supprimer ».
   - Cliquer sur « Supprimer » dans l'invite de confirmation.
   - Résultat attendu : la compétence a quitté la liste.
4. Vérifier sur le poste, 10 minutes plus tard.
   - Dans un terminal, lancer `claude plugin list`.
   - Résultat attendu : ni `digit-ai-page-html@synced` ni `digit-ai-fiches-html@synced` n'y figurent.

Retour arrière : la page d'aide dit qu'une compétence supprimée se rajoute en renvoyant son fichier. Les versions à jour vivent dans `digit-ai-forge-agents`.

## 0. Synthèse d'ouverture

Rien ne change pour vous depuis la restitution de 12:08 : il vous reste le geste du guide ci-dessus, et le choix des actions A-2 à A-4.

Une autre session du pilot m'a signalé un rouge que mon enregistrement de la décision 303 avait laissé. Le contrôle du noyau refusait la branche principale depuis 10:48 : il prenait le journal d'oracles de mon référentiel neuf pour un référentiel orphelin. Il est levé depuis 12:30, avant la recette entière de cette session.

C'est la 3e fois en 2 jours qu'une autre session trouve un rouge derrière un de mes enregistrements. J'ai rejoué 4 contrôles voisins : tous verts.

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 24/12/2026, de 12:23 à 12:41, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, sans agent.

Demande : aucune de votre part depuis « 326a, 324c, 325b, 323a, 303a, 304a ». Le tour répond au message d'une autre session du pilot, dans ses mots : « le contrôle du noyau est rouge sur main depuis votre enregistrement a8f18fe2 ».

Usage (relayé) : la session du diagnostic veut une branche principale verte avant de la fusionner dans sa recette entière ; vous gardez un pilot dont le contrôle du noyau passe.

## 2. Verdict en une ligne

Contrôle du noyau à exit 0 sur le pilot, contre exit 1 ; sa recette à 20/20 ; 2 enregistrements envoyés, `3fb9f2c1` et `6d62e865` ; 4 contrôles voisins rejoués à PASS ; la recette entière du pilot n'est pas rejouée par cette session.

## 3. Décisions attendues de l'humain

Rien n'attend de décision ; les 4 bloquants qui retiennent la suite :

- La suppression de 2 skills dans votre compte attend votre geste ; d'ici là, ils restent chargés hors de ce poste.
- Les décisions 324 et 325 sont en cours dans la session du diagnostic, qui réunit ses lots avant sa recette entière.
- La décision 323 est prise par la session du Trio, qui la joue après sa revue en cours.
- La vague B attend la fusion des 2 lots de la session du diagnostic, qui reprennent 3 de ses fichiers.

## 4. Traité — avec sa preuve

Le tour a rejoué le rouge signalé, en a mesuré la cause, l'a levée avec ses cas de recette, puis a cherché d'autres rouges derrière mes enregistrements du jour.

- **Rouge rejoué avant d'y toucher.** `node oracles/oracle-claude-md.mjs` rendait exit 1, règle N3 (chaque fichier du dossier des références est cité par le noyau ou par un document qu'il cite). Le fichier accusé est le journal que les oracles de qualité posent à côté d'un livrable jugé.
  - preuve : rejeu à 12:24, exit 1 ; dans le dossier des références, 80 fichiers de journal de documents en Markdown sont suivis, et 2 de référentiel JSON, les miens.
- **Cause : une exemption trop étroite.** La règle exemptait le journal d'un document en Markdown, jugé par sa source. Aucun référentiel JSON n'avait encore été jugé puis enregistré avec son journal. J'avais joué ce contrôle avant que le journal existe.
  - preuve : lecture de la règle dans `oracles/oracle-claude-md.mjs` ; mon rejeu de 10:45 rendait exit 0, et le journal est né 22 secondes plus tard.
- **Exemption étendue au journal d'un référentiel JSON.** Le journal se juge par sa source et ne la blanchit pas : un référentiel non cité reste orphelin, compté 1 fois.
  - preuve : recette du contrôle, 2 cas neufs vus en échec avant le changement, 20/20 après ; le contrôle rend exit 0 sur le pilot ; enregistrement `3fb9f2c1`, parti à 12:30.
- **Session d'origine prévenue avant sa fusion.** Elle sait que la branche principale passe, et quels fichiers de ce matin sa réunion rencontrera.
  - preuve : message à cette session à 12:31 ; elle prévoyait sa recette entière vers 12:45.
- **4 contrôles voisins rejoués, sans autre rouge.** Fraîcheur des documents, empreintes, hooks de la factory et liens des sorties passent. Le contrôle d'enclenchement ne juge rien sans le registre d'un run : il n'est pas compté.
  - preuve : `oracle-fraicheur-doc` PASS, `oracle-empreintes` PASS, `gabarits/hooks-factory.test.mjs` à 77/77, `oracle-liens-output` PASS, de 12:31 à 12:32.
- **Registre et mémoire à jour.** Le sujet de la décision 303 dit ce rouge et sa levée. Ma mémoire dit de rejouer les contrôles sur l'état final de l'arbre, journaux d'oracles compris.
  - preuve : `node todo/oracle-todo.mjs` PASS ; enregistrement `6d62e865`, parti à 12:37 ; `git rev-list --left-right --count HEAD...origin/main` rend `0 0`.
- **Capture enregistrée avant toute écriture, et entièrement déduite.** La demande vient d'une autre session : aucune pièce ne cite vos mots.
  - preuve : capture C-fef9d922-5, à 12:24, ordre « à l'heure ».

Mesuré sur : `oracles/oracle-claude-md.mjs`, sa recette et 4 contrôles voisins, relus à 12:39, périmètre 20 cas, 82 fichiers de journal et 4 contrôles.

## 5. Non traité — avec son motif

- **La recette entière du pilot** — motif : hors_perimetre, la session du diagnostic la joue sur sa branche réunie ; je n'en lance pas une seconde sur le même poste.
- **La suppression des 2 skills dans votre compte** — motif : dependance_externe, le client refuse ce retrait ; action A-1 et guide en tête.
- **Les décisions 324, 325 et 323** — motif : dependance_externe, elles sont exécutées par les 2 sessions qui les avaient posées.
- **La vague B** — motif : dependance_externe, elle part après la fusion de 2 lots d'une autre session ; action A-5.
- **Les 3 barrières des constats du matin** — motif : hors_perimetre, elles attendent votre choix ; actions A-2 à A-4.

## 6. Écarts à la lettre

- Aucun message de vous n'ouvre ce tour : j'ai agi sur le signalement d'une autre session, pour un rouge que j'avais posé.
- J'ai changé une règle du contrôle du noyau plutôt que de retirer mon fichier : les journaux des documents en Markdown sont déjà suivis de la même façon, et un retrait de fichier est un geste qui vous revient.

## 7. Risques

- **Un journal dont la source a disparu n'est plus signalé.** Il tombe sur le dossier des références, qui garderait un fichier mort.
  - signal : un fichier de journal sans son référentiel à côté.
  - parade : même tolérance que pour les 80 journaux de documents ; le référentiel, lui, reste jugé.
- **Un autre rouge peut rester derrière mes enregistrements du jour.** Il tombe sur la session qui jouera la recette entière.
  - signal : un rouge neuf à la recette entière de la session du diagnostic.
  - parade : elle me l'écrira, comme pour celui-ci ; les 4 contrôles voisins passent.

## 8. Prochaines actions

Ordre : A-1 d'abord, parce que les copies restent chargées ailleurs ; A-2 ensuite, parce que le défaut abîme du code en silence ; A-3 et A-4 après ; A-5 part seule à la fusion.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Supprimer `digit-ai-page-html` et `digit-ai-fiches-html` des compétences de votre compte claude.ai | à lancer | TF-3291 | manuelle_utilisateur | acces : identité de la session, `claude plugin uninstall digit-ai-page-html@synced` rend exit 1, « cannot be uninstalled here » ; API de la plateforme, aucune clé d'API dans la session (test de `ANTHROPIC_API_KEY`, exit 1), et la page d'aide dit la synchronisation à sens unique ; automatisation du dépôt, aucun script n'écrit dans les compétences du compte (`git grep`, exit 1 dans `digit-ai-forge-agents`, 2 mentions en commentaire au pilot) | guide en tête ; source : `https://support.claude.com/fr/articles/12512180-getting-started-with-skills-on-claude-ai`, lue le 24/12/2026 | si rien n'est fait : une session d'un autre poste juge encore une page avec l'ancien contrôle |
| A-2 | Faire inscrire en forme bornée, à l'ingestion, un produit dont le nom vit déjà dans le dépôt sous une autre casse | à lancer | TF-3428 | auto_ia | hors_mandat : constat du matin, hors des 6 décisions | `todo/anonymiser-entrant.mjs` | si rien n'est fait : le prochain nom homonyme change du code à chaque enregistrement |
| A-3 | Faire enregistrer et envoyer le canal confidentiel quand une ingestion étend la table | à lancer | TF-3429 | auto_ia | hors_mandat : constat du matin, hors des 6 décisions | `todo/ingerer-lot.mjs`, `scripts/lib-confidentiel.mjs` | si rien n'est fait : 2 postes donnent le même pseudonyme à 2 produits |
| A-4 | Faire relever par l'accueil un nom de dépôt privé cité par un lot | à lancer | TF-3430 | auto_ia | hors_mandat : reste déclaré de la décision 326 | `todo/accueillir-lot.mjs` | si rien n'est fait : un nom jamais inscrit traverse l'accueil, comme celui de Produit-68 pendant 17 jours |
| A-5 | Lancer la vague B d'ISTO 3.2 après la fusion des lots des décisions 325 et 324 | à lancer | TF-3358 | auto_ia | dependance_externe : fusion de 2 lots d'une autre session du pilot ; reprise : à l'avis de fusion de cette session, ou au prochain tour de celle-ci | projet validé le 23/12, tableau « La mise en œuvre » | si rien n'est fait : le fil et le test du lecteur en 5 étapes n'arrivent pas |

## 9. Traces

- Signalement : message de la session du diagnostic SWOT, reçu à 12:23.
- Reprise : `oracles/oracle-claude-md.mjs`, enregistrement `3fb9f2c1`.
- Registre des travaux : note au sujet TF-3267, enregistrement `6d62e865`.
- Capture du tour : C-fef9d922-5, dossier d'utilisateur du poste.
- Mémoire de la session : 1 note reprise, sur les contrôles à rejouer sur l'état final de l'arbre.
- Restitution précédente : `output/04-plans/Digit-AI - Synthese Mandat - Decisions 326 303 et 304 executees - 20261224e.md`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Controle du noyau leve apres la decision 303 - 20261224f.md`.

Réponse recommandée : A2, A3, A4
